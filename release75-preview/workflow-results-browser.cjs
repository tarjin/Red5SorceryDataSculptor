const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {watchReturnDisabled,assertReturnStyle}=require('../release74-production/return-style-check.cjs');
global.ds31NormalizeCore=()=>require('../candidate/cp042-build46-work-order-navigation/normalize-core.js');
global.ds32MaskCore=()=>require('../candidate/cp042-build46-work-order-navigation/mask-core.js');
global.ds33BuildCore=()=>require('../candidate/cp042-build46-work-order-navigation/build-csv-core.js');
const core=require('../candidate/cp042-build75-combine-filter-masks/workflow-core.js'),root=process.cwd(),qa=path.join(root,'qa-results75-preview');fs.mkdirSync(qa,{recursive:true});
const make=(master,jobs)=>core.serialize({main:[master],procedures:[{name:master,calls:jobs.map(j=>j.name)}],subprocedures:jobs});
const file=(name,body)=>({name,mimeType:'text/plain',buffer:Buffer.from(body)});
const prep={name:'Materialize fixture',source:'Fixture.csv',store:'Fixture',columns:[{ordinal:1,alias:'Name'},{ordinal:2,alias:'ID'}]};
const trim={name:'Trim names',normalize:true,store:'Fixture',column:'Name',output:'Clean Name',mode:'trim',arg:'',whitespace:'both'};
const mask={name:'Select Alpha',mask:true,store:'Fixture',column:'Clean Name',output:'Alpha_Mask',mode:'TEXT',op:'EQUALS',a:'Alpha',b:'',sensitive:false,whitespace:'preserve',codes:[]};
const secondMask={...mask,name:'Select missing',output:'Missing_Mask',a:'Missing'};
const combined={name:'Combine selections',mask:true,store:'Fixture',column:'Alpha_Mask',other:'Missing_Mask',output:'Combined_Mask',mode:'COMBINE',op:'OR',a:'',b:'',sensitive:false,whitespace:undefined,codes:[]};
const build={name:'Build output',buildCsv:true,store:'Fixture',columns:['Clean Name','ID'],expression:null,output:'Output.csv'};
const longPrep={...prep,name:'Select Source and Materialize Columns for a Long Descriptive Work Order Name'};
const longTrim={...trim,name:'Trim the input column'};
const f1='Materialization - long descriptive workflow filename for acceptance testing.dsworkflow',f2='Create filter masks.dsworkflow';
async function assertResultsTable(page,jobs,filenames){
  const table=page.locator('#ds72-results-table');assert(await table.isVisible());
  assert.deepEqual(await table.locator('thead th').allTextContents(),['Work Order','Status','Elapsed time','Consoles','Preview Result']);
  assert.deepEqual(await table.locator('tbody th[scope=row] .ds72-results-name').allTextContents(),jobs.map(j=>j.name));
  assert.deepEqual(await table.locator('tbody .ds72-results-file').allTextContents(),filenames);
  const geometry=await table.evaluate(t=>{
    const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.width]};
    const rows=[...t.tBodies[0].rows].map(r=>({
      cells:[...r.cells].map(c=>({rect:rect(c),fits:c.scrollWidth<=c.clientWidth+2})),
      actions:[...r.cells].slice(3).map(c=>{const b=c.querySelector('button');return b&&!b.hidden?rect(b):null}),
      status:r.cells[1].textContent,elapsed:r.cells[2].textContent
    }));
    return {headers:[...t.tHead.rows[0].cells].map(rect),rows,width:t.getBoundingClientRect().width,available:t.parentElement.clientWidth,scroll:t.parentElement.scrollWidth};
  });
  assert.equal(geometry.rows.length,jobs.length);
  for(const r of geometry.rows){
    assert.equal(r.cells.length,5);
    r.cells.forEach((c,i)=>{assert(Math.abs(c.rect[0]-geometry.headers[i][0])<=1&&Math.abs(c.rect[1]-geometry.headers[i][1])<=1,'column geometry matches header');assert(c.fits,'cell content fits: '+JSON.stringify(c));});
    assert.match(r.elapsed,/^(?:\d\d:\d\d:\d\d|—)$/);
  }
  for(let i=0;i<2;i++){
    const actions=geometry.rows.map(r=>r.actions[i]).filter(Boolean);
    if(actions.length)assert(actions.every(x=>Math.abs(x[0]-actions[0][0])<=1&&Math.abs(x[1]-actions[0][1])<=1),'action buttons stay aligned across rows');
  }
  assert(geometry.available<560||geometry.width<=geometry.available+1,'desktop results table fits without horizontal overflow');
  return geometry;
}

