const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const c='candidate/cp042-build80-random-sampling';
const core=require('../'+c+'/workflow-core.js');
const src=fs.readFileSync(c+'/mask-ui.js','utf8'),wasm=Buffer.from(src.match(/const DS80_WASM_B64="([^"]*)"/)[1],'base64');
const hash=src.match(/const DS80_WASM_SHA="([^"]*)"/)[1];
const save=j=>core.serialize({main:['Master'],procedures:[{name:'Master',calls:[j.name]}],subprocedures:[j]});
const job={name:'Sample',mask:true,mode:'SAMPLE',store:'Fixture',column:'',other:'',output:'Sample_Mask',seed:"  T’ést's seed  ",sampleSize:3,samplePolicy:'DS_SAMPLE_V1',notes:'Exact seed'};
const code=save(job);assert.match(code,/SAMPLE ROWS 3 SEED '  T’ést''s seed  ' USING 'DS_SAMPLE_V1' AS 'Sample_Mask';/);assert.equal(core.serialize(core.parse(code)),code);
const parsed=core.parse(code).jobs[0];assert.equal(parsed.seed,job.seed);assert.equal(parsed.sampleSize,3);assert.equal(parsed.column,'');
for(const x of [0,-1,1.5,NaN,1073741824])assert.throws(()=>save({...job,sampleSize:x}));
for(const seed of ['', '   ','a\nb','\uD800','é'.repeat(129)])assert.throws(()=>save({...job,seed}));
assert.throws(()=>save({...job,samplePolicy:'DS_SAMPLE_V2'}));
assert.throws(()=>core.parse(code.replace('ROWS 3','ROWS 03')));
assert.throws(()=>core.parse(code.replace('ROWS 3','ROWS 0')));
assert.throws(()=>core.parse(code.replace("AS 'Sample_Mask';","AS 'Sample_Mask' WHITESPACE PRESERVE;")));
const sample=core.parse(fs.readFileSync(c+'/docs/examples/09-Compound-Materialize-and-Random-Sample.dsworkflow','utf8'));
assert.equal(sample.jobs.length,2);assert.equal(sample.jobs[1].sampleSize,1);assert.equal(sample.jobs[1].mode,'SAMPLE');
console.log('PASS: exact seed escaping, parser/serializer, invalid count/seed/version, compound Handbook sample workflow');
if(!wasm.length){assert(!process.env.DS80_REQUIRE_KERNEL,'compiled kernel required');process.exit(0);}
assert.equal(crypto.createHash('sha256').update(wasm).digest('hex'),hash);
const mask64=(1n<<64n)-1n;
const seed64=seed=>crypto.createHash('sha256').update(seed,'utf8').digest().readBigUInt64LE();
function reference(n,k,seed){
 let state=seed64(seed);const swaps=new Map(),chosen=[];
 function random(){state=(state+0x9e3779b97f4a7c15n)&mask64;let z=state;z=((z^(z>>30n))*0xbf58476d1ce4e5b9n)&mask64;z=((z^(z>>27n))*0x94d049bb133111ebn)&mask64;return (z^(z>>31n))&mask64;}
 for(let i=0;i<k;i++){const bound=BigInt(n-i),threshold=(1n<<64n)%bound;let x;do{x=random()}while(x<threshold);const j=i+Number(x%bound),v=swaps.get(j)??j;chosen.push(v);swaps.set(j,swaps.get(i)??i);swaps.delete(i);}
 return chosen.sort((a,b)=>a-b);
}
(async()=>{
 const e=(await WebAssembly.instantiate(wasm)).instance.exports;
 function run(n,k,seed){
  assert.equal(e.sample_init(n,k,seed64(seed)),1);let pos=0,chosen=[];
  for(;;){const len=e.sample_chunk();if(!len)break;assert.equal(len%2,0);const b=new Uint8Array(e.memory.buffer,e.sample_ptr(),len);for(let i=0;i<len;i+=2){assert(b[i]===48||b[i]===49);assert.equal(b[i+1],10);if(b[i]===49)chosen.push(pos);pos++;}}
  assert.equal(pos,n);assert.equal(e.sample_rows(),n);assert.equal(e.sample_matches(),k);assert.equal(chosen.length,k);assert.equal(new Set(chosen).size,k);
  assert.deepEqual(chosen,reference(n,k,seed));e.sample_clear();return chosen;
 }
 for(const [n,k,seed] of [[1,1,'x'],[8,8,'x'],[4,3,'x'],[65537,3,'x'],[101,100,"  é's  "],[1000,32,'Test'],[1000,32,'test'],[29014718,1000,'PublicSafety2026']])run(n,k,seed);
 const a=run(1000,10,'same'),b=run(1000,32,'same');assert.deepEqual(run(1000,10,'same'),a);assert(a.every(v=>b.includes(v)));
 for(const [n,k] of [[0,1],[7,0],[7,8],[0x40000000,1]])assert.equal(e.sample_init(n,k,0n),-1);
 console.log('PASS: actual compiled Rust/WASM exact masks versus independent reference, unique positions, deterministic seeds, nested samples, chunk boundaries, full sample, 29,014,718-row population / 1000 selected (correctness only, no benchmark)');
})().catch(e=>{console.error(e);process.exitCode=1});
