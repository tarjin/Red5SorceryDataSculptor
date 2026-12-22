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

  const {reconstruct}=require("./hierarchy-test-helper.cjs");
  await page.evaluate(()=>qaPut("study.json",'{"study":{"samples":[1,null,2],"empty":[],"literal":"a|~|b"}}'));
  await page.evaluate(()=>qaPut("lines.jsonl",'{"code":"A"}\nnull\n[]'));
  await page.evaluate(b=>qaPut("tree.parquet",new Uint8Array(b)),Array.from(fs.readFileSync(path.join(__dirname,"fixtures","datapage_v2.snappy.parquet"))));
  async function receipt(op){
   const names=(await page.evaluate(()=>qaFiles())).filter(n=>n.startsWith("__DS__RCPT__"));
   for(const name of names){const raw=await page.evaluate(n=>qaRead(n),name);if(raw.includes("OPERATION: "+op+"\n"))return JSON.parse(raw.match(/^IMPORT_CONFIGURATION: (.*)$/m)[1]);}
   throw new Error("Receipt not found: "+op);
  }
  await nav.click();await page.locator("#ds60-open-json-tree").click();
  await page.locator("#ds60-json-source option").filter({hasText:"study.json"}).waitFor({state:"attached"});await page.locator("#ds60-json-source").selectOption("study.json");
  await page.locator("#ds60-json-convert").click();await page.waitForFunction(()=>document.querySelector("#ds60-json-status")?.textContent.includes("Published study-hierarchy.csv"),null,{timeout:30000});
  const out=await page.evaluate(()=>qaRead("study-hierarchy.csv"));assert.deepEqual(reconstruct(out).roots,[["OBJECT",[["study",["OBJECT",[["samples",["ARRAY",[["NUMBER","1"],["NULL",null],["NUMBER","2"]]]],["empty",["ARRAY",[]]],["literal",["STRING","a|~|b"]]]]]]]]);
  const cfg=await receipt("DS-IMPORT JSON HIERARCHY TO CSV");assert.equal(cfg.build,61);assert.equal(cfg.vectors,1);
  await page.locator("#ds60-json-convert").click();await page.waitForFunction(()=>document.querySelector("#ds60-json-status")?.textContent.includes("not certified"));assert.equal(await page.evaluate(()=>qaRead("study-hierarchy.csv")),out);
  await page.locator("#ds60-json-source").selectOption("lines.jsonl");await page.locator("#ds60-json-convert").click();await page.waitForFunction(()=>document.querySelector("#ds60-json-status")?.textContent.includes("Published lines-hierarchy.csv"),null,{timeout:30000});
  assert.deepEqual(reconstruct(await page.evaluate(()=>qaRead("lines-hierarchy.csv"))).roots,[["OBJECT",[["code",["STRING","A"]]]],["NULL",null],["ARRAY",[]]]);
  await nav.click();await page.locator("#ds60-open-parquet-tree").click();await page.locator("#ds59-source option").filter({hasText:"tree.parquet"}).waitFor({state:"attached"});await page.locator("#ds59-source").selectOption("tree.parquet");await page.locator("#ds59-inspect").click();await page.locator("#ds59-column-list table").waitFor();await page.locator("#ds59-clear").click();await page.getByRole("checkbox",{name:"Select e",exact:true}).check();
  await page.locator("#ds59-convert").click();await page.waitForFunction(()=>document.querySelector("#ds59-status")?.textContent.includes("Published tree-hierarchy.csv"),null,{timeout:30000});
  const roots=reconstruct(await page.evaluate(()=>qaRead("tree-hierarchy.csv"))).roots;assert.deepEqual(roots[0],["OBJECT",[["e",["ARRAY",[["INTEGER","1"],["INTEGER","2"],["INTEGER","3"]]]]]]);assert.deepEqual(roots[1],["OBJECT",[["e",["NULL",null]]]]);
  const pcfg=await receipt("DS-IMPORT PARQUET HIERARCHY TO CSV");assert.equal(pcfg.build,61);assert.deepEqual(pcfg.representation.selectedSchema.map(x=>x.name),["e"]);
  assert.equal((await page.evaluate(()=>qaFiles())).filter(n=>n.startsWith("__DS__RCPT__")).length,3);assert.equal((await page.evaluate(()=>qaFiles())).filter(n=>n.startsWith("__DS__SCRT__")).length,0);assert.deepEqual(errors,[]);
  console.log("PASS — Build 63 hierarchy JSON, JSON Lines and Parquet browser workflows, Receipt, logical trees and collision refusal");
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
