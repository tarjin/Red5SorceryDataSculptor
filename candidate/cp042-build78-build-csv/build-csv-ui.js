/* Build 33 governed projection, compatible with immutable Build 32 inputs.
   Retains the previous saved-WKO and receipt parsers for historical artifacts. */
const ds33Core=ds33BuildCore(),ds33PriorParse=cp029ParseWko,ds33PriorReceipt=cp030Receipt;
const ds33Operation="BUILD CSV FROM MASKS";
const ds33Currents=()=>cp026CurrentMaps(cp031CurrentGUI());
function ds33State(r){return r.node.ds33??(r.node.ds33={map:"",chosen:[],expr:"",output:"",mat:null});}
function ds33Resolve(m,ref,mask){
 const rows=m.rows.filter(x=>(mask?cp032IsMask(x):cp032IsCol(x))&&(x[6]===ref||x[7]===ref));
 if(rows.length!==1||rows[0][1]!==m.rid)throw Error("Missing or incompatible "+(mask?"MASK":"COL")+": "+ref);
 return rows[0];
}
function ds33Model(r){
 const p=ds33State(r),m=ds33Currents().find(x=>x.name===p.map);
 if(!m||!p.chosen.length||p.chosen.length>ds33Core.maxColumns)throw Error("Choose a current Store and 1–32 columns");
 const rows=p.chosen.map(ref=>ds33Resolve(m,ref,false));if(new Set(rows.map(x=>x[7])).size!==rows.length)throw Error("Duplicate output column");
 const expression=ds33Core.mapRefs(ds33Core.parse(p.expr),ref=>ds33Resolve(m,ref,true)[6]);
 ds78CsvMask(expression);const notes=r.node.notes||"";if(notes.length>10000)throw Error("Comments exceed 10,000 characters");
 return {buildCsv:true,name:r.node.name,store:m.store,columns:rows.map(x=>x[6]),expression,output:cp031Output(p.output),notes};
}
function ds33Draft(r,actualOutput=null){
 const m=ds33Model(r),p=ds33State(r),map=ds33Currents().find(x=>x.name===p.map);
 const conf={policy:ds33Core.policy,reconstructionWasm:CP031_WASM_SHA256,maskWasm:ds32Core.wasmHash,columns:m.columns.map(x=>ds33Resolve(map,x,false)[7]),expression:ds33Core.mapRefs(m.expression,ref=>ds33Resolve(map,ref,true)[7]),output:actualOutput||m.output,notes:m.notes};
 return ["SUITCASE: .","WORK ORDER AS "+cp031Literal(m.name),"MAP "+cp031Literal(map.name),"CONFIGURATION "+JSON.stringify(conf),ds33Operation].join("\n");
}
cp029ParseWko=function(name,raw){
 const s=cp029Text(raw);if(!s.endsWith("\n"+ds33Operation+"\n"))return ds33PriorParse(name,raw);
 const l=s.split("\n"),id=cp026Identity(name);
 if(!id||id.cls!=="WKO"||id.ext!=="txt"||raw.length>CP029_LIMIT||l.length!==6||l[0]!=="SUITCASE: .")throw Error("Invalid Build CSV Work Order");
 const lit=(i,p)=>{const m=new RegExp("^"+p+' "([^"\\x00-\\x1f]+)"'+String.fromCharCode(36)).exec(l[i]);if(!m||!m[1].trim())throw Error("Invalid "+p);return m[1];};
 const alias=lit(1,"WORK ORDER AS"),map=lit(2,"MAP");if(cp026Identity(map)?.cls!=="MAP"||!l[3].startsWith("CONFIGURATION "))throw Error("Invalid Build CSV MAP/configuration");
 const c=JSON.parse(l[3].slice(14));
 if(!c||Object.keys(c).length!==7||l[3]!=="CONFIGURATION "+JSON.stringify(c)||c.policy!==ds33Core.policy||c.reconstructionWasm!==CP031_WASM_SHA256||c.maskWasm!==ds32Core.wasmHash||typeof c.notes!=="string"||c.notes.length>10000)throw Error("Build CSV configuration/policy refused");
 if(!Array.isArray(c.columns)||c.columns.length<1||c.columns.length>ds33Core.maxColumns||new Set(c.columns).size!==c.columns.length||c.columns.some(x=>typeof x!=="string"||cp026Identity(x)?.cls!=="COL")||ds33Core.inspect(c.expression).some(x=>cp026Identity(x)?.cls!=="MSK"))throw Error("Invalid Build CSV input identities");
 return {operation:ds33Operation,alias,map,output:cp031Output(c.output),columns:c.columns,expression:c.expression,notes:c.notes,text:s};
};
// Ordinary user names stay intact unless occupied. Versioned names use the
// existing filesystem-safe UTC convention and a full UUID-v4. A preferred
// name is an in-memory workflow reservation, not a published filesystem entry.
function ds70CsvName(names,requested,{preferred=null,now=()=>new Date(),uuid=newUuidV4}={}){
 const name=cp031Output(requested),occupied=new Set([...names].map(n=>n.toLowerCase()));if(!occupied.has(name.toLowerCase()))return name;
 if(preferred&&preferred!==name&&!occupied.has(preferred.toLowerCase()))return cp031Output(preferred);
 const stamp=utcStamp(now());if(!/^\d{8}T\d{9}Z$/.test(stamp))throw Error("Invalid CSV version UTC");
 for(let i=0;i<100000;i++){
  const id=uuid();if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id))throw Error("Invalid CSV version UUID-v4");
  const suffix="_"+stamp+"_"+id+name.slice(-4),stem=Array.from(name.slice(0,-4));let base=stem.join("");
  // Keep the existing filename limit, and avoid splitting a Unicode scalar.
  while(base.length+suffix.length>200||cp025Encoder.encode(base+suffix).length>255){stem.pop();base=stem.join("");}
  const candidate=cp031Output(base+suffix);if(!occupied.has(candidate.toLowerCase()))return candidate;
 }
 throw Error("CSV output version allocation exhausted: "+name);
}
async function ds33Preflight(dir,p,guard=()=>{},strictOutput=false){
 const initial=await cp031Maps(dir,guard);
 if(initial.names.some(n=>/^__DS__(SCR|SCRT)__/i.test(n)))throw Error("Unresolved scratch evidence");
 const {map,current,selected}=cp031Select(initial.maps,p.map,p.columns);
 if(!current||map.name!==current.name)throw Error("Select the current Store SMAP");
 if(selected.length<1||selected.length>ds33Core.maxColumns)throw Error("Select 1–32 distinct columns");
 const expression=ds33Core.mapRefs(ds78CsvMask(p.expression),ref=>ds33Resolve(map,ref,true)[7]);
 const masks=ds33Core.inspect(expression).map(ref=>ds33Resolve(map,ref,true));
 const refs=new Set(initial.maps.flatMap(m=>[m.rid,...m.rows.map(r=>r[7])]));
 if(initial.names.some(n=>/^__DS__(RID|SRID|COL|COLM|MSK|MASK)__/i.test(n)&&!refs.has(n)))throw Error("Unassociated governed artifact");
 const requested=cp031Output(p.output),output=strictOutput?requested:ds70CsvName(initial.names,requested);
 if(initial.names.some(n=>n.toLowerCase()===output.toLowerCase()))throw Error("Output filename appeared after allocation: "+output);
 const entries=[];
 for(const row of [...selected,...masks]){
  guard();const handle=await dir.getFileHandle(row[7]),file=await handle.getFile();guard();
  if(file.name!==row[7])throw Error("Input identity changed");
  entries.push({row,handle,file});
 }
 return {initial,map,selected,masks,expression,entries,output};
}
function ds33Status(p,text,progress){
 p.mat={text,progress:progress??p.mat?.progress??0};
 if(typeof ds72DirectTelemetry==="function")ds72DirectTelemetry(text,null,null,null);const status=$("ds33Status"),bar=$("ds33Progress");
 if(status)status.textContent=text;if(bar)bar.value=p.mat.progress;
}
async function ds33Transform({dir,parsed,uuid,guard=()=>{},beginCommit=()=>{},progress=()=>{},facts,engine,perf,reviewed,now=()=>new Date()}){
 const live=await ds33Preflight(dir,parsed,guard,true),{initial,map,selected,masks,expression,entries}=live,s=facts.stats;
 if(reviewed){
  if(reviewed.output!==live.output||reviewed.map.name!==map.name||reviewed.entries.length!==entries.length)throw Error("Store or selection changed after review");
  for(let i=0;i<entries.length;i++){const a=entries[i],b=reviewed.entries[i];if(a.row[7]!==b.row[7]||!await a.handle.isSameEntry(b.handle)||a.file.size!==b.file.size||a.file.lastModified!==b.file.lastModified)throw Error("Governed input changed after review");}
 }
 facts.map=map.name;facts.rid=map.rid;facts.store=map.store;facts.columns=selected.map(x=>({alias:x[6],file:x[7]}));facts.masks=masks.map(x=>({alias:x[6],file:x[7]}));facts.expression=expression;facts.logicalExpression=ds33Core.mapRefs(expression,ref=>ds33Resolve(map,ref,true)[6]);
 perf?.mark("Store and SRID validation");
 const health=await cp027ValidateBase(dir,map,engine,guard,()=>{}),n=health.count;if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error("SRID exceeds safe row bound");
 await cp038VerifyRid(health.rf,n,guard);s.ridVerified=health.rf.size;facts.expected=String(n);
 const cols=entries.slice(0,selected.length),maskEntries=entries.slice(selected.length);
 // Headers/cardinality have already been checked by inherited Store validation;
 // the reconstruction and Boolean kernels consume every record strictly.
 const kernel=await cp031NewKernel(),mk=masks.length?await ds32Core.create():null;
 if(mk)perf?.wasmSample(mk);perf?.wasmSample(kernel);
 const requested=ds33Core.windowSize(cols.length,masks.length,expression);
 const files=cols.map(({file})=>({f:file})),maskOps=masks.length?[""]:[];
 if(mk){const f=ds33Core.effectiveFile({tree:expression,entries:maskEntries.map(({row,file})=>({ref:row[7],file})),n,kernel:mk,guard,stats:s,sample:k=>perf?.wasmSample(k)});files.unshift({f});}
 const stage=cp025Names(now(),uuid,0).MAP.stage,occupied=async name=>{for await(const [x] of dir.entries())if(x.toLowerCase()===name.toLowerCase())return true;return false;};
 if(await occupied(stage))throw Error("Scratch collision");
 const sig=ms=>JSON.stringify(ms.slice().sort((a,b)=>a.name.localeCompare(b.name)));
 let handle=null,writer=null,committing=false;
 try{
  guard();handle=await dir.getFileHandle(stage,{create:true});if(typeof handle.move!=="function")throw Error("Strict SCR rename unsupported");
  writer=await handle.createWritable({keepExistingData:false});
  perf?.mark("Rust/WASM Boolean projection and CSV reconstruction");
  await cp031Assemble({kernel,files,n,headers:selected.map(r=>r[6]),writer,stats:s,guard,progress,requested,maskOps,sample:()=>{perf?.wasmSample(kernel);s.kernelWasmPeak=Math.max(s.kernelWasmPeak||0,kernel.memory.buffer.byteLength);s.combinedWasmPeak=Math.max(s.combinedWasmPeak||0,kernel.memory.buffer.byteLength+engine.memory.buffer.byteLength+(mk?.memory.buffer.byteLength||0));}});
  s.effectiveMaskInput=s.maskInput||0;s.effectiveMaskReads=s.maskReads||0;
  s.maskInput=s.physicalMaskInput||0;s.maskReads=s.physicalMaskReads||0;
  if(s.maskInput!==masks.length*Number(n)*2)throw Error("Physical MASK bytes not reconciled");
  await writer.close();writer=null;
  perf?.mark("Closed output structural validation");
  const output=await handle.getFile();if(output.size!==s.output)throw Error("Output byte reconciliation refused");
  const verified=await cp025Parse(engine,output,[1],selected.length,async()=>{},guard);
  if(verified.rows!==BigInt(s.exported)||s.rows!==Number(n)||s.exported>s.rows)throw Error("Output row reconciliation refused");
  s.verifiedBytes=output.size;facts.verified=true;
  await health.check();
  for(const {handle:h,file:f} of entries){const a=await h.getFile();if(a.name!==f.name||a.size!==f.size||a.lastModified!==f.lastModified)throw Error("Governed input changed during Run");}
  const final=await cp031Maps(dir,guard);if(sig(final.maps)!==sig(initial.maps))throw Error("Store SMAP collection changed");
  const scratch=final.names.filter(x=>/^__DS__(SCR|SCRT)__/i.test(x));if(scratch.length!==1||scratch[0]!==stage)throw Error("Unexpected scratch evidence");
  if(await occupied(parsed.output))throw Error("Output filename collision");
  guard();beginCommit();committing=true;await handle.move(parsed.output);
  const actual=await dir.getFileHandle(parsed.output);
  if(!await handle.isSameEntry(actual)||await occupied(stage)|| (await actual.getFile()).size!==s.output)throw Error("CSV publication readback refused");
  facts.result="SUCCESS";facts.published=parsed.output;
 }catch(e){
  if(writer)try{await writer.abort();}catch(_){}
  if(handle&&!committing)try{const h=await dir.getFileHandle(stage);if(await handle.isSameEntry(h))await dir.removeEntry(stage);}catch(_){}
  facts.residue=committing?stage:"";if(committing)facts.uncertainOutput=parsed.output;
  throw Error(e.message+(committing?"; publication uncertain: "+parsed.output+" / "+stage:""));
 }
}
cp030Receipt=function(f,name,utc){
 if(f.operation!==ds33Operation)return ds33PriorReceipt(f,name,utc);
 const id=cp026Identity(name),w=cp026Identity(f.wko);
 if(!id||id.cls!=="RCP"||id.ext!=="txt"||!w||w.cls!=="WKO"||w.ext!=="txt"||id.ms!==Date.parse(utc)||w.ms>Date.parse(f.started)||Date.parse(f.started)>Date.parse(f.finished)||Date.parse(f.finished)>id.ms)throw Error("Receipt chronology/identity refused");
 const q=cp030Q,s=f.stats,rows=s.rows||0,kept=s.exported||0,c=f.columns||[],m=f.masks||[];
 const pairs=[["RECEIPT_VERSION",1],["RECEIPT_FILENAME",q(name)],["RECEIPT_UTC",utc],["WORK_ORDER_FILENAME",q(f.wko)],["OPERATION",f.operation],["RUN_STARTED_UTC",f.started],["RUN_FINISHED_UTC",f.finished],["RESULT",f.result],["DIAGNOSTIC_ID",f.result==="SUCCESS"?"NONE":"DS33-BUILD-REFUSED"],["POLICY",ds33Core.policy],["RECONSTRUCTION_WASM_SHA256",CP031_WASM_SHA256],["MASK_WASM_SHA256",ds32Core.wasmHash],["STORE_ALIAS",q(f.store||"")],["BASE_MAP_FILENAME",q(f.map||"")],["RID_FILENAME",q(f.rid||"")],["RID_ACTION",f.rid?"REUSED":"NOT_RUN"],["SUITCASE_CERTIFICATE",q(f.certificate||"")],["FILTER_EXPRESSION",JSON.stringify(f.logicalExpression??null)],["PHYSICAL_EXPRESSION",JSON.stringify(f.expression??null)],["COMMENTS",JSON.stringify(f.notes||"")],["RESOLVED_COLUMN_COUNT",c.length],...c.flatMap((x,i)=>[["COL_"+cp030Index(i+1)+"_ALIAS",q(x.alias)],["COL_"+cp030Index(i+1)+"_FILENAME",q(x.file)]]),["RESOLVED_MASK_COUNT",m.length],...m.flatMap((x,i)=>[["MASK_"+cp030Index(i+1)+"_ALIAS",q(x.alias)],["MASK_"+cp030Index(i+1)+"_FILENAME",q(x.file)]]),["EXPECTED_ROWS",f.expected||"NOT_AVAILABLE"],["ROWS_PROCESSED",rows],["ROWS_EXPORTED",kept],["ROWS_EXCLUDED",rows-kept],["OUTPUT_FILENAME",q(f.output)],["PUBLISHED_OUTPUT_FILENAME",q(f.published||"")],["OUTPUT_BYTES_WRITTEN",s.output||0],["OUTPUT_BYTES_VERIFIED",s.verifiedBytes||0],["OUTPUT_VERIFICATION",f.verified?"PASS":"NOT_COMPLETED"],["COL_INPUT_BYTES_READ",s.input||0],["COL_STREAM_READS",s.reads||0],["MASK_INPUT_BYTES_READ",s.physicalMaskInput||0],["MASK_STREAM_READS",s.physicalMaskReads||0],["BOOLEAN_KERNEL_CALLS",s.booleanCalls||0],["SRID_BYTES_VERIFIED",s.ridVerified||0],["ORIGINAL_SOURCE_BYTES_READ",0],["INTERMEDIATE_MASK_FILES",0],["OUTPUT_WRITES",s.writes||0],["READER_WINDOW_BYTES",s.readerWindow||0],["RECONSTRUCTION_WASM_PEAK_BYTES",s.kernelWasmPeak||0],["COMBINED_WASM_PEAK_BYTES",s.combinedWasmPeak||0]];
 if(f.reason)pairs.push(["FAILURE_REASON",JSON.stringify(f.reason)],["RESIDUE",q(f.residue||"")],["UNCERTAIN_OUTPUT",q(f.uncertainOutput||"")]);
 return cp025Encoder.encode(pairs.map(([a,b])=>a+": "+b).join("\n")+"\n");
};
function ds33Editor(r){
 const p=ds33State(r),maps=ds33Currents(),m=maps.find(x=>x.name===p.map),cols=(m?.rows||[]).filter(cp032IsCol),masks=(m?.rows||[]).filter(cp032IsMask),busy=!!activeMat||!!activeUtf8||certBusy;
 const opt=(v,label,selected)=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(label)+'</option>';
 const order=p.chosen.map((ref,i)=>'<div class="cp033-order"><span>'+esc(cols.find(x=>x[7]===ref)?.[6]||ref)+'</span><button type="button" data-ds33-move="'+i+':-1" '+(busy||i===0?'disabled':'')+' aria-label="Move column up">↑</button><button type="button" data-ds33-move="'+i+':1" '+(busy||i===p.chosen.length-1?'disabled':'')+' aria-label="Move column down">↓</button></div>').join("");
 return (ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionbody"><button id="ds33ExecutedView">View Workflow</button> <button id="ds33ExecutedExport">Export Workflow</button></div></div>':'')+'<div class="section wo-section"><div class="sectionhead"><h3>Build CSV</h3></div><div class="sectionbody"><label class="field"><span>Store</span><select id="ds33Map">'+opt("","Choose Store…",p.map)+maps.map(x=>opt(x.name,x.store,p.map)).join("")+'</select></label>'+(m?'<p class="small muted">Original SRID: '+esc(m.rid)+'</p><h4>Select columns</h4><div class="select-actions"><button id="ds33All">Select all (up to 32)</button><button id="ds33ClearCols">Clear columns</button></div><div class="select-header-list">'+cols.map(x=>'<label class="select-header-row"><input type="checkbox" data-ds33-col="'+esc(x[7])+'" '+(p.chosen.includes(x[7])?'checked':'')+'>'+esc(x[6])+'</label>').join("")+'</div>':'')+'<h4>Output column order</h4>'+(order||'<p class="muted small">No columns selected.</p>')+'<h4>Apply filter masks (optional)</h4><label class="field"><span>Compatible mask</span><select id="ds33Mask">'+opt("","Choose MASK…","")+masks.map(x=>opt(x[6],x[6],"")).join("")+'</select></label><div class="select-actions"><button id="ds33InsertMask" '+(!masks.length||busy?'disabled':'')+'>Insert mask</button>'+["AND","OR","NOT","(",")","XOR"].map(x=>'<button type="button" data-ds33-token="'+x+'">'+x+'</button>').join("")+'<button id="ds33ClearMasks">Clear masks</button></div><label class="field"><span>Filter expression (edit or use buttons)</span><textarea id="ds33Expression" rows="3" placeholder="No filter: all rows">'+esc(p.expr)+'</textarea></label><label class="field"><span>Filter logic preview</span><pre id="ds33Preview" class="ds30-code-preview" aria-live="polite"></pre></label><label class="field"><span>Output CSV filename</span><input id="ds33Output" value="'+esc(p.output)+'" placeholder="Result.csv"></label><label class="field"><span>Comments (optional)</span><textarea id="ds33Notes" maxlength="10000" rows="3">'+esc(r.node.notes||"")+'</textarea></label><p id="ds33Hint" class="small muted"></p><div class="select-actions"><button class="primary" id="ds33Run" '+(busy?'disabled':'')+'>Run Build CSV</button><button type="button" data-execution-console>View Execution Console</button></div><p id="ds33Status" role="status" aria-live="polite">'+esc(p.mat?.text||"Existing CSV filenames are preserved; a UTC timestamp and UUID-v4 are appended only when needed. Original Store, SRID, columns and masks remain unchanged.")+'</p><progress id="ds33Progress" max="1" value="'+(p.mat?.progress||0)+'" '+(activeMat?.p===p?'':'hidden')+'></progress></div></div><div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds33Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>';
}
function ds33Bind(r){
 const p=ds33State(r),root=$("content"),update=()=>{
  let ready=false;try{const t=ds33Core.parse(p.expr);ds30PaintPreview($("ds33Preview"),t?ds33Core.format(t):"All rows will be included.");ds33Draft(r);ds30PaintPreview($("ds33Steps"),ds30.stepText(ds33Model(r)));$("ds33Hint").textContent="Ready — one new CSV, no intermediate MASK files.";ready=true;}
  catch(e){ds30PaintPreview($("ds33Steps"),e.message,true);$("ds33Hint").textContent=e.message;try{ds33Core.parse(p.expr);}catch(e){ds30PaintPreview($("ds33Preview"),e.message,true);}}
  $("ds33Run").disabled=!ready||!r.node.enabled||!!activeMat||!!activeUtf8||certBusy;ds31WorkspaceChanged();
 };
 $("ds33Map").onchange=e=>{p.map=e.target.value;p.chosen=[];p.expr="";render();};
 if($("ds33All"))$("ds33All").onclick=()=>{p.chosen=ds33Currents().find(x=>x.name===p.map).rows.filter(cp032IsCol).slice(0,ds33Core.maxColumns).map(x=>x[7]);render();};
 if($("ds33ClearCols"))$("ds33ClearCols").onclick=()=>{p.chosen=[];render();};
 root.querySelectorAll("[data-ds33-col]").forEach(el=>el.onchange=()=>{p.chosen=el.checked?[...p.chosen,el.dataset.ds33Col]:p.chosen.filter(x=>x!==el.dataset.ds33Col);render();});
 root.querySelectorAll("[data-ds33-move]").forEach(el=>el.onclick=()=>{const [i,d]=el.dataset.ds33Move.split(":").map(Number),j=i+d;if(j>=0&&j<p.chosen.length)[p.chosen[i],p.chosen[j]]=[p.chosen[j],p.chosen[i]];render();});
 const expr=$("ds33Expression"),insert=token=>{if(!token)return;const a=expr.selectionStart??expr.value.length,b=expr.selectionEnd??a;expr.value=expr.value.slice(0,a)+" "+token+" "+expr.value.slice(b);p.expr=expr.value;expr.focus?.();expr.setSelectionRange?.(a+token.length+2,a+token.length+2);update();};
 expr.oninput=e=>{p.expr=e.target.value;update();};$("ds33InsertMask").onclick=()=>{if($("ds33Mask").value)insert(ds33Core.quote($("ds33Mask").value));};
 root.querySelectorAll("[data-ds33-token]").forEach(el=>el.onclick=()=>insert(el.dataset.ds33Token));
 $("ds33ClearMasks").onclick=()=>{expr.value=p.expr="";update();};$("ds33Output").oninput=e=>{p.output=e.target.value;update();};$("ds33Notes").oninput=e=>{r.node.notes=e.target.value;update();};
 if(ds31ManualAvailable(r)){$("ds33ExecutedView").onclick=()=>$("ds30-manual-view").onclick();$("ds33ExecutedExport").onclick=()=>$("ds30-manual-export").onclick();}
 $("ds33Run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds33Run(r);}catch(e){appendLog("[Build CSV] "+e.message);cp026Error(e.message);ds33Status(p,e.message);render();}};
 cp031BindConsoleShortcut();update();
}
async function ds33Run(r){
 const target=suitcase,p=ds33State(r),model=ds33Model(r);
 if(!target?.certificate||target.scanError||cp040Dirty(cp040Context)||activeMat||activeUtf8||certBusy||!r.node.enabled)throw Error("Certified Suitcase required");
 if(await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission required");
 const job={p,cancel:false,committing:false},guard=()=>{if(job.cancel||target!==suitcase||!target.certificate||cp040Dirty(cp040Context))throw Error("Run cancelled or Suitcase changed");};
 ds31ManualStart(r);const perf=dsPerfStart("Build CSV from Governed Masks",model.store);cp026ClearError();activeMat=job;cp026ElapsedBegin();ds33Status(p,"Validating Store and Work Order…",0);render();let facts;
 try{
  await perf.begin();const live=await ds33Preflight(target.handle,{...model,map:p.map,columns:p.chosen,output:p.expectedOutput||model.output},guard,!!p.expectedOutput);const scan=target.files.find(f=>f.mapDetails?.name===live.map.name);
  if(!scan||live.entries.some(({row,file})=>!target.files.some(f=>f.name===row[7]&&f.size===file.size&&f.modified===file.lastModified)))throw Error("Store or input changed since Suitcase scan");
  if(p.expectedOutput&&p.expectedOutput!==live.output)throw Error("CSV output name changed since workflow validation; reopen and validate the workflow");
  const draft=ds33Draft(r,live.output);const auth=await cp030SaveOrReuse({dir:target.handle,draft,uuid:newUuidV4,choose:(a,f)=>ds30WorkflowRefs.has(r)||live.output!==model.output?true:cp031Choose(a,f,p,"Build CSV"),guard});if(auth.cancelled)throw Error("Work Order save cancelled");
  facts={operation:ds33Operation,wko:auth.name,output:model.output,notes:model.notes,certificate:target.certificate,result:"REFUSED",started:new Date().toISOString(),retries:0,stats:{input:0,reads:0,output:0,writes:0,rows:0,exported:0}};
  try{
   const wasm=Uint8Array.from(atob(CP025_WASM_BASE64),c=>c.charCodeAt(0)),hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",wasm)),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==CP025_WASM_SHA256)throw Error("Validation WASM fingerprint mismatch");
   const engine=(await WebAssembly.instantiate(wasm)).instance.exports;perf.wasmSample(engine);
   await ds33Transform({dir:target.handle,parsed:auth.parsed,uuid:newUuidV4,guard,facts,engine,perf,reviewed:live,progress:(i,n)=>ds33Status(p,i.toLocaleString()+" / "+n.toLocaleString()+" rows examined",n?i/n:1),beginCommit:()=>{job.committing=true;ds33Status(p,"Publishing verified CSV…",1);}});
  }catch(e){facts.reason=e.message;throw e;}
  finally{facts.finished=new Date().toISOString();job.committing=true;perf.mark("Receipt publication");try{const receipt=await cp030Publish(target.handle,facts,newUuidV4);facts.receipt=receipt.filename;}catch(e){throw Error("Analytical outcome "+facts.result+"; Receipt persistence FAILED: "+e.message);}}
  if(facts.result!=="SUCCESS"||!facts.receipt)throw Error("Build CSV did not retain output and Receipt");
  const s=facts.stats;ds33Status(p,facts.published+" · "+s.exported.toLocaleString()+" exported / "+s.rows.toLocaleString()+" examined · "+(s.rows-s.exported).toLocaleString()+" excluded · Receipt committed.",1);
  appendLog("[Build CSV] "+p.mat.text);ds31ManualSuccess(r,model,facts,target);return facts;
 }finally{
  const s=facts?.stats||{};dsPerfEnd(perf,facts?.result==="SUCCESS"&&facts?.receipt?"success":"fail",{"Original source bytes read":0,"Rows examined":s.rows||0,"Rows exported":s.exported||0,"COL stream bytes read":s.input||0,"COL stream reads":s.reads||0,"MASK stream bytes read":s.physicalMaskInput||0,"MASK stream reads":s.physicalMaskReads||0,"Boolean kernel calls":s.booleanCalls||0,"Intermediate MASK files":0,"SRID bytes verified":s.ridVerified||0,"Output bytes written":s.output||0,"Output bytes verified":s.verifiedBytes||0,"Output writes":s.writes||0,"Reader window bytes":s.readerWindow||0,"Combined WASM allocated bytes":s.combinedWasmPeak||0});
  try{await scanSuitcase(target);}catch(e){failScan(target,e);}activeMat=null;updateSuitcaseChrome();try{render();}finally{cp026ElapsedEnd();$("runConsole").hidden=true;}
 }
}
cp031Editor=ds33Editor;cp031Bind=ds33Bind;
