/* Build 46 browser acceptance. Chromium with an in-memory File System Access
   test folder, not native Windows permission qualification. */
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"../..");
(async()=>{
 const server=http.createServer((req,res)=>{
   let p=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));
   if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
   if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,"index.html");
   if(!fs.existsSync(p)){res.writeHead(404).end();return;}
   res.setHeader("Content-Type",p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"text/javascript; charset=utf-8":"application/octet-stream");
   fs.createReadStream(p).pipe(res);
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const files=new Map();
   function missing(){return new DOMException("Missing","NotFoundError");}
   const dir={name:"Navigation QA",kind:"directory",async queryPermission(){return "granted"},async requestPermission(){return "granted"},
    async isSameEntry(o){return o===dir},async resolve(h){return files.get(h.name)===h?[h.name]:null},
    async getFileHandle(name,{create=false}={}){
      if(!files.has(name)){if(!create)throw missing();let blob=new Blob;const h={kind:"file",name,async isSameEntry(o){return o===h},async getFile(){return new File([blob],name,{lastModified:1})},async createWritable(){const chunks=[];return {async write(b){chunks.push(typeof b==="string"?b:b instanceof Blob?b:new Uint8Array(b).slice())},async close(){blob=new Blob(chunks)},async abort(){}}}};files.set(name,h)}
      return files.get(name);
    },async *entries(){yield* files.entries()},async *keys(){yield* files.keys()},async *values(){yield* files.values()},
    async removeEntry(n){if(!files.delete(n))throw missing();}
   };
   window.showDirectoryPicker=async()=>dir;
   window.qaFileCount=()=>files.size;
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/candidate/"+path.basename(__dirname)+"/");
  const cat=page.locator("#ds46-catalogue"),heading=page.locator("#heading"),tree=page.locator("#tree");
  await cat.waitFor({timeout:30000});assert.equal(await cat.locator("details").count(),4);
  const feature=id=>cat.locator('[data-ds46-feature="'+id+'"]');
  assert.equal(await feature("calculatedcolumn").count(),1);assert.equal(await feature("describe").count(),1);assert.equal(await feature("@grouped").count(),1);
  for(const id of ["select","normalizedatetime","trimwhitespace","replacevalues","replacetext","mergecolumns","splitcolumns","calculatedcolumn","filtermask","combinemasks","filtertext","buildcsv","frequency","describe","@grouped"]){
   await feature(id).click();assert.equal(await feature(id).getAttribute("aria-current"),"true");assert.equal(await page.locator("#ds46-choose").count(),1);assert.equal(await page.evaluate(()=>qaFileCount()),0);
  }
  await page.locator("#ds46-choose").click();await page.locator("#cp040Purpose").fill("Build 46 navigation qualification test");
  await page.locator("#cp040Certify").click();await tree.locator("#newOrder").waitFor();
  await tree.locator("#newOrder").click();await page.locator("#draftName").fill("Master A");await page.locator("#nameForm button[type=submit]").click();
  assert.match(await page.locator("#ds46-master").innerText(),/Master A/);
  await feature("calculatedcolumn").click();assert.equal(await tree.locator(".wo-proc").count(),0);
  await page.locator("#ds46-add").click();await page.locator("#ds45Program").waitFor();
  await page.locator("#ds45Alias").fill("Test alias");await page.locator("#ds45Notes").fill("Draft survives navigation");
  assert.equal(await tree.locator(".wo-proc").count(),1);
  await feature("normalizedatetime").click();await page.locator("#ds46-add").click();await page.locator("#ds31Alias").waitFor();
  assert.equal(await tree.locator(".wo-proc").count(),2);
  await tree.getByRole("button",{name:"Create Calculated Column",exact:true}).click();
  assert.equal(await page.locator("#ds45Alias").inputValue(),"Test alias");assert.equal(await page.locator("#ds45Notes").inputValue(),"Draft survives navigation");
  await feature("@grouped").click();await page.locator("#ds46-add").click();await page.locator("#ds44GroupAdd").waitFor();
  assert.equal(await tree.locator(".wo-proc").count(),3);
  await cat.locator("#ds34Nav").click();assert.equal(await heading.innerText(),"Preview Data");
  await page.locator('[data-ds46-shortcut="ds30-workflow"]').click();assert.equal(await page.locator("#ds30-workflow").count(),1);
  await cat.locator('[data-ds46-shortcut="ds42-file-utilities"]').click();assert.equal(await page.locator("#ds42-source").count(),1);
  await cat.locator('[data-ds46-shortcut="ds43-combine-utility"]').click();assert.equal(await page.locator("#ds43-files").count(),1);
  await tree.getByRole("button",{name:"Master A",exact:true}).click();assert.equal(await heading.innerText(),"Master A");
  const groups=cat.locator("details");
  await groups.nth(1).locator("summary").click();assert.equal(await groups.nth(1).getAttribute("open"),null);
  await cat.locator("#ds34Nav").click();assert.equal(await groups.nth(1).getAttribute("open"),null);
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log("PASS: actual Chromium navigation discovery, explicit add, certified Master Work Order, draft retention, grouped entry, collapsible categories, tools, and narrow viewport");
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
