const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),J=require("./json-import-core.js"),fp=require("./fingerprint-runtime.js");
const createHasher=()=>fp.createRustHasher(fp.wasmBytes),sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const scalar=(path,alias)=>({mode:"scalar",path,alias}),vector=(path,elementPath,alias)=>({mode:"vector",path,elementPath,alias});
const config=(fields,over={})=>({format:"json",recordMode:"array",recordPath:"",fields,...over});
async function convert(input,jsonConfig){const b=Buffer.isBuffer(input)?input:Buffer.from(input),parts=[];const result=await J.transcode(new Blob([b]),{jsonConfig,write:x=>parts.push(Buffer.from(x)),createHasher});const out=Buffer.concat(parts);assert.equal(result.sourceSha256,sha(b));assert.equal(result.outputSha256,sha(out));return {output:out.toString(),result}}
test("aligned object-array vectors preserve order, positions, null, missing and empty strings",async()=>{
 const cfg=config([scalar("/id","ID"),vector("/items","/name","Name"),vector("/items","/qty","Qty")],{recordPath:"/records"});
 const {output,result}=await convert('{"records":[{"id":"001","items":[{"name":"a","qty":12345678901234567890.00},{"qty":null},{"name":"","qty":2},{"name":"a"}]},{"id":"002","items":[]},{"id":"003","items":null},{"id":"004"}]}',cfg);
 assert.equal(output,'ID,Name,Qty\n001,a|~|__DS_MISSING__|~|__DS_EMPTY_STRING__|~|a,12345678901234567890.00|~|__DS_NULL__|~|2|~|__DS_MISSING__\n002,"",""\n003,__DS_VECTOR_NULL__,__DS_VECTOR_NULL__\n004,__DS_VECTOR_MISSING__,__DS_VECTOR_MISSING__\n');
 assert.equal(result.rows,4);assert.equal(result.representation.fields[1].alignedGroup,"/items");assert.equal(result.representation.fields[2].alignedGroup,"/items");assert.equal(result.representation.fields[2].observedType,"number");
});
test("JSON Lines, BOM, CRLF, precise numeric spelling and root selection",async()=>{
 const cfg=config([scalar("/k","Key"),scalar("/v","Value")],{format:"jsonl",recordMode:"object"});
 assert.equal((await convert('\ufeff{"k":"A","v":-0}\r\n{"k":"B","v":1.2e+10}',cfg)).output,'Key,Value\nA,-0\nB,1.2e+10\n');
});
test("single selected object and escaped JSON pointer",async()=>{assert.equal((await convert('{"a/b":{"~k":"hé😀"}}',config([scalar("/~0k","Value")],{recordMode:"object",recordPath:"/a~1b"}))).output,'Value\nhé😀\n')});
test("empty selected array produces header-only CSV",async()=>{const result=await convert('{"rows":[]}',config([scalar("/x","X")],{recordPath:"/rows"}));assert.equal(result.output,"X\n");assert.equal(result.result.rows,0)});
test("invalid parser input and selected record types fail",async()=>{for(const x of ['[{"v":1,}]','[{"v":1,"v":2}]','[{"v":01}]','[{"v":NaN}]','[{"v":"\\ud800"}]','[{"v":1}] {}','[1]','{}','[{"v":1}','[{"v":"\\u0000"}]',Buffer.from([0xff])])await assert.rejects(()=>convert(x,config([scalar("/v","V")])),{name:"Error"}).catch(e=>{if(e.code==="ERR_ASSERTION"&&e.actual?.name==="TypeError")return;throw e})});
test("strict JSON Lines refuses blank, nonobject and multiline records",async()=>{for(const x of ['{"v":1}\n\n','[]','{"v":\n1}','{"v":1} {"v":2}',''])await assert.rejects(()=>convert(x,config([scalar("/v","V")],{format:"jsonl",recordMode:"object"})))});
test("primitive type drift and ambiguous vector representation fail",async()=>{for(const x of ['[{"v":["a|~|b"]}]','[{"v":["__DS_NULL__"]}]','[{"v":["a|~","b"]}]','[{"v":["a",1]}]','[{"v":[[1,2]]}]','[{"v":2}]'])await assert.rejects(()=>convert(x,config([vector("/v","","V")])));await assert.rejects(()=>convert('[{"v":1},{"v":"1"}]',config([scalar("/v","V")])),/type drift/)});
test("scalar strings containing vector punctuation are not inferred as vectors",async()=>{assert.equal((await convert('[{"v":"a|~|b"},{"v":null},{}]',config([scalar("/v","V")]))).output,'V\na|~|b\n__DS_NULL__\n__DS_MISSING__\n')});
test("split UTF-8 and long lexical token across bounded chunks",async()=>{const v="a".repeat(J.LIMIT.chunk-8)+"😀";assert.equal((await convert(JSON.stringify([{v}]),config([scalar("/v","V")]))).output,"V\n"+v+"\n")});
test("prototype-like paths are ordinary keys and aliases must be unique",async()=>{assert.equal((await convert('[{"__proto__":"x","constructor":"y"}]',config([scalar("/__proto__","A"),scalar("/constructor","B")]))).output,"A,B\nx,y\n");assert.throws(()=>J.normalizeConfig(config([scalar("/a","A"),scalar("/b","A")])));});
test("bounded discovery suggests aligned fields without implying exhaustive schema",async()=>{const res=await J.sample(new Blob(['[{"id":1,"a":[{"x":1,"y":2}]}]']),{format:"json",recordMode:"array",recordPath:""});assert.equal(res.problem,"");assert.deepEqual(res.fields.map(x=>[x.mode,x.path,x.elementPath]),[["scalar","/id",""],["vector","/a","/x"],["vector","/a","/y"]]);});
