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
async function publication({dir,sourceName,outputName,allocateReceipt,tempOutput,tempReceipt,dialect,header,createHasher,verify,makeReceipt,signal,progress=()=>{},clock=()=>new Date().toISOString()}){
 if(!safeSource(sourceName)||!safeOutput(outputName)||!/^__DS__SCRT__/.test(tempOutput)||!/^__DS__SCRT__/.test(tempReceipt)||new Set([sourceName,outputName,tempOutput,tempReceipt].map(n=>n.toLowerCase())).size!==4)fail("Invalid input/output identity");
 const active=await verify(),start=clock(),owned=[];let writable=null;
 async function authority(){abort(signal);const c=await verify();if(c.certificateName!==active.certificateName||c.certificateSha256!==active.certificateSha256)fail("Active Certificate changed");abort(signal);}
 async function stage(name){await free(dir,name);abort(signal);const h=await dir.getFileHandle(name,{create:true});owned.push({name,h});if(typeof h.move!=="function")fail("Strict file rename unavailable in this browser");return h;}
 try{
  const handle=await dir.getFileHandle(sourceName),file=await handle.getFile();await free(dir,outputName);
  const out=await stage(tempOutput);writable=await out.createWritable({keepExistingData:false});
  const result=await transcode(file,{dialect,header,createHasher,signal,write:b=>writable.write(b),progress:(n,total)=>progress("Converting",n,total)});
  await writable.close();writable=null;abort(signal);
  const saved=await out.getFile();progress("Verifying staged CSV",0,saved.size);
  if(saved.size!==result.outputBytes||await hashFile(saved,createHasher,signal)!==result.outputSha256)fail("Staged output verification failed");
  const current=await dir.getFileHandle(sourceName),source=await current.getFile();
  progress("Rechecking original TSV",0,source.size);
  if(!(await current.isSameEntry(handle))||file.size!==source.size||file.lastModified!==source.lastModified||await hashFile(source,createHasher,signal)!==result.sourceSha256)fail("Source changed during conversion");
  await authority();const finished=clock(),{receiptName,receiptUtc}=allocateReceipt();if(!/^__DS__RCPT__\d{8}T\d{9}Z__[a-f0-9-]{36}\.txt$/.test(receiptName)||Date.parse(receiptUtc)<Date.parse(finished))fail("Invalid Receipt chronology or identity");await free(dir,receiptName);const receipt=makeReceipt({active,start,finished,sourceName,outputName,dialect,header,result,receiptName,receiptUtc});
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
const btn=document.createElement("button");btn.className="nav";btn.dataset.view="DS-IMPORT";btn.type="button";btn.textContent="DS-IMPORT";btn.onclick=()=>navigate("DS-IMPORT");nav.before(btn);
const style=document.createElement("style");style.textContent="#ds57-panel{min-width:0;overflow-wrap:anywhere}#ds57-panel .ds57-form{display:grid;gap:12px;max-width:720px}#ds57-panel label{display:grid;gap:4px}#ds57-panel .ds57-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:14px 0}#ds57-panel .ds57-option{border:1px solid var(--line);border-radius:8px;padding:14px}#ds57-panel .ds57-actions{display:flex;gap:10px;flex-wrap:wrap}#ds57-panel progress{width:min(100%,600px)}#ds57-panel [role=status]{white-space:pre-wrap}";document.head.append(style);
let panel=null,target=null,running=false,control=null,committing=false,selected="",output="",dialect="quoted",header="first",status="";
const el=(tag,text,id)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(id)n.id=id;return n;};
const available=()=>!!suitcase&&!certBusy&&!activeMat&&!activeUtf8&&!cp031SavingProcedure&&!cp040Dirty(cp040Context);
const oldContent=renderContent;
renderContent=function(...args){
 if(view!=="DS-IMPORT"){panel=null;if(!running)target=null;return oldContent(...args);}
 document.querySelector(".workhead").hidden=false;$("crumb").textContent="Personal Suitcase / DS-IMPORT";$("heading").textContent="DS-IMPORT";$("viewstatus").textContent="Governed file ingestion";
 if(panel?.isConnected&&target===suitcase&&running)return;
 if(target!==suitcase){target=suitcase;selected="";output="";status="";}
 const root=$("content");root.replaceChildren();const box=el("div",undefined,"ds57-panel");box.className="section";panel=box;const body=el("div");body.className="sectionbody";box.append(body);root.append(box);
 body.append(el("h2","Import data as CSV"),el("p","Select a format. The original local source is preserved; only a new CSV and Certificate-linked Receipt are written after validation."));
 const cards=el("div");cards.className="ds57-options";for(const [name,desc,ready] of [["TSV","Tab-separated text to CSV",true],["JSON / JSON Lines","Flat records and nested structures",false],["Parquet","Typed columnar data",false],["FITS","Inspect HDUs; select tables, images or multidimensional arrays",false]]){const card=el("section");card.className="ds57-option";card.append(el("h3",name),el("p",desc),el("strong",ready?"Available — Build 57":"Planned — not available"));cards.append(card)}body.append(cards);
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
 (async()=>{try{const names=[];for await(const [n,x] of captured.handle.entries())if(x.kind==="file"&&safeSource(n))names.push(n);if(panel!==box||suitcase!==captured)return;for(const n of names.sort()){const o=el("option",n);o.value=n;files.append(o)}files.value=selected;refresh();if(!names.length)info.textContent="Place a .tsv file in this Personal Suitcase, then reopen DS-IMPORT.";}catch(e){info.textContent="Cannot list TSV files: "+e.message}})();refresh();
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
   const result=await publication({dir:captured.handle,sourceName:files.value,outputName:out.value,allocateReceipt:()=>{const receiptName=name("RCPT");return {receiptName,receiptUtc:cp026Identity(receiptName).iso};},tempOutput:name("SCRT"),tempReceipt:name("SCRT"),dialect:d.value,header:h.value,createHasher:globalThis.DS57CreateHasher,signal:control.signal,verify:()=>{if(suitcase!==captured)fail("Suitcase changed");return DS47UI.verify(captured.handle);},progress:(stage,n,total)=>{if(stage.startsWith("Committing")){committing=true;cancel.disabled=true;}info.textContent=stage+(total?" · "+n.toLocaleString()+" / "+total.toLocaleString()+" bytes":"");if(total){bar.max=total;bar.value=n;}else bar.removeAttribute("value");},makeReceipt:({active,start,finished,sourceName,outputName,dialect,header,result,receiptName,receiptUtc})=>"RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "+JSON.stringify(receiptName)+"\nRECEIPT_UTC: "+receiptUtc+"\nOPERATION: DS-IMPORT TSV TO CSV\nRUN_STARTED_UTC: "+start+"\nRUN_FINISHED_UTC: "+finished+"\nRESULT: SUCCESS\nSOURCE_FILENAME: "+JSON.stringify(sourceName)+"\nSOURCE_SHA256: "+result.sourceSha256+"\nOUTPUT_FILENAME: "+JSON.stringify(outputName)+"\nOUTPUT_SHA256: "+result.outputSha256+"\nIMPORT_CONFIGURATION: "+JSON.stringify({version:1,build:57,format:"TSV",dialect,header,encoding:"UTF-8",outputNewlines:"LF",nullPolicy:"preserve field text",engine:"bounded browser TSV adapter; Rust/WASM SHA-256"})+"\nSOURCE_RECORD_COUNT: "+result.sourceRecords+"\nROW_COUNT: "+result.rows+"\nCOLUMN_COUNT: "+result.columns+"\n"+DS47.receiptEvidence(active,{outputBytes:result.outputBytes,rows:result.rows,columns:result.columns})});
   status="Published "+result.outputName+" · "+result.result.rows.toLocaleString()+" data rows · "+result.result.columns+" columns. Receipt: "+result.receiptName;appendLog("[DS-IMPORT] "+status);
   try{for(const n of [result.outputName,result.receiptName]){const f=await(await captured.handle.getFileHandle(n)).getFile();captured.files.push({name:n,type:cp026Class(n),size:f.size,modified:f.lastModified,...(n===result.receiptName?{rcpText:result.receipt}:{})})}captured.files.sort((a,b)=>a.name.localeCompare(b.name))}catch(e){status+=". Inventory refresh required: "+e.message;}
  }catch(e){status="Conversion not certified: "+e.message;appendLog("[DS-IMPORT] "+status)}
  finally{running=false;committing=false;control=null;certBusy=false;updateSuitcaseChrome();render();}
 };
};
})();
