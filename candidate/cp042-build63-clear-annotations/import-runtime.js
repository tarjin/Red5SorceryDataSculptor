/* Build 57: bounded, opt-in TSV ingestion. Existing analytical engine unchanged. */
(function installDS57Import(){
"use strict";
const encoder=new TextEncoder(),LIMIT={chunk:256*1024,field:1024*1024,record:4*1024*1024,columns:32768,batch:1024*1024};
const abort=signal=>{if(signal?.aborted)throw new DOMException("Conversion cancelled","AbortError")};
const fail=message=>{throw Error(message)};
const csvField=s=>/[",\r\n]/.test(s)||s===""?'"'+s.replaceAll('"','""')+'"':s;
const csvRow=row=>row.map(csvField).join(",")+"\n";
function tsvParser({dialect="quoted",header="first",onRow,previewLimit=0}={}){
 if(!["quoted","literal"].includes(dialect)||!["first","generated"].includes(header)||typeof onRow!=="function")fail("Invalid conversion configuration");
 let record=[],field="",mode="start",skipLF=false,recordChars=0,rows=0,width=0,ended=false,preview=[],headers=null,inRecord=false;
 function append(c){field+=c;if(field.length>LIMIT.field)fail("Field limit exceeded at source record "+(rows+1));}
 function push(){if(record.length>=LIMIT.columns)fail("Column limit exceeded");record.push(field);field="";mode="start";}
 function emit(){
  push();const row=record;record=[];mode="start";inRecord=false;recordChars=0;
  if(!width){
   width=row.length;
   if(header==="first"&&(row.some(v=>!v.trim())||new Set(row).size!==row.length))fail("Header must contain nonblank unique names; choose Generated headers to retain an original ambiguous first row as data");
   headers=header==="first"?row:row.map((_,i)=>"Column "+(i+1));onRow(headers);
  }
  if(row.length!==width)fail("Source record "+(rows+1)+" has "+row.length+" fields; expected "+width);
  if(header==="generated"||rows>0){onRow(row);if(preview.length<previewLimit)preview.push(row.map(v=>v.slice(0,160)));}
  rows++;
 }
 function pushText(text){
  if(ended)fail("Parser already finished");
  for(const c of text){
   if(skipLF){skipLF=false;if(c==="\n")continue}
   if(c==="\0")fail("NUL is not supported in TSV text");
   inRecord=true;if(++recordChars>LIMIT.record)fail("Record limit exceeded");
   if(dialect==="quoted"){
    if(mode==="quoted"){if(c==='"')mode="after";else append(c);continue;}
    if(mode==="after"){if(c==='"'){append('"');mode="quoted";continue;}if(c!=="\t"&&c!=="\n"&&c!=="\r")fail("Unexpected character after closing quote in source record "+(rows+1));}
    else if(c==='"'){if(mode!=="start")fail("Unexpected quote in unquoted field in source record "+(rows+1));mode="quoted";continue;}
   }
   if(c==="\t"){push();continue}
   if(c==="\r"||c==="\n"){emit();if(c==="\r")skipLF=true;continue;}
   append(c);mode="unquoted";
  }
 }
 function finish(){
  if(ended)fail("Parser already finished");ended=true;if(mode==="quoted")fail("Unclosed quoted field");
  if(inRecord||field.length||record.length||mode==="after")emit();
  if(!rows)fail("TSV contains no records");
  return {sourceRecords:rows,rows:rows-(header==="first"?1:0),columns:width,headers,preview};
 }
 return {pushText,finish};
}
async function hashFile(file,createHasher,signal){
 const hasher=await createHasher();hasher.reset();for(let off=0;off<file.size;off+=LIMIT.chunk){abort(signal);hasher.update(new Uint8Array(await file.slice(off,off+LIMIT.chunk).arrayBuffer()));}abort(signal);return hasher.finish();
}
async function transcode(file,{dialect,header,write,createHasher,signal,progress=()=>{}}){
 const source=await createHasher(),output=await createHasher();source.reset();output.reset();
 const decoder=new TextDecoder("utf-8",{fatal:true}),chunks=[];let buffered=0,bytes=0;
 const add=row=>{const b=encoder.encode(csvRow(row));if(b.length>LIMIT.record*8)fail("Encoded record exceeds safety limit");chunks.push(b);buffered+=b.length;};
 async function flush(){if(!buffered)return;const batch=new Uint8Array(buffered);let off=0;for(const b of chunks){batch.set(b,off);off+=b.length;}abort(signal);for(let i=0;i<batch.length;i+=LIMIT.chunk)output.update(batch.subarray(i,i+LIMIT.chunk));await write(batch);bytes+=batch.length;chunks.length=0;buffered=0}
 const parser=tsvParser({dialect,header,onRow:add});
 // One input chunk at a time; the only retained records are a bounded incomplete record and the output for this chunk.
 for(let off=0;off<file.size;off+=LIMIT.chunk){abort(signal);const b=new Uint8Array(await file.slice(off,off+LIMIT.chunk).arrayBuffer());source.update(b);parser.pushText(decoder.decode(b,{stream:true}));await flush();progress(Math.min(file.size,off+b.length),file.size);}
 parser.pushText(decoder.decode());const result=parser.finish();await flush();abort(signal);
 return {...result,headers:undefined,preview:undefined,sourceSha256:source.finish(),outputSha256:output.finish(),outputBytes:bytes};
}
const safeOutput=name=>typeof name==="string"&&name.length<=180&&/\.csv$/i.test(name)&&!/^__DS__|^CP023_EXPERIMENT_/i.test(name)&&!/[<>:"/\\|?*\x00-\x1f]/.test(name)&&!/^\s|\s$/.test(name)&&! /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(name);
const safeSource=name=>typeof name==="string"&&/\.tsv$/i.test(name)&&!/[\\/\x00]/.test(name);
async function free(dir,name){for await(const [n] of dir.entries())if(n.toLowerCase()===name.toLowerCase())fail("Filename exists (including case-insensitive collision): "+name);}
async function publication({dir,sourceName,outputName,allocateReceipt,tempOutput,tempReceipt,dialect,header,convert=transcode,sourceCheck=safeSource,settings={},createHasher,verify,makeReceipt,signal,progress=()=>{},clock=()=>new Date().toISOString()}){
 if(!sourceCheck(sourceName)||!safeOutput(outputName)||!/^__DS__SCRT__/.test(tempOutput)||!/^__DS__SCRT__/.test(tempReceipt)||new Set([sourceName,outputName,tempOutput,tempReceipt].map(n=>n.toLowerCase())).size!==4)fail("Invalid input/output identity");
 const active=await verify(),start=clock(),owned=[];let writable=null;
 async function authority(){abort(signal);const c=await verify();if(c.certificateName!==active.certificateName||c.certificateSha256!==active.certificateSha256)fail("Active Certificate changed");abort(signal);}
 async function stage(name){await free(dir,name);abort(signal);const h=await dir.getFileHandle(name,{create:true});owned.push({name,h});if(typeof h.move!=="function")fail("Strict file rename unavailable in this browser");return h;}
 try{
  const handle=await dir.getFileHandle(sourceName),file=await handle.getFile();await free(dir,outputName);
  const out=await stage(tempOutput);writable=await out.createWritable({keepExistingData:false});
  const result=await convert(file,{dialect,header,...settings,createHasher,signal,write:b=>writable.write(b),progress:(n,total)=>progress("Converting",n,total)});
  await writable.close();writable=null;abort(signal);
  const saved=await out.getFile();progress("Verifying staged CSV",0,saved.size);
  if(saved.size!==result.outputBytes||await hashFile(saved,createHasher,signal)!==result.outputSha256)fail("Staged output verification failed");
  const current=await dir.getFileHandle(sourceName),source=await current.getFile();
  progress("Rechecking original source",0,source.size);
  if(!(await current.isSameEntry(handle))||file.size!==source.size||file.lastModified!==source.lastModified||await hashFile(source,createHasher,signal)!==result.sourceSha256)fail("Source changed during conversion");
  await authority();const finished=clock(),{receiptName,receiptUtc}=allocateReceipt();if(!/^__DS__RCPT__\d{8}T\d{9}Z__[a-f0-9-]{36}\.txt$/.test(receiptName)||Date.parse(receiptUtc)<Date.parse(finished))fail("Invalid Receipt chronology or identity");await free(dir,receiptName);const receipt=makeReceipt({active,start,finished,sourceName,outputName,dialect,header,settings,result,receiptName,receiptUtc});
  const rBytes=encoder.encode(receipt);if(rBytes.length>1024*1024)fail("Receipt exceeds bound");
  const r=await stage(tempReceipt);writable=await r.createWritable({keepExistingData:false});await writable.write(rBytes);await writable.close();writable=null;
  const rRead=new Uint8Array(await(await r.getFile()).arrayBuffer());if(rRead.length!==rBytes.length||!rRead.every((v,i)=>v===rBytes[i]))fail("Receipt verification failed");
  await authority();await free(dir,outputName);await free(dir,receiptName);abort(signal);progress("Committing CSV and Receipt",0,0);
  await out.move(outputName);owned[0].name=outputName;await free(dir,receiptName);await r.move(receiptName);owned[1].name=receiptName;
  return {result,outputName,receiptName,receipt};
 }catch(err){
  if(writable)try{await writable.abort()}catch{}
  const residue=[];for(const x of owned.reverse())try{const actual=await dir.getFileHandle(x.name);if(await actual.isSameEntry(x.h))await dir.removeEntry(x.name);else residue.push(x.name)}catch(e){if(e.name!=="NotFoundError")residue.push(x.name)}
  if(residue.length)throw Error(err.message+"; inspect retained attributable residue: "+residue.join("; "));throw err;
 }
}
const API={tsvParser,transcode,publication,safeOutput,hashFile,LIMIT};
if(typeof module!=="undefined"&&module.exports){module.exports=API;return;}
if(typeof HTMLElement!=="function"||!document.querySelector(".layout"))return;
const nav=document.querySelector('[data-view="DS-HEADERS"]');if(!nav)fail("DS-IMPORT navigation anchor unavailable");
const btn=document.createElement("button");btn.className="nav";btn.dataset.view="DS-IMPORT";btn.id="ds60-convert-nav";btn.type="button";btn.textContent="Convert to CSV";btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","ds60-convert-formats");
const formatNav=document.createElement("div");formatNav.id="ds60-convert-formats";formatNav.hidden=true;formatNav.setAttribute("role","group");formatNav.setAttribute("aria-label","Source format");
const formatButtons=new Map();
function setFormatsOpen(open){formatNav.hidden=!open;btn.setAttribute("aria-expanded",String(open));}
btn.onclick=()=>{if(btn.disabled||running)return;setFormatsOpen(view!=="DS-IMPORT"||formatNav.hidden);if(view!=="DS-IMPORT")navigate("DS-IMPORT")};
for(const [key,label] of [["tsv","TSV"],["json","JSON / JSON Lines"],["parquet","Parquet"]]){const option=document.createElement("button");option.type="button";option.className="nav ds60-convert-format";option.textContent=label;option.id="ds60-nav-"+key;option.onclick=()=>{if(btn.disabled||running)return;adapter=key;setFormatsOpen(true);navigate("DS-IMPORT")};formatButtons.set(key,option);formatNav.append(option)}
nav.before(btn,formatNav);
function paintFormatNav(){for(const [key,option] of formatButtons){const active=view==="DS-IMPORT"&&(adapter===key||adapter===key+"-tree");option.classList.toggle("active",active);if(active)option.setAttribute("aria-current","page");else option.removeAttribute("aria-current");option.disabled=btn.disabled||running}}
const style=document.createElement("style");style.textContent="#ds60-convert-nav::after{content:'›';float:right}#ds60-convert-nav[aria-expanded=true]::after{content:'⌄'}#ds60-convert-formats:not([hidden]){display:grid;gap:2px;padding-left:15px}#ds60-convert-formats .nav{width:100%;font-size:.92em}#ds57-panel{min-width:0;overflow-wrap:anywhere}#ds57-panel .ds57-form{display:grid;gap:12px;max-width:720px}#ds57-panel label{display:grid;gap:4px}#ds57-panel .ds57-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:14px 0}#ds57-panel .ds57-option{border:1px solid var(--line);border-radius:8px;padding:14px}#ds57-panel .ds57-actions{display:flex;gap:10px;flex-wrap:wrap}#ds57-panel progress{width:min(100%,600px)}#ds57-panel [role=status]{white-space:pre-wrap}";document.head.append(style);
let panel=null,target=null,running=false,control=null,committing=false,selected="",output="",dialect="quoted",header="first",status="",adapter="tsv",jsonState={source:"",output:"",format:"json",recordMode:"array",recordPath:"",fields:[],status:""};
const el=(tag,text,id)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(id)n.id=id;return n;};
const available=()=>!!suitcase&&!certBusy&&!activeMat&&!activeUtf8&&!cp031SavingProcedure&&!cp040Dirty(cp040Context);
const jsonSource=n=>typeof n==="string"&&/\.(json|jsonl|ndjson)$/i.test(n)&&!/[\\/\x00]/.test(n);
function mountJSON(body,box,captured){
 const J=globalThis.DS58JSON;body.append(el("h3","JSON / JSON Lines conversion"));
 if(!available()){body.append(el("p","Choose and certify a Personal Suitcase before conversion."));const choose=el("button","Choose Suitcase");choose.className="primary";choose.onclick=()=>$("chooseSuitcase").click();body.append(choose);return}
 if(!J){body.append(el("p","JSON adapter is unavailable."));return;}
 const form=el("div");form.className="ds57-form";body.append(form);
 const label=(name,input)=>{const l=el("label",name);l.append(input);form.append(l);return input;};
 const select=(id,rows,v)=>{const s=el("select",undefined,id);for(const [value,text] of rows){const o=el("option",text);o.value=value;s.append(o)}s.value=v;return s;};
 const restoredSource=jsonState.source;
 const source=label("Local JSON or JSON Lines source",select("ds58-source",[["","Select a source file"]],jsonState.source));
 const output=label("New CSV filename",el("input",undefined,"ds58-output"));output.value=jsonState.output;output.placeholder="dataset-import.csv";
 const format=label("Input format",select("ds58-format",[["json","JSON document"],["jsonl","JSON Lines (.jsonl / .ndjson)"]],jsonState.format));
 const recordMode=label("Record selection",select("ds58-record-mode",[["array","Array of record objects"],["object","Single record object"]],jsonState.recordMode));
 const recordPath=label("Record JSON Pointer (blank = document root)",el("input",undefined,"ds58-record-path"));recordPath.value=jsonState.recordPath;recordPath.placeholder="/records";
 const note=el("p","One selected object = one CSV row. Arrays become ordered vectors using |~|; fields from the same object array share element positions. No row expansion. JSON Lines requires one root object per physical line. Scalar and vector paths use JSON Pointer syntax, e.g. /patient/id and /contacts. Use / for an empty-key member, ~0 for tilde, ~1 for slash.");form.append(note);
 const inspect=el("button","Inspect sample","ds58-inspect"),use=el("button","Add discovered fields","ds58-use");use.disabled=true;
 const inspectActions=el("div");inspectActions.className="ds57-actions";inspectActions.append(inspect,use);form.append(inspectActions);const preview=el("div",undefined,"ds58-preview");form.append(preview);
 let suggestions=[];
 form.append(el("h4","Select output columns"));
 const mode=label("Field mode",select("ds58-field-mode",[["scalar","Scalar value"],["vector","Ordered array vector"]],"scalar"));
 const pathField=label("Source field / array JSON Pointer",el("input",undefined,"ds58-field-path"));pathField.placeholder="/contacts";
 const elemField=label("Vector element JSON Pointer (blank = each scalar element)",el("input",undefined,"ds58-element-path"));elemField.placeholder="/email";elemField.disabled=true;
 const alias=label("CSV column name",el("input",undefined,"ds58-alias"));alias.placeholder="Email";
 const add=el("button","Add selected field","ds58-add");form.append(add);
 const fields=el("div",undefined,"ds58-fields");form.append(fields);
 const policy=el("p","Representation: primitive type consistency is strict; numbers retain exact source spelling. Null, missing and empty-vector states are distinct. Scalar missing/null = __DS_MISSING__ / __DS_NULL__; empty scalar = blank. Empty vector = blank; missing/null vector = __DS_VECTOR_MISSING__ / __DS_VECTOR_NULL__. Missing/null/empty-string elements = __DS_MISSING__ / __DS_NULL__ / __DS_EMPTY_STRING__; literal collisions and ambiguous |~| boundaries are refused. Deeper arrays or objects selected as a value are refused; choose scalar leaf paths. Vector-aware analytical operations are not introduced by this adapter.");form.append(policy);
 const info=el("p",jsonState.status,"ds58-status");info.setAttribute("role","status");
 const bar=el("progress",undefined,"ds58-progress");bar.hidden=true;form.append(bar,info);
 const actions=el("div");actions.className="ds57-actions";form.append(actions);const go=el("button","Convert to CSV","ds58-convert"),cancel=el("button","Cancel","ds58-cancel");go.className="primary";cancel.disabled=true;actions.append(go,cancel);
 const config=()=>({format:format.value,recordMode:recordMode.value,recordPath:recordPath.value,fields:jsonState.fields.map(f=>({...f}))});
 function sync(){jsonState.format=format.value;jsonState.recordMode=recordMode.value;jsonState.recordPath=recordPath.value;jsonState.source=source.value;jsonState.output=output.value;}
 function update(){const line=format.value==="jsonl";if(line){recordMode.value="object";recordPath.value="";}recordMode.disabled=line||running;recordPath.disabled=line||running;elemField.disabled=mode.value!=="vector"||running;inspect.disabled=!jsonSource(source.value)||running;go.disabled=!jsonSource(source.value)||!safeOutput(output.value)||!jsonState.fields.length||running;use.disabled=!suggestions.length||running;sync();}
 function resetPreview(){suggestions=[];preview.replaceChildren();update();}
 function paintFields(){fields.replaceChildren();if(!jsonState.fields.length){fields.append(el("p","No fields selected. Inspect a sample or add an explicit JSON Pointer."));update();return}
  const table=el("table"),head=el("tr");for(const name of ["CSV column","Mode","Source path","Element path",""])head.append(el("th",name));table.append(head);jsonState.fields.forEach((f,i)=>{const tr=el("tr");for(const v of [f.alias,f.mode,f.path||"(root)",f.mode==="vector"?(f.elementPath||"(element)"):"—"])tr.append(el("td",v));const td=el("td"),rm=el("button","Remove");rm.type="button";rm.disabled=running;rm.onclick=()=>{jsonState.fields.splice(i,1);paintFields()};td.append(rm);tr.append(td);table.append(tr);});fields.append(table);update();}
 function changeSource(){jsonState.fields=[];jsonState.status="";info.textContent="";if(source.value){output.value=source.value.replace(/\.(json|jsonl|ndjson)$/i,"-import.csv");format.value=/\.(jsonl|ndjson)$/i.test(source.value)?"jsonl":"json";recordMode.value=format.value==="jsonl"?"object":"array";recordPath.value="";}else output.value="";resetPreview();paintFields();}
 source.onchange=changeSource;output.oninput=update;format.onchange=()=>{resetPreview();paintFields()};recordMode.onchange=resetPreview;recordPath.oninput=resetPreview;mode.onchange=update;
 add.onclick=()=>{try{const f={mode:mode.value,path:pathField.value,elementPath:mode.value==="vector"?elemField.value:"",alias:alias.value};const next=[...jsonState.fields,f];J.normalizeConfig({...config(),fields:next});jsonState.fields=next;alias.value="";info.textContent="";paintFields()}catch(e){info.textContent=e.message}};
 inspect.onclick=async()=>{const chosen=source.value,fmt=format.value,rm=recordMode.value,rp=recordPath.value;inspect.disabled=true;preview.replaceChildren();suggestions=[];try{
  J.pointer(rp);const file=await(await captured.handle.getFileHandle(chosen)).getFile(),r=await J.sample(file,{format:fmt,recordMode:rm,recordPath:rp});
  if(panel!==box||source.value!==chosen||format.value!==fmt||recordMode.value!==rm||recordPath.value!==rp)return;
  preview.append(el("p","Source: "+r.inputBytes.toLocaleString()+" bytes. Inspected up to "+r.sampledBytes.toLocaleString()+" bytes; "+r.records+" complete selected records observed. The discovered fields are suggestions only, not exhaustive schema validation or a disk-space check."));
  if(r.problem)preview.append(el("p","Sample warning: "+r.problem));suggestions=r.fields;
  if(!suggestions.length)preview.append(el("p","No scalar or vector field paths discovered in the bounded sample. Enter paths explicitly."));
  else{const ul=el("ul");for(const f of suggestions){const li=el("li",f.alias+" ("+f.mode+")");ul.append(li)}preview.append(ul)}
 }catch(e){preview.append(el("p","Inspect refused: "+e.message));}finally{if(panel===box)update()}};
 use.onclick=()=>{try{const next=[...jsonState.fields];for(const f of suggestions){if(next.some(x=>x.mode===f.mode&&x.path===f.path&&(x.elementPath||"")===(f.elementPath||"")))continue;let a=f.alias,k=2;while(next.some(x=>x.alias===a))a=f.alias+" ("+(k++)+")";next.push({...f,alias:a})}J.normalizeConfig({...config(),fields:next});jsonState.fields=next;info.textContent="Review and remove unwanted fields before conversion.";paintFields()}catch(e){info.textContent=e.message}};
 (async()=>{try{const names=[];for await(const [n,x] of captured.handle.entries())if(x.kind==="file"&&jsonSource(n))names.push(n);if(panel!==box||suitcase!==captured)return;for(const n of names.sort()){const option=el("option",n);option.value=n;source.append(option)}source.value=restoredSource;update();if(!names.length)info.textContent="Place a .json, .jsonl or .ndjson file in this Personal Suitcase, then reopen Convert to CSV.";}catch(e){info.textContent="Cannot list JSON files: "+e.message}})();paintFields();
 cancel.onclick=()=>{if(!committing)control?.abort()};
 go.onclick=async()=>{
  if(!available()||suitcase!==captured||!jsonSource(source.value)||!safeOutput(output.value))return;
  let cfg;try{cfg=config();J.normalizeConfig(cfg)}catch(e){info.textContent="Configuration refused: "+e.message;return}
  info.textContent="Output size depends on selected fields and marker expansion; ensure sufficient free disk space.";
  if(typeof globalThis.DS57CreateHasher!=="function"){info.textContent="Banked fingerprint engine not available";return}
  running=true;committing=false;control=new AbortController();certBusy=true;go.disabled=true;inspect.disabled=true;use.disabled=true;add.disabled=true;for(const x of [source,output,format,recordMode,recordPath,mode,pathField,elemField,alias])x.disabled=true;for(const x of fields.querySelectorAll("button"))x.disabled=true;cancel.disabled=false;bar.hidden=false;bar.removeAttribute("value");updateSuitcaseChrome();
  const name=cls=>"__DS__"+cls+"__"+new Date().toISOString().replace(/[-:.]/g,"")+"__"+newUuidV4()+".txt";
  try{
   const result=await publication({dir:captured.handle,sourceName:source.value,outputName:output.value,allocateReceipt:()=>{const receiptName=name("RCPT");return{receiptName,receiptUtc:cp026Identity(receiptName).iso}},tempOutput:name("SCRT"),tempReceipt:name("SCRT"),sourceCheck:jsonSource,convert:J.transcode,settings:{jsonConfig:cfg},createHasher:globalThis.DS57CreateHasher,signal:control.signal,verify:()=>{if(suitcase!==captured)fail("Suitcase changed");return DS47UI.verify(captured.handle)},progress:(stage,n,total)=>{if(stage.startsWith("Committing")){committing=true;cancel.disabled=true;}info.textContent=stage+(total?" · "+n.toLocaleString()+" / "+total.toLocaleString()+" bytes":"");if(total){bar.max=total;bar.value=n}else bar.removeAttribute("value")},makeReceipt:({active,start,finished,sourceName,outputName,result,receiptName,receiptUtc})=>"RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "+JSON.stringify(receiptName)+"\nRECEIPT_UTC: "+receiptUtc+"\nOPERATION: DS-IMPORT JSON TO CSV\nRUN_STARTED_UTC: "+start+"\nRUN_FINISHED_UTC: "+finished+"\nRESULT: SUCCESS\nSOURCE_FILENAME: "+JSON.stringify(sourceName)+"\nSOURCE_SHA256: "+result.sourceSha256+"\nOUTPUT_FILENAME: "+JSON.stringify(outputName)+"\nOUTPUT_SHA256: "+result.outputSha256+"\nIMPORT_CONFIGURATION: "+JSON.stringify({version:1,build:61,format:result.format,recordMode:result.recordMode,recordPath:result.recordPath,encoding:"UTF-8",outputNewlines:"LF",representation:result.representation,engine:"bounded browser JSON adapter; Rust/WASM SHA-256"})+"\nSOURCE_RECORD_COUNT: "+result.sourceRecords+"\nROW_COUNT: "+result.rows+"\nCOLUMN_COUNT: "+result.columns+"\n"+DS47.receiptEvidence(active,{outputBytes:result.outputBytes,rows:result.rows,columns:result.columns})});
   jsonState.status="Published "+result.outputName+" · "+result.result.rows.toLocaleString()+" record rows · "+result.result.columns+" columns. Receipt: "+result.receiptName;appendLog("[DS-IMPORT] "+jsonState.status);
   try{for(const n of [result.outputName,result.receiptName]){const f=await(await captured.handle.getFileHandle(n)).getFile();captured.files.push({name:n,type:cp026Class(n),size:f.size,modified:f.lastModified,...(n===result.receiptName?{rcpText:result.receipt}:{})})}captured.files.sort((a,b)=>a.name.localeCompare(b.name))}catch(e){jsonState.status+=". Inventory refresh required: "+e.message;}
  }catch(e){jsonState.status="Conversion not certified: "+e.message;appendLog("[DS-IMPORT] "+jsonState.status)}
  finally{running=false;committing=false;control=null;certBusy=false;updateSuitcaseChrome();render();}
 };
}

const parquetSource=n=>typeof n==="string"&&/\.parquet$/i.test(n)&&!/[\\/\x00]/.test(n);
const freshPQ=()=>({source:"",output:"",info:null,signature:"",selected:[],status:"",size:null,modified:null,query:"",page:0});
let pqState=freshPQ(),pqTreeState=freshPQ();
function mountParquet(body,box,captured,hierarchy=false){
 let ps=hierarchy?pqTreeState:pqState;
 const P=hierarchy?globalThis.DS60ParquetHierarchy:globalThis.DS59Parquet;body.append(el("h3",hierarchy?"Parquet — Automatic hierarchy":"Parquet conversion"));
 if(!available()){body.append(el("p","Choose and certify a Personal Suitcase before conversion."));const b=el("button","Choose Suitcase");b.className="primary";b.onclick=()=>$("chooseSuitcase").click();body.append(b);return;}
 if(!P){body.append(el("p","Pinned Parquet decoder unavailable."));return;}
 const form=el("div");form.className="ds57-form";form.style.maxWidth="1100px";body.append(form);
 const label=(text,field)=>{const l=el("label",text);l.append(field);form.append(l);return field;};
 const restored=ps.source,source=label("Local Parquet file",el("select",undefined,"ds59-source"));const ph=el("option","Select a .parquet file");ph.value="";source.append(ph);
 const out=label("New CSV filename",el("input",undefined,"ds59-output"));out.value=ps.output;out.placeholder="dataset-import.csv";
 const inspect=el("button","Inspect schema","ds59-inspect");form.append(inspect);
 const meta=el("div",undefined,"ds59-metadata"),selection=el("div",undefined,"ds59-columns");form.append(meta,selection);
 const summary=el("p",undefined,"ds59-selection-summary");form.append(summary);
 form.append(el("p",hierarchy?"Hierarchy mode: select supported top-level fields before conversion. Each source row is a root; canonical LIST and MAP and unannotated STRUCT nodes are automatically represented with original keys, paths and sibling order. Safe primitive arrays compact as |~| vectors; ambiguous/mixed/nested arrays become explicit children. Unsupported fields are disabled; inspect omissions before choosing. All source bytes are hashed; output is hierarchy CSV, not a flat record table.": "Only selected supported columns are decoded, in source schema order; all source rows remain in order. The original file is fully read for SHA-256 governance. Flat primitive columns, exact integers/decimals, text, booleans, floats, binary hex and raw temporal counts are supported with UNCOMPRESSED, SNAPPY, GZIP and ZSTD. Nested/repeated structures and unsupported annotations/codecs remain visible but cannot be selected. Null uses __DS_NULL__; a literal collision is refused. CSV may be larger than Parquet; sufficient local disk space is required."));
 const bar=el("progress",undefined,"ds59-progress");bar.hidden=true;const statusEl=el("p",ps.status,"ds59-status");statusEl.setAttribute("role","status");form.append(bar,statusEl);
 const acts=el("div");acts.className="ds57-actions";const go=el("button","Convert selected columns to CSV","ds59-convert"),cancel=el("button","Cancel","ds59-cancel");go.className="primary";cancel.disabled=true;acts.append(go,cancel);form.append(acts);
 let inspecting=false;
 function update(){ps.source=source.value;ps.output=out.value;inspect.disabled=!parquetSource(source.value)||running||inspecting;let message="",valid=false;if(ps.info&&ps.selected.length){try{const f=P.normalizeSelection(ps.info,ps.selected);const c=f.reduce((s,x)=>s+x.compressedBytes,0),u=f.reduce((s,x)=>s+x.uncompressedBytes,0);message=f.length.toLocaleString()+" columns selected · "+ps.info.rows.toLocaleString()+" rows · selected column chunk bytes: "+c.toLocaleString()+" compressed / "+u.toLocaleString()+" uncompressed (not CSV output size or disk-space check).";valid=true}catch(e){message=e.message}}else message="Inspect the source, then select one or more supported columns.";summary.textContent=message;go.disabled=!valid||!safeOutput(out.value)||!parquetSource(source.value)||running||inspecting;}
 function paint(){meta.replaceChildren();selection.replaceChildren();if(!ps.info){update();return}const info=ps.info;meta.append(el("p",info.rows.toLocaleString()+" rows · "+info.rowGroups.toLocaleString()+" row groups · "+info.columns.length.toLocaleString()+" top-level columns · "+info.inputBytes.toLocaleString()+" source bytes. Footer inspected; data values have not been fully validated."));
  const toolsRow=el("div");toolsRow.className="ds57-actions";const all=el("button","Select all supported","ds59-select-all"),none=el("button","Clear selection","ds59-clear");const eligible=info.columns.filter(c=>c.kind&&!c.reason);all.disabled=running||eligible.length>P.LIMIT.fields;none.disabled=running;all.onclick=()=>{ps.selected=eligible.map(c=>c.name);paint()};none.onclick=()=>{ps.selected=[];paint()};toolsRow.append(all,none);selection.append(toolsRow);
  const search=el("input",undefined,"ds59-search");search.placeholder="Search column names and types";search.setAttribute("aria-label","Search column names and types");search.value=ps.query;search.disabled=running;selection.append(search);
  const list=el("div",undefined,"ds59-column-list");selection.append(list);
  function draw(){list.replaceChildren();const q=ps.query.toLowerCase(),matches=info.columns.filter(c=>[c.name,c.physical,c.logical?.type,c.converted,c.reason,c.codecs.join(" ")].join(" ").toLowerCase().includes(q));const pages=Math.max(1,Math.ceil(matches.length/200));ps.page=Math.min(ps.page,pages-1);const controls=el("div");controls.className="ds57-actions";const prev=el("button","Previous"),next=el("button","Next");prev.disabled=ps.page===0||running;next.disabled=ps.page===pages-1||running;prev.onclick=()=>{ps.page--;draw()};next.onclick=()=>{ps.page++;draw()};controls.append(prev,el("span",matches.length+" matching columns · page "+(ps.page+1)+" / "+pages),next);list.append(controls);
   const table=el("table");table.style.width="100%";const header=el("tr");for(const x of ["Select","Column","Physical / logical type","Codecs","Status"])header.append(el("th",x));table.append(header);
   const selectedSet=new Set(ps.selected);
   for(const col of matches.slice(ps.page*200,ps.page*200+200)){const tr=el("tr"),td=el("td"),check=el("input");check.type="checkbox";check.setAttribute("aria-label","Select "+col.name);check.checked=selectedSet.has(col.name);check.disabled=running||!!col.reason||!col.kind;check.onchange=()=>{const set=new Set(ps.selected);if(check.checked)set.add(col.name);else set.delete(col.name);ps.selected=info.columns.filter(x=>set.has(x.name)).map(x=>x.name);update()};td.append(check);tr.append(td,el("td",col.name),el("td",[col.physical,col.logical?.type||col.converted,col.unit].filter(Boolean).join(" / ")),el("td",col.codecs.join(", ")||"—"),el("td",col.reason||"Supported"));table.append(tr)}list.append(table);
  }search.oninput=()=>{ps.query=search.value;ps.page=0;draw()};draw();update();
 }
 source.onchange=()=>{const n=source.value;ps=freshPQ();if(hierarchy)pqTreeState=ps;else pqState=ps;ps.source=n;ps.output=n?n.replace(/\.parquet$/i,hierarchy?"-hierarchy.csv":"-import.csv"):"";out.value=ps.output;statusEl.textContent="";paint()};out.oninput=update;
 inspect.onclick=async()=>{const name=source.value;inspecting=true;ps.info=null;ps.selected=[];statusEl.textContent="Inspecting local Parquet footer…";paint();try{const f=await(await captured.handle.getFileHandle(name)).getFile(),info=await P.inspect(f);if(panel!==box||suitcase!==captured||source.value!==name)return;ps.info=info;if(hierarchy&&info.columns.every(c=>c.kind&&!c.reason))ps.selected=info.columns.map(c=>c.name);ps.signature=P.signature(info);ps.size=f.size;ps.modified=f.lastModified;ps.query="";ps.page=0;statusEl.textContent="Inspect complete. Select required columns.";}catch(e){if(panel===box)statusEl.textContent="Inspection refused: "+e.message}finally{inspecting=false;if(panel===box)paint()}};
 (async()=>{try{const names=[];for await(const [n,h] of captured.handle.entries())if(h.kind==="file"&&parquetSource(n))names.push(n);if(panel!==box||suitcase!==captured)return;for(const n of names.sort()){const o=el("option",n);o.value=n;source.append(o)}source.value=restored;update();if(!names.length)statusEl.textContent="Place a .parquet file in the Personal Suitcase, then reopen Convert to CSV."}catch(e){statusEl.textContent="Cannot list Parquet files: "+e.message}})();
 cancel.onclick=()=>{if(!committing)control?.abort()};
 go.onclick=async()=>{if(!available()||suitcase!==captured||!ps.info)return;let columns;try{columns=P.normalizeSelection(ps.info,ps.selected).map(x=>x.name);const f=await(await captured.handle.getFileHandle(source.value)).getFile();if(f.size!==ps.size||f.lastModified!==ps.modified)fail("Source changed after inspection; inspect again")}catch(e){statusEl.textContent=e.message;return}
  if(typeof globalThis.DS57CreateHasher!=="function"){statusEl.textContent="Banked fingerprint engine unavailable";return}
  running=true;committing=false;control=new AbortController();certBusy=true;source.disabled=true;out.disabled=true;inspect.disabled=true;go.disabled=true;cancel.disabled=false;bar.hidden=false;bar.removeAttribute("value");paint();updateSuitcaseChrome();
  const name=cls=>"__DS__"+cls+"__"+new Date().toISOString().replace(/[-:.]/g,"")+"__"+newUuidV4()+".txt";
  try{const r=await publication({dir:captured.handle,sourceName:source.value,outputName:out.value,allocateReceipt:()=>{const receiptName=name("RCPT");return{receiptName,receiptUtc:cp026Identity(receiptName).iso}},tempOutput:name("SCRT"),tempReceipt:name("SCRT"),sourceCheck:parquetSource,convert:P.transcode,settings:{parquetColumns:columns,expectedInspection:ps.signature,onRows:(n,total)=>{statusEl.textContent="Decoded "+n.toLocaleString()+" / "+total.toLocaleString()+" rows";bar.max=total;bar.value=n}},createHasher:globalThis.DS57CreateHasher,signal:control.signal,verify:()=>{if(suitcase!==captured)fail("Suitcase changed");return DS47UI.verify(captured.handle)},progress:(stage,n,total)=>{if(stage.startsWith("Committing")){committing=true;cancel.disabled=true;}statusEl.textContent=stage+(total?" · "+n.toLocaleString()+" / "+total.toLocaleString()+" bytes":"");if(total){bar.max=total;bar.value=n}else bar.removeAttribute("value")},makeReceipt:({active,start,finished,sourceName,outputName,result,receiptName,receiptUtc})=>"RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "+JSON.stringify(receiptName)+"\nRECEIPT_UTC: "+receiptUtc+"\nOPERATION: DS-IMPORT PARQUET "+(hierarchy?"HIERARCHY ":"")+"TO CSV\nRUN_STARTED_UTC: "+start+"\nRUN_FINISHED_UTC: "+finished+"\nRESULT: SUCCESS\nSOURCE_FILENAME: "+JSON.stringify(sourceName)+"\nSOURCE_SHA256: "+result.sourceSha256+"\nOUTPUT_FILENAME: "+JSON.stringify(outputName)+"\nOUTPUT_SHA256: "+result.outputSha256+"\nIMPORT_CONFIGURATION: "+JSON.stringify({version:1,build:61,format:"parquet",hierarchy,vectors:result.vectors??0,logicalNodes:result.logicalNodes??null,decoder:"Hyparquet 1.35.3 pinned DS guarded build; gzip 1.1.5; fzstd 0.1.1",encoding:"UTF-8",rowGroups:result.rowGroups,representation:result.representation})+"\nSOURCE_RECORD_COUNT: "+result.sourceRecords+"\nROW_COUNT: "+result.rows+"\nCOLUMN_COUNT: "+result.columns+"\n"+DS47.receiptEvidence(active,{outputBytes:result.outputBytes,rows:result.rows,columns:result.columns})});
   ps.status="Published "+r.outputName+" · "+r.result.rows.toLocaleString()+" "+(hierarchy?"hierarchy rows · "+r.result.sourceRecords+" roots · "+r.result.vectors+" compact vectors":"rows · "+r.result.columns+" selected columns")+". Receipt: "+r.receiptName;appendLog("[DS-IMPORT] "+ps.status);
   try{for(const n of [r.outputName,r.receiptName]){const f=await(await captured.handle.getFileHandle(n)).getFile();captured.files.push({name:n,type:cp026Class(n),size:f.size,modified:f.lastModified,...(n===r.receiptName?{rcpText:r.receipt}:{})})}captured.files.sort((a,b)=>a.name.localeCompare(b.name))}catch(e){ps.status+=". Inventory refresh required: "+e.message;}
  }catch(e){ps.status="Conversion not certified: "+e.message;appendLog("[DS-IMPORT] "+ps.status)}finally{running=false;committing=false;control=null;certBusy=false;updateSuitcaseChrome();render();}
 };
 paint();
}

const freshJT=()=>({source:"",output:"",format:"json",status:""});
let jtState=freshJT();
function mountJSONTree(body,box,captured){
 const H=globalThis.DS60Hierarchy;body.append(el("h3","JSON / JSON Lines — Automatic hierarchy"));
 if(!available()){body.append(el("p","Choose and certify a Personal Suitcase before conversion."));const b=el("button","Choose Suitcase");b.className="primary";b.onclick=()=>$("chooseSuitcase").click();body.append(b);return}
 if(!H){body.append(el("p","Hierarchy encoder unavailable."));return}
 const form=el("div");form.className="ds57-form";body.append(form);
 const label=(text,field)=>{const l=el("label",text);l.append(field);form.append(l);return field;};
 const restored=jtState.source,source=label("Local JSON or JSON Lines source",el("select",undefined,"ds60-json-source"));const ph=el("option","Select JSON / JSON Lines file");ph.value="";source.append(ph);
 const output=label("New hierarchy CSV filename",el("input",undefined,"ds60-json-output"));output.value=jtState.output;output.placeholder="dataset-hierarchy.csv";
 const format=label("Input format",el("select",undefined,"ds60-json-format"));for(const [v,t] of [["json","Complete JSON document (one root)"],["jsonl","JSON Lines / NDJSON (one root per physical line)"]]){const o=el("option",t);o.value=v;format.append(o)}format.value=jtState.format;
 form.append(el("p","Automatic conversion retains the complete logical tree: one-based node paths, parent paths, sibling order, original keys, object/array types, and null/empty states. Safe homogeneous primitive arrays become ordered |~| vectors. Mixed or nested arrays, literal marker/delimiter collisions and ambiguous boundaries automatically expand into child nodes. No field mapping required. The CSV contains hierarchy nodes, not one analytical record per source object. Original formatting is not reconstructed; the original file is retained."));
 const statusEl=el("p",jtState.status,"ds60-json-status");statusEl.setAttribute("role","status");const bar=el("progress",undefined,"ds60-json-progress");bar.hidden=true;form.append(bar,statusEl);
 const acts=el("div");acts.className="ds57-actions";const go=el("button","Convert automatic hierarchy to CSV","ds60-json-convert"),cancel=el("button","Cancel","ds60-json-cancel");go.className="primary";cancel.disabled=true;acts.append(go,cancel);form.append(acts);
 function update(){jtState.source=source.value;jtState.output=output.value;jtState.format=format.value;go.disabled=running||!jsonSource(source.value)||!safeOutput(output.value)}
 source.onchange=()=>{const n=source.value;output.value=n?n.replace(/\.(json|jsonl|ndjson)$/i,"-hierarchy.csv"):"";format.value=/\.(jsonl|ndjson)$/i.test(n)?"jsonl":"json";jtState.status="";statusEl.textContent="";update()};output.oninput=update;format.onchange=update;
 (async()=>{try{const names=[];for await(const [n,h] of captured.handle.entries())if(h.kind==="file"&&jsonSource(n))names.push(n);if(panel!==box||suitcase!==captured)return;for(const n of names.sort()){const o=el("option",n);o.value=n;source.append(o)}source.value=restored;update();if(!names.length)statusEl.textContent="Place a JSON or JSON Lines file in the Suitcase then reopen Convert to CSV."}catch(e){statusEl.textContent="Cannot list files: "+e.message}})();
 cancel.onclick=()=>{if(!committing)control?.abort()};
 go.onclick=async()=>{if(!available()||suitcase!==captured||!jsonSource(source.value)||!safeOutput(output.value))return;if(typeof globalThis.DS57CreateHasher!=="function"){statusEl.textContent="Banked fingerprint engine unavailable";return}
 running=true;committing=false;control=new AbortController();certBusy=true;source.disabled=true;output.disabled=true;format.disabled=true;go.disabled=true;cancel.disabled=false;bar.hidden=false;bar.removeAttribute("value");updateSuitcaseChrome();
 const name=cls=>"__DS__"+cls+"__"+new Date().toISOString().replace(/[-:.]/g,"")+"__"+newUuidV4()+".txt";
 try{const r=await publication({dir:captured.handle,sourceName:source.value,outputName:output.value,allocateReceipt:()=>{const receiptName=name("RCPT");return{receiptName,receiptUtc:cp026Identity(receiptName).iso}},tempOutput:name("SCRT"),tempReceipt:name("SCRT"),sourceCheck:jsonSource,convert:H.transcodeJSON,settings:{hierarchyFormat:format.value},createHasher:globalThis.DS57CreateHasher,signal:control.signal,verify:()=>{if(suitcase!==captured)fail("Suitcase changed");return DS47UI.verify(captured.handle)},progress:(stage,n,total)=>{if(stage.startsWith("Committing")){committing=true;cancel.disabled=true}statusEl.textContent=stage+(total?" · "+n.toLocaleString()+" / "+total.toLocaleString()+" bytes":"");if(total){bar.max=total;bar.value=n}else bar.removeAttribute("value")},makeReceipt:({active,start,finished,sourceName,outputName,result,receiptName,receiptUtc})=>"RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "+JSON.stringify(receiptName)+"\nRECEIPT_UTC: "+receiptUtc+"\nOPERATION: DS-IMPORT JSON HIERARCHY TO CSV\nRUN_STARTED_UTC: "+start+"\nRUN_FINISHED_UTC: "+finished+"\nRESULT: SUCCESS\nSOURCE_FILENAME: "+JSON.stringify(sourceName)+"\nSOURCE_SHA256: "+result.sourceSha256+"\nOUTPUT_FILENAME: "+JSON.stringify(outputName)+"\nOUTPUT_SHA256: "+result.outputSha256+"\nIMPORT_CONFIGURATION: "+JSON.stringify({version:1,build:61,format:format.value,representation:result.representation,vectors:result.vectors,logicalNodes:result.logicalNodes})+"\nSOURCE_RECORD_COUNT: "+result.sourceRecords+"\nROW_COUNT: "+result.rows+"\nCOLUMN_COUNT: "+result.columns+"\n"+DS47.receiptEvidence(active,{outputBytes:result.outputBytes,rows:result.rows,columns:result.columns})});
 jtState.status="Published "+r.outputName+" · "+r.result.sourceRecords.toLocaleString()+" roots · "+r.result.rows.toLocaleString()+" hierarchy rows · "+r.result.vectors.toLocaleString()+" compact vectors. Receipt: "+r.receiptName;appendLog("[DS-IMPORT] "+jtState.status);
 try{for(const n of [r.outputName,r.receiptName]){const f=await(await captured.handle.getFileHandle(n)).getFile();captured.files.push({name:n,type:cp026Class(n),size:f.size,modified:f.lastModified,...(n===r.receiptName?{rcpText:r.receipt}:{})})}captured.files.sort((a,b)=>a.name.localeCompare(b.name))}catch(e){jtState.status+=". Inventory refresh required: "+e.message}
 }catch(e){jtState.status="Conversion not certified: "+e.message;appendLog("[DS-IMPORT] "+jtState.status)}finally{running=false;committing=false;control=null;certBusy=false;updateSuitcaseChrome();render()}
 };update();
}

const oldContent=renderContent;
renderContent=function(...args){
 paintFormatNav();
 if(view!=="DS-IMPORT"){panel=null;if(!running)target=null;return oldContent(...args);}
 document.querySelector(".workhead").hidden=false;$("crumb").textContent="Personal Suitcase / Convert to CSV";$("heading").textContent="Convert to CSV";$("viewstatus").textContent="Governed file ingestion";
 if(panel?.isConnected&&target===suitcase&&running)return;
 if(target!==suitcase){jtState=freshJT();pqTreeState=freshPQ();pqState=freshPQ();target=suitcase;selected="";output="";status="";jsonState={source:"",output:"",format:"json",recordMode:"array",recordPath:"",fields:[],status:""};}
 const root=$("content");root.replaceChildren();const box=el("div",undefined,"ds57-panel");box.className="section";panel=box;const body=el("div");body.className="sectionbody";box.append(body);root.append(box);
 body.append(el("h2","Source format"),el("p","Select a format. The original local source is preserved; only a new CSV and Certificate-linked Receipt are written after validation."));
 const cards=el("div");cards.className="ds57-options";for(const [key,name,desc,ready] of [["tsv","TSV","Tab-separated text to CSV",true],["json","JSON / JSON Lines","Scalar fields and ordered vectors",true],["parquet","Parquet","Inspect schema and select columns",true]]){const card=el("section");card.className="ds57-option";card.append(el("h3",name),el("p",desc));if(ready){const choose=el("button","Open "+name,"ds58-open-"+key);choose.type="button";choose.disabled=running;choose.setAttribute("aria-pressed",String(adapter===key));choose.onclick=()=>{if(running)return;adapter=key;render();};card.append(el("p",key==="tsv"?"Available — Build 57":key==="json"?"Available — Build 58":"Available — Build 59"),choose);if(key==="json"||key==="parquet"){const tree=el("button","Automatic hierarchy","ds60-open-"+key+"-tree");tree.type="button";tree.disabled=running;tree.setAttribute("aria-pressed",String(adapter===key+"-tree"));tree.onclick=()=>{if(running)return;adapter=key+"-tree";render()};card.append(tree)}}else card.append(el("strong","Planned — not available"));cards.append(card)}body.append(cards);if(adapter==="json"){mountJSON(body,box,target);return;}if(adapter==="parquet"){mountParquet(body,box,target);return;}if(adapter==="parquet-tree"){mountParquet(body,box,target,true);return;}if(adapter==="json-tree"){mountJSONTree(body,box,target);return;}
 body.append(el("h3","TSV conversion"));
 if(!available()){body.append(el("p","Choose and certify a Personal Suitcase before conversion."));const choose=el("button","Choose Suitcase");choose.className="primary";choose.onclick=()=>$("chooseSuitcase").click();body.append(choose);return;}
 const captured=target;const form=el("div");form.className="ds57-form";body.append(form);
 function label(text,field){const l=el("label",text);l.append(field);form.append(l);return field;}
 const files=label("Local TSV source",el("select",undefined,"ds57-source")),placeholder=el("option","Select a .tsv file");placeholder.value="";files.append(placeholder);
 const out=label("New CSV filename",el("input",undefined,"ds57-output"));out.value=output;out.placeholder="example-import.csv";
 const d=label("TSV dialect",el("select",undefined,"ds57-dialect"));for(const [v,t] of [["quoted","Quoted fields (double-quote escaping)"],["literal","Literal tabs (quotes are ordinary text)"]]){let o=el("option",t);o.value=v;d.append(o)}d.value=dialect;
 const h=label("Header policy",el("select",undefined,"ds57-header"));for(const [v,t] of [["first","First record contains unique headers"],["generated","Generate Column 1, Column 2…; retain first record as data"]]){let o=el("option",t);o.value=v;h.append(o)}h.value=header;
 form.append(el("p","UTF-8 only (optional BOM); LF/CRLF/CR input, LF CSV output. All fields are text. No type inference, trimming, row repair or null-marker substitution. Width must be consistent. Per-field/record safety limits apply; output can be larger than its source."));
 const info=el("p",status,"ds57-status");info.setAttribute("role","status");const bar=el("progress",undefined,"ds57-progress");bar.hidden=true;form.append(bar,info);
 const actions=el("div");actions.className="ds57-actions";form.append(actions);const go=el("button","Convert to CSV","ds57-convert"),cancel=el("button","Cancel","ds57-cancel");go.className="primary";cancel.disabled=true;actions.append(go,cancel);
 const inspect=el("button","Inspect sample","ds57-inspect");actions.prepend(inspect);const sample=el("div",undefined,"ds57-preview");form.append(sample);
 const refresh=()=>{inspect.disabled=!safeSource(files.value)||running;go.disabled=!safeSource(files.value)||!safeOutput(out.value)||running;};
 files.onchange=()=>{sample.replaceChildren();selected=files.value;output=selected?selected.replace(/\.tsv$/i,"-import.csv"):"";out.value=output;refresh()};out.oninput=()=>{output=out.value;refresh()};d.onchange=()=>{dialect=d.value;sample.replaceChildren();};h.onchange=()=>{header=h.value;sample.replaceChildren();};
 (async()=>{try{const names=[];for await(const [n,x] of captured.handle.entries())if(x.kind==="file"&&safeSource(n))names.push(n);if(panel!==box||suitcase!==captured)return;for(const n of names.sort()){const o=el("option",n);o.value=n;files.append(o)}files.value=selected;refresh();if(!names.length)info.textContent="Place a .tsv file in this Personal Suitcase, then reopen Convert to CSV.";}catch(e){info.textContent="Cannot list TSV files: "+e.message}})();refresh();
 inspect.onclick=async()=>{
  const n=files.value,mode=d.value,head=h.value;
  inspect.disabled=true;sample.replaceChildren();
  try{
   const f=await(await captured.handle.getFileHandle(n)).getFile(),limit=Math.min(f.size,64*1024);
   const decoder=new TextDecoder("utf-8",{fatal:true}),rows=[],parser=tsvParser({dialect:mode,header:head,onRow:row=>{if(rows.length<6)rows.push(row.slice(0,12).map(x=>x.slice(0,120)))}});
   parser.pushText(decoder.decode(await f.slice(0,limit).arrayBuffer(),{stream:limit<f.size}));if(limit===f.size)parser.finish();
   if(panel!==box||n!==files.value||mode!==d.value||head!==h.value)return;
   sample.append(el("p","Source: "+f.size.toLocaleString()+" bytes · Sample: "+limit.toLocaleString()+" bytes. Conservative output estimate: up to "+(4*f.size+1048576).toLocaleString()+" bytes, not a free-space check. This preview does not validate the entire file."));
   if(!rows.length){sample.append(el("p","No complete record in the bounded sample."));return;}
   const table=el("table");for(let i=0;i<rows.length;i++){const tr=el("tr");for(const value of rows[i])tr.append(el(i===0?"th":"td",value));table.append(tr)}sample.append(el("p","Preview: at most 6 records and 12 columns; long values are truncated."),table);
  }catch(e){sample.append(el("p","Sample refused: "+e.message));}finally{refresh();}
 };
 cancel.onclick=()=>{if(!committing)control?.abort();};
 go.onclick=async()=>{
  if(!available()||suitcase!==captured||!safeSource(files.value)||!safeOutput(out.value))return;running=true;committing=false;control=new AbortController();certBusy=true;go.disabled=true;inspect.disabled=true;cancel.disabled=false;for(const x of [files,out,d,h])x.disabled=true;bar.hidden=false;bar.removeAttribute("value");updateSuitcaseChrome();
  const name=cls=>"__DS__"+cls+"__"+new Date().toISOString().replace(/[-:.]/g,"")+"__"+newUuidV4()+".txt";
  try{
   if(typeof globalThis.DS57CreateHasher!=="function")fail("Banked fingerprint engine not available");
   const result=await publication({dir:captured.handle,sourceName:files.value,outputName:out.value,allocateReceipt:()=>{const receiptName=name("RCPT");return {receiptName,receiptUtc:cp026Identity(receiptName).iso};},tempOutput:name("SCRT"),tempReceipt:name("SCRT"),dialect:d.value,header:h.value,createHasher:globalThis.DS57CreateHasher,signal:control.signal,verify:()=>{if(suitcase!==captured)fail("Suitcase changed");return DS47UI.verify(captured.handle);},progress:(stage,n,total)=>{if(stage.startsWith("Committing")){committing=true;cancel.disabled=true;}info.textContent=stage+(total?" · "+n.toLocaleString()+" / "+total.toLocaleString()+" bytes":"");if(total){bar.max=total;bar.value=n;}else bar.removeAttribute("value");},makeReceipt:({active,start,finished,sourceName,outputName,dialect,header,result,receiptName,receiptUtc})=>"RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "+JSON.stringify(receiptName)+"\nRECEIPT_UTC: "+receiptUtc+"\nOPERATION: DS-IMPORT TSV TO CSV\nRUN_STARTED_UTC: "+start+"\nRUN_FINISHED_UTC: "+finished+"\nRESULT: SUCCESS\nSOURCE_FILENAME: "+JSON.stringify(sourceName)+"\nSOURCE_SHA256: "+result.sourceSha256+"\nOUTPUT_FILENAME: "+JSON.stringify(outputName)+"\nOUTPUT_SHA256: "+result.outputSha256+"\nIMPORT_CONFIGURATION: "+JSON.stringify({version:1,build:61,format:"TSV",dialect,header,encoding:"UTF-8",outputNewlines:"LF",nullPolicy:"preserve field text",engine:"bounded browser TSV adapter; Rust/WASM SHA-256"})+"\nSOURCE_RECORD_COUNT: "+result.sourceRecords+"\nROW_COUNT: "+result.rows+"\nCOLUMN_COUNT: "+result.columns+"\n"+DS47.receiptEvidence(active,{outputBytes:result.outputBytes,rows:result.rows,columns:result.columns})});
   status="Published "+result.outputName+" · "+result.result.rows.toLocaleString()+" data rows · "+result.result.columns+" columns. Receipt: "+result.receiptName;appendLog("[DS-IMPORT] "+status);
   try{for(const n of [result.outputName,result.receiptName]){const f=await(await captured.handle.getFileHandle(n)).getFile();captured.files.push({name:n,type:cp026Class(n),size:f.size,modified:f.lastModified,...(n===result.receiptName?{rcpText:result.receipt}:{})})}captured.files.sort((a,b)=>a.name.localeCompare(b.name))}catch(e){status+=". Inventory refresh required: "+e.message;}
  }catch(e){status="Conversion not certified: "+e.message;appendLog("[DS-IMPORT] "+status)}
  finally{running=false;committing=false;control=null;certBusy=false;updateSuitcaseChrome();render();}
 };
};
})();
