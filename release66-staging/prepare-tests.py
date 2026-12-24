#!/usr/bin/env python3
import json,re,shutil
from pathlib import Path
root=Path.cwd();stage=Path(__file__).resolve().parent
src=root/'candidate/cp042-build65-ui-polish';qa=root/'candidate/.build66-qa'
shutil.copytree(src,qa)
app=root/'app';new=app/'build66'
m=json.loads((new/'migration-manifest.json').read_text())
hashes={h:v['new_sha256'] for h,v in m['mapping'].items()}
# Copy the exact production verifier and test host modules. Preserve unchanged test oracles.
shutil.copyfile(stage/'verify-production.cjs',qa/'verify-composition.cjs')
for p in app.glob('*.js'):
    if (qa/p.name).exists():shutil.copyfile(new/p.name if (new/p.name).exists() else p,qa/p.name)
for p in new.glob('*.js'):
    shutil.copyfile(p,qa/p.name)
for name in ['browser-smoke.cjs','import-browser-smoke.cjs','json-import-browser-smoke.cjs','parquet-import-browser-smoke.cjs','hierarchy-import-browser-smoke.cjs']:
    p=qa/name;s=p.read_text()
    s,n=re.subn(r'(await page\.goto\("http://127\.0\.0\.1:"\+server\.address\(\)\.port\+)"[^"]+"\);',r'\1"/app/");',s)
    assert n==1,(name,n)
    # Build 65 deliberately introduced collapsed Data Preparation and Profiles
    # disclosures. Open the real controls as a user does; do not force styles,
    # hidden state, or test locators to bypass visibility.
    startup='  await cat.waitFor({timeout:30000});assert.equal(await cat.locator("details").count(),4);'
    assert s.count(startup)==1
    s=s.replace(startup,'''  await page.locator("#ds65-features-nav").waitFor({timeout:30000});
  assert.equal(await cat.isVisible(),false,"Data Preparation should start collapsed");
  await page.locator("#ds65-features-nav").click();await cat.waitFor();
  await page.locator("#ds65-analysis-nav").click();await page.locator("#ds65-analysis-catalogue").waitFor();
  for(const label of ["Data Management","Transformations","Filtering & Output"]){
    const detail=cat.locator("details").filter({has:page.locator("summary",{hasText:label})});
    assert.equal(await detail.count(),1,label);
    if(await detail.getAttribute("open")===null)await detail.locator(":scope > summary").click();
  }
  assert.equal(await cat.locator("#ds65-csv-nav").count(),1);''')
    old="const feature=id=>cat.locator('[data-ds46-feature=\"'+id+'\"]');"
    new_locator="const feature=id=>page.locator('[data-ds46-feature=\"'+id+'\"]');"
    assert s.count(old)==1
    s=s.replace(old,new_locator)
    s=s.replace('assert.equal(await nav.innerText(),"Convert to CSV")','assert.equal(await nav.innerText(),"Import & Conversion")')
    s=s.replace('const groups=cat.locator("details");','const transformGroup=cat.locator("details").filter({has:page.locator("summary",{hasText:"Transformations"})});')
    s=s.replace('groups.nth(1)','transformGroup')
    if name=='browser-smoke.cjs':
        assert s.count('/64-candidate/')==1
        s=s.replace('/64-candidate/','/66-production/')
        # Build 65's unchanged directory-ui.js explicitly sets heading to Directory.
        old='assert.equal(await heading.innerText(),"DS-DIRECTORY")'
        assert s.count(old)==1
        s=s.replace(old,'assert.equal(await heading.innerText(),"Directory")')
        # Workflow is a dedicated Build 65 navigation button, not a legacy shortcut.
        old='''await page.locator('[data-ds46-shortcut="ds30-workflow"]').click();assert.equal(await page.locator("#ds30-workflow").count(),1);'''
        assert s.count(old)==1
        s=s.replace(old,'await page.locator("#ds65-workflow-nav").click();assert.equal(await page.locator("#ds30-workflow").count(),1);assert(await page.locator("#ds30-workflow").isVisible());')
        # Hold the synthetic read at an actual pending await rather than race
        # an arbitrary wall-clock delay against browser scheduling.
        old='const files=new Map(),slowReads=new Map();let writes=0;'
        assert s.count(old)==1
        s=s.replace(old,'const files=new Map(),slowReads=new Map(),heldReads=new Map();let writes=0;')
        old='const delay=slowReads.get(h.name);if(delay){const slice=f.slice.bind(f);f.slice=(...args)=>{const b=slice(...args),read=b.arrayBuffer.bind(b);b.arrayBuffer=async()=>{await new Promise(r=>setTimeout(r,delay));return read()};return b}}return f'
        assert s.count(old)==1
        s=s.replace(old,'const slice=f.slice.bind(f);f.slice=(...args)=>{const b=slice(...args),read=b.arrayBuffer.bind(b);b.arrayBuffer=async()=>{const hold=heldReads.get(h.name);if(hold){hold.started=true;await hold.promise;}const delay=slowReads.get(h.name);if(delay)await new Promise(r=>setTimeout(r,delay));const result=await read();if(hold)hold.finished=true;return result;};return b};return f')
        old='window.qaDelayRead=(name,ms)=>slowReads.set(name,ms);'
        assert s.count(old)==1
        s=s.replace(old,old+"""window.qaHoldRead=name=>{let release;const promise=new Promise(r=>{release=r});heldReads.set(name,{promise,release,started:false,finished:false})};
   window.qaReadStarted=name=>heldReads.get(name)?.started===true;
   window.qaReleaseRead=name=>{const hold=heldReads.get(name);if(!hold?.started)throw Error("Read was not pending");hold.release()};
   window.qaReadFinished=name=>heldReads.get(name)?.finished===true;""")
        old='await page.evaluate(()=>qaDelayRead("A,é.bin",800));'
        assert s.count(old)==1
        s=s.replace(old,'await page.evaluate(()=>qaHoldRead("A,é.bin"));')
        old='await fp.getByRole("button",{name:"Generate fingerprints"}).click();await fp.getByRole("button",{name:"Cancel",exact:true}).click();'
        assert s.count(old)==1
        s=s.replace(old,"""await fp.getByRole("button",{name:"Generate fingerprints"}).click();
  await page.waitForFunction(()=>qaReadStarted("A,é.bin"),{},{timeout:10000});
  await fp.getByRole("button",{name:"Cancel",exact:true}).click();
  await page.evaluate(()=>qaReleaseRead("A,é.bin"));""")
        old='''await fp.getByRole("button",{name:"Generate fingerprints"}).click();await page.locator('[data-view="DS-HEADERS"]').click();'''
        assert s.count(old)==1
        s=s.replace(old,"""await page.evaluate(()=>qaHoldRead("A,é.bin"));
  await fp.getByRole("button",{name:"Generate fingerprints"}).click();
  await page.waitForFunction(()=>qaReadStarted("A,é.bin"),{},{timeout:10000});
  await page.locator('[data-view="DS-HEADERS"]').click();
  await page.evaluate(()=>qaReleaseRead("A,é.bin"));
  await page.waitForFunction(()=>qaReadFinished("A,é.bin"),{},{timeout:10000});""")

    for h,v in hashes.items():s=s.replace(h,v)
    p.write_text(s)
for name in ['engine-smoke.cjs','metadata-smoke.cjs']:
    p=qa/name;s=p.read_text()
    # The legacy VM shim intentionally has no HTMLElement, so the real browser
    # navigation module is not installed. Mirror only its Workflow-view render
    # guard in the test sandbox; never change the production application.
    if name=="engine-smoke.cjs":
        anchor=' vm.runInContext(source,c,{filename:"composed-build30.js"});'
        assert s.count(anchor)==1
        s=s.replace(anchor,anchor+'\n vm.runInContext(\'if(typeof HTMLElement==="undefined"){const ds66TestRender=renderContent;renderContent=function(...args){if(view==="Workflow")return;return ds66TestRender(...args);}}\',c);')
    # Node-side reference helpers should inspect the same freshly embedded
    # kernel hashes, not the old Build 46 archived host.
    for q in new.glob('*.js'):
        s=s.replace('/candidate/cp042-build46-work-order-navigation/./'+q.stem,'/app/build66/'+q.stem)
    for h,v in hashes.items():s=s.replace(h,v)
    p.write_text(s)
