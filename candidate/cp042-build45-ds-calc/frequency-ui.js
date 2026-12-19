/* Build 35: governed Work Order integration and bounded results presentation. */
const ds35Core=ds35FrequencyCore(),ds35Operation="FREQUENCY DISTRIBUTIONS";
const ds35PriorParse=cp029ParseWko,ds35PriorReceipt=cp030Receipt;
function ds35State(r){return r.node.ds35??(r.node.ds35={map:"",column:"",expr:"",alias:"",settings:ds35Core.defaults(),status:"",result:null,page:1,pageSize:100,rows:[]})}
function ds35Alias(s){if(typeof s!=="string"||!s.trim()||s!==s.trim()||s.length>120||/[\x00-\x1f\x7f]/u.test(s)||/^__DS__/i.test(s))throw Error("Enter a distribution alias (1–120 characters)");return s}
function ds35Model(r){
 const p=ds35State(r),m=ds33Currents().find(x=>x.name===p.map);if(!m||!p.column)throw Error("Choose a certified Store and one source or derived column");
 const row=ds34Resolve(m,p.column,"col"),expression=ds33Core.mapRefs(ds33Core.parse(p.expr),ref=>ds34Resolve(m,ref,"mask")[6]);
 const settings=ds35Core.config(p.settings),notes=r.node.notes||"";if(notes.length>10000)throw Error("Comments exceed 10,000 characters");
 return {frequency:true,name:r.node.name,store:m.store,column:row[6],expression,output:ds35Alias(p.alias),settings,notes}
}
function ds35Draft(r){
 const m=ds35Model(r),p=ds35State(r),map=ds33Currents().find(x=>x.name===p.map);
 const c={policy:ds35Core.policy,wasm:ds35Core.hashFor(m.settings.whitespace),maskWasm:ds32Core.wasmHash,column:ds34Resolve(map,p.column,"col")[7],expression:ds33Core.mapRefs(m.expression,ref=>ds34Resolve(map,ref,"mask")[7]),alias:m.output,settings:m.settings,notes:m.notes};
 return ["SUITCASE: .","WORK ORDER AS "+cp031Literal(m.name),"MAP "+cp031Literal(map.name),"CONFIGURATION "+JSON.stringify(c),ds35Operation].join("\n")
}
cp029ParseWko=function(name,raw){
 const s=cp029Text(raw);if(!s.endsWith("\n"+ds35Operation+"\n"))return ds35PriorParse(name,raw);
 const l=s.split("\n"),id=cp026Identity(name);if(!id||id.cls!=="WKO"||id.ext!=="txt"||raw.length>CP029_LIMIT||l.length!==6||l[0]!=="SUITCASE: .")throw Error("Invalid Frequency Distributions Work Order");
 const lit=(i,p)=>{const m=new RegExp("^"+p+' "([^"\\x00-\\x1f]+)"'+String.fromCharCode(36)).exec(l[i]);if(!m||!m[1].trim())throw Error("Invalid "+p);return m[1]};
 const alias=lit(1,"WORK ORDER AS"),map=lit(2,"MAP");if(cp026Identity(map)?.cls!=="MAP"||!l[3].startsWith("CONFIGURATION "))throw Error("Invalid Frequency Store/configuration");
 const c=JSON.parse(l[3].slice(14));
 if(!c||Object.keys(c).length!==8||l[3]!=="CONFIGURATION "+JSON.stringify(c)||c.policy!==ds35Core.policy||c.wasm!==ds35Core.hashFor(c.settings?.whitespace)||c.maskWasm!==ds32Core.wasmHash||cp026Identity(c.column)?.cls!=="COL"||ds33Core.inspect(c.expression).some(x=>cp026Identity(x)?.cls!=="MSK")||typeof c.notes!=="string"||c.notes.length>10000)throw Error("Frequency configuration/policy refused");
 const settings=ds35Core.config(c.settings);if(JSON.stringify(settings)!==JSON.stringify(c.settings))throw Error("Noncanonical distribution settings");
 return {operation:ds35Operation,alias,map,column:c.column,expression:c.expression,output:ds35Alias(c.alias),settings,notes:c.notes,text:s}
};
async function ds35Preflight(target,p,guard=()=>{}){
 const dir=target.handle,initial=await cp031Maps(dir,guard);
 if(initial.names.some(n=>/^__DS__(SCR|SCRT)__/i.test(n)))throw Error("Unresolved scratch evidence");
 const {map,current,selected}=cp031Select(initial.maps,p.map||p.store,[p.column]);
 if(!current||map.name!==current.name||selected.length!==1)throw Error("Select one column of the current Store");
 if(p.grouping){const g=ds44Core.config(p.grouping),groupRows=g.columns.map(ref=>ds34Resolve(map,ref,"col"));if(new Set(groupRows.map(x=>x[7])).size!==groupRows.length)throw Error("Duplicate physical grouping columns");selected.push(...groupRows)}
 const tree=ds33Core.mapRefs(p.expression,ref=>ds34Resolve(map,ref,"mask")[7]);
 const stats=ds34Core.makeStats(),binding=await ds34BindInputs(target,{map,columns:selected,tree},guard,stats,selected);
 const cert=target.files.find(x=>x.name===target.certificate),mapEntry=target.files.find(x=>x.name===map.name);
 if(!cert||!mapEntry)throw Error("Current certified metadata missing");
 const entries=[...binding.columns,...binding.masks,binding.rid],sig=ms=>JSON.stringify(ms.slice().sort((a,b)=>a.name.localeCompare(b.name)));
 async function check(stages=[]){
  guard();const current=await cp031Maps(dir,guard);
  if(sig(current.maps)!==sig(initial.maps))throw Error("Store or MAP inventory changed");
  const scratch=current.names.filter(n=>/^__DS__(SCR|SCRT)__/i.test(n));
  if(scratch.length!==stages.length||scratch.some(x=>!stages.includes(x)))throw Error("Unexpected scratch evidence");
  for(const e of entries){const h=await dir.getFileHandle(e.name),f=await h.getFile();if(!await h.isSameEntry(e.handle)||f.size!==e.file.size||f.lastModified!==e.file.lastModified||f.name!==e.name)throw Error("Governed input changed during Run");guard()}
  for(const e of [cert,mapEntry]){const h=await dir.getFileHandle(e.name),f=await h.getFile();if(f.size!==e.size||f.lastModified!==e.modified||f.name!==e.name)throw Error("Certified metadata changed during Run");guard()}
 }
 return {map,selected,tree,binding,entries,stats,check}
}
// A dedicated worker owns WASM and OPFS. Output transport is one acknowledged
// bounded chunk at a time, so slow Suitcase writes cannot grow a message queue.
async function ds35Worker(options,{write,progress,guard}){
 const code=[ds35FrequencyCore.toString(),ds32MaskCore.toString(),ds33BuildCore.toString(),`
 let waiting=null,cancelled=false;
 onmessage=async e=>{
  const m=e.data;
  if(m.type==="cancel"){cancelled=true;return}
  if(m.type==="ack"){if(waiting){const w=waiting;waiting=null;m.error?w.reject(Error(m.error)):w.resolve()}return}
  if(m.type!=="run")return;
  const guard=()=>{if(cancelled)throw Error("Distribution cancelled")};
  try{
   const result=await ds35FrequencyCore().execute({...m.options,maskCore:ds32MaskCore(),compiler:ds33BuildCore(),guard,progress:p=>postMessage({type:"progress",p}),
    write:b=>new Promise((resolve,reject)=>{guard();waiting={resolve,reject};postMessage({type:"write",b},[b.buffer])})});
   postMessage({type:"done",result});
  }catch(e){postMessage({type:"error",message:e.message})}
 };
 `].join("\n");
 const url=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));let worker,timer;
 try{
  worker=new Worker(url);return await new Promise((resolve,reject)=>{
   let settled=false,cancelSent=false;
   const finish=(fn,v)=>{if(settled)return;settled=true;fn(v)};
   const cancel=()=>{if(!cancelSent){cancelSent=true;worker.postMessage({type:"cancel"})}};
   timer=setInterval(()=>{try{guard()}catch(e){cancel()}},100);
   worker.onerror=e=>finish(reject,Error(e.message||"Frequency worker stopped unexpectedly; inspect local scratch on next run"));
   worker.onmessage=async e=>{
    const m=e.data;
    if(m.type==="progress"){try{guard();progress(m.p)}catch(_){cancel()}}
    else if(m.type==="write"){try{guard();await write(m.b);worker.postMessage({type:"ack"})}catch(e){cancel();worker.postMessage({type:"ack",error:e.message})}}
    else if(m.type==="error")finish(reject,Error(m.message));
    else if(m.type==="done"){try{guard();finish(resolve,m.result)}catch(e){finish(reject,e)}}
   };
   worker.postMessage({type:"run",options})
  })
 }finally{clearInterval(timer);worker?.terminate();URL.revokeObjectURL(url)}
}
async function ds35Png(svg,settings){
 const c=ds35Core.config(settings),url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
 try{
  const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error("SVG rasterization refused"));image.src=url});
  const canvas=document.createElement("canvas");canvas.width=c.width;canvas.height=c.height;const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable");
  ctx.drawImage(image,0,0,c.width,c.height);const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("PNG encoding failed")),"image/png"));
  const bytes=new Uint8Array(await blob.arrayBuffer());
  if(bytes.length<24||![137,80,78,71,13,10,26,10].every((v,i)=>v===bytes[i])||new DataView(bytes.buffer).getUint32(16)!==c.width||new DataView(bytes.buffer).getUint32(20)!==c.height)throw Error("PNG dimension or signature validation refused");return bytes
 }finally{URL.revokeObjectURL(url)}
}
async function ds35Transform({target,parsed,reviewed,guard,perf,facts,beginCommit,progress,worker=ds35Worker,raster=ds35Png}){
 const dir=target.handle,live=await ds35Preflight(target,parsed,guard);
 if(reviewed.map.name!==live.map.name||reviewed.entries.length!==live.entries.length)throw Error("Reviewed Store or dependencies changed");
 for(let i=0;i<live.entries.length;i++){const a=live.entries[i],b=reviewed.entries[i];if(a.name!==b.name||!await a.handle.isSameEntry(b.handle)||a.file.size!==b.file.size||a.file.lastModified!==b.file.lastModified)throw Error("Reviewed input changed")}
 const {map,binding,tree}=live,cfg=ds35Core.config(parsed.settings),col=binding.columns[0];
 facts.map=map.name;facts.rid=map.rid;facts.store=map.store;facts.column={alias:col.alias,file:col.name};facts.masks=binding.masks.map(m=>({alias:m.alias,file:m.name}));facts.expression=tree;facts.logicalExpression=ds33Core.mapRefs(tree,ref=>ds34Resolve(map,ref,"mask")[6]);facts.settings=cfg;facts.output=parsed.output;
 perf?.mark("Validate certified Store, column, masks and Row Number");
 const kernel=await ds34Core.create(),session=new ds34Core.Session({kernel,maskKernel:null,compiler:ds33Core,cache:new ds34Core.IndexCache(),namespace:binding.namespace,rid:binding.rid,columns:[col],masks:binding.masks,tree,guard,stats:live.stats});
 const n=await session.inspect();await cp038VerifyRid(binding.rid.file,BigInt(n),guard);facts.expected=String(n);facts.ridBytes=binding.rid.file.size;
 await live.check();const staged=[],published=[],stamp=new Date().toISOString().replace(/[-:.]/g,"");let committing=false;
 const occupied=async name=>{for await(const [x] of dir.entries())if(x.toLowerCase()===name.toLowerCase())return true;return false};
 async function openStage(ext){
  guard();let name,stage;for(let i=0;i<16;i++){const token=newUuidV4();name="__DS__FDS__"+stamp+"__"+token+"."+ext;stage=name.replace("__DS__FDS__","__DS__SCR__");if(!await occupied(name)&&!await occupied(stage))break;name=null}
  if(!name||cp026Identity(name)?.cls!=="FDS")throw Error("Distribution artifact identity collision");const h=await dir.getFileHandle(stage,{create:true});const item={name,stage,h,writer:null,bytes:0,sha256:"",ext};staged.push(item);if(typeof h.move!=="function")throw Error("Strict SCR rename unsupported");item.writer=await h.createWritable({keepExistingData:false});return item;
 }
 async function addChart(ext,bytes){const s=await openStage(ext);await s.writer.write(bytes);await s.writer.close();s.writer=null;s.bytes=bytes.length;s.sha256=new ds35Core.Sha256().update(bytes).digest();return s}
 try{
  const csv=await openStage("csv");perf?.mark("Exact Rust/WASM aggregation and local spill/merge");
  const result=await worker({file:col.file,header:col.header,n,masks:binding.masks.map(m=>({name:m.name,file:m.file})),tree,settings:cfg},{guard,progress,write:async b=>{guard();await csv.writer.write(b)}});
  facts.stats={...result.stats};facts.index=result.index;facts.chart=result.chart;facts.edges=result.edges;
  await csv.writer.close();csv.writer=null;csv.bytes=result.stats.outputBytes;csv.sha256=result.sha256;
  const svg=ds35Core.svg(result,cfg);
  if(cfg.svg)await addChart("svg",new TextEncoder().encode(svg));
  if(cfg.png)await addChart("png",await raster(svg,cfg));
  perf?.mark("Independent streaming output hash readback");
  for(const s of staged){guard();const f=await s.h.getFile();if(f.size!==s.bytes||await ds35Core.shaFile(f,guard)!==s.sha256)throw Error("Output size or SHA-256 readback mismatch")}
  await live.check(staged.map(s=>s.stage));for(const s of staged)if(await occupied(s.name))throw Error("Output identity collision");
  guard();beginCommit();committing=true;perf?.mark("Publish governed distribution artifacts");
  for(const s of staged){await s.h.move(s.name);const actual=await dir.getFileHandle(s.name);if(!await actual.isSameEntry(s.h)||await occupied(s.stage)||(await actual.getFile()).size!==s.bytes)throw Error("Distribution publication readback refused");published.push({filename:s.name,format:s.ext,bytes:s.bytes,sha256:s.sha256})}
  facts.outputs=published;facts.verified=true;facts.result="SUCCESS";facts.published=csv.name;
  return {...result,outputs:published,csv:csv.name,handle:csv.h,svg}
 }catch(e){
  for(const s of staged){if(s.writer)try{await s.writer.abort()}catch(_){}if(!committing)try{const h=await dir.getFileHandle(s.stage);if(await h.isSameEntry(s.h))await dir.removeEntry(s.stage)}catch(_){}}
  facts.outputs=published;if(committing)facts.uncertainOutput=staged.map(s=>s.name+" / "+s.stage).join("; ");
  throw Error(e.message+(committing?"; publication uncertain, inspect governed output and SCR evidence":""))
 }
}
cp030Receipt=function(f,name,utc){
 if(f.operation!==ds35Operation)return ds35PriorReceipt(f,name,utc);
 const id=cp026Identity(name),w=cp026Identity(f.wko);if(!id||id.cls!=="RCP"||id.ext!=="txt"||!w||w.cls!=="WKO"||id.ms!==Date.parse(utc)||w.ms>Date.parse(f.started)||Date.parse(f.started)>Date.parse(f.finished)||Date.parse(f.finished)>id.ms)throw Error("Receipt chronology or identity refused");
 const s=f.stats||{},q=cp030Q,pairs=[["RECEIPT_VERSION",1],["RECEIPT_FILENAME",q(name)],["RECEIPT_UTC",utc],["WORK_ORDER_FILENAME",q(f.wko)],["OPERATION",f.operation],["RUN_STARTED_UTC",f.started],["RUN_FINISHED_UTC",f.finished],["RESULT",f.result],["DIAGNOSTIC_ID",f.result==="SUCCESS"?"NONE":"DS35-FREQUENCY-REFUSED"],
 ["POLICY",ds35Core.policy],["FREQUENCY_WASM_SHA256",ds35Core.hashFor(f.settings?.whitespace)],["MASK_WASM_SHA256",ds32Core.wasmHash],["STORE_ALIAS",q(f.store||"")],["BASE_MAP_FILENAME",q(f.map||"")],["RID_FILENAME",q(f.rid||"")],["COLUMN",JSON.stringify(f.column||null)],["MASKS",JSON.stringify(f.masks||[])],["FILTER_EXPRESSION",JSON.stringify(f.logicalExpression??null)],["PHYSICAL_EXPRESSION",JSON.stringify(f.expression??null)],["SUITCASE_CERTIFICATE",q(f.certificate||"")],["DISTRIBUTION_ALIAS",q(f.output||"")],["SETTINGS",JSON.stringify(f.settings||null)],["COMMENTS",JSON.stringify(f.notes||"")],["EXPECTED_ROWS",f.expected||"NOT_AVAILABLE"],["ROWS_PROCESSED",s.rows||0],["ELIGIBLE_ROWS",s.eligible||0],["MASK_EXCLUDED_ROWS",s.excluded||0],["EMPTY_ROWS",s.empty||0],["INVALID_NUMERIC_ROWS",s.invalid||0],["RANGE_EXCLUDED_ROWS",s.rangeExcluded||0],["COUNTED_ROWS",s.counted||0],["DISTINCT_VALUES",s.distinct??"NOT_APPLICABLE"],["HISTOGRAM_EDGES",JSON.stringify(f.edges||null)],["OUTPUTS",JSON.stringify(f.outputs||[])],["OUTPUT_VERIFICATION",f.verified?"SHA256_PASS":"NOT_COMPLETED"],["COL_INPUT_BYTES",s.colBytes||0],["MASK_INPUT_BYTES",s.maskBytes||0],["SRID_BYTES_VERIFIED",f.ridBytes||0],["SCRATCH_BYTES_WRITTEN",s.scratchWritten||0],["SCRATCH_BYTES_READ",s.scratchRead||0],["SPILL_RUNS",s.spillRuns||0],["MERGE_GROUPS",s.mergePasses||0],["ORIGINAL_SOURCE_BYTES_READ",0],["STATISTICS",JSON.stringify(s)]];
 if(f.reason)pairs.push(["FAILURE_REASON",JSON.stringify(f.reason)],["UNCERTAIN_OUTPUT",JSON.stringify(f.uncertainOutput||"")]);
 return cp025Encoder.encode(pairs.map(([a,b])=>a+": "+b).join("\n")+"\n")
};
function ds35Status(p,text,progress){p.status=text;p.progress=progress??0;const out=$("ds35Status"),bar=$("ds35Progress");if(out)out.textContent=text;if(bar)bar.value=p.progress}
async function ds35Run(r){
 const target=suitcase,p=ds35State(r),model=ds35Model(r),draft=ds35Draft(r);
 if(!target?.certificate||target.scanError||cp040Dirty(cp040Context)||activeMat||activeUtf8||certBusy||!r.node.enabled)throw Error("Certified Suitcase required");
 if(await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission required");
 const job={p,cancel:false,committing:false},guard=()=>{if(job.cancel||target!==suitcase||!target.certificate||cp040Dirty(cp040Context))throw Error("Run cancelled or Suitcase changed")};
 ds31ManualStart(r);const perf=dsPerfStart("Frequency Distributions",model.store);cp026ClearError();activeMat=job;cp026ElapsedBegin();p.result=null;p.rows=[];ds35Status(p,"Validating certified inputs…",0);render();let facts;
 try{
  await perf.begin();const reviewed=await ds35Preflight(target,{...model,map:p.map,column:p.column},guard);
  const auth=await cp030SaveOrReuse({dir:target.handle,draft,uuid:newUuidV4,choose:(a,f)=>cp031Choose(a,f,p,"Frequency Distributions"),guard});if(auth.cancelled)throw Error("Work Order save cancelled");
  facts={operation:ds35Operation,wko:auth.name,output:model.output,notes:model.notes,certificate:target.certificate,result:"REFUSED",started:new Date().toISOString(),retries:0,stats:{}};
  let result;
  try{result=await ds35Transform({target,parsed:auth.parsed,reviewed,guard,perf,facts,beginCommit:()=>{job.committing=true;ds35Status(p,"Publishing verified outputs…",1)},progress:v=>ds35Status(p,v.phase+" · "+v.rows.toLocaleString()+" / "+v.n.toLocaleString(),v.n?v.rows/v.n:1)})}
  catch(e){facts.reason=e.message;throw e}
  finally{facts.finished=new Date().toISOString();job.committing=true;perf.mark("Receipt publication");try{const receipt=await cp030Publish(target.handle,facts,newUuidV4);facts.receipt=receipt.filename}catch(e){throw Error("Analytical outcome "+facts.result+"; Receipt persistence FAILED: "+e.message)}}
  if(facts.result!=="SUCCESS"||!facts.receipt)throw Error("Distribution did not retain governed outputs and Receipt");
  p.result=result;p.result.modified=(await result.handle.getFile()).lastModified;p.result.receipt=facts.receipt;p.result.target=target;p.page=1;p.rows=await ds35Core.page(await result.handle.getFile(),result.index,1,p.pageSize);
  const s=result.stats;ds35Status(p,s.counted.toLocaleString()+" counted / "+s.rows.toLocaleString()+" source rows · "+result.index.rows.toLocaleString()+" frequency rows · Receipt committed.",1);
  appendLog("[Frequency Distributions] "+p.status);ds31ManualSuccess(r,model,facts,target);return facts;
 }finally{
  const s=facts?.stats||{};dsPerfEnd(perf,facts?.result==="SUCCESS"&&facts?.receipt?"success":"fail",{"Rows examined":s.rows||0,"Eligible rows":s.eligible||0,"Counted rows":s.counted||0,"Exact distinct values":s.distinct??"N/A","Column scans":s.scans||0,"COL bytes read":s.colBytes||0,"MASK bytes read":s.maskBytes||0,"SRID bytes verified":facts?.ridBytes||0,"Original source bytes read":0,"Spill runs":s.spillRuns||0,"Merge groups":s.mergePasses||0,"Scratch bytes written":s.scratchWritten||0,"Scratch bytes read":s.scratchRead||0,"Peak scratch bytes":s.peakScratch||0,"Combined WASM allocated bytes":s.peakWasm||0,"Aggregation estimated bytes":s.peakEstimate||0,"Frequency CSV bytes":s.outputBytes||0});
  try{await scanSuitcase(target)}catch(e){failScan(target,e)}activeMat=null;updateSuitcaseChrome();try{render()}finally{cp026ElapsedEnd();$("runConsole").hidden=true}
 }
}
function ds35EditorImpl(r){
 const p=ds35State(r),maps=ds33Currents(),m=maps.find(x=>x.name===p.map),cols=(m?.rows||[]).filter(cp032IsCol),masks=(m?.rows||[]).filter(cp032IsMask),c=p.settings,busy=!!activeMat||!!activeUtf8||certBusy;
 const opt=(v,label,sel)=>'<option value="'+esc(String(v))+'" '+(v===(sel??"")?'selected':'')+'>'+esc(label)+'</option>';
 const select=(name,label,values)=>'<label class="field"><span>'+esc(label)+'</span><select data-ds35-setting="'+name+'">'+values.map(([v,t])=>opt(v,t,c[name])).join("")+'</select></label>';
 const field=(name,label,type="text",extra="")=>'<label class="field"><span>'+esc(label)+'</span><input data-ds35-setting="'+name+'" type="'+type+'" value="'+esc(String(c[name]))+'" '+extra+'></label>';
 const check=(name,label)=>'<label class="select-header-row"><input data-ds35-setting="'+name+'" type="checkbox" '+(c[name]?'checked':'')+'>'+esc(label)+'</label>';
 const chartControls='<h4>Chart settings</h4><div class="grid2">'+field("title","Title")+field("subtitle","Subtitle")+field("xLabel","Horizontal axis label")+field("yLabel","Vertical axis label")+field("color","Bar colour","color")+field("background","Background","color")+field("width","Width (px)","number",'min="400" max="4096"')+field("height","Height (px)","number",'min="300" max="4096"')+select("metric","Display",[["count","Count"],["percentage","Percentage"]])+(c.mode==="categorical"?select("orientation","Orientation",[["vertical","Vertical"],["horizontal","Horizontal"]])+field("top","Top categories (1–100)","number",'min="1" max="100"')+check("other","Other (omitted categories)"):"")+'</div>'+check("labels","Value labels")+check("svg","Save governed SVG during Run")+check("png","Save governed PNG during Run");
 const result=p.result&&p.result.target===suitcase?p.result:null;
 let resultUI="";
 if(result){const s=result.stats,max=Math.max(1,Math.ceil(result.index.rows/p.pageSize)),headers=c.mode==="histogram"?["Bin lower","Bin upper","Count","Percentage","Cumulative Count","Cumulative Percentage"]:["Value","Count","Percentage","Cumulative Count","Cumulative Percentage"];
  resultUI='<div class="section wo-section ds35-results"><div class="sectionhead"><h3>Distribution results</h3></div><div class="sectionbody"><div class="stats">'+[["Source rows",s.rows],["Eligible",s.eligible],["Counted",s.counted],["Mask excluded",s.excluded],["Empty",s.empty],...(s.distinct===null?[["Invalid numeric",s.invalid],["Range excluded",s.rangeExcluded]]:[["Distinct values",s.distinct]])].map(([k,v])=>'<div class="stat"><span class="small muted">'+k+'</span><strong>'+Number(v).toLocaleString()+'</strong></div>').join("")+'</div><p class="small">CSV: '+esc(result.csv)+' · Receipt: '+esc(result.receipt)+'</p><div class="select-actions"><button id="ds35Prev" '+(p.page<=1?'disabled':'')+'>Previous</button><span>Page '+p.page+' of '+max+'</span><button id="ds35Next" '+(p.page>=max?'disabled':'')+'>Next</button><label>Rows <select id="ds35PageSize">'+[100,250,1000].map(n=>opt(n,String(n),p.pageSize)).join("")+'</select></label></div>'+cp026Table(headers,p.rows.map(a=>a.map((v,i)=>i===0&&v===""?"(empty value)":v)),"No counted values")+'<p class="small muted">Cell previews are bounded to 512 UTF-8 bytes; CSV contains complete values.</p><div id="ds35Chart" style="overflow:auto;background:#fff;border-radius:6px"></div><div class="select-actions"><button id="ds35DownloadCsv">Export complete CSV</button><button id="ds35DownloadSvg">Export current SVG</button><button id="ds35DownloadPng">Export current PNG</button></div><p class="small muted">Chart settings can be changed without scanning the source again. Customized downloads are copies; Run retains the selected governed chart versions and receipt.</p></div></div>'
 }
 return (ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionbody"><button id="ds35ExecutedView">View Workflow</button> <button id="ds35ExecutedExport">Export Workflow</button></div></div>':"")+
 '<div class="section wo-section"><div class="sectionhead"><h3>Frequency Distributions</h3></div><div class="sectionbody"><label class="field"><span>Store</span><select id="ds35Map">'+opt("","Choose Store…",p.map)+maps.map(x=>opt(x.name,x.store,p.map)).join("")+'</select></label><label class="field"><span>Column</span><select id="ds35Column">'+opt("","Choose one source or derived column…",p.column)+cols.map(x=>opt(x[7],x[6],p.column)).join("")+'</select></label><label class="field"><span>Distribution alias</span><input id="ds35Alias" value="'+esc(p.alias)+'" maxlength="120" placeholder="Frequency distribution"></label>'+select("mode","Distribution",[["categorical","Categorical frequency"],["histogram","Numeric histogram"]])+select("whitespace","Whitespace handling",[...(c.whitespace===undefined?[["","Historical behavior (imported)"]]:[]),...Object.entries(ds36Labels)])+(c.mode==="categorical"?select("sort","Order",[["countDesc","Frequency descending"],["countAsc","Frequency ascending"],["valueAsc","Value ascending"],["valueDesc","Value descending"]])+check("includeEmpty","Include empty values"):select("binMode","Binning",[["count","Bin count"],["width","Bin width"]])+(c.binMode==="count"?field("bins","Bins (1–1,000)","number",'min="1" max="1000"'):field("binWidth","Bin width"))+field("min","Minimum (blank = automatic)")+field("max","Maximum (blank = automatic)"))+
 '<h4>Governed filters (optional)</h4><label class="field"><span>Compatible mask</span><select id="ds35Mask">'+opt("","Choose MASK…","")+masks.map(x=>opt(x[6],x[6],"")).join("")+'</select></label><div class="select-actions"><button id="ds35InsertMask">Insert mask</button>'+["AND","OR","NOT","(",")","XOR"].map(x=>'<button data-ds35-token="'+x+'">'+x+'</button>').join("")+'<button id="ds35ClearMasks">Clear masks</button></div><label class="field"><span>Filter expression</span><textarea id="ds35Expr" rows="3" placeholder="All rows">'+esc(p.expr)+'</textarea></label><pre id="ds35Expression" class="ds30-code-preview"></pre>'+chartControls+
 '<label class="field"><span>Comments (optional)</span><textarea id="ds35Notes" maxlength="10000">'+esc(r.node.notes||"")+'</textarea></label><p id="ds35Hint" class="small muted"></p><div class="select-actions"><button class="primary" id="ds35Run" '+(busy?'disabled':'')+'>Run Frequency Distributions</button><button data-execution-console>View Execution Console</button></div><p role="status" id="ds35Status">'+esc(p.status||"Exact counts. Original Store, column and masks remain unchanged.")+'</p><progress id="ds35Progress" max="1" value="'+(p.progress||0)+'" '+(activeMat?.p===p?"":"hidden")+'></progress></div></div>'+resultUI+
 '<div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds35Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>'
}
function ds35BindImpl(r){
 const p=ds35State(r),root=$("content"),analysisKeys=new Set(["whitespace","mode","sort","includeEmpty","bins","binMode","binWidth","min","max"]),busy=!!activeMat||!!activeUtf8||certBusy;
 const paintChart=()=>{if(p.result?.target===suitcase&&$("ds35Chart"))try{$("ds35Chart").innerHTML=ds35Core.svg(p.result,p.settings)}catch(e){$("ds35Chart").textContent=e.message}};
 function ready(){let ok=false;try{const model=ds35Model(r);ds35Draft(r);ds30PaintPreview($("ds35Expression"),model.expression?ds33Core.format(model.expression):"All rows");ds30PaintPreview($("ds35Steps"),ds30.stepText(model));$("ds35Hint").textContent="Ready — complete exact frequency CSV and selected governed charts.";ok=true}catch(e){$("ds35Hint").textContent=e.message;ds30PaintPreview($("ds35Steps"),e.message,true)}$("ds35Run").disabled=!ok||busy||!r.node.enabled;ds31WorkspaceChanged();paintChart()}
 function changed(repaint=false){p.result=null;p.rows=[];p.status="Settings changed — Run to generate a new distribution.";if(repaint)render();else{root.querySelector?.(".ds35-results")?.remove?.();ready()}}
 $("ds35Map").onchange=e=>{p.map=e.target.value;p.column="";p.expr="";changed(true)};$("ds35Column").onchange=e=>{p.column=e.target.value;changed(true)};$("ds35Alias").oninput=e=>{p.alias=e.target.value;ready()};$("ds35Notes").oninput=e=>{r.node.notes=e.target.value;ready()};
 const expr=$("ds35Expr"),insert=t=>{if(!t)return;const a=expr.selectionStart??expr.value.length,b=expr.selectionEnd??a;p.expr=expr.value=expr.value.slice(0,a)+" "+t+" "+expr.value.slice(b);changed(true)};
 expr.oninput=e=>{p.expr=e.target.value;changed()};$("ds35InsertMask").onclick=()=>{if($("ds35Mask").value)insert(ds33Core.quote($("ds35Mask").value))};$("ds35ClearMasks").onclick=()=>{p.expr="";changed(true)};root.querySelectorAll("[data-ds35-token]").forEach(e=>e.onclick=()=>insert(e.dataset.ds35Token));
 root.querySelectorAll("[data-ds35-setting]").forEach(el=>{const k=el.dataset.ds35Setting;el.disabled=busy;const handle=()=>{p.settings[k]=el.type==="checkbox"?el.checked:el.type==="number"?Number(el.value):el.value;if(k==="whitespace"&&p.settings[k]==="")delete p.settings[k];if(analysisKeys.has(k)){changed(k==="mode"||k==="binMode");return}ready()};el.onchange=handle;if(el.type==="text"||el.type==="color")el.oninput=handle});
 $("ds35Run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds35Run(r)}catch(e){appendLog("[Frequency Distributions] "+e.message);cp026Error(e.message);ds35Status(p,e.message);render()}};
 if(ds31ManualAvailable(r)){$("ds35ExecutedView").onclick=()=>$("ds30-manual-view").onclick();$("ds35ExecutedExport").onclick=()=>$("ds30-manual-export").onclick()}
 if(busy)root.querySelectorAll("input,select,textarea").forEach(e=>e.disabled=true);
 const result=p.result;
 if(result?.target===suitcase){
  async function file(){const f=await result.handle.getFile(),expected=result.outputs.find(x=>x.format==="csv");if(f.name!==expected.filename||f.size!==expected.bytes||f.lastModified!==result.modified)throw Error("Governed distribution changed since publication");return f}
  async function navigatePage(page){try{const f=await file();p.rows=await ds35Core.page(f,result.index,page,p.pageSize);p.page=page;render()}catch(e){ds35Status(p,e.message)}}
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  $("ds35Prev").onclick=()=>navigatePage(p.page-1);$("ds35Next").onclick=()=>navigatePage(p.page+1);$("ds35PageSize").onchange=e=>{p.pageSize=Number(e.target.value);navigatePage(1)};
  $("ds35DownloadCsv").onclick=async()=>{try{download(await file(),result.csv)}catch(e){ds35Status(p,e.message)}};
  $("ds35DownloadSvg").onclick=()=>{try{download(new Blob([ds35Core.svg(result,p.settings)],{type:"image/svg+xml"}),"Frequency-distribution.svg")}catch(e){ds35Status(p,e.message)}};
  $("ds35DownloadPng").onclick=async()=>{try{download(new Blob([await ds35Png(ds35Core.svg(result,p.settings),p.settings)],{type:"image/png"}),"Frequency-distribution.png")}catch(e){ds35Status(p,e.message)}}
 }
 cp031BindConsoleShortcut();ready()
}
// This runtime is composed after the prior candidates. Register an independent
// governed artifact class, never a COL/MASK member of an existing Store.
cp026Registered.add("FDS");cp026Classes.push(["FDS","FDS — Frequency Distributions"]);

ds35Editor=ds35EditorImpl;ds35Bind=ds35BindImpl;
