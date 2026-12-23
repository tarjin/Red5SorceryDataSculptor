/* Build 58 JSON/JSONL vector-first ingestion. No dependency or whole-document JSON.parse. */
(function(root,factory){"use strict";const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DS58JSON=api;})(globalThis,()=>{
"use strict";
const encoder=new TextEncoder(),DELIM="|~|",MARK={missing:"__DS_MISSING__",null:"__DS_NULL__",empty:"__DS_EMPTY_STRING__",vectorMissing:"__DS_VECTOR_MISSING__",vectorNull:"__DS_VECTOR_NULL__"},RESERVED=new Set(Object.values(MARK));
const LIMIT={chunk:256*1024,token:1024*1024,record:4*1024*1024,depth:64,keys:32768,keyUnits:4*1024*1024,fields:4096,config:256*1024,field:1024*1024,outputRecord:16*1024*1024};
const fail=s=>{throw Error(s)},abort=signal=>{if(signal?.aborted)throw new DOMException("Conversion cancelled","AbortError")};
const ws=c=>c===" "||c==="\t"||c==="\r"||c==="\n";
const punctuation=c=>c==="{"||c==="}"||c==="["||c==="]"||c===","||c===":";
function validUnicode(x){for(let i=0;i<x.length;i++){const c=x.charCodeAt(i);if(c>=0xd800&&c<=0xdbff){const n=x.charCodeAt(++i);if(!(n>=0xdc00&&n<=0xdfff))fail("Unpaired Unicode surrogate refused");}else if(c>=0xdc00&&c<=0xdfff)fail("Unpaired Unicode surrogate refused");}return x;}
function pointer(p){if(typeof p!=="string"||p.length>8192||p!==""&&!p.startsWith("/")||/~(?![01])/u.test(p))fail("Invalid JSON Pointer: "+String(p).slice(0,100));return p===""?[]:p.slice(1).split("/").map(v=>validUnicode(v.replaceAll("~1","/").replaceAll("~0","~")));}
const encodePointer=p=>p.length?"/"+p.map(x=>String(x).replaceAll("~","~0").replaceAll("/","~1")).join("/"):"";
const equalPath=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
function lexer(emit){
 let mode="",raw="",escaped=false,ended=false;
 function add(c){raw+=c;if(raw.length>LIMIT.token)fail("JSON token exceeds 1 Mi UTF-16 limit");}
 function finishAtom(){const x=raw;raw="";mode="";if(x==="true"||x==="false"){emit({kind:"boolean",value:x,size:x.length});return}if(x==="null"){emit({kind:"null",value:null,size:x.length});return}
  if(!/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/.test(x))fail("Invalid JSON literal or number: "+x.slice(0,60));
  emit({kind:"number",value:x,size:x.length});
 }
 function feed(text){
  if(ended)fail("JSON lexer already finished");
  for(const c of text){
   if(mode==="string"){
    if(c.charCodeAt(0)<32)fail("Unescaped control character in JSON string");
    add(c);if(escaped){escaped=false;continue}if(c==="\\"){escaped=true;continue}if(c==='"'){let decoded;try{decoded=JSON.parse(raw)}catch{fail("Invalid JSON string escape")};validUnicode(decoded);const size=raw.length;raw="";mode="";emit({kind:"string",value:decoded,size});}continue;
   }
   if(mode==="atom"){if(!ws(c)&&!punctuation(c)){add(c);continue}finishAtom();}
   if(ws(c))continue;if(punctuation(c)){emit({kind:c,size:1});continue}
   if(c==='"'){mode="string";raw='"';escaped=false;continue}
   mode="atom";raw="";add(c);
  }
 }
 function end(){if(ended)fail("JSON lexer already finished");ended=true;if(mode==="string")fail("Unclosed JSON string");if(mode==="atom")finishAtom();}
 return {feed,end};
}
function documentParser({recordPath="",recordMode="array",onRecord}){
 if(!["array","object"].includes(recordMode)||typeof onRecord!=="function")fail("Invalid JSON record selection");
 const wanted=pointer(recordPath),stack=[];let rootState="value",found=false,active=null,count=0,ended=false;
 const node=(kind,value)=>({kind,value});
 function addBudget(amount){if(active){active.units+=amount;if(active.units>LIMIT.record)fail("Selected JSON record exceeds 4 Mi UTF-16 token-unit limit")}}
 function value(t,parent){
  if(rootState==="done"&&!parent)fail("Unexpected trailing JSON value");
  const path=parent?[...parent.path,parent.kind==="object"?parent.key:String(parent.index)]:[];
  if(parent){if(parent.state!=="value"&&!(parent.kind==="array"&&parent.state==="first"))fail("Unexpected JSON value");parent.state="after";if(parent.kind==="array"){parent.index++;if(!Number.isSafeInteger(parent.index))fail("JSON array index overflow");}}
  else rootState="done";
  let selectedArray=false,start=false;
  if(equalPath(path,wanted)){if(found)fail("Selected JSON record path is ambiguous");found=true;
   if(recordMode==="array"){if(t.kind!=="[")fail("Selected JSON path must be an array");selectedArray=true;}
   else{if(t.kind!=="{")fail("Selected JSON path must be an object");start=true;}
  }
  if(parent?.selectedArray){if(t.kind!=="{")fail("Selected record array contains a non-object at position "+parent.index);start=true;}
  if(start){if(active)fail("Overlapping JSON records");active={units:t.size};}
  const collect=!!parent?.collect||start;let current=null;
  if(t.kind==="{"||t.kind==="[")current=collect?node(t.kind==="{"?"object":"array",t.kind==="{"?new Map():[]):null;
  else if(["string","number","boolean","null"].includes(t.kind))current=collect?node(t.kind,t.value):null;
  else fail("Expected JSON value");
  if(parent?.collect){if(parent.kind==="object")parent.node.value.set(parent.key,current);else {if(parent.node.value.length>=LIMIT.keys)fail("Nested array element limit exceeded");parent.node.value.push(current);}}
  if(t.kind==="{"||t.kind==="["){
   if(stack.length>=LIMIT.depth)fail("JSON nesting limit of 64 containers exceeded");
   stack.push({kind:t.kind==="{"?"object":"array",state:"first",path,collect,node:current,selectedArray,start,index:0,key:null,keys:t.kind==="{"?new Set():null,keyUnits:0});
  }
 }
 function close(f,t){
  if(f.kind==="object"&&t.kind!=="}"||f.kind==="array"&&t.kind!=="]")fail("Mismatched JSON container");
  if(f.state!=="first"&&f.state!=="after")fail("Incomplete JSON container or trailing comma");
  stack.pop();if(f.start){const record=f.node;active=null;count++;if(!Number.isSafeInteger(count))fail("Record count overflow");onRecord(record,count)}
 }
 const tokenizer=lexer(t=>{
  addBudget(t.size);const f=stack.at(-1);
  if(!f){if(rootState!=="value")fail("Trailing JSON content");value(t,null);return}
  if(f.kind==="object"){
   if(f.state==="first"||f.state==="key"){
    if(t.kind==="}"&&f.state==="first"){close(f,t);return}
    if(t.kind!=="string")fail("Expected JSON object member name");
    if(f.keys.has(t.value))fail("Duplicate JSON object key: "+t.value.slice(0,100));
    f.keyUnits+=t.value.length;if(f.keys.size>=LIMIT.keys||f.keyUnits>LIMIT.keyUnits)fail("JSON object-key budget exceeded");
    f.keys.add(t.value);f.key=t.value;f.state="colon";return;
   }
   if(f.state==="colon"){if(t.kind!==":")fail("Missing JSON object colon");f.state="value";return}
   if(f.state==="value"){value(t,f);return}
   if(f.state==="after"){if(t.kind==="}")close(f,t);else if(t.kind===",")f.state="key";else fail("Expected JSON object comma or close");return}
  }else{
   if(f.state==="first"&&t.kind==="]"){close(f,t);return}
   if(f.state==="first"||f.state==="value"){value(t,f);return}
   if(f.state==="after"){if(t.kind==="]")close(f,t);else if(t.kind===",")f.state="value";else fail("Expected JSON array comma or close");return}
  }
  fail("Invalid JSON parser state");
 });
 return {feed(text){if(ended)fail("JSON parser finished");tokenizer.feed(text)},end(){if(ended)fail("JSON parser finished");ended=true;tokenizer.end();if(stack.length||rootState!=="done")fail("Incomplete JSON document");if(!found)fail("Selected JSON record path was not found");return count}};
}
function sourceParser({format,recordPath="",recordMode="array",onRecord}){
 if(format==="json")return documentParser({recordPath,recordMode,onRecord});
 if(format!=="jsonl"||recordPath!==""||recordMode!=="object")fail("JSON Lines requires one root object per physical line");
 let count=0,hasChars=false,parser=make(),ended=false;
 function make(){return documentParser({recordPath:"",recordMode:"object",onRecord:r=>{count++;onRecord(r,count)}})}
 function finishLine(){if(!hasChars)fail("Blank JSON Lines record is not allowed");parser.end();parser=make();hasChars=false}
 return {feed(text){if(ended)fail("JSON Lines parser finished");let start=0;for(let i=0;i<text.length;i++)if(text[i]==="\n"){const part=text.slice(start,i);if(part.length){parser.feed(part);hasChars=true;}finishLine();start=i+1}const last=text.slice(start);if(last.length){parser.feed(last);hasChars=true}},end(){if(ended)fail("JSON Lines parser finished");ended=true;if(hasChars)finishLine();if(!count)fail("JSON Lines source contains no records");return count}};
}
const MISSING={kind:"missing"};
function lookup(n,parts){
 let value=n;
 for(const p of parts){
  if(value.kind==="missing"||value.kind==="null")return MISSING;
  if(value.kind==="object"){value=value.value.get(p)||MISSING;continue}
  if(value.kind==="array"){if(!/^(0|[1-9][0-9]*)$/.test(p)||!Number.isSafeInteger(Number(p)))fail("Array projection requires a canonical numeric JSON Pointer index");value=value.value[Number(p)]||MISSING;continue}
  fail("Field path traverses a scalar: "+encodePointer(parts));
 }
 return value;
}
function normalizeConfig(raw){
 if(!raw||!["json","jsonl"].includes(raw.format)||!["array","object"].includes(raw.recordMode)||typeof raw.recordPath!=="string"||!Array.isArray(raw.fields)||!raw.fields.length||raw.fields.length>LIMIT.fields)fail("Choose a JSON format, record selection and at least one field");
 pointer(raw.recordPath);if(raw.format==="jsonl"&&(raw.recordMode!=="object"||raw.recordPath!==""))fail("JSON Lines supports root objects only");
 const aliases=new Set();const fields=raw.fields.map(f=>{
  if(!["scalar","vector"].includes(f.mode)||typeof f.alias!=="string"||!f.alias.trim()||f.alias.length>512||/[\x00-\x1f]/.test(f.alias)||aliases.has(f.alias))fail("Output aliases must be unique, nonblank and safely printable");
  validUnicode(f.alias);aliases.add(f.alias);const path=pointer(f.path),elementPath=f.mode==="vector"?pointer(f.elementPath??""):[];
  return {mode:f.mode,alias:f.alias,path,elementPath,sourcePath:f.path,elementSourcePath:f.mode==="vector"?(f.elementPath??""):null};
 });
 if(encoder.encode(JSON.stringify(raw)).length>LIMIT.config)fail("JSON projection configuration exceeds 256 KiB");
 return {format:raw.format,recordMode:raw.recordMode,recordPath:raw.recordPath,fields};
}
function scalar(n,observed,index,vector=false){
 if(n.kind==="missing")return MARK.missing;if(n.kind==="null")return MARK.null;
 if(n.kind==="array"||n.kind==="object")fail("Selected value is not scalar; choose a scalar field path or one array vector");
 if(observed[index]&&observed[index]!==n.kind)fail("JSON type drift in selected column: "+observed[index]+" → "+n.kind);
 observed[index]=n.kind;
 const x=n.value;if(n.kind==="string"&&RESERVED.has(x))fail("Literal text collides with reserved JSON-import marker");
 if(vector&&x==="")return MARK.empty;
 if(vector&&x.includes(DELIM))fail("Literal vector delimiter collision");
 if(x.includes("\0"))fail("NUL is unsupported in CSV fields");return x;
}
function fieldValue(record,f,observed,index){
 const value=lookup(record,f.path);
 if(f.mode==="scalar")return scalar(value,observed,index,false);
 if(value.kind==="missing")return MARK.vectorMissing;if(value.kind==="null")return MARK.vectorNull;
 if(value.kind!=="array")fail("Selected vector path is not an array");
 if(!value.value.length)return "";
 const parts=value.value.map(item=>scalar(lookup(item,f.elementPath),observed,index,true));const joined=parts.join(DELIM);
 if(joined.length>LIMIT.field)fail("Vector field exceeds 1 Mi UTF-16 units");
 const check=joined.split(DELIM);if(check.length!==parts.length||check.some((v,i)=>v!==parts[i]))fail("Ambiguous vector delimiter boundary");
 return joined;
}
function row(record,cfg,types){let units=0;return cfg.fields.map((f,i)=>{try{const x=fieldValue(record,f,types,i);if(x.length>LIMIT.field)fail("Field exceeds 1 Mi UTF-16 units");units+=x.length+(x.match(/"/g)||[]).length+3;if(units>LIMIT.outputRecord)fail("Output record exceeds bounded size; narrow selected fields");return x;}catch(e){fail("Column "+f.alias+": "+e.message)}})}
const csvField=s=>s===""||/[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
function csvRow(values){const text=values.map(csvField).join(",")+"\n";if(text.length>LIMIT.outputRecord)fail("Output record exceeds 16 Mi UTF-16 units");return encoder.encode(text)}
function metadata(cfg,types){return {encoding:"DS-vector-v1-json-import",delimiter:DELIM,markers:MARK,scalarPolicy:"strict non-null primitive type per selected column; exact numeric lexeme; missing/null explicit reserved markers; scalar empty string preserved",vectorPolicy:"fixed delimiter; declared vector columns; missing/null containers distinct; empty vector blank; missing/null/empty-string elements explicit reserved markers; reject literal marker/delimiter collisions and boundary ambiguity",fields:cfg.fields.map((f,i)=>({alias:f.alias,mode:f.mode,path:f.sourcePath,elementPath:f.elementSourcePath,alignedGroup:f.mode==="vector"?f.sourcePath:null,observedType:types[i]??"unobserved"}))}}
async function transcode(file,{jsonConfig,write,createHasher,signal,progress=()=>{}}){
 const cfg=normalizeConfig(jsonConfig),source=await createHasher(),output=await createHasher();source.reset();output.reset();
 let records=0,bytes=0,batch=[],batchBytes=0;const types=new Array(cfg.fields.length).fill(null);
 function emit(values){const b=csvRow(values);batch.push(b);batchBytes+=b.length;if(batchBytes>64*1024*1024)fail("Buffered CSV output exceeds 64 MiB; narrow selected fields")}
 async function flush(){if(!batchBytes)return;for(const b of batch){abort(signal);for(let i=0;i<b.length;i+=LIMIT.chunk)output.update(b.subarray(i,i+LIMIT.chunk));}const joined=new Uint8Array(batchBytes);let offset=0;for(const b of batch){joined.set(b,offset);offset+=b.length}await write(joined);bytes+=joined.length;batch=[];batchBytes=0;}
 emit(cfg.fields.map(f=>f.alias));
 const p=sourceParser({...cfg,onRecord:(record,index)=>{try{emit(row(record,cfg,types));records++;}catch(e){fail("Record "+index+": "+e.message)}}});
 const decoder=new TextDecoder("utf-8",{fatal:true});
 for(let off=0;off<file.size;off+=LIMIT.chunk){abort(signal);const b=new Uint8Array(await file.slice(off,off+LIMIT.chunk).arrayBuffer());source.update(b);p.feed(decoder.decode(b,{stream:true}));await flush();progress(Math.min(file.size,off+b.length),file.size)}
 p.feed(decoder.decode());const total=p.end();if(total!==records)fail("JSON record count mismatch");await flush();abort(signal);
 return {sourceRecords:records,rows:records,columns:cfg.fields.length,sourceSha256:source.finish(),outputSha256:output.finish(),outputBytes:bytes,representation:metadata(cfg,types),recordPath:cfg.recordPath,recordMode:cfg.recordMode,format:cfg.format};
}
function discover(record,max=100){
 const out=[],seen=new Set();
 function put(mode,path,elementPath){if(out.length>=max)return;const pp=encodePointer(path),ep=mode==="vector"?encodePointer(elementPath):"";const k=JSON.stringify([mode,pp,ep]);if(seen.has(k))return;seen.add(k);let alias=(pp||"/")+(mode==="vector"?"[]"+ep:"");out.push({mode,path:pp,elementPath:ep,alias})}
 function walk(n,path){
  if(out.length>=max)return;
  if(n.kind==="object"){for(const [k,v] of n.value)walk(v,[...path,k]);return}
  if(n.kind==="array"){const a=n.value.slice(0,8);if(!a.length)return;for(const item of a){function child(v,p){if(v.kind==="object"){for(const [k,x] of v.value)child(x,[...p,k]);}else if(v.kind!=="array")put("vector",path,p)}child(item,[])}return}
  put("scalar",path,[]);
 }
 walk(record,[]);return out;
}
async function sample(file,options){
 const limit=Math.min(file.size,64*1024),decoder=new TextDecoder("utf-8",{fatal:true}),fields=[],seen=new Set(),examples=[];let records=0,problem="";
 const p=sourceParser({...options,onRecord:r=>{records++;if(records<=4){for(const f of discover(r)){const k=JSON.stringify([f.mode,f.path,f.elementPath]);if(!seen.has(k)&&fields.length<100){seen.add(k);fields.push(f)}}examples.push(r)}}});
 try{p.feed(decoder.decode(await file.slice(0,limit).arrayBuffer(),{stream:limit<file.size}));if(limit===file.size)p.end();}catch(e){problem=e.message;}
 return {inputBytes:file.size,sampledBytes:limit,records,fields,problem,complete:limit===file.size,examples:examples.length};
}
return {lexer,pointer,encodePointer,documentParser,sourceParser,normalizeConfig,transcode,sample,discover,row,metadata,MARK,DELIM,LIMIT};
});
