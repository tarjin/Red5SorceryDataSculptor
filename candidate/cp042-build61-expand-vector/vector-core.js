/* Build 61. Governed UVE positional expansion, host-side streaming; no inference from punctuation. */
function ds61VectorCore(){
 "use strict";
 const DELIM="|~|",MARK={missing:"__DS_MISSING__",null:"__DS_NULL__",empty:"__DS_EMPTY_STRING__",vectorMissing:"__DS_VECTOR_MISSING__",vectorNull:"__DS_VECTOR_NULL__"},TYPES=["STRING","NUMBER","BOOLEAN","INTEGER","DECIMAL","FLOAT","BINARY","NULL"],MAX=100,MAX_POS=32768,RECORD=1048576,CHUNK=262144,BATCH=65536,enc=new TextEncoder(),decoder=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true});
 const fail=s=>{throw Error(s)},quote=s=>s===""||/[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
 const alias=s=>{if(typeof s!=="string"||!s.trim()||[...s].length>1024||/[\u0000-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(s)||/^__DS__/i.test(s))fail("Invalid column alias");return s},key=s=>s.normalize("NFC").toUpperCase();
 const defaults=()=>({mode:"projection",declared:false,itemKind:"STRING",positions:[1,2],short:"missing",long:"selected",container:"markers",nonVector:"missing"});
 function config(s){
  if(!s||typeof s!=="object"||Object.keys(s).length!==8||!["projection","hierarchy"].includes(s.mode)||s.declared!==true||!TYPES.includes(s.itemKind)||!["missing","reject"].includes(s.short)||!["selected","reject"].includes(s.long)||!["markers","reject"].includes(s.container)||!["missing","reject"].includes(s.nonVector))fail("Explicitly declare the vector representation and choose valid policies");
  const p=s.positions;if(!Array.isArray(p)||p.length<1||p.length>MAX||p.some((n,i)=>!Number.isInteger(n)||n<1||n>MAX_POS||i&&n<=p[i-1]))fail("Choose 1–100 distinct increasing one-based positions (1–32,768)");
  return {mode:s.mode,declared:true,itemKind:s.mode==="hierarchy"?"STRING":s.itemKind,positions:p.slice(),short:s.short,long:s.long,container:s.container,nonVector:s.nonVector};
 }
 function model(m){
  const settings=config(m.settings),n=settings.mode==="hierarchy"?4:1;
  if(!Array.isArray(m.columns)||m.columns.length!==n||!Array.isArray(m.outputs)||m.outputs.length!==settings.positions.length)fail("Bind the vector column, required companion columns and one output alias per position");
  const columns=Array.from(m.columns).map(alias),outputs=Array.from(m.outputs).map(alias);
  if(new Set(columns.map(key)).size!==columns.length||new Set(outputs.map(key)).size!==outputs.length||outputs.some(a=>key(a)==="RID"||columns.some(c=>key(c)===key(a))))fail("Distinct nonreserved input and output aliases required");
  return {columns,outputs,settings};
 }
 function valid(v,k){
  if(k==="STRING")return true;
  if(k==="NUMBER")return /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(v);
  if(k==="BOOLEAN")return v==="true"||v==="false";
  if(k==="INTEGER")return /^-?(?:0|[1-9]\d*)$/.test(v);
  if(k==="DECIMAL")return /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(v);
  if(k==="FLOAT")return /^(?:NaN|[+-]?Infinity|-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)$/.test(v);
  if(k==="BINARY")return /^0x(?:[0-9a-f]{2})*$/.test(v);
  return false;
 }
 function parse(values,s){
  let [v,encoding,count,type]=values,k=s.itemKind;
  if(s.mode==="hierarchy"){
   if(encoding!=="VECTOR"){if(!["TEXT","NONE","JSON_STRING"].includes(encoding)||count!==""||type!=="")fail("Inconsistent hierarchy metadata for non-vector row");return {state:"nonVector",parts:[]}}
   if(!TYPES.includes(type)||!/^([1-9]\d{0,4})$/.test(count)||Number(count)>MAX_POS)fail("Invalid hierarchy vector item kind/count");k=type;
   if(v===""||v===MARK.vectorMissing||v===MARK.vectorNull)fail("Invalid vector payload for hierarchy VECTOR row");
  }else{
   if(v==="")return {state:"emptyContainer",parts:[]};
   if(v===MARK.vectorMissing)return {state:"missingContainer",parts:[]};
   if(v===MARK.vectorNull)return {state:"nullContainer",parts:[]};
  }
  const parts=v.split(DELIM);
  if(parts.length>MAX_POS||s.mode==="hierarchy"&&parts.length!==Number(count))fail("Vector count mismatch or exceeds element bound");
  for(const x of parts){
   if(x===MARK.null)continue;
   if(x===MARK.missing){if(s.mode==="hierarchy")fail("Missing marker is not a hierarchy vector element");continue}
   if(x===MARK.empty){if(k!=="STRING")fail("Empty string marker incompatible with declared item kind");continue}
   if(x===""||x.includes("\0")||x===MARK.vectorMissing||x===MARK.vectorNull||!valid(x,k))fail("Malformed vector element or declared type mismatch");
  }
  return {state:"vector",parts};
 }
 /* Strict canonical one-column CSV; a record can span chunks including quoted LF. */
 async function reader(e,guard,stats,hash){
  guard();const actual=new Uint8Array(await e.file.slice(0,e.header.length).arrayBuffer());if(actual.length!==e.header.length||actual.some((v,i)=>v!==e.header[i]))fail("COL header mismatch: "+e.alias);hash?.update(actual);
  let offset=e.header.length,buf=new Uint8Array(0),i=0,record=new Uint8Array(RECORD),length=0,state=0;
  async function fill(){guard();if(offset===e.file.size)return false;const end=Math.min(offset+CHUNK,e.file.size);buf=new Uint8Array(await e.file.slice(offset,end).arrayBuffer());guard();if(buf.length!==end-offset)fail("Short COL read");offset=end;i=0;hash?.update(buf);stats.input=(stats.input||0)+buf.length;stats.reads=(stats.reads||0)+1;return true}
  async function next(){length=0;state=0;for(;;){if(i===buf.length&&!await fill()){if(length)fail("Unterminated COL record");return null}
   const b=buf[i++];if(b===10&&state!==1){const raw=decoder.decode(record.subarray(0,length)),v=raw[0]==='"'?raw.slice(1,-1).replaceAll('""','"'):raw;if(quote(v)!==raw)fail("Malformed or noncanonical COL record");return v}
   if(length===RECORD)fail("Canonical COL record exceeds 1 MiB");record[length++]=b;
   if(b===34){if(state===0&&length===1)state=1;else if(state===1)state=2;else if(state===2)state=1;else fail("Unexpected quote in COL")}else if(state===2)fail("Unexpected byte after closing quote");else if(state===0||state===3){if(b===44||b===13)fail("Unquoted CSV delimiter");state=3}
  }}
  return {next};
 }
 async function run(m,entries,{guard=()=>{},write=async()=>{},progress=()=>{},stats={},expected,limit=0,analysis=false,sourceHashes}={}){
  m=model(m);if(entries.length!==m.columns.length)fail("Vector COL binding count mismatch");const s=m.settings,readers=[];for(let i=0;i<entries.length;i++)readers.push(await reader(entries[i],guard,stats,sourceHashes?.[i]));
  const batches=m.outputs.map(()=>[]),sizes=m.outputs.map(()=>0),hist=new Map(),c={rows:0,empty:0,vectorRows:0,nonVectorRows:0,emptyContainers:0,nullContainers:0,missingContainers:0,nullElements:0,missingElements:0,emptyElements:0,padded:0,overflow:0,maxWidth:0,minWidth:0};let min=Infinity,last=performance.now();
  async function flush(i){if(!sizes[i])return;const data=new Uint8Array(sizes[i]);let p=0;for(const b of batches[i]){data.set(b,p);p+=b.length}await write(i,data);guard();batches[i]=[];sizes[i]=0}
  while(!limit||c.rows<limit){guard();const vals=[];for(const r of readers)vals.push(await r.next());if(vals.every(v=>v===null))break;if(vals.some(v=>v===null))fail("Vector companion COL row counts differ");
   c.rows++;if(expected!==undefined&&c.rows>expected)fail("COL exceeds SRID cardinality");
   let a;try{a=parse(vals,s)}catch(e){fail("Vector row "+c.rows+": "+e.message)}
   const n=a.parts.length,vector=a.state==="vector";if(vector){c.vectorRows++;min=Math.min(min,n);c.maxWidth=Math.max(c.maxWidth,n);hist.set(n,(hist.get(n)||0)+1);if(n>s.positions.at(-1)){c.overflow++;if(!analysis&&s.long==="reject")fail("Vector row "+c.rows+": exceeds highest selected position")}}
   else{const stat={nonVector:"nonVectorRows",emptyContainer:"emptyContainers",nullContainer:"nullContainers",missingContainer:"missingContainers"}[a.state];c[stat]++;if(!analysis&&(a.state==="nonVector"?s.nonVector==="reject":s.container==="reject"))fail("Vector row "+c.rows+": "+a.state+" refused by policy")}
   if(!analysis){for(let i=0;i<s.positions.length;i++){
    let x;if(vector){x=a.parts[s.positions[i]-1];if(x===undefined){if(s.short==="reject")fail("Vector row "+c.rows+": shorter than selected position");x=MARK.missing;c.padded++}}
    else{x=a.state==="nullContainer"?MARK.null:MARK.missing;c.padded++}
    if(x===MARK.null)c.nullElements++;if(x===MARK.missing)c.missingElements++;if(x===MARK.empty){x="";c.emptyElements++}if(x==="")c.empty++;
    const b=enc.encode(quote(x)+"\n");if(b.length-1>RECORD)fail("Output COL record exceeds 1 MiB");batches[i].push(b);sizes[i]+=b.length;if(sizes[i]>=BATCH)await flush(i)
   }}
   if(performance.now()-last>100){progress(c.rows);await new Promise(r=>setTimeout(r,0));last=performance.now()}
  }
  if(!limit&&expected!==undefined&&c.rows!==expected)fail("COL row count differs from SRID");for(let i=0;i<sizes.length;i++)await flush(i);c.minWidth=min===Infinity?0:min;
  return {...c,...(analysis?{histogram:[...hist].sort((a,b)=>a[0]-b[0])}:{})};
 }
 return Object.freeze({DELIM,MARK,TYPES,MAX,MAX_POS,defaults,config,model,parse,run,policy:"DS-UVE-EXPAND-1-HOST-STREAMING"});
}
function ds61ExtendShape(base,hash){
 const v=ds61VectorCore();
 return Object.freeze({...base,model:(k,m)=>k==="vector"?v.model(m):base.model(k,m),config:(k,s)=>k==="vector"?v.config(s):base.config(k,s),run:(k,m,e,o)=>k==="vector"?v.run(m,e,o):base.run(k,m,e,o),policy:k=>k==="vector"?v.policy:base.policy(k),hash:k=>k==="vector"?hash:base.hash(k)});
}
if(typeof module==="object"&&module.exports)module.exports={core:ds61VectorCore(),extend:ds61ExtendShape};
