/* Build 47: additive browser-local Personal Suitcase governance and DS-HEADERS. */
(function installDS47(){
"use strict";
const D=globalThis.DS47,cacheKey="red5sorcery.ds47.active-certificate.v1",encoder=new TextEncoder();
let active=null,runAuth=new Map(),standalone=null,pendingSelection=null;
const isBusy=()=>!!(certBusy||activeMat||activeUtf8||cp031SavingProcedure);
const validId=s=>{try{D.certifierId(s);return true}catch{return false}};
const validProject=s=>{try{D.projectId(s);return true}catch{return false}};
const storage=()=>{try{return sessionStorage}catch{return null}};
const guardedCache={setItem(k,v){storage()?.setItem(k,v);}};
function clearActive(){active=null;runAuth.clear();standalone=null;pendingSelection=null;try{storage()?.removeItem(cacheKey)}catch{}}
function setActive(target,record){clearActive();active={target,record,invalid:false};D.cacheSession(guardedCache,cacheKey,record);}
function isActive(target){return !!active&&!active.invalid&&!!target&&active.target===target&&target.certificate===active.record.certificateName&&target.handle===cp040Context?.dir&&target.certificate===cp040Context.previousName&&!target.scanError&&!cp040Dirty(cp040Context);}
async function observe(id,project=""){
 let hints={};try{hints=await navigator.userAgentData?.getHighEntropyValues(["architecture","bitness","platformVersion"])||{}}catch{}
 const engines=[["CP022",CP022_WASM_SHA256],["CP025",CP025_WASM_SHA256],["CP031",CP031_WASM_SHA256],["CP032",CP032_WASM_SHA256],["DS-FINGERPRINT","2457f6fd24f492450def76b61208e0285f67299c63f2746dbf490b2c69fbad1c"]].map(([variant,sha256])=>({variant,sha256,meaning:"embedded kernel identity, not proof of use"}));
 const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,22,1,20,0,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11]));
 const environment=D.environment(navigator,{architecture:hints.architecture,bitness:hints.bitness,simd,threads:typeof SharedArrayBuffer==="function"&&globalThis.crossOriginIsolated===true,engines},"80-production");
 const v=hints.platformVersion;
 environment.platformVersion=typeof v==="string"&&/^\d{1,6}(?:\.\d{1,6}){0,3}$/.test(v)?{status:"REPORTED",value:v}:{status:"UNAVAILABLE",reason:"Browser did not expose platformVersion"};
 return D.certificateFields(id,environment,project);
}
function markup(fields){
 const f=D.certificateFields(fields.certifierId,fields.environment,fields.projectId);
 return '<dt>CERTIFIER ID (SELF-DECLARED):</dt><dd id="ds47CertifierValue">'+escHtml(f.certifierId)+'</dd>'+(f.projectId===undefined?'':'<dt>PROJECT ID (SELF-DECLARED; OPTIONAL):</dt><dd id="ds50ProjectValue">'+escHtml(f.projectId)+'</dd>')+'<dt>EXECUTION ENVIRONMENT (BROWSER-REPORTED):</dt><dd id="ds47Environment" style="white-space:pre-wrap;overflow-wrap:anywhere">'+escHtml(D.snapshotJson(f.environment))+'</dd><dt>IDENTITY ASSURANCE:</dt><dd id="ds47Assurance">Self-declared identifier and browser-reported observations; not authentication or a digital signature.</dd>';
}
const oldCer=cp040CerHtml,oldParse=cp040ParseCertificate;
// The legacy renderer is retained byte-for-byte for verification of existing
// Certificates. New Certificates use a versioned canonical, self-contained HTML
// rendering of the same governed evidence, with a hidden JSON metadata record.
function legacyCer(name,utc,uuid,ctx){const base=oldCer(name,utc,uuid,ctx);return ctx?.certifierId?base.replace("</dl>",markup(ctx)+"</dl>"):base;}
function formattedCer(name,utc,uuid,ctx,format=3){
 const f=D.certificateFields(ctx.certifierId,ctx.environment,ctx.projectId),env=f.environment,zip=ctx.zip;
 const suitcaseName=ctx.suitcaseName;
 if(typeof suitcaseName!=="string"||!suitcaseName.length||suitcaseName.length>512||suitcaseName.includes("\u0000"))throw Error("Invalid recorded Suitcase name");
 const metadata={format,certificateName:name,utc,uuid,suitcaseName,result:"PASS",test:"CREATE_WRITE_CLOSE",purpose:ctx.purpose,zip,...f};
 const h=value=>String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),field=(label,value,id="")=>'<dt>'+h(label)+'</dt><dd'+(id?' id="'+id+'"':'')+'>'+h(String(value))+'</dd>';
 const reported=(item,format=v=>String(v))=>item?.status==="REPORTED"?format(item.value):"Unavailable"+(item?.reason?" · "+String(item.reason):"");
 const bool=item=>reported(item,v=>v===true?"Supported":v===false?"Not supported":"Unavailable");
 const brands=reported(env.browserBrands,v=>Array.isArray(v)?v.map(b=>String(b.brand)+" "+String(b.version)).join(" · "):"Unavailable");
 const engines=env.engineVariants?.status==="REPORTED"&&Array.isArray(env.engineVariants.value)?env.engineVariants.value:[];
 const engineRows=engines.map(e=>'<tr><th scope="row">'+h(String(e.variant))+'</th><td class="fingerprint">'+h(String(e.sha256))+'</td></tr>').join("");
 const os=reported(env.platform);
 const major=env.platformVersion?.status==="REPORTED"?Number(String(env.platformVersion.value).split(".")[0]):-1;
 const platform=format===2?os:os==="Windows"?(major>=13?"Windows 11 or later":major>=1&&major<=10?"Windows 10":major===0?"Windows (before Windows 10)":"Windows (version unavailable)"):os;
 const primaryBrands=reported(env.browserBrands,v=>{
  if(!Array.isArray(v))return "Unavailable";
  const known=v.filter(b=>/^(Microsoft Edge|Google Chrome|Opera|Brave|Vivaldi|Chromium|Firefox|Safari)$/i.test(b.brand));
  const real=known.filter(b=>b.brand!=="Chromium");
  return (real.length?real:known).map(b=>String(b.brand)+" "+String(b.version)).join(" · ")||"Unavailable";
 });
 const arch=reported(env.architecture),bits=reported(env.bitness);
 const architecture=format===2?arch:arch==="x86"&&bits==="64"?"x86-64":arch==="arm"&&bits==="64"?"ARM64":arch;
 const rows=[["Data Sculptor build",env.build],["Observed UTC",env.observedUtc],["Operating system / platform",platform],[format===2?"Browser brands":"Browser",format===2?brands:primaryBrands],["Architecture",architecture],["Bitness",reported(env.bitness,v=>String(v)+"-bit")],["Logical processors",reported(env.logicalProcessors)],["Reported device memory",reported(env.approximateDeviceMemoryGiB,v=>String(v)+" GiB (approx.)")],["WebAssembly SIMD",bool(env.wasmSimd)],["WebAssembly threads",bool(env.wasmThreads)]];
 const table=rows.map(([a,b])=>'<tr><th scope="row">'+h(a)+'</th><td>'+h(String(b))+'</td></tr>').join("");
 const zipHtml=zip?'<dl>'+field("Governed ZIP",zip.name,"dsPurp")+field("Size (bytes)",zip.size,"dsPurpBytes")+field("SHA-256",zip.sha,"dsPurpSha")+(Object.hasOwn(zip,"originalName")?field("Original filename",zip.originalName,"dsPurpOriginal"):"")+'</dl>':'<p class="muted">No supporting ZIP attached.</p>';
 return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>Personal Suitcase Certificate · Red5Sorcery Data Sculptor</title><style>'+
 ':root{color-scheme:dark;--bg:#0b0910;--panel:#17131f;--line:#514060;--text:#eee8f4;--muted:#bdafcd;--purple:#c4a0ff;--green:#a7f3df}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 "Segoe UI",system-ui,sans-serif;padding:28px}main{max-width:980px;margin:auto;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:32px}header{border-bottom:1px solid var(--line);padding-bottom:18px}.brand{color:var(--purple);font-size:12px;font-weight:800;letter-spacing:.12em;margin:0 0 8px}h1{font-size:clamp(26px,4vw,38px);line-height:1.18;margin:0 0 12px}.badge{display:inline-block;color:var(--green);border:1px solid #49ad9e;background:#153732;border-radius:8px;padding:5px 12px;font-weight:700}section{border-bottom:1px solid var(--line);padding:20px 0}h2{font-size:19px;color:var(--purple);margin:0 0 12px}dl{display:grid;grid-template-columns:minmax(135px,28%) minmax(0,1fr);gap:8px 18px;margin:0}dt,th{color:var(--muted);font-weight:650;text-align:left}dd{margin:0;overflow-wrap:anywhere}p{margin:0 0 8px}.purpose{white-space:pre-wrap;overflow-wrap:anywhere}.muted{color:var(--muted)}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid #352942;overflow-wrap:anywhere}th{width:32%}.fingerprint{font-family:Consolas,ui-monospace,monospace;font-size:13px;overflow-wrap:anywhere}footer{padding-top:18px;color:var(--muted)}[hidden]{display:none!important}@media(max-width:560px){body{padding:10px}main{padding:18px}dl{grid-template-columns:1fr;gap:2px}dd{margin-bottom:9px}th,td{padding:6px 4px}}@media print{:root{color-scheme:light;--bg:white;--panel:white;--text:#21192c;--muted:#483956;--purple:#593d86;--line:#ccc;--green:#205b49}body{padding:0}main{border:0;padding:0}.badge{background:white}section{break-inside:avoid}tr{break-inside:avoid}}'+
 '</style></head><body><main><header><p class="brand">RED5SORCERY / DATA SCULPTOR</p><h1>Personal Suitcase Certificate</h1><span class="badge">✓ Certified</span></header>'+
 '<section aria-label="Suitcase and certification"><h2>Suitcase &amp; Certification</h2><dl>'+field("Suitcase",suitcaseName,"ds69SuitcaseName")+field("Certifier ID (self-declared)",f.certifierId,"ds47CertifierValue")+field("Project ID",f.projectId||"Not specified")+field("Certification UTC",format===2?utc:cp026Identity(name).iso)+field("Certificate UUID",uuid)+field("Certificate filename",name)+field("Validation test","CREATE_WRITE_CLOSE")+field("Result","PASS")+'</dl></section>'+
 '<section aria-label="Purpose"><h2>Suitcase Purpose</h2><p class="purpose" id="dsPurpose">'+h(ctx.purpose)+'</p></section><section aria-label="Supporting documentation"><h2>Supporting Documentation</h2>'+zipHtml+'</section>'+
 '<section aria-label="Execution environment"><h2>Execution Environment</h2><p class="muted">Browser-reported observations</p><table><tbody>'+table+'</tbody></table></section>'+
 (format===2?'<section aria-label="Engine fingerprints"><h2>Engine Fingerprints</h2><p class="muted">SHA-256 identifiers of embedded analytical kernels; not proof of their use.</p>'+(engineRows?'<table><thead><tr><th scope="col">Kernel</th><th scope="col">SHA-256</th></tr></thead><tbody>'+engineRows+'</tbody></table>':'<p class="muted">'+h(reported(env.engineVariants))+'</p>')+'</section>':'')+
 '<footer id="ds47Assurance"><strong>Identity assurance:</strong> Self-declared identifier and browser-reported observations; not authentication or a digital signature.</footer>'+
 '<pre id="ds69CertificateMetadata" hidden>'+h(JSON.stringify(metadata))+'</pre></main></body></html>';
}
cp040CerHtml=function(name,utc,uuid,ctx){return ctx?.certifierId&&ctx.suitcaseName!==undefined?formattedCer(name,utc,uuid,ctx):legacyCer(name,utc,uuid,ctx);};
cp040ParseCertificate=function(name,text){
 if(text.includes('id="ds69CertificateMetadata"')){
  const id=cp026Identity(name);if(!id||id.cls!=="CER"||id.ext!=="html")throw Error("Noncanonical CERT identity");
  const doc=new DOMParser().parseFromString(text,"text/html"),node=doc.getElementById("ds69CertificateMetadata");
  if(!node)throw Error("Missing formatted certificate metadata");
  const m=JSON.parse(node.textContent);if(m.format!==2&&m.format!==3)throw Error("Unknown certificate format");
  // Re-use the original purpose and ZIP rules rather than weakening them.
  const legacy=oldParse(name,oldCer(name,id.utc,id.uuid,{purpose:m.purpose,zip:m.zip}));
  const fields=D.certificateFields(m.certifierId,m.environment,m.projectId),ctx={...legacy,...fields,suitcaseName:m.suitcaseName};
  if(legacy.legacy||text!==formattedCer(name,id.utc,id.uuid,ctx,m.format))throw Error("Formatted certificate differs from canonical generated HTML");
  return ctx;
 }
 if(!text.includes('id="ds47CertifierValue"'))return oldParse(name,text);
 const doc=new DOMParser().parseFromString(text,"text/html");
 const get=id=>{const x=doc.getElementById(id);if(!x)throw Error("Missing Build 47 certificate field");return x.textContent};
 const fields=D.certificateFields(get("ds47CertifierValue"),JSON.parse(get("ds47Environment")),doc.getElementById("ds50ProjectValue")?get("ds50ProjectValue"):undefined);
 const fragment=markup(fields);
 if(text.split(fragment).length!==2)throw Error("Noncanonical Build 47 certificate");
 const legacy=oldParse(name,text.replace(fragment,"")),id=cp026Identity(name),ctx={...legacy,...fields};
 if(legacy.legacy||text!==legacyCer(name,id.utc,id.uuid,ctx))throw Error("Build 47 certificate readback differs");
 return ctx;
};
const oldDirty=cp040Dirty;
cp040Dirty=c=>oldDirty(c)||!!(c&&(c.ds47Certifier||c.ds50Project));
const oldPaint=cp040Paint;
cp040Paint=function(){oldPaint();const c=cp040Context,el=$("ds47Certifier");if(!c||!el)return;
 if(el.value!==(c.ds47Certifier||""))el.value=c.ds47Certifier||"";
 const project=$("ds50Project");if(project.value!==(c.ds50Project||""))project.value=c.ds50Project||"";
 el.disabled=project.disabled=isBusy();$("cp040Certify").disabled ||= !validId(el.value)||!validProject(project.value);
 project.setCustomValidity(validProject(project.value)?"":"Project ID must contain up to 150 valid characters");
 const idValid=validId(el.value);el.setCustomValidity(idValid?"":"Certifier ID must contain 8–150 valid characters");
 el.setAttribute("aria-required","true");el.setAttribute("aria-invalid",String(!idValid));
 $("ds47Current").textContent="8–150 characters. Use a name, user ID or other identifier meaningful to you or your organization."+(active?.target===suitcase&&active?.record?" Current certification: "+active.record.certifierId:"");
 $("ds50ProjectHelp").textContent="Optional · up to 150 characters."+(active?.target===suitcase&&active?.record?" Current project: "+(active.record.projectId||"Unspecified"):"");
};
if($("ds47Certifier"))$("ds47Certifier").oninput=e=>{if(!cp040Context)return;cp040Context.ds47Certifier=e.target.value;cp040Paint();updateSuitcaseChrome()};
if($("ds50Project"))$("ds50Project").oninput=e=>{if(!cp040Context)return;cp040Context.ds50Project=e.target.value;cp040Paint();updateSuitcaseChrome()};
const undo=$("cp040Undo")?.onclick;if(undo)$("cp040Undo").onclick=(...args)=>{if(cp040Context){cp040Context.ds47Certifier="";cp040Context.ds50Project="";}return undo(...args)};
async function verify(dir){
 if(!isActive(suitcase)||active.target.handle!==dir)throw Error("Certify this Personal Suitcase before performing governed work");
 const read=async name=>{const f=await(await dir.getFileHandle(name)).getFile();if(f.size>100000)throw Error("Certificate exceeds inspection bound");return new Uint8Array(await f.arrayBuffer())};
 const captured=active;
 try{return await D.verifiedSession(captured.record,guardedCache,cacheKey,read,cp040ParseCertificate)}catch(e){if(active===captured)captured.invalid=true;throw e}
}
const oldSave=cp030SaveOrReuse;
cp030SaveOrReuse=async function(args){
 const record=await verify(args.dir),started=performance.now();args.guard?.();
 const result=await oldSave(args);
 if(result?.name){runAuth.set(result.name,{record,dir:args.dir,started});if(runAuth.size>100)runAuth.delete(runAuth.keys().next().value);}
 return result;
};
const oldEligible=cp030Eligible;
cp030Eligible=async function(dir,name,raw,guard){
 const record=await verify(dir),started=performance.now(),result=await oldEligible(dir,name,raw,guard);
 runAuth.set(name,{record,dir,started});if(runAuth.size>100)runAuth.delete(runAuth.keys().next().value);return result;
};
const oldReceipt=cp030Receipt,oldPublish=cp030Publish;
cp030Receipt=function(f,name,utc){
 if(!f.ds47Evidence)throw Error("Operation certificate evidence missing");
 const original=oldReceipt(f,name,utc),extension=encoder.encode(D.receiptEvidence(f.ds47Evidence.record,f.ds47Evidence.measurements)),joined=new Uint8Array(original.length+extension.length);
 joined.set(original);joined.set(extension,original.length);return joined;
};
cp030Publish=async function(dir,f,uuid,now){
 const captured=runAuth.get(f.wko),record=await verify(dir);
 if(!captured||captured.dir!==dir||captured.record.certificateSha256!==record.certificateSha256)throw Error("Operation authorization missing or changed; receipt not linked");
 const measurements={scope:"browser-observed operation facts; not whole-machine resource measurements",authorizationToReceiptMs:Math.max(0,Math.round(performance.now()-captured.started))};
 for(const k of ["started","finished","rows","certified","stage1ms","stage2ms","requested","resolved","result"]){const v=f[k];if(typeof v==="string"||typeof v==="number"&&Number.isFinite(v))measurements[k]=v;}
 if(f.ds47Materialization)Object.assign(measurements,f.ds47Materialization);
 if(f.stats&&typeof f.stats==="object")for(const [k,v] of Object.entries(f.stats)){if(typeof v==="number"&&Number.isFinite(v))measurements["stats."+k]=v;}
 if(typeof performance.memory?.usedJSHeapSize==="number")measurements.jsHeapBytesAtReceipt=performance.memory.usedJSHeapSize;
 f.ds47Evidence={record,measurements};const result=await oldPublish(dir,f,uuid,now);runAuth.delete(f.wko);return result;
};
const oldLogical=cp037LogicalClass;
cp037LogicalClass=c=>c==="DICT"||c==="HINV"?c:oldLogical(c);
const oldPhysical=cp037PhysicalClass;
cp037PhysicalClass=c=>c==="DICT"||c==="HINV"?c:oldPhysical(c);
const metaLimit=64*1024*1024;
const sameSource=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
async function currentSource(target,p){
 if(target!==suitcase)throw Error("Personal Suitcase changed");
 const file=await(await target.handle.getFileHandle(p.name)).getFile();
 if(file.size!==p.size||file.lastModified!==p.modified)throw Error("Source changed; inspect again");
 const n=Math.min(file.size,1048576),bytes=new Uint8Array(await file.slice(0,n).arrayBuffer());
 const headers=parsePreviewHeader(bytes,n===file.size);
 if(JSON.stringify(headers)!==JSON.stringify(p.headers))throw Error("Source header changed; inspect again");
 return {name:p.name,size:file.size,lastModified:file.lastModified,headerSha256:await D.sha256(encoder.encode(JSON.stringify(headers))),width:headers.length};
}
function artifactName(cls,ext){return "__DS__"+cls+"__"+new Date().toISOString().replace(/[-:.]/g,"")+"__"+newUuidV4()+"."+ext}
async function stage(dir,filename,bytes){
 if(bytes.length>metaLimit)throw Error("Metadata artifact exceeds 64 MiB");
 const scratch=filename.replace(/^__DS__[A-Z]{4}__/,"__DS__SCRT__");
 for(const n of [scratch,filename]){try{await dir.getFileHandle(n);throw Error("Artifact collision: "+n)}catch(e){if(e.name!=="NotFoundError")throw e}}
 const h=await dir.getFileHandle(scratch,{create:true});if(typeof h.move!=="function")throw Error("Strict rename unsupported; inspect "+scratch);
 let w;
 try{w=await h.createWritable({keepExistingData:false});await w.write(bytes);await w.close();w=null;
 const read=new Uint8Array(await(await h.getFile()).arrayBuffer());if(!cp025Equal(read,bytes))throw Error("Metadata readback mismatch");
 try{await dir.getFileHandle(filename);throw Error("Artifact collision: "+filename)}catch(e){if(e.name!=="NotFoundError")throw e}
 await h.move(filename);return filename;
 }catch(e){if(w)try{await w.abort()}catch{}throw Error(e.message+"; inspect "+scratch)}
}
async function operation(target,p,kind,cls,ext,producer){
 if(isBusy())throw Error("Workspace busy");
 const start=new Date().toISOString(),clock=performance.now();certBusy=true;render();
 try {
 const record=await verify(target.handle),source=await currentSource(target,p),filename=artifactName(cls,ext),bytes=await producer(source,filename,record);
 const sha=await D.sha256(bytes);await stage(target.handle,filename,bytes);
 const rc=artifactName("RCPT","txt"),utc=cp026Identity(rc).iso;
 const body="RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "+cp030Q(rc)+"\nRECEIPT_UTC: "+utc+"\nOPERATION: "+kind+"\nRUN_STARTED_UTC: "+start+"\nRUN_FINISHED_UTC: "+new Date().toISOString()+"\nRESULT: SUCCESS\nSOURCE_SNAPSHOT: "+JSON.stringify(source)+"\nOUTPUT_FILENAME: "+JSON.stringify(filename)+"\nOUTPUT_SHA256: "+sha+"\n"+D.receiptEvidence(record,{elapsedMs:Math.round(performance.now()-clock),outputBytes:bytes.length,sourceHeaderCount:p.headers.length});
 await verify(target.handle);await stage(target.handle,rc,encoder.encode(body));await scanSuitcase(target);appendLog("[DS-HEADERS] "+kind+" · "+filename+" · Receipt "+rc);
 return {filename,bytes,sha,receipt:rc};
 }finally{certBusy=false;render()}
}
async function loadMetadata(target,p){
 const source=await currentSource(target,p),matches=[];
 for(const entry of target.files.filter(x=>x.type==="DICT")){
  const file=await(await target.handle.getFileHandle(entry.name)).getFile();if(file.size>metaLimit)continue;
  try{const raw=new Uint8Array(await file.arrayBuffer()),v=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
   if(v.version!==1||v.filename!==entry.name||!sameSource(v.source,source)||!Array.isArray(v.rows))continue;
   const sha=await D.sha256(raw),receipts=target.files.filter(x=>x.rcpText?.includes("OUTPUT_FILENAME: "+JSON.stringify(entry.name)+"\n")&&x.rcpText.includes("OUTPUT_SHA256: "+sha+"\n")&&x.rcpText.includes("OPERATION: DICTIONARY IMPORT\n"));
   if(receipts.length!==1)continue;
   const m=new Map();for(const row of v.rows){if(!Number.isInteger(row.ordinal)||row.ordinal<1||row.ordinal>source.width||m.has(row.ordinal)||typeof row.definition!=="string"||typeof row.usageNotes!=="string")throw Error("Invalid dictionary record");m.set(row.ordinal,{definition:row.definition,usageNotes:row.usageNotes})}
   matches.push({name:entry.name,sha,prior:v.prior,map:m});
  }catch(e){appendLog("[DS-HEADERS] Ignored unreadable dictionary "+entry.name+": "+e.message)}
 }
 if(!matches.length)return {map:new Map(),ref:null};
 const heads=matches.filter(x=>!matches.some(y=>y.prior?.filename===x.name&&y.prior?.sha256===x.sha));
 if(heads.length!==1)throw Error("Dictionary history is ambiguous; resolve versions outside this candidate");
 return {map:heads[0].map,ref:{filename:heads[0].name,sha256:heads[0].sha}};
}
function download(filename,bytes){const url=URL.createObjectURL(new Blob([bytes],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function displayValue(s,max=160){return s.length>max?s.slice(0,max)+"…":s;}
async function preparePicker(target,p){
 try{const retained=await loadMetadata(target,p);Object.assign(model(p),{meta:retained.map,ref:retained.ref});}catch(e){appendLog("[DS-HEADERS] Dictionary not loaded: "+e.message);}
 if(pendingSelection?.target===target&&pendingSelection.name===p.name&&pendingSelection.size===p.size&&pendingSelection.modified===p.modified&&JSON.stringify(pendingSelection.headers)===JSON.stringify(p.headers)){p.chosen=D.validateSelection(pendingSelection.chosen,p.headers.length);pendingSelection=null;}
}
function materializationMetrics(x){const m={};for(const k of ["rows","elapsed","reads","pushes","wasmBytes","colBytes","ridBytes"]){const v=x[k];if(typeof v==="number"&&Number.isFinite(v))m["materialize."+k]=v;else if(typeof v==="bigint")m["materialize."+k]=v.toString()}return m}
function model(p){return p.ds47||(p.ds47={query:"",mode:"partial",scope:"all",selectedOnly:false,page:0,meta:new Map(),ref:null});}
function filtered(p){const m=model(p);return D.filterRows(D.headerInventory(p.headers,m.meta),{query:m.query,mode:m.mode,scope:m.scope,caseSensitive:m.caseSensitive,selectedOnly:m.selectedOnly,selected:p.chosen});}
function panel(r,s,p,i,lock,aliasDefault,stand=false){
 const m=model(p),rows=filtered(p),pageSize=50,pages=Math.max(1,Math.ceil(rows.length/pageSize));m.page=Math.min(m.page,pages-1);
 const visible=rows.slice(m.page*pageSize,(m.page+1)*pageSize),disabled=v=>v?" disabled":"",busy=lock()||s.busy;
 return `<details data-cp042-panel="${i}" ${stand||s.opened.has(p.name)?"open":""} style="border:1px solid var(--line);border-radius:8px;margin:8px 0"><summary style="padding:9px"><strong>${esc(p.name)}</strong> · ${p.chosen.length}/32 selected · ${p.headers.length.toLocaleString()} source columns</summary><div class="sectionbody"><p class="small muted">Inspect every source column. Select up to 32 for each Materialize Work Order. Dictionary import and export include all source columns.</p>
 ${stand?"":`<label class="field">Store alias<input data-cp042-store="${i}" value="${esc(p.alias)}"${disabled(busy)}></label>`}
 <div class="actions" style="flex-wrap:wrap"><input data-ds47-query="${i}" aria-label="Search headers and dictionary" maxlength="256" value="${esc(m.query)}" placeholder="Search headers and dictionary"><select data-ds47-mode="${i}" aria-label="Match"><option value="partial" ${m.mode==="partial"?"selected":""}>Contains</option><option value="exact" ${m.mode==="exact"?"selected":""}>Exact</option></select><select data-ds47-scope="${i}" aria-label="Search scope">${["all","header","definition","usageNotes"].map(k=>`<option value="${k}" ${m.scope===k?"selected":""}>${{all:"All fields",header:"Header",definition:"Definition",usageNotes:"Usage Notes"}[k]}</option>`).join("")}</select><label><input type="checkbox" data-ds47-case="${i}" ${m.caseSensitive?"checked":""}> Case sensitive</label><label><input type="checkbox" data-ds47-selected="${i}" ${m.selectedOnly?"checked":""}> Selected only</label><button data-ds47-search="${i}"${disabled(busy)}>Search</button></div>
 <div class="actions" style="flex-wrap:wrap"><button data-ds47-add="${i}"${disabled(busy||!rows.length||new Set([...p.chosen,...rows.map(x=>x.ordinal)]).size>32)}>Select matching</button><button data-ds47-range="${i}"${disabled(busy)}>Select range</button>${stand?`<button data-ds47-handoff="${i}"${disabled(busy||!p.chosen.length)}>Use in next Materialize Work Order</button>`:""}<button data-cp042-clear="${i}"${disabled(busy)}>Clear all</button><button data-ds47-prev="${i}"${disabled(!m.page||busy)}>Previous</button><span>${rows.length.toLocaleString()} matches · page ${m.page+1}/${pages}</span><button data-ds47-next="${i}"${disabled(m.page+1>=pages||busy)}>Next</button></div>
 <div class="actions" style="flex-wrap:wrap"><button data-ds47-load="${i}"${disabled(busy)}>Load retained dictionary</button><button data-ds47-template="${i}"${disabled(busy)}>Export blank dictionary</button><button data-ds47-export="${i}"${disabled(busy)}>Export dictionary</button><button data-ds47-import="${i}"${disabled(busy)}>Import dictionary</button><button data-ds47-inventory="${i}"${disabled(busy)}>Export header inventory</button></div>
 <div class="small muted">${m.ref?"Dictionary version: "+esc(m.ref.filename):"No retained dictionary loaded"}</div>
 <div style="overflow:auto"><table style="width:100%;text-align:left"><thead><tr><th>Keep</th><th>Position</th><th>Exact header</th><th>Definition</th><th>Usage Notes</th>${stand?"":"<th>Alias</th>"}</tr></thead><tbody>${visible.map(row=>`<tr><td><input type="checkbox" aria-label="Select column ${row.ordinal}" data-cp042-col="${i}:${row.ordinal-1}" ${p.chosen.includes(row.ordinal)?"checked":""}${disabled(busy||(!p.chosen.includes(row.ordinal)&&p.chosen.length>=32))}></td><td>${row.ordinal} · ${row.excel}</td><td style="white-space:pre-wrap;overflow-wrap:anywhere" title="${esc(row.header)}">${esc(displayValue(row.header)||"(blank)")} ${row.duplicate?" · duplicate":""}${row.whitespace?" · whitespace":""}</td><td title="${esc(displayValue(row.definition,1000))}">${esc(displayValue(row.definition))}</td><td title="${esc(displayValue(row.usageNotes,1000))}">${esc(displayValue(row.usageNotes))}</td>${stand?"":`<td><input data-cp042-alias="${i}:${row.ordinal-1}" aria-label="Alias for column ${row.ordinal}" value="${esc(p.edits[row.ordinal-1]??aliasDefault(p,row.ordinal-1))}"${disabled(busy||!p.chosen.includes(row.ordinal))}></td>`}</tr>`).join("")}</tbody></table></div></div></details>`;
}
function pickFile(){return new Promise(resolve=>{const input=document.createElement("input");input.type="file";input.accept=".csv,text/csv";input.onchange=()=>resolve(input.files[0]||null);input.oncancel=()=>resolve(null);input.click()})}
async function importDictionary(target,p){
 const file=await pickFile();if(!file)return;if(file.size>metaLimit)throw Error("Dictionary exceeds 64 MiB import bound");
 const retained=await loadMetadata(target,p),entries=D.parseDictionary(new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer()),{cellByteLimit:16*1024*1024});
 const manual=new Map(),excluded=new Set();let preview=D.previewImport(p.headers,entries,retained.map,manual,excluded);
 // Explicit ordinal or explicit exclusion; cancelling the dialog aborts the entire import.
 for(const row of preview.filter(x=>x.status==="ambiguous"||x.status==="unmatched")){
  const answer=prompt("Dictionary row "+row.entry+" · "+displayValue(row.header)+"\n"+(row.candidates.length?"Matching source ordinals: "+row.candidates.join(", ")+"\nEnter an ordinal, or SKIP.":"No exact matching header. Enter SKIP to exclude.")+"\nCancel aborts import.","");
  if(answer===null)return;if(answer==="SKIP")excluded.add(row.entry);else if(row.candidates.includes(Number(answer)))manual.set(row.entry,Number(answer));else throw Error("Invalid mapping; no dictionary saved");
 }
 preview=D.previewImport(p.headers,entries,retained.map,manual,excluded);const next=D.commitPreview(preview,retained.map);
 const count=k=>preview.filter(x=>x.status===k).length;
 if(!confirm("Dictionary import preview\nChanged: "+count("changed")+"\nUnchanged: "+count("unchanged")+"\nExplicitly excluded: "+count("excluded")+"\nBlank imported cells retain existing definitions/notes. Save an immutable version?"))return;
 const result=await operation(target,p,"DICTIONARY IMPORT","DICT","json",async(source,filename,record)=>{
   const current=await loadMetadata(target,p);if(JSON.stringify(current.ref)!==JSON.stringify(retained.ref))throw Error("Dictionary changed; preview again");
   return encoder.encode(JSON.stringify({version:1,filename,source,prior:retained.ref,certificateId:record.certificateId,importedFrom:file.name,rows:[...next].map(([ordinal,v])=>({ordinal,...v})),changed:count("changed"),excluded:count("excluded")})+"\n");
 });
 const m=model(p);m.meta=next;m.ref={filename:result.filename,sha256:result.sha};render();
}
function bind(s,lock,stand=false){
 const target=s.target,run=fn=>async()=>{try{await fn()}catch(e){appendLog("[DS-HEADERS] REFUSED · "+e.message);alert(e.message)}};
 const by=(name,fn)=>document.querySelectorAll("[data-ds47-"+name+"]").forEach(el=>{const i=Number(el.getAttribute("data-ds47-"+name)),p=s.items[i];if(p)el.onclick=run(()=>fn(p,i,el));});
 by("search",(p,i)=>{const m=model(p),get=k=>document.querySelector('[data-ds47-'+k+'="'+i+'"]');m.query=get("query").value;m.mode=get("mode").value;m.scope=get("scope").value;m.caseSensitive=get("case").checked;m.selectedOnly=get("selected").checked;m.page=0;s.opened.add(p.name);render()});
 for(const [name,delta] of [["prev",-1],["next",1]])by(name,p=>{model(p).page+=delta;s.opened.add(p.name);render()});
 by("add",p=>{p.chosen=D.addSelection(p.chosen,filtered(p).map(x=>x.ordinal),p.headers.length);s.opened.add(p.name);render()});
 by("range",p=>{const value=prompt("Enter an inclusive source ordinal range (e.g. 16000-16015). Maximum 32 selected columns.");if(value===null)return;const match=/^(\d+)-(\d+)$/.exec(value.trim());if(!match)throw Error("Enter start-end source ordinal range");const a=Number(match[1]),b=Number(match[2]);if(a<1||b<a||b>p.headers.length||b-a+1>32)throw Error("Range must contain 1–32 valid source columns");p.chosen=D.addSelection(p.chosen,Array.from({length:b-a+1},(_,i)=>a+i),p.headers.length);s.opened.add(p.name);render()});
 by("handoff",p=>{pendingSelection={target,name:p.name,size:p.size,modified:p.modified,headers:[...p.headers],chosen:D.validateSelection(p.chosen,p.headers.length)};alert("Selection staged. Open Select Source & Materialize, choose this source and inspect headers to apply these exact ordinals.");});
 by("load",async p=>{const retained=await loadMetadata(target,p);Object.assign(model(p),{meta:retained.map,ref:retained.ref});render()});
 by("import",p=>importDictionary(target,p));
 for(const [name,blank] of [["template",true],["export",false]])by(name,async p=>{
  const retained=blank?{map:new Map()}:await loadMetadata(target,p);
  const result=await operation(target,p,blank?"DICTIONARY TEMPLATE EXPORT":"DICTIONARY EXPORT","HINV","csv",async()=>encoder.encode([...D.dictionaryRecords(p.headers,retained.map,blank)].join("")));
  download(result.filename,result.bytes);
 });
 by("inventory",async p=>{const result=await operation(target,p,"HEADER INVENTORY EXPORT","HINV","csv",async()=>encoder.encode("Ordinal,Excel Position,Header,Duplicate,Blank,Whitespace\r\n"+D.headerInventory(p.headers).map(r=>[r.ordinal,r.excel,'"'+r.header.replace(/"/g,'""')+'"',r.duplicate,r.blank,r.whitespace].join(",")+"\r\n").join("")));download(result.filename,result.bytes)});
 document.querySelectorAll("[data-cp042-col]").forEach(el=>el.onchange=()=>{const [i,j]=el.dataset.cp042Col.split(":").map(Number),p=s.items[i];if(!p||lock())return;try{p.chosen=el.checked?D.addSelection(p.chosen,[j+1],p.headers.length):p.chosen.filter(n=>n!==j+1);s.opened.add(p.name)}catch(e){alert(e.message)}render()});
 document.querySelectorAll("[data-cp042-clear]").forEach(el=>el.onclick=()=>{const p=s.items[Number(el.dataset.cp042Clear)];if(!p||lock())return;p.chosen=[];s.opened.add(p.name);render()});
}
const oldRenderContent=renderContent;
renderContent=function(){
 if(view!=="DS-HEADERS")return oldRenderContent();
 document.querySelector(".workhead").hidden=false;$("crumb").textContent="Personal Suitcase / DS-HEADERS";$("heading").textContent="DS-HEADERS";$("viewstatus").textContent="Header inspection";
 const target=suitcase,files=target&&!target.scanError?target.files.filter(f=>eligibleSource(f.name)):[];
 if(!standalone||standalone.target!==target)standalone={target,items:[],opened:new Set(),busy:false};
 const s=standalone,p=s.items[0];
 $("content").innerHTML='<div class="section"><div class="sectionhead"><h3>Inspect source CSV headers</h3></div><div class="sectionbody"><p class="small muted">Read the source header without materializing its rows. Dictionary and inventory exports retain the full source schema.</p><label class="field">Source CSV<select id="ds47Source"><option value="">Choose a source…</option>'+files.map(f=>'<option value="'+esc(f.name)+'" '+(p?.name===f.name?"selected":"")+'>'+esc(f.name)+'</option>').join("")+'</select></label><button id="ds47Inspect" '+(!files.length||isBusy()?"disabled":"")+'>Inspect headers</button>'+(!target?'<p>Certify a Personal Suitcase first.</p>':"")+(p?.headers?panel(null,s,p,0,isBusy,()=>"",true):"")+'</div></div>';
 $("ds47Inspect").onclick=async()=>{try{
  const f=files.find(x=>x.name===$("ds47Source").value);if(!f)return;await verify(target.handle);const file=await(await target.handle.getFileHandle(f.name)).getFile(),n=Math.min(file.size,1048576);if(file.size!==f.size||file.lastModified!==f.modified)throw Error("Source changed; refresh Directory");
  const headers=parsePreviewHeader(new Uint8Array(await file.slice(0,n).arrayBuffer()),n===file.size);
  const p={name:f.name,size:f.size,modified:f.modified,headers,chosen:[],edits:{},alias:f.name};s.items=[p];s.opened.add(p.name);const retained=await loadMetadata(target,p);Object.assign(model(p),{meta:retained.map,ref:retained.ref});render();
 }catch(e){alert(e.message)}};
 if(p)bind(s,isBusy,true);
};
const nav=document.querySelector('[data-view="Suitcases"]');
if(nav){nav.innerHTML='<span class="sym">▣</span> Personal Suitcases';const button=document.createElement("button");button.className="nav";button.dataset.view="DS-HEADERS";button.textContent="DS-HEADERS";button.onclick=()=>navigate("DS-HEADERS");nav.insertAdjacentElement("afterend",button)}
globalThis.DS47UI={observe,validId,validProject,setActive,clearActive,isActive,panel,bind,verify,preparePicker,materializationMetrics};
})();
