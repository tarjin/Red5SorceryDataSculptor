"use strict";
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),candidate="/app/",manifest=JSON.parse(fs.readFileSync(path.join(root,"app/build81","build-manifest.json"),"utf8"));
const server=http.createServer((req,res)=>{
 let p=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);
 if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,"index.html");
 if(!fs.existsSync(p)){res.writeHead(404).end();return;}
 res.setHeader("Content-Type",p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"application/javascript; charset=utf-8":"application/octet-stream");fs.createReadStream(p).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),page=await context.newPage(),errors=[],requests=[];
  page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push(r.url()));
  await page.addInitScript(()=>{let dir;window.showDirectoryPicker=async()=>{if(!dir){dir=await(await navigator.storage.getDirectory()).getDirectoryHandle("Build 81 disposable",{create:true});for(const k of ["queryPermission","requestPermission"])if(!dir[k])Object.defineProperty(dir,k,{value:async()=>"granted"});}return dir;};window.qaFiles=async()=>{const d=await window.showDirectoryPicker(),names=[];for await(const [n] of d.entries())names.push(n);return names;};window.qaRead=async n=>await(await(await(await window.showDirectoryPicker()).getFileHandle(n)).getFile()).text();});
  const base="http://127.0.0.1:"+server.address().port;
  async function goto(route){await page.goto(base+route);try{await page.locator("#ds65-workflow-nav").waitFor({timeout:30000});}catch(e){console.error("Startup status:",await page.locator("body").innerText().catch(()=>""),errors);throw e;}}
  async function certify(purpose){
   await page.locator("#cp040Purpose").fill(purpose);await page.locator("#ds47Certifier").fill("Analyst001");await page.locator("#cp040Certify").click();
   await page.waitForFunction(()=>!document.querySelector('[data-ds46-feature="select"]').disabled,{},{timeout:60000});
  }
  const certs=()=>page.evaluate(async()=>(await window.qaFiles()).filter(n=>n.startsWith("__DS__CERT__")));
  // Actual Build 80 certificate created through the original production UI.
  await goto("/release81-production/build80-baseline.html");await page.locator("#chooseSuitcase").click();await certify("Historical Build 80 certificate");
  const [oldName]=await certs();assert(oldName);const oldHTML=await page.evaluate(n=>qaRead(n),oldName);assert.match(oldHTML,/"format":3/);assert(!oldHTML.includes("Data Sculptor Build Details"));
  console.log("PASS Build 80 format-3 certificate created through unchanged baseline");
  await goto(candidate);
  assert.match(await page.title(),/Build 81/);
  const before=requests.length;
  await page.locator("#ds64-more-summary").click();
  const order=await page.locator("#ds64-menu button").allTextContents();
  assert.deepEqual(order.slice(0,2),["Credits","Data Sculptor Build Details"]);
  await page.locator("#ds81-build-details-open").click();
  const dialog=page.locator("#ds81-build-details");assert(await dialog.isVisible());
  const frame=page.frameLocator("#ds81-build-details iframe");await frame.getByRole("heading",{name:"Data Sculptor Build Details",exact:true}).waitFor();
  const report=await frame.locator("body").innerText();for(const d of manifest.dependencies){assert(report.includes(d.component));assert(report.includes(d.version));assert(report.includes(d.licence));}
  for(const s of [manifest.sourceRevision,manifest.rust,manifest.target,manifest.generatedUtc,"Sovereign by design.","Proudly Canadian"])assert(report.includes(s),s);
  const event=page.waitForEvent("download");await dialog.getByRole("button",{name:"Download HTML"}).click();const download=await event;assert.equal(download.suggestedFilename(),"Data_Sculptor_Build_81_Details.html");
  const downloaded=fs.readFileSync(await download.path(),"utf8");assert(downloaded.includes(manifest.sourceRevision));assert(!/<script\b|<link\b|<img\b|https?:\/\//i.test(downloaded));
  assert.equal(downloaded,await page.evaluate(()=>DS81BuildDetails.html(DS81BuildDetails.current)));
  assert.deepEqual(requests.slice(before).filter(u=>/^https?:/.test(u)),[],"report must not make network requests");
  fs.mkdirSync(path.join(root,"qa-results81-production"),{recursive:true});await page.screenshot({path:path.join(root,"qa-results81-production","build-details.png")});
  await dialog.getByRole("button",{name:"Close",exact:true}).click();assert(!await dialog.isVisible());
  console.log("PASS menu order, branded sandboxed HTML, local download byte parity, no remote requests");
  // Reopen the same existing Suitcase. A new certificate must be issued without rewriting the old one.
  await page.locator("#chooseSuitcase").click();
  await certify("Build 81 software provenance acceptance");
  const names=await certs(),newName=names.find(n=>n!==oldName);assert(newName,"new certificate required");
  const newHTML=await page.evaluate(n=>qaRead(n),newName);
  assert.equal(await page.evaluate(n=>qaRead(n),oldName),oldHTML);
  const data=await page.evaluate(s=>JSON.parse(new DOMParser().parseFromString(s,"text/html").getElementById("ds69CertificateMetadata").textContent),newHTML);
  assert.equal(data.format,4);assert.deepEqual(data.buildDetails,manifest);assert.equal(data.environment.build,"81-production");
  assert(newHTML.includes(await page.evaluate(()=>DS81BuildDetails.section(DS81BuildDetails.current))));
  assert.deepEqual(errors,[]);
  console.log("PASS new format-4 certificate retains exact build snapshot; old certificate bytes unchanged");
  await context.close();
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
