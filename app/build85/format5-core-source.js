/* DS-Web Build 85, Certificate Format 5 pure governance module.
 * Frozen template, schema and row rules are embedded by the candidate packer.
 * No DOM, navigator, storage, filesystem or network dependencies.
 */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.DS85=api})(globalThis,function(){
"use strict";
const TEMPLATE=/*FROZEN_TEMPLATE*/null;
const SCHEMA=/*FROZEN_SCHEMA*/null;
const RULES=/*FROZEN_RULES*/null;
const encoder=new TextEncoder(),decoder=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}),MAX_HTML=100000,MAX_META=64000,MAX_ENV=16384;
const OPEN='<pre id="ds69CertificateMetadata" hidden>',CLOSE="</pre>";
const own=(o,k)=>Object.hasOwn(o,k),object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const validUnicode=s=>{for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);if(c>=0xd800&&c<=0xdbff){let n=s.charCodeAt(++i);if(!(n>=0xdc00&&n<=0xdfff))return false}else if(c>=0xdc00&&c<=0xdfff)return false}return true};
const fail=m=>{throw Error(m)};
const boundedNumber=n=>Number.isFinite(n)&&(!Number.isInteger(n)||Number.isSafeInteger(n));
function strict(text){
 if(typeof text!=="string"||text.length>MAX_HTML)fail("JSON bound");
 let p=0;const ws=()=>{while(p<text.length&&/[ \t\r\n]/.test(text[p]))p++};
 function string(){
  if(text[p++]!=='"')fail("Expected string");
  const start=p-1;let closed=false;
  while(p<text.length){const x=text[p++];if(x==='"'){closed=true;break}if(x==="\\"){if(p>=text.length)fail("Escape");p++}else if(x.charCodeAt(0)<32)fail("String control")}
  if(!closed)fail("Unclosed string");
  const s=JSON.parse(text.slice(start,p));if(!validUnicode(s))fail("Unpaired surrogate");return s;
 }
 function value(depth=0){
  if(depth>64)fail("JSON depth");ws();const c=text[p];
  if(c==='"')return string();
  if(c==="{"){p++;const o=Object.create(null);ws();if(text[p]==="}"){p++;return o}for(;;){ws();const k=string();if(own(o,k))fail("Duplicate JSON key");ws();if(text[p++]!==":")fail("Expected colon");o[k]=value(depth+1);ws();const d=text[p++];if(d==="}")return o;if(d!==",")fail("Expected comma")}}
  if(c==="["){p++;const a=[];ws();if(text[p]==="]"){p++;return a}for(;;){a.push(value(depth+1));ws();const d=text[p++];if(d==="]")return a;if(d!==",")fail("Expected comma")}}
  for(const [token,v] of [["true",true],["false",false],["null",null]])if(text.startsWith(token,p)){p+=token.length;return v}
  const m=/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(text.slice(p));
  if(!m)fail("Malformed JSON value");p+=m[0].length;const n=Number(m[0]);if(!boundedNumber(n))fail("Unsafe numeric value");return n;
 }
 const v=value();ws();if(p!==text.length)fail("Trailing JSON");return v;
}
function jcs(v,depth=0){
 if(depth>64)fail("JSON depth");
 if(v===null||typeof v==="boolean")return JSON.stringify(v);
 if(typeof v==="string"){if(!validUnicode(v))fail("Unpaired surrogate");return JSON.stringify(v)}
 if(typeof v==="number"){if(!boundedNumber(v))fail("Unsafe numeric value");return JSON.stringify(v)}
 if(Array.isArray(v)){if(Object.keys(v).length!==v.length||v.some((_,i)=>!own(v,i)))fail("Non-JSON array");return "["+v.map(x=>jcs(x,depth+1)).join(",")+"]"}
 if(object(v))return "{"+Object.keys(v).sort().map(k=>jcs(k,depth+1)+":"+jcs(v[k],depth+1)).join(",")+"}";
 fail("Unsupported JSON value");
}
function schema(v,s){
 if(s.oneOf)return s.oneOf.filter(x=>schema(v,x)).length===1;
 if(s.anyOf)return s.anyOf.some(x=>schema(v,x));
 if(own(s,"const")&&v!==s.const)return false;
 if(s.enum&&!s.enum.includes(v))return false;
 switch(s.type){
 case "object":return object(v)&&s.required.every(k=>own(v,k))&&Object.keys(v).every(k=>own(s.properties,k)&&schema(v[k],s.properties[k]));
 case "array":return Array.isArray(v)&&v.length<=(s.maxItems??Infinity)&&v.every(x=>schema(x,s.items));
 case "string":if(typeof v!=="string"||!validUnicode(v))return false;{const n=Array.from(v).length;if(n<(s.minLength??0)||n>(s.maxLength??Infinity))return false;if(s.pattern){const m=new RegExp(s.pattern,"u").exec(v);return !!m&&m[0].length===v.length}return true}
 case "integer":case "number":return typeof v==="number"&&boundedNumber(v)&&(s.type!=="integer"||Number.isSafeInteger(v))&&v>=(s.minimum??-Infinity)&&v<=(s.maximum??Infinity)&&v>(s.exclusiveMinimum??-Infinity);
 case "boolean":return typeof v==="boolean";case "null":return v===null;case undefined:return true;default:return false;
 }
}
function controls(v){return typeof v==="string"?/[\x00-\x08\x0b-\x1f]/.test(v):Array.isArray(v)?v.some(controls):object(v)?Object.entries(v).some(([k,x])=>controls(k)||controls(x)):false}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const iso=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s)&&s.length===24&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
function safeComponent(s){return typeof s==="string"&&s.length>0&&![".",".."].includes(s)&&!/[/\\:\n\t\0]/.test(s)&&!/[ .]$/.test(s)&&!/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(s)}
function certifierId(s){if(typeof s!=="string"||!validUnicode(s)||Array.from(s).length<8||Array.from(s).length>150||!/[\p{L}\p{Nd}]/u.test(s)||!/^[\p{L}\p{M}\p{Nd} ._@'’\-]+$/u.test(s)||/[\x00-\x1f]/.test(s))fail("Invalid certifier ID");return s}
function projectId(s){if(s===null||s===undefined||s==="")return null;if(typeof s!=="string"||!s.trim()||s.length>150||!validUnicode(s)||/[\x00-\x1f\x7f]/.test(s))fail("Invalid project ID");return s}
function validateEnvironment(e,edition){
 if(!schema(e,SCHEMA.properties.environment)||controls(e)||encoder.encode(jcs(e)).length>MAX_ENV)fail("Invalid Environment v2");
 const native=edition==="DS-CLI";if(e.observationSource!==(native?"NATIVE_OS":"BROWSER"))fail("Observation profile");
 for(const [k] of RULES.environmentFields){const o=e[k],excluded=native?["browserBrands","approximateDeviceMemoryGiB","wasmSimd","wasmThreads","engineVariants"].includes(k):k.startsWith("native");if(excluded!==(o.status==="NOT_APPLICABLE")||o.status!=="REPORTED"&&!o.reason.trim())fail("Invalid observation state: "+k)}
 return e;
}
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const tupleCmp=(a,b,cols)=>{for(const k of cols){const n=cmp(a[k]??"",b[k]??"");if(n)return n}return 0};
function validateBuild(b){
 if(!schema(b,SCHEMA.properties.buildDetails)||controls(b)||!iso(b.generatedUtc))fail("Invalid Build Details v2");
 for(const [k,cols] of [["additionalProvenance","provenanceColumns"],["retainedKernels","kernelColumns"],["dependencies","dependencyColumns"]]){
  for(let i=1;i<b[k].length;i++)if(tupleCmp(b[k][i-1],b[k][i],RULES[cols])>=0)fail("Duplicate/unsorted build inventory")
 }
 return b;
}
function validate(m){
 if(!schema(m,SCHEMA)||controls(m)||encoder.encode(jcs(m)).length>MAX_META)fail("Invalid Format 5 metadata");
 if(m.purpose.length<10||m.purpose.length>8000||!m.purpose.trim())fail("Invalid purpose");
 certifierId(m.certifierId);if(projectId(m.projectId)!==m.projectId)fail("Invalid Project ID representation");
 if(!safeComponent(m.suitcaseName)||!iso(m.certificationUtc)||!iso(m.environment.observedUtc)||!uuid.test(m.uuid))fail("Invalid name, time, UUID");
 if(m.zip){
  const z=/^__DS__PURP__(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(\d{3})Z__([0-9a-f-]+)\.zip$/.exec(m.zip.name);
  if(!z||z[0]!==m.zip.name||!iso(z[1]+"-"+z[2]+"-"+z[3]+"T"+z[4]+":"+z[5]+":"+z[6]+"."+z[7]+"Z")||z[8]===m.uuid||!uuid.test(z[8])||m.zip.originalName!==null&&!safeComponent(m.zip.originalName))fail("Invalid ZIP reference")
 }
 validateBuild(m.buildDetails);validateEnvironment(m.environment,m.buildDetails.edition);return m;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function unescape(s){let out="",p=0;while(p<s.length){let i=s.indexOf("&",p);if(i<0)return out+s.slice(p);out+=s.slice(p,i);const m=/^(?:&amp;|&lt;|&gt;|&quot;|&#39;)/.exec(s.slice(i));if(!m)fail("Invalid HTML entity");out+=({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"}[m[0]]);p=i+m[0].length}return out}
const scalar=x=>x===null?"Not supplied":typeof x==="string"?x:jcs(x);
const row=(k,v)=>'<tr><th scope="row">'+esc(k)+'</th><td>'+esc(scalar(v))+'</td></tr>';
const rows=r=>r.map(([k,v])=>row(k,v)).join("\n");
const cells=(a,keys)=>a.length?a.map(v=>"<tr>"+keys.map(k=>"<td>"+esc(scalar(v[k]))+"</td>").join("")+"</tr>").join("\n"):'<tr><td colspan="'+keys.length+'">None recorded.</td></tr>';
const observation=o=>o.status+": "+(o.status==="REPORTED"?scalar(o.value):o.reason);
function platformDisplay(e){const hint=e.platformVersion.value;return e.platform.status==="REPORTED"&&e.platform.value==="Windows"&&e.platformVersion.status==="REPORTED"&&/^[0-9]+(?:\.[0-9]+)*$/.test(hint)&&Number(hint.split(".")[0])>=13?"Windows 11 or later (browser-reported version hint; not independently verified)":observation(e.platform)}
function environmentRows(e){return [["Environment schema",scalar(e.version)],["Observed UTC",e.observedUtc],["Observation source",e.observationSource],["Platform display",platformDisplay(e)],...RULES.environmentFields.map(([k,l])=>[l,observation(e[k])])]}
function buildDetailsValues(b){return {BUILD_ROWS:rows([...RULES.buildFields.map(([k,l])=>[l,b[k]]),["Source revision kind",b.sourceRevision.kind],["Source revision",b.sourceRevision.value]]),
 PROVENANCE_ROWS:cells(b.additionalProvenance,RULES.provenanceColumns),KERNEL_ROWS:cells(b.retainedKernels,RULES.kernelColumns),DEPENDENCY_ROWS:cells(b.dependencies,RULES.dependencyColumns)}} 
function renderBuildDetails(b){
 validateBuild(b);
 // Reuse the exact Build Details section and stylesheet of the frozen Certificate, without manufacturing certification metadata.
 const begin=TEMPLATE.indexOf('<section>\n<h2>Data Sculptor Build Details</h2>'),end=TEMPLATE.indexOf('</section>',begin);
 if(begin<0||end<0)fail("Build Details section unavailable");
 const data=buildDetailsValues(b),section=TEMPLATE.slice(begin,end+10).replace(/\{\{([A-Z_]+)\}\}/g,(_,k)=>own(data,k)?data[k]:fail("Unknown Build Details token "+k));
 const head=TEMPLATE.slice(0,TEMPLATE.indexOf('<body>')).replace('Red5Sorcery Data Sculptor — Suitcase Certificate','Data Sculptor Build Details');
 return head+'<body>\n<header><h1>Data Sculptor Build Details</h1><p>Current edition and build provenance</p></header>\n<main>\n'+section+'\n</main>\n</body>\n</html>\n';
}
function render(m){
 validate(m);const e=m.environment,b=m.buildDetails,z=m.zip;
 const v={SUITCASE:esc(m.suitcaseName),CERT_NAME:esc(m.certificateName),CERT_UTC:esc(m.certificationUtc),UUID:esc(m.uuid),TEST:esc(m.test),RESULT:esc(m.result),CERTIFIER:esc(m.certifierId),PROJECT:esc(scalar(m.projectId)),PURPOSE:esc(m.purpose),
 ZIP_ROWS:rows(z?[["Status","Referenced"],["Filename",z.name],["Original filename",z.originalName],["Bytes",z.size],["SHA-256",z.sha]]:[["Status","Not supplied"]]),
 ENV_ROWS:rows(environmentRows(e)),...buildDetailsValues(b),METADATA:esc(jcs(m))};
 const s=TEMPLATE.replace(/\{\{([A-Z_]+)\}\}/g,(_,k)=>own(v,k)?v[k]:fail("Unknown token "+k));if(encoder.encode(s).length>MAX_HTML)fail("HTML byte bound");return s;
}
function extract(text){
 const at=text.indexOf(OPEN);if(at<0||text.indexOf(OPEN,at+OPEN.length)>=0)fail("Missing or duplicate metadata container");
 const end=text.indexOf(CLOSE,at+OPEN.length);if(end<0)fail("Unclosed metadata");const raw=unescape(text.slice(at+OPEN.length,end));return {raw,metadata:strict(raw)}
}
function structure(name,bytes){
 try{
  if(!(bytes instanceof Uint8Array)||bytes.length>MAX_HTML)return {status:"MALFORMED_METADATA"};
  let text;try{text=decoder.decode(bytes);if(text.charCodeAt(0)===0xfeff)return {status:"INVALID_ENCODING"}}catch{return {status:"INVALID_ENCODING"}}
  const {raw,metadata:m}=extract(text);
  if(!object(m)||!Number.isSafeInteger(m.format))return {status:"MALFORMED_METADATA"};
  if(m.format!==5)return {status:[2,3,4].includes(m.format)?m.edition==="DS-CLI"||m.environment?.nativeEdition==="DS-CLI"?"HISTORICAL_NATIVE_UNQUALIFIED":"HISTORICAL_WEB": "UNSUPPORTED_FORMAT"};
  try{validate(m)}catch{return {status:"MALFORMED_METADATA"}}
  const expected="__DS__CERT__"+m.certificationUtc.replace(/[-:.]/g,"")+"__"+m.uuid+".html";
  if(m.certificateName!==expected||name!==expected)return {status:"IDENTITY_MISMATCH"};
  if(jcs(m)!==raw||render(m)!==text)return {status:"CANONICAL_MISMATCH"};
  return {status:"VALID",metadata:m};
 }catch{return {status:"MALFORMED_METADATA"}}
}
async function sha256(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("")}
async function verify(name,bytes,linked,readZip){
 const r=structure(name,bytes),out={...r,sha256:await sha256(bytes),linkedDigestChecked:false,authorizesExecution:false};
 if(r.status!=="VALID")return out;
 if(linked!==null&&linked!==undefined){if(linked!==out.sha256)return {...out,status:"LINKED_DIGEST_MISMATCH",metadata:undefined};out.linkedDigestChecked=true}
 if(r.metadata.zip){const z=r.metadata.zip;let b;try{b=await readZip?.(z.name,z.size)}catch(e){return {...out,status:e?.name==="NotFoundError"?"ZIP_MISSING":"IO_ERROR",metadata:undefined}}if(b===undefined||b===null)return {...out,status:"ZIP_MISSING",metadata:undefined};if(b.length!==z.size)return {...out,status:"ZIP_SIZE_MISMATCH",metadata:undefined};if(await sha256(b)!==z.sha)return {...out,status:"ZIP_DIGEST_MISMATCH",metadata:undefined}}
 return out;
}
function projection(b){validateBuild(b);return {schemaVersion:1,build:b.build,generatedUtc:b.generatedUtc,sourceRevision:(b.sourceRevision.kind==="BUILD_INPUTS_SHA256"?"sha256:":"")+b.sourceRevision.value,architecture:b.architecture,rust:b.rust,target:b.target,...(b.retainedKernels.length===1&&b.retainedKernels[0].compilerVersion!==null?{retainedKernel:b.retainedKernels[0]}:{}),dependencies:b.dependencies}}
return Object.freeze({strict,jcs,validate,validateEnvironment,validateBuild,certifierId,projectId,render,renderBuildDetails,extract,structure,verify,sha256,projection,environmentRows,MAX_HTML,safeComponent});
});
