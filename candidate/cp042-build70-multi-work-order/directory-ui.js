(function installDS52(){
"use strict";
const C=globalThis.DS51,D=globalThis.DS49;if(!C||!D)return;
const logical=cp037LogicalClass,physical=cp037PhysicalClass;
cp037LogicalClass=c=>c==="SDIR"||c==="DIR"?c:logical(c);
cp037PhysicalClass=c=>c==="SDIR"||c==="DIR"?c:physical(c);
cp026Classes.push(["SDIR","SDIR — Suitcase Directory snapshots"],["DIR","DIR — Historical Directory artifacts"]);
if(typeof HTMLElement!=="function"||!(document.querySelector(".layout") instanceof HTMLElement))return;
const E=C.escape,nav=document.querySelector('[data-view="Directory"]');
if(nav)nav.textContent="Directory";
const drafts=new WeakMap(),stateFor=t=>{if(!drafts.has(t))drafts.set(t,{map:new Map(),visible:new Set(C.columns.map(([k])=>k)),sort:"",descending:false,prior:null,dirty:false,status:"",autoPending:false});return drafts.get(t)};
const available=()=>suitcase&&!certBusy&&!activeMat&&!activeUtf8&&!cp031SavingProcedure&&!cp040Dirty(cp040Context);
const name=(cls,ext)=>"__DS__"+cls+"__"+new Date().toISOString().replace(/[-:.]/g,"")+"__"+newUuidV4()+"."+ext;
let ctx=null;
const oldTable=cp026Table;
cp026Table=function(headers,rows,empty){
 if(!ctx||!headers.includes("Filename"))return oldTable(headers,rows,empty);
 const {state,files,offline}=ctx,idx=headers.indexOf("Filename"),found=r=>files.get(r[idx]),meta=r=>C.get(state.map,found(r)||{});
 const order=state.sort;if(order)rows=[...rows].sort((a,b)=>(state.descending?-1:1)*C.val(meta(a),order).localeCompare(C.val(meta(b),order)));
 const cell=(k,t)=>'<td data-ds51-col="'+k+'"'+(state.visible.has(k)?'':' hidden')+'>'+E(t)+'</td>';
 const head=headers.map(h=>'<th scope="col">'+E(h)+'</th>').join("")+C.columns.map(([k,h])=>'<th scope="col" data-ds51-col="'+k+'"'+(state.visible.has(k)?'':' hidden')+'>'+E(h)+'</th>').join("")+(offline?"":"<th scope=\"col\">Metadata</th>");
 return '<div class="inventory-scroll ds51-scroll"><table class="inventory-table ds51-table"><thead><tr>'+head+'</tr></thead><tbody>'+(rows.length?rows.map(r=>{
  const f=found(r),m=meta(r),style=(m.highlight?'background-color:'+m.highlight+';':'')+(m.text?'color:'+m.text+';':'');
  return '<tr'+(style?' style="'+style+'"':'')+'>'+r.map((v,i)=>'<td>'+(offline&&i===idx&&f&&C.localFileHref(f.name)?'<span data-ds55-file>'+E(v)+'</span>':E(v))+'</td>').join("")+C.columns.map(([k])=>cell(k,C.val(m,k))).join("")+(offline?"":'<td>'+(f?'<button type="button" data-ds51-edit="'+E(f.name)+'">'+(C.has(m)?"Edit metadata":"Add metadata")+'</button>':'')+'</td>')+'</tr>';
 }).join(""):'<tr><td colspan="'+(headers.length+5+(offline?0:1))+'">'+E(empty)+'</td></tr>')+'</tbody></table></div>';
};
const initialStoreDetails=new WeakMap();
function directoryBody(target,query='',opened=new Set()){
 const all=target.files||[],byName=new Map(all.map(f=>[f.name,f])),q=query.trim().toLowerCase();
 const current=all.filter(f=>f.type==='MAP'&&f.mapDetails).sort(cp026Sort),historical=all.filter(f=>f.type==='MAP'&&f.historicalDetails).sort(cp026Sort);
 const mapped=new Set(),assignedMaps=new Set(),shown=new Set();
 const refs=f=>{const m=f.mapDetails||f.historicalDetails;return m?[m.rid,...m.rows.map(row=>row[7])]:[];};
 for(const f of [...current,...historical])for(const n of refs(f))if(byName.has(n))mapped.add(n);
 const matches=f=>!q||C.search(C.get(ctx.state.map,f),q)||[f.name,f.type,f.alias,f.store,f.note,...(f.mapDetails?.rows.flat()||[]),...(f.historicalDetails?.rows.flat()||[]),...(f.catRows?.flat()||[])].join(' ').toLowerCase().includes(q);
 const mark=f=>{shown.add(f.name);for(const n of refs(f))if(byName.has(n))shown.add(n);};
 const catalogs=all.filter(f=>f.type==='CAT').sort(cp026Sort),visibleCats=catalogs.filter(matches);
 let catBody='<p class="small muted">Store health is observed during each Directory scan using bounded Tier 1 checks; it is not content certification. Existing CAT/CATL snapshots are historical only; no new snapshots are generated. Shared artifacts count once in physical totals.</p>';
 let visibleStores=0;
 for(const f of current){
  const m=f.mapDetails,history=historical.filter(h=>h.historicalDetails.rid===m.rid);
  assignedMaps.add(f.name);for(const h of history)assignedMaps.add(h.name);
  const group=[f,...history];
  if(!group.some(x=>matches(x)||refs(x).some(n=>byName.has(n)&&matches(byName.get(n))))&&!q.includes('catalog')&&!q.includes('cat'))continue;
  visibleStores++;for(const x of group)mark(x);
  if(opened!==true&&!ctx.offline){
   if(!initialStoreDetails.has(target))initialStoreDetails.set(target,new Set());
   const seen=initialStoreDetails.get(target);
   if(!seen.has(f.name)){seen.add(f.name);opened.add(f.name);opened.add(f.name+'|col');}
  }
  let body=cp027MapInspection(f,byName,opened);
  if(history.length)body+=cp027Detail(m.rid+'|history','Historical SMAPs · '+history.length,history.map(h=>cp027MapInspection(h,byName,opened)).join(''),opened);
  catBody+=cp027Detail(m.rid+'|store','<b>'+esc(m.store)+'</b> · '+esc(m.source)+' · '+m.rows.filter(cp032IsCol).length+' columns · '+m.rows.filter(cp032IsMask).length+' selection masks · '+(f.storeRows!==undefined?esc(BigInt(f.storeRows).toLocaleString('en-US'))+' Store rows · ':'')+esc(f.storeHealth||'HEALTH UNAVAILABLE'),' <div class="inventory-map-body">'+body+'</div>',opened,'inventory-map');
 }
 const unresolved=all.filter(f=>f.type==='MAP'&&!f.wkoMap&&!assignedMaps.has(f.name)&&matches(f)).sort(cp026Sort);
 if(unresolved.length){for(const f of unresolved)mark(f);catBody+=cp027Detail('unresolved-maps','Unresolved / other SMAPs · '+unresolved.length,unresolved.map(f=>cp027MapInspection(f,byName,opened)).join(''),opened);}
 const catCards=visibleCats.map(f=>{
  shown.add(f.name);
  const title='<span class="inventory-map-file">'+esc(f.name)+'</span><span class="small muted">'+esc(cp027Size(f))+' · '+esc(cp026Date(f))+'</span>';
  const body='<p class="small muted">'+esc(f.note||'')+' '+esc(cp027CatStatus(f,current.map(x=>x.mapDetails),target.inventoryWarnings))+'</p>'+(f.catRows?cp026Table(CP027_CAT_HEADER.split(','),f.catRows,'No Stores recorded'):'');
  return cp027Detail(f.name,title,'<div class="inventory-map-body">'+body+'</div>',opened,'inventory-map');
 }).join('');
 const validCats=catalogs.filter(f=>Array.isArray(f.catRows));
 const latest=validCats[0]&&cp026Identity(validCats[0].name)?.ms;
 const tied=validCats.filter(f=>cp026Identity(f.name)?.ms===latest);
 const catNotice=tied.length>1?'<p class="small muted">Newest structurally valid CATL timestamp is tied; no unique latest snapshot is inferred.</p>':'';
 if(catalogs.length)catBody+=cp027Detail('cat-snapshots','CATL snapshot files · '+(q?visibleCats.length+' / ':'')+catalogs.length,catNotice+(catCards||'<p class="inventory-empty muted">No matching CATL snapshots.</p>'),opened);
 let result='';
 for(const [id,label] of cp026Classes){
  if(id==='MAP')continue;
  if(id==='CAT'){
   if(!all.some(f=>f.type==='CAT'||f.type==='MAP'&&!f.wkoMap))continue;
   const count=(q?visibleStores+' / ':'')+current.length+' Store'+(current.length===1?'':'s')+' · '+(q?visibleCats.length+' / ':'')+catalogs.length+' snapshot'+(catalogs.length===1?'':'s');
   result+=cp027Detail(id,'Stores and historical catalogs <span class="pill">'+esc(count)+'</span>','<div class="inventory-map-list">'+cp026Table(['Filename','Size','Created (UTC)'],all.filter(f=>['MAP','CAT'].includes(f.type)&&matches(f)).map(f=>[f.name,cp027Size(f),cp026Date(f)]),'No matching map or catalog files.')+catBody+'</div>',opened,'inventory-group');continue;
  }
  const group=all.filter(f=>f.type===id&&!mapped.has(f.name));
  const registryCount=id==='WKO'?all.filter(f=>f.wkoMap).length:0;
  if(!group.length&&!registryCount)continue;
  const rows=group.filter(matches).sort(cp026Sort);
  for(const f of rows)shown.add(f.name);
  const ordinary=['SOURCE','OTHER','EXPERIMENT','UNKNOWN'].includes(id),aliases=['RID','COL','MSK'].includes(id)||rows.some(f=>f.alias),stores=['RID','COL','MSK'].includes(id)||rows.some(f=>f.store),evidence=id==='CER'||rows.some(f=>f.note);
  const headers=[...(aliases?['Alias']:[]),'Filename',...(stores?['Store']:[]),'Size',ordinary?'Last modified (UTC)':'Created (UTC)',...(evidence?['Evidence / status']:[])];
  const cards=id==='WKO'?cp029WorkOrderBody(rows,all,opened):id==='RCP'?cp030ReceiptCards(rows,opened):'';const body=cards+cp026Table(headers,rows.map(f=>[...(aliases?[f.alias]:[]),f.name,...(stores?[f.store]:[]),cp027Size(f),cp026Date(f),...(evidence?[f.note]:[])]),target.scanError?'Listing unavailable — refresh to retry.':'No matching files.');if(id==='WKO')for(const f of all.filter(f=>f.wkoMap))shown.add(f.name);
  const title=['RID','COL','MSK'].includes(id)?'Unassociated '+label:label;
  result+=cp027Detail(id,esc(title)+' <span class="pill">'+(q?rows.length+' / ':'')+(group.length+registryCount)+'</span>',body,opened,'inventory-group');
 }
 return {html:result+'<p class="small muted">* Noncanonical governed filename: last-modified UTC fallback, not creation evidence. Historical references show aliases from that SMAP; current aliases are not overwritten. Repeated references are not duplicate physical files.</p>',shown:shown.size,total:all.length};
}const originalBody=cp027DirectoryBody;
cp027DirectoryBody=function(target,query,opened){
 if(!ctx)return originalBody(target,query,opened);
 return directoryBody(target,query,opened);
};
function withContext(target,state,offline,fn){
 const prior=ctx;ctx={state,files:new Map(target.files.map(f=>[f.name,f])),offline};try{return fn()}finally{ctx=prior}
}
const style=document.createElement("style");style.textContent=".ds51-table{table-layout:auto!important;min-width:850px}.ds51-table th,.ds51-table td{min-width:105px}.ds51-table td{background:transparent}.ds51-table [hidden]{display:none!important}.ds51-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}.ds51-controls input[type=checkbox]{width:auto}.ds51-controls label{white-space:nowrap}.ds51-dialog{max-width:min(560px,90vw);max-height:90vh;overflow:auto;background:var(--panel,#fff);color:var(--text,#222)}.ds51-dialog label{display:block;margin:10px 0}.ds51-dialog textarea,.ds51-dialog input:not([type=color]){display:block;width:100%;box-sizing:border-box}.ds51-dialog textarea{min-height:75px}";
document.head.append(style);
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};

// Directory-only link to the separate Cloak Your Secrets product. No files or metadata are passed.
const cloakStyle=el("style");
cloakStyle.textContent=`
 #ds65-directory-more{position:relative;flex:none;margin:0;padding:0;border:0;background:none;min-width:0}
 #ds65-directory-more>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:6px;color:var(--text);background:var(--raised);border:1px solid var(--line);border-radius:7px;padding:8px 13px;font-weight:600;white-space:nowrap}
 #ds65-directory-more>summary::-webkit-details-marker{display:none}
 #ds65-directory-more>summary:hover,#ds65-directory-more[open]>summary{border-color:var(--purple);background:#30213e}
 #ds65-directory-more>summary:focus-visible{outline:2px solid var(--purple);outline-offset:2px}
 #ds65-directory-more>summary span{font-size:10px;color:var(--purple)}
 #ds65-directory-more-panel{position:absolute;right:0;top:calc(100% + 5px);z-index:20;min-width:158px;padding:8px;background:var(--panel);border:1px solid var(--line);border-radius:9px;box-shadow:0 12px 32px #0008}
 #ds65-directory-more:not([open]) #ds65-directory-more-panel{display:none}
 #ds65-directory-more-panel button{width:100%;text-align:left;white-space:nowrap}
 @media(max-width:720px){#ds65-directory-more-panel{position:static;margin-top:5px}}
`;
document.head.append(cloakStyle);
function installDirectoryMore(exportButton){
 const more=el("details");more.id="ds65-directory-more";
 const summary=el("summary","More ");summary.setAttribute("aria-label","More directory actions");
 const caret=el("span","▼");caret.setAttribute("aria-hidden","true");summary.append(caret);
 const panel=el("div");panel.id="ds65-directory-more-panel";
 const cloak=el("button","Cloak Files");cloak.type="button";cloak.id="ds65-cloak-files";panel.append(cloak);more.append(summary,panel);
 exportButton.after(more);
 cloak.onclick=()=>{
  more.open=false;
  if(document.getElementById("ds65-cloak-dialog"))return;
  const dialog=el("dialog");dialog.id="ds65-cloak-dialog";dialog.className="ds64-dialog";dialog.setAttribute("aria-labelledby","ds65-cloak-heading");
  const title=el("div");title.className="ds64-title";
  const heading=el("h2","Cloak Files");heading.id="ds65-cloak-heading";
  const close=el("button","Close");close.type="button";close.autofocus=true;close.onclick=()=>dialog.close();title.append(heading,close);
  const description=el("p","Conceal sensitive files using advanced steganography. Local processing, no cloud uploads.");
  const link=el("a","Open CloakYourSecrets.com ↗");link.className="ds64-link";link.href="https://cloakyoursecrets.com/";link.target="_blank";link.rel="noopener noreferrer";
  const note=el("p","No files are transferred from Data Sculptor.");note.className="small";
  dialog.append(title,description,link,note);
  dialog.addEventListener("close",()=>{dialog.remove();if(summary.isConnected)summary.focus({preventScroll:true});},{once:true});
  document.body.append(dialog);dialog.showModal();
 };
 more.addEventListener("keydown",e=>{if(e.key==="Escape"&&more.open){e.preventDefault();more.open=false;summary.focus();}});
 more.addEventListener("focusout",e=>{if(e.relatedTarget&&!more.contains(e.relatedTarget))more.open=false;});
}

function edit(target,f,state){
 if(!available())return;
 const dialog=el("dialog");dialog.className="ds51-dialog";dialog.append(el("h3","Metadata — "+f.name));const form=el("form");form.method="dialog";dialog.append(form);const fields={},m=C.get(state.map,f);
 for(const [k,label] of C.columns){
  const l=el("label",label+(k==="tags"?" (comma separated)":"")),x=el(k.startsWith("description")?"textarea":"input");x.value=C.val(m,k);fields[k]=x;l.append(x);
  if(k==="highlight"||k==="text"){x.placeholder="HEX or RGB; blank = default";const picker=el("input");picker.type="color";picker.value=m[k]||"#000000";picker.setAttribute("aria-label",label+" picker");picker.oninput=()=>x.value=picker.value;const clear=el("button","Clear colour");clear.type="button";clear.onclick=()=>{x.value=""};l.append(picker,clear)}
  form.append(l);
 }
 const error=el("p");error.setAttribute("role","alert");const save=el("button","Save metadata draft"),cancel=el("button","Cancel");save.type="submit";cancel.type="button";cancel.onclick=()=>dialog.close();form.append(error,save,cancel);
 form.onsubmit=e=>{e.preventDefault();try{if(!available()||target!==suitcase||!target.files.some(x=>C.equal(x,f)))throw Error("File or active Suitcase changed");const metadata=C.metadata(Object.fromEntries(Object.entries(fields).map(([k,x])=>[k,x.value])));state.map.set(f.name,{...C.observed(f),metadata});state.dirty=true;state.status="Draft changes — publish an SDIR snapshot to retain them.";dialog.close();renderDirectoryRows();paintStatus(state)}catch(err){error.textContent=err.message}};
 dialog.addEventListener("close",()=>dialog.remove());document.body.append(dialog);dialog.showModal();
}
const paintStatus=s=>{const n=$("ds51-status");if(n){n.textContent=s.status||"";n.hidden=!n.textContent;}};
const oldRows=renderDirectoryRows;
renderDirectoryRows=function(){
 const target=suitcase;if(!target)return;const s=stateFor(target);
 withContext(target,s,false,()=>oldRows());
 for(const b of $("dirRows").querySelectorAll("[data-ds51-edit]")){b.disabled=!available();b.onclick=()=>{const f=target.files.find(x=>x.name===b.dataset.ds51Edit);if(f)edit(target,f,s)}}
};
async function current(target){
 const out=[];for await(const [n,h] of target.handle.entries()){if(h.kind!=="file")continue;const f=await h.getFile();out.push({name:n,size:f.size,modified:f.lastModified})}
 const indexed=new Map(out.map(f=>[f.name,f]));
 if(out.length!==target.files.length||target.files.some(f=>!C.equal(f,indexed.get(f.name))))throw Error("Directory changed since scan. Refresh listing before publishing.");
}
const offlineControls=(state)=>'<div class="ds51-controls"><strong>Show metadata columns:</strong> '+C.columns.map(([k,l])=>'<label><input type="checkbox" data-ds51-toggle="'+k+'"'+(state.visible.has(k)?' checked':'')+'> '+E(l)+'</label>').join(" ")+'</div>';
// Serialized into the standalone SDIR; all actions affect only the rendered view.
function ds54OfflineDirectory(){
 const controls=document.getElementById("ds54-controls");
 if(!controls)return;
 const global=document.getElementById("ds54-search"),filters=document.getElementById("ds54-filters"),column=document.getElementById("ds54-sort"),direction=document.getElementById("ds54-direction"),status=document.getElementById("ds54-status");
 const make=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
 const option=(value,label)=>{const o=make("option",label);o.value=value;return o};
 const norm=v=>v.normalize("NFKC").toLowerCase();
 const tables=[...document.querySelectorAll("table.inventory-table")].filter(t=>t.tHead&&t.tBodies.length===1).map(t=>{
  const keys=[...t.tHead.rows[0].cells].map(c=>c.textContent.trim()),body=t.tBodies[0];
  const rows=[...body.rows].filter(r=>r.cells.length===keys.length&&![...r.cells].some(c=>c.colSpan!==1)).map((r,i)=>({r,i,values:[...r.cells].map(c=>c.textContent.trim()),normalized:[...r.cells].map(c=>norm(c.textContent))}));
  return {keys,body,rows};
 });
 const keys=[...new Set(tables.flatMap(t=>t.keys))].sort((a,b)=>a.localeCompare(b));
 column.append(option("","Published order"));
 for(const k of keys)column.append(option(k,k));
 const fields=new Map();
 for(const k of keys){
  const l=make("label",k),x=make("input");x.type="search";x.placeholder="Filter "+k;x.setAttribute("aria-label","Filter "+k);l.append(x);filters.append(l);fields.set(k,x);
 }
 const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:"base"});
 function number(s,k){
  const size=k==="Size"?s.match(/\(([0-9]+) B\)$/):null;
  return size?BigInt(size[1]):k==="Source column #"&&/^\d+$/.test(s)?BigInt(s):null;
 }
 function compare(a,b,k){
  const na=number(a,k),nb=number(b,k);
  if(na!==null&&nb!==null)return na<nb?-1:na>nb?1:0;
  return collator.compare(a,b);
 }
 const total=tables.reduce((n,t)=>n+t.rows.length,0);
 function apply(sort=false){
  const q=norm(global.value.trim()),active=[...fields].map(([k,x])=>[k,norm(x.value.trim())]).filter(([,v])=>v),filtered=!!q||active.length>0;
  let count=0;
  for(const t of tables){
   const tests=active.map(([k,v])=>[t.keys.indexOf(k),v]);
   const key=column.value,i=t.keys.indexOf(key);
   if(sort){
    const ordered=[...t.rows];
    if(i>=0)ordered.sort((a,b)=>{
     const av=a.values[i],bv=b.values[i];
     // Empty or unavailable values last in both directions; ties retain publication order.
     const missing=v=>!v||v==="Unavailable";
     return missing(av)!==missing(bv)?(missing(av)?1:-1):((missing(av)?0:compare(av,bv,key))*(direction.value==="desc"?-1:1)||a.i-b.i);
    });
    const frag=document.createDocumentFragment();for(const {r} of ordered)frag.append(r);t.body.append(frag);
   }
   for(const {r,normalized} of t.rows){
    const match=(!q||normalized.some(v=>v.includes(q)))&&tests.every(([j,v])=>j>=0&&normalized[j].includes(v));
    r.hidden=!match;if(match){count++;if(filtered)for(let d=r.closest("details");d;d=d.parentElement.closest("details"))d.open=true;}
   }
  }
  status.textContent=(filtered?"Filtered view: ":"All rows: ")+count+" of "+total+" table rows"+(count===0?" — no matching rows.":".")+" Repeated file references count separately; section headings and recorded context remain. ";
  if(q)status.textContent+="Global search: "+global.value.trim()+". ";
  if(active.length)status.textContent+="Column filters: "+active.map(([k])=>k+" = "+fields.get(k).value.trim()).join("; ")+". ";
  if(column.value)status.textContent+="Sorted within each table by "+column.value+" ("+(direction.value==="desc"?"descending":"ascending")+"). ";
  status.textContent+="Print reflects this view; Reset restores published row order and all rows.";
 }
 global.addEventListener("input",()=>apply());
 for(const x of fields.values())x.addEventListener("input",()=>apply());
 column.addEventListener("change",()=>apply(true));direction.addEventListener("change",()=>apply(true));
 document.getElementById("ds54-reset").addEventListener("click",()=>{global.value="";for(const x of fields.values())x.value="";column.value="";direction.value="asc";apply(true)});
 controls.hidden=false;apply();
}
// Runs only after search/sort has cached the exact published values. No link on served/embedded reports.
function ds55OfflineFileLinks(localFileHref){
 const notice=document.getElementById("ds55-link-status");
 if(location.protocol!=="file:"||location.hostname){
  notice.textContent="File opening is available when this SDIR is opened from its local Suitcase folder (not a hosted or embedded report).";
  return;
 }
 notice.textContent="Double-click a linked filename or use Open file. Keep the SDIR beside its Suitcase files. Browser settings determine preview or download; a link does not verify the current file. Open only trusted files.";
 for(const label of document.querySelectorAll("[data-ds55-file]")){
  const name=label.textContent,href=localFileHref(name);
  if(!href)continue;
  const link=document.createElement("a");link.className="ds55-open";link.textContent="Open file";link.setAttribute("aria-label","Open file: "+name);
  link.setAttribute("href",href);link.target="_blank";link.rel="noopener noreferrer";
  label.after(link);label.classList.add("ds55-linked");
  label.title="Double-click to open this file";
  label.addEventListener("dblclick",e=>{if(e.button!==0)return;e.preventDefault();link.click()});
 }
}
const ds55Notice='<p id="ds55-link-status">File opening requires JavaScript and a locally opened SDIR beside the Suitcase files. Only supported, observed filenames are linked; other files remain listed.</p><p class="ds55-note">The snapshot records earlier file observations. Missing or changed files are possible; links are not integrity checks or access controls. No executable or unknown file types are linked. A browser may preview or download a supported file, and opened documents may contain active content.</p>';
const ds55Style='.ds55-open{display:inline-block;margin-inline-start:.7em;color:inherit;text-decoration:underline;font-size:.86em;white-space:nowrap}.ds55-open:focus-visible{outline:2px solid currentColor;outline-offset:2px}.ds55-linked{cursor:pointer}.ds55-note,#ds55-link-status{font-size:.9em}@media print{.ds55-open{display:none!important}}';
const ds54Controls='<section id="ds54-controls" hidden><div class="ds54-query"><label>Search all columns <input id="ds54-search" type="search" placeholder="Search visible and hidden values"></label><label>Sort column <select id="ds54-sort"></select></label><label>Direction <select id="ds54-direction"><option value="asc">Ascending</option><option value="desc">Descending</option></select></label><button id="ds54-reset" type="button">Reset search and sort</button></div><details><summary>Filter individual columns (combined)</summary><div id="ds54-filters" class="ds54-query"></div></details></section><p id="ds54-status" role="status" aria-live="polite"></p>';
const ds54Style='[hidden]{display:none!important}.ds54-query{display:flex;flex-wrap:wrap;align-items:end;gap:12px;margin:12px 0}.ds54-query label{display:flex;flex-direction:column;gap:4px}.ds54-query input,.ds54-query select{font:inherit;max-width:100%;padding:5px}.ds54-query button{font:inherit;padding:5px}#ds54-status{font-size:.9em}@media print{#ds54-controls,.ds51-controls{display:none!important}}';
function report(target,state,manifest,context){
 let html=withContext(target,state,true,()=>cp027DirectoryReport(target,new Date(),context+'<p>SDIR — annotated directory snapshot. Publication Certificate: '+E(manifest.certificate)+'. Receipt: '+E(manifest.receipt)+'. Previous SDIR: '+E(manifest.prior||"None selected")+'. File sizes and timestamps are observations, not content verification. Descriptions and tags are author-supplied; review before sharing.</p>'));
 html=html.replace("</head>","<style>"+style.textContent+ds54Style+ds55Style+"</style></head>").replace("</body>",()=>'<script type="application/json" id="ds51-directory-data">'+C.json(manifest)+'<\/script><script>document.querySelectorAll("[data-ds51-toggle]").forEach(function(c){c.addEventListener("change",function(){document.querySelectorAll("[data-ds51-col="+c.dataset.ds51Toggle+"]").forEach(function(x){x.hidden=!c.checked})})});('+ds54OfflineDirectory.toString()+')();('+ds55OfflineFileLinks.toString()+')('+C.localFileHref.toString()+');<\/script></body>');
 html=html.replace(/(<h1[^>]*>[^<]*<\/h1>)/,"$1"+offlineControls(state)+ds54Controls+ds55Notice);return html;
}
async function busy(target,s,fn){
 if(!available())return;certBusy=true;updateSuitcaseChrome();
 try{await fn()}catch(e){s.status="DS-DIRECTORY refused: "+e.message;appendLog("[DS-DIRECTORY] "+s.status)}
 finally{certBusy=false;updateSuitcaseChrome();render();paintStatus(s)}
}
async function publish(target,s){
 return busy(target,s,async()=>{
  if(target.scanError||!target.scannedUtc)throw Error("Complete directory scan required.");
  await current(target);const active=await DS47UI.verify(target.handle),filename=name("SDIR","html"),receiptName=name("RCPT","txt"),start=new Date().toISOString(),clock=performance.now();
  const observed=new Map(target.files.map(f=>[f.name,f]));if([...s.map.values()].some(x=>C.has(x.metadata)&&!C.equal(x,observed.get(x.name))))throw Error("Draft metadata is bound to a changed or missing file. Restore a prior snapshot or discard drafts and review the current listing.");
  const certified=await(await target.handle.getFileHandle(active.certificateName)).getFile();if(certified.size>100000)throw Error("Certificate exceeds inspection bound");const data=cp040ParseCertificate(active.certificateName,await certified.text());const context="<details open><summary>Suitcase Purpose &amp; Context</summary><p>Recorded purpose: "+E(data.purpose||"Not recorded")+"</p><p>Supporting documentation: "+E(data.zip?.name||"None recorded")+" (recorded reference only; no input digest recomputed).</p></details>";
  const manifest=C.record(target.files,s.map,s.visible,s.prior,filename,active.certificateName,receiptName),bytes=new TextEncoder().encode(report(target,s,manifest,context));
  const result=await D.publish(target.handle,{filename,receiptName,bytes,meta:manifest,active,artifactClass:"SDIR",verify:()=>{if(suitcase!==target)throw Error("Suitcase changed");return DS47UI.verify(target.handle)},makeReceipt:(n,utc,sha,size)=>"RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "+JSON.stringify(n)+"\nRECEIPT_UTC: "+utc+"\nOPERATION: EXPORT SUITCASE DIRECTORY\nRUN_STARTED_UTC: "+start+"\nRUN_FINISHED_UTC: "+new Date().toISOString()+"\nRESULT: SUCCESS\nOUTPUT_FILENAME: "+JSON.stringify(filename)+"\nOUTPUT_SHA256: "+sha+"\nSDIR_SCHEMA_VERSION: 1\nPRIOR_SDIR: "+JSON.stringify(s.prior)+"\n"+DS47.receiptEvidence(active,{elapsedMs:Math.round(performance.now()-clock),outputBytes:size,fileCount:manifest.files.length})});
  s.prior=result.filename;s.dirty=false;s.status="Published "+result.filename+" and linked Receipt. Historical snapshots retained.";appendLog("[DS-DIRECTORY] "+s.status);
  // Only observe our two newly published artifacts; legacy refresh can inspect source/column content.
  try{for(const n of [result.filename,result.receiptName]){const f=await(await target.handle.getFileHandle(n)).getFile();target.files.push({name:n,type:cp026Class(n),size:f.size,modified:f.lastModified,...(n===result.receiptName?{rcpText:new TextDecoder().decode(result.receiptBytes)}:{})})}target.files.sort((a,b)=>a.name.localeCompare(b.name))}
  catch(e){s.status+=" Inventory refresh required: "+e.message;target.scanError="Publication retained; refresh required"}
 });
}
// Restore only inert JSON from a locally retained report; never execute the snapshot or read source contents.
async function readSnapshot(target,filename,charge=()=>{}){
 if(!C.sdirId(filename,D.identity))throw Error("Invalid canonical SDIR filename");
 const observed=new Map(target.files.map(f=>[f.name,f]));
 async function read(n,limit){const f=await(await target.handle.getFileHandle(n)).getFile();if(!C.equal(observed.get(n),{name:n,size:f.size,modified:f.lastModified}))throw Error("Artifact changed since directory scan: "+n);if(f.size>limit)throw Error("Artifact exceeds inspection bound: "+n);charge(f.size);return new Uint8Array(await f.arrayBuffer())}
 const bytes=await read(filename,64*1024*1024),parsed=C.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes),filename),rid=D.identity(parsed.manifest.receipt),cid=D.identity(parsed.manifest.certificate);
 if(rid?.cls!=="RCPT"||rid.ext!=="txt"||cid?.cls!=="CERT"||cid.ext!=="html")throw Error("Missing valid SDIR Receipt or recorded Certificate reference");
 const r=D.receipt(rid.name,new TextDecoder("utf-8",{fatal:true}).decode(await read(rid.name,16*1024*1024))).fields,sha=await DS47.sha256(bytes);
 if(r.OPERATION!=="EXPORT SUITCASE DIRECTORY"||r.RESULT!=="SUCCESS"||r.OUTPUT_FILENAME!==filename||r.OUTPUT_SHA256!==sha||r.DS47_CERTIFICATE_FILENAME!==parsed.manifest.certificate||r.SDIR_SCHEMA_VERSION!=="1")throw Error("SDIR and retained Receipt do not agree");
 return parsed;
}
function applySnapshot(s,filename,parsed,files,origin){
 const {map,visible,skipped,newFiles}=C.reconcile(parsed,files);s.map=map;s.visible=visible;s.prior=filename;s.dirty=false;
 s.status=(origin==="automatic"?"Automatically loaded ":"Loaded ")+map.size+" annotated files from snapshot; "+skipped+" changed or missing files skipped; "+newFiles+" new inventory files unannotated. "+(origin==="automatic"?"Automatic":"Manual")+" SDIR: "+filename+". Recorded digest matches; this is not authentication.";
}
async function restore(target,s,filename){
 if(!filename)return;return busy(target,s,async()=>{
  if(s.dirty&&!window.confirm("Discard unsaved directory metadata and load this snapshot?"))return;
  await DS47UI.verify(target.handle);await current(target);const parsed=await readSnapshot(target,filename);await current(target);
  if(suitcase!==target)throw Error("Suitcase changed");
  applySnapshot(s,filename,parsed,target.files,"manual");
 });
}
async function latestRestore(target,s,origin){
 await DS47UI.verify(target.handle);await current(target);
 const result=await C.latest(target.files,D.identity,(filename,charge)=>readSnapshot(target,filename,charge));
 await current(target);if(suitcase!==target)throw Error("Suitcase changed");
 for(const x of result.rejected)appendLog("[DS-DIRECTORY] Skipped invalid SDIR "+x.filename+" · "+x.reason);
 const warning=result.rejected.length?" "+result.rejected.length+" invalid SDIR candidate(s) skipped; details in execution console. "+result.rejected.slice(0,2).map(x=>x.filename+": "+x.reason).join(" | "):"";
 if(result.kind==="loaded"){applySnapshot(s,result.filename,result.parsed,target.files,origin);s.status+=warning}
 else if(result.kind==="none"){s.map=new Map();s.visible=new Set(C.columns.map(([k])=>k));s.prior=null;s.dirty=false;s.status=warning.trim()}
 else if(result.kind==="ambiguous")s.status="Latest SDIR ambiguous (equal UTC publication timestamp). Select a retained snapshot explicitly: "+result.names.join(", ")+warning;
 else s.status="Automatic SDIR recovery limit reached. Select a retained snapshot explicitly."+warning;
 appendLog("[DS-DIRECTORY] "+s.status);
}
// A newly selected folder clears the active Suitcase before certification. A recertification
// within the same active session must not replace drafts or a manually selected history.
const oldActivate=activateSuitcase;
activateSuitcase=async function(...args){
 const opening=!suitcase,target=await oldActivate(...args);
 if(opening){drafts.delete(target);stateFor(target).autoPending=true}
 return target;
};
const oldScan=scanSuitcase;
scanSuitcase=async function(target){
 await oldScan(target);
 if(target!==suitcase)return;
 const s=stateFor(target);if(!s.autoPending)return;s.autoPending=false;
 try{await latestRestore(target,s,"automatic")}catch(e){s.status="Automatic SDIR restoration did not complete: "+e.message+". Refresh inventory and use Load latest valid.";appendLog("[DS-DIRECTORY] "+s.status)}
};
const oldDirectory=renderDirectory;
renderDirectory=function(){
 oldDirectory();$("heading").textContent="Directory";const target=suitcase;if(!target)return;
 const s=stateFor(target),search=$("dirSearch"),exportButton=$("exportDirectory");search.placeholder="Filter by alias, filename, Store, class or metadata";exportButton.textContent="Publish SDIR snapshot";exportButton.disabled=!available()||!!target.scanError||!target.scannedUtc;exportButton.onclick=()=>publish(target,s);installDirectoryMore(exportButton);
 const controls=el("div");controls.className="ds51-controls";controls.innerHTML=offlineControls(s);
 for(const c of controls.querySelectorAll("[data-ds51-toggle]")){c.disabled=!available();c.onchange=()=>{if(c.checked)s.visible.add(c.dataset.ds51Toggle);else s.visible.delete(c.dataset.ds51Toggle);s.dirty=true;s.status="Column visibility changed — publish to retain.";renderDirectoryRows();paintStatus(s)}}
 const sort=el("select");sort.setAttribute("aria-label","Sort directory metadata");const none=el("option","Original order");none.value="";sort.append(none);for(const [k,l] of C.columns){const o=el("option","Sort by "+l);o.value=k;sort.append(o)}sort.value=s.sort;sort.onchange=()=>{s.sort=sort.value;renderDirectoryRows()};controls.append(sort);
 const desc=el("button",s.descending?"Descending":"Ascending");desc.onclick=()=>{s.descending=!s.descending;desc.textContent=s.descending?"Descending":"Ascending";renderDirectoryRows()};controls.append(desc);
 const load=el("select");load.setAttribute("aria-label","Retained SDIR snapshot");const placeholder=el("option","Select retained SDIR");placeholder.value="";load.append(placeholder);for(const f of target.files.filter(f=>C.sdirId(f.name,D.identity)).sort(cp026Sort)){const o=el("option",f.name);o.value=f.name;load.append(o)}const restoreButton=el("button","Load metadata");restoreButton.disabled=!available();restoreButton.onclick=()=>restore(target,s,load.value);load.value=s.prior||"";controls.append(load,restoreButton);const latestButton=el("button","Load latest valid");latestButton.disabled=!available();latestButton.onclick=()=>busy(target,s,async()=>{if(s.dirty&&!window.confirm("Discard unsaved directory metadata and load the latest valid snapshot?"))return;await latestRestore(target,s,"manual")});controls.append(latestButton);
 const clear=el("button","Clear All Annotations");clear.type="button";clear.id="ds63-clear-annotations";clear.disabled=!available();
 clear.onclick=()=>{
  if(!available()||target!==suitcase)return;
  if(!window.confirm("Clear all descriptions, tags and row colours in this Suitcase's working directory, including hidden or filtered annotations? No underlying files or published SDIR snapshots will be changed. Publish a new SDIR snapshot to retain the clean start."))return;
  if(!available()||target!==suitcase)return;
  Object.assign(s,C.clearAnnotations(s));s.status="All annotations cleared — draft only. Publish an SDIR snapshot to retain the clean start. Earlier snapshots are unchanged.";
  renderDirectoryRows();paintStatus(s);
 };controls.append(clear);
 const discard=el("button","Discard draft metadata");discard.disabled=!available();discard.onclick=()=>{if(s.prior){restore(target,s,s.prior);return}if(window.confirm("Discard all current draft metadata and visibility settings?")){drafts.delete(target);renderDirectory()}};controls.append(discard);
 const status=el("p");status.id="ds51-status";status.setAttribute("role","status");$("dirRows").before(controls,status);paintStatus(s);
};
const oldAuthorize=authorizeSuitcase;
authorizeSuitcase=async function(...args){if(suitcase&&stateFor(suitcase).dirty&&!window.confirm("Directory metadata changes are not retained. Leave this Suitcase without publishing?"))return;return oldAuthorize(...args)};
$("chooseSuitcase").onclick=authorizeSuitcase;
window.addEventListener("beforeunload",e=>{if(suitcase&&stateFor(suitcase).dirty){e.preventDefault();e.returnValue=""}});
})();
