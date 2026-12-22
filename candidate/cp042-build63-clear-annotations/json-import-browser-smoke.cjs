/* Build 63 browser acceptance. Chromium with an in-memory File System Access
   test folder, not native Windows permission qualification. */
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=process.env.DS_BASELINE_ROOT||path.resolve(__dirname,"../..");
(async()=>{
 let standaloneReport=null;
 const server=http.createServer((req,res)=>{
   if(req.url==="/__qa_sd55.html"&&standaloneReport){res.setHeader("Content-Type","text/html; charset=utf-8");res.end(standaloneReport);return;}
   const u=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
   let p=u.startsWith("/candidate/cp042-build63-clear-annotations/")?path.resolve(__dirname,u.slice("/candidate/cp042-build63-clear-annotations/".length)):path.resolve(root,"."+u);
   if(!p.startsWith(root+path.sep)&&p!==__dirname&&!p.startsWith(__dirname+path.sep)){res.writeHead(403).end();return;}
   if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,"index.html");
   if(!fs.existsSync(p)){res.writeHead(404).end();return;}
   res.setHeader("Content-Type",p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"text/javascript; charset=utf-8":"application/octet-stream");
   fs.createReadStream(p).pipe(res);
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));page.on("dialog",async d=>{errors.push("Unexpected dialog: "+d.message());await d.dismiss();});
  await page.addInitScript(()=>{
   const files=new Map(),slowReads=new Map();let writes=0;
   function missing(){return new DOMException("Missing","NotFoundError");}
   const dir={name:"Navigation QA",kind:"directory",async queryPermission(){return "granted"},async requestPermission(){return "granted"},
    async isSameEntry(o){return o===dir},async resolve(h){return files.get(h.name)===h?[h.name]:null},
    async getFileHandle(name,{create=false}={}){
      if(!files.has(name)){if(!create)throw missing();let blob=new Blob;const h={kind:"file",name,async isSameEntry(o){return o===h},async getFile(){const f=new File([blob],h.name,{lastModified:1});const delay=slowReads.get(h.name);if(delay){const slice=f.slice.bind(f);f.slice=(...args)=>{const b=slice(...args),read=b.arrayBuffer.bind(b);b.arrayBuffer=async()=>{await new Promise(r=>setTimeout(r,delay));return read()};return b}}return f},async move(newName){if(files.has(newName))throw new DOMException("Target exists","InvalidModificationError");files.delete(h.name);h.name=newName;files.set(newName,h)},async createWritable(){const chunks=[];return {async write(b){chunks.push(typeof b==="string"?b:b instanceof Blob?b:new Uint8Array(b).slice())},async close(){writes++;blob=new Blob(chunks)},async abort(){}}}};files.set(name,h)}
      return files.get(name);
    },async *entries(){yield* files.entries()},async *keys(){yield* files.keys()},async *values(){yield* files.values()},
    async removeEntry(n){if(!files.delete(n))throw missing();}
   };
   window.showDirectoryPicker=async()=>dir;
   window.qaFileCount=()=>files.size;window.qaWriteCount=()=>writes;window.qaDelayRead=(name,ms)=>slowReads.set(name,ms);
   window.qaFiles=()=>[...files.keys()];
   window.qaRead=async n=>(await(await dir.getFileHandle(n)).getFile()).text();
   window.qaPut=async(name,s)=>{const h=await dir.getFileHandle(name,{create:true});const w=await h.createWritable();await w.write(s);await w.close()};

  });
  let researchRequests=0,researchRequest;
  await page.context().route("https://red5sorcerydatasculptor.com/labs/",async route=>{researchRequests++;researchRequest=route.request();await route.fulfill({status:200,contentType:"text/html",body:"<!doctype html><title>LABS research test</title><h1>LABS research test</h1>"});});
  await page.goto("http://127.0.0.1:"+server.address().port+"/candidate/cp042-build63-clear-annotations/");
  const cat=page.locator("#ds46-catalogue"),heading=page.locator("#heading"),tree=page.locator("#tree");
  await cat.waitFor({timeout:30000});assert.equal(await cat.locator("details").count(),4);
  const resources=page.locator("#ds56-resources"),researchLink=resources.getByRole("link",{name:"R&D & Benchmarks (opens in new tab)"});
  assert.equal(await resources.locator("a").count(),3);
  assert.deepEqual(await resources.locator("a").evaluateAll(a=>a.map(x=>[x.getAttribute("href"),x.target,x.rel])),[["docs/","_blank","noopener noreferrer"],["ai/","_blank","noopener noreferrer"],["https://red5sorcerydatasculptor.com/labs/","_blank","noopener noreferrer"]]);
  assert.equal(await researchLink.isVisible(),true);assert.equal(researchRequests,0);
  const feature=id=>cat.locator('[data-ds46-feature="'+id+'"]');
  assert.equal(await feature("calculatedcolumn").count(),1);assert.equal(await feature("describe").count(),1);assert.equal(await feature("@grouped").count(),1);
  for(const id of ["select","normalizedatetime","trimwhitespace","replacevalues","replacetext","mergecolumns","splitcolumns","calculatedcolumn","filtermask","combinemasks","filtertext","buildcsv","frequency","describe","@grouped"]){
   await feature(id).click();assert.equal(await feature(id).getAttribute("aria-current"),"true");assert.equal(await page.locator("#ds46-choose").count(),1);assert.equal(await page.evaluate(()=>qaFileCount()),0);
  }
  await page.locator("#ds46-choose").click();await page.locator("#cp040Purpose").fill("Build 46 navigation qualification test");
  assert.equal(await page.locator("#cp040Certify").isDisabled(),true);
  assert.equal(await page.locator("#ds47Certifier").getAttribute("placeholder"),"Enter your name or user ID");
  assert.equal(await page.locator("#ds50Project").getAttribute("placeholder"),"Enter a project name, code or ID");
  assert.equal(await page.locator("#ds50Project").inputValue(),"");
  await page.locator("#ds47Certifier").fill("Analyste Élodie");await page.locator("#ds50Project").fill("Projet α");
  assert.equal(await page.locator("#cp040Certify").isEnabled(),true);
  await page.locator("#cp040Certify").click();await tree.locator("#newOrder").waitFor();
  const cert=(await page.evaluate(()=>qaFiles())).find(x=>x.startsWith("__DS__CERT__"));
  const certificate=await page.evaluate(n=>qaRead(n),cert);assert.match(certificate,/Analyste Élodie/);assert.match(certificate,/Projet α/);assert.match(certificate,/EXECUTION ENVIRONMENT/);
  assert.match(await page.evaluate(()=>sessionStorage.getItem("red5sorcery.ds47.active-certificate.v1")),/Analyste Élodie/);
  const nav=page.locator('[data-view="DS-IMPORT"]');
  await page.evaluate(()=>qaPut("study.json",'{"records":[{"id":"001","contacts":[{"email":"a@x","phone":"01"},{"email":"b@x","phone":"02"}]},{"id":"002","contacts":[]}]}'));
  await nav.click();await page.locator("#ds58-open-json").click();await page.locator("#ds58-source option").filter({hasText:"study.json"}).waitFor({state:"attached"});await page.locator("#ds58-source").selectOption("study.json");await page.locator("#ds58-record-path").fill("/records");
  await page.locator("#ds58-inspect").click();await page.locator("#ds58-preview ul").waitFor();assert.match(await page.locator("#ds58-preview").innerText(),/contacts/);
  await page.locator("#ds58-use").click();assert.match(await page.locator("#ds58-fields").innerText(),/contacts/);
  for(const b of await page.locator("#ds58-fields button").all().then(x=>x.map(()=>null)))await page.locator("#ds58-fields button").first().click();
  for(const [mode,field,element,alias] of [["scalar","/id","","ID"],["vector","/contacts","/email","Email"],["vector","/contacts","/phone","Phone"]]){
   await page.locator("#ds58-field-mode").selectOption(mode);await page.locator("#ds58-field-path").fill(field);if(mode==="vector")await page.locator("#ds58-element-path").fill(element);await page.locator("#ds58-alias").fill(alias);await page.locator("#ds58-add").click();
  }
  await page.locator("#ds58-convert").click();await page.waitForFunction(()=>document.querySelector("#ds58-status")?.textContent.includes("Published study-import.csv"),null,{timeout:30000});
  const out=await page.evaluate(()=>qaRead("study-import.csv"));assert.equal(out,'ID,Email,Phone\n001,a@x|~|b@x,01|~|02\n002,"",""\n');
  const rn=(await page.evaluate(()=>qaFiles())).find(n=>n.startsWith("__DS__RCPT__"));const raw=await page.evaluate(n=>qaRead(n),rn);assert.match(raw,/OPERATION: DS-IMPORT JSON TO CSV/);assert.match(raw,/RESULT: SUCCESS/);assert.match(raw,/ROW_COUNT: 2/);assert.match(raw,/DS47_CERTIFICATE_FILENAME/);assert.match(raw,/SOURCE_SHA256: [a-f0-9]{64}/);const cfg=JSON.parse(raw.match(/^IMPORT_CONFIGURATION: (.*)$/m)[1]);assert.equal(cfg.build,61);assert.equal(cfg.representation.delimiter,"|~|");assert.equal(cfg.representation.fields[1].alignedGroup,"/contacts");assert.equal(cfg.representation.fields[2].alignedGroup,"/contacts");
  await page.locator("#ds58-convert").click();await page.waitForFunction(()=>document.querySelector("#ds58-status")?.textContent.includes("not certified"));assert.equal(await page.evaluate(()=>qaRead("study-import.csv")),out);assert.equal((await page.evaluate(()=>qaFiles())).filter(n=>n.startsWith("__DS__RCPT__")).length,1);assert.equal((await page.evaluate(()=>qaFiles())).filter(n=>n.startsWith("__DS__SCRT__")).length,0);assert.deepEqual(errors,[]);
  console.log("PASS — Build 63 JSON projection, position-aligned vectors, receipt declaration and collision refusal in Chromium (simulated Suitcase permission API)");
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
