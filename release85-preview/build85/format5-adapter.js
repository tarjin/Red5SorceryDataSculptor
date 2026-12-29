/* Build 85 edition adapter; retained analytical runtime is unchanged. */
const DS85_BUILD=ds85Freeze(DS85.validateBuild(DS85.strict(DS85_MANIFEST)));
function ds85Freeze(x){if(x&&typeof x==="object"){Object.values(x).forEach(ds85Freeze);Object.freeze(x)}return x}
function ds85Zip(z){return z?{name:z.name,size:z.size,sha:z.sha,originalName:z.originalName??null}:null}
function ds85Metadata(name,utc,uuid,ctx){return {format:5,certificateName:name,certificationUtc:utc.slice(0,4)+"-"+utc.slice(4,6)+"-"+utc.slice(6,8)+"T"+utc.slice(9,11)+":"+utc.slice(11,13)+":"+utc.slice(13,15)+"."+utc.slice(15,18)+"Z",uuid,suitcaseName:ctx.suitcaseName,test:"CREATE_WRITE_CLOSE",result:"PASS",purpose:ctx.purpose,certifierId:ctx.certifierId,projectId:ctx.projectId??null,zip:ds85Zip(ctx.zip),environment:ctx.environment,buildDetails:DS85_BUILD}}
function ds85Decode(bytes){const s=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(bytes);if(s.charCodeAt(0)===0xfeff)throw Error("Certificate UTF-8 BOM refused");return s}
async function ds85ReadCertificateText(f){if(f.size>DS85.MAX_HTML)throw Error("CERT exceeds inspection bound");return ds85Decode(new Uint8Array(await f.arrayBuffer()))}
function ds85Dispatch(name,text){
 if(!text.includes('id="ds69CertificateMetadata"'))return null;
 const r=DS85.structure(name,new TextEncoder().encode(text));
 if(r.status==="HISTORICAL_WEB")return null;
 // Formats 2–4 retain the pre-existing canonical parser, including its original escaping.
 if(r.status==="MALFORMED_METADATA"){
  const node=new DOMParser().parseFromString(text,"text/html").getElementById("ds69CertificateMetadata");
  let m;try{m=DS85.strict(node?.textContent||"")}catch{}
  if(m&&[2,3,4].includes(m.format)&&m.edition!=="DS-CLI"&&m.environment?.nativeEdition!=="DS-CLI")return null;
 }
 if(r.status!=="VALID")throw Error("Certificate refused: "+r.status);
 const m=r.metadata;
 return {purpose:m.purpose,zip:m.zip,certifierId:m.certifierId,projectId:m.projectId,environment:m.environment,suitcaseName:m.suitcaseName,buildDetails:DS85.projection(m.buildDetails),format:5,metadata:m};
}
async function ds85ReadZip(dir,name,size){const f=await(await dir.getFileHandle(name)).getFile();return f.size===size?new Uint8Array(await f.arrayBuffer()):{length:f.size}}
async function ds85Verify(dir,name,bytes,digest){const r=await DS85.verify(name,bytes,digest,(n,s)=>ds85ReadZip(dir,n,s));if(r.status!=="VALID")throw Error("Format 5 verification refused: "+r.status);return r}
async function ds85Probe(dir){
 // Browser FSA has no atomic create-if-absent primitive. Refuse an observed CLI lock.
 try{await dir.getFileHandle(".ds-cli-build1.lock");throw Error("Native Suitcase appears locked")}catch(e){if(e.name!=="NotFoundError")throw e}
 const name="__DS85_ACCESS_PROBE__"+crypto.randomUUID()+".tmp",bytes=new TextEncoder().encode(name);
 try{await dir.getFileHandle(name);throw Error("Access probe collision")}catch(e){if(e.name!=="NotFoundError")throw e}
 const handle=await dir.getFileHandle(name,{create:true}),w=await handle.createWritable();
 try{await w.write(bytes);await w.close()}catch(e){try{await w.abort()}catch{}throw e}
 const live=await dir.getFileHandle(name);
 if(!await handle.isSameEntry(live)||await DS85.sha256(new Uint8Array(await(await live.getFile()).arrayBuffer()))!==await DS85.sha256(bytes))throw Error("Access probe readback failed; retained "+name);
 await dir.removeEntry(name);
}
async function ds85Observe(kernelHashes){
 const n=navigator,ua=n.userAgentData;let hints={};try{hints=await ua?.getHighEntropyValues(["architecture","bitness","platformVersion"])||{}}catch{}
 const unavailable=reason=>({status:"UNAVAILABLE",reason}),reported=value=>({status:"REPORTED",value}),str=(v,k)=>typeof v==="string"&&v.length?reported(v):unavailable(k+" not exposed by browser."),num=(v,k)=>typeof v==="number"&&Number.isFinite(v)&&v>0?reported(v):unavailable(k+" not exposed by browser.");
 const na=()=>({status:"NOT_APPLICABLE",reason:"Browser observation profile."});
 const engines=[["CP022",kernelHashes[0]],["CP025",kernelHashes[1]],["CP031",kernelHashes[2]],["CP032",kernelHashes[3]],["DS-FINGERPRINT","2457f6fd24f492450def76b61208e0285f67299c63f2746dbf490b2c69fbad1c"]].map(([variant,sha256])=>({variant,sha256,meaning:"embedded kernel identity, not proof of use"}));
 const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,22,1,20,0,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11]));
 const env={version:2,observedUtc:new Date().toISOString(),observationSource:"BROWSER",platform:str(ua?.platform||n.platform,"Platform"),platformVersion:str(hints.platformVersion,"Platform version"),architecture:str(hints.architecture,"Architecture"),bitness:str(hints.bitness,"Bitness"),browserBrands:Array.isArray(ua?.brands)&&ua.brands.length?reported(ua.brands.map(x=>({brand:x.brand,version:x.version}))):unavailable("Client Hints brands not exposed."),logicalProcessors:num(n.hardwareConcurrency,"Logical processors"),approximateDeviceMemoryGiB:num(n.deviceMemory,"Device memory"),wasmSimd:reported(simd),wasmThreads:reported(typeof SharedArrayBuffer==="function"&&globalThis.crossOriginIsolated===true),engineVariants:reported(engines),nativeDistribution:na(),nativeExecutionVariant:na(),nativeKernel:na(),nativeProcMemTotalKiB:na(),nativeWslObservation:na()};
 return JSON.parse(DS85.jcs(DS85.validateEnvironment(env,"DS-Web")));
}
function ds85BuildDetailsHtml(b){const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");return '<!doctype html><html lang="en"><meta charset="utf-8"><title>Data Sculptor Build Details</title><style>body{font:16px system-ui;margin:24px;color:#17243a}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style><h1>Data Sculptor Build Details</h1><pre>'+esc(JSON.stringify(b,null,2))+'</pre></html>'}
function ds85Preview(frame,text,parsed){if(parsed.format!==5){frame.replaceChildren(document.importNode(new DOMParser().parseFromString(text,"text/html").querySelector("main"),true));return}const iframe=document.createElement("iframe");iframe.setAttribute("sandbox","");iframe.title="Suitcase Certificate Format 5";iframe.style.cssText="width:100%;height:70vh;border:0";iframe.srcdoc=text;frame.replaceChildren(iframe)}
