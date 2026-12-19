// Standalone qualification: real local files and disk spools; not native Edge or Data Games.
const fs=require("node:fs"),fsp=fs.promises,os=require("node:os"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict"),{performance}=require("node:perf_hooks");
const core=require("./grouped-core");
const n=1000000,ng=5,root=fs.mkdtempSync(path.join(os.tmpdir(),"ds44-qualification-")),enc=new TextEncoder(),header=enc.encode("\uFEFFVALUE\n"),keyHeader=enc.encode("\uFEFFKEY\n");
const file=async p=>({size:(await fsp.stat(p)).size,slice(start,end){return {async arrayBuffer(){const h=await fsp.open(p,"r");try{const b=Buffer.alloc(end-start);const {bytesRead}=await h.read(b,0,b.length,start);assert.equal(bytesRead,b.length);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}finally{await h.close()}}}}});
(async()=>{try{
 const v=path.join(root,"target.csv"),k=path.join(root,"key.csv"),a=fs.openSync(v,"w"),b=fs.openSync(k,"w");fs.writeSync(a,header);fs.writeSync(b,keyHeader);
 for(let i=0;i<n;i+=10000){let values="",keys="";for(let j=i;j<Math.min(n,i+10000);j++){values+=String(j%1000)+"\n";keys+="Group "+j%ng+"\n"}fs.writeSync(a,values);fs.writeSync(b,keys)}fs.closeSync(a);fs.closeSync(b);
 const d=path.join(root,"spool"),p=path.join(root,"report.csv");let cleaned=false;
 const scratchFactory=async()=>{await fsp.mkdir(d);return {async append(id,bytes){await fsp.appendFile(path.join(d,String(id)),bytes)},async seal(){},async file(id){return file(path.join(d,String(id)))},async remove(id){await fsp.unlink(path.join(d,String(id)))},async cleanup(){await fsp.rm(d,{recursive:true,force:true});cleaned=true}}};
 const t=performance.now();const r=await core.execute({file:await file(v),header,n,groupColumns:[{file:await file(k),header:keyHeader,alias:"KEY"}],grouping:{columns:["KEY"],maxGroups:10,chartLimit:5},settings:{mode:"numeric",binMode:"count",bins:10},spoolBudget:1024*1024,scratchFactory,write:bytes=>fsp.appendFile(p,bytes)});
 assert.equal(r.stats.eligible,n);assert.equal(r.stats.groupCount,ng);assert(r.stats.scratchWritten>0);assert(cleaned);assert(!fs.existsSync(d));
 for(let i=0;i<ng;i++){const s=r.groupCharts[i].report;assert.equal(s.rows,n/ng);assert.equal(s.distinct,200);assert(Math.abs(s.mean-(497.5+i))<1e-9);assert.equal(s.median,497.5+i);assert.equal(s.min,i);assert.equal(s.max,995+i);assert.equal(r.groupCharts[i].chart.reduce((s,x)=>s+x.count,0),n/ng)}
 const hash=crypto.createHash("sha256");for await(const x of fs.createReadStream(p))hash.update(x);assert.equal(hash.digest("hex"),r.sha256);
 const outcome={qualification:"PASS",rows:n,groups:ng,elapsedSeconds:(performance.now()-t)/1000,spoolBudget:1024*1024,groupSummaries:r.summaries,stats:r.stats,sha256:r.sha256,scope:"Node WASM and real local disk spools; no browser or hardware performance claim"};fs.writeFileSync(path.join(__dirname,"qualification-grouped-result.json"),JSON.stringify(outcome,null,2)+"\n");console.log(JSON.stringify(outcome,null,2))
 }finally{await fsp.rm(root,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
