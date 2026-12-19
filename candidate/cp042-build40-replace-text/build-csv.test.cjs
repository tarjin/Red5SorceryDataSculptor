const test=require("node:test"),assert=require("node:assert/strict");
const {File}=require("node:buffer");
const core=require("./build-csv-core.js"),mask=require("./mask-core.js"),wf=require("./workflow-core.js");
const bytes=b=>Buffer.from("\uFEFFMSK\n"+b.map(x=>x+"\n").join(""));
const A=[0,0,1,1],B=[0,1,0,1],C=[1,0,0,1];
test("grouping, precedence, apostrophes, unary NOT, XOR and repeat refs",()=>{
 const t=core.parse("('A' OR 'B') AND NOT ('C' XOR 'O''Brien')");
 assert.deepEqual(core.inspect(t),["A","B","C","O'Brien"]);
 assert.deepEqual(core.parse(core.format(t)),t);
 assert.deepEqual(core.parse("'A' OR 'B' AND NOT 'C'"),["OR",["MASK","A"],["AND",["MASK","B"],["NOT",["MASK","C"]]]]);
 assert.equal(core.parse(""),null);
 for(const s of ["A","'A' OR","('A'","'A' 'B'","'A' AND ()","NOT","'A';","'A' AND 'B' OR )","'''' AND","NOT ".repeat(70)+"'A'"])assert.throws(()=>core.parse(s),undefined,s);
 assert.throws(()=>core.inspect(["MASK","a","b"]));
});
async function evaluate(expr,values={A,B,C},cap=6,n=4){
 const tree=core.parse(expr),names=core.inspect(tree),entries=names.map(ref=>({ref,file:new File([bytes(values[ref])],ref)})),k=await mask.create(),stats={};
 const f=core.effectiveFile({tree,entries,n:BigInt(n),kernel:k,stats});let chunks=[];
 for(let start=3;start<f.size;){const end=Math.min(f.size,start+cap);chunks.push(Buffer.from(await f.slice(start,end).arrayBuffer()));start=end;}
 assert.equal(stats.physicalMaskInput,n*2*names.length);
 return {text:Buffer.concat(chunks).toString(),stats};
}
test("actual Rust/WASM Boolean windows, tiny boundaries and deduplicated physical reads",async()=>{
 for(const cap of [2,4,6,12,1048576]){
  for(const [expr,want] of [
   ["'A'",[0,0,1,1]],["NOT 'A'",[1,1,0,0]],["'A' AND 'B'",[0,0,0,1]],
   ["'A' OR 'B'",[0,1,1,1]],["'A' XOR 'B'",[0,1,1,0]],
   ["('A' OR 'B') AND NOT 'C'",[0,1,1,0]],
   ["NOT ('A' AND ('B' OR 'C'))",[1,1,1,0]],
   ["'A' AND NOT 'A'",[0,0,0,0]],["'A' OR NOT 'A'",[1,1,1,1]]
  ])assert.equal((await evaluate(expr,{A,B,C},cap)).text,"MSK\n"+want.map(x=>x+"\n").join(""),expr);
 }
 assert.equal((await evaluate("'A'",{A:[]},2,0)).text,"MSK\n");
});
test("every physical token validated, even excluded branches; short input refused",async()=>{
 await assert.rejects(evaluate("'A' AND 'B'",{A:[0,0,0,0],B:[1,2,1,1]}),/Rust refused/);
 await assert.rejects(evaluate("'A'",{A:[1,2,1,1]}),/Rust refused/);
 await assert.rejects(evaluate("'A'",{A:[0,0,0]}),/Short MASK read/);
});
test("Build CSV portable Work Order roundtrip, comments, no-mask output and dependency guards",()=>{
 const job={buildCsv:true,name:"Export",store:"Fixture.csv",columns:["ID","Derived"],expression:core.parse("('A' OR 'B') AND NOT 'C'"),output:"Result.csv",notes:"Review } then\nexport."};
 const model={main:["Master"],procedures:[{name:"Master",calls:["Export"]}],subprocedures:[job]};
 const program=wf.serialize(model),parsed=wf.parse(program).jobs[0];
 assert.equal(parsed.buildCsv,true);assert.deepEqual(parsed.columns,job.columns);assert.deepEqual(parsed.expression,job.expression);assert.equal(parsed.notes,job.notes);assert.equal(parsed.output,job.output);
 assert.throws(()=>wf.parse(program.replace("COLUMN 'Derived'","COLUMN 'ID'")),/duplicate/);
 assert.throws(()=>wf.parse(program.replace("STORE 'Fixture.csv';","STORE 'Other';")),/STORE not declared/);
 const no=wf.serialize({...model,subprocedures:[{...job,expression:null}]});assert.equal(wf.parse(no).jobs[0].expression,null);
});

test("one million rows, bounded windows, repeated MASK read once",async()=>{
 const n=1000000,arr=Array.from({length:n},(_,i)=>i%2),b=Array.from({length:n},(_,i)=>+(i%3===0));
 const r=await evaluate("('A' OR 'B') AND NOT ('A' AND 'B')",{A:arr,B:b},262144,n);
 const matches=arr.reduce((v,x,i)=>v+(x^b[i]),0);
 assert.equal((r.text.match(/1\n/g)||[]).length,matches);
 assert.equal(r.stats.physicalMaskInput,4*n);assert(r.stats.physicalMaskReads<32);
});