(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const [width,scenario] of [[1440,'single'],[1024,'single'],[1440,'pair'],[1440,'multi'],[1024,'multi'],[1024,'multi-stale'],[1440,'failure'],[1024,'stop'],[1440,'cancel'],[1024,'dependency'],[1440,'single-failure']]){
   const c=await browser.newContext({viewport:{width,height:900}}),page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
   try{
    await page.addInitScript(()=>{
     let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle('Build71 results disposable',{create:true});if(!folder.queryPermission)Object.defineProperty(folder,'queryPermission',{value:async()=> 'granted'});if(!folder.requestPermission)Object.defineProperty(folder,'requestPermission',{value:async()=> 'granted'});}return folder;};
     window.showDirectoryPicker=get;window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close();};
     window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text();
     window.qaPickerCalls=[];window.qaPickerMode='cancel';
     // Exercise the real application's picker request; the OS-native dialog
     // itself must be checked on a user's Windows Edge/Chrome.
     window.showOpenFilePicker=async opts=>{window.qaPickerCalls.push({same:await opts.startIn.isSameEntry(await get()),multiple:opts.multiple,all:opts.excludeAcceptAllOption===false});if(window.qaPickerMode==='cancel')throw new DOMException('picker dismissed','AbortError');if(window.qaPickerMode==='fail')throw new DOMException('picker blocked','SecurityError');return [await(await get()).getFileHandle('Fixture.csv')];};
    });
    await page.goto('http://127.0.0.1:'+server.address().port+'/candidate/cp042-build75-combine-filter-masks/');await page.locator('#ds65-workflow-nav').waitFor({timeout:60000});
    await page.evaluate(async s=>{let rows=s==='stop'||s==='cancel'?200000:3;let b='Name,ID\n';while(rows-->0)b+=' Alpha ,1\n';await qaPut('Fixture.csv',b);if(s==='failure')await qaPut('Other.csv','Name,ID\nOther,9\n')},scenario);
    await page.locator('#chooseSuitcase').click();await page.locator('#cp040Purpose').fill('Build 75 results acceptance test');await page.locator('#ds47Certifier').fill('Analyst001');await page.locator('#cp040Certify').click();await page.waitForFunction(()=>!document.getElementById('ds65-workflow-nav').disabled,{},{timeout:60000});await page.locator('#ds65-workflow-nav').click();
    const initial=await page.evaluate(()=>qaFiles()),id=n=>page.locator('#'+n);assert(!await id('ds71-clear-row').isVisible());
    const directMask={...mask,column:'Name',whitespace:'both'};
    const jobs=scenario==='pair'?[prep,directMask]:scenario==='single'?[prep]:scenario==='single-failure'?[{...prep,source:'Absent.csv'}]:scenario==='dependency'?[trim,build]:scenario==='failure'?[prep,{name:'Other fixture',source:'Other.csv',store:'Other',columns:[{ordinal:1,alias:'Name'}]},trim,build]:scenario==='multi'?[longPrep,longTrim,mask,secondMask,combined,build]:scenario==='multi-stale'?[prep,trim,mask,{...mask,name:'Supersede Alpha',a:'Missing'}]:[prep,trim,build];
    const f=scenario==='pair'?[file(f2,make('Mask plan',[directMask])),file(f1,make('Materialization plan',[prep]))]:scenario==='multi'?[file(f1,make('Materialization plan',jobs.slice(0,1))),file(f2,make('Processing plan',jobs.slice(1)))]:file('Test.dsworkflow',make('Test',jobs));
    const filenames=jobs.map((j,i)=>['pair','multi'].includes(scenario)?(i===0?f1:f2):'Test.dsworkflow');
    await id('ds30-file').setInputFiles(f);await page.waitForFunction(()=>!document.getElementById('ds71-clear-row').hidden&&!document.getElementById('ds30-unload').disabled,{},{timeout:60000});
    assert.equal(await id('ds30-unload').evaluate(e=>e.parentElement.id),'ds71-clear-row');assert(await id('ds30-drop').isVisible());assert(await id('ds30-loaded').isVisible());
    if(scenario==='dependency'){
      await page.waitForFunction(()=>document.getElementById('ds70-validation').textContent.includes('refused'),{},{timeout:60000});assert(await id('ds30-run').isDisabled());assert(!await id('ds30-unload').isDisabled());await id('ds30-unload').click();assert(!await id('ds71-clear-row').isVisible());assert.deepEqual(await page.evaluate(()=>qaFiles()),initial);console.log('PASS '+scenario+' '+width+': dependency refusal can be cleared without disk changes');continue;
    }
    if(scenario==='pair'){
      // The exact two-file dependency chain must refuse reversed order in a
      // fresh Suitcase, then pass when reordered without creating any files.
      await page.waitForFunction(()=>document.getElementById('ds70-validation').textContent.includes('refused'),{},{timeout:60000});
      assert.match(await id('ds70-validation').innerText(),/Required Store unavailable or produced too late/);
      assert(await id('ds30-run').isDisabled());assert.deepEqual(await page.evaluate(()=>qaFiles()),initial);
      await page.getByRole('button',{name:'Move up '+f1,exact:true}).click();
      await page.waitForFunction(()=>document.getElementById('ds70-validation').textContent.includes('Dependency validation passed'),{},{timeout:60000});
      assert.deepEqual(await page.evaluate(()=>qaFiles()),initial);
    }
    // Clear before running, then load again; no certificate or artifact writes.
    if(scenario==='single'){await id('ds30-unload').click();assert(!await id('ds71-clear-row').isVisible());assert(await id('ds30-drop').isVisible());assert.deepEqual(await page.evaluate(()=>qaFiles()),initial);await id('ds30-file').setInputFiles(f);}
    await page.waitForFunction(()=>!document.getElementById('ds30-run').hidden&&!document.getElementById('ds30-run').disabled,{},{timeout:90000});
    await page.evaluate(s=>{window.qaActiveSeen=false;let mutated=false;const m=document.getElementById('ds69-monitor');const check=()=>{if(!m.hidden&&m.dataset.state==='running'&&!document.getElementById('ds69-monitor-progress').hidden&&!document.getElementById('ds69-current-progress').hidden&&document.getElementById('ds30-unload').disabled)window.qaActiveSeen=true;
       if(s==='failure'&&!mutated&&document.getElementById('ds69-monitor-count').textContent.startsWith('1 of')){mutated=true;void qaPut('Other.csv','Name,ID\nChanged,10\nChanged,11\n');}};new MutationObserver(check).observe(m,{subtree:true,childList:true,attributes:true,characterData:true});check();},scenario);
    const showDrawer=async()=>{await id('ds64-more-summary').click();await id('ds71-show-suitcase').click();await page.waitForFunction(()=>!document.getElementById('ds71-files-open').disabled,{},{timeout:30000});};
    if(scenario==='single'){await id('ds30-run').waitFor({timeout:30000});await showDrawer();assert(await id('ds71-files-list').getByText('Fixture.csv',{exact:true}).isVisible());}
    await id('ds30-run').click();if(scenario==='stop'||scenario==='cancel'){await page.waitForFunction(()=>document.getElementById('ds70-monitor-list').textContent.includes('Running'),{},{timeout:90000});await id(scenario==='stop'?'ds70-stop':'ds70-cancel').click();}
    await page.waitForFunction(()=>['completed','failed','stopped','cancelled'].includes(document.getElementById('ds69-monitor').dataset.state)&&!document.getElementById('ds30-unload').disabled,{},{timeout:120000});
    const expected=scenario==='stop'?'stopped':scenario==='cancel'?'cancelled':scenario.includes('failure')?'failed':'completed';
    assert.equal(await id('ds69-monitor').getAttribute('data-state'),expected,await id('ds69-monitor-error').textContent());assert(await page.evaluate(()=>qaActiveSeen),'Real running presentation retained progress bars and disabled Clear');
    for(const n of ['ds69-monitor-progress','ds69-current-progress','ds71-monitor-phase-row','ds69-current-step-metric','ds30-drop','ds71-open-hint','ds30-loaded'])assert(!await id(n).isVisible(),n+' must disappear on terminal outcome');
    assert(await id('ds69-monitor-count').isVisible());assert(await id('ds69-monitor-time').isVisible());assert.match(await id('ds69-monitor-time').innerText(),/^\d\d:\d\d:\d\d$/);assert(await id('ds71-clear-row').isVisible());assert(await id('ds71-result-actions').isVisible());
    const names=await page.evaluate(()=>qaFiles());if(expected==='completed'){assert.equal(await id('ds69-monitor-count').innerText(),jobs.length+' of '+jobs.length);assert.equal(names.filter(n=>n.startsWith('__DS__RCPT__')).length,jobs.length);if(scenario==='multi')assert(names.includes('Output.csv'));}
    if(scenario==='failure'){assert(await id('ds70-help').isVisible());assert(names.some(n=>n.startsWith('__DS__HELP__')));assert.match(await page.evaluate(n=>qaRead(n),names.find(n=>n.startsWith('__DS__HELP__'))),/75-preview/);assert.match(await id('ds70-monitor-list').innerText(),/Not Executed/);}
    if(scenario==='stop'||scenario==='cancel'){assert.match(await id('ds70-monitor-list').innerText(),/Not Executed/);assert(!names.includes('Output.csv'));}
    // Multi-run completion schedules an asynchronous dependency refresh. Wait
    // for its stable terminal state before checking both result actions together.
    await page.waitForFunction(()=>{const r=document.getElementById('ds71-rerun-status');return (r.hidden||!r.textContent.startsWith('Checking dependencies'))&&!document.getElementById('ds71-result-directory').disabled;},{},{timeout:30000});
    assert(await id('ds71-result-directory').isEnabled());assert.equal(await id('ds71-result-browse').count(),0,'Redundant native file picker removed from Workflow');
    const table=id('ds72-results-table'),geometry=await assertResultsTable(page,jobs,filenames);
    assert(!await id('ds71-monitor-stages').isVisible(),'Terminal outcomes use only the aligned table');
    assert.equal(await table.locator('tbody .ds72-results-state[data-state=completed]').count(),Number((await id('ds69-monitor-count').innerText()).split(' of ')[0]));
    const elapsed=await table.locator('tbody .ds72-results-elapsed').allTextContents();
    const seconds=t=>t.split(':').reduce((a,v)=>60*a+Number(v),0);
    for(const r of geometry.rows)if(r.status==='Completed'){
      assert.notEqual(r.elapsed,'—');assert(seconds(r.elapsed)<=seconds(await id('ds69-monitor-time').innerText()));
      assert(r.actions[0],'Completed Work Order has retained Consoles action');
    }
    if(scenario==='single-failure'){
      assert.equal(geometry.rows[0].status,'Not Executed');assert.equal(geometry.rows[0].elapsed,'—');
      assert.deepEqual(geometry.rows[0].actions,[null,null]);assert(await id('ds69-monitor-error').isVisible());
    }
    if(scenario==='multi'){
      assert.match(await id('ds69-monitor-target').innerText(),/2 files/);
      assert.equal(await table.locator('tbody tr').last().locator('.ds72-results-output').innerText(),'Output: Output.csv');
      await page.screenshot({path:path.join(qa,'aligned-workflow-results-'+width+'.png')});
    }
    const readConsoles=async(job)=>{
      await table.getByRole('button',{name:'Consoles for '+job.name,exact:true}).click();
      const dialog=page.getByRole('dialog').filter({hasText:'Execution Console'});assert(await dialog.isVisible());
      const snapshot=await dialog.locator('pre').innerText();assert.match(snapshot,/Execution Console[\s\S]*Performance Console/);
      assert(!snapshot.endsWith('Execution Console\nNot retained\n\nPerformance Console\nNot retained'));
      await dialog.getByRole('button',{name:'Close',exact:true}).click();return snapshot;
    };

    if(scenario==='single'||scenario==='multi'){
      if(scenario==='multi')await showDrawer();
      const proof=scenario==='multi'?'Output.csv':names.find(n=>n.startsWith('__DS__RCPT__'));assert(proof);await id('ds71-files-list').getByText(proof,{exact:true}).waitFor({timeout:60000});
      assert(await id('ds71-suitcase-files').isVisible());
      await id('ds71-files-root').click();
      for(const mode of ['cancel','select','fail']){
        await page.evaluate(m=>window.qaPickerMode=m,mode);await id('ds71-files-open').click();await page.waitForFunction(()=>!document.getElementById('ds71-files-open').disabled);
        assert.equal(await id('ds71-files-picker-status').isVisible(),mode==='fail');assert.deepEqual(await page.evaluate(()=>qaFiles()),names);assert.equal(await id('ds69-monitor').getAttribute('data-state'),'completed');
      }
      assert.deepEqual(await page.evaluate(()=>qaPickerCalls),Array.from({length:3},()=>({same:true,multiple:false,all:true})));
      await id('ds71-files-close').click();assert(!await id('ds71-suitcase-files').isVisible());
      const consoleSnapshot=await readConsoles(jobs[0]);
      let checkedReturnStyle=false;await watchReturnDisabled(page);
      const preview=async(button,headers,values)=>{
        await id(button).click();await id('ds34Grid').waitFor({timeout:120000});
        await page.waitForFunction(()=>{const b=document.getElementById('ds72-return-workflow-results');return b&&!b.disabled},{},{timeout:60000});
        assert.deepEqual((await id('ds34Grid').locator('th').allTextContents()).map(x=>x.trim()),headers);
        const cells=await id('ds34Grid').locator('tbody tr').first().locator('td').allTextContents();assert.deepEqual(cells.map(x=>x.trim()),values);
        assert.equal(await id('ds34Expr').inputValue(),'');assert.deepEqual(await page.evaluate(()=>qaFiles()),names);
        if(!checkedReturnStyle){await assertReturnStyle(page,'ds72-return-workflow-results','Return to Workflow Results');checkedReturnStyle=true;}
        await page.screenshot({path:path.join(qa,'results-preview-'+scenario+'-'+width+'-'+button+'.png')});
        await id('ds72-return-workflow-results').click();assert.equal(await id('ds69-monitor').getAttribute('data-state'),'completed');assert.equal(await id('ds69-monitor-count').innerText(),jobs.length+' of '+jobs.length);assert.deepEqual(await page.evaluate(()=>qaFiles()),names);await assertResultsTable(page,jobs,filenames);assert.deepEqual(await table.locator('tbody .ds72-results-elapsed').allTextContents(),elapsed);
      };
      if(scenario==='single')await preview('ds72-single-preview',['Row Number','Name','ID'],['0','Alpha','1']);
      else{
        await preview('ds72-multi-preview-0',['Row Number','Name','ID'],['0','Alpha','1']);
        await preview('ds72-multi-preview-1',['Row Number','Name','Clean Name'],['0','Alpha','Alpha']);
        await preview('ds72-multi-preview-2',['Row Number','Clean Name','Alpha_Mask (mask)'],['0','Alpha','1']);
        await preview('ds72-multi-preview-3',['Row Number','Clean Name','Missing_Mask (mask)'],['0','Alpha','0']);
        await preview('ds72-multi-preview-4',['Row Number','Alpha_Mask (mask)','Missing_Mask (mask)','Combined_Mask (mask)'],['0','1','0','1']);
        assert(!await id('ds72-multi-preview-5').isVisible(),'File-only output has no row-aligned Preview Result');
      }
      assert.equal(await readConsoles(jobs[0]),consoleSnapshot,'Consoles remain frozen after Preview Result');
      await page.screenshot({path:path.join(qa,'results-'+scenario+'-'+width+'.png')});
      await page.evaluate(()=>qaPut('RefreshProof.csv','A\n1\n'));await id('ds71-result-directory').click();
      await page.waitForFunction(()=>document.getElementById('heading').textContent==='Directory'&&document.getElementById('dirRows')?.textContent.includes('RefreshProof.csv'),{},{timeout:90000});
      assert(await id('dirRows').isVisible());const sourceGroup=id('dirRows').locator('summary').filter({hasText:'Source CSV Files'});if(!await sourceGroup.evaluate(e=>e.parentElement.open))await sourceGroup.click();assert.match(await id('dirRows').innerText(),/RefreshProof.csv/);
      await id('ds65-workflow-nav').click();assert.equal(await id('ds69-monitor').getAttribute('data-state'),'completed');
    }
    if(scenario==='pair'){
      assert.equal(await id('ds69-monitor-count').innerText(),'2 of 2');
      const receipt=names.filter(n=>n.startsWith('__DS__RCPT__'));assert.equal(receipt.length,2);
      const receipts=await page.evaluate(ns=>Promise.all(ns.map(qaRead)),receipt);assert(receipts.some(t=>/MATCHED_ROWS: 3/.test(t)));
      await id('ds72-multi-preview-1').click();await id('ds34Grid').waitFor({timeout:120000});await page.waitForFunction(()=>{const b=document.getElementById('ds72-return-workflow-results');return b&&!b.disabled},{},{timeout:60000});
      assert.deepEqual((await id('ds34Grid').locator('th').allTextContents()).map(x=>x.trim()),['Row Number','Name','Alpha_Mask (mask)']);
      assert.deepEqual((await id('ds34Grid').locator('tbody tr').first().locator('td').allTextContents()).map(x=>x.trim()),['0','Alpha','1']);
      await id('ds72-return-workflow-results').click();await assertResultsTable(page,jobs,filenames);assert.deepEqual(await page.evaluate(()=>qaFiles()),names);
    }
    if(scenario==='multi-stale'){
      const older=id('ds72-multi-preview-2'),newer=id('ds72-multi-preview-3');assert(await older.isVisible());assert(await older.isDisabled());assert.match(await older.getAttribute('title'),/no longer current.*No newer version will be substituted/);assert(await newer.isEnabled());await newer.click();await id('ds34Grid').waitFor({timeout:120000});await page.waitForFunction(()=>{const b=document.getElementById('ds72-return-workflow-results');return b&&!b.disabled},{},{timeout:60000});
      assert.deepEqual((await id('ds34Grid').locator('th').allTextContents()).map(x=>x.trim()),['Row Number','Clean Name','Alpha_Mask (mask)']);assert.deepEqual((await id('ds34Grid').locator('tbody tr').first().locator('td').allTextContents()).map(x=>x.trim()),['0','Alpha','0']);await id('ds72-return-workflow-results').click();assert(await older.isDisabled());assert.deepEqual(await page.evaluate(()=>qaFiles()),names);
    }
    if(scenario==='single-failure')assert(!await id('ds72-single-preview').isVisible());
    if(scenario==='failure'){assert(await id('ds72-multi-preview-0').isVisible());assert(!await id('ds72-multi-preview-1').isVisible());}
    const beforeClear=await page.evaluate(()=>qaFiles());await id('ds30-unload').click();assert(!await id('ds71-clear-row').isVisible());assert(!await id('ds69-monitor').isVisible());assert(await id('ds30-drop').isVisible());assert.deepEqual(await page.evaluate(()=>qaFiles()),beforeClear,'Clear must preserve all disk artifacts');assert.deepEqual(errors,[]);
    console.log('PASS '+scenario+' '+width+': '+expected+' summary, live-only progress, dedicated Clear, retained evidence'+(['single','multi'].includes(scenario)?', picker request/cancel/select/error, refreshed Directory and Suitcase Files':''));
   }catch(e){await page.screenshot({path:path.join(qa,'results-failure-'+scenario+'-'+width+'.png'),fullPage:true}).catch(()=>{});throw e}finally{await c.close()}
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
