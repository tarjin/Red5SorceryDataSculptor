"use strict";
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const DS85=require("../app/build86/format6-core.js");const codec=require("node:vm").runInNewContext(fs.readFileSync(path.join(__dirname,"build86-receipt-codec.js"),"utf8")+"\n({ds84ReceiptLegacy,ds84Q})",{DS85});
const root=path.resolve(__dirname,".."),candidate="/app/",manifest=JSON.parse(fs.readFileSync(path.join(root,candidate,"build86/build-manifest.json"),"utf8"));
fs.mkdirSync(path.join(root,".build85-test"),{recursive:true});
const server=http.createServer((req,res)=>{
 let p=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,"index.html");if(!fs.existsSync(p)){res.writeHead(404).end();return;}
 res.setHeader("Content-Type",p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"application/javascript; charset=utf-8":"application/octet-stream");fs.createReadStream(p).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),page=await context.newPage(),errors=[];page.on("pageerror",e=>{errors.push(e.message);console.error("PAGE ERROR:",e.message)});page.on("dialog",d=>d.accept());
  await page.addInitScript(()=>{let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle("Build86 disposable",{create:true});if(!folder.queryPermission)Object.defineProperty(folder,"queryPermission",{value:async()=>"granted"});if(!folder.requestPermission)Object.defineProperty(folder,"requestPermission",{value:async()=>"granted"});}return folder;};window.showDirectoryPicker=get;const getFile=FileSystemDirectoryHandle.prototype.getFileHandle;FileSystemDirectoryHandle.prototype.getFileHandle=async function(n,opt){if(window.qaRefuseWorkflow&&opt?.create&&/^__DS__SCRT__.*\.dsworkflow$/.test(n))throw new DOMException("Injected workflow preservation failure","NotAllowedError");return getFile.call(this,n,opt)};window.qaPut=async(n,s)=>{const w=await(await(await get()).getFileHandle(n,{create:true})).createWritable();await w.write(s);await w.close()};window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text();window.qaScratch=async()=>{const a=[];for await(const n of(await navigator.storage.getDirectory()).keys())if(n.startsWith("ds82-sort-"))a.push(n);return a};});
  // Synthetic client hints exercise the Windows display mapping in real Chromium on Linux.
  await page.addInitScript(()=>Object.defineProperty(navigator,"userAgentData",{configurable:true,value:{platform:"Windows",brands:[{brand:"Microsoft Edge",version:"159"},{brand:"Not/A)Brand",version:"8"},{brand:"Chromium",version:"159"}],getHighEntropyValues:async()=>({architecture:"x86",bitness:"64",platformVersion:"19.0.0"})}}));
  const fixtureHeader=["Group","Date","ID","Note",...Array.from({length:496},(_,i)=>"H"+i)].join(",")+"\r\n";
  const record=(g,d,id,n)=>[g,d,id,n,...Array.from({length:496},(_,i)=>id+"-"+i)].join(",")+"\r\n";
  const rows=[record("b","2026.01.01","1",'"line\r\nwith, comma"'),record("a","2026.01.03","2",'"double ""quote"""'),record("a","2026.01.01","3","text"),record("a","2026.01.03","4","text"),record("b","2026.01.01","5","text"),record("a","2026.01.03","2","stable duplicate")];
  const source="\uFEFF"+fixtureHeader+rows.join(""),expected=fixtureHeader+[rows[1],rows[5],rows[3],rows[2],rows[0],rows[4]].join("");
  await page.goto("http://127.0.0.1:"+server.address().port+candidate);
  try{await page.locator("#ds65-workflow-nav").waitFor({timeout:60000})}catch(e){console.error("Startup status:",(await page.locator("body").innerText()).slice(0,1200));throw e}
  assert.match(await page.title(),/Build 86/);assert.equal(await page.evaluate(()=>DS81BuildDetails.current.build),86);
  assert.deepEqual(await page.evaluate(()=>DS81BuildDetails.current.sourceRevision),manifest.sourceRevision);
  const nav=page.locator('[data-ds46-feature="sortbuildcsv"]');assert(await nav.isDisabled());
  await page.evaluate(s=>qaPut("Wide.csv",s),source);await page.locator("#chooseSuitcase").click();
  await page.locator("#cp040Purpose").fill("Build 86 governed sorting acceptance");const input=page.locator("#ds47Certifier");
  assert.equal(await input.getAttribute("maxlength"),"30");
  assert.equal(await input.getAttribute("minlength"),"8");
  for(const bad of ["short7","Analyst 001","Analyst-001","Analysté01","Analyst_001"," Analyst001","Analyst001 "]){
   await input.fill(bad);assert(await page.locator("#cp040Certify").isDisabled(),bad);
  }
  await input.fill("Analyst001Abcdefghijklmnopqrs1");assert.equal((await input.inputValue()).length,30);
  assert(await page.locator("#cp040Certify").isEnabled());
  await input.fill("Analyst001");await page.locator("#cp040File").setInputFiles(path.join(root,candidate,"docs/HOW-TO-EXAMPLES.zip"));
  await page.waitForFunction(()=>document.getElementById("cp040ZipName")?.textContent.includes("pending copy"),{},{timeout:60000});
  await page.locator("#cp040Certify").click();
  try{
   await page.waitForFunction(()=>!document.querySelector('[data-ds46-feature="select"]').disabled||document.getElementById("cp040Context")?.innerText.includes("Certification did not complete"),{},{timeout:15000});
   assert(!await page.locator('[data-ds46-feature="select"]').isDisabled(),"Certification did not unlock Work Orders");
  }catch(e){console.error("CERTIFICATION DIAGNOSTICS:",(await page.locator("#cp040Context").innerText()).slice(0,5000),await page.evaluate(()=>qaFiles()));console.error("PAGE TEXT:",(await page.locator("body").innerText()).slice(0,4000));await page.screenshot({path:path.join(root,".build85-test","certification-failure.png")});throw e}
  const certFiles=await page.evaluate(()=>qaFiles());assert.equal(certFiles.filter(n=>n.startsWith("__DS__CERT__")).length,1);assert(!certFiles.some(n=>n.startsWith("__DS__SCRT__")));assert(certFiles.filter(n=>n.startsWith("__DS__")).every(n=>/^__DS__[A-Z]{3,4}__ANALYST0__/.test(n)));console.log("PASS fresh Format 6 certification and probe cleanup");
  const group=page.locator("#ds69-filtering-group");if(!await page.locator("#ds65-feature-explorer").evaluate(x=>x.open))await page.locator("#ds65-features-nav").click();if(!await group.evaluate(x=>x.open))await group.locator(":scope > summary").click();
  assert.deepEqual(await group.locator(":scope > button").allTextContents(),["Select Source and Materialize Columns","Sort & Build CSV","Create Filter Mask","Combine Filter Masks","Filter & Build CSV"]);
  assert.equal(await nav.evaluate(n=>n.nextElementSibling.id),"ds82-divider");
  assert(await nav.isEnabled());assert.equal(await page.locator("[data-ds73-pending]").count(),23);
  await group.locator('[data-ds46-feature="select"]').click();await page.locator("#ds71-source").selectOption("Wide.csv");
  await page.waitForFunction(()=>document.getElementById("ds71-store")&&!document.getElementById("ds71-store").disabled&&!document.getElementById("ds71-selectors").hidden,{},{timeout:60000});
  console.log("PASS navigation and wide-source headers inspected");await page.locator("#ds71-store").fill("Wide");await page.locator("#ds71-ranges").fill("1-3");await page.locator("#ds71-run").click();
  await page.waitForFunction(()=>document.getElementById("ds71-execution")?.textContent.includes("Receipt:"),{},{timeout:120000});
  const workflowFile=/^ANALYST0__\d{8}T\d{9}Z__[0-9a-f-]{36}\.dsworkflow$/;
  async function verifyLink(name,receipt,position){
    const wf=await page.evaluate(n=>qaRead(n),name),raw=await page.evaluate(n=>qaRead(n),receipt),rc=codec.ds84ReceiptLegacy(raw);
    assert.match(raw,/^DS-RECEIPT 2\.0;/);
    const id=name.slice(31,-11),hash=createHash("sha256").update(wf).digest("hex");
    assert.match(wf,/^DS-WORKFLOW 1\.0;/);assert(wf.includes("WORKFLOW RUN ID '"+id+"'"));
    assert(rc.includes("WORKFLOW_RUN_ID: "+JSON.stringify(id)));assert(rc.includes("WORKFLOW_FILENAME: "+JSON.stringify(name)));
    assert(rc.includes("WORKFLOW_SHA256: "+JSON.stringify(hash)));assert(rc.includes("WORK_ORDER_POSITION: "+position));
    assert(wf.includes("CERTIFICATE FILE")&&wf.includes("BUILD DETAILS;\n    BEGIN"));
    const wn=JSON.parse(/^WORK_ORDER_FILENAME: (.+)$/m.exec(rc)[1]),wt=await page.evaluate(n=>qaRead(n),wn);
    assert.match(wt,/^DS-WORK-ORDER 1\.0;/);assert(wt.includes("WORKFLOW RUN ID '"+id+"';"));assert(wt.includes("WORK ORDER POSITION "+position+";"));
    assert.equal(JSON.parse(/^WORK_ORDER_SHA256: (.+)$/m.exec(rc)[1]),createHash("sha256").update(wt).digest("hex"));
    assert(wf.includes(wt.split("\n\n")[1].split("\nRESOLVED EXECUTION;")[0].trimEnd()),"Portable Work Order instructions must appear in snapshot");
    const c=wf.match(/CERTIFICATE FILE '([^']+)' SHA256 '([a-f0-9]{64})';/);
    assert(c);const cert=await page.evaluate(n=>qaRead(n),c[1]);assert.equal(c[2],createHash("sha256").update(cert).digest("hex"));
    const bytes=new TextEncoder().encode(cert),result=DS85.structure(c[1],bytes);assert.equal(result.status,"VALID");const certData=result.metadata;
    assert.equal(certData.format,6);assert.equal(certData.certifierId,"Analyst001");assert.match(c[1],/^__DS__CERT__ANALYST0__/);assert.equal(certData.buildDetails.edition,"DS-Web");assert.equal(certData.buildDetails.build,86);assert.equal(certData.buildDetails.channel,"PRODUCTION");
    assert.equal(DS85.jcs(JSON.parse(/^DS47_EXECUTION_ENVIRONMENT: (.+)$/m.exec(rc)[1])),DS85.jcs(certData.environment));
    const summary=raw.match(/(?:^|\n)EXECUTION ENVIRONMENT;\nBEGIN\n([\s\S]*?)\nEND;\n/)[1];
    assert.equal(summary,DS85.environmentRows(certData.environment).map(([label,value])=>"    "+label.toUpperCase()+" "+codec.ds84Q(value)+";").join("\n"));
    assert.match(summary,/PLATFORM DISPLAY 'Windows 11 or later \(browser-reported version hint; not independently verified\)';/);
    assert(certData.environment.browserBrands.value.some(x=>x.brand==="Not/A)Brand"));
    assert(raw.includes("BROWSER-REPORTED METADATA;\nBEGIN"));
    const z=wf.match(/SUPPORTING ZIP FILE '([^']+)' BYTES (\d+) SHA256 '([a-f0-9]{64})';/);
    assert(z,"Expected optional governed ZIP reference");
    const actual=fs.readFileSync(path.join(root,candidate,"docs/HOW-TO-EXAMPLES.zip"));
    assert.equal(Number(z[2]),actual.length);assert.equal(z[3],createHash("sha256").update(actual).digest("hex"));
    assert(!wf.includes("BASE64"));return wf;
  }
  const base=await page.evaluate(()=>qaFiles());
  const first=base.filter(n=>workflowFile.test(n));assert.equal(first.length,1);await verifyLink(first[0],base.find(n=>n.startsWith("__DS__RCPT__")),1);
  console.log("PASS direct GUI Work Order preserved once before execution and Receipt links exact UTF-8 snapshot");
  assert.equal(base.filter(n=>n.startsWith("__DS__SRID__")).length,1);assert.equal(base.filter(n=>n.startsWith("__DS__COLM__")).length,3);
  const retained=await page.evaluate(ns=>Promise.all(ns.map(qaRead)),base.filter(n=>/^__DS__(SRID|COLM|SMAP)__/.test(n)));
  await nav.click();assert.equal(await page.locator("#heading").innerText(),"Sort & Build CSV");
  const store=page.locator("#ds82-store");await store.selectOption({label:"Wide"});
  await page.locator("#ds82-key-0").selectOption({label:"Group"});
  assert.equal(await page.locator("#ds82-key-1 option").filter({hasText:/^Group$/}).count(),0);
  await page.locator("#ds82-key-1").selectOption({label:"Date"});await page.locator("#ds82-dir-1").selectOption("DESC");await page.locator("#ds82-key-2").selectOption({label:"ID"});
  await page.locator("#ds82-output").fill("Sorted.csv");await page.locator("#ds82-comments").fill("Full-width stable sort");
  assert(await page.locator("#ds82-run").isEnabled());await page.locator("#ds82-view").click();
  const workflow=await page.locator("#ds82-text").textContent();assert.match(workflow,/^DS-WORKFLOW 1\.0;/);assert(!workflow.includes("WORKFLOW RUN ID"));assert.match(workflow,/SORT TEXT;\s*COLUMN 'Group' ASC;\s*COLUMN 'Date' DESC;\s*COLUMN 'ID' ASC;/);await page.locator("#ds82-close").click();
  const dl=page.waitForEvent("download");await page.locator("#ds82-export").click();assert.equal(fs.readFileSync(await(await dl).path(),"utf8"),workflow);
  await page.screenshot({path:path.join(root,".build85-test","sort-editor.png")});
  await page.locator("#ds82-run").click();await page.waitForFunction(()=>document.getElementById("ds82-summary")?.textContent.includes("Executed ·"),{},{timeout:120000}).catch(async e=>{console.error("Sort status:",await page.locator("#ds82-status").innerText());throw e});
  const names=await page.evaluate(()=>qaFiles());assert(names.includes("Sorted.csv"));assert.equal(await page.evaluate(()=>qaRead("Sorted.csv")),expected);assert.equal(await page.evaluate(()=>qaRead("Wide.csv")),source.slice(1));
  assert.deepEqual(await page.evaluate(()=>qaScratch()),[]);assert.deepEqual(await page.evaluate(ns=>Promise.all(ns.map(qaRead)),base.filter(n=>/^__DS__(SRID|COLM|SMAP)__/.test(n))),retained);
  const additions=names.filter(n=>!base.includes(n));const second=additions.filter(n=>workflowFile.test(n));assert.equal(second.length,1);await verifyLink(second[0],additions.find(n=>n.startsWith("__DS__RCPT__")),1);console.log("Sort additions:",additions);const w=additions.find(n=>n.startsWith("__DS__WORK__")),r=additions.find(n=>n.startsWith("__DS__RCPT__"));assert(w&&r);const ordinary=additions.filter(n=>![w,r,"Sorted.csv",second[0]].includes(n));for(const n of ordinary){assert.match(n,/^__DS__SMAP__/,"Only ordinary Work Order registry evidence may be added");assert.match(await page.evaluate(n=>qaRead(n),n),/wko_status,wko_alias,wko_filename/i,"Sort must not create a new Store map");}assert(ordinary.length<=1);assert.match(await page.evaluate(n=>qaRead(n),w),/SORT AND BUILD CSV/);const receipt=codec.ds84ReceiptLegacy(await page.evaluate(n=>qaRead(n),r));assert.match(receipt,/OPERATION: SORT AND BUILD CSV/);assert.match(receipt,/RESULT: SUCCESS/);assert.match(receipt,/ORIGINAL_SOURCE_WIDTH: 500/);assert.match(receipt,/ROWS_EXPORTED: 6/);assert.match(receipt,/PERSISTENT_SORT_INDEX_FILES: 0/);
  await page.locator("#ds82-preview").click();await page.locator("#ds82-viewer").waitFor();assert.equal(await page.locator("#ds82-text").textContent(),expected);await page.locator("#ds82-close").click();
  console.log("PASS certified browser materialization of three out of 500 columns; stable full-width sort, exact bytes, one SRID, Work Order/Receipt and temporary disk cleanup, preview and workflow export");
  // Existing production workflow importer must recognise and run the sort order.
  await page.locator("#ds65-workflow-nav").click();await page.locator("#ds30-file").setInputFiles({name:"Sort.dsworkflow",mimeType:"text/plain",buffer:Buffer.from(workflow)});
  await page.waitForFunction(()=>document.getElementById("ds30-drop").textContent.includes("Workflow syntax valid"),{},{timeout:60000});
  await page.locator("#ds30-run").click();
  await page.waitForFunction(()=>["Completed","Failed"].includes(document.getElementById("ds69-monitor-state")?.textContent),{},{timeout:120000});
  assert.equal(await page.locator("#ds69-monitor-state").textContent(),"Completed",await page.locator("#ds69-monitor-error").textContent());
  const after=await page.evaluate(()=>qaFiles()),version=after.find(n=>/^Sorted_.*\.csv$/.test(n));assert(version,"Expected unique versioned output");assert.equal(await page.evaluate(n=>qaRead(n),version),expected);assert.equal(await page.evaluate(()=>qaRead("Sorted.csv")),expected);assert.deepEqual(await page.evaluate(()=>qaScratch()),[]);
  assert.equal(after.filter(n=>n.startsWith("__DS__SRID__")).length,1);
  const third=after.filter(n=>!names.includes(n)&&workflowFile.test(n));assert.equal(third.length,1);
  const saved=await verifyLink(third[0],after.find(n=>!names.includes(n)&&n.startsWith("__DS__RCPT__")),1);
  // Reimport the actual executed snapshot and replay it as a new workflow.
  await page.locator("#ds30-file").setInputFiles({name:third[0],mimeType:"text/plain",buffer:Buffer.from(saved)});
  await page.waitForFunction(()=>document.getElementById("ds30-drop").textContent.includes("Workflow syntax valid"),{},{timeout:60000});
  await page.locator("#ds30-run").click();
  await page.waitForFunction(()=>["Completed","Failed"].includes(document.getElementById("ds69-monitor-state")?.textContent),{},{timeout:120000});
  assert.equal(await page.locator("#ds69-monitor-state").textContent(),"Completed");
  const replayed=await page.evaluate(()=>qaFiles()),fourth=replayed.filter(n=>!after.includes(n)&&workflowFile.test(n));assert.equal(fourth.length,1);assert.notEqual(fourth[0],third[0]);await verifyLink(fourth[0],replayed.find(n=>!after.includes(n)&&n.startsWith("__DS__RCPT__")),1);
  assert.equal(await page.evaluate(n=>qaRead(n),third[0]),saved);
  console.log("PASS executed snapshot imported as a fresh workflow; original bytes preserved");
  await page.locator("#ds30-unload").click();
  await page.evaluate(async fixtures=>{for(const [n,t] of fixtures)await qaPut(n,t)},["Example_A.csv","Example_B.csv"].map(n=>[n,fs.readFileSync(path.join(root,candidate,"docs/examples",n),"utf8")]));
  const compound=path.join(root,candidate,"docs/examples/03-Compound-Materialization.dsworkflow");
  const preCompound=await page.evaluate(()=>qaFiles());
  await page.locator("#ds30-file").setInputFiles({name:path.basename(compound),mimeType:"text/plain",buffer:Buffer.from(fs.readFileSync(compound,"utf8").replaceAll("Example Analyst","ExampleAnalyst"))});
  await page.waitForFunction(()=>!document.getElementById("ds30-run").disabled,{},{timeout:90000});
  const imported=await page.evaluate(()=>qaFiles());assert.deepEqual(imported,preCompound,"Import must not write artifacts");
  await page.locator("#ds30-run").click();
  await page.waitForFunction(()=>["Completed","Failed"].includes(document.getElementById("ds69-monitor-state")?.textContent),{},{timeout:120000});
  assert.equal(await page.locator("#ds69-monitor-state").textContent(),"Completed",await page.locator("#ds69-monitor-error").textContent());
  const postCompound=await page.evaluate(()=>qaFiles()),delta=postCompound.filter(n=>!preCompound.includes(n));
  const compoundFiles=delta.filter(n=>workflowFile.test(n)),receipts=delta.filter(n=>n.startsWith("__DS__RCPT__"));
  assert.equal(compoundFiles.length,1);assert.equal(receipts.length,2);
  const positions=[];
  for(const r of receipts){const t=codec.ds84ReceiptLegacy(await page.evaluate(n=>qaRead(n),r));const p=Number(t.match(/WORK_ORDER_POSITION: (\d+)/)?.[1]);positions.push(p);await verifyLink(compoundFiles[0],r,p);}
  assert.deepEqual(positions.sort(),[1,2]);console.log("PASS compound workflow: one snapshot, two receipts, distinct one-based positions, ZIP metadata without base64");
  // Exercise a second artifact class and successor SMAP, not only materialization.
  await page.locator("#ds30-unload").click();
  const maskBefore=await page.evaluate(()=>qaFiles());
  await page.locator("#ds30-file").setInputFiles(path.join(root,candidate,"docs/examples/04-Create-Filter-Mask.dsworkflow"));
  await page.waitForFunction(()=>!document.getElementById("ds30-run").disabled,{},{timeout:90000});
  await page.locator("#ds30-run").click();
  await page.waitForFunction(()=>["Completed","Failed"].includes(document.getElementById("ds69-monitor-state")?.textContent),{},{timeout:120000});
  assert.equal(await page.locator("#ds69-monitor-state").textContent(),"Completed",await page.locator("#ds69-monitor-error").textContent());
  const maskAdded=(await page.evaluate(()=>qaFiles())).filter(n=>!maskBefore.includes(n));
  assert.equal(maskAdded.filter(n=>/^__DS__MASK__ANALYST0__/.test(n)).length,1);
  assert(maskAdded.some(n=>/^__DS__SMAP__ANALYST0__/.test(n)));
  await verifyLink(maskAdded.find(n=>workflowFile.test(n)),maskAdded.find(n=>n.startsWith("__DS__RCPT__")),1);
  console.log("PASS MASK, successor SMAP and linked workflow/receipt namespace");
  // Refuse the write before dispatch: no snapshot or analytical receipt/output should exist.
  await page.locator("#ds30-unload").click();
  await page.locator("#ds30-file").setInputFiles({name:"Refuse.dsworkflow",mimeType:"text/plain",buffer:Buffer.from(workflow)});
  await page.waitForFunction(()=>!document.getElementById("ds30-run").disabled,{},{timeout:90000});
  const beforeRefusal=await page.evaluate(()=>qaFiles());await page.evaluate(()=>{window.qaRefuseWorkflow=true});
  await page.locator("#ds30-run").click();
  await page.waitForFunction(()=>["Completed","Failed"].includes(document.getElementById("ds69-monitor-state")?.textContent),{},{timeout:120000});
  assert.equal(await page.locator("#ds69-monitor-state").textContent(),"Failed");
  const refused=await page.evaluate(()=>qaFiles()),unexpected=refused.filter(n=>!beforeRefusal.includes(n)&&!/^__DS__HELP__/.test(n));assert.deepEqual(unexpected,[]);
  console.log("PASS forced snapshot staging refusal prevents analytical dispatch");
  assert(refused.filter(n=>n.startsWith("__DS__")).every(n=>/^__DS__[A-Z]{3,4}__ANALYST0__/.test(n)),refused.join("\n"));assert.deepEqual(errors,[]);console.log("PASS exported workflow replay, collision versioning, exact output, no additional SRID or scratch, Build 86 manifest and navigation verified");
  // Exercise actual pre-write certification guard against namespace collisions and the older governed storage grammar.
  const beforeGuard=await page.evaluate(()=>qaFiles());
  const collision=await page.evaluate(async()=>{try{await ds85Probe(await window.showDirectoryPicker(),"Analyst099");return "UNEXPECTED_SUCCESS"}catch(e){return e.message}});
  assert.match(collision,/Certifier namespace already reserved or unresolved: ANALYST0/);
  assert.deepEqual(await page.evaluate(()=>qaFiles()),beforeGuard);
  const legacy="__DS__COLM__20261229T213045123Z__00000000-0000-4000-8000-000000000001.csv";
  await page.evaluate(n=>qaPut(n,"old governed evidence"),legacy);
  const oldFiles=await page.evaluate(()=>qaFiles());
  const refusal=await page.evaluate(async()=>{try{await ds85Probe(await window.showDirectoryPicker(),"Analyst001");return "UNEXPECTED_SUCCESS"}catch(e){return e.message}});
  assert.match(refusal,/Older governed evidence detected/);
  assert.deepEqual(await page.evaluate(()=>qaFiles()),oldFiles);
  assert.equal(await page.evaluate(n=>qaRead(n),legacy),"old governed evidence");
  console.log("PASS colliding Certifier namespaces and older Suitcases refused before writes; prior evidence unchanged");
  await context.close();
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
