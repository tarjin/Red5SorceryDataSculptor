/* Real Chromium, actual composed production-derived JS/WASM runners.
   Actual Chromium Origin Private File System folder; not native Windows picker qualification. */
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const core=require("../app/workflow-core.js");
const root=process.cwd(),qa=path.join(root,"qa-results70-repeatability");fs.mkdirSync(qa,{recursive:true});
const program=core.serialize({main:["Prepare"],procedures:[{name:"Prepare",calls:["Select fixture columns"]}],subprocedures:[{name:"Select fixture columns",source:"Fixture.csv",store:"Fixture.csv",columns:[{ordinal:1,alias:"Name"},{ordinal:2,alias:"ID"}]}]});
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");let p=path.resolve(root,"."+decodeURIComponent(u.pathname));
  if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,"index.html");
  if(!fs.existsSync(p)){res.writeHead(404).end();return;}
  res.setHeader("Content-Type",p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"text/javascript; charset=utf-8":"application/octet-stream");fs.createReadStream(p).pipe(res);
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  for(const viewport of [{width:1440,height:900},{width:1024,height:768}]){
   for(const shouldFail of [false,true]){
    const context=await browser.newContext({viewport}),page=await context.newPage(),errors=[],requests=[];
    page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push(r.url()));
    // OPFS provides genuinely structured-cloneable FileSystemFileHandles to
    // the native reader/parser and persistent writer workers. Only the folder
    // picker is substituted; actual browser filesystem IO is exercised.
    await page.addInitScript(()=>{
     let permissionDelay=0,readDelay=0,changeAt=0;
     const wait=ms=>new Promise(r=>setTimeout(r,ms));
     let folder;
     async function getFolder(){
      if(!folder){
       const root=await navigator.storage.getDirectory();
       folder=await root.getDirectoryHandle("Build 70 synthetic Suitcase",{create:true});
       const getFileHandle=folder.getFileHandle.bind(folder);
       const queryPermission=typeof folder.queryPermission==="function"?folder.queryPermission.bind(folder):async()=>"granted";
       Object.defineProperty(folder,"queryPermission",{configurable:true,value:async opts=>{
        const delay=permissionDelay;permissionDelay=0;if(delay)await wait(delay);
        if(changeAt>0&&--changeAt===0){
         const h=await getFileHandle("Fixture.csv"),w=await h.createWritable();await w.write("Name,ID\nChanged,99\nExtra,2\nDifferent,3\n");await w.close();
        }
        return await queryPermission(opts);
       }});
       if(typeof folder.requestPermission!=="function")Object.defineProperty(folder,"requestPermission",{value:async()=>"granted"});
       Object.defineProperty(folder,"getFileHandle",{configurable:true,value:async(name,options)=>{
        if(readDelay&&name==="Fixture.csv")await wait(readDelay);return getFileHandle(name,options);
       }});
      }
      return folder;
     }
     window.showDirectoryPicker=()=>getFolder();
     window.qaFiles=async()=>{const names=[];for await(const n of (await getFolder()).keys())names.push(n);return names.sort()};
     window.qaRead=async n=>(await(await(await getFolder()).getFileHandle(n)).getFile()).text();
     window.qaPut=async(name,s)=>{const h=await(await getFolder()).getFileHandle(name,{create:true}),w=await h.createWritable();await w.write(s);await w.close()};
     window.qaMake=async(name,rows)=>{
      const h=await(await getFolder()).getFileHandle(name,{create:true}),w=await h.createWritable();
      const row="A".repeat(1019)+",1\n";await w.write("Name,ID\n");
      for(let i=0;i<rows;i+=4096)await w.write(row.repeat(Math.min(4096,rows-i)));
      await w.close();return (await h.getFile()).size;
     };
     window.qaSize=async n=>(await(await(await getFolder()).getFileHandle(n)).getFile()).size;
     window.qaDelayPermission=ms=>{permissionDelay=ms};window.qaDelayRead=ms=>{readDelay=ms};window.qaChangeAtPermission=n=>{changeAt=n};
    });
    await page.goto("http://127.0.0.1:"+server.address().port+"/candidate/cp042-build70-repeatability/");
    const workflow=page.locator("#ds30-workflow"),nav=page.locator("#ds65-workflow-nav"),run=page.locator("#ds30-run"),monitor=page.locator("#ds69-monitor");
    const status=page.locator("#ds30-status"),workspace=page.locator(".workspace");
    await workspace.waitFor({timeout:45000});assert.equal(await nav.getAttribute("aria-current"),"false");assert(await nav.isDisabled());assert.equal(await monitor.isVisible(),false);assert(await page.locator("#ds30-file").isDisabled());
    const source="Name,ID\nAlpha,1\nBeta,2\nGamma,3\n",rows=shouldFail?3:131072;
    const sourceSize=shouldFail?await page.evaluate(async s=>{await qaPut("Fixture.csv",s);return qaSize("Fixture.csv")},source):await page.evaluate(n=>qaMake("Fixture.csv",n),rows);
    const certificateFiles=async()=> (await page.evaluate(()=>qaFiles())).filter(n=>n.startsWith("__DS__CERT__"));
    async function certify(){
     await page.locator("#cp040Purpose").fill("Build 70 governed workflow acceptance using synthetic data.");
     await page.locator("#ds47Certifier").fill("Analyst001");await page.locator("#cp040Certify").click();
     await page.waitForFunction(async()=> (await qaFiles()).some(n=>n.startsWith("__DS__CERT__"))&&document.getElementById("cp040Certify").disabled,{},{timeout:60000});
    }
    const reuse=viewport.width===1440;
    {
     await page.locator("#chooseSuitcase").click();await page.locator("#cp040Purpose").waitFor();
     await certify();await page.waitForFunction(()=>!document.getElementById("ds65-workflow-nav").disabled);await nav.click();await workflow.waitFor();
    }
    const beforeImport=await page.evaluate(()=>qaFiles());
    await page.locator("#ds30-file").setInputFiles({name:"Build69.dsworkflow",mimeType:"text/plain",buffer:Buffer.from(program)});
    await page.waitForFunction(()=>document.getElementById("ds30-run").textContent==="Run Workflow"&&!document.getElementById("ds30-run").disabled);
    assert.deepEqual(await page.evaluate(()=>qaFiles()),beforeImport,"import must not create artifacts");
    assert.equal(await page.locator("#ds30-suitcase-action").count(),0);assert.equal(await page.locator("#ds30-filename").count(),0);assert.equal(await page.locator("#ds30-status").isVisible(),false);assert(await page.locator("#ds30-dependencies").isVisible());
    // Set a deterministic delay on the first verification and, for the refusal
    // case, mutate the source during the next permission check after validation.
    // Observe before clicking Run, so a fast engine cannot escape observation.
    await page.evaluate(()=>{
      window.qaRoutedAway=false;window.qaPhaseSamples=[];
      const bar=document.getElementById("ds69-current-progress"),label=document.getElementById("ds69-current-label"),monitor=document.getElementById("ds69-monitor");
      const record=()=>{if(monitor.hidden)return;const x={phase:label.textContent,value:bar.value,max:bar.max,determinate:bar.hasAttribute("value"),overall:document.getElementById("ds69-monitor-progress").value};const last=qaPhaseSamples.at(-1);if(JSON.stringify(last)!==JSON.stringify(x))qaPhaseSamples.push(x)};
      const observer=new MutationObserver(record);observer.observe(bar,{attributes:true});observer.observe(label,{childList:true,characterData:true,subtree:true});record();
      const check=()=>{if(!monitor.hidden&&monitor.dataset.state==="running"&&(document.getElementById("ds30-workflow").hidden||!document.querySelector(".workspace").hidden))window.qaRoutedAway=true};
      new MutationObserver(check).observe(document.querySelector(".layout"),{subtree:true,attributes:true,attributeFilter:["hidden"]});
      window.qaRunClicks=0;document.getElementById("ds30-run").addEventListener("click",()=>qaRunClicks++);
    });
    await page.evaluate(f=>{qaDelayPermission(2500);qaDelayRead(100);if(f)qaChangeAtPermission(2)},shouldFail);
    await run.click();
    // A single Run click against an explicitly certified Suitcase.
    await monitor.waitFor({timeout:60000});
    assert.equal(await workflow.isVisible(),true,"certification returns directly to Workflow");
    assert.equal(await workspace.isVisible(),false);assert.equal(await nav.getAttribute("aria-current"),"true");
    assert.equal(await run.isVisible(),false);
    assert.equal(await page.getByRole("button",{name:"Execute Workflow",exact:true}).count(),0);
    const certified=await page.evaluate(()=>qaFiles());
    assert.equal(certified.length,2,"exactly one Certificate and source before execution");
    const originalCerts=await certificateFiles();assert.equal(originalCerts.length,1);
    assert.deepEqual(certified,beforeImport,"pre-certified session must not publish a new Certificate");
    assert.equal(await monitor.getAttribute("data-state"),"running");
    assert.equal(await page.locator("#ds69-monitor-progress").evaluate(e=>e.value),0);
    assert.equal(await page.locator("#ds69-current-progress").evaluate(e=>e.hasAttribute("value")),false);
    assert.equal(await page.locator("#ds69-check-state").innerText(),"Running…");
    assert.equal(await page.locator("#ds69-work-state").innerText(),"Pending");
    assert.equal(await page.locator(".sidebar").evaluate(e=>e.inert),true);
    await page.waitForFunction(()=>document.getElementById("ds69-monitor-time").textContent!=="00:00:00");
    assert.equal(await monitor.getAttribute("data-state"),"running");
    await page.screenshot({path:path.join(qa,"workflow-running-"+viewport.width+(shouldFail?"-failure":"")+".png")});
    await page.waitForFunction(()=>["completed","failed"].includes(document.getElementById("ds69-monitor").dataset.state),{},{timeout:90000});
    let outcome=await monitor.getAttribute("data-state");
    if(outcome!==(shouldFail?"failed":"completed")){
     console.error("EXECUTION CONSOLE:",await page.locator("#log").textContent());
     console.error("PUBLISHED ARTIFACTS:",await page.evaluate(()=>qaFiles()));
     await page.screenshot({path:path.join(qa,"unexpected-outcome-"+viewport.width+".png"),fullPage:true});
    }
    assert.equal(outcome,shouldFail?"failed":"completed","Outcome: "+await status.innerText()+" | "+await page.locator("#ds69-monitor-error").textContent()+" | "+errors.join(" | "));
    assert.equal(await workflow.isVisible(),true);assert.equal(await workspace.isVisible(),false);
    assert.equal(await nav.getAttribute("aria-current"),"true");assert.equal(await page.evaluate(()=>qaRoutedAway),false);
    assert.equal(await page.locator(".sidebar").evaluate(e=>e.inert),false);
    assert.equal(await page.evaluate(()=>qaRunClicks),1,"one Run click for complete outcome");
    assert.equal(await page.locator("#ds30-result").count(),0,"duplicate success box removed");
    const elapsed=await page.locator("#ds69-monitor-time").innerText();await page.waitForTimeout(1100);
    assert.equal(await page.locator("#ds69-monitor-time").innerText(),elapsed,"elapsed clock stops on final outcome");
    const published=await page.evaluate(()=>qaFiles());
    if(shouldFail){
     assert.equal(await page.locator("#ds30-result").count(),0);
     assert.equal(await page.locator("#ds69-monitor-progress").evaluate(e=>e.value),0);
     assert.equal(await page.locator("#ds69-check-state").innerText(),"Failed");
     assert.match(await page.locator("#ds69-monitor-error").innerText(),/changed|certified|match/i);
     assert.deepEqual(published,certified,"failed preflight must create no governed files");
    }else{
     assert.equal(await page.locator("#ds69-monitor-progress").evaluate(e=>e.value),1);
     assert.equal(await page.locator("#ds69-work-state").innerText(),"✓ Completed");
     assert.equal(await page.locator("#ds30-loaded").isVisible(),false);
     assert.equal(await page.locator("#ds30-help").isVisible(),false);
     assert.equal(await page.locator("#ds30-status").isVisible(),false);
     assert.equal(await page.locator("#ds30-manual-result").isVisible(),false);
     assert.equal(await monitor.evaluate(e=>{let n=e.nextElementSibling;while(n){if(n.tagName!=="DIALOG"&&!n.hidden&&getComputedStyle(n).display!=="none")return false;n=n.nextElementSibling}return true}),true,"monitor is final visible outcome");
     assert.match(await page.locator("#ds69-monitor-detail").innerText(),/Governed output and Receipt retained/);
     const receipts=published.filter(n=>/^__DS__RCPT__/.test(n));assert.equal(receipts.length,1,"actual retained receipt");const receipt=receipts[0];
     const receiptText=await page.evaluate(n=>qaRead(n),receipt);assert.match(receiptText,/RESULT: SUCCESS/);
     assert.equal(published.filter(n=>n.startsWith("__DS__COLM__")).length,2);
     assert.equal(await page.evaluate(()=>qaSize("Fixture.csv")),sourceSize);
     const samples=await page.evaluate(()=>qaPhaseSamples);
     const sourceSamples=samples.filter(x=>x.phase==="Parsing and writing columns"&&x.determinate&&x.max===sourceSize);
     const partial=sourceSamples.filter(x=>x.value>0&&x.value<x.max);console.log("Native phase samples",JSON.stringify(samples));
     assert(partial.length>=1,"expected actual intermediate source byte progress");
     assert(sourceSamples.every(x=>x.overall===0),"Work Order is incomplete until Receipt retained");
     assert(samples.some(x=>!x.determinate&&x.phase!=="Verifying certified inputs and configuration"),"unmeasured execution phases must be indeterminate");
     assert.deepEqual(await certificateFiles(),originalCerts,"execution must retain original Certificate");
     assert(receiptText.includes(originalCerts[0]),"Receipt must identify reused Certificate");
     // The native post-publication scan must already know every retained file, before navigating.
     await page.locator('[data-view="Suitcases"]').click();await page.locator("#ds69-suitcase-summary").waitFor();
     assert((await page.locator("#ds69-suitcase-summary .ds69-home-counts strong").first().innerText()).replaceAll(",","")===String(published.length),"Home inventory updated after native materialization");
     await page.locator("#openDirectory").click();await page.waitForFunction(()=>document.getElementById("refreshDir")&&!document.getElementById("refreshDir").disabled&&document.querySelector("#dirRows [data-dir-key=CAT]"),{},{timeout:60000});
     const groups=await page.locator("#dirRows > details").evaluateAll(ds=>ds.map(d=>d.dataset.dirKey));assert(groups.includes("CAT")&&groups.includes("WKO")&&groups.includes("RCP"));assert(!groups.includes("PURP")&&!groups.includes("SDIR"));
     await page.locator("#dirRows > [data-dir-key=CAT] > summary").click();
     const store=page.locator('#dirRows [data-dir-key$="|store"]').first();await store.locator(":scope > summary").click();
     const cols=store.locator('[data-dir-key$="|col"]').first();assert(await cols.isVisible());assert.match(await cols.locator(":scope > summary").innerText(),/2 \/ 2 present/);
     for(const n of published.filter(n=>n.startsWith("__DS__COLM__")))assert(await cols.getByText(n,{exact:true}).isVisible());
     assert((await store.locator(":scope > summary").innerText()).includes(rows.toLocaleString("en-US")+" Store rows"));
     await nav.click();await workflow.waitFor();assert.equal(await monitor.getAttribute("data-state"),"completed");

    }
    assert.equal(await monitor.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
    await page.screenshot({path:path.join(qa,"workflow-"+outcome+"-"+viewport.width+".png"),fullPage:true});
    await page.locator("#ds30-unload").click();assert.equal(await monitor.isVisible(),false);
    if(!shouldFail&&reuse){
     // Independently imported workflow with the same active Suitcase: verify
     // inputs again, stay in Workflow, then refuse tampered Certificate.
     await page.locator("#ds30-file").setInputFiles({name:"A second workflow.dsworkflow",mimeType:"text/plain",buffer:Buffer.from(program)});
     await page.waitForFunction(()=>document.getElementById("ds30-run").textContent==="Run Workflow");
     const before=await page.evaluate(()=>qaFiles());
     assert.equal(await page.locator("#ds30-suitcase-action").count(),0);
     assert.equal(await monitor.isVisible(),false,"opening Workflow does not execute");
     assert.deepEqual(await page.evaluate(()=>qaFiles()),before);
     assert.deepEqual(await certificateFiles(),originalCerts);
     await page.evaluate(async n=>qaPut(n,(await qaRead(n))+"\nTAMPERED"),originalCerts[0]);
     await run.click();await page.waitForFunction(()=>document.getElementById("ds69-monitor").dataset.state==="failed");
     assert.match(await page.locator("#ds69-monitor-error").innerText(),/Certificate.*verified|recertify/i);
     assert.deepEqual(await page.evaluate(()=>qaFiles()),before,"tampered Certificate must not publish outputs");
     assert(await nav.isDisabled(),"invalid Certificate locks Workflow");
     await page.locator('[data-view="Suitcases"]').click();await workspace.waitFor();
     if(!await page.locator("#cp040Purpose").isVisible())await page.locator("#cp040Context > summary").click();
     await page.locator("#cp040Certify").waitFor();
     assert.equal(await workflow.isVisible(),false,"invalid Certificate requires explicit certification");
     console.log("PASS second independent imported workflow reused certificate; tampered certificate refused, recertification required");
    }
    assert.deepEqual(errors,[],"browser exceptions");
    assert(requests.every(u=>u.startsWith("http://127.0.0.1:")||u.startsWith("blob:")),"local only");
    console.log("PASS",viewport.width+"×"+viewport.height,outcome,"single Run click, explicit certification when needed, Workflow routing, live clock and genuine phase progress, sole completion monitor, retained outcome, no GUI navigation, local-only OPFS Suitcase");
    await context.close();
   }
  }
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
