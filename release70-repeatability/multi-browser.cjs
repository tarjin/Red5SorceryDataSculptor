const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
global.ds31NormalizeCore=()=>require("../candidate/cp042-build46-work-order-navigation/normalize-core.js");
global.ds33BuildCore=()=>require("../candidate/cp042-build46-work-order-navigation/build-csv-core.js");
const core=require("../app/workflow-core.js"),root=process.cwd(),qa=path.join(root,"qa-results70-repeatability");fs.mkdirSync(qa,{recursive:true});
const prep={name:"Select fixture columns",source:"Fixture.csv",store:"Fixture",columns:[{ordinal:1,alias:"Name"},{ordinal:2,alias:"ID"}]};
const trim={name:"Trim names",normalize:true,store:"Fixture",column:"Name",output:"Clean Name",mode:"trim",arg:"",whitespace:"both"};
const build={name:"Build output",buildCsv:true,store:"Fixture",columns:["Clean Name","ID"],expression:null,output:"Output.csv"};
const restore={name:"Materialize exported CSV",source:"Output.csv",store:"Roundtrip",columns:[{ordinal:1,alias:"Name"},{ordinal:2,alias:"ID"}]};
const finish={name:"Roundtrip output",buildCsv:true,store:"Roundtrip",columns:["Name","ID"],expression:null,output:"Roundtrip.csv"};
const make=(master,jobs)=>core.serialize({main:[master],procedures:[{name:master,calls:jobs.map(j=>j.name)}],subprocedures:jobs});
const file=(name,body)=>({name,mimeType:"text/plain",buffer:Buffer.from(body)});
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");let p=path.resolve(root,"."+decodeURIComponent(u.pathname));
  if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,"index.html");
  if(!fs.existsSync(p)){res.writeHead(404).end();return;}
  res.setHeader("Content-Type",p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"application/javascript; charset=utf-8":"application/octet-stream");
  fs.createReadStream(p).pipe(res);
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  for(const [width,scenario] of [[1440,"files"],[1024,"compound"],[1440,"failure"],[1024,"stop"],[1440,"cancel"],[1440,"chain"]]){
   const c=await browser.newContext({viewport:{width,height:width===1440?900:768}}),page=await c.newPage(),errors=[];
   page.on("pageerror",e=>errors.push(e.message));page.on("dialog",d=>d.accept());
   await page.addInitScript(()=>{
    let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle("Build70 disposable",{create:true});if(!folder.queryPermission)Object.defineProperty(folder,"queryPermission",{value:async()=>"granted"});if(!folder.requestPermission)Object.defineProperty(folder,"requestPermission",{value:async()=>"granted"});}return folder;};
    window.showDirectoryPicker=get;
    window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close();};
    window.qaFiles=async()=>{const names=[];for await(const n of(await get()).keys())names.push(n);return names.sort()};
    window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text();
   });
   await page.goto("http://127.0.0.1:"+server.address().port+"/candidate/cp042-build70-repeatability/");
   await page.locator("#ds65-workflow-nav").waitFor({timeout:60000});await page.evaluate(async scenario=>{let rows=scenario==="cancel"||scenario==="stop"?200000:3;let b="Name,ID\n";while(rows-->0)b+=" Alpha ,1\n";await qaPut("Fixture.csv",b);if(scenario==="failure")await qaPut("Other.csv","Name,ID\nOther,9\n")},scenario);
   await page.locator("#chooseSuitcase").click();await page.locator("#cp040Purpose").fill("Build 70 disposable governed acceptance");await page.locator("#ds47Certifier").fill("Analyst001");await page.locator("#cp040Certify").click();
   await page.waitForFunction(()=>!document.getElementById("ds65-workflow-nav").disabled,{},{timeout:60000});await page.locator("#ds65-workflow-nav").click();
   const before=await page.evaluate(()=>qaFiles());
   const list=scenario==="chain"?[file("Chain.dsworkflow",make("Chain",[prep,trim,build,restore,finish]))]:scenario==="compound"?[file("Full.dsworkflow",make("Complete",[prep,trim,build]))]:[file("Prepare.dsworkflow",make("Prepare",[prep])),file("Trim.dsworkflow",make("Trim",[trim])),file("Output.dsworkflow",make("Output",[build]))];
   if(scenario==="failure")list.splice(1,0,file("Other.dsworkflow",make("Other",[{name:"Materialize other",source:"Other.csv",store:"Other",columns:[{ordinal:1,alias:"Name"}]}])));
   await page.locator("#ds30-file").setInputFiles(list);
   await page.waitForFunction(()=>document.getElementById("ds70-validation").textContent.includes("passed")||document.getElementById("ds70-validation").textContent.includes("refused"),{},{timeout:90000});
   assert.match(await page.locator("#ds70-validation").textContent(),/passed/i,"Initial preflight");assert.match(await page.locator("#ds30-drop").innerText(),/Workflow ready to run/);assert.equal(await page.locator("#ds46-nav-scroll #tree").count(),0);assert(!await page.locator("#ds70-manual-orders").isVisible());assert.deepEqual(await page.evaluate(()=>qaFiles()),before,"No publication on import/preflight");
   if(scenario==="files"){
    await page.getByRole("button",{name:"Move up Trim.dsworkflow"}).click();
    await page.waitForFunction(()=>document.getElementById("ds70-validation").textContent.includes("refused"),{},{timeout:60000});assert(await page.locator("#ds30-run").isDisabled());assert.match(await page.locator("#ds30-drop").innerText(),/Workflow blocked/);
    await page.getByRole("button",{name:"Move down Trim.dsworkflow"}).click();await page.waitForFunction(()=>document.getElementById("ds70-validation").textContent.includes("passed"),{},{timeout:60000});
    const dl=page.waitForEvent("download");await page.locator("#ds30-export").click();const d=await dl;const loc=await d.path(),combined=fs.readFileSync(loc,"utf8");assert.equal(core.parse(combined).jobs.length,3);
   }
   if(scenario==="failure"){
    // Deterministic runtime change between completed first job and the second
    // preflight: intercept the UI observation, before the next native dispatch.
    await page.evaluate(()=>{const original=window.qaPut;let seen=false;new MutationObserver(()=>{if(!seen&&document.getElementById("ds69-monitor-count")?.textContent.startsWith("1 of")){seen=true;void original("Other.csv","Name,ID\nChanged,10\nChanged,11\n")}}).observe(document.getElementById("ds69-monitor-count"),{subtree:true,childList:true,characterData:true})});
   }
   await page.locator("#ds30-run").click();
   if(scenario==="stop"||scenario==="cancel"){
    await page.waitForFunction(()=>document.getElementById("ds70-monitor-list")?.textContent.includes("Running"),{},{timeout:90000});
    await page.locator(scenario==="stop"?"#ds70-stop":"#ds70-cancel").click();
   }
   await page.waitForFunction(()=>["completed","failed","stopped","cancelled"].includes(document.getElementById("ds69-monitor").dataset.state),{},{timeout:120000});
   const outcome=await page.locator("#ds69-monitor").getAttribute("data-state");let names=await page.evaluate(()=>qaFiles());
   console.log(scenario,outcome,await page.locator("#ds70-monitor-list").innerText(),await page.locator("#ds69-monitor-error").textContent());
   if(["files","compound","chain"].includes(scenario)){
    assert.equal(outcome,"completed");assert(names.includes("Output.csv"));assert.match(await page.evaluate(()=>qaRead("Output.csv")),/Alpha/);assert.equal(names.filter(n=>n.startsWith("__DS__RCPT__")).length,scenario==="chain"?5:3);
    if(scenario==="files"||scenario==="chain"){
      const first=await page.evaluate(()=>qaRead("Output.csv")),oldNames=names.slice();
      await page.waitForFunction(()=>document.getElementById("ds70-validation").textContent.includes("passed")&&!document.getElementById("ds30-run").disabled,{},{timeout:90000});
      assert.match(await page.locator("#ds70-validation").textContent(),/Output_1.csv/);await page.locator("#ds30-run").click();
      await page.waitForFunction(()=>["completed","failed"].includes(document.getElementById("ds69-monitor").dataset.state),{},{timeout:120000});
      assert.equal(await page.locator("#ds69-monitor").getAttribute("data-state"),"completed",await page.locator("#ds69-monitor-error").textContent());
      names=await page.evaluate(()=>qaFiles());assert(names.includes("Output_1.csv"));assert.equal(await page.evaluate(()=>qaRead("Output_1.csv")),first);assert.equal(await page.evaluate(()=>qaRead("Output.csv")),first);
      assert(oldNames.every(n=>names.includes(n)),"All old physical artifacts remain");
      assert.equal(names.filter(n=>n.startsWith("__DS__RCPT__")).length,scenario==="chain"?10:6);
      const receipts=await page.evaluate(async()=>Promise.all((await qaFiles()).filter(n=>n.startsWith("__DS__RCPT__")).map(qaRead)));
      assert(receipts.some(x=>x.includes('OUTPUT_FILENAME: "Output.csv"')&&x.includes('PUBLISHED_OUTPUT_FILENAME: "Output_1.csv"')),"Receipt requested + actual");
      if(scenario==="chain"){
        assert(names.includes("Roundtrip_1.csv"));assert.equal(await page.evaluate(()=>qaRead("Roundtrip_1.csv")),await page.evaluate(()=>qaRead("Roundtrip.csv")));
        // Materialization Receipt records source + physical successor SMAP; the
        // downstream Build CSV Receipt records actual alias + physical base SMAP.
        const mat=receipts.find(x=>x.includes('OPERATION: MATERIALIZE')&&x.includes('SOURCE_FILENAME: "Output_1.csv"')&&x.includes("RESULT: SUCCESS"));
        assert(mat,"Second-attempt materialization records the newly published CSV");
        const map=/^SUCCESSOR_MAP_FILENAME: "([^"]+)"$/m.exec(mat)?.[1];assert(map&&names.includes(map),"Retained successor map");
        const out=receipts.find(x=>x.includes('PUBLISHED_OUTPUT_FILENAME: "Roundtrip_1.csv"')&&x.includes('STORE_ALIAS: "Roundtrip_1"')&&x.includes('BASE_MAP_FILENAME: "'+map+'"')&&x.includes("RESULT: SUCCESS"));
        assert(out,"Second-attempt Build CSV binds the same new physical SMAP");console.log("PASS chained same-run physical CSV, SMAP and Receipt linkage");
      }
      else{
        await page.locator("#ds30-file").setInputFiles([file("Full.dsworkflow",make("Complete",[prep,trim,build]))]);await page.waitForFunction(()=>document.getElementById("ds70-validation").textContent.includes("passed")&&!document.getElementById("ds30-run").disabled,{},{timeout:90000});
        await page.locator("#ds30-run").click();await page.waitForFunction(()=>["completed","failed"].includes(document.getElementById("ds69-monitor").dataset.state),{},{timeout:120000});
        assert.equal(await page.locator("#ds69-monitor").getAttribute("data-state"),"completed",await page.locator("#ds69-monitor-error").textContent());
        names=await page.evaluate(()=>qaFiles());assert(names.includes("Output_2.csv"));assert.equal(names.filter(n=>n.startsWith("__DS__RCPT__")).length,9);
        await page.waitForFunction(()=>document.getElementById("ds70-validation").textContent.includes("passed")&&!document.getElementById("ds30-run").disabled,{},{timeout:90000});
        await page.locator("#ds30-unload").click();await page.locator("#ds46-jump-orders").click();await page.locator("#ds70-manual-orders").waitFor({state:"visible",timeout:15000});assert(await page.locator("#newOrder").isVisible());
        assert.equal(await page.locator("#tree details[data-node]").count(),0,"No duplicate imported manual drafts");
        await page.locator("#newOrder").click();await page.locator("#draftName").fill("Manual CSV test");await page.locator("#nameForm button[type=submit]").click();
        if(!await page.locator("#ds65-feature-explorer").evaluate(e=>e.open))await page.locator("#ds65-feature-explorer > summary").click();if(!await page.locator("#ds69-filtering-group").evaluate(e=>e.open))await page.locator("#ds69-filtering-group > summary").click();
        await page.locator('[data-ds46-feature="buildcsv"]').click();await page.locator("#ds46-destination").selectOption({label:"Manual CSV test"});await page.locator("#ds46-add").click();
        await page.locator("#ds33Map").selectOption({label:"Fixture"});await page.locator("#ds33All").click();await page.locator("#ds33Output").fill("Output.csv");await page.locator("#ds33Run").click();
        // Poll from the test runner, not waitForFunction's Promise truthiness.
        const waitManualReceipt=async(n,count)=>{const until=Date.now()+90000;let state;do{
          state=await page.evaluate(async({n,count})=>{const names=await qaFiles(),status=document.getElementById("ds33Status")?.textContent||"",receipts=names.filter(x=>x.startsWith("__DS__RCPT__"));return {names,status,ready:names.includes(n)&&receipts.length===count&&status.includes(n+" ·")&&status.includes("Receipt committed")&&!document.getElementById("ds33Run")?.disabled}},{n,count});
          if(state.ready)return;await new Promise(r=>setTimeout(r,100));
        }while(Date.now()<until);throw Error("Timed out waiting for manual receipt: "+n+" "+JSON.stringify(state));};
        await waitManualReceipt("Output_3.csv",10);await page.locator("#ds33Run").click();await waitManualReceipt("Output_4.csv",11);
        names=await page.evaluate(()=>qaFiles());assert.equal(names.filter(n=>n.startsWith("__DS__RCPT__")).length,11);const manualReceipts=await page.evaluate(async()=>Promise.all((await qaFiles()).filter(n=>n.startsWith("__DS__RCPT__")).map(qaRead)));for(const n of ["Output_3.csv","Output_4.csv"])assert(manualReceipts.some(x=>x.includes('OUTPUT_FILENAME: "Output.csv"')&&x.includes('PUBLISHED_OUTPUT_FILENAME: "'+n+'"')&&x.includes("RESULT: SUCCESS")),n+" retained successful Receipt");assert.equal(await page.evaluate(()=>qaRead("Output.csv")),first);console.log("PASS manual Build CSV auto versions Output_3.csv and Output_4.csv");
      }
      console.log("PASS repeat in same Suitcase",scenario,names.filter(n=>n.endsWith(".csv")&&!n.startsWith("__DS__")));
    }
   }else if(scenario==="failure"){
    assert.equal(outcome,"failed");assert(!names.includes("Output.csv"));const help=names.find(n=>n.startsWith("__DS__HELP__"));assert(help,"Retained HELP");assert.match(await page.evaluate(n=>qaRead(n),help),/Diagnostic checklist/);assert.match(await page.locator("#ds70-monitor-list").innerText(),/Not Executed/);
   }else{
    assert.equal(outcome,scenario==="stop"?"stopped":"cancelled");assert(!names.includes("Output.csv"));assert(!names.some(n=>n.startsWith("__DS__HELP__")));
   }
   assert.deepEqual(errors,[],"Browser errors");await page.screenshot({path:path.join(qa,scenario+"-"+width+".png"),fullPage:true});await c.close();
  }
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
