/* Build 82: governed sort-and-build, using the existing CSV output route
   internally so imported and multi-Work Order execution retain their contracts. */
const DS82_OPERATION="SORT AND BUILD CSV",DS82_POLICY="DS_SORT_TEXT_V1";
const ds82Base={model:ds33Model,draft:ds33Draft,preflight:ds33Preflight,run:ds33Run,parse:cp029ParseWko,receipt:cp030Receipt,editor:cp031Editor,bind:cp031Bind};
function ds82Keys(keys){return DS82SortCore.keys(keys);}
function ds82State(r){const p=ds33State(r);p.sortKeys??=[];p.fullSource=true;return p;}
ds33Model=function(r){
 const p=ds33State(r);if(!p.sortKeys)return ds82Base.model(r);
 const map=ds33Currents().find(m=>m.name===p.map);if(!map)throw Error("Choose a current Store");
 const keys=ds82Keys(p.sortKeys).map(k=>({column:ds33Resolve(map,k.column,false)[6],direction:k.direction}));ds82Keys(keys);
 const notes=r.node.notes||"";if(notes.length>10000)throw Error("Comments exceed 10,000 characters");ds30.name(r.node.name);
 return {buildCsv:true,fullSource:true,sortKeys:keys,columns:keys.map(k=>k.column),expression:null,store:map.store,name:r.node.name,output:cp031Output(p.output),notes};
};
ds33Draft=function(r,actualOutput=null){
 const p=ds33State(r);if(!p.sortKeys)return ds82Base.draft(r,actualOutput);
 const m=ds33Model(r),map=ds33Currents().find(x=>x.name===p.map);
 const conf={policy:DS82_POLICY,sortKeys:m.sortKeys.map(k=>({column:ds33Resolve(map,k.column,false)[7],direction:k.direction})),output:actualOutput||m.output,notes:m.notes};
 return ["SUITCASE: .","WORK ORDER AS "+cp031Literal(m.name),"MAP "+cp031Literal(map.name),"CONFIGURATION "+JSON.stringify(conf),DS82_OPERATION].join("\n");
};
cp029ParseWko=function(name,raw){
 const s=cp029Text(raw);if(!s.endsWith("\n"+DS82_OPERATION+"\n"))return ds82Base.parse(name,raw);
 const l=s.split("\n"),id=cp026Identity(name);
 if(!id||id.cls!=="WKO"||id.ext!=="txt"||raw.length>CP029_LIMIT||l.length!==6||l[0]!=="SUITCASE: .")throw Error("Invalid Sort & Build CSV Work Order");
 const lit=(i,p)=>{const m=new RegExp("^"+p+' "([^"\\x00-\\x1f]+)"$').exec(l[i]);if(!m||!m[1].trim())throw Error("Invalid "+p);return m[1]};
 const alias=lit(1,"WORK ORDER AS"),map=lit(2,"MAP");if(cp026Identity(map)?.cls!=="MAP"||!l[3].startsWith("CONFIGURATION "))throw Error("Invalid sort MAP/configuration");
 const c=JSON.parse(l[3].slice(14));if(!c||Object.keys(c).sort().join(",")!=="notes,output,policy,sortKeys"||l[3]!=="CONFIGURATION "+JSON.stringify(c)||c.policy!==DS82_POLICY||typeof c.notes!=="string"||c.notes.length>10000)throw Error("Sort configuration/policy refused");
 const sortKeys=ds82Keys(c.sortKeys);if(sortKeys.some(k=>cp026Identity(k.column)?.cls!=="COL"))throw Error("Invalid sort column identity");
 return {operation:DS82_OPERATION,alias,map,output:cp031Output(c.output),sortKeys,columns:sortKeys.map(k=>k.column),notes:c.notes,fullSource:true,expression:null,text:s};
};
ds33Preflight=async function(dir,p,guard=()=>{},strictOutput=false){
 if(!p.sortKeys)return ds82Base.preflight(dir,p,guard,strictOutput);
 const keys=ds82Keys(p.sortKeys),initial=await cp031Maps(dir,guard);
 if(initial.names.some(n=>/^__DS__(SCR|SCRT)__/i.test(n)))throw Error("Unresolved scratch evidence");
 const {map,current,selected}=cp031Select(initial.maps,p.map,keys.map(k=>k.column));
 if(!current||map.name!==current.name||selected.length!==keys.length||new Set(selected.map(r=>r[7])).size!==keys.length)throw Error("Select distinct materialized columns in the current Store");
 const refs=new Set(initial.maps.flatMap(m=>[m.rid,...m.rows.map(r=>r[7])]));
 if(initial.names.some(n=>/^__DS__(RID|SRID|COL|COLM|MSK|MASK)__/i.test(n)&&!refs.has(n)))throw Error("Unassociated governed artifact");
 const source=await ds79Source(dir,map,guard);const requested=cp031Output(p.output),output=strictOutput?requested:ds70CsvName(initial.names,requested);
 if(initial.names.some(n=>n.toLowerCase()===output.toLowerCase()))throw Error("Output filename appeared after allocation: "+output);
 const entries=[];for(const row of selected){guard();const handle=await dir.getFileHandle(row[7]),file=await handle.getFile();if(file.name!==row[7]||file.size>DS82SortCore.MAX_KEY_BYTES)throw Error("Sort key exceeds the 512 MiB key-file limit or changed identity: "+row[6]);
  const header=cp025Encoder.encode("\uFEFF"+(row[5]===""?'""':cp025Quote(row[5]))+"\n"),head=new Uint8Array(await file.slice(0,header.length).arrayBuffer());if(!cp025Equal(header,head))throw Error("COL header mismatch: "+row[6]);entries.push({row,handle,file});
 }
 return {initial,map,selected,masks:[],expression:null,entries,source,output,sortKeys:keys.map((k,i)=>({column:selected[i][7],direction:k.direction}))};
};
async function ds82Same(a,b){
 if(a.map.name!==b.map.name||a.output!==b.output||JSON.stringify(a.sortKeys)!==JSON.stringify(b.sortKeys)||a.entries.length!==b.entries.length)throw Error("Sort selection changed after review");await ds79Same(a.source,b.source);
 for(let i=0;i<a.entries.length;i++){const x=a.entries[i],y=b.entries[i];if(x.row[7]!==y.row[7]||!await x.handle.isSameEntry(y.handle)||x.file.size!==y.file.size||x.file.lastModified!==y.file.lastModified)throw Error("Sort key changed after review");}
}
function ds82Status(p,phase,i=null,total=null,unit=null){
 p.mat={text:phase};ds69NativeProgress(p,phase,i,total,unit);ds72DirectTelemetry(phase,i,total,unit);
 const el=$("ds82-status");if(el)el.textContent=phase;
}
async function ds82Worker({source,entries,sortKeys,n,width,guard,progress,uuid,consume}){
 if(!navigator.storage?.getDirectory||typeof Worker!=="function")throw Error("This browser does not provide the local temporary storage required for sorting");
 const root=await navigator.storage.getDirectory(),scratch="ds82-sort-"+uuid();
 const quota=await navigator.storage.estimate?.();if(Number.isFinite(quota?.quota)&&Number.isFinite(quota?.usage)&&quota.quota-quota.usage<source.size+2)throw Error("Insufficient browser-local temporary disk quota for the full-width output");
 let worker,url,timer,created=false;
 try{
  await root.getDirectoryHandle(scratch,{create:true});created=true;guard();
  url=URL.createObjectURL(new Blob([DS82_WORKER_SOURCE],{type:"text/javascript"}));worker=new Worker(url);
  const result=await new Promise((resolve,reject)=>{
   const fail=e=>reject(e instanceof Error?e:Error(String(e)));
   timer=setInterval(()=>{try{guard()}catch(e){worker.terminate();fail(e)}},100);
   worker.onerror=e=>fail(Error(e.message||"Sorting worker stopped"));
   worker.onmessage=e=>{try{guard();const m=e.data;if(m.error)fail(Error(m.error));else if(m.result)resolve(m.result);else progress(m.phase,m.i,m.total,m.phase==="Indexing original CSV"?"bytes":m.phase==="Writing ordered CSV"?"rows":null);}catch(e){fail(e)}};
   worker.postMessage({source,columns:entries.map(e=>e.file),directions:sortKeys.map(k=>k.direction),n,width,scratch});
  });
  clearInterval(timer);worker.terminate();worker=null;guard();const dir=await root.getDirectoryHandle(scratch),file=await (await dir.getFileHandle("ordered.csv")).getFile();
  if(file.size!==result.output||result.rows!==n)throw Error("Sort scratch output reconciliation refused");
  await consume(file,result);guard();
 }finally{
  clearInterval(timer);if(worker)worker.terminate();if(url)URL.revokeObjectURL(url);
  if(created){let failure;for(let i=0;i<20;i++){try{await root.removeEntry(scratch,{recursive:true});failure=null;break}catch(e){if(e.name==="NotFoundError"){failure=null;break}failure=e;await new Promise(r=>setTimeout(r,100));}}if(failure)throw Error("Browser-local sort scratch cleanup failed; output not published: "+failure.message);}
 }
}
async function ds82Transform({dir,parsed,uuid,guard,beginCommit,facts,engine,perf,reviewed,progress}){
 const live=await ds33Preflight(dir,parsed,guard,true);await ds82Same(live,reviewed);
 const {initial,map,entries,source,sortKeys}=live,s=facts.stats;
 Object.assign(facts,{map:map.name,rid:map.rid,store:map.store,sourceFile:source.file.name,sourceWidth:source.headers.length,sortKeys:sortKeys.map((k,i)=>({alias:entries[i].row[6],file:k.column,direction:k.direction}))});
 progress("Validating Store and canonical SRID");const health=await cp027ValidateBase(dir,map,engine,guard,()=>{});if(health.count>BigInt(DS82SortCore.MAX_ROWS))throw Error("Sort row limit exceeded");
 const n=DS82SortCore.count(Number(health.count));await cp038VerifyRid(health.rf,health.count,guard);s.ridVerified=health.rf.size;facts.expected=String(n);
 const stage=cp025Names(new Date(),uuid,0).MAP.stage,occupied=async name=>{for await(const [x] of dir.entries())if(x.toLowerCase()===name.toLowerCase())return true;return false};
 const sig=ms=>JSON.stringify(ms.slice().sort((a,b)=>a.name.localeCompare(b.name)));let handle=null,writer=null,committing=false;
 try{
  await ds82Worker({source:source.file,entries,sortKeys,n,width:source.headers.length,guard,progress,uuid,consume:async(file,result)=>{
   if(await occupied(stage))throw Error("Scratch collision");guard();handle=await dir.getFileHandle(stage,{create:true});if(typeof handle.move!=="function")throw Error("Strict SCR rename unsupported");
   writer=await handle.createWritable({keepExistingData:false});let written=0;for(let off=0;off<file.size;off+=8*1024*1024){guard();const b=new Uint8Array(await file.slice(off,Math.min(file.size,off+8*1024*1024)).arrayBuffer());await writer.write(b);written+=b.length;progress("Staging sorted CSV",written,file.size,"bytes");}
   await writer.close();writer=null;Object.assign(s,result,{output:written,exported:n,input:entries.reduce((v,e)=>v+e.file.size,0)});if(written!==result.output)throw Error("Staged CSV byte reconciliation failed");
  }});
  progress("Verifying sorted output");const output=await handle.getFile();if(output.size!==s.output)throw Error("CSV byte reconciliation refused");
  const verified=await cp025Parse(engine,output,[1],source.headers.length,async()=>{},guard);if(verified.rows!==health.count)throw Error("Output row reconciliation refused");
  s.verifiedBytes=output.size;facts.verified=true;await health.check();const sh=await dir.getFileHandle(source.file.name);await ds79Same(source,{handle:sh,file:await sh.getFile()});
  for(const {handle:h,file:f} of entries){const a=await h.getFile();if(a.name!==f.name||a.size!==f.size||a.lastModified!==f.lastModified)throw Error("Sort key changed during Run");}
  const final=await cp031Maps(dir,guard);if(sig(final.maps)!==sig(initial.maps))throw Error("Store SMAP collection changed");const scratch=final.names.filter(x=>/^__DS__(SCR|SCRT)__/i.test(x));if(scratch.length!==1||scratch[0]!==stage)throw Error("Unexpected scratch evidence");
  if(await occupied(parsed.output))throw Error("Output filename collision");guard();beginCommit();committing=true;await handle.move(parsed.output);
  const actual=await dir.getFileHandle(parsed.output);if(!await handle.isSameEntry(actual)||await occupied(stage)||(await actual.getFile()).size!==s.output)throw Error("CSV publication readback refused");
  facts.result="SUCCESS";facts.published=parsed.output;
 }catch(e){
  if(writer)try{await writer.abort()}catch(_){}
  if(handle&&!committing)try{const h=await dir.getFileHandle(stage);if(await handle.isSameEntry(h))await dir.removeEntry(stage)}catch(_){}
  facts.residue=committing?stage:"";if(committing)facts.uncertainOutput=parsed.output;throw Error(e.message+(committing?"; publication uncertain: "+parsed.output+" / "+stage:""));
 }
}
cp030Receipt=function(f,name,utc){
 if(f.operation!==DS82_OPERATION)return ds82Base.receipt(f,name,utc);
 const id=cp026Identity(name),w=cp026Identity(f.wko);if(!id||id.cls!=="RCP"||id.ext!=="txt"||!w||w.cls!=="WKO"||w.ext!=="txt"||id.ms!==Date.parse(utc)||w.ms>Date.parse(f.started)||Date.parse(f.started)>Date.parse(f.finished)||Date.parse(f.finished)>id.ms)throw Error("Receipt chronology/identity refused");
 const q=cp030Q,s=f.stats,k=f.sortKeys||[];
 const pairs=[["RECEIPT_VERSION",1],["RECEIPT_FILENAME",q(name)],["RECEIPT_UTC",utc],["WORK_ORDER_FILENAME",q(f.wko)],["OPERATION",f.operation],["RUN_STARTED_UTC",f.started],["RUN_FINISHED_UTC",f.finished],["RESULT",f.result],["DIAGNOSTIC_ID",f.result==="SUCCESS"?"NONE":"DS82-SORT-REFUSED"],["POLICY",DS82_POLICY],["STORE_ALIAS",q(f.store||"")],["BASE_MAP_FILENAME",q(f.map||"")],["RID_FILENAME",q(f.rid||"")],["RID_ACTION",f.rid?"REUSED":"NOT_RUN"],["SUITCASE_CERTIFICATE",q(f.certificate||"")],["SORT_KEY_COUNT",k.length],...k.flatMap((x,i)=>[["SORT_KEY_"+cp030Index(i+1)+"_ALIAS",q(x.alias)],["SORT_KEY_"+cp030Index(i+1)+"_FILENAME",q(x.file)],["SORT_KEY_"+cp030Index(i+1)+"_DIRECTION",x.direction]]),["TIE_BREAKER","ORIGINAL_SRID_ASC"],["COMMENTS",JSON.stringify(f.notes||"")],["OUTPUT_COLUMN_MODE","ALL_ORIGINAL_SOURCE_COLUMNS"],["ORIGINAL_SOURCE_FILENAME",q(f.sourceFile||"")],["ORIGINAL_SOURCE_WIDTH",f.sourceWidth||0],["SOURCE_INTEGRITY_POLICY","ANALYST_RESPONSIBILITY_NO_FINGERPRINT"],["EXPECTED_ROWS",f.expected||"NOT_AVAILABLE"],["ROWS_PROCESSED",s.rows||0],["ROWS_EXPORTED",s.exported||0],["ROWS_EXCLUDED",0],["OUTPUT_FILENAME",q(f.output)],["PUBLISHED_OUTPUT_FILENAME",q(f.published||"")],["OUTPUT_BYTES_WRITTEN",s.output||0],["OUTPUT_BYTES_VERIFIED",s.verifiedBytes||0],["OUTPUT_VERIFICATION",f.verified?"PASS":"NOT_COMPLETED"],["COL_INPUT_BYTES_READ",s.input||0],["SRID_BYTES_VERIFIED",s.ridVerified||0],["ORIGINAL_SOURCE_BYTES_READ",s.sourceInput||0],["INSERTED_RECORD_TERMINATOR_BYTES",s.insertedTerminator||0],["PERSISTENT_SORT_INDEX_FILES",0]];
 if(f.reason)pairs.push(["FAILURE_REASON",JSON.stringify(f.reason)],["RESIDUE",q(f.residue||"")],["UNCERTAIN_OUTPUT",q(f.uncertainOutput||"")]);
 return cp025Encoder.encode(pairs.map(([a,b])=>a+": "+b).join("\n")+"\n");
};
ds33Run=async function(r){
 const p=ds33State(r);if(!p.sortKeys)return ds82Base.run(r);
 const target=suitcase,model=ds33Model(r);
 if(!target?.certificate||target.scanError||cp040Dirty(cp040Context)||activeMat||activeUtf8||certBusy||!r.node.enabled)throw Error("Certified Suitcase required");
 if(await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission required");
 const job={p,cancel:false,committing:false},guard=()=>{if(job.cancel||ds70Cancel&&!job.committing||target!==suitcase||!target.certificate||cp040Dirty(cp040Context))throw Error("Run cancelled or Suitcase changed");};
 ds31ManualStart(r);const perf=dsPerfStart("Sort & Build CSV",model.store);cp026ClearError();activeMat=job;cp026ElapsedBegin();ds82Status(p,"Validating Store and Work Order");render();let facts;
 try{
  await perf.begin();const live=await ds33Preflight(target.handle,{...model,map:p.map,sortKeys:p.sortKeys,output:p.expectedOutput||model.output},guard,!!p.expectedOutput);
  const scan=target.files.find(f=>f.mapDetails?.name===live.map.name);
  if(!scan||![live.source,...live.entries].every(({file})=>target.files.some(f=>f.name===file.name&&f.size===file.size&&f.modified===file.lastModified)))throw Error("Store or input changed since Suitcase scan");
  const auth=await cp030SaveOrReuse({dir:target.handle,draft:ds33Draft(r,live.output),uuid:newUuidV4,choose:(a,f)=>ds30WorkflowRefs.has(r)||live.output!==model.output?true:cp031Choose(a,f,p,"Sort & Build CSV"),guard});if(auth.cancelled)throw Error("Work Order save cancelled");
  facts={operation:DS82_OPERATION,wko:auth.name,output:model.output,notes:model.notes,certificate:target.certificate,result:"REFUSED",started:new Date().toISOString(),stats:{}};
  try{
   const wasm=Uint8Array.from(atob(CP025_WASM_BASE64),c=>c.charCodeAt(0)),hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",wasm)),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==CP025_WASM_SHA256)throw Error("Validation WASM fingerprint mismatch");
   const engine=(await WebAssembly.instantiate(wasm)).instance.exports;perf.wasmSample(engine);
   await ds82Transform({dir:target.handle,parsed:auth.parsed,uuid:newUuidV4,guard,facts,engine,perf,reviewed:live,progress:(...args)=>ds82Status(p,...args),beginCommit:()=>{job.committing=true;ds82Status(p,"Publishing verified sorted CSV");}});
  }catch(e){facts.reason=e.message;throw e}
  finally{facts.finished=new Date().toISOString();job.committing=true;perf.mark("Receipt publication");try{const rc=await cp030Publish(target.handle,facts,newUuidV4);facts.receipt=rc.filename;}catch(e){throw Error("Analytical outcome "+facts.result+"; Receipt persistence FAILED: "+e.message);}}
  if(facts.result!=="SUCCESS"||!facts.receipt)throw Error("Sort did not retain CSV and Receipt");
  ds82Status(p,facts.published+" · "+facts.stats.exported.toLocaleString()+" rows · "+facts.sourceWidth+" original columns · Receipt committed");appendLog("[Sort & Build CSV] "+p.mat.text);ds31ManualSuccess(r,model,facts,target);return facts;
 }finally{
  const s=facts?.stats||{};dsPerfEnd(perf,facts?.result==="SUCCESS"&&facts?.receipt?"success":"fail",{"Rows sorted":s.rows||0,"Original source bytes read":s.sourceInput||0,"Sort key bytes read":s.input||0,"SRID bytes verified":s.ridVerified||0,"Output bytes written":s.output||0,"Output bytes verified":s.verifiedBytes||0,"Persistent sort index files":0});
  try{await scanSuitcase(target)}catch(e){failScan(target,e)}activeMat=null;updateSuitcaseChrome();try{render()}finally{cp026ElapsedEnd();$("runConsole").hidden=true;}
 }
};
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
cp031Editor=function(r){
 if(!ds33State(r).sortKeys)return ds82Base.editor(r);
 return '<div class="section wo-section"><div class="sectionbody ds72-fields">'+ds82Fields(r,!!activeMat||!!activeUtf8||certBusy)+'<pre id="ds82-steps" class="ds30-code-preview"></pre><button id="ds82-native-run" class="primary">Sort & Build CSV</button><p id="ds82-status" role="status">'+esc(ds33State(r).mat?.text||"Not executed")+'</p></div></div>';
};
cp031Bind=function(r){
 if(!ds33State(r).sortKeys)return ds82Base.bind(r);
 const paint=()=>{try{const v=ds82Ready(r);$("ds82-configuration").textContent="Configuration valid";ds30PaintPreview($("ds82-steps"),ds30.stepText(v.model));$("ds82-native-run").disabled=!!activeMat||!!activeUtf8||certBusy||!r.node.enabled;}catch(e){$("ds82-configuration").textContent=e.message;$("ds82-native-run").disabled=true;}ds31WorkspaceChanged();};
 ds82BindFields(r,paint,render);$("ds82-native-run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds33Run(r)}catch(e){appendLog("[Sort & Build CSV] "+e.message);cp026Error(e.message);render()}};paint();
};
function ds82FinalizeSort(){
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
