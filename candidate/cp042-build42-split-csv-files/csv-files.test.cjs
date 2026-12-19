const {test}=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),C=require('./csv-files-core.js'),W=require('./workflow-core.js');
const nf=()=>Object.assign(Error("Not found"),{name:"NotFoundError"});
function file(name,content){const b=new Blob([content]);Object.defineProperty(b,"name",{value:name});return b}
function dir(){const m=new Map;return {m,async getFileHandle(n,{create=false}={}){if(!m.has(n)){if(!create)throw nf();let b=new Uint8Array;const h={name:n,async getFile(){return file(n,b)},async isSameEntry(o){return o===h},async createWritable(){const parts=[];return {async write(x){parts.push(Buffer.from(x))},async close(){b=Buffer.concat(parts)},async abort(){}}}};m.set(n,h)}return m.get(n)},async removeEntry(n){if(!m.delete(n))throw nf()}}}
const config={mode:'split',source:'a.csv',rows:2,prefix:'part',width:4,manifest:true,alias:'T',comments:'notes'};
const read=async(d,n)=>Buffer.from(await(await(await d.getFileHandle(n)).getFile()).arrayBuffer());
test('split logical CSV records, BOM, CRLF, quoted multiline, UTF8, no final newline and exact fingerprints',async()=>{
 const raw=Buffer.from('\ufeffA,B\r\n"hello\nworld","é""x"\r\n,empty\r\n1,2'),f=file('a.csv',raw),d=dir(),r=await C.split(f,d,config);
 assert.equal(r.totalRows,3);assert.equal(r.outputs.length,2);assert.deepEqual(r.outputs.map(p=>[p.firstRow,p.lastRow,p.rows]),[[1,2,2],[3,3,1]]);
 const h=Buffer.from('\ufeffA,B\r\n'),one=await read(d,'part_0001.csv'),two=await read(d,'part_0002.csv');assert.deepEqual(Buffer.concat([one,two.subarray(h.length)]),raw);
 for(const p of r.outputs)assert.equal(p.sha256,crypto.createHash('sha256').update(await read(d,p.name)).digest('hex'));
 assert.equal(r.source.sha256,crypto.createHash('sha256').update(raw).digest('hex'));assert.equal(JSON.parse((await read(d,r.manifest.name)).toString()).totalRows,3);
});
test('exact multiple and header-only',async()=>{for(const [s,expected] of [['a,b\n1,2\n3,4\n',1],['a,b',1]]){const d=dir(),r=await C.split(file('a.csv',s),d,config);assert.equal(r.outputs.length,expected);if(!r.totalRows)assert.equal(r.outputs[0].firstRow,null)}});
test('ragged and invalid UTF8 refuse, clean output',async()=>{for(const s of ['a,b\n1\n',Buffer.from([97,10,255])]){const d=dir();await assert.rejects(C.split(file('a.csv',s),d,config),/CSV error/);assert.ok([...d.m.keys()].every(n=>n.endsWith('.receipt.json')))}});
test('collision preserves original',async()=>{const d=dir(),h=await d.getFileHandle('part_0001.csv',{create:true}),w=await h.createWritable();await w.write(Buffer.from('original'));await w.close();await assert.rejects(C.split(file('a.csv','a\n1'),d,config),/already exists/);assert.equal((await read(d,'part_0001.csv')).toString(),'original')});
test('workflow and DS-STEPS round trip',()=>{const j={name:'Split test',utility:config,notes:'notes'};const m={main:['A'],procedures:[{name:'A',calls:[j.name]}],subprocedures:[j]},s=W.serialize(m);assert.deepEqual(W.parse(s).jobs[0].utility,config);assert.equal(W.serialize(W.parse(s)),s);assert.match(W.stepText(j),/SPLIT CSV FILES CONFIGURATION/);});
test('chunk boundary inside quoted field',async()=>{const field='x'.repeat(450000),line='"'+field+'",x\n',data='a,b\n'+line.repeat(12),d=dir();const result=await C.split(file('a.csv',data),d,{...config,rows:5});assert.deepEqual(result.outputs.map(p=>p.rows),[5,5,2]);});
