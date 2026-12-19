/* Build 34 adds a transient, certified read-only workspace. No Work Order,
   writing API, receipt, export, successor SMAP or on-disk index is invoked. */
const ds34Core=ds34PreviewCore(),ds34Cache=new ds34Core.IndexCache();
let ds34State=null;
function ds34NewState(){return {target:suitcase,certificate:suitcase?.certificate,scan:suitcase?.scannedUtc,map:"",chosen:[],expr:"",mode:"first",start:"0",end:"",pageSize:50,result:null,selection:null,detail:null,status:"Choose a Store and columns."};}
function ds34StateNow(){
 if(!ds34State||ds34State.target!==suitcase||ds34State.certificate!==suitcase?.certificate||ds34State.scan!==suitcase?.scannedUtc){ds34Cache.clear();ds34State=ds34NewState();}
 return ds34State;
}
function ds34Available(){return !!suitcase?.certificate&&!suitcase.scanError&&!cp040Dirty(cp040Context)&&!(suitcase.inventoryWarnings||[]).length;}
function ds34MapsGUI(){return ds34Available()?cp031CurrentGUI():[];}
function ds34Resolve(map,ref,kind){
 const matches=map.rows.filter(x=>(!kind||(kind==="mask"?cp032IsMask(x):cp032IsCol(x)))&&(x[7]===ref||x[6]===ref));
 if(matches.length!==1||matches[0][1]!==map.rid)throw Error("Missing, ambiguous or incompatible governed artifact");
 return matches[0];
}
function ds34Configure(p){
 const map=ds34MapsGUI().find(x=>x.name===p.map);
 if(!map||p.chosen.length<1||p.chosen.length>32||new Set(p.chosen).size!==p.chosen.length)throw Error("Choose a current Store and 1–32 distinct columns or masks");
 if(!["first","last","range"].includes(p.mode)||!ds34Core.PAGE_SIZES.includes(p.pageSize))throw Error("Invalid preview settings");
 if(p.mode==="range"&&(!/^\d{1,20}$/.test(p.start)||!/^\d{1,20}$/.test(p.end)||BigInt(p.start)>BigInt(p.end)))throw Error("Enter a valid inclusive Row Number Range");
 const columns=p.chosen.map(r=>ds34Resolve(map,r)),tree=ds33Core.mapRefs(ds33Core.parse(p.expr),r=>ds34Resolve(map,r,"mask")[7]);
 return {map,columns,tree,mode:p.mode,start:p.start,end:p.end,pageSize:p.pageSize};
}
// Strict current Store/lineage resolution, bound to the last certified directory inventory.
// We inspect actual MAP files rather than trusting a GUI alias or equal row count.
async function ds34MapsRead(dir,guard,stats){
 const names=[],maps=[];
 for await(const [name,h] of dir.entries()){
  guard();names.push(name);
  if(h.kind!=="file"||!/^__DS__(?:MAP|SMAP)__/i.test(name))continue;
  const file=await h.getFile();if(file.size>CP029_LIMIT)throw Error("Governed MAP exceeds review bound");
  const raw=new Uint8Array(await file.arrayBuffer());guard();if(raw.length!==file.size)throw Error("Short governed MAP read");
  stats.metaBytes+=raw.length;stats.metaReads++;
  if(cp029Profile(raw))cp029ParseMap(name,raw);else maps.push(cp026ParseMap(name,raw));
 }
 if(names.some(n=>/^__DS__(?:SCR|SCRT)__/i.test(n)))throw Error("Unresolved scratch evidence; refresh the certified Suitcase");
 const refs=new Set(maps.flatMap(m=>[m.rid,...m.rows.map(r=>r[7])]));
 if(names.some(n=>/^__DS__(?:RID|SRID|COL|COLM|MSK|MASK)__/i.test(n)&&!refs.has(n)))throw Error("Unassociated governed artifact");
 const current=cp026CurrentMaps(maps);
 return {current,signature:JSON.stringify(maps.sort((a,b)=>a.name.localeCompare(b.name)))};
}
async function ds34BindInputs(target,cfg,guard,stats){
 const dir=target.handle;guard();if(await dir.queryPermission({mode:"read"})!=="granted")throw Error("Read permission required");
 const initial=await ds34MapsRead(dir,guard,stats),map=initial.current.find(x=>x.name===cfg.map.name);
 if(!map||JSON.stringify(map)!==JSON.stringify(cfg.map))throw Error("Current Store changed; refresh the Suitcase");
 const files=new Map();
 async function bind(name,kind,alias,header){
  if(files.has(name))return files.get(name);
  guard();const h=await dir.getFileHandle(name),f=await h.getFile(),old=target.files.find(x=>x.name===name);
  if(!old||f.name!==name||f.size!==old.size||f.lastModified!==old.modified||!Number.isSafeInteger(f.size))throw Error("Governed input changed since certification/scan: "+alias);
  const entry={name,kind,alias,header,file:f,handle:h};files.set(name,entry);guard();return entry;
 }
 const cert=await bind(target.certificate,"metadata","Suitcase certificate"),smap=await bind(map.name,"metadata","Current Store");
 if(cert.file.size>100000)throw Error("Certificate review bound exceeded");
 const certText=await cert.file.text();stats.metaBytes+=cert.file.size;stats.metaReads++;
 cp040ParseCertificate(cert.name,certText);guard();
 // Explicit physical bindings. Header is the source header, not the display alias.
 const rid=await bind(map.rid,"rid","Row Number");
 async function selected(row){const isMask=cp032IsMask(row);return bind(row[7],isMask?"mask":"col",row[6],isMask?null:cp025Encoder.encode("\uFEFF"+(row[5]===""?'""':cp025Quote(row[5]))+"\n"));}
 const columns=[];for(const row of cfg.columns)columns.push(await selected(ds34Resolve(map,row[7])));
 const masks=[];for(const ref of ds33Core.inspect(cfg.tree))masks.push(await selected(ds34Resolve(map,ref,"mask")));
 async function check(){
  guard();const final=await ds34MapsRead(dir,guard,stats);
  if(final.signature!==initial.signature)throw Error("Store map collection changed; preview invalidated");
  for(const e of files.values()){
   const h=await dir.getFileHandle(e.name),f=await h.getFile();guard();
   if(!await h.isSameEntry(e.handle)||f.name!==e.name||f.size!==e.file.size||f.lastModified!==e.file.lastModified)throw Error("Governed input changed during preview");
  }
 }
 return {rid,columns,masks,check,namespace:JSON.stringify([target.certificate,target.scannedUtc,smap.name,smap.file.size,smap.file.lastModified])};
}
function ds34Invalidate(p,clearIndex=false){p.result=null;p.selection=null;p.detail=null;if(clearIndex)ds34Cache.clear();}
function ds34Status(p,text){p.status=text;if(view==="Preview Data"&&$("ds34Status"))$("ds34Status").textContent=text;}
function ds34Entry(map,ref){
 if(activeMat||activeUtf8||certBusy||!ds34Available())return;
 const p=ds34StateNow();ds34Invalidate(p);
 p.map=map.name;p.chosen=ref?[ref]:map.rows.filter(cp032IsCol).slice(0,32).map(r=>r[7]);p.expr="";p.mode="first";p.start="0";p.end="";p.status="Ready to preview. No files will be written.";
 navigate("Preview Data");
}
function ds34Render(){
 document.querySelector(".workhead").hidden=false;$("crumb").textContent="Workspace";$("heading").textContent="Preview Data";$("viewstatus").textContent="Read only";
 const p=ds34StateNow(),maps=ds34MapsGUI(),map=maps.find(x=>x.name===p.map),busy=!!activeMat||!!activeUtf8||certBusy;
 if(!ds34Available()){$("content").innerHTML='<div class="section"><div class="sectionbody"><p>Choose and certify a Suitcase with a resolved current Store before previewing governed data.</p><button id="ds34Choose">Suitcases</button></div></div>';$("ds34Choose").onclick=()=>navigate("Suitcases");return;}
 const opt=(value,label,selected)=>'<option value="'+esc(value)+'" '+(value===selected?'selected':'')+'>'+esc(label)+'</option>';
 const rows=map?.rows||[],maskRows=rows.filter(cp032IsMask);
 const chooseGroup=(label,items)=>'<fieldset class="ds34-picker"><legend>'+esc(label)+'</legend>'+(items.length?items.map(r=>'<label><input type="checkbox" data-ds34-col="'+esc(r[7])+'" '+(p.chosen.includes(r[7])?'checked':'')+' '+(busy||(!p.chosen.includes(r[7])&&p.chosen.length>=32)?'disabled':'')+'> '+esc(r[6])+'</label>').join(""):'<p class="small muted">None</p>')+'</fieldset>';
 const ordering=p.chosen.map((ref,i)=>'<div class="cp033-order"><span>'+esc(rows.find(r=>r[7]===ref)?.[6]||ref)+'</span><button type="button" data-ds34-move="'+i+':-1" '+(i===0?'disabled':'')+' aria-label="Move column up">↑</button><button type="button" data-ds34-move="'+i+':1" '+(i===p.chosen.length-1?'disabled':'')+' aria-label="Move column down">↓</button></div>').join("");
 const result=p.result,columns=result?.columns||[];
 const grid=result?'<div class="ds34-results"><div class="ds34-toolbar"><button id="ds34Prev" '+(!result.prev?'disabled':'')+'>Previous</button><span>Page '+result.page+(result.totalPages?' of '+result.totalPages:'')+'</span><button id="ds34Next" '+(!result.next?'disabled':'')+'>Next</button><span class="small muted">'+result.rows.length+' rows displayed · '+(result.total!==null?result.total.toLocaleString()+' in this preview':'matching total not yet counted')+'</span></div><div class="ds34-toolbar"><button id="ds34ViewCell" disabled>Inspect cell</button><button id="ds34CopyCell" disabled>Copy cell</button><button id="ds34CopySelection" disabled>Copy selection</button><button id="ds34CopyPage" '+(!result.rows.length?'disabled':'')+'>Copy page</button><label class="small"><input id="ds34Headers" type="checkbox" checked> Include headers</label></div>'+(result.rows.length?'<div class="ds34-grid" tabindex="0" aria-label="Read-only preview table"><table><thead><tr><th scope="col">Row Number</th>'+columns.map(c=>'<th scope="col" title="'+esc(c.alias)+'">'+esc(c.alias)+(c.kind==="mask"?'<span class="small muted"> (mask)</span>':'')+'</th>').join("")+'</tr></thead><tbody>'+result.rows.map((r,i)=>'<tr>'+[{text:r.rowNumber,bytes:r.rowNumber.length,truncated:false},...r.cells].map((cell,j)=>'<td><button type="button" data-ds34-cell="'+i+':'+j+'" aria-pressed="false" class="ds34-cell" title="'+(cell.truncated?'Inspect full value':cell.text===''?'Empty value':'Select cell')+'">'+(cell.text===''?'<span class="muted">[empty]</span>':esc(cell.text))+(cell.truncated?'<span class="muted">…</span>':'')+'</button></td>').join("")+'</tr>').join("")+'</tbody></table></div>':'<p class="intro">No matching rows in this selection.</p>')+'</div>':"";
 $("content").innerHTML='<div class="section"><div class="sectionhead"><h3>Preview Data</h3></div><div class="sectionbody"><p class="small muted">Read-only inspection. Row Number is the original decimal row identity, starting at 0. Filters do not renumber rows. Only data actually read is validated.</p><label class="field"><span>Store</span><select id="ds34Map">'+opt("","Choose Store…",p.map)+maps.map(m=>opt(m.name,m.store,p.map)).join("")+'</select></label>'+(map?'<div class="ds34-toolbar"><button id="ds34All">Select all columns (up to 32)</button><button id="ds34Clear">Clear selection</button><span>'+p.chosen.length+' / 32 selected</span></div><div class="ds34-pickers">'+chooseGroup("Source and derived columns",rows.filter(cp032IsCol))+chooseGroup("Governed masks (display only)",maskRows)+'</div><details><summary>Selected column order</summary>'+ordering+'</details>':'')+'<div class="ds34-toolbar"><label class="field"><span>Row selection</span><select id="ds34Mode">'+opt("first","First 1,000 rows",p.mode)+opt("last","Last 1,000 rows",p.mode)+opt("range","Row Number Range",p.mode)+'</select></label><label class="field"><span>Rows per page (maximum)</span><select id="ds34Size">'+ds34Core.PAGE_SIZES.map(n=>opt(n,String(n),p.pageSize)).join("")+'</select></label></div>'+(p.mode==="range"?'<div class="ds34-toolbar"><label class="field"><span>Start Row Number</span><input id="ds34Start" inputmode="numeric" value="'+esc(p.start)+'"></label><label class="field"><span>End Row Number (inclusive)</span><input id="ds34End" inputmode="numeric" value="'+esc(p.end)+'"></label></div>':'')+'<label class="field"><span>Governed filters (optional)</span><textarea id="ds34Expr" rows="2" placeholder="No filters applied">'+esc(p.expr)+'</textarea></label><div class="ds34-toolbar"><select id="ds34Mask" aria-label="Select a governed mask">'+opt("","Choose mask…","")+maskRows.map(r=>opt(r[6],r[6],"")).join("")+'</select><button id="ds34Insert">Insert mask</button>'+["AND","OR","XOR","NOT","(",")"].map(t=>'<button type="button" data-ds34-token="'+esc(t)+'">'+esc(t)+'</button>').join("")+'<button id="ds34ClearFilters">Clear filters</button></div><p class="small muted" id="ds34Expression"></p><div class="ds34-toolbar"><button class="primary" id="ds34Run">Preview</button><button id="cancelMat" '+(!busy?'disabled':'')+'>Cancel</button><span id="ds34Status" role="status" aria-live="polite">'+esc(p.status)+'</span></div>'+grid+'<div id="ds34Detail"></div></div></div>';
 const root=$("content");
 function ready(){try{const cfg=ds34Configure(p);$("ds34Expression").textContent=cfg.tree?ds33Core.format(ds33Core.parse(p.expr)):"All rows match (no filters).";$("ds34Run").disabled=busy;}catch(e){$("ds34Expression").textContent=e.message;$("ds34Run").disabled=true;}}
 function change(repaint=true){ds34Invalidate(p);p.status="Settings changed — select Preview.";if(repaint)render();else{$("ds34Status").textContent=p.status;root.querySelector(".ds34-results")?.remove();$("ds34Detail").innerHTML="";ready();}}
 $("ds34Map").onchange=e=>{p.map=e.target.value;p.chosen=(maps.find(m=>m.name===p.map)?.rows||[]).filter(cp032IsCol).slice(0,32).map(r=>r[7]);p.expr="";change();};
 if(map){$("ds34All").onclick=()=>{p.chosen=rows.filter(cp032IsCol).slice(0,32).map(r=>r[7]);change()};$("ds34Clear").onclick=()=>{p.chosen=[];change()};}
 root.querySelectorAll("[data-ds34-col]").forEach(el=>el.onchange=()=>{p.chosen=el.checked?[...p.chosen,el.dataset.ds34Col]:p.chosen.filter(n=>n!==el.dataset.ds34Col);change()});
 root.querySelectorAll("[data-ds34-move]").forEach(el=>el.onclick=()=>{const [i,d]=el.dataset.ds34Move.split(":").map(Number),j=i+d;if(j>=0&&j<p.chosen.length){[p.chosen[i],p.chosen[j]]=[p.chosen[j],p.chosen[i]];change()}});
 $("ds34Mode").onchange=e=>{p.mode=e.target.value;change()};$("ds34Size").onchange=e=>{p.pageSize=Number(e.target.value);change()};
 if(p.mode==="range"){$("ds34Start").oninput=e=>{p.start=e.target.value;change(false)};$("ds34End").oninput=e=>{p.end=e.target.value;change(false)};}
 const expr=$("ds34Expr"),insert=t=>{if(!t)return;const a=expr.selectionStart??expr.value.length,b=expr.selectionEnd??a;expr.value=expr.value.slice(0,a)+" "+t+" "+expr.value.slice(b);p.expr=expr.value;expr.focus();expr.setSelectionRange?.(a+t.length+2,a+t.length+2);change(false);};
 expr.oninput=e=>{p.expr=e.target.value;change(false)};$("ds34Insert").onclick=()=>{if($("ds34Mask").value)insert(ds33Core.quote($("ds34Mask").value))};
 root.querySelectorAll("[data-ds34-token]").forEach(el=>el.onclick=()=>insert(el.dataset.ds34Token));$("ds34ClearFilters").onclick=()=>{p.expr="";expr.value="";change(false)};
 $("ds34Run").onclick=()=>ds34Run(p,"new");$("cancelMat").onclick=cancelRun;
 if(result){
  $("ds34Prev").onclick=()=>ds34Run(p,"prev");$("ds34Next").onclick=()=>ds34Run(p,"next");
  $("ds34ViewCell").onclick=()=>ds34Run(p,"inspect");$("ds34CopyCell").onclick=()=>ds34Run(p,"copyCell");
  $("ds34CopySelection").onclick=()=>ds34Run(p,"copySelection");$("ds34CopyPage").onclick=()=>ds34Run(p,"copyPage");
  root.querySelectorAll("[data-ds34-cell]").forEach(el=>{
   const select=e=>{const [r,c]=el.dataset.ds34Cell.split(":").map(Number),a=e?.shiftKey&&p.selection?p.selection.anchor:[r,c];p.selection={anchor:a,focus:[r,c]};p.detail=null;ds34Detail(p);ds34Highlight(p);};
   el.onclick=select;el.ondblclick=e=>{select(e);ds34Run(p,"inspect")};
   el.onkeydown=e=>{if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();const [r,c]=el.dataset.ds34Cell.split(":").map(Number),nr=Math.max(0,Math.min(result.rows.length-1,r+(e.key==="ArrowDown"?1:e.key==="ArrowUp"?-1:0))),nc=Math.max(0,Math.min(columns.length,c+(e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0)));const a=e.shiftKey&&p.selection?p.selection.anchor:[nr,nc];p.selection={anchor:a,focus:[nr,nc]};ds34Highlight(p);root.querySelector('[data-ds34-cell="'+nr+':'+nc+'"]')?.focus()};
  });
  ds34Highlight(p);ds34Detail(p);
 }
 ready();
}
function ds34Rect(p,action){
 const r=p.result;if(!r?.rows.length)throw Error("No preview cells");
 if(action==="copyPage")return [0,r.rows.length-1,0,r.columns.length];
 if(!p.selection)throw Error("Select a preview cell");
 const [a,b]=p.selection.anchor,[c,d]=p.selection.focus;
 return action==="copySelection"?[Math.min(a,c),Math.max(a,c),Math.min(b,d),Math.max(b,d)]:[c,c,d,d];
}
function ds34Highlight(p){
 const root=$("content"),r=p.result;
 if(!r)return;
 const rect=p.selection?ds34Rect(p,"copySelection"):null;
 root.querySelectorAll("[data-ds34-cell]").forEach(el=>{const [i,j]=el.dataset.ds34Cell.split(":").map(Number),on=!!rect&&i>=rect[0]&&i<=rect[1]&&j>=rect[2]&&j<=rect[3];el.classList.toggle("selected",on);el.setAttribute("aria-pressed",String(on));});
 for(const id of ["ds34ViewCell","ds34CopyCell","ds34CopySelection"])if($(id))$(id).disabled=!p.selection||!!activeMat;
}
function ds34Detail(p){
 const el=$("ds34Detail");if(!el)return;el.innerHTML="";
 if(!p.detail)return;
 const title=document.createElement("h4");title.textContent=p.detail.title;
 const area=document.createElement("textarea");area.readOnly=true;area.rows=6;area.style.width="100%";area.value=p.detail.text;area.setAttribute("aria-label",p.detail.title);
 const close=document.createElement("button");close.type="button";close.textContent="Close";close.onclick=()=>{p.detail=null;ds34Detail(p)};
 el.append(title,area,close);if(p.detail.fallback){area.focus();area.select();}
}
async function ds34Run(p,action){
 if(activeMat||activeUtf8||certBusy)return;
 let cfg;try{cfg=ds34Configure(p);}catch(e){ds34Status(p,e.message);return;}
 const target=suitcase,scan=target.scannedUtc,certificate=target.certificate,job={p:{mat:{text:"Preparing read-only preview…",progress:0}},cancel:false,committing:false,preview:true},stats=ds34Core.makeStats();
 const guard=()=>{if(job.cancel||target!==suitcase||!ds34Available()||target.scannedUtc!==scan||target.certificate!==certificate||view!=="Preview Data")throw Error("Preview cancelled or Suitcase changed");};
 const status=text=>{job.p.mat.text=text;ds34Status(p,text);$("runConsole").hidden=false;$("runConsoleText").textContent=text;};
 const perf=dsPerfStart("Preview Data",cfg.map.store),started=performance.now(),old=p.result,headers=$("ds34Headers")?.checked!==false;
 activeMat=job;cp026ClearError();cp026ElapsedBegin();status("Checking governed inputs…");let success=false,returned=0;
 try{
  render();await perf.begin();guard();perf.mark("Current Store and identity validation");
  const inputs=await ds34BindInputs(target,cfg,guard,stats),k=await ds34Core.create(),mk=cfg.tree?await ds32Core.create():null;
  const s=new ds34Core.Session({kernel:k,maskKernel:mk,compiler:ds33Core,cache:ds34Cache,namespace:inputs.namespace,rid:inputs.rid,columns:inputs.columns,masks:inputs.masks,tree:cfg.tree,guard,progress:status,stats,sample:(k,m)=>{perf.wasmSample(k);if(m)perf.wasmSample(m);}});
  await s.inspect();guard();perf.mark("Row selection and canonical column reads");
  if(["new","next","prev"].includes(action)){
   let ids=[],group=null,lo=0,hi=s.n-1,index=0,page=1,prev=false,next=false,total=null,totalPages=null;
   if(cfg.mode==="range"){
    [lo,hi]=ds34Core.range(cfg.start,cfg.end,s.n);
    if(action==="new"){const a=await s.find(lo,hi,cfg.pageSize+1);ids=a.slice(0,cfg.pageSize);next=a.length>cfg.pageSize;}
    else if(action==="next"&&old?.next){const a=await s.find(old.rows.at(-1).id+1,hi,cfg.pageSize+1);ids=a.slice(0,cfg.pageSize);next=a.length>cfg.pageSize;prev=true;page=old.page+1;}
    else if(action==="prev"&&old?.prev){const a=await s.find(lo,old.rows[0].id-1,cfg.pageSize+1,true);ids=a.slice(0,cfg.pageSize).reverse();prev=a.length>cfg.pageSize;next=true;page=old.page-1;}
    else throw Error("No further preview page");
    if(!cfg.tree){total=hi-lo+1;totalPages=Math.ceil(total/cfg.pageSize);}
   }else{
    if(action==="new"){group=s.n?await s.find(0,s.n-1,1000,cfg.mode==="last"):[];if(cfg.mode==="last")group.reverse();}
    else{if(!old?.group||!(action==="next"?old.next:old.prev))throw Error("No further preview page");group=old.group;index=old.index+(action==="next"?cfg.pageSize:-cfg.pageSize);}
    ids=group.slice(index,index+cfg.pageSize);page=1+Math.floor(index/cfg.pageSize);prev=index>0;next=index+ids.length<group.length;total=group.length;totalPages=Math.max(1,Math.ceil(total/cfg.pageSize));
   }
   const rows=await s.page(ids,cfg.mode==="last");returned=rows.length;await inputs.check();guard();
   p.result={rows,columns:inputs.columns.map(e=>({name:e.name,alias:e.alias,kind:e.kind})),group,index,page,prev,next,total,totalPages,n:s.n};
   p.selection=null;p.detail=null;stats.firstPageMs=performance.now()-started;
   ds34Status(p,"Store: "+s.n.toLocaleString()+" rows · "+rows.length+" displayed · "+(rows.length?"Row Numbers "+rows[0].rowNumber+"–"+rows.at(-1).rowNumber:"No matching rows")+".");
  }else{
   if(!old||old.n!==s.n)throw Error("Preview no longer current");
   const [r0,r1,c0,c1]=ds34Rect(p,action),lines=[];let bytes=0;
   const isCell=action==="copyCell"||action==="inspect",cap=8*1024*1024;
   async function value(i,j){const row=old.rows[i];if(!j)return row.rowNumber;const v=row.cells[j-1];return v.truncated?await s.full(inputs.columns[j-1],row.id):v.text;}
   function pushLine(line){bytes+=ds34Core.encoder.encode(line).length+1;if(bytes>cap)throw Error("Clipboard selection exceeds 8 MiB; copy fewer rows or individual cells");lines.push(line);}
   if(!isCell&&headers)pushLine(["Row Number",...old.columns.map(c=>c.alias)].slice(c0,c1+1).map(ds34Core.tsv).join("\t"));
   for(let i=r0;i<=r1;i++){
    const line=[];let lineBytes=0;for(let j=c0;j<=c1;j++){const cell=await value(i,j),part=isCell?cell:ds34Core.tsv(cell);lineBytes+=ds34Core.encoder.encode(part).length+1;if(bytes+lineBytes>cap)throw Error("Clipboard selection exceeds 8 MiB; copy fewer rows or individual cells");line.push(part);}
    pushLine(isCell?line[0]:line.join("\t"));
   }
   const text=lines.join("\n");await inputs.check();guard();
   if(action==="inspect"){p.detail={title:"Full cell value",text};ds34Status(p,"Full cell value loaded.");}
   else{
    try{if(!navigator.clipboard?.writeText)throw Error("Clipboard unavailable");await navigator.clipboard.writeText(text);guard();p.detail=null;ds34Status(p,"Copied selection to clipboard.");}
    catch(e){guard();p.detail={title:"Copy text manually (clipboard unavailable)",text,fallback:true};ds34Status(p,"Select and copy the text below.");}
   }
   returned=r1-r0+1;stats.firstPageMs=performance.now()-started;
  }
  success=true;appendLog("[Preview Data] "+action+" · "+returned+" rows · read-only; no files written.");
 }catch(e){
  ds34Invalidate(p,true);ds34Status(p,e.message);appendLog("[Preview Data] Refused: "+e.message);
  if(!job.cancel)cp026Error(e.message);
 }finally{
  dsPerfEnd(perf,success?"success":"fail",{"Preview policy":ds34Core.policy,"Request":action+" / "+cfg.mode,"Rows displayed or copied":returned,"Column logical records examined":stats.logicalRows,"Mask rows examined":stats.maskRows,"COL bytes read":stats.colBytes,"COL reads":stats.colReads,"MASK bytes read":stats.maskBytes,"MASK reads":stats.maskReads,"Row Number bytes read":stats.ridBytes,"Row Number reads":stats.ridReads,"MAP/CERT content bytes read":stats.metaBytes,"MAP/CERT reads":stats.metaReads,"Checkpoint hits":stats.checkpointHits,"Checkpoint misses":stats.checkpointMisses,"Checkpoint cache bytes":ds34Cache.bytes,"Combined WASM bytes peak":stats.peakWasm,"Boolean calls":stats.booleanCalls,"Time to verified page/action (ms)":stats.firstPageMs,"Preview WASM SHA-256":ds34Core.wasmHash,"Original source bytes read":0,"Intermediate files":0,"Output writes":0});
  if(activeMat===job)activeMat=null;cp026ElapsedEnd();$("runConsole").hidden=true;render();
 }
}
function ds34Install(){
 const nav=document.querySelector('[data-view="Directory"]');if(!nav)return;
 const button=document.createElement("button");button.type="button";button.className="nav";button.id="ds34Nav";button.dataset.view="Preview Data";button.innerHTML='<span class="sym">▤</span> Preview Data';button.onclick=()=>navigate("Preview Data");nav.before(button);
 const style=document.createElement("style");style.textContent='.ds34-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0}.ds34-pickers{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}.ds34-picker{border:1px solid var(--line);padding:8px;max-height:220px;overflow:auto;min-width:0}.ds34-picker label{display:flex;align-items:center;gap:7px;overflow-wrap:anywhere;padding:4px}.ds34-grid{overflow:auto;max-height:60vh;border:1px solid var(--line);border-radius:7px;position:relative}.ds34-grid table{border-collapse:separate;border-spacing:0;width:max-content;min-width:100%;font-size:13px}.ds34-grid td,.ds34-grid th{border-right:1px solid var(--line);border-bottom:1px solid var(--line);text-align:left;padding:0;max-width:280px;min-width:115px;background:var(--panel)}.ds34-grid th{padding:10px;position:sticky;top:0;z-index:2;background:var(--raised);white-space:normal;overflow-wrap:anywhere}.ds34-grid tr>:first-child{position:sticky;left:0;z-index:1;min-width:100px;background:var(--raised)}.ds34-grid thead tr>:first-child{z-index:3}.ds34-cell{width:100%;min-height:34px;max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:pre;text-align:left;border-radius:0;background:transparent;border:1px solid transparent;padding:7px;display:block;font:inherit}.ds34-cell.selected{background:#443565;border:1px solid #bca0fa}.ds34-cell:focus-visible{outline:2px solid var(--purple);outline-offset:-2px}#ds34Detail textarea{white-space:pre-wrap}';document.documentElement.append(style);
 const prior=renderContent;renderContent=function(){if(view==="Preview Data")return ds34Render();return prior();};
 const oldExport=dsWorkspaceExportBind;dsWorkspaceExportBind=function(){if(view!=="Preview Data")return oldExport();};
 const priorRows=renderDirectoryRows;renderDirectoryRows=function(){
  priorRows();if(!ds34Available())return;
  const root=$("dirRows"),details=Array.from(root.querySelectorAll("details[data-dir-key]"));
  const make=(map,ref,label)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=!!activeMat||!!activeUtf8||certBusy;b.onclick=()=>ds34Entry(map,ref);return b;};
  for(const map of ds34MapsGUI()){
   const main=details.find(el=>el.dataset.dirKey===map.name);if(main)main.querySelector("summary")?.after(make(map,null,"Preview Store"));
   for(const suffix of ["|col","|msk"]){const group=details.find(el=>el.dataset.dirKey===map.name+suffix);if(!group)continue;
    for(const tr of group.querySelectorAll("tbody tr")){const cells=tr.querySelectorAll("td"),ref=cells[1]?.textContent;if(cells[0]&&map.rows.some(r=>r[7]===ref))cells[0].append(make(map,ref,"Preview"));}
   }
  }
 };
 const oldHome=renderSuitcaseHome;renderSuitcaseHome=function(){oldHome();if(ds34Available()){const b=document.createElement("button");b.type="button";b.textContent="Preview Data";b.onclick=()=>navigate("Preview Data");$("content").append(b);}};
}
ds34Install();
