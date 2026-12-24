/* Build 49 — local, bounded, read-only evidence assembly; publication adapters are separate. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.DS49=api})(globalThis,function(){
"use strict";
const sections=[["overview","Overview"],["certification","Certification"],["inventory","Suitcase Inventory"],["directory","Directory History"],["sources","Data Sources"],["dictionary","Data Dictionary"],["lineage","Data Lineage"],["orders","Work Orders"],["history","Execution History"],["findings","Analytical Findings"],["charts","Visualizations"],["fingerprints","Recorded File Fingerprints"],["narrative","Research Narrative"]];
const LIMIT={files:30000,metadata:16*1024*1024,total:64*1024*1024,output:64*1024*1024,chart:8*1024*1024,rows:200000};
const encoder=new TextEncoder(), decoder=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true});
const cmp=(a,b)=>a<b?-1:a>b?1:0, byTime=(a,b)=>a.ms-b.ms||cmp(a.name,b.name);
const safeName=n=>typeof n==="string"&&n.length>0&&n.length<=1024&&n!=="."&&n!==".."&&!/[\/\\\x00]/.test(n);
const e=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const guard=signal=>{if(signal?.aborted)throw new DOMException("Data Story cancelled","AbortError")};
const fail=m=>{throw Error(m)};
const manifestName=n=>/^Fingerprint(?:[ _-][^/\\]*)?\.csv$/i.test(n);
function identity(name){
 const m=/^__DS__([A-Z]{3,4})__(\d{8}T\d{9}Z)__([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})(?:__(HISTOGRAM|BOXPLOT))?\.([a-z0-9]+)$/.exec(name);
 if(!m)return null;
 const t=m[2],iso=t.slice(0,4)+"-"+t.slice(4,6)+"-"+t.slice(6,8)+"T"+t.slice(9,11)+":"+t.slice(11,13)+":"+t.slice(13,15)+"."+t.slice(15,18)+"Z",ms=Date.parse(iso);
 if(!Number.isFinite(ms)||new Date(ms).toISOString()!==iso)return null;
 const cls=({CER:"CERT",RCP:"RCPT",MAP:"SMAP",WKO:"WORK",COL:"COLM",RID:"SRID",MSK:"MASK",CAT:"CATL"})[m[1]]||m[1];
 return {name,cls,iso,ms,id:t+"__"+m[3],ext:m[5]};
}
function csv(s){
 if(typeof s!=="string")fail("CSV text required");
 if(s.charCodeAt(0)===0xfeff)s=s.slice(1);
 let rows=[], row=[], value="", state=0;
 const field=()=>{row.push(value);value="";state=0;if(row.length>16390)fail("CSV column limit exceeded")};
 const line=()=>{field();rows.push(row);row=[];if(rows.length>LIMIT.rows)fail("CSV row limit exceeded")};
 for(let i=0;i<s.length;i++){
  const c=s[i];if(state===2){if(c==='"')state=3;else value+=c;continue}
  if(state===3&&c==='"'){value+='"';state=2;continue}
  if(c===","){field();continue}
  if(c==="\n"||c==="\r"){if(c==="\r"){if(s[i+1]!=="\n")fail("Invalid CSV line ending");i++}line();continue}
  if(state===3||c==='"'&&state!==0)fail("Malformed CSV field");
  if(c==='"')state=2;else{state=1;value+=c}
 }
 if(state===2)fail("Unterminated CSV quote");if(state||row.length||value)line();
 return rows;
}
function fingerprints(text,inventory){
 const rows=csv(text),result={matched:[],unmatched:0,malformed:0,ambiguous:0};
 const header=rows.shift();if(header?.length!==2||header[0]!=="Filename"||header[1]!=="SHA-256")fail("Expected exactly Filename,SHA-256");
 const counts=new Map();for(const row of rows)if(row.length)counts.set(row[0],(counts.get(row[0])||0)+1);
 for(const row of rows){const [filename,digest]=row;if(row.length!==2||!safeName(filename)||! /^[0-9a-fA-F]{64}$/.test(digest)){result.malformed++;continue}
  if(counts.get(filename)!==1){result.ambiguous++;continue}
  if(!inventory.has(filename)){result.unmatched++;continue}
  result.matched.push({filename,digest});
 }
 return result;
}
function minute(s,last=false){
 if(typeof s!=="string"||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s)||s.slice(0,4)==="0000")fail("Enter UTC date and 24-hour time to minute precision");
 const iso=s+":00.000Z",ms=Date.parse(iso);if(!Number.isFinite(ms)||new Date(ms).toISOString()!==iso)fail("Invalid Gregorian UTC minute");
 return ms+(last?59999:0);
}
function scope(options,active){
 let lo=-Infinity,hi=Infinity;const period=options.period||"all",ids=[...new Set(options.certificates||[])],people=[...new Set(options.certifiers||[])],projects=[...new Set(options.projects||[])];
 if(!Array.isArray(options.projects??[])||projects.some(p=>typeof p!=="string"||!p||Array.from(p).length>150))fail("Invalid Project ID filter");
 if(!["all","session","custom"].includes(period))fail("Invalid reporting period");
 if(period==="custom"){lo=minute(options.from);hi=minute(options.to,true);if(lo>hi)fail("From must not follow To")}
 if(period==="session"&&!active?.certificateId)fail("No active certified session");
 const identityFiltered=period==="session"||ids.length>0||people.length>0||projects.length>0;
 const allowed=c=>!!c&&(!ids.length||ids.includes(c.id))&&(!people.length||people.includes(c.certifierId))&&(!projects.length||projects.includes(c.projectId))&&(period!=="session"||active.certificateId===c.id);
 return {period,lo,hi,ids,people,projects,identityFiltered,filtered:period!=="all"||identityFiltered,allowed,description:{period,from:period==="custom"?new Date(lo).toISOString():null,to:period==="custom"?new Date(hi).toISOString():null,certifiers:people,projects,certificates:ids,activeCertificateId:period==="session"?active.certificateId:null}};
}
function receipt(name,raw,identify=identity){
 const id=identify(name);if(!id||id.cls!=="RCPT"||id.ext!=="txt")fail("Invalid Receipt identity");
 const fields=Object.create(null);
 for(const line of raw.split(/\r?\n/)){if(!line)continue;const m=/^([A-Z0-9_]+): (.*)$/.exec(line);if(!m||Object.hasOwn(fields,m[1]))fail("Invalid or duplicate Receipt field");let value=m[2];if(/^[\["{]/.test(value)||value==="null"||value==="true"||value==="false"){try{value=JSON.parse(value)}catch{fail("Invalid structured Receipt field "+m[1])}}fields[m[1]]=value}
 if(fields.RECEIPT_VERSION!=="1"||fields.RECEIPT_FILENAME!==name||fields.RECEIPT_UTC!==id.iso||typeof fields.OPERATION!=="string"||typeof fields.RESULT!=="string")fail("Receipt identity or version differs");
 return {...id,fields};
}
function resolve(r,certs){
 const f=r.fields,keys=["DS47_CERTIFICATE_ID","DS47_CERTIFICATE_FILENAME","DS47_CERTIFIER_ID","DS47_CERTIFICATE_SHA256"];
 if(keys.every(k=>!Object.hasOwn(f,k)))return {...r,link:"Legacy / unlinked",certificate:null};
 const c=certs.get(f.DS47_CERTIFICATE_FILENAME);
 if(!c||c.id!==f.DS47_CERTIFICATE_ID||c.certifierId!==f.DS47_CERTIFIER_ID||! /^[a-f0-9]{64}$/.test(f.DS47_CERTIFICATE_SHA256)||f.SUITCASE_CERTIFICATE&&f.SUITCASE_CERTIFICATE!==c.name)return {...r,link:"Unresolved / contradictory reference",certificate:null};
 return {...r,link:"Recorded Certificate reference resolved; digest not recomputed",certificate:c};
}
const walk=(v,fn)=>{if(typeof v==="string")fn(v);else if(Array.isArray(v))v.forEach(x=>walk(x,fn));else if(v&&typeof v==="object")Object.values(v).forEach(x=>walk(x,fn))};
function referenceNames(f,inventory){const out=new Set();walk(f,v=>{if(safeName(v)&&(inventory.has(v)||identity(v)))out.add(v)});return out}
function chooseRecords(certs,receipts,s){
 const included=receipts.filter(r=>r.ms>=s.lo&&r.ms<=s.hi&&(!s.identityFiltered||s.allowed(r.certificate))).sort(byTime);
 const linked=new Set(included.map(r=>r.certificate?.name).filter(Boolean));
 const includedCerts=certs.filter(c=>linked.has(c.name)||s.allowed(c)&&c.ms>=s.lo&&c.ms<=s.hi).sort(byTime);
 return {included,includedCerts,excluded:receipts.length-included.length,projectExcluded:s.projects.length?receipts.filter(r=>r.ms>=s.lo&&r.ms<=s.hi&&(!r.certificate?.projectId||!s.projects.includes(r.certificate.projectId))).length:0,projectUnspecified:s.projects.length?receipts.filter(r=>r.ms>=s.lo&&r.ms<=s.hi&&r.certificate&&!r.certificate.projectId).length:0,projectUnresolved:s.projects.length?receipts.filter(r=>r.ms>=s.lo&&r.ms<=s.hi&&!r.certificate).length:0,legacy:receipts.filter(r=>r.link==="Legacy / unlinked").length,unresolved:receipts.filter(r=>r.link.startsWith("Unresolved")).length};
}
function png(bytes){
 const sig=[137,80,78,71,13,10,26,10];if(bytes.length<33||sig.some((v,i)=>bytes[i]!==v))fail("Invalid PNG signature");
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(d.getUint32(8)!==13||d.getUint32(12)!==0x49484452)fail("Missing PNG IHDR");
 const w=d.getUint32(16),h=d.getUint32(20);if(!w||!h||w>8192||h>8192||w*h>16000000)fail("PNG pixel limit exceeded");
 let pos=8,seenEnd=false;while(pos+12<=bytes.length){const n=d.getUint32(pos),type=d.getUint32(pos+4);if(n>bytes.length-pos-12)fail("Truncated PNG");pos+=12+n;if(type===0x49454e44){if(n!==0||pos!==bytes.length)fail("Invalid PNG end");seenEnd=true;break}}
 if(!seenEnd)fail("Missing PNG end");
 let b64="";for(let i=0;i<bytes.length;i+=24576)b64+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)));
 return "data:image/png;base64,"+b64;
}
async function snapshot(dir,{signal,progress=()=>{}}={}){
 if(dir?.kind!=="directory")fail("Choose a Personal Suitcase");const inventory=new Map(),handles=new Map();
 for await(const [name,h] of dir.entries()){
  guard(signal);if(h.kind!=="file")continue;if(!safeName(name)||inventory.has(name))fail("Invalid or duplicate inventory filename");if(inventory.size>=LIMIT.files)fail("Inventory exceeds 30,000 files");
  const f=await h.getFile();inventory.set(name,{name,size:f.size,modified:f.lastModified,type:identity(name)?.cls||(name.endsWith(".csv")?"CSV (unclassified)":"Unknown")});handles.set(name,h);
 }
 const cutoff=new Date().toISOString(),cache=new Map();let bytesRead=0;
 async function read(name,limit=LIMIT.metadata,asBytes=false){
  guard(signal);if(!inventory.has(name))fail("Referenced file missing: "+name);
  if(!cache.has(name)){const prior=inventory.get(name),h=await dir.getFileHandle(name);if(!await h.isSameEntry(handles.get(name)))fail("Evidence handle changed: "+name);const f=await h.getFile();
   if(f.size!==prior.size||f.lastModified!==prior.modified)fail("Evidence changed since snapshot: "+name);
   if(f.size>limit||bytesRead+f.size>LIMIT.total)fail("Evidence read limit exceeded: "+name);
   const bytes=new Uint8Array(await f.arrayBuffer());guard(signal);if(bytes.length!==f.size)fail("Incomplete metadata read: "+name);bytesRead+=bytes.length;cache.set(name,bytes);progress("Read "+name,bytesRead);
  }
  const b=cache.get(name);if(b.length>limit)fail("Evidence exceeds file limit");return asBytes?b:decoder.decode(b);
 }
 async function recheck(){for(const name of cache.keys()){guard(signal);const p=inventory.get(name),h=await dir.getFileHandle(name),f=await h.getFile();if(!await h.isSameEntry(handles.get(name))||f.size!==p.size||f.lastModified!==p.modified)fail("Evidence changed before publication: "+name)}}
 return {inventory,cutoff,read,recheck,setSignal(next){signal=next},get bytesRead(){return bytesRead}};
}
async function catalogue(snap,parseCert,identify=identity){
 let certs=[],receipts=[],issues=[];
 for(const item of [...snap.inventory.values()].sort((a,b)=>cmp(a.name,b.name))){
  const id=identify(item.name);if(!id||!["CERT","RCPT"].includes(id.cls)){
   if(/^__DS__(?:CERT|CER|RCPT|RCP)__/.test(item.name))issues.push("Malformed evidence identity: "+item.name);continue;
  }
  try{if(id.cls==="CERT"){const text=await snap.read(item.name,100000),c=parseCert(item.name,text);certs.push({...id,...c})}
   else receipts.push(receipt(item.name,await snap.read(item.name),identify));
  }catch(err){if(err.name==="AbortError")throw err;issues.push("Unavailable or unsupported "+id.cls+": "+item.name+" ("+err.message+")")}
 }
 const idCounts=new Map();for(const c of certs)idCounts.set(c.id,(idCounts.get(c.id)||0)+1);
 const valid=certs.filter(c=>idCounts.get(c.id)===1);if(valid.length!==certs.length)issues.push("Duplicate Certificate identities excluded: "+(certs.length-valid.length));
 const index=new Map(valid.map(c=>[c.name,c]));return {certs:valid,receipts:receipts.map(r=>resolve(r,index)),issues};
}
const selected=(o,k)=>o.sections.includes(k)||k==="overview";
const safeText=v=>typeof v==="string"?v:JSON.stringify(v,null,2);
const val=v=>e(v===undefined||v===null?"Not recorded":safeText(v));
function table(headers,rows){return rows.length?'<div class="tablewrap"><table><thead><tr>'+headers.map(h=>"<th scope=\"col\">"+e(h)+"</th>").join("")+"</tr></thead><tbody>"+rows.map(r=>"<tr>"+r.map(c=>"<td>"+val(c)+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>":'<p class="muted">No selected retained records available.</p>'}
const p=s=>"<p>"+e(s)+"</p>";
const details=(title,body,open=false,anchor="")=>'<details'+(open?" open":"")+(anchor?' id="'+e(anchor)+'"':"")+'><summary>'+e(title)+'</summary>'+body+'</details>';
const fields=f=>table(["Recorded field","Value"],Object.entries(f));
const refId=(prefix,i)=>prefix+"-"+(i+1);
const absent='<p class="muted">No eligible retained evidence. Nothing was recomputed.</p>';
function mapRows(text){
 const a=csv(text),h=a.shift()?.join(",");
 if(h==="store_alias,rid_filename,rid_alias,source_filename,source_column_number,source_header,alias,column_filename"&&a.every(r=>r.length===8))return {kind:"store",rows:a};
 if(h==="wko_status,wko_alias,wko_filename"&&a.every(r=>r.length===3))return {kind:"orders",rows:a};
 fail("Unsupported SMAP schema");
}
function outputs(r){return ["FREQUENCY DISTRIBUTIONS","DESCRIBE COLUMN","GROUPED DESCRIBE COLUMN"].includes(r.fields.OPERATION)&&Array.isArray(r.fields.OUTPUTS)?r.fields.OUTPUTS.filter(o=>o&&safeName(o.filename)&&/^__DS__(FDS|DSC)__/.test(o.filename)&&/\.(csv|svg|png)$/.test(o.filename)):[]}
const CSS=`
:root{--bg:#0b0910;--panel:#141019;--raised:#1b1524;--line:#352942;--text:#eee8f4;--muted:#a69ab6;--purple:#c4a0ff;--accent:#8052ce;--green:#8ddcb5;color-scheme:dark;scroll-padding-top:20px}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.6 'Segoe UI',system-ui,sans-serif}a{color:var(--purple);overflow-wrap:anywhere}a:focus-visible,button:focus-visible,summary:focus-visible,input:focus-visible{outline:3px solid var(--purple);outline-offset:3px}
.shell{display:grid;grid-template-columns:265px minmax(0,1fr);min-height:100vh}aside{position:sticky;top:0;align-self:start;height:100vh;overflow:auto;padding:22px 16px;background:var(--panel);border-right:1px solid var(--line)}.brand{color:var(--purple);font-size:19px;font-weight:750;letter-spacing:-.45px;line-height:1.25}.brand small{display:block;color:var(--text);font-size:14px;font-weight:500;letter-spacing:0;margin-top:4px}nav a{display:block;padding:7px 10px;text-decoration:none;border-radius:5px}nav a:hover,nav a:focus-visible{background:var(--raised)}nav details{padding:0;margin:0;border:0}nav details a{padding-left:20px}main{min-width:0;margin:0 auto;width:min(1100px,100%);padding:30px 36px 80px}h1{font-size:clamp(27px,4vw,42px);line-height:1.13;letter-spacing:-.8px;margin:12px 0}h2{font-size:27px;color:var(--purple);margin:0 0 14px}h3{font-size:18px;margin:20px 0 8px}section{padding:25px 0;border-bottom:1px solid var(--line);scroll-margin:18px;overflow-wrap:anywhere}section:first-of-type{padding-top:0}.muted{color:var(--muted)}.notice{border-left:3px solid var(--purple);background:var(--raised);padding:12px 15px;margin:16px 0}details{border:1px solid var(--line);border-radius:6px;margin:10px 0;padding:9px 12px}summary{cursor:pointer;color:var(--purple);font-weight:650;overflow-wrap:anywhere}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.5 Consolas,monospace;padding:12px;background:var(--raised);border-radius:6px}td{white-space:pre-wrap;overflow-wrap:anywhere;vertical-align:top}td,th{border-bottom:1px solid var(--line);padding:8px 10px;text-align:left}th{color:var(--purple);background:var(--raised)}table{border-collapse:collapse;width:100%;font-size:13px;table-layout:auto}.tablewrap{max-width:100%;overflow-x:auto}figure{margin:14px 0;padding:14px;background:var(--panel);border:1px solid var(--line);border-radius:8px}figure img{display:block;max-width:100%;height:auto;background:white;margin:auto}figcaption{margin:10px 0 0;overflow-wrap:anywhere}.prose{white-space:pre-wrap;overflow-wrap:anywhere}.tools{display:flex;flex-wrap:wrap;gap:7px;margin:16px 0}button,input{font:inherit;padding:7px 10px;border-radius:5px;background:var(--raised);color:var(--text);border:1px solid var(--line)}button{cursor:pointer}input{max-width:100%;width:100%}.print-section{margin-bottom:10px}.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.metric{padding:13px;border:1px solid var(--line);background:var(--panel);border-radius:8px}.metric strong{display:block;font-size:24px;color:var(--purple)}.skip{position:absolute;left:-9999px}.skip:focus{left:10px;top:10px;z-index:10;background:var(--panel);padding:12px}nav>a[aria-current=true]{background:var(--raised)}[hidden]{display:none!important}
@media(max-width:760px){.shell{display:block}aside{position:relative;height:auto;border-right:0;border-bottom:1px solid var(--line)}main{padding:20px 15px 60px}.brand small{display:inline;margin-left:8px}nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:2px}nav details{grid-column:1/-1}td,th{padding:5px}table{font-size:12px}}
@media print{:root{color-scheme:light}body{background:white;color:#111;font-size:11pt}aside,.tools,.print-section,.skip{display:none!important}.shell{display:block}main{padding:0;width:100%}section{border:0;break-before:page;padding:0;overflow-wrap:anywhere}section:first-of-type{break-before:auto}h1,h2,h3,th,summary,a{color:#352942}details{border:0;padding:0}details:not([open])>:not(summary){display:block!important}details::details-content{content-visibility:visible!important}.tablewrap{overflow:visible}table{font-size:9pt}thead{display:table-header-group}tr,figure{break-inside:avoid}th,td{border-color:#bbb}pre,.notice,.metric,th,figure{background:#fff;color:#111}body.print-one section:not(.current-print){display:none!important}body.print-one .current-print{break-before:auto}.muted{color:#555}}
`;
const SCRIPT=`(()=>{"use strict";const qs=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));const sections=all("main section"),links=all("nav a");function target(){const id=location.hash.slice(1),el=document.getElementById(id);if(!el)return;let n=el;while(n){if(n.tagName==="DETAILS")n.open=true;n=n.parentElement}links.forEach(a=>a.setAttribute("aria-current",a.hash===location.hash?"true":"false"))}window.addEventListener("hashchange",target);target();qs("#search").addEventListener("input",e=>{const q=e.target.value.toLowerCase();let count=0;for(const s of sections){const match=!q||s.textContent.toLowerCase().includes(q);s.hidden=!match;if(match)count++;if(match&&q)Array.from(s.querySelectorAll("details")).forEach(d=>{if(d.textContent.toLowerCase().includes(q))d.open=true})}qs("#search-status").textContent=count+" sections visible"});let before=[];function print(one){qs("#search").value="";qs("#search").dispatchEvent(new Event("input"));document.body.classList.toggle("print-one",!!one);if(one)one.classList.add("current-print");window.print()}all("[data-print]").forEach(b=>b.onclick=()=>print(b.closest("section")));qs("#print-all").onclick=()=>print(null);window.addEventListener("beforeprint",()=>{sections.forEach(s=>s.hidden=false);before=all("main details").filter(d=>!d.open);before.forEach(d=>d.open=true)});window.addEventListener("afterprint",()=>{before.forEach(d=>d.open=false);document.body.classList.remove("print-one");all(".current-print").forEach(s=>s.classList.remove("current-print"))});all(".requires-js").forEach(x=>x.hidden=false)})();`;
function page(title,meta,bodies,navGroups){
 const shown=sections.filter(([id])=>Object.hasOwn(bodies,id));
 const nav=shown.map(([id,label])=>navGroups[id]?.length?'<details open><summary><a href="#'+id+'">'+e(label)+'</a></summary>'+navGroups[id].map(([k,v])=>'<a href="#'+e(k)+'">'+e(v)+'</a>').join("")+"</details>":'<a href="#'+id+'">'+e(label)+'</a>').join("");
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+e(title)+' | DS-DATASTORY</title><style>'+CSS+'</style></head><body><a class="skip" href="#overview">Skip to report</a><div class="shell"><aside><div class="brand">Red5Sorcery<small>Data Sculptor / Data Story</small></div><div class="tools requires-js" hidden><label for="search">Search report</label><input id="search" type="search" placeholder="Search included evidence"><span id="search-status" role="status"></span><button id="print-all">Print entire report</button></div><nav aria-label="Report navigation">'+nav+'</nav></aside><main>'+shown.map(([id,label])=>'<section id="'+id+'"><button class="print-section requires-js" data-print hidden>Print this section</button>'+(id==="overview"?'<p class="muted">DS-DATASTORY / Build 64</p><h1>'+e(title)+'</h1>':'<h2>'+e(label)+'</h2>')+bodies[id]+"</section>").join("")+'</main></div><script type="application/json" id="report-metadata">'+JSON.stringify(meta).replace(/</g,"\\u003c").replace(/>/g,"\\u003e").replace(/&/g,"\\u0026")+'</scr'+'ipt><script>'+SCRIPT+'</scr'+'ipt></body></html>';
}

// SDIR evidence is parsed as inert JSON, never executed. Only successful publications
// selected by the existing Receipt / Certificate scope may contribute annotations.
// A filtered report never reads out-of-scope SDIRs or the contents of their prior links.
const directoryCore=()=>typeof module==="object"&&module.exports?require("./directory-core.js"):globalThis.DS51;
const digestHex=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("");
const dirHeaders=["Description 1","Description 2","Highlight Colour","Text Colour","Tags"];
const dirValues=m=>[m?.description1||"",m?.description2||"",m?.highlight||"",m?.text||"",m?.tags?.join(", ")||""];
const dirObservation=f=>Number.isFinite(f.modified)&&Math.abs(f.modified)<=8640000000000000?new Date(f.modified).toISOString():"Unavailable";
function directoryDelta(before,after,allow=()=>true){
 const rows=[],counts={added:0,modified:0,removed:0,unchanged:0};
 const C=directoryCore();
 for(const name of [...new Set([...before.keys(),...after.keys()])].sort(cmp)){
  if(!allow(name))continue;
  const a=before.get(name),b=after.get(name),status=!a?"added":!b?"removed":C.equal(a,b)?"unchanged":"modified";
  counts[status]++;
  if(status!=="unchanged")rows.push([name,status,a?.size??"",a?dirObservation(a):"",b?.size??"",b?dirObservation(b):""]);
 }
 return {rows,counts};
}
async function directoryEvidence(snap,cat,rec,s,refs,use,issues){
 const C=directoryCore(),valid=[],all=snap.inventory;
 const publication=x=>x.fields.OPERATION==="EXPORT SUITCASE DIRECTORY"&&x.fields.RESULT==="SUCCESS"&&C.sdirId(x.fields.OUTPUT_FILENAME,identity);
 const claims=new Map();
 // Count duplicate claims across the catalogue, but never expose out-of-scope names.
 for(const x of cat.receipts){if(!publication(x))continue;const a=claims.get(x.fields.OUTPUT_FILENAME)||[];a.push(x);claims.set(x.fields.OUTPUT_FILENAME,a)}
 const eligible=rec.filter(x=>publication(x)),eligibleReceipts=new Set(eligible.map(x=>x.name)),certificateDigests=new Map();
 const names=[...new Set(eligible.map(x=>x.fields.OUTPUT_FILENAME))].sort(cmp);
 const missingOrUnlinked=!s.filtered?[...all.keys()].filter(n=>C.sdirId(n,identity)&&!claims.has(n)).sort(cmp):[];
 const result={valid,latest:null,status:"No eligible validated SDIR.",candidates:names.length,observations:0,resourceOmitted:0,excluded:0,unlinked:missingOrUnlinked.length};
 if(missingOrUnlinked.length)issues.push("SDIR: "+missingOrUnlinked.length+" retained canonical snapshots have no successful publication Receipt; excluded.");
 // No SDIR-count ceiling: process each eligible publication in canonical name order,
 // retaining only history within the actual metadata-byte and observation budgets.
 const boundedRead=async(n,limit)=>{const before=issues.length,bytes=await use(n,limit,true);if(bytes===null&&issues.slice(before).some(x=>/Evidence read limit exceeded|exceeds file limit/.test(x)))result.resourceOmitted++;return bytes};
 for(let i=0;i<names.length;i++){
  const n=names[i];
  try{
   const linked=claims.get(n);
   if(linked.length!==1)fail("SDIR publication Receipt is not unique");
   const r=linked[0],c=r.certificate;
   if(!c||!s.allowed(c)||!eligibleReceipts.has(r.name))fail("SDIR Certificate reference unresolved or outside scope");
   const f=r.fields;
   if(f.SDIR_SCHEMA_VERSION!=="1"||! /^[a-f0-9]{64}$/.test(f.OUTPUT_SHA256))fail("Missing or invalid SDIR schema/digest");
   const bytes=await boundedRead(n,LIMIT.total);if(bytes===null){result.excluded++;continue}
   if(await digestHex(bytes)!==f.OUTPUT_SHA256)fail("SDIR digest differs from retained Receipt");
   const parsed=C.parse(decoder.decode(bytes),n),m=parsed.manifest;
   if(m.receipt!==r.name||m.certificate!==c.name||m.prior!==f.PRIOR_SDIR)fail("SDIR manifest and Receipt references differ");
   if(m.prior!==null&&(!C.sdirId(m.prior,identity)||m.prior===n||identity(m.prior).ms>identity(n).ms))fail("Invalid prior SDIR reference");
   if(!certificateDigests.has(c.name)){const certBytes=await boundedRead(c.name,100000);if(certBytes===null){result.excluded++;continue}certificateDigests.set(c.name,await digestHex(certBytes))}
   if(certificateDigests.get(c.name)!==f.DS47_CERTIFICATE_SHA256)fail("SDIR linked Certificate digest differs from retained Receipt");
   if(result.observations+parsed.map.size>LIMIT.rows){
    const omitted=names.length-i;result.resourceOmitted+=omitted;result.excluded+=omitted;
    issues.push("Directory history observation budget ("+LIMIT.rows.toLocaleString("en-US")+" rows) reached; "+omitted+" remaining eligible publications omitted. Earlier validated history retained; narrow report scope.");break;
   }
   result.observations+=parsed.map.size;valid.push({name:n,id:identity(n),r,c,m,map:parsed.map});
  }catch(err){if(err.name==="AbortError")throw err;result.excluded++;issues.push(n+": "+err.message)}
 }
 valid.sort((a,b)=>byTime(a.id,b.id));
 if(valid.length){
  const last=valid.at(-1),ties=valid.filter(v=>v.id.ms===last.id.ms);
  if(ties.length!==1)result.status="Latest eligible SDIR is ambiguous (equal canonical UTC); current annotations omitted.";
  else {result.latest=last;result.status="Latest uniquely valid SDIR within selected historical scope: "+last.name+". Current file metadata restores only exact matching observations."}
 }
 // A resource failure must not silently choose an older snapshot as if newer evidence had been checked.
 if(result.resourceOmitted){result.latest=null;result.status="Directory evidence resource budget reached; "+result.resourceOmitted+" eligible publications omitted, "+valid.length+" validated snapshots retained. Current annotations withheld because latest eligible evidence could not be established; narrow report scope."}
 return result;
}
function directoryHistory(info,s,refs){
 const allow=n=>!s.filtered||refs.has(n), index=new Map(info.valid.map(x=>[x.name,x]));
 let result=p("Validated SDIR publications are historical folder observations and author-supplied annotations, not proof of underlying content identity or authenticity. Filtered reports show only filenames explicitly referenced by selected retained evidence; selected snapshot publications retain their own Certificate and Project context. No file-level Project ID is inferred.")+
  p("Eligible publications: "+info.candidates+"; validated snapshots: "+info.valid.length+"; retained observations: "+info.observations+"; excluded selected candidates: "+info.excluded+"; resource omissions: "+info.resourceOmitted+". No fixed SDIR-count limit. "+info.status);
 for(const v of info.valid){
  const prior=index.get(v.m.prior),d=prior?directoryDelta(prior.map,v.map,allow):null;
  const shown=[...v.map.values()].filter(f=>allow(f.name)).sort((a,b)=>cmp(a.name,b.name));
  result+=details(v.id.iso+" — "+(v.c.projectId||"Project unspecified")+" — "+v.name,
   table(["Field","Recorded value"],[["SDIR filename",v.name],["Publication UTC",v.id.iso],["Publication Receipt",v.r.name],["Certificate filename",v.c.name],["Certificate ID",v.c.id],["Certifier ID",v.c.certifierId],["Project ID",v.c.projectId||"Unspecified"],["Prior SDIR reference",v.m.prior||"None recorded"],["SDIR SHA-256",v.r.fields.OUTPUT_SHA256],["Evidence checks","SDIR bytes and linked Certificate bytes match Receipt digests; references agree"]])+
   p(d?"Compared with exact validated prior SDIR: "+prior.name+". Added: "+d.counts.added+"; modified: "+d.counts.modified+"; removed: "+d.counts.removed+"; unchanged observations: "+d.counts.unchanged+". Changes are observation differences, not content verification or inferred renames.":v.m.prior?"Recorded prior SDIR unavailable, invalid or outside report scope; no comparison inferred.":"No recorded prior SDIR; no comparison inferred.")+
   (d?table(["Exact filename","Observation change","Prior bytes","Prior modification UTC","Later bytes","Later modification UTC"],d.rows):"")+
   p("Historical annotated inventory ("+shown.length+" included observations; all five saved metadata values, irrespective of hidden-column preferences).")+
   table(["Exact filename","Bytes","Observed modification UTC",...dirHeaders],shown.map(f=>[f.name,f.size,dirObservation(f),...dirValues(f.metadata)])),false);
 }
 return result;
}

async function assemble(snap,cat,o,active,generation){
 const s=scope(o,active),r=chooseRecords(cat.certs,cat.receipts,s),rec=r.included,certs=r.includedCerts,inv=snap.inventory,bodies=Object.create(null),groups=Object.create(null),issues=[],refs=new Set(),used=new Set();
 const chosenSections=sections.filter(([id])=>selected(o,id)).map(([id])=>id);
 const use=async(name,limit=LIMIT.metadata,binary=false)=>{try{const v=await snap.read(name,limit,binary);used.add(name);return v}catch(err){if(err.name==="AbortError")throw err;issues.push(name+": "+err.message);return null}};
 for(const receipt of rec){refs.add(receipt.name);for(const n of referenceNames(receipt.fields,inv))refs.add(n)}
 for(const c of certs){refs.add(c.name);if(c.zip?.name)refs.add(c.zip.name)}
 const associated=n=>!s.filtered||refs.has(n), snapshotInventory=!s.filtered||o.currentInventory===true, snapshotDictionary=!s.filtered||o.currentDictionary===true;
 const safeReportEvidence=o.evidence==null?null:new Set(o.evidence),want=n=>!safeReportEvidence||safeReportEvidence.has(n);
 const allNames=[...inv.keys()].sort(cmp),known=(n,k)=>identity(n)?.cls===k, mapNames=allNames.filter(n=>known(n,"SMAP")&&associated(n)), maps=[];
 if(selected(o,"sources")||selected(o,"lineage")||selected(o,"orders"))for(const name of mapNames){const raw=await use(name);if(raw===null)continue;try{maps.push({name,...mapRows(raw)})}catch(err){issues.push(name+": "+err.message)}}
 const stores=maps.filter(m=>m.kind==="store"),orderMaps=maps.filter(m=>m.kind==="orders");
 const receiptAnchors=new Map(rec.map((x,i)=>[x.name,refId("receipt",i)])),certAnchors=new Map(certs.map((x,i)=>[x.name,refId("certificate",i)]));
 const link=(name,anchors,section)=>selected(o,section)&&anchors.has(name)?'<a href="#'+anchors.get(name)+'">'+e(name)+'</a>':e(name);
 const receiptLink=x=>link(x.name,receiptAnchors,"history");
 const related=name=>rec.filter(r=>referenceNames(r.fields,inv).has(name));
 const evidenceStatus=name=>inv.has(name)?"Present in captured inventory":"Missing from captured inventory";
 if(selected(o,"certification")){
  groups.certification=certs.map((c,i)=>[certAnchors.get(c.name),c.iso+" / "+(c.certifierId||"Legacy")+" / Project: "+(c.projectId||"Unspecified")]);
  bodies.certification=p("Retained Certificate fields. Identity is self-declared, not authenticated. Historical digests are recorded, except selected SDIR and linked Certificate metadata checks described in Directory History.")+certs.map(c=>details(c.iso+" — "+(c.certifierId||"Certifier not recorded"),table(["Field","Recorded value"],[["Certificate filename",c.name],["Certificate ID",c.id],["UTC",c.iso],["Certifier ID",c.certifierId],["Project ID",c.projectId===undefined?"Unavailable (legacy)":c.projectId||"Unspecified"],["Purpose",c.purpose],["PURP reference",c.zip?.name],["PURP availability",c.zip?.name?evidenceStatus(c.zip.name):"Not recorded"],["Recorded PURP SHA-256",c.zip?.sha],["Recorded PURP bytes",c.zip?.size],["Environment",c.environment]])+p("Associated included Receipts: "+rec.filter(x=>x.certificate?.name===c.name).length),true,certAnchors.get(c.name))).join("")||absent;
 }
 const dirInfo=selected(o,"inventory")||selected(o,"directory")?await directoryEvidence(snap,cat,rec,s,refs,use,issues):null;
 if(selected(o,"directory"))bodies.directory=directoryHistory(dirInfo,s,refs);
 if(selected(o,"inventory")){
  const C=directoryCore(),latest=dirInfo.latest, list=allNames.filter(n=>snapshotInventory||refs.has(n)),missing=[...refs].filter(n=>!inv.has(n)).sort(cmp);
  bodies.inventory=p(snapshotInventory?"Current root inventory snapshot (separate from historical scope).":"Current observations limited to explicitly referenced evidence within the selected history.")+p(dirInfo.status)+p("Descriptions, colours and tags are author-supplied; only exact filename, size and modification time matches restore them. New, renamed and changed files receive blank annotations. A same-size/time replacement may escape detection. Current-inventory opt-in does not broaden historical SDIR or annotation scope.")+table(["Exact filename","Category (lexical)","Bytes","Observed modification time (UTC)","Annotation observation",...dirHeaders],list.map(n=>{const x=inv.get(n),inScope=!s.filtered||refs.has(n),old=inScope?latest?.map.get(n):null,matched=old&&C.equal(old,x);return[n,x.type,x.size,dirObservation(x),!inScope?"Outside annotation scope":!latest?"No eligible SDIR":!old?"New / not recorded":matched?"Observed match":"Changed observation",...dirValues(matched?old.metadata:null)]}))+p("Referenced but unavailable files: "+missing.length)+table(["Recorded reference","Availability"],missing.map(n=>[n,"Missing"]));
 }
 if(selected(o,"sources")){
  const bySource=new Map();for(const m of stores){const row=m.rows[0];if(!row)continue;const a=bySource.get(row[3])||[];a.push(m);bySource.set(row[3],a)}
  groups.sources=[...bySource.keys()].map((name,i)=>[refId("source",i),name]);
  bodies.sources=p("Source and Store relationships from retained SMAPs and Receipts. No raw source or column files were scanned.")+[...bySource].map(([name,ms],i)=>details(name,ms.map(m=>details(m.rows[0][0]+" | "+m.name,table(["Store alias","Row identity","Original source","Source ordinal / derived ordinal","Recorded header","Alias","Column reference"],m.rows.map(x=>[x[0],x[1],x[3],x[4],x[5],x[6],x[7]]))+"<p>Recorded Receipt references: "+related(m.name).map(receiptLink).join("; ")+"</p>")).join(""),true,refId("source",i))).join("")+table(["Materialization receipt","Source","Recorded row count","Requested columns","Resolved columns"],rec.filter(x=>x.fields.OPERATION==="MATERIALIZE").map(x=>[x.name,x.fields.SOURCE_FILENAME,x.fields.STAGE2_LOGICAL_ROW_COUNT,x.fields.REQUESTED_COLUMN_COUNT,x.fields.RESOLVED_COLUMN_COUNT]));
 }
 if(selected(o,"dictionary")){
  const dnames=allNames.filter(n=>(known(n,"DICT")||known(n,"HINV"))&&(snapshotDictionary||refs.has(n)));
  const hrecords=[],dicts=[];
  for(const n of dnames){let linked=cat.receipts.filter(x=>x.fields.OUTPUT_FILENAME===n&&x.fields.SOURCE_SNAPSHOT);if(s.filtered&&!snapshotDictionary)linked=linked.filter(x=>rec.includes(x));if(linked.length!==1){issues.push(n+": no unique eligible metadata Receipt");continue}
   const l=linked[0],raw=await use(n);if(raw===null)continue;
   try{if(known(n,"DICT")){const v=JSON.parse(raw);if(v.version!==1||v.filename!==n||!v.source||JSON.stringify(v.source)!==JSON.stringify(l.fields.SOURCE_SNAPSHOT)||!Number.isInteger(v.source.width)||v.source.width<1||v.source.width>16384||!Array.isArray(v.rows))fail("Invalid dictionary version or source identity");
     const rows=new Map();for(const x of v.rows){if(!Number.isInteger(x.ordinal)||x.ordinal<1||x.ordinal>v.source.width||rows.has(x.ordinal)||typeof x.definition!=="string"||typeof x.usageNotes!=="string")fail("Invalid dictionary ordinal");rows.set(x.ordinal,x)}dicts.push({name:n,v,rows,l});
    }else{const a=csv(raw),h=a.shift()?.join(","),src=l.fields.SOURCE_SNAPSHOT;if(!Number.isInteger(src.width)||src.width<1||src.width>16384||a.length!==src.width)fail("Incomplete retained header inventory");
     if(h==="Ordinal,Excel Position,Header,Duplicate,Blank,Whitespace"&&a.every((row,i)=>row.length===6&&row[0]===String(i+1)))hrecords.push({name:n,src,headers:a.map(x=>x[2]),l});
     else if(h==="Header,Definition,Usage Notes"&&a.every(x=>x.length===3))hrecords.push({name:n,src,headers:a.map(x=>x[0]),rows:a,l});
     else fail("Unsupported HINV schema");}
   }catch(err){issues.push(n+": "+err.message)}
  }
  bodies.dictionary=p(snapshotDictionary?"Retained metadata versions; current dictionary snapshot is separately selected from historical scope.":"Retained dictionary artifacts referenced by the selected history.")+dicts.map(({name,v,rows,l})=>{
   const matches=hrecords.filter(h=>JSON.stringify(h.src)===JSON.stringify(v.source)),headers=matches.length&&matches.every(x=>JSON.stringify(x.headers)===JSON.stringify(matches[0].headers))?matches[0].headers:null;
   return details(name,table(["Field","Value"],[["Source",v.source],["Prior version",v.prior],["Metadata Receipt",l.name],["Retained exact header evidence",headers?matches.map(h=>h.name):"Not recorded in this dictionary; ordinal retained"]])+table(["Source ordinal","Original header","Definition","Usage Notes"],Array.from({length:v.source.width},(_,i)=>[i+1,headers?headers[i]:"Not recorded",rows.get(i+1)?.definition||"",rows.get(i+1)?.usageNotes||""])),false);
  }).join("")+hrecords.map(h=>details(h.name,p("Source snapshot: "+JSON.stringify(h.src)+"; Receipt: "+h.l.name)+table(["Ordinal","Exact header","Definition","Usage Notes"],h.headers.map((x,i)=>[i+1,x,h.rows?.[i]?.[1]||"",h.rows?.[i]?.[2]||""])),false)).join("")+(!dicts.length&&!hrecords.length?absent:"");
 }
 if(selected(o,"lineage")){
  const ops=rec.filter(x=>x.fields.BASE_MAP_FILENAME||x.fields.SUCCESSOR_MAP_FILENAME||x.fields.PUBLISHED_COL_FILENAME||x.fields.OUTPUT_COLUMNS);
  const subset=f=>Object.fromEntries(Object.entries(f).filter(([k])=>/^(OPERATION|POLICY|SOURCE_|INPUT_|OUTPUT_|PUBLISHED_|COLUMN|MASKS|FILTER_|PHYSICAL_|RID_|BASE_MAP|SUCCESSOR_MAP|PROGRAM_SHA|DICTIONARY)/.test(k)));
  bodies.lineage=p("Explicit upstream and downstream references recorded by Receipts. No relationship is inferred from similar names. Missing references are not reconstructed.")+ops.map(x=>details(x.fields.OPERATION+" — "+x.iso,"<p>Receipt: "+receiptLink(x)+"</p>"+fields(subset(x.fields))+table(["Referenced artifact","Availability"],[...referenceNames(subset(x.fields),inv)].sort(cmp).map(n=>[n,evidenceStatus(n)])),false)).join("")+(!ops.length?absent:"");
 }
 if(selected(o,"orders")){
  const names=allNames.filter(n=>known(n,"WORK")&&associated(n));
  bodies.orders=p("Retained plans, not proof of execution. Definitions are inert text.")+orderMaps.map(m=>details("Recorded Work Order map: "+m.name,table(["Status","Alias / Master and Work Order path","Exact Work Order filename"],m.rows),false)).join("");
  groups.orders=[];
  for(const n of names){if(!want(n))continue;const raw=await use(n);if(raw===null)continue;const id=refId("order",groups.orders.length);groups.orders.push([id,n]);bodies.orders+=details(n,"<p>Recorded execution Receipts: "+related(n).map(receiptLink).join("; ")+"</p><pre>"+e(raw)+"</pre>",false,id)}
  if(!names.length)bodies.orders+=absent;
 }
 if(selected(o,"history")){
  bodies.history=p("Canonical Receipt creation UTC timestamps, grouped by exact recorded Certificate identity; historical digests not recomputed except selected SDIR and linked Certificate metadata checks. Legacy/unresolved records are not attributed.");
  const group=(label,rows)=>details(label,rows.map(x=>details(x.iso+" | "+x.fields.OPERATION+" | "+x.fields.RESULT,p("Receipt: "+x.name)+p(x.link)+(x.certificate?"<p>Certificate: "+link(x.certificate.name,certAnchors,"certification")+"</p>":"")+fields(x.fields),false,receiptAnchors.get(x.name))).join("")||absent,true);
  for(const c of certs)bodies.history+=group(c.iso+" | "+(c.certifierId||"Legacy")+" | Project: "+(c.projectId||"Unspecified")+" | "+c.id,rec.filter(x=>x.certificate?.name===c.name));
  for(const k of ["Legacy / unlinked","Unresolved / contradictory reference"]){const records=rec.filter(x=>x.link===k);if(records.length)bodies.history+=group(k,records)}
  if(!rec.length)bodies.history+=absent;
 }
 if(selected(o,"findings")||selected(o,"charts")){
  if(selected(o,"findings"))bodies.findings=p("Selected retained analysis output CSVs; display only, not recalculated statistics. Aggregates and categories can contain sensitive information.");
  if(selected(o,"charts"))bodies.charts=p("Selected existing charts only. Valid PNGs are embedded; SVG is deliberately declined in this candidate rather than loading untrusted active markup.");
  const seen=new Set();
  for(const x of rec)for(const out of outputs(x)){const n=out.filename,key=n+"|"+x.name;if(seen.has(key)||!want(n))continue;seen.add(key);
   const provenance="<p>Recorded Receipt: "+receiptLink(x)+"</p>"+p("Recorded output: "+n+"; operation: "+x.fields.OPERATION+"; recorded SHA-256: "+(out.sha256||"Not recorded")+" (not recomputed)") + details("Recorded analysis settings",fields(Object.fromEntries(Object.entries(x.fields).filter(([k])=>/^(COLUMN|MASKS|FILTER_EXPRESSION|SETTINGS|STATISTICS|EXPECTED_ROWS|COUNTED_ROWS|REPORT_ALIAS|DISTRIBUTION_ALIAS|GROUP)/.test(k)))),false);
   if(selected(o,"findings")&&n.endsWith(".csv")){const raw=await use(n);if(raw===null)continue;try{const a=csv(raw),header=a.shift();if(!header?.length||!a.every(r=>r.length===header.length))fail("Malformed retained analysis CSV");bodies.findings+=details(n,provenance+table(header,a),false)}catch(err){issues.push(n+": "+err.message)}}
   if(selected(o,"charts")&&n.endsWith(".png")){const raw=await use(n,LIMIT.chart,true);if(raw===null)continue;try{bodies.charts+='<figure><img alt="'+e("Retained "+x.fields.OPERATION+" "+(out.format||"chart")+" from "+n)+'" src="'+png(raw)+'"><figcaption>'+provenance+'</figcaption></figure>'}catch(err){issues.push(n+": "+err.message)}}
   if(selected(o,"charts")&&n.endsWith(".svg"))issues.push(n+": SVG not embedded; select the retained PNG equivalent if available");
  }
 }
 if(selected(o,"fingerprints")){
  bodies.fingerprints=p("Recorded value — not recomputed or verified by this report. Exact filename matching does not establish unchanged file content.");
  const manifests=[...new Set(o.manifests||[])].sort(cmp),records=[];let matched=0,unmatched=0,malformed=0,ambiguous=0,outOfScope=0;
  for(const n of manifests){if(!safeName(n)||!/\.csv$/i.test(n)){issues.push("Invalid selected manifest filename");continue}const raw=await use(n);if(raw===null)continue;try{const f=fingerprints(raw,inv);unmatched+=f.unmatched;malformed+=f.malformed;ambiguous+=f.ambiguous;
    const inScope=f.matched.filter(x=>snapshotInventory||refs.has(x.filename));outOfScope+=f.matched.length-inScope.length;matched+=inScope.length;for(const row of inScope)records.push({...row,manifest:n});}catch(err){issues.push(n+": malformed manifest excluded ("+err.message+")")}}
  const grouped=new Map();for(const r of records){const a=grouped.get(r.filename)||new Set();a.add(r.digest.toLowerCase());grouped.set(r.filename,a)}
  bodies.fingerprints+=p("Selected manifests: "+(manifests.join("; ")||"None selected or present")+". Matched records: "+matched+"; missing filenames: "+unmatched+"; malformed rows: "+malformed+"; ambiguous duplicates: "+ambiguous+"; outside report scope: "+outOfScope+".")+table(["Exact filename","Original recorded SHA-256","Manifest","Recorded values"],records.map(x=>[x.filename,x.digest,x.manifest,grouped.get(x.filename).size>1?"Conflicting recorded values across manifests":"Recorded value only"]));
 }
 if(selected(o,"narrative"))bodies.narrative=p("Author-authored commentary, not a recorded analytical result.")+Object.entries(o.narrative||{}).filter(([,v])=>String(v).length).map(([k,v])=>'<h3>'+e(k)+'</h3><div class="prose">'+e(v)+'</div>').join("");
 const sourceNames=new Set(stores.flatMap(m=>m.rows.map(row=>row[3])).filter(Boolean)),storeKeys=new Set(stores.flatMap(m=>m.rows.map(row=>JSON.stringify([row[0],row[1],row[3]]))));for(const x of rec)if(typeof x.fields.SOURCE_FILENAME==="string")sourceNames.add(x.fields.SOURCE_FILENAME);
 const outcomes=Object.create(null);for(const x of rec)outcomes[x.fields.RESULT]=(outcomes[x.fields.RESULT]||0)+1;
 const meta={schemaVersion:1,build:"65-production",reportName:generation.filename,generatedUtc:generation.utc,snapshotCutoffUtc:snap.cutoff,suitcase:o.suitcaseName,scope:s.description,sections:chosenSections,currentInventory:snapshotInventory,currentDictionary:snapshotDictionary,directory:dirInfo?{validated:dirInfo.valid.map(v=>v.name),latestForAnnotations:dirInfo.latest?.name||null,status:dirInfo.status,candidates:dirInfo.candidates,observations:dirInfo.observations,resourceOmitted:dirInfo.resourceOmitted,excluded:dirInfo.excluded,unlinked:dirInfo.unlinked}:null,manifests:selected(o,"fingerprints")?o.manifests||[]:[],counts:{certificates:certs.length,receipts:rec.length,excluded:r.excluded,projectExcluded:r.projectExcluded,projectUnspecified:r.projectUnspecified,projectUnresolved:r.projectUnresolved,legacy:r.legacy,unresolved:r.unresolved,catalogueExceptions:cat.issues.length,sectionExceptions:issues.length,recordedSourceReferences:sourceNames.size,recordedStoreReferences:storeKeys.size},outcomes,reportCreationCertificate:{filename:active.certificateName,id:active.certificateId},evidence:[...new Set([...used,...certs.map(c=>c.name),...rec.map(c=>c.name)])].sort(cmp),metadataBytesRead:snap.bytesRead};
 const metrics=Object.entries({Certificates:certs.length,Receipts:rec.length,Excluded:r.excluded,"Legacy/unlinked (total)":r.legacy,"Unresolved (total)":r.unresolved}).map(([k,v])=>'<div class="metric"><strong>'+e(v)+'</strong>'+e(k)+'</div>').join("");
 bodies.overview=p("Personal Suitcase: "+o.suitcaseName)+p("Report generated "+generation.utc+"; evidence snapshot cutoff "+snap.cutoff+". Build 65 / report schema 1.")+'<div class="metrics">'+metrics+'</div><div class="notice">'+p("No raw data scans, analytical reruns, statistical or source-file fingerprint recalculation. Selected SDIR and linked Certificate artifact bytes are checked against recorded Receipt digests. This is a retained evidence report, not an authentication or accuracy claim.")+p("Report authoring Certificate: "+active.certificateName+". Report filters are not access controls; embedded evidence can be read or copied.")+'</div>'+table(["Scope field","Value"],Object.entries(s.description).map(([k,v])=>[k,k==="projects"&&!v.length?"All":v]))+p("Included sections: "+chosenSections.map(k=>sections.find(x=>x[0]===k)[1]).join("; "))+p("Recorded source references: "+sourceNames.size+"; recorded Store identities in included maps: "+storeKeys.size+". Counts cover retained selected evidence only.")+p("Outcome counts: "+JSON.stringify(outcomes))+p("Metadata read: "+snap.bytesRead.toLocaleString("en-US")+" bytes.")+p("Catalogue exceptions: "+cat.issues.length+"; selected evidence exceptions: "+issues.length+".")+(s.filtered? p("Out-of-scope catalogue exception details are withheld."):cat.issues.length?details("Catalogue exceptions",table(["Unavailable evidence"],cat.issues.map(x=>[x])),false):"")+(issues.length?details("Selected evidence limitations",table(["Unavailable or omitted evidence"],issues.map(x=>[x])),true):"")+
 (selected(o,"certification")?details("Recorded purposes within selected scope",table(["Certificate","Purpose"],certs.map(c=>[c.name,c.purpose||"Not recorded"])),false):"");
 if(s.projects.length)bodies.overview+=p("Project filter exclusions in selected time range: "+r.projectExcluded+" (including "+r.projectUnspecified+" linked records without a recorded project and "+r.projectUnresolved+" legacy or unresolved records; other project IDs also excluded). Project IDs are resolved only from retained Certificates.");
 if(!rec.length)bodies.overview+=p("No matching Receipts. Filters were not broadened.");
 const html=page(o.title||"Data Story",meta,bodies,groups),bytes=encoder.encode(html);
 if(bytes.length>LIMIT.output)fail("Report exceeds 64 MiB output limit; narrow the selected evidence");
 return {html,bytes,meta,issues,summary:{...meta.counts,bytes:bytes.length}};
}
async function publish(dir,{filename,receiptName,bytes,meta,active,signal,verify,makeReceipt,progress=()=>{},idCheck=identity,artifactClass="DSTR"}){
 const id=idCheck(filename),rid=idCheck(receiptName);if(id?.cls!==artifactClass||id.ext!=="html"||rid?.cls!=="RCPT"||rid.ext!=="txt"||bytes.length>LIMIT.output)fail("Invalid publication identity");
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
 const audit=encoder.encode(makeReceipt(receiptName,rid.iso,sha,bytes.length,meta,active));
 if(audit.length>LIMIT.metadata)fail("Report Receipt exceeds limit");
 const scratch=n=>n.replace(/^__DS__[A-Z]{3,4}__/,"__DS__SCRT__");
 const records=[{name:filename,temp:scratch(filename),bytes},{name:receiptName,temp:scratch(receiptName),bytes:audit}],owned=[];
 async function free(name){for await(const [n] of dir.entries())if(n.toLowerCase()===name.toLowerCase())fail("Artifact identity collision: "+name)}
 async function authority(){guard(signal);const now=await verify();if(now.certificateName!==active.certificateName||now.certificateSha256!==active.certificateSha256)fail("Active Certificate changed");guard(signal)}
 try{
  await authority();
  for(const r of records){await free(r.name);await free(r.temp);guard(signal);const h=await dir.getFileHandle(r.temp,{create:true});owned.push({name:r.temp,h});if(typeof h.move!=="function")fail("Strict collision-safe rename unsupported");
   let w=null;try{w=await h.createWritable({keepExistingData:false});await w.write(r.bytes);await w.close();w=null;guard(signal)}catch(err){if(w)try{await w.abort()}catch{}throw err}
   const read=new Uint8Array(await(await h.getFile()).arrayBuffer());if(read.length!==r.bytes.length||!read.every((v,i)=>v===r.bytes[i]))fail("Report staging readback differs");
  }
  await authority();for(const r of records)await free(r.name);guard(signal);progress("Committing immutable report and Receipt; cancellation is closed during final rename");
  // No cancellation point after the first rename. If second rename fails, remove only files owned by this operation.
  for(let i=0;i<records.length;i++){const r=records[i];await free(r.name);await owned[i].h.move(r.name);owned[i].name=r.name}
  return {filename,receiptName,sha,receiptBytes:audit};
 }catch(err){const cleanup=[];for(const x of owned.reverse())try{const actual=await dir.getFileHandle(x.name);if(await actual.isSameEntry(x.h))await dir.removeEntry(x.name);else cleanup.push(x.name)}catch(e){if(e.name!=="NotFoundError")cleanup.push(x.name)}
  if(cleanup.length)throw Error(err.message+"; incomplete cleanup, inspect only these attributable files: "+cleanup.join("; "));throw err;
 }
}
return {sections,LIMIT,identity,safeName,manifestName,csv,fingerprints,minute,scope,receipt,resolve,chooseRecords,referenceNames,directoryDelta,png,snapshot,catalogue,assemble,publish,guard};
});
