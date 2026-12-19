"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const n=require("./normalize-core"),w=require("./workflow-core");
const cases=[
 ["2024","20240101000000000"],["202412","20241201000000000"],["2024-12","20241201000000000"],["20241218","20241218000000000"],["2024-12-18","20241218000000000"],["2024/12/18","20241218000000000"],
 ["2024-12-18 22:30","20241218223000000"],["2024-12-18 22:30:15.123456","20241218223015123"],["2024-12-18 22:30:15.1","20241218223015100"],["2024-12-18 12:00 AM","20241218000000000"],["2024-12-18 12:00 PM","20241218120000000"],["2024-12-18 24:00","UNK"],["2024-12-18 10:60","UNK"],
 ["2024-02-29","20240229000000000"],["2023-02-29","UNK"],["1900-02-29","UNK"],["2000-02-29","20000229000000000"],["2024-02-30","UNK"],["2024-13","UNK"],["0000","UNK"],
 ["December 18, 2024","20241218000000000"],["Décembre 2024","20241201000000000"],["18 décembre 2024","20241218000000000"],["15 août 2024","20240815000000000"],["18/12/2024","20241218000000000"],["12/18/2024","20241218000000000"],["03/03/2024","20240303000000000"],
 ["03/04/2024","AMB"],["03/04/2024","20240403000000000","dmy"],["03/04/2024","20240304000000000","mdy"],["18/12/24","AMB"],
 ["2024-12-18T14:30:00Z","UNK"],["2024-12-18T14:30:00-04:00","UNK"],["2024-12-18 14:30 UTC","UNK"],["14:30","UNK"],["\u00a0\t","BLK"],["Not applicable","TXT"],["45644","UNK"],["45644","20241218000000000","excel","1900"],["60","UNK","excel","1900"],["0.5","19040101120000000","excel","1904"],
 ["2024-12-18","20241218000000000","format","YYYY-MM-DD"],["03/04/2024","20240403000000000","format","DD/MM/YYYY"],["03/04/2024","20240304000000000","format","MM/DD/YYYY"],["2024-12-18 22:30:15.125","20241218223015125","format","YYYY-MM-DD HH:mm:ss.SSS"]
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
  if(s===100){const len=k.output_len();assert.ok(len<=k.capacity()+18);parts.push(Buffer.from(new Uint8Array(k.memory.buffer,k.output_ptr(),len)));k.drain();}
  else if(s===1){assert.equal(eof,false);const end=Math.min(bytes.length,off+chunk),b=bytes.subarray(off,end);new Uint8Array(k.memory.buffer,k.input_ptr(),b.length).set(b);off=end;eof=off===bytes.length;assert.equal(k.supply(b.length,eof?1:0),1);}
  else assert.fail("unexpected status "+s);
 }
 return {out:Buffer.concat(parts),rows:k.rows(),counts:[0,1,2,3,4].map(i=>k.count(i)),memory:k.memory.buffer.byteLength};
}
test("Rust WASM one-byte input, UTF-8 and quoted multiline",async()=>{
 const input=Buffer.from('2024\n"December 18, 2024"\n18 décembre 2024\n""\n"A ""quote"",\nline"\n03/04/2024\n2024-02-30\n');
 const result=await stream(input,1);
 assert.equal(result.out.toString(),"20240101000000000\n20241218000000000\n20241218000000000\nBLK\nTXT\nAMB\nUNK\n");
 assert.deepEqual(result.counts,[3n,1n,1n,1n,1n]);assert.equal(result.rows,7n);
 const checked=await stream(result.out,1,5,0);assert.deepEqual(checked.counts,result.counts);assert.equal(checked.out.length,0);
});
test("Rust WASM million-row bounded input/output",async()=>{
 const size=1000000,source=Buffer.from("2024\n".repeat(size));const r=await stream(source);
 assert.equal(r.rows,BigInt(size));assert.equal(r.out.length,18*size);assert.deepEqual(r.counts,[BigInt(size),0n,0n,0n,0n]);
 assert.equal(r.out.toString(),"20240101000000000\n".repeat(size));assert.ok(r.memory<32*1024*1024);
 const v=await stream(r.out,4194304,5);assert.deepEqual(v.counts,r.counts);assert.equal(v.out.length,0);
});
test("Rust WASM rejects malformed COL and invalid normalized output",async()=>{
 for(const [b,code] of [[Buffer.from("2024,2025\n"),1],[Buffer.from('"2024"\n'),3],[Buffer.from([0xff,10]),4],[Buffer.from("2024"),5],[Buffer.from("x".repeat(1048577)+"\n"),2]])await assert.rejects(stream(b,code===2?4194304:3),new RegExp("error "+code));
 await assert.rejects(stream(Buffer.from("20240230000000000\n"),1,5),/error 6/);
 await assert.rejects(stream(Buffer.from("2024\n"),1,5),/error 6/);
});
test("two digit year and standalone clock dispositions",()=>{
 assert.equal(n.classify("18/12/24","format","DD/MM/YYYY"),"AMB");assert.equal(n.classify("10 AM"),"UNK");assert.equal(n.classify("March meeting"),"TXT");
});

test("current Work Order syntax plus legacy import compatibility",()=>{const current=w.serialize(base);assert.match(current,/MASTER WORK ORDER 'Prepare'/);assert.match(current,/WORK ORDER 'Normalize'/);assert.match(current,/EXECUTE 'Normalize'/);const legacy=current.replaceAll("MASTER WORK ORDER ","PROCEDURE ").replaceAll("WORK ORDER ","SUBPROCEDURE ").replaceAll("EXECUTE ","CALL ");assert.deepEqual(w.parse(current),w.parse(legacy));});
