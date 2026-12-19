/* Real Chromium dedicated Worker, WASM, OPFS, SVG and Canvas PNG. No native Edge permission claim. */
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
(async()=>{
 const server=http.createServer((req,res)=>{res.writeHead(200,{"Content-Type":"text/html"});res.end("<!doctype html><title>Grouped worker qualification</title>")});await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const page=await browser.newPage();await page.goto("http://127.0.0.1:"+server.address().port);
  const sources=["frequency-core.js","describe-core.js","grouped-core.js"].map(n=>fs.readFileSync(path.join(__dirname,n),"utf8"));
  const result=await page.evaluate(async sources=>{
   const worker=new Worker(URL.createObjectURL(new Blob([...sources,`
    onmessage=async()=>{try{
     const core=ds44GroupedCore(),headers=["VALUE","KEY"].map(x=>new TextEncoder().encode("\\uFEFF"+x+"\\n"));
     const file=new Blob([headers[0],"1\\n3\\n2\\n4\\n"]),key=new Blob([headers[1],"A\\nA\\nB\\nB\\n"]),chunks=[];
     const r=await core.execute({file,header:headers[0],n:4,groupColumns:[{file:key,header:headers[1],alias:"KEY"}],grouping:{columns:["KEY"]},spoolBudget:1,settings:{mode:"numeric"},write:b=>chunks.push(b)});
     const root=await navigator.storage.getDirectory();const remaining=[];for await(const [n] of root.entries())if(n.startsWith("ds44-group-"))remaining.push(n);
     const actual=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await new Blob(chunks).arrayBuffer())),b=>b.toString(16).padStart(2,"0")).join("");
     postMessage({summaries:r.summaries,stats:r.stats,hash:r.sha256,actual,remaining,svg:core.boxplot(r),hist:core.histogram(r),coverage:r.coverage});
    }catch(e){postMessage({error:e.message})}}
   `],{type:"text/javascript"})));
   const r=await new Promise((resolve,reject)=>{worker.onmessage=e=>resolve(e.data);worker.onerror=e=>reject(Error(e.message));worker.postMessage("go")});worker.terminate();if(r.error)throw Error(r.error);
   const png=async svg=>{const img=new Image();img.src=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));await img.decode();const canvas=document.createElement("canvas");canvas.width=img.width;canvas.height=img.height;canvas.getContext("2d").drawImage(img,0,0);URL.revokeObjectURL(img.src);return (await new Promise(r=>canvas.toBlob(r,"image/png"))).size};return {...r,boxPng:await png(r.svg),histPng:await png(r.hist)};
  },sources);
  assert.equal(result.stats.eligible,4);assert.deepEqual(result.summaries.map(s=>s.mean),[2,3]);assert.equal(result.hash,result.actual);assert(result.stats.scratchWritten>0);assert.deepEqual(result.remaining,[]);assert(result.boxPng>100&&result.histPng>100);assert.deepEqual(result.coverage,{histogram:[1,2],boxplot:[1,2]});console.log("PASS: actual Chromium Worker and WASM, forced OPFS spill/cleanup, grouped report SHA-256, SVG and native Canvas PNG");
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
