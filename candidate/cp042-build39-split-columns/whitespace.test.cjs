const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),{File}=require("node:buffer");
global.crypto=crypto.webcrypto;
const norm=require("./normalize-core"),mask=require("./mask-core"),freq=require("./frequency-core"),flow=require("./workflow-core"),compiler=require("./build-csv-core");
const enc=new TextEncoder(),q=v=>!v||/[,"\r\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v;
const values=["\u00a0\tA  B\u2003","A  B","\u200b","\ufeff","\n\u00a0","a,\"b\n c","", "001"];
async function stream(k,b,step=1,limit=Infinity){
 const parts=[];let i=0,done=false;
 while(!done){const rc=k.step();if(rc===0)break;if(rc===100){assert(k.output_len()<=limit);parts.push(Buffer.from(new Uint8Array(k.memory.buffer,k.output_ptr(),k.output_len())));k.drain();continue;}assert.equal(rc,1);const n=Math.min(step,b.length-i);new Uint8Array(k.memory.buffer,k.input_ptr(),n).set(b.subarray(i,i+n));i+=n;assert.equal(k.supply(n,+(i===b.length)),1);}
 return Buffer.concat(parts).toString("utf8");
}
test("explicit date policies retain disallowed boundaries; historical interpretation remains intact",async()=>{
 assert.equal(norm.classify(" \u00a02024\u2003"),"2024.01.01.00.00.00.000");
 for(const [p,s,w] of [["preserve"," 2024","UNK"],["leading"," 2024","2024.01.01.00.00.00.000"],["leading"," 2024 ","UNK"],["trailing","2024\u2003","2024.01.01.00.00.00.000"],["both","\u00a02024\u2003","2024.01.01.00.00.00.000"]]){
  const k=await norm.create(p);assert.equal(norm.classify(s,"automatic","",k,p),w,p);
 }assert.equal(norm.classify(" 2024"),"2024.01.01.00.00.00.000");
});
test("standalone trim uses canonical CSV, Unicode and split records; internal whitespace retained",async()=>{
 const b=enc.encode(values.map(x=>q(x)+"\n").join(""));
 for(const [p,fn] of [["leading",s=>s.replace(/^\p{White_Space}+/u,"")],["trailing",s=>s.replace(/\p{White_Space}+$/u,"")],["both",s=>s.replace(/^\p{White_Space}+|\p{White_Space}+$/gu,"")]]){
  const k=await norm.create(p);assert.equal(k.init(6,0),1);assert.equal(k.set_whitespace(norm.policyCode(p)),1);
  assert.equal(await stream(k,b),values.map(x=>q(fn(x))+"\n").join(""));assert.equal(k.rows(),BigInt(values.length));
 }
 const k=await norm.create("both");k.init(6,0);k.set_whitespace(4);const large=" ".repeat(20)+"a,"+"x".repeat(900000)+"\n";const rows=Array(6).fill(large);
 assert.equal(await stream(k,enc.encode(rows.map(v=>q(v)+"\n").join("")),4194304,5242882),rows.map(v=>q(v.trim())+"\n").join(""));
});
test("explicit governed text predicates trim both row values and operands; combine not applicable",async()=>{
 const k=await mask.create("both");mask.prepare(k,{mode:"TEXT",op:"EQUALS",a:"\u2003A ",b:"",sensitive:true,codes:[],whitespace:"both"});
 assert.equal(await stream(k,enc.encode(" A\nA\nA  B\n\"\\n\"\n".replace("\\n","\n"))),"1\n1\n0\n0\n");
 assert.throws(()=>mask.config({mode:"COMBINE",op:"AND",whitespace:"both"}),/does not apply/);
 const n=await mask.create("leading");mask.prepare(n,{mode:"NUMERIC",op:"EQUALS",a:" 1",b:"",whitespace:"leading"});
 assert.equal(await stream(n,enc.encode(" 1\n1 \n1\n")),"1\n0\n1\n");
});
async function count(values,settings){
 const header=enc.encode("\ufeffV\n"),file=new File([header,values.map(v=>q(v)+"\n").join("")],"v.csv"),out=[];
 const result=await freq.execute({file,header,n:values.length,settings,write:b=>out.push(Buffer.from(b)),maskCore:mask,compiler});return {result,csv:Buffer.concat(out).toString()};
}
test("frequency keys and numeric histograms use the explicit shared policy",async()=>{
 const v=[" A","A ","A","\u2003","", "\u200b"];
 const p=await count(v,{whitespace:"preserve"}),b=await count(v,{whitespace:"both"}),l=await count(v,{whitespace:"leading"}),t=await count(v,{whitespace:"trailing"});
 assert.equal(p.result.stats.distinct,6);assert.equal(b.result.stats.distinct,3);assert.equal(b.result.stats.empty,2);assert.equal(l.result.stats.distinct,4);assert.equal(t.result.stats.distinct,4);assert.match(b.csv,/A,3,50.000000/);
 const h=await count([" 1","2 "," 3 ","1","\u00a0","oops"],{whitespace:"both",mode:"histogram",bins:3});
 assert.equal(h.result.stats.counted,4);assert.equal(h.result.stats.empty,1);assert.equal(h.result.stats.invalid,1);
});
test("explicit policies round-trip through DS-WORKFLOW; historical omission remains unchanged",()=>{
 for(const job of [
  {normalize:true,mode:"automatic",arg:"",whitespace:"leading"},
  {normalize:true,mode:"trim",arg:"",whitespace:"both"},
  {mask:true,mode:"TEXT",op:"EQUALS",a:" A ",b:"",sensitive:true,codes:[],other:"",whitespace:"trailing"},
  {frequency:true,settings:{...freq.defaults(),whitespace:"both"},expression:null},
  {normalize:true,mode:"automatic",arg:""}
 ]){
   const j={...job,name:"Work",store:"S",column:"C",output:"O",notes:"note"};
   const text=flow.serialize({main:["Master"],procedures:[{name:"Master",calls:["Work"]}],subprocedures:[j]});
   const actual=flow.parse(text).jobs[0];assert.equal(actual.whitespace,job.whitespace);if(job.settings)assert.deepEqual(actual.settings,job.settings);assert.equal(flow.serialize(flow.parse(text)),text);
 }
 assert.throws(()=>freq.config({whitespace:"bad"}),/Invalid whitespace/);
 assert.notEqual(freq.hashFor("both"),freq.wasmHash);assert.notEqual(mask.hashFor("both"),mask.wasmHash);assert.notEqual(norm.hashFor("both"),norm.wasmHash);
});
