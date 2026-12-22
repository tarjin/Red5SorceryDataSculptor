/* Build 60: deterministic, reversible logical-tree CSV with opportunistic UVE vectors. */
(function(root,factory){"use strict";const J=typeof module!=="undefined"&&module.exports?require("./json-import-core.js"):root.DS58JSON;const api=factory(J);if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DS60Hierarchy=api;})(globalThis,J=>{
"use strict";
const DELIM=J.DELIM,MARK=J.MARK,RESERVED=new Set(Object.values(MARK)),HEADER=["Node path","Parent path","Sibling order","Edge","Key","Key encoding","Node kind","Value","Value encoding","Vector item kind","Vector count","Schema path"];
const LIMIT={depth:64,objectKeys:32768,keyUnits:4*1024*1024,field:1024*1024,vectorElements:32768,record:16*1024*1024,chunk:256*1024,batch:64*1024*1024,flush:1024*1024,recordNodes:2000000};
const enc=new TextEncoder(),fail=s=>{throw Error(s)},abort=s=>{if(s?.aborted)throw new DOMException("Conversion cancelled","AbortError")};
const primitive=new Set(["string","number","boolean","null","integer","decimal","float","binary"]);
function validateText(s,label){if(typeof s!=="string"||s.length>LIMIT.field)fail(label+" exceeds 1 Mi UTF-16 units or is not text");for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);if(c>=0xd800&&c<=0xdbff){const d=s.charCodeAt(++i);if(!(d>=0xdc00&&d<=0xdfff))fail("Unpaired Unicode surrogate in "+label)}else if(c>=0xdc00&&c<=0xdfff)fail("Unpaired Unicode surrogate in "+label)}return s;}
function safeText(s,label){validateText(s,label);if(s.includes("\0")){const q=JSON.stringify(s);if(q.length>LIMIT.field)fail(label+" escaped length exceeds field limit");return [q,"JSON_STRING"]}return [s,"TEXT"]}
const child=(p,i,edge,key="",schema="")=>({path:p?p.path+"."+i:String(i),parent:p?.path??"",order:i,edge,key,schema,depth:p?p.depth+1:1});
function nodeRow(loc,kind,raw="",encoding="NONE",vectorKind="",count=""){
 if(loc.depth>LIMIT.depth)fail("Hierarchy exceeds 64 nodes of depth");
 const [key,keyEncoding]=loc.edge==="MEMBER"?safeText(loc.key,"Object key"):["","NONE"];
 return [loc.path,loc.parent,String(loc.order),loc.edge,key,keyEncoding,kind.toUpperCase(),raw,encoding,vectorKind.toUpperCase(),String(count),loc.schema||""];
}
function scalarRow(loc,kind,value){
 if(!primitive.has(kind))fail("Unsupported hierarchy scalar type");
 if(kind==="null")return nodeRow(loc,kind);
 const [text,encoding]=safeText(value,"Scalar value");return nodeRow(loc,kind,text,encoding);
}
function vectorCandidate(kind,value){
 if(!primitive.has(kind))return null;
 if(kind==="null")return MARK.null;
 if(typeof value!=="string"||value.length>LIMIT.field||value.includes("\0")||RESERVED.has(value)||value.includes(DELIM))return null;
 return value===""?MARK.empty:value;
}
function arrayAccumulator(loc,emit){
 let pending=true,parts=[],kind="",units=0,count=0;
 function expand(){if(!pending)return;pending=false;emit(nodeRow(loc,"array"));for(const a of parts)emit(scalarRow(a.loc,a.kind,a.value));parts=[]}
 function addScalar(at,k,v){
  if(!pending){emit(scalarRow(at,k,v));return}
  const encoded=vectorCandidate(k,v),nextKind=k==="null"?kind:k;
  if(encoded===null||kind&&k!=="null"&&kind!==k||parts.length>=LIMIT.vectorElements||units+encoded.length+(parts.length?DELIM.length:0)>LIMIT.field){expand();emit(scalarRow(at,k,v));return}
  kind=nextKind;units+=encoded.length+(parts.length?DELIM.length:0);parts.push({loc:at,kind:k,value:v,encoded});count++;
 }
 function close(){
  if(!pending)return;
  if(!parts.length){emit(nodeRow(loc,"array"));pending=false;return}
  const joined=parts.map(x=>x.encoded).join(DELIM),split=joined.split(DELIM);
  if(split.length!==parts.length||split.some((x,i)=>x!==parts[i].encoded)){expand();return}
  emit(nodeRow(loc,"array",joined,"VECTOR",kind||"null",count));pending=false;parts=[];
 }
 return {addScalar,expand,close};
}
function parser(rootIndex,emit){
 const stack=[];let state="value",ended=false;
 function value(t,parent){
  if(!parent&&state!=="value")fail("Unexpected trailing JSON content");
  let loc;
  if(parent){if(parent.state!=="value"&&!(parent.kind==="array"&&parent.state==="first"))fail("Unexpected JSON value");parent.state="after";parent.index++;if(!Number.isSafeInteger(parent.index))fail("Sibling ordinal overflow");loc=child(parent.loc,parent.index,parent.kind==="object"?"MEMBER":"ELEMENT",parent.key??"")}
  else{state="done";loc=child(null,rootIndex,"ROOT")}
  if(loc.depth>LIMIT.depth)fail("Hierarchy exceeds 64 nodes of depth");
  if(t.kind==="{"||t.kind==="["){
   if(parent?.kind==="array")parent.acc.expand();
   const kind=t.kind==="{"?"object":"array";if(kind==="object")emit(nodeRow(loc,kind));
   stack.push({loc,kind,state:"first",index:0,key:null,keys:kind==="object"?new Set():null,keyUnits:0,acc:kind==="array"?arrayAccumulator(loc,emit):null});
  }else if(primitive.has(t.kind)){
   if(parent?.kind==="array")parent.acc.addScalar(loc,t.kind,t.value);else emit(scalarRow(loc,t.kind,t.value));
  }else fail("Expected JSON value");
 }
 function close(f){if(f.state!=="first"&&f.state!=="after")fail("Incomplete container or trailing comma");if(f.kind==="array")f.acc.close();stack.pop();}
 const lex=J.lexer(t=>{
  const f=stack.at(-1);if(!f){value(t,null);return}
  if(f.kind==="object"){
   if(f.state==="first"||f.state==="key"){
    if(t.kind==="}"&&f.state==="first"){close(f);return}
    if(t.kind!=="string")fail("Expected JSON member key");if(f.keys.has(t.value))fail("Duplicate JSON key refused");f.keyUnits+=t.value.length;if(f.keys.size>=LIMIT.objectKeys||f.keyUnits>LIMIT.keyUnits)fail("Object key safety limit");f.keys.add(t.value);f.key=t.value;f.state="colon";return;
   }
   if(f.state==="colon"){if(t.kind!==":")fail("Expected JSON colon");f.state="value";return}
   if(f.state==="value"){value(t,f);return}
   if(f.state==="after"){if(t.kind==="}")close(f);else if(t.kind===",")f.state="key";else fail("Expected JSON comma or close");return}
  }else{
   if(f.state==="first"&&t.kind==="]"){close(f);return}
   if(f.state==="first"||f.state==="value"){value(t,f);return}
   if(f.state==="after"){if(t.kind==="]")close(f);else if(t.kind===",")f.state="value";else fail("Expected JSON comma or close");return}
  }
  fail("Invalid hierarchy parser state");
 });
 return {feed(s){if(ended)fail("Parser ended");lex.feed(s)},end(){if(ended)fail("Parser ended");ended=true;lex.end();if(stack.length||state!=="done")fail("Incomplete JSON document")}};
}
function sourceParser(format,emit){
 if(format==="json"){const p=parser(1,emit);return {feed:p.feed,end(){p.end();return 1}}}
 if(format!=="jsonl")fail("Unsupported JSON format");
 let index=1,p=parser(index,emit),nonempty=false,ended=false;
 function line(){if(!nonempty)fail("Blank JSON Lines record refused");p.end();index++;if(!Number.isSafeInteger(index))fail("Record count overflow");p=parser(index,emit);nonempty=false;}
 return {feed(s){if(ended)fail("Parser ended");let off=0;for(let i=0;i<s.length;i++)if(s[i]==="\n"){const q=s.slice(off,i);if(q){nonempty=true;p.feed(q)}line();off=i+1}const q=s.slice(off);if(q){nonempty=true;p.feed(q)}},end(){if(ended)fail("Parser ended");ended=true;if(nonempty)line();if(index===1)fail("JSON Lines source has no records");return index-1}};
}
function csv(values){let units=0;const a=values.map(s=>{if(typeof s!=="string")fail("Nontext CSV value");if(s.length>LIMIT.field)fail("Hierarchy CSV field exceeds limit");const q=s===""||/[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;units+=q.length+1;if(units>LIMIT.record)fail("Hierarchy output record exceeds bound");return q});return enc.encode(a.join(",")+"\n")}
async function writer(createHasher,write,signal){
 const output=await createHasher();output.reset();let bytes=0,rows=0,vectors=0,logicalNodes=0,batch=[],batchBytes=0;
 function push(values){abort(signal);const data=csv(values);batchBytes+=data.length;if(batchBytes>LIMIT.batch)fail("Hierarchy buffered CSV exceeds 64 MiB");batch.push(data)}
 function emit(r){push(r);rows++;logicalNodes++;if(r[8]==="VECTOR"){vectors++;logicalNodes+=Number(r[10])}if(!Number.isSafeInteger(rows)||!Number.isSafeInteger(logicalNodes))fail("Hierarchy node count overflow")}
 async function flush(force=true){if(!batchBytes||!force&&batchBytes<LIMIT.flush)return;abort(signal);const all=new Uint8Array(batchBytes);let p=0;for(const b of batch){all.set(b,p);p+=b.length}for(let i=0;i<all.length;i+=LIMIT.chunk)output.update(all.subarray(i,i+LIMIT.chunk));await write(all);bytes+=all.length;batch=[];batchBytes=0;}
 push(HEADER);return {emit,flush,finish(){if(batchBytes)fail("Hierarchy output not flushed");return {rows,columns:HEADER.length,outputBytes:bytes,outputSha256:output.finish(),vectors,logicalNodes}}};
}
function representation(format,extra={}){return {version:"DS-hierarchy-v1",format,header:HEADER,paths:"one-based decimal sibling ordinal segments separated by dot; every root, parent and edge explicit",nodes:"OBJECT, ARRAY and Parquet MAP container rows preserve empty containers; NULL distinct; MEMBER keys retain original text, ELEMENT ordinals preserve order",valueEncoding:"TEXT exact logical scalar text; JSON_STRING escaped text containing NUL; NONE container/null; VECTOR fixed delimiter and type/count",vector:{delimiter:DELIM,markers:{null:MARK.null,empty:MARK.empty},policy:"nonempty homogeneous primitive arrays (nulls permitted); compact only when unambiguous; mixed, nested, reserved-marker/delimiter collision, ambiguous boundary or over-budget arrays expand into explicit node rows; empty array stays container"},scope:"logical tree and selected Parquet schema, not byte-identical source formatting; source retained",...extra}}
async function transcodeJSON(file,{hierarchyFormat,write,createHasher,signal,progress=()=>{}}){
 const out=await writer(createHasher,write,signal),source=await createHasher();source.reset();const p=sourceParser(hierarchyFormat,out.emit),decoder=new TextDecoder("utf-8",{fatal:true});
 for(let off=0;off<file.size;off+=LIMIT.chunk){abort(signal);const b=new Uint8Array(await file.slice(off,off+LIMIT.chunk).arrayBuffer());source.update(b);p.feed(decoder.decode(b,{stream:true}));await out.flush();progress(Math.min(file.size,off+b.length),file.size)}
 p.feed(decoder.decode());const sourceRecords=p.end();await out.flush();abort(signal);return {...out.finish(),sourceRecords,sourceSha256:source.finish(),representation:representation(hierarchyFormat)};
}
// Schema-aware tree emitter used by Parquet. Children are ordered by declared schema, never object enumeration.
function emitTree(tree,loc,emit,budget={nodes:0}){
 if(++budget.nodes>LIMIT.recordNodes)fail("Decoded hierarchy record exceeds node safety limit");if(loc.depth>LIMIT.depth)fail("Hierarchy exceeds 64 nodes of depth");
 if(tree.kind==="object"){emit(nodeRow(loc,"object"));for(let i=0;i<tree.children.length;i++){const [name,t]=tree.children[i];emitTree(t,child(loc,i+1,"MEMBER",name,t.schema||""),emit,budget)}return}
 if(tree.kind==="map"){emit(nodeRow(loc,"map"));for(let i=0;i<tree.children.length;i++){const t=tree.children[i];emitTree(t,child(loc,i+1,"ELEMENT","",t.schema||""),emit,budget)}return}
 if(tree.kind==="array"){const acc=arrayAccumulator(loc,emit);for(let i=0;i<tree.children.length;i++){const t=tree.children[i],at=child(loc,i+1,"ELEMENT","",t.schema||"");if(primitive.has(t.kind)){if(++budget.nodes>LIMIT.recordNodes)fail("Decoded hierarchy record exceeds node safety limit");if(at.depth>LIMIT.depth)fail("Hierarchy exceeds 64 nodes of depth");acc.addScalar(at,t.kind,t.value)}else{acc.expand();emitTree(t,at,emit,budget)}}acc.close();return}
 emit(scalarRow(loc,tree.kind,tree.value));
}
return {HEADER,LIMIT,sourceParser,parser,transcodeJSON,representation,writer,emitTree,child,arrayAccumulator,scalarRow,nodeRow,DELIM,MARK};
});
