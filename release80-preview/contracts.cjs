const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.resolve('candidate/cp042-build80-random-sampling');
const mask=require('../app/build66/mask-core.js');global.ds32MaskCore=()=>mask;
global.ds33BuildCore=()=>require('../candidate/cp042-build46-work-order-navigation/build-csv-core.js');
const core=require(dir+'/workflow-core.js');
const save=j=>core.serialize({main:['Master'],procedures:[{name:'Master',calls:[j.name]}],subprocedures:[j]});
const all=Array.from({length:33},(_,i)=>'Mask '+(i+1)),ops=['AND','OR','AND_NOT','XOR'];
const base={name:'Ordered selection',mask:true,mode:'COMBINE',store:'Fixture',column:all[0],other:all[1],op:'AND',output:'Output',a:'',b:'',sensitive:false,codes:[],notes:'Ordered test'};
const makeChain=n=>({masks:all.slice(0,n),operators:Array.from({length:n-1},(_,i)=>ops[i%4])});
for(let n=3;n<=32;n++){const chain=makeChain(n),code=save({...base,chain});assert.deepEqual(core.parse(code).jobs[0].chain,chain);assert.equal(core.serialize(core.parse(code)),code)}
assert.throws(()=>save({...base,chain:makeChain(33)}),/3–32/);
let tooLong=save({...base,chain:makeChain(32)}).replace(/COMBINE MASKS (.*) AS 'Output';/,(_,expr)=>"COMBINE MASKS ("+expr+" AND 'Mask 33') AS 'Output';");assert.throws(()=>core.parse(tooLong),/at most 32/);
assert.equal(core.parse(save(base)).jobs[0].chain,undefined);
assert.equal(core.parse(save({...base,op:'NOT',other:''})).jobs[0].op,'NOT');
const csv={name:'Export',buildCsv:true,store:'Fixture',columns:Array.from({length:32},(_,i)=>'C'+i),expression:null,output:'Result.csv',notes:''};
for(const expression of [null,['MASK','Mask 1']]){const code=save({...csv,expression}),job=core.parse(code).jobs[0];assert.deepEqual(job.expression,expression);assert.deepEqual(job.columns,csv.columns);assert.equal(core.serialize(core.parse(code)),code)}
assert.throws(()=>save({...csv,columns:[...csv.columns,'C32']}));
assert.throws(()=>save({...csv,columns:[]}));
for(const expression of [['NOT',['MASK','Mask 1']],['AND',['MASK','Mask 1'],['MASK','Mask 2']],['OR',['MASK','Mask 1'],['MASK','Mask 1']]])assert.throws(()=>save({...csv,expression}),/one existing mask/);
const single=save({...csv,expression:['MASK','Mask 1']});
for(const expr of ["('Mask 1' AND 'Mask 2')","(NOT 'Mask 1')","('Mask 1' OR 'Mask 1')"])assert.throws(()=>core.parse(single.replace("APPLY MASKS 'Mask 1'","APPLY MASKS "+expr)),/one existing mask/);
const full={...csv,fullSource:true,columns:[],expression:['MASK','Mask 1']};
const fullText=save(full);assert.match(fullText,/KEEP ALL SOURCE COLUMNS;/);assert.equal(core.parse(fullText).jobs[0].fullSource,true);assert.equal(core.serialize(core.parse(fullText)),fullText);
assert.throws(()=>save({...full,expression:null}),/require one filter mask/);
assert.throws(()=>save({...full,columns:['C1']}));
assert.throws(()=>core.parse(fullText.replace("    APPLY MASKS 'Mask 1';\n","")),/require one filter mask/);
assert.throws(()=>core.parse(fullText.replace('KEEP ALL SOURCE COLUMNS;', "KEEP ALL SOURCE COLUMNS; COLUMN 'C1';")));
console.log('PASS: full-source grammar, one required existing mask, no selected columns or unfiltered copy');
const example=fs.readFileSync(dir+'/docs/examples/08-Compound-Masks-and-Build-CSV.dsworkflow','utf8');
const model=core.parse(example);assert.equal(model.jobs.length,8);assert.deepEqual(model.jobs.at(-1).expression,['MASK','Combined_Mask']);
console.log('PASS: 3–32 mask round trips; 33 rejected by parser and serializer; unary/binary retained; CSV 0/1 masks and 1–32 columns; 33 columns, compound and NOT expressions rejected; new example parses');
const adapter=fs.readFileSync(dir+'/mask-ui.js','utf8'),extract=(a,b)=>adapter.slice(adapter.indexOf(a),adapter.indexOf(b));
const header=new Uint8Array([239,187,191,77,83,75,10]);
const ctx=vm.createContext({console,ds32Core:mask,CP032_HEADER:header,ds32CountNames:['VALID','INVALID','BLANK','UNK','AMB','BLK','TXT'],Uint8Array,BigInt,Number,Object,Error,performance,setTimeout,cp032Tier1Mask:async(file,n,guard)=>{guard();assert.equal(BigInt(file.size),7n+2n*n);assert.deepEqual(new Uint8Array(await file.slice(0,7).arrayBuffer()),header)}});
const scan=vm.runInContext(extract('function ds32Counts','async function ds32Scan')+extract('async function ds75ScanChain','async function ds32Verify')+'\nds75ScanChain',ctx);
const truth=(a,o,b)=>({AND:a&b,OR:a|b,AND_NOT:a&(1-b),XOR:a^b}[o]);
(async()=>{
 const k=await mask.create(),n=97;
 const rows=Array.from({length:n},(_,i)=>Array.from({length:32},(_,j)=>Number(((i*37+(j+1)*53)^(i<<j%5))%11<5)));
 const files=Array.from({length:32},(_,j)=>({file:new Blob([header,rows.map(r=>r[j]+'\n').join('')])}));
 for(const size of [6,10,16,24,32]){
  const chain=makeChain(size),chunks=[],stats={input:0,reads:0};const expected=rows.map(row=>chain.operators.reduce((a,o,i)=>truth(a,o,row[i+1]),row[0]));
  const r=await scan(k,files.slice(0,size),chain,BigInt(n),()=>{},async b=>chunks.push(Buffer.from(b)),stats);
  assert.equal(Buffer.concat(chunks).toString(),expected.join('\n')+'\n');assert.equal(r.rows,n);assert.equal(r.matches,expected.reduce((a,b)=>a+b,0));assert.equal(stats.input,2*n*size);
 }
 const count=k.capacity()/2+17,chain=makeChain(32),big=Array.from({length:32},(_,i)=>({file:new Blob([header,(i%2?'1\n':'0\n').repeat(count)])})),bit=chain.operators.reduce((a,o,j)=>truth(a,o,(j+1)%2),0);let bytes=0;const stats={input:0,reads:0};
 const result=await scan(k,big,chain,BigInt(count),()=>{},async b=>{assert(b.every((v,i)=>v===(i%2?10:48+bit)));bytes+=b.length},stats);
 assert.equal(result.matches,bit*count);assert.equal(bytes,2*count);assert.equal(stats.reads,64);
 console.log('PASS: actual pinned Rust/WASM kernel 6, 10, 16, 24, 32 independent input files; maximum-chain multi-window '+count+' rows; exact output bits and input byte reconciliation');
})().catch(e=>{console.error(e);process.exitCode=1})
