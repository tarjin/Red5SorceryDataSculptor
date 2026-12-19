"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const n=require("./normalize-core"),w=require("./workflow-core");
const cases=[
 ["2024","2024.01.01.00.00.00.000"],["202412","2024.12.01.00.00.00.000"],["2024-12","2024.12.01.00.00.00.000"],["20241218","2024.12.18.00.00.00.000"],["2024-12-18","2024.12.18.00.00.00.000"],["2024/12/18","2024.12.18.00.00.00.000"],
 ["2024-12-18 22:30","2024.12.18.22.30.00.000"],["2024-12-18 22:30:15.123456","2024.12.18.22.30.15.123"],["2024-12-18 22:30:15.1","2024.12.18.22.30.15.100"],["2024-12-18 12:00 AM","2024.12.18.00.00.00.000"],["2024-12-18 12:00 PM","2024.12.18.12.00.00.000"],["2024-12-18 24:00","UNK"],["2024-12-18 10:60","UNK"],
 ["2024-02-29","2024.02.29.00.00.00.000"],["2023-02-29","UNK"],["1900-02-29","UNK"],["2000-02-29","2000.02.29.00.00.00.000"],["2024-02-30","UNK"],["2024-13","UNK"],["0000","UNK"],
 ["December 18, 2024","2024.12.18.00.00.00.000"],["Décembre 2024","2024.12.01.00.00.00.000"],["18 décembre 2024","2024.12.18.00.00.00.000"],["15 août 2024","2024.08.15.00.00.00.000"],["18/12/2024","2024.12.18.00.00.00.000"],["12/18/2024","2024.12.18.00.00.00.000"],["03/03/2024","2024.03.03.00.00.00.000"],
 ["03/04/2024","AMB"],["03/04/2024","2024.04.03.00.00.00.000","dmy"],["03/04/2024","2024.03.04.00.00.00.000","mdy"],["18/12/24","AMB"],
 ["2024-12-18T14:30:00Z","UNK"],["2024-12-18T14:30:00-04:00","UNK"],["2024-12-18 14:30 UTC","UNK"],["14:30","UNK"],["\u00a0\t","BLK"],["Not applicable","TXT"],["45644","UNK"],["45644","2024.12.18.00.00.00.000","excel","1900"],["60","UNK","excel","1900"],["0.5","1904.01.01.12.00.00.000","excel","1904"],
 ["2024-12-18","2024.12.18.00.00.00.000","format","YYYY-MM-DD"],["03/04/2024","2024.04.03.00.00.00.000","format","DD/MM/YYYY"],["03/04/2024","2024.03.04.00.00.00.000","format","MM/DD/YYYY"],["2024-12-18 22:30:15.125","2024.12.18.22.30.15.125","format","YYYY-MM-DD HH:mm:ss.SSS"]
];
for(const [v,out,mode,arg] of cases)test(JSON.stringify(v)+" "+(mode||"automatic")+" -> "+out,()=>assert.equal(n.classify(v,mode,arg),out));
const base={main:["Prepare"],procedures:[{name:"Prepare",calls:["Normalize"]}],subprocedures:[{normalize:true,name:"Normalize",store:"Crime Store",column:"REF_DATE",output:"Researcher's date",mode:"automatic",arg:"",notes:"reason }\nsecond line"}]};
for(const [mode,arg] of [["automatic",""],["dmy",""],["mdy",""],["format","DD/MM/YYYY"],["excel","1900"],["excel","1904"]])test("workflow round-trip "+mode+" "+arg,()=>{
 const model=structuredClone(base);Object.assign(model.subprocedures[0],{mode,arg});const text=w.serialize(model),j=w.parse(text).jobs[0];
 assert.equal(j.store,"Crime Store");assert.equal(j.column,"REF_DATE");assert.equal(j.output,"Researcher's date");assert.equal(j.mode,mode);assert.equal(j.arg,arg);assert.equal(j.notes,"reason }\nsecond line");
});
test("bad dependency and invalid option refused",()=>{const text=w.serialize(base);assert.throws(()=>w.parse(text.replace("STORE 'Crime Store';","STORE 'Other';")),/not declared/);assert.throws(()=>w.parse(text.replace("USING AUTOMATIC","USING EXCEL 1901")),/Excel/);assert.throws(()=>w.parse(text.replace("USING AUTOMATIC","USING FORMAT 'bogus'")),/Unsupported explicit/);assert.throws(()=>w.parse(text.replace("Researcher''s date","RID")),/reserved/);});
test("existing materialization programs are still accepted",()=>{const fs=require("node:fs"),path=require("node:path");const m=w.parse(fs.readFileSync(path.join(__dirname,"../cp042-build30/DS-Q1.dsworkflow"),"utf8"));assert.equal(m.jobs.length,1);assert.equal(m.jobs[0].columns.length,16);assert.deepEqual(w.parse(w.serialize(m)),m);});
test("sequencing parses but is not standalone",()=>{const m=structuredClone(base);m.procedures[0].calls.unshift("Materialize");m.subprocedures.unshift({name:"Materialize",source:"Fixture.csv",store:"Crime Store",columns:null,notes:""});const parsed=w.parse(w.serialize(m));assert.equal(parsed.jobs.length,2);assert.equal(parsed.requiresStores,undefined);assert.deepEqual(parsed.requires,["Fixture.csv"]);});

