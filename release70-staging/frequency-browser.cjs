const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const root=process.cwd(),sha=b=>crypto.createHash("sha256").update(b).digest("hex");
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost"),p0=path.resolve(root,"."+decodeURIComponent(u.pathname));
  if(!p0.startsWith(root+path.sep)){res.writeHead(403).end();return}
  let p=p0;if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,"index.html");
  if(!fs.existsSync(p)){res.writeHead(404).end();return}
  res.setHeader("Content-Type",p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"text/javascript; charset=utf-8":"application/octet-stream");
  fs.createReadStream(p).pipe(res);
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const context=await browser.newContext(),page=await context.newPage(),errors=[],network=[];
  page.on("pageerror",e=>errors.push(e.message));const url="http://127.0.0.1:"+server.address().port;
  page.on("request",r=>network.push(r.url()));
  await page.goto(url+"/candidate/cp042-build70-multi-work-order/");await page.locator("#ds65-features-nav").waitFor({timeout:30000});
  assert.equal(await page.locator("#ds46-catalogue").isVisible(),false);
  if(process.env.DS66_BASELINE==="1"){await page.locator("#ds65-features-nav").click();await page.locator("#ds46-catalogue").waitFor({timeout:10000});assert.match(await page.locator("#ds-build-label").innerText(),/Build 65/);assert.deepEqual(errors,[]);console.log("PASS: frozen Build 65 browser control starts with collapsed Data Preparation, opens on explicit user click");return;}
  assert.equal(await page.locator("#ds65-feature-explorer").evaluate(e=>e.inert),true);
  assert.match(await page.title(),/Build 70/);assert.match(await page.locator("#ds-build-label").innerText(),/Build 70/);
  assert(network.some(u=>u.includes("/app/build66/frequency-core.js?sha256=")));
  const expectedHashes=JSON.parse(fs.readFileSync("app/build66/migration-manifest.json")).mapping;
  const frequency=Object.values(expectedHashes).find(x=>x.module==="frequency").new_sha256;
  const whitespace=Object.values(expectedHashes).find(x=>x.module==="frequency36").new_sha256;
  const before=network.length;await context.setOffline(true);
  // Use actual pinned JavaScript/WASM hosts in a real browser, then verify the
  // analytical reference without network access. No native filesystem picker claim.
  const source=fs.readFileSync("app/build66/frequency-core.js","utf8");
  const mask=fs.readFileSync("app/build66/mask-core.js","utf8");
  const compiler=fs.readFileSync("candidate/cp042-build46-work-order-navigation/build-csv-core.js","utf8");
  const out=await page.evaluate(async({source,mask,compiler})=>{
   const core=Function(source+";return ds35FrequencyCore()")();
   const maskCore=Function(mask+";return ds32MaskCore()")();
   const csvCore=Function(compiler+";return ds33BuildCore()")();
   const header=new TextEncoder().encode("\uFEFFV\n");
   async function run(text,settings){
    const chunks=[],file=new File([header,text],"V.csv");
    const r=await core.execute({file,header,n:3,settings:{sort:"countDesc",png:false,svg:false,...settings},write:b=>chunks.push(b.slice()),maskCore,compiler:csvCore});
    return {text:await new Blob(chunks).text(),sha256:r.sha256,distinct:r.stats.distinct,counted:r.stats.counted};
   }
   return {legacy:await run("A\nB\nA\n",{}),modern:await run(" A  \nB\nA\n",{whitespace:"both"}),hash:core.wasmHash,whitespace:core.whitespaceHash};
  },{source,mask,compiler});
  assert.equal(out.hash,frequency);assert.equal(out.whitespace,whitespace);assert.deepEqual(out.legacy,out.modern);
  const expected="Value,Count,Percentage,Cumulative Count,Cumulative Percentage\nA,2,66.666667,2,66.666667\nB,1,33.333333,3,100.000000\n";
  assert.equal(out.legacy.text,expected);assert.equal(out.legacy.sha256,sha(Buffer.from(expected)));assert.equal(out.legacy.counted,3);assert.equal(out.legacy.distinct,2);
  assert.equal(network.length,before);assert.deepEqual(errors,[]);
  console.log("PASS: Build 70 production startup, both Frequency WASM payloads in real Chromium, exact analytical output/digest, offline with zero additional requests");
  // In a separate session tamper with one migrated JS asset. The runtime must
  // refuse to compose instead of silently executing stale/bad bytes.
  const tamper=await browser.newPage();
  await tamper.route("**/app/build66/frequency-core.js?*",async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text())+"\n// tampered"});});
  await tamper.goto(url+"/candidate/cp042-build70-multi-work-order/");await tamper.getByRole("alert").waitFor({timeout:30000});
  assert.match(await tamper.getByRole("alert").innerText(),/fingerprint mismatch: frequency-core.js/);
  assert.equal(await tamper.locator("#ds46-catalogue").count(),0);
  console.log("PASS: tampered Build 66 Frequency core rejected before composition");
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
