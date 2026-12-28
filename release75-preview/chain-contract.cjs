const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),crypto=require('node:crypto');
const dir=path.resolve('candidate/cp042-build75-combine-filter-masks');
const mask=require('../app/build66/mask-core.js');global.ds32MaskCore=()=>mask;
const core=require(dir+'/workflow-core.js');
const base={name:'Ordered selection',mask:true,mode:'COMBINE',store:'Fixture',column:'A',other:'B',op:'AND',output:'Output',a:'',b:'',sensitive:false,codes:[],notes:"Comment with } and ' quote"};
const c={masks:['A','B','C','D','E'],operators:['AND','OR','AND_NOT','XOR']};
const save=j=>core.serialize({main:['Master'],procedures:[{name:'Master',calls:[j.name]}],subprocedures:[j]});
const code=save({...base,chain:c});
assert.match(code,/COMBINE MASKS \(\(\(\('A' AND 'B'\) OR 'C'\) AND_NOT 'D'\) XOR 'E'\)/);
assert.deepEqual(core.parse(code).jobs[0].chain,c);
assert.equal(core.parse(code).jobs[0].notes,base.notes);
assert.equal(core.serialize(core.parse(code)),code);
assert.match(save(base),/COMBINE MASKS \('A' AND 'B'\)/);
assert.equal(core.parse(save(base)).jobs[0].chain,undefined);
assert.match(save({...base,op:'NOT',other:''}),/COMBINE MASKS \(NOT 'A'\)/);
assert.throws(()=>save({...base,chain:{masks:['A','B','C','D','E','F'],operators:['AND','OR','AND_NOT','XOR','AND']}}),/3–5/);
assert.throws(()=>core.parse(code.replace("(((('A' AND 'B') OR 'C') AND_NOT 'D') XOR 'E')","((((('A' AND 'B') OR 'C') AND_NOT 'D') XOR 'E') AND 'F')")),/at most five/);
assert.throws(()=>core.parse(code.replace("(((('A' AND 'B') OR 'C') AND_NOT 'D') XOR 'E')","('A' AND ('B' OR 'C'))")),/quoted text/);
assert.throws(()=>core.parse(code.replace("AND_NOT 'D'","NOT 'D'")),/binary combination operator/);
assert.throws(()=>save({...base,chain:{...c,operators:['OR','OR','AND_NOT','XOR']}}),/3–5/);
for(let n=3;n<=5;n++){const chain={masks:c.masks.slice(0,n),operators:c.operators.slice(0,n-1)};assert.deepEqual(core.parse(save({...base,chain})).jobs[0].chain,chain);}
console.log('PASS: legacy unary/binary, 3–5 masks, round trip, notes, six-mask/invalid grouping/operator refusal');
const adapter=fs.readFileSync(dir+'/mask-ui.js','utf8');
const extract=(a,b)=>adapter.slice(adapter.indexOf(a),adapter.indexOf(b));
const header=new Uint8Array([239,187,191,77,83,75,10]);
const context=vm.createContext({console,ds32Core:mask,CP032_HEADER:header,ds32CountNames:['VALID','INVALID','BLANK','UNK','AMB','BLK','TXT'],Uint8Array,BigInt,Number,Object,Error,performance,setTimeout,cp032Tier1Mask:async(file,n,guard)=>{guard();assert.equal(BigInt(file.size),7n+2n*n);assert.deepEqual(new Uint8Array(await file.slice(0,7).arrayBuffer()),header)}});
const scan=vm.runInContext(extract('function ds32Counts','async function ds32Scan')+extract('async function ds75ScanChain','async function ds32Verify')+'\nds75ScanChain',context);
const rows=Array.from({length:32},(_,i)=>Array.from({length:5},(_,j)=>(i>>(4-j))&1));
const files=Array.from({length:5},(_,j)=>({file:new Blob([header,rows.map(r=>r[j]+'\n').join('')])}));
const truth=(a,op,b)=>({AND:a&b,OR:a|b,AND_NOT:a&(1-b),XOR:a^b}[op]);
(async()=>{
 const k=await mask.create();let tests=0;
 const opts=['AND','OR','AND_NOT','XOR'];
 for(let size=3;size<=5;size++){
  const limit=4**(size-1);
  for(let i=0;i<limit;i++){
   const operators=Array.from({length:size-1},(_,j)=>opts[(i>>(2*j))&3]),chain={masks:c.masks.slice(0,size),operators};
   const expected=rows.map(r=>operators.reduce((a,o,j)=>truth(a,o,r[j+1]),r[0]));
   const chunks=[],stats={input:0,reads:0};
   const result=await scan(k,files.slice(0,size),chain,32n,()=>{},async b=>chunks.push(Buffer.from(b)),stats);
   assert.equal(Buffer.concat(chunks).toString(),expected.join('\n')+'\n');
   assert.equal(result.matches,expected.reduce((a,b)=>a+b,0));assert.equal(result.rows,32);assert.equal(stats.input,64*size);tests++;
  }
 }
 // Force more than one bounded window; verify exact last window and total.
 const n=BigInt(k.capacity()/2+17),count=Number(n),bigFiles=Array.from({length:5},(_,i)=>({file:new Blob([header,(i%2||i===4?'1\n':'0\n').repeat(count)])}));let out=0;
 const stats={input:0,reads:0};
 const r=await scan(k,bigFiles,c,n,()=>{},async b=>{assert(b.every((v,i)=>v===(i%2?10:49)));out+=b.length},stats);assert.equal(r.matches,count);assert.equal(out,count*2);assert.equal(stats.reads,10);
 const bad=files.slice();bad[4]={file:new Blob([header,'2\n'+'0\n'.repeat(31)])};
 await assert.rejects(()=>scan(k,bad,c,32n,()=>{},async()=>{}, {input:0,reads:0}),/Rust refused/);
 await assert.rejects(()=>scan(k,files.slice(0,4),c,32n,()=>{},async()=>{}, {input:0,reads:0}),/binding count/);
 const empty=files.map(()=>({file:new Blob([header])}));
 const z=await scan(k,empty,c,0n,()=>{},async()=>{throw Error('unexpected write')},{input:0,reads:0});assert.equal(z.rows,0);
 console.log('PASS: '+tests+' ordered expressions × 32 truth-table rows; multi-window '+count.toLocaleString()+' rows; malformed and empty inputs');
})().catch(e=>{console.error(e);process.exit(1)});
