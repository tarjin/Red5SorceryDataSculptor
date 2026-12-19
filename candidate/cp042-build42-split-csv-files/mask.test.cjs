const {test}=require("node:test"),assert=require("node:assert/strict"),core=require("./mask-core"),workflow=require("./workflow-core");
const base={name:"Mask",store:"Fixture.csv",mask:true,column:"VALUE",other:"",output:"Comparison",mode:"NUMERIC",op:"BETWEEN",a:"0.1",b:"123.45",sensitive:false,codes:[],notes:"Test } comments\nSecond line"};
const make=j=>workflow.serialize({main:["Master"],procedures:[{name:"Master",calls:[j.name]}],subprocedures:[j]});
test("DS-WORKFLOW round trips all MASK modes and comments",()=>{
 for(const edit of [{},{mode:"TEXT",op:"NOT_STARTS_WITH",a:"O'Reilly",b:"",sensitive:true},{mode:"DATETIME",op:"BETWEEN",a:"2024.01.01.00.00.00.000",b:"2024.12.31.23.59.59.999"},{mode:"BLANK",op:"IS_BLANK",a:"",b:""},{mode:"EXCEPTION",op:"IS_CODE",a:"",b:"",codes:["AMB","TXT"]},{mode:"COMBINE",op:"AND_NOT",a:"",b:"",other:"Mask B"},{mode:"COMBINE",op:"NOT",a:"",b:""}]){
  const j={...base,...edit},q=workflow.parse(make(j)).jobs[0];for(const key of Object.keys(j))assert.deepEqual(q[key],j[key],key);
 }
});
async function scan(p,body,chunk=7){
 const k=await core.create();core.prepare(k,p);let off=0,out=[];const b=Buffer.from(body);for(;;){const s=k.step();if(s===0)break;if(s===100){out.push(Buffer.from(new Uint8Array(k.memory.buffer,k.output_ptr(),k.output_len())));k.drain();}else if(s===1){const len=Math.min(chunk,b.length-off);new Uint8Array(k.memory.buffer,k.input_ptr(),len).set(b.subarray(off,off+len));off+=len;assert.equal(k.supply(len,+(off===b.length)),1);}else throw Error("WASM refused "+k.error_code());}return {out:Buffer.concat(out).toString(),rows:Number(k.rows()),matches:Number(k.matches()),counts:Array.from({length:7},(_,i)=>Number(k.count(i))),memory:k.memory.buffer.byteLength};
}
test("decimal exact, invalid typed values are zero, UTF-8 and quoted multiline",async()=>{
 let r=await scan({...base,op:"GREATER_THAN",a:"9007199254740992",b:""},"9007199254740993\n9007199254740992\nAMB\n\"\"\n\"hello,\nworld\"\n",1);assert.equal(r.out,"1\n0\n0\n0\n0\n");assert.deepEqual(r.counts,[2,1,1,0,1,0,0]);
 r=await scan({...base,mode:"TEXT",op:"CONTAINS",a:"é",b:""},"\"É, x\"\nno\n",1);assert.equal(r.out,"1\n0\n");
});
test("one million bounded row scan plus canonical temporal validity",async()=>{
 const r=await scan({...base,mode:"DATETIME",a:"2024.01.01.00.00.00.000",b:"2024.12.31.23.59.59.999"},"2024.02.29.00.00.00.000\n".repeat(1_000_000),4*1024*1024);assert.equal(r.rows,1000000);assert.equal(r.matches,1000000);assert(r.memory<32*1024*1024);
 let bad=await scan({...base,mode:"DATETIME",a:"2024.01.01.00.00.00.000",b:"2024.12.31.23.59.59.999"},"2024.02.30.00.00.00.000\nUNK\n");assert.equal(bad.out,"0\n0\n");assert.deepEqual(bad.counts,[0,1,0,1,0,0,0]);
});
test("malformed COL and reversed numeric range refused",async()=>{await assert.rejects(scan(base,"abc,def\n"));await assert.rejects(scan({...base,a:"2",b:"1"},"1\n"));});
test("combined mask truth table and strict malformed token rejection",async()=>{const k=await core.create(),a=Buffer.from("0\n0\n1\n1\n"),b=Buffer.from("0\n1\n0\n1\n");for(const [op,out] of [[0,"0\n0\n0\n1\n"],[1,"0\n1\n1\n1\n"],[2,"1\n1\n0\n0\n"],[3,"0\n0\n1\n0\n"],[4,"0\n1\n1\n0\n"]]){k.reset();new Uint8Array(k.memory.buffer,k.input_ptr(),a.length).set(a);new Uint8Array(k.memory.buffer,k.other_ptr(),b.length).set(b);assert.equal(k.combine(op,a.length),1);assert.equal(new TextDecoder().decode(new Uint8Array(k.memory.buffer,k.output_ptr(),a.length)),out);assert.equal(k.rows(),4n);}k.reset();new Uint8Array(k.memory.buffer,k.input_ptr(),2).set(Buffer.from("2\n"));assert.equal(k.combine(5,2),-1);});
