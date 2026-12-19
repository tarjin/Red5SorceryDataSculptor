// Controlled synthetic 1M-row qualification with actual local scratch files.
// This is not a formal DS Data Games/native Edge benchmark.
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict"),readline=require("node:readline");
const {File}=require("node:buffer"),{performance}=require("node:perf_hooks");
global.crypto=crypto.webcrypto;
const core=require("./frequency-core.js"),maskCore=require("./mask-core.js"),compiler=require("./build-csv-core.js");
const root=fs.mkdtempSync(path.join(os.tmpdir(),"ds35-qualification-")),scratch=path.join(root,"runs");fs.mkdirSync(scratch);
let serial=0,cleaned=false;
async function scratchFactory(){const files=new Set();return {async create(){const name=path.join(scratch,"run"+(++serial));const fd=fs.openSync(name,"wx+");let size=0,closed=false;
 const r={name,get size(){return size},write(b){const got=fs.writeSync(fd,b,0,b.length,size);assert.equal(got,b.length);size+=got},read(at,n){const b=Buffer.allocUnsafe(n);assert.equal(fs.readSync(fd,b,0,n,at),n);return b},flush(){fs.fsyncSync(fd)},close(){if(!closed){fs.closeSync(fd);closed=true}}};files.add(r);return r;},async remove(r){r.close();files.delete(r);fs.unlinkSync(r.name)},async cleanup(){for(const r of files){r.close();fs.unlinkSync(r.name)}assert.equal(fs.readdirSync(scratch).length,0);cleaned=true}}}
async function go(){
 const n=1_000_000,distinct=500_000,header=new TextEncoder().encode("\uFEFFV\n"),parts=[header];for(let start=0;start<n;start+=10_000){let s="";for(let i=start;i<Math.min(start+10_000,n);i++)s+=(i%2?"\u00a0":" " )+"K"+String((i*37)%distinct).padStart(6,"0")+"\u2003\n";parts.push(s)}
 const file=new File(parts,"V.csv"),output=path.join(root,"distribution.csv"),fd=fs.openSync(output,"wx"),start=performance.now();
 let result;try{result=await core.execute({file,header,n,settings:{sort:"countDesc",png:false,svg:false,whitespace:"both"},budget:16*1024*1024,write:b=>{assert.equal(fs.writeSync(fd,b),b.length)},scratchFactory,maskCore,compiler})}finally{fs.closeSync(fd)}
 const elapsed=performance.now()-start;assert.equal(result.stats.distinct,distinct);assert.equal(result.stats.counted,n);assert(result.stats.spillRuns>1&&result.stats.mergePasses>1);assert(cleaned);
 let index=-1;const sha=crypto.createHash("sha256"),stream=fs.createReadStream(output);for await(const b of stream)sha.update(b);assert.equal(result.sha256,sha.digest("hex"));
 for await(const line of readline.createInterface({input:fs.createReadStream(output),crlfDelay:Infinity})){
  if(index===-1){assert.equal(line,"Value,Count,Percentage,Cumulative Count,Cumulative Percentage");index++;continue}
  const count=2,cumulative=(index+1)*2,expected=["K"+String(index).padStart(6,"0"),count,"0.000200",cumulative,(100*cumulative/n).toFixed(6)].join(",");assert.equal(line,expected);index++;
 }
 assert.equal(index,distinct);
 console.log(JSON.stringify({qualification:"controlled synthetic physical-disk scratch; not formal benchmark",elapsedMs:Math.round(elapsed),...result.stats,sha256:result.sha256},null,2))
}
go().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(root,{recursive:true,force:true}));
