function ds82Fields(r,off){
 const p=ds82State(r),maps=ds33Currents(),m=maps.find(x=>x.name===p.map),cols=(m?.rows||[]).filter(cp032IsCol);
 const option=(v,t,sel)=>'<option value="'+esc(v)+'"'+(v===sel?' selected':'')+'>'+esc(t)+'</option>';
 const rows=Array.from({length:3},(_,i)=>{
  const key=p.sortKeys[i],choices=cols.filter(c=>c[7]===key?.column||!p.sortKeys.some((k,j)=>j!==i&&k.column===c[7]));
  return '<div class="ds72-row" style="align-items:end"><label class="field" style="flex:1"><span>'+["Primary sort column","Secondary sort column (optional)","Tertiary sort column (optional)"][i]+'</span><select id="ds82-key-'+i+'"'+disabled(off||!m||i>p.sortKeys.length)+'>'+option("","Choose column…",key?.column||"")+choices.map(c=>option(c[7],c[6],key?.column)).join("")+'</select></label><label class="field"><span>Direction</span><select id="ds82-dir-'+i+'"'+disabled(off||!key)+'>'+option("ASC","Ascending",key?.direction||"ASC")+option("DESC","Descending",key?.direction||"ASC")+'</select></label></div>';
 }).join("");
 return '<label class="field"><span>Store</span><select id="ds82-store"'+disabled(off)+'>'+option("","Choose Store…",p.map)+maps.map(x=>option(x.name,x.store,p.map)).join("")+'</select></label>'+rows+
 '<label class="field"><span>Output CSV Filename</span><input id="ds82-output" maxlength="200" placeholder="Sorted.csv" value="'+esc(p.output||"")+'"'+disabled(off)+'></label>'+
 '<section class="ds71-usage-notes"><h3>Usage Notes</h3><p>Sort one to three distinct materialized columns as text in priority order. Equal keys retain original SRID order. Output includes every original source column and all rows, not transformed values or selected columns only.</p><p>Text ordering is case-sensitive, with spaces preserved. Requires the unchanged original source CSV and temporary browser-local disk space. This build supports up to 50 million rows and a maximum of 512 MiB per materialized sort key. No source fingerprint is generated.</p></section>'+
 '<label class="field"><span>Comments (optional)</span><textarea id="ds82-comments" class="ds-work-order-comments" maxlength="10000" rows="4"'+disabled(off)+'>'+esc(r.node.notes||"")+'</textarea></label><div id="ds82-configuration" role="status"></div>';
}
function ds82BindFields(r,paint,rerender){
 const p=ds82State(r);$("ds82-store").onchange=e=>{p.map=e.target.value;p.sortKeys=[];rerender()};
 for(let i=0;i<3;i++){
  $("ds82-key-"+i).onchange=e=>{const v=e.target.value;if(!v)p.sortKeys.splice(i);else if(i<p.sortKeys.length)p.sortKeys[i].column=v;else if(i===p.sortKeys.length)p.sortKeys.push({column:v,direction:"ASC"});rerender()};
  $("ds82-dir-"+i).onchange=e=>{if(p.sortKeys[i])p.sortKeys[i].direction=e.target.value;paint()};
 }
 $("ds82-output").oninput=e=>{p.output=e.target.value;paint()};$("ds82-comments").oninput=e=>{r.node.notes=e.target.value;paint()};
}
function ds82Ready(r){
 if(!certified())throw Error("Certify the active Suitcase.");
 const model=ds33Model(r);ds33Draft(r);const master=ds30.key(model.name)==="workflow definition"?"Sort & Build CSV workflow":"Workflow definition";
 return {model,text:ds30.serialize({main:[master],procedures:[{name:master,calls:[model.name]}],subprocedures:[model]})};
}
ds82FinalizeSort=()=>{
cp031Editor=function(r){
 if(!ds33State(r).sortKeys)return ds82Base.editor(r);
 return '<div class="section wo-section"><div class="sectionbody ds72-fields">'+ds82Fields(r,!!activeMat||!!activeUtf8||certBusy)+'<pre id="ds82-steps" class="ds30-code-preview"></pre><button id="ds82-native-run" class="primary">Sort & Build CSV</button><p id="ds82-status" role="status">'+esc(ds33State(r).mat?.text||"Not executed")+'</p></div></div>';
};
cp031Bind=function(r){
 if(!ds33State(r).sortKeys)return ds82Base.bind(r);
 const paint=()=>{try{const v=ds82Ready(r);$("ds82-configuration").textContent="Configuration valid";ds30PaintPreview($("ds82-steps"),ds30.stepText(v.model));$("ds82-native-run").disabled=!!activeMat||!!activeUtf8||certBusy||!r.node.enabled;}catch(e){$("ds82-configuration").textContent=e.message;$("ds82-native-run").disabled=true;}ds31WorkspaceChanged();};
 ds82BindFields(r,paint,render);$("ds82-native-run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds33Run(r)}catch(e){appendLog("[Sort & Build CSV] "+e.message);cp026Error(e.message);render()}};paint();
};

 const group=$("ds69-filtering-group"),select=group?.querySelector('[data-ds46-feature="select"]'),filter=group?.querySelector('[data-ds46-feature="buildcsv"]');
 if(!select||!filter)throw Error("Build 82 navigation anchors missing");
 const button=document.createElement("button");button.type="button";button.className="ds46-feature";button.dataset.ds46Feature="sortbuildcsv";button.textContent="Sort & Build CSV";
 const divider=document.createElement("div");divider.id="ds82-divider";divider.setAttribute("aria-hidden","true");divider.style.cssText="height:1px;background:var(--line);margin:5px 10px;pointer-events:none";
 select.after(button,divider);filter.textContent="Filter & Build CSV";
 const route="DS82 Direct Sort CSV",featureName="Sort & Build CSV";let session=null,executing=false;
 const blocked=()=>executing||busy||reading||choosing||lock()||validation?.phase==="checking";
 function draft(){if(session?.target!==suitcase){const ref={kind:"procedure",order:{name:"Sort & Build CSV workflow"},node:{id:newUuidV4(),fxId:"buildcsv",name:featureName,enabled:true,notes:""}};ds82State(ref);session={target:suitcase,ref,previous:null,notice:""};}return session;}
 const el=id=>$("ds82-"+id);
 function paint(d){
  let valid=null;try{valid=ds82Ready(d.ref);el("configuration").textContent="Configuration valid"}catch(e){el("configuration").textContent=e.message}
  for(const id of ["view","export","run"])el(id).disabled=!valid||blocked();
  el("summary").textContent=d.previous?(valid?.text===d.previous.text?"Executed · ":"Previous configuration executed · ")+d.previous.summary:"Not executed";
  el("preview").hidden=!d.previous;el("preview").disabled=blocked()||!d.previous?.file;
 }
 const previous=renderContent;
 renderContent=function(...args){
  if(view!==route)return previous(...args);
  if(!certified()&&!lock()&&!executing){view="Suitcases";return previous(...args)}
  const d=draft(),r=d.ref,p=ds82State(r),off=blocked();
  document.querySelector(".workhead").hidden=false;$("crumb").textContent="Data Preparation (CSV) / Sort & Build CSV";$("heading").textContent=featureName;$("viewstatus").textContent="";
  $("content").innerHTML='<section id="ds82-editor" class="section wo-section"><div class="sectionbody ds72-fields"><label class="field"><span>Work Order Name</span><input id="ds82-name" maxlength="120" value="'+esc(r.node.name)+'"'+disabled(off)+'></label>'+ds82Fields(r,off)+
    '<div class="actions"><button id="ds82-view" type="button">View Workflow</button><button id="ds82-export" type="button">Export Workflow</button><button id="ds82-run" type="button" class="primary">Sort & Build CSV</button><button type="button" data-execution-console>View Execution Console</button></div>'+ds72DirectMarkup(d)+
    '<p id="ds82-status" role="status">'+esc(d.notice||p.mat?.text||"No sorted CSV generated yet.")+'</p><p id="ds82-summary" role="status"></p><button id="ds82-preview" type="button" hidden>Preview Result</button>'+
    '<dialog id="ds82-viewer"><div class="ds72-row"><h2 id="ds82-dialog-title">View Workflow</h2><button id="ds82-close" type="button" autofocus>Close</button></div><pre id="ds82-text" class="ds30-code-preview" tabindex="0"></pre><button id="ds82-copy" type="button">Copy Workflow</button><span id="ds82-copy-status" role="status"></span></dialog></div></section>';
  const repaint=()=>paint(d);ds82BindFields(r,repaint,render);el("name").oninput=e=>{r.node.name=e.target.value;repaint()};
  el("view").onclick=()=>{if(blocked())return;try{el("dialog-title").textContent="View Workflow";ds30PaintPreview(el("text"),ds82Ready(r).text);el("copy").hidden=false;el("copy-status").textContent="";el("viewer").showModal()}catch(e){repaint()}};
  el("close").onclick=()=>el("viewer").close();el("copy").onclick=async()=>{try{await navigator.clipboard.writeText(el("text").textContent);el("copy-status").textContent="Workflow copied."}catch(e){el("text").focus();el("copy-status").textContent="Copy unavailable; select and copy the workflow text."}};
  el("export").onclick=()=>{if(!blocked())try{downloadWorkflow(ds82Ready(r).text,"Sort & Build CSV.dsworkflow")}catch(e){repaint()}};
  el("preview").onclick=async()=>{if(blocked()||!d.previous?.file)return;const x=d.previous;
   try{const h=await d.target.handle.getFileHandle(x.published),f=await h.getFile();if(d.target!==suitcase||!certified()||!await h.isSameEntry(x.handle)||f.size!==x.file.size||f.lastModified!==x.file.lastModified)throw Error("Exported CSV changed; preview refused");const bytes=await f.slice(0,65536).arrayBuffer();if(d.target!==suitcase||blocked())return;el("dialog-title").textContent=f.name+(f.size>65536?" — first 64 KiB":"");el("text").textContent=new TextDecoder("utf-8",{fatal:true}).decode(bytes,{stream:f.size>65536});el("copy").hidden=true;el("copy-status").textContent="";el("viewer").showModal()}catch(e){d.notice=e.message;el("status").textContent=e.message}
  };
  el("run").onclick=async()=>{
   if(blocked())return;let current;try{current=ds82Ready(r)}catch(e){repaint();return}
   const target=d.target;executing=true;busy=true;d.notice="";ds72StartDirect(d);update();render();
   try{await verifySession({target,name:target.certificate});if(target!==suitcase||!certified())throw Error("Suitcase changed");
    const facts=await ds33Run(r);if(facts?.result!=="SUCCESS"||!facts.receipt)throw Error("Sort did not retain a successful Receipt.");
    d.previous={text:current.text,receipt:facts.receipt,published:facts.published,summary:facts.published+" · "+facts.sourceWidth+" columns · "+facts.stats.rows.toLocaleString()+" rows · "+facts.stats.output.toLocaleString()+" bytes · Receipt: "+facts.receipt};
    try{d.previous.handle=await target.handle.getFileHandle(facts.published);d.previous.file=await d.previous.handle.getFile()}catch(e){d.notice="CSV and Receipt retained; preview unavailable."}ds72FinishDirect(true);
   }catch(e){ds72FinishDirect(false,e.message);d.notice="Execution refused: "+e.message;appendLog("[Sort & Build CSV] "+e.message)}
   finally{executing=false;busy=false;await scanSuitcase(target).catch(()=>{});render();if(loaded?.model.jobs.length>1&&certified())void autoPlan()}
  };
  cp031BindConsoleShortcut();repaint();ds72PaintDirect();
 };
 button.onclick=()=>{if(!blocked()&&certified()){draft();view=route;selection=null;render();$("heading")?.focus?.({preventScroll:true})}};
 const inheritedExport=dsWorkspaceExportBind;dsWorkspaceExportBind=function(...args){if(view===route)return;return inheritedExport(...args)};
 const inheritedRender=render;render=function(...args){const result=inheritedRender(...args);
  button.disabled=!certified()||blocked();if(view===route){$("viewstatus").hidden=true;button.setAttribute("aria-current","true");$("ds46-master").hidden=true;$("ds46-jump-orders").hidden=true;$("ds46-jump-features").hidden=true;}else button.removeAttribute("aria-current");return result};
 button.disabled=!certified()||blocked();
}
