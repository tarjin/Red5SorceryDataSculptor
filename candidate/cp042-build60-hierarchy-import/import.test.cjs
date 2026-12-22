const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {tsvParser,transcode,publication,safeOutput,LIMIT}=require("./import-runtime.js");
const fp=require("./fingerprint-runtime.js");
const createHasher=()=>fp.createRustHasher(fp.wasmBytes),sha=b=>crypto.createHash("sha256").update(b).digest("hex");
async function convert(input,options={}){
 const bytes=Buffer.isBuffer(input)?input:Buffer.from(input),chunks=[];
 const result=await transcode(new Blob([bytes]),{dialect:"quoted",header:"first",createHasher,write:b=>chunks.push(Buffer.from(b)),...options});
 const output=Buffer.concat(chunks);assert.equal(result.sourceSha256,sha(bytes));assert.equal(result.outputSha256,sha(output));return {output:output.toString("utf8"),result};
}
test("quoted UTF-8, BOM, commas, escaped quotes, multiline and empty/trailing fields",async()=>{
 const {output,result}=await convert('\ufeffID\tName\tNotes\r\n001\t"Québec, NS"\t"a""b\r\nc"\r\n002\t\t\r\n');
 assert.equal(output,'ID,Name,Notes\n001,"Québec, NS","a""b\r\nc"\n002,"",""\n');assert.equal(result.rows,2);assert.equal(result.columns,3);
});
test("literal tabs preserve quotes and generated headers preserve every source record",async()=>{
 let {output,result}=await convert('001\t"abc"\r002\tNULL',{dialect:"literal",header:"generated"});
 assert.equal(output,'Column 1,Column 2\n001,"""abc"""\n002,NULL\n');assert.equal(result.rows,2);
});
test("strict irregular rows, malformed quote, NUL, bad UTF-8, duplicate headers, empty source",async()=>{
 for(const v of ['x\ty\n1','x\n"unfinished','x\n"a"b','x\nq"r','x\n\0','x\tx\n1\t2','',Buffer.from([0x61,0x0a,0xff])])await assert.rejects(()=>convert(v));
});
test("single empty field and header-only",async()=>{
 assert.equal((await convert('x\n\n')).output,'x\n""\n');assert.equal((await convert('x\n')).result.rows,0);
});
test("decoder and parser cross input chunks; no full-file allocation",async()=>{
 let value='a'.repeat(LIMIT.chunk-3)+'😀';let input='x\n"'+value+'"\n';
 const {output,result}=await convert(input);assert.equal(output,'x\n'+value+'\n');assert.equal(result.rows,1);
});
test("bounded fields and columns fail rather than silently truncate",async()=>{
 await assert.rejects(()=>convert("x\n"+"a".repeat(LIMIT.field+1)),/Field limit/);
 await assert.rejects(()=>convert(Array.from({length:LIMIT.columns+1},(_,i)=>"c"+i).join("\t")),/Column limit/);
});
test("output identities reject reserved names, paths and invalid extensions",()=>{for(const n of ['../x.csv','CON.csv','__DS__blah.csv','abc.tsv','a?.csv','C:\\x.csv'])assert(!safeOutput(n));assert(safeOutput("Report 2026.csv"));});
function directory(initial,opts={}){
 const files=new Map(),missing=()=>new DOMException("Missing","NotFoundError");
 const put=(name,data)=>{let blob=new Blob([data]);const h={kind:"file",name,async getFile(){const f=new File([blob],name,{lastModified:1});return f},async isSameEntry(x){return h===x},async createWritable(){const chunks=[];return {async write(x){if(opts.failWrite)throw Error("disk full");chunks.push(new Uint8Array(x))},async close(){blob=new Blob(chunks)},async abort(){}}},async move(n){if(files.has(n)||opts.failRename===n)throw Error("rename refused");files.delete(h.name);h.name=n;files.set(n,h)}};files.set(name,h);return h};
 for(const [n,d] of Object.entries(initial))put(n,d);
 return {files,kind:"directory",async *entries(){yield* files},async getFileHandle(n,o){if(!files.has(n)){if(!o?.create)throw missing();put(n,"")}return files.get(n)},async removeEntry(n){if(!files.delete(n))throw missing()}};
}
const RN="__DS__RCPT__20261221T230000000Z__00000000-0000-4000-8000-000000000000.txt",T1="__DS__SCRT__a.txt",T2="__DS__SCRT__b.txt";
const options=dir=>({dir,sourceName:"input.tsv",outputName:"input-import.csv",allocateReceipt:()=>({receiptName:RN,receiptUtc:"2026-12-21T23:00:00.000Z"}),clock:()=>"2026-12-21T22:59:00.000Z",tempOutput:T1,tempReceipt:T2,dialect:"quoted",header:"first",createHasher,verify:async()=>({certificateName:"c",certificateSha256:"a"}),makeReceipt:o=>JSON.stringify(o)});
test("staged output and linked evidence; original preserved",async()=>{
 const dir=directory({"input.tsv":"x\ty\n1\t2"}),r=await publication(options(dir));
 assert.equal(await(await dir.files.get("input.tsv").getFile()).text(),"x\ty\n1\t2");
 assert.equal(await(await dir.files.get(r.outputName).getFile()).text(),"x,y\n1,2\n");
 assert.equal(JSON.parse(await(await dir.files.get(RN).getFile()).text()).result.outputSha256,sha("x,y\n1,2\n"));
 assert.equal(dir.files.size,3);
});
test("publication rejects case-insensitive collision without overwriting",async()=>{const dir=directory({"input.tsv":"x\n1","INPUT-IMPORT.CSV":"do not edit"});await assert.rejects(()=>publication(options(dir)),/collision/);assert.equal(await(await dir.files.get("INPUT-IMPORT.CSV").getFile()).text(),"do not edit");assert.equal(dir.files.size,2)});
test("failure and second rename rollback clean only owned files",async()=>{for(const [input,opts] of [["x\ny\tz",{}],["x\n1",{failWrite:true}],["x\n1",{failRename:RN}]]){const dir=directory({"input.tsv":input,"other.csv":"keep"},opts);await assert.rejects(()=>publication(options(dir)));assert.deepEqual([...dir.files.keys()].sort(),["input.tsv","other.csv"])}});
test("cancellation leaves no committed output",async()=>{const dir=directory({"input.tsv":"x\n1"}),c=new AbortController();let o=options(dir);o.signal=c.signal;o.progress=()=>c.abort();await assert.rejects(()=>publication(o),/cancel/i);assert.deepEqual([...dir.files.keys()],["input.tsv"])});
test("changed Certificate refuses publication",async()=>{const dir=directory({"input.tsv":"x\n1"});let o=options(dir),count=0;o.verify=async()=>({certificateName:"c",certificateSha256:count++?"b":"a"});await assert.rejects(()=>publication(o),/Certificate changed/);assert.deepEqual([...dir.files.keys()],["input.tsv"])});
test("JSON adapter uses the same governed transaction; exact vector declarations and rollback",async()=>{
 const J=require("./json-import-core.js"),cfg={format:"json",recordMode:"array",recordPath:"",fields:[{mode:"vector",path:"/a",elementPath:"",alias:"A"}]};
 for(const [source,pass] of [['[{"a":["x","y"]}]',true],['[{"a":["x|~|y"]}]',false]]){
  const dir=directory({"input.json":source,"other.csv":"keep"}),o={...options(dir),sourceName:"input.json",sourceCheck:n=>n.endsWith(".json"),convert:J.transcode,settings:{jsonConfig:cfg}};
  if(pass){await publication(o);assert.equal(await(await dir.files.get(o.outputName).getFile()).text(),"A\nx|~|y\n");const r=JSON.parse(await(await dir.files.get(RN).getFile()).text());assert.equal(r.result.representation.fields[0].mode,"vector");assert.equal(r.result.representation.delimiter,"|~|")}
  else{await assert.rejects(()=>publication(o),/collision/);assert.deepEqual([...dir.files.keys()].sort(),["input.json","other.csv"])}
  assert.equal(await(await dir.files.get("input.json").getFile()).text(),source);
 }
});
test("Parquet adapter uses governed staged publication and refuses unsupported selection without residue",async()=>{
 const P=require("./parquet-import-core.js"),fs=require("node:fs"),data=fs.readFileSync(require("node:path").join(__dirname,"fixtures","datapage_v2.snappy.parquet"));
 for(const [fields,pass] of [[["b"],true],[["e"],false]]){
  const dir=directory({"source.parquet":data,"other.csv":"keep"}),o={...options(dir),sourceName:"source.parquet",sourceCheck:n=>n.endsWith(".parquet"),convert:P.transcode,settings:{parquetColumns:fields}};
  if(pass){await publication(o);assert.equal(await(await dir.files.get(o.outputName).getFile()).text(),"b\n1\n2\n3\n4\n5\n");const r=JSON.parse(await(await dir.files.get(RN).getFile()).text());assert.deepEqual(r.result.representation.fields.map(c=>c.name),fields)}
  else{await assert.rejects(()=>publication(o),/unsupported|not supported/);assert.deepEqual([...dir.files.keys()].sort(),["other.csv","source.parquet"])}
  assert.deepEqual(Buffer.from(await(await dir.files.get("source.parquet").getFile()).arrayBuffer()),data);
 }
});
test("automatic hierarchy uses the governed transaction, including rollback after malformed input",async()=>{
 const H=require("./hierarchy-import-core.js"),{reconstruct}=require("./hierarchy-test-helper.cjs");
 for(const [source,pass] of [['{"a":[1,null,2]}',true],['{"a":[1,2],"a":3}',false]]){
  const dir=directory({"input.json":source,"other.csv":"keep"}),o={...options(dir),sourceName:"input.json",sourceCheck:n=>n.endsWith(".json"),convert:H.transcodeJSON,settings:{hierarchyFormat:"json"}};
  if(pass){await publication(o);assert.deepEqual(reconstruct(await(await dir.files.get(o.outputName).getFile()).text()).roots,[["OBJECT",[["a",["ARRAY",[["NUMBER","1"],["NULL",null],["NUMBER","2"]]]]]]]);const r=JSON.parse(await(await dir.files.get(RN).getFile()).text());assert.equal(r.result.vectors,1);}
  else{await assert.rejects(()=>publication(o),/duplicate/i);assert.deepEqual([...dir.files.keys()].sort(),["input.json","other.csv"])}
  assert.equal(await(await dir.files.get("input.json").getFile()).text(),source);
 }
});