// Exercise the actual compiled Rust streaming ABI, including boundaries inside
// UTF-8 sequences, escaped quotes and embedded record newlines.
async function stream(bytes,chunk=4194304,mode=0,arg=0){
 const k=await n.create();assert.equal(k.init(mode,arg),1);let off=0,eof=false,parts=[];
 for(;;){const s=k.step();if(s===0)break;if(s<0)throw Error("Rust stream error "+k.error_code());
  if(s===100){const len=k.output_len();assert.ok(len<=k.capacity()+24);parts.push(Buffer.from(new Uint8Array(k.memory.buffer,k.output_ptr(),len)));k.drain();}
  else if(s===1){assert.equal(eof,false);const end=Math.min(bytes.length,off+chunk),b=bytes.subarray(off,end);new Uint8Array(k.memory.buffer,k.input_ptr(),b.length).set(b);off=end;eof=off===bytes.length;assert.equal(k.supply(b.length,eof?1:0),1);}
  else assert.fail("unexpected status "+s);
 }
 return {out:Buffer.concat(parts),rows:k.rows(),counts:[0,1,2,3,4].map(i=>k.count(i)),memory:k.memory.buffer.byteLength};
}
test("Rust WASM one-byte input, UTF-8 and quoted multiline",async()=>{
 const input=Buffer.from('2024\n"December 18, 2024"\n18 décembre 2024\n""\n"A ""quote"",\nline"\n03/04/2024\n2024-02-30\n');
 const result=await stream(input,1);
 assert.equal(result.out.toString(),"2024.01.01.00.00.00.000\n2024.12.18.00.00.00.000\n2024.12.18.00.00.00.000\nBLK\nTXT\nAMB\nUNK\n");
 assert.deepEqual(result.counts,[3n,1n,1n,1n,1n]);assert.equal(result.rows,7n);
 const checked=await stream(result.out,1,5,0);assert.deepEqual(checked.counts,result.counts);assert.equal(checked.out.length,0);
});
test("Rust WASM million-row bounded input/output",async()=>{
 const size=1000000,source=Buffer.from("2024\n".repeat(size));const r=await stream(source);
 assert.equal(r.rows,BigInt(size));assert.equal(r.out.length,24*size);assert.deepEqual(r.counts,[BigInt(size),0n,0n,0n,0n]);
 assert.equal(r.out.toString(),"2024.01.01.00.00.00.000\n".repeat(size));assert.ok(r.memory<32*1024*1024);
 const v=await stream(r.out,4194304,5);assert.deepEqual(v.counts,r.counts);assert.equal(v.out.length,0);
});
test("Rust WASM rejects malformed COL and invalid normalized output",async()=>{
 for(const [b,code] of [[Buffer.from("2024,2025\n"),1],[Buffer.from('"2024"\n'),3],[Buffer.from([0xff,10]),4],[Buffer.from("2024"),5],[Buffer.from("x".repeat(1048577)+"\n"),2]])await assert.rejects(stream(b,code===2?4194304:3),new RegExp("error "+code));
 await assert.rejects(stream(Buffer.from("2024.02.30.00.00.00.000\n"),1,5),/error 6/);
 await assert.rejects(stream(Buffer.from("2024\n"),1,5),/error 6/);
});
test("two digit year and standalone clock dispositions",()=>{
 assert.equal(n.classify("18/12/24","format","DD/MM/YYYY"),"AMB");assert.equal(n.classify("10 AM"),"UNK");assert.equal(n.classify("March meeting"),"TXT");
});

