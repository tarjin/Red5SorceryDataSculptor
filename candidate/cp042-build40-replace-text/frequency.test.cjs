const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {File}=require('node:buffer');
global.crypto=crypto.webcrypto;
const core=require('./frequency-core.js'),maskCore=require('./mask-core.js'),compiler=require('./build-csv-core.js');
const e=new TextEncoder(),q=v=>!v||/[,"\r\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v;
function fixture(values){const header=e.encode('\uFEFFV\n');return {header,file:new File([header,values.map(v=>q(v)+'\n').join('')],'V.csv'),n:values.length}}
function masks(v){return [{name:'m',file:new File(['\uFEFFMSK\n',v.map(x=>x?'1\n':'0\n').join('')],'m.csv')}]}
function scratchHarness(){let cleaned=false,files=new Set(),read=0;return {get cleaned(){return cleaned},get remaining(){return files.size},get read(){return read},factory:async()=>({async create(){let data=Buffer.alloc(0);const r={get size(){return data.length},write(b){data=Buffer.concat([data,b])},read(at,n){read++;return data.subarray(at,at+n)},flush(){}};files.add(r);return r},async remove(r){assert(files.delete(r))},async cleanup(){cleaned=true;files.clear()}})}}
async function run(values, settings={},opts={}){
 const sh=scratchHarness(),chunks=[];const result=await core.execute({...fixture(values),settings,write:b=>chunks.push(Buffer.from(b)),scratchFactory:sh.factory,maskCore,compiler,...opts});
 const csv=Buffer.concat(chunks);assert.equal(result.sha256,crypto.createHash('sha256').update(csv).digest('hex'));return {result,csv:csv.toString('utf8'),file:new File([csv],'frequency.csv'),sh};
}
test('SHA-256 split buffers',()=>{for(const n of [0,1,55,56,63,64,65,10000]){const b=crypto.randomBytes(n),h=new core.Sha256();for(let i=0;i<n;i+=17)h.update(b.subarray(i,i+17));assert.equal(h.digest(),crypto.createHash('sha256').update(b).digest('hex'))}});
test('exact categorical bytes, blanks, leading zeros, Unicode and quoted multiline; table index and page',async()=>{
 const r=await run(['é','e\u0301','001','1','x\ny','x\ny','',' ','a,"b']);
 assert.equal(r.result.stats.counted,9);assert.equal(r.result.stats.distinct,8);assert.equal(r.result.stats.empty,1);assert(r.csv.includes('"x\ny",2,22.222222,2,22.222222\n'));assert(r.csv.endsWith('100.000000\n'));
 assert.equal((await core.page(r.file,r.result.index,1,100)).length,8);assert.equal(r.sh.cleaned,false);
 const b=await run(['','x',''],{includeEmpty:false});assert.equal(b.result.stats.counted,1);assert.equal(b.result.stats.eligible,3);assert.equal(b.result.stats.empty,2);
});
test('adaptive spills and multi-stage exact merge: all four orderings match in-memory result',async()=>{
 const values=Array.from({length:900},(_,i)=>'Value '+(i*113%397).toString().padStart(3,'0')+(i%7===0?',x':''));
 for(const sort of ['valueAsc','valueDesc','countAsc','countDesc']){
  const a=await run(values,{sort}),b=await run(values,{sort},{budget:4096});assert.equal(b.csv,a.csv,sort);assert.equal(b.result.stats.distinct,a.result.stats.distinct);assert(b.result.stats.spillRuns>8);assert(b.result.stats.mergePasses>1);assert(b.sh.cleaned);assert.equal(b.sh.remaining,0);assert(b.sh.read>0);
 }
});
test('filter via pinned Rust mask Boolean engine and full row reconciliation',async()=>{
 const v=['A','B','A','C','B'],m=masks([1,0,1,0,1]),r=await run(v,{}, {masks:m,tree:['MASK','m']});
 assert.equal(r.result.stats.eligible,3);assert.equal(r.result.stats.excluded,2);assert.equal(r.result.stats.distinct,2);assert(r.csv.includes('A,2,66.666667,2,66.666667'));
 const nn=await run(v,{}, {masks:m,tree:['NOT',['MASK','m']]});assert.equal(nn.result.stats.counted,2);
});
test('numeric histograms: finite parsing, exact upper endpoint, empty/invalid, zero bins',async()=>{
 const r=await run(['0','2','4','5','10','NaN','','1e1000',' 2','001'],{mode:'histogram',bins:2});
 assert.deepEqual(r.result.chart.map(x=>x.count),[4,2]);assert.equal(r.result.stats.invalid,3);assert.equal(r.result.stats.empty,1);assert.equal(r.result.stats.counted,6);assert.deepEqual(r.result.edges,[0,5,10]);
 assert(r.csv.includes('5,10,2,33.333333,6,100.000000'));
 const c=await run(['-5','-5','-5'],{mode:'histogram',bins:20});assert.deepEqual(c.result.chart.map(x=>x.count),[3]);
 const empty=await run(['','x'],{mode:'histogram'});assert.equal(empty.result.stats.counted,0);assert.equal(empty.result.chart.length,0);
 const custom=await run(['-1','0','1','2','3','4','5'],{mode:'histogram',binMode:'width',binWidth:'2',min:'0',max:'5'});assert.deepEqual(custom.result.edges,[0,2,4,5]);assert.deepEqual(custom.result.chart.map(x=>x.count),[2,2,2]);assert.equal(custom.result.stats.rangeExcluded,1);
});
test('empty Store / no match and corrupt column fail closed',async()=>{
 const r=await run([]);assert.equal(r.result.stats.counted,0);assert.equal(r.result.index.rows,0);assert.equal(r.csv.split('\n').length,2);
 const x=fixture(['a']);x.file=new File([x.header,'bad,field\n'],'bad');await assert.rejects(core.execute({...x,settings:{},write:()=>{},maskCore,compiler}),/Rust error/);
});
test('forced spill cleanup on output failure, and explicit no-scratch failure',async()=>{
 const sh=scratchHarness();await assert.rejects(core.execute({...fixture(Array.from({length:100},(_,i)=>'A'+i)),settings:{},budget:1024,write:()=>{throw Error('output quota')},scratchFactory:sh.factory,maskCore,compiler}),/output quota/);assert(sh.cleaned);assert.equal(sh.remaining,0);
 await assert.rejects(core.execute({...fixture(Array.from({length:100},(_,i)=>'A'+i)),settings:{},budget:1024,write:()=>{},scratchFactory:async()=>{throw Error('scratch quota')},maskCore,compiler}),/scratch quota/);
});
test('chart limits and other; XML escaped and safe dimensions',async()=>{
 const r=await run(Array.from({length:130},(_,i)=>'V'+i));const d=core.chartData(r.result,{top:100,other:true});assert.equal(d.length,100);assert.equal(d.reduce((a,x)=>a+x.count,0),130);
 const s=core.svg(r.result,{top:20,title:'a & <script>"',xLabel:'Count',width:800,height:600});assert(s.includes('a &amp; &lt;script&gt;&quot;'));assert(!s.includes('<script>'));assert(s.includes('width="800"'));assert.throws(()=>core.config({width:4096,height:4096}),/pixels/);
});
test('workflow round trip with comments, mask expression and JSON settings',()=>{
 const workflow=require('./workflow-core.js'),job={frequency:true,name:"Test frequency",store:"Store",column:"Column",output:"Distribution",expression:compiler.parse("'A' AND NOT 'B'"),settings:{...core.defaults(),title:"O'Brien",png:false},notes:"a } comment"};
 const model={main:["Master"],procedures:[{name:"Master",calls:[job.name]}],subprocedures:[job]};
 const text=workflow.serialize(model),r=workflow.parse(text).jobs[0];for(const k of ['frequency','store','column','output','notes','settings','expression'])assert.deepEqual(r[k],job[k]);assert.equal(workflow.serialize(workflow.parse(text)),text);
});
test('long key splits across source and sorted-run windows; complete CSV, bounded table preview',async()=>{
 const values=Array.from({length:11},(_,i)=>'a'.repeat(700000)+String(i));values.push(values[3]);
 const r=await run(values,{sort:'countDesc'},{budget:2*1024*1024});
 assert.equal(r.result.stats.distinct,11);assert.equal(r.result.stats.counted,12);assert(r.result.stats.spillRuns>0);
 assert(r.csv.includes(values[3]+',2,'));assert(r.result.chart[0].label.endsWith('…'));
 const pg=await core.page(r.file,r.result.index,1,2);assert.equal(pg.length,2);assert(pg.every(x=>x[0].endsWith('…')));
});
