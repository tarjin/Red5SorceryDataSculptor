/* DS-DATASTORY Build 53: selected SDIR and linked Certificate metadata-only digest checks, plus existing report and authorization checks. */
(function installDS49(){
"use strict";
const D=globalThis.DS49;if(!D)return;
const logical=cp037LogicalClass,physical=cp037PhysicalClass;
cp037LogicalClass=c=>c==="DSTR"?c:logical(c);
cp037PhysicalClass=c=>c==="DSTR"?c:physical(c);
if(!cp026Classes.some(x=>x[0]==="DSTR"))cp026Classes.push(["DSTR","DSTR — Data Story reports"]);
if(typeof HTMLElement!=="function"||!(document.querySelector(".layout") instanceof HTMLElement))return;
const anchor=document.querySelector('[data-view="DS-FINGERPRINT"]');if(!anchor)throw Error("Build 49 navigation anchor absent");
const nav=document.createElement("button");nav.className="nav";nav.type="button";nav.dataset.view="DS-DATASTORY";nav.textContent="DS-DATASTORY";nav.onclick=()=>navigate("DS-DATASTORY");anchor.insertAdjacentElement("afterend",nav);
const id=n=>{const x=cp026Identity(n),d=D.identity(n);return x&&d&&x.ms===d.ms?d:null};
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const can=()=>!!suitcase&&!cp040Dirty(cp040Context)&&!certBusy&&!activeMat&&!activeUtf8&&!cp031SavingProcedure;
function createName(cls,ext,utc=new Date()){return "__DS__"+cls+"__"+utc.toISOString().replace(/[-:.]/g,"")+"__"+newUuidV4()+"."+ext}
const style=el("style");style.textContent=`
#ds49-panel{min-width:0;overflow-wrap:anywhere}#ds49-panel button,#ds49-panel input,#ds49-panel select,#ds49-panel textarea{max-width:100%}
#ds49-panel .ds49-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:12px}
#ds49-panel fieldset{border:1px solid var(--line);border-radius:7px;min-width:0;margin:12px 0;padding:12px}
#ds49-panel .ds49-list{max-height:210px;overflow:auto;overscroll-behavior:contain}
#ds49-panel label.ds49-check{display:flex;align-items:flex-start;gap:8px;padding:3px 0;overflow-wrap:anywhere}
#ds49-panel input[type=checkbox]{width:auto;flex:none}#ds49-panel .ds49-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
#ds49-panel pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:300px;overflow:auto;color:var(--text)}
#ds49-panel select[multiple]{min-height:100px}#ds49-panel textarea{width:100%;min-height:70px}
`;document.head.append(style);
let state=null;
function dispose(){if(state){state.controller?.abort();state=null}}
const priorRender=renderContent;
renderContent=function(...args){
 if(view!=="DS-DATASTORY"){dispose();return priorRender(...args)}
 if(state&&state.target===suitcase&&state.panel.isConnected)return;
 dispose();
 // The inherited renderer has no DS-DATASTORY case. Enter a known inert view
 // for its teardown (including DS-FINGERPRINT cancellation), then mount our panel.
 const previousView=view;try{view="Getting Started";priorRender(...args)}finally{view=previousView}
 document.querySelector(".workhead").hidden=false;$("crumb").textContent="Personal Suitcase / DS-DATASTORY";$("heading").textContent="DS-DATASTORY";$("viewstatus").textContent="Retained evidence report";
 const root=$("content");root.replaceChildren();const section=el("div");section.className="section";const panel=el("div");panel.className="sectionbody";panel.id="ds49-panel";section.append(panel);root.append(section);
 if(!can()){panel.append(el("p","Choose and certify your Personal Suitcase before generating a Data Story."));const b=el("button","Choose Suitcase");b.onclick=()=>$("chooseSuitcase").click();panel.append(b);return}
 const s=state={target:suitcase,panel,controller:null,run:false,prepared:null,snapshot:null,cat:null,active:null,commit:false};
 mount(s);
};
function mount(s){
 const {panel,target}=s;
 const intro=el("p","Create one branded HTML report from retained Suitcase evidence. No raw-data scans, analysis reruns or recorded source fingerprint recalculation. Directory History validates selected SDIR and linked Certificate bytes against their recorded Receipt digests. Filtered history only shows explicitly referenced filenames. The report contains sensitive metadata and selected aggregate results; review before sharing.");
 const status=el("p","Inspect retained evidence to begin.");status.setAttribute("role","status");status.id="ds49-status";panel.append(intro);
 const actions=el("div");actions.className="ds49-actions";const inspect=el("button","Inspect retained evidence"),preview=el("button","Preview report scope"),publish=el("button","Generate and save Data Story"),cancel=el("button","Cancel"),download=el("button","Download saved HTML");
 for(const b of [inspect,preview,publish,cancel,download])b.type="button";publish.className="primary";download.hidden=true;actions.append(inspect,preview,publish,cancel,download);panel.append(actions,status);const form=el("div");panel.append(form);
 const grid=el("div");grid.className="ds49-grid";
 function field(parent,label,tag="input"){const l=el("label");l.className="field";l.append(el("span",label));const input=el(tag);l.append(input);parent.append(l);return input}
 const title=field(grid,"Report title");title.value="Data Story — "+target.handle.name;title.maxLength=200;
 const period=field(grid,"Reporting period","select");for(const [value,label] of [["all","Entire Suitcase history"],["session","Current certified session"],["custom","Custom UTC period"]]){const opt=el("option",label);opt.value=value;period.append(opt)}
 const from=field(grid,"From date/time (UTC)");from.type="datetime-local";from.step="60";
 const to=field(grid,"To date/time (UTC)");to.type="datetime-local";to.step="60";
 const people=field(grid,"Certifier IDs (none selected = All)","select");people.multiple=true;
 const projects=field(grid,"Project IDs (none selected = All)","select");projects.multiple=true;
 const certificates=field(grid,"Certificate IDs (none selected = All)","select");certificates.multiple=true;form.append(grid);
 function group(label){const f=el("fieldset");f.append(el("legend",label));const body=el("div");f.append(body);form.append(f);return body}
 function check(parent,label,checked=false){const l=el("label");l.className="ds49-check";const input=el("input");input.type="checkbox";input.checked=checked;l.append(input,document.createTextNode(label));parent.append(l);return input}
 const sec=group("Include report sections");sec.className="ds49-grid";const sections=new Map();for(const [id,label] of D.sections){const input=check(sec,label,id==="overview"||!["findings","charts","fingerprints"].includes(id));if(id==="overview")input.disabled=true;sections.set(id,input)}
 const special=group("Current snapshots (explicit opt-in for filtered reports)");const currentInventory=check(special,"Include complete current inventory and manifest filename matches outside the historical scope"),currentDictionary=check(special,"Include all retained current dictionary versions outside the historical scope");
 const manifests=group("Fingerprint manifest CSVs (choose explicit files)");manifests.className="ds49-list";
 const evidence=group("Selected supporting evidence (Work Order text, retained findings and graphics)");evidence.className="ds49-list";
 const narrative=group("Author narrative (optional)");const narrFields=new Map();for(const k of ["Research purpose and questions","Rationale and methods","Decisions and observations","Interpretation","Limitations and known gaps","Conclusions and next steps"]){const input=field(narrative,k,"textarea");input.maxLength=20000;narrFields.set(k,input)}
 const result=el("pre");result.hidden=true;panel.append(result);
 let manifestControls=new Map(),evidenceControls=new Map(),saved=null;
 function sync(){let busy=s.run;inspect.disabled=busy;preview.disabled=busy||!s.cat;publish.disabled=busy||!s.prepared;cancel.disabled=!busy||s.commit;for(const x of form.querySelectorAll("input,select,textarea,button"))x.disabled=busy||x===sections.get("overview");from.disabled=to.disabled=busy||period.value!=="custom";download.hidden=!saved;download.disabled=busy}
 function invalidate(){s.prepared=null;result.hidden=true;sync()}
 form.addEventListener("input",invalidate);form.addEventListener("change",invalidate);
 function options(){const sel=x=>Array.from(x.selectedOptions).map(o=>o.value);return {title:title.value.trim()||"Data Story",suitcaseName:target.handle.name,period:period.value,from:from.value,to:to.value,certifiers:sel(people),projects:sel(projects),certificates:sel(certificates),sections:[...sections].filter(([,c])=>c.checked).map(([k])=>k),currentInventory:currentInventory.checked,currentDictionary:currentDictionary.checked,manifests:[...manifestControls].filter(([,c])=>c.checked).map(([k])=>k),evidence:[...evidenceControls].filter(([,c])=>c.checked).map(([k])=>k),narrative:Object.fromEntries([...narrFields].map(([k,v])=>[k,v.value]))}}
 function guard(){D.guard(s.controller?.signal);if(state!==s||suitcase!==target||view!=="DS-DATASTORY")throw new DOMException("Suitcase or view changed","AbortError")}
 async function operate(fn){
  if(s.run||!can())return;s.run=true;s.commit=false;s.controller=new AbortController();certBusy=true;updateSuitcaseChrome();sync();
  // Disable other workspace navigation while the preview or commit owns the session.
  render();
  try{await fn()}catch(err){status.textContent=err.name==="AbortError"?"Cancelled — no complete report published.": "Data Story refused: "+err.message;appendLog("[DS-DATASTORY] "+status.textContent)}
  finally{s.run=false;s.commit=false;s.controller=null;certBusy=false;updateSuitcaseChrome();if(state===s)sync();render()}
 }
 inspect.onclick=()=>operate(async()=>{
  s.cat=null;s.prepared=null;result.hidden=true;status.textContent="Capturing inventory and retained Certificate/Receipt catalogue…";s.active=await DS47UI.verify(target.handle);guard();
  s.snapshot=await D.snapshot(target.handle,{signal:s.controller.signal,progress:(m,n)=>status.textContent=m+" ("+n.toLocaleString()+" metadata bytes)"});
  // Reject unexpected active markup before the inherited exact canonical certificate parser.
  const parse=(n,raw)=>{if(/<(?:script|img|iframe|object|embed|link|base|svg|math|audio|video|source|input)\b|\bon\w+\s*=/i.test(raw.replace(/&(?:amp|lt|gt|quot|#39);/g,"")))throw Error("Unsupported Certificate markup");return cp040ParseCertificate(n,raw)};
  s.cat=await D.catalogue(s.snapshot,parse,id);guard();
  people.replaceChildren();projects.replaceChildren();certificates.replaceChildren();for(const v of [...new Set(s.cat.certs.map(c=>c.projectId).filter(Boolean))].sort()){const op=el("option",v);op.value=v;projects.append(op)}for(const v of [...new Set(s.cat.certs.map(c=>c.certifierId).filter(Boolean))].sort()){const op=el("option",v);op.value=v;people.append(op)}
  for(const c of s.cat.certs.sort((a,b)=>a.ms-b.ms||a.name.localeCompare(b.name))){const op=el("option",c.iso+" | "+(c.certifierId||"Legacy")+" | Project: "+(c.projectId||"Unspecified")+" | "+c.id);op.value=c.id;certificates.append(op)}
  manifests.replaceChildren();manifestControls=new Map();
  const names=[...s.snapshot.inventory.keys()].sort();const candidates=names.filter(D.manifestName);for(const n of candidates)manifestControls.set(n,check(manifests,n,candidates.length===1));
  if(!candidates.length)manifests.append(el("p","No conventionally named Fingerprint.csv manifest found. Choose a renamed CSV explicitly below."));
  const other=field(manifests,"Other explicitly selected CSV","select");const blank=el("option","Choose a CSV…");blank.value="";other.append(blank);for(const n of names.filter(n=>/\.csv$/i.test(n)&&!n.startsWith("__DS__")&&!manifestControls.has(n))){const op=el("option",n);op.value=n;other.append(op)}
  const add=el("button","Add selected manifest");add.type="button";add.onclick=()=>{if(other.value&&!manifestControls.has(other.value)){manifestControls.set(other.value,check(manifests,other.value,true));invalidate()}};manifests.append(add);
  evidence.replaceChildren();evidenceControls=new Map();
  for(const n of names.filter(n=>/^__DS__WORK__/.test(n)||/^__DS__(FDS|DSC)__/.test(n)))evidenceControls.set(n,check(evidence,n,true));
  if(!evidenceControls.size)evidence.append(el("p","No conventionally named analytical outputs or Work Orders retained."));
  status.textContent=s.cat.certs.length+" Certificate records; "+s.cat.receipts.length+" Receipt records; "+s.cat.issues.length+" catalogue exceptions; "+s.snapshot.inventory.size+" files. Select report scope and evidence.";
 });
 preview.onclick=()=>operate(async()=>{
  s.prepared=null;result.hidden=true;const opt=options();const active=await DS47UI.verify(target.handle);if(active.certificateName!==s.active.certificateName||active.certificateSha256!==s.active.certificateSha256)throw Error("Active Certificate changed; inspect again");
  // Refresh the cancellation signal without changing the inventory cutoff.
  s.snapshot.setSignal?.(s.controller.signal);
  guard();const utc=new Date(),filename=createName("DSTR","html",utc);status.textContent="Assembling the selected retained evidence…";
  const built=await D.assemble(s.snapshot,s.cat,opt,active,{filename,utc:utc.toISOString()});guard();await s.snapshot.recheck();guard();
  s.prepared={built,opt,active,filename};result.hidden=false;result.textContent=JSON.stringify({title:opt.title,scope:built.meta.scope,sections:built.meta.sections,manifestSelections:built.meta.manifests,currentInventory:built.meta.currentInventory,currentDictionary:built.meta.currentDictionary,directory:built.meta.directory,counts:built.meta.counts,exactOutputBytes:built.bytes.length,metadataBytesRead:built.meta.metadataBytesRead,selectedEvidence:built.meta.evidence,limitations:built.issues},null,2);
  status.textContent="Preview ready: "+built.bytes.length.toLocaleString()+" HTML bytes. Review scope, evidence and disclosure before saving.";
 });
 publish.onclick=()=>operate(async()=>{
  const p=s.prepared;if(!p)throw Error("Preview the report first");s.snapshot.setSignal?.(s.controller.signal);guard();await s.snapshot.recheck();guard();const started=new Date().toISOString(),clock=performance.now(),receiptName=createName("RCPT","txt");
  const a=await D.publish(target.handle,{filename:p.filename,receiptName,bytes:p.built.bytes,meta:p.built.meta,active:p.active,signal:s.controller.signal,verify:()=>{guard();return DS47UI.verify(target.handle)},progress:m=>{s.commit=true;cancel.disabled=true;status.textContent=m},idCheck:id,makeReceipt:(name,utc,sha,n,meta,active)=>"RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "+JSON.stringify(name)+"\nRECEIPT_UTC: "+utc+"\nOPERATION: GENERATE DATA STORY\nRUN_STARTED_UTC: "+started+"\nRUN_FINISHED_UTC: "+new Date().toISOString()+"\nRESULT: SUCCESS\nOUTPUT_FILENAME: "+JSON.stringify(p.filename)+"\nOUTPUT_SHA256: "+sha+"\nREPORT_SCHEMA_VERSION: 1\nREPORT_SCOPE: "+JSON.stringify(meta)+"\n"+DS47.receiptEvidence(active,{elapsedMs:Math.round(performance.now()-clock),outputBytes:n,metadataBytesRead:meta.metadataBytesRead})});
  saved={name:a.filename,bytes:p.built.bytes};s.prepared=null;s.cat=null;status.textContent="Saved "+a.filename+" and "+a.receiptName+". New HTML SHA-256: "+a.sha;appendLog("[DS-DATASTORY] COMMITTED · "+a.filename+" · Receipt "+a.receiptName);
  // Do not call scanSuitcase here: that legacy directory refresh may inspect source/column content.
  // Retained metadata-only report generation never calls that analysis path.
  for(const n of [a.filename,a.receiptName]){const f=await(await target.handle.getFileHandle(n)).getFile();target.files.push({name:n,type:cp026Class(n),size:f.size,modified:f.lastModified,...(n===a.receiptName?{rcpText:new TextDecoder().decode(a.receiptBytes)}:{})})}
  target.files.sort((a,b)=>a.name.localeCompare(b.name));
 });
 cancel.onclick=()=>{if(!s.commit)s.controller?.abort()};
 download.onclick=()=>{if(!saved)return;const u=URL.createObjectURL(new Blob([saved.bytes],{type:"text/html;charset=utf-8"}));const a=el("a");a.href=u;a.download=saved.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000)};
 sync();
}
})();