test("current Work Order syntax plus legacy import compatibility",()=>{const current=w.serialize(base);assert.match(current,/MASTER WORK ORDER 'Prepare'/);assert.match(current,/WORK ORDER 'Normalize'/);assert.match(current,/EXECUTE 'Normalize'/);const legacy=current.replaceAll("MASTER WORK ORDER ","PROCEDURE ").replaceAll("WORK ORDER ","SUBPROCEDURE ").replaceAll("EXECUTE ","CALL ");assert.deepEqual(w.parse(current),w.parse(legacy));});

test("canonical dotted output geometry, idempotence, sorting, legacy compact input",async()=>{
 const inputs=["9999-12-31 23:59:59.999","0001","20241218143015123","2024.12.18.14.30.15.123","2024.02.30.00.00.00.000","2024.12.18.24.00.00.000","2024.12.18.14.30.15.123Z"];
 const out=inputs.map(v=>n.classify(v));assert.deepEqual(out,["9999.12.31.23.59.59.999","0001.01.01.00.00.00.000","2024.12.18.14.30.15.123","2024.12.18.14.30.15.123","UNK","UNK","UNK"]);
 for(const v of out.slice(0,4)){assert.equal(v.length,23);assert.match(v,/^\d{4}\.\d{2}\.\d{2}\.\d{2}\.\d{2}\.\d{2}\.\d{3}$/);assert.equal(n.classify(v),v);}
 assert.deepEqual(out.slice(0,4).sort(),[out[1],out[2],out[3],out[0]]);
 await assert.rejects(stream(Buffer.from("20241218143015123\n"),1,5),/error 6/);
 for(const v of ["2024-12-18.14.30.15.123","2024.12.18.14.30.15.123 ","2024.12.18.14.60.15.123","2024.12.18.14.30.15.1234"])await assert.rejects(stream(Buffer.from(v+"\n"),1,5),/error 6/);
});

test("historic compact Work Orders inspectable but mismatched normalization policy refused before writes",async()=>{
 const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
 const ui=fs.readFileSync(path.join(__dirname,"normalize-ui.js"),"utf8");
 const parseStart=ui.indexOf("cp029ParseWko=function"),parseEnd=ui.indexOf("function ds31Successor",parseStart);
 const transStart=ui.indexOf("async function ds31Transform"),transEnd=ui.indexOf("cp030Receipt=function",transStart);
 const c=vm.createContext({ds31Norm:n,ds31PriorWko:()=>{},cp029Text:b=>b,cp026Identity:()=>({cls:"WKO",ext:"txt"}),CP029_LIMIT:100000,cp025Alias:v=>v,ds31Config:p=>n.config(p.mode,p.arg),cp029ParseWko:()=>{}});
 vm.runInContext(ui.slice(parseStart,parseEnd)+"\n"+ui.slice(transStart,transEnd)+"\n;globalThis.execute=ds31Transform;",c);
 const job=conf=>["SUITCASE: .",'WORK ORDER AS "Normalize"','MAP "map"','COL "col"','COLUMN AS "alias"',"INTERPRETATION "+JSON.stringify(conf),'CONFIGURATION NOTES ""',"NORMALIZE DATETIME",""].join("\n");
 const old={mode:"automatic",arg:"",version:"DS-DATETIME-1-RUST-WASM"};
 const historical=c.cp029ParseWko("work",job(old));assert.equal(historical.outputFormat,"YYYYMMDDHHmmssSSS");
 await assert.rejects(c.execute({parsed:historical}),/Historical or mismatched/);
 const current={mode:"automatic",arg:"",version:n.version,outputFormat:n.outputFormat,wasmSha256:n.wasmHash};
 assert.equal(c.cp029ParseWko("work",job(current)).outputFormat,n.outputFormat);
 assert.throws(()=>c.cp029ParseWko("work",job({...current,wasmSha256:"invalid"})),/fingerprint/);
});
