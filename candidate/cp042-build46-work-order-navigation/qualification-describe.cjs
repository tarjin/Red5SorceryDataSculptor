// Controlled synthetic 1M-row qualification with actual local scratch files.
// This is not a formal DS Data Games/native Edge benchmark.
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict"),readline=require("node:readline");
const {File}=require("node:buffer"),{performance}=require("node:perf_hooks");
global.crypto=crypto.webcrypto;
const core=require("./describe-core.js"),maskCore=require("./mask-core.js"),compiler=require("./build-csv-core.js");
const root=fs.mkdtempSync(path.join(os.tmpdir(),"ds41-qualification-")),scratch=path.join(root,"runs");fs.mkdirSync(scratch);
let serial=0,cleaned=false;
async function scratchFactory(){const files=new Set();return {async create(){const name=path.join(scratch,"run"+(++serial));const fd=fs.openSync(name,"wx+");let size=0,closed=false;
 const r={name,get size(){return size},write(b){const got=fs.writeSync(fd,b,0,b.length,size);assert.equal(got,b.length);size+=got},read(at,n){const b=Buffer.allocUnsafe(n);assert.equal(fs.readSync(fd,b,0,n,at),n);return b},flush(){fs.fsyncSync(fd)},close(){if(!closed){fs.closeSync(fd);closed=true}}};files.add(r);return r;},async remove(r){r.close();files.delete(r);fs.unlinkSync(r.name)},async cleanup(){for(const r of files){r.close();fs.unlinkSync(r.name)}assert.equal(fs.readdirSync(scratch).length,0);cleaned=true}}}
async function go(){
 const n=1_000_000,distinct=500_000,header=new TextEncoder().encode("\uFEFFV\n"),parts=[header];
 for(let start=0;start<n;start+=10_000){let s="";for(let i=start;i<Math.min(start+10_000,n);i++)s+=(i%2?"\u00a0":" ")+String((i*37)%distinct)+"\u2003\n";parts.push(s)}
 const file=new File(parts,"V.csv"),output=path.join(root,"profile.csv"),fd=fs.openSync(output,"wx"),start=performance.now();
 let r;try{r=await core.execute({file,header,n,settings:{mode:"numeric",png:false,svg:false,whitespace:"both",binMode:"count",bins:20},budget:16*1024*1024,write:b=>{assert.equal(fs.writeSync(fd,b),b.length)},scratchFactory,maskCore,compiler})}finally{fs.closeSync(fd)}
 const elapsed=performance.now()-start,stats=r.report;assert.equal(stats.distinct,distinct);assert.equal(stats.finite,n);assert.equal(stats.duplicates,n-distinct);assert.equal(stats.singletons,0);
 const close=(a,b)=>assert(Math.abs(a-b)<=Math.max(1,Math.abs(b))*1e-9,`${a} != ${b}`);
 close(stats.mean,(distinct-1)/2);close(stats.median,(distinct-1)/2);close(stats.variance,(distinct*distinct-1)/12*n/(n-1));close(stats.madRaw,distinct/4);close(stats.q1,124999.75);close(stats.q3,374999.25);assert(r.chart.every(x=>x.count===n/20));assert.equal(stats.outliersLow+stats.outliersHigh,0);
 assert(r.stats.spillRuns>1&&r.stats.mergePasses>1);assert(cleaned);assert.equal(r.sha256,crypto.createHash("sha256").update(fs.readFileSync(output)).digest("hex"));
 console.log(JSON.stringify({qualification:"controlled synthetic physical-disk scratch; not formal benchmark",elapsedMs:Math.round(elapsed),...r.stats,sha256:r.sha256},null,2))
}
go().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(root,{recursive:true,force:true}));
