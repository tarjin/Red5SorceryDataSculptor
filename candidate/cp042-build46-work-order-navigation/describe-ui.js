/* Build 41: governed Work Order integration and bounded results presentation. */
const ds44Core=ds44GroupedCore(),ds41Core=ds41DescribeCore(),ds41Operation="DESCRIBE COLUMN";
const ds41PriorParse=cp029ParseWko,ds41PriorReceipt=cp030Receipt;
function ds41State(r){return r.node.ds41??(r.node.ds41={map:"",column:"",expr:"",alias:"",settings:ds41Core.defaults(),grouping:ds44Core.defaults(),status:"",result:null,page:1,pageSize:100,rows:[]})}
function ds41Alias(s){if(typeof s!=="string"||!s.trim()||s!==s.trim()||s.length>120||/[\x00-\x1f\x7f]/u.test(s)||/^__DS__/i.test(s))throw Error("Enter a report alias (1–120 characters)");return s}
function ds41Model(r){
 const p=ds41State(r),m=ds33Currents().find(x=>x.name===p.map);if(!m||!p.column)throw Error("Choose a certified Store and one source or derived column");
 const row=ds34Resolve(m,p.column,"col"),expression=ds33Core.mapRefs(ds33Core.parse(p.expr),ref=>ds34Resolve(m,ref,"mask")[6]);
 const settings=ds41Core.config(p.settings),notes=r.node.notes||"";if(notes.length>10000)throw Error("Comments exceed 10,000 characters");
 const grouping=p.grouping?.columns.length?ds44Core.config({...p.grouping,columns:p.grouping.columns.map(ref=>ds34Resolve(m,ref,"col")[6])}):null;
 return {describe:true,name:r.node.name,store:m.store,column:row[6],expression,output:ds41Alias(p.alias),settings,notes,...(grouping?{grouping}:{})}
}
function ds41Draft(r){
 const m=ds41Model(r),p=ds41State(r),map=ds33Currents().find(x=>x.name===p.map);
 const c={policy:ds41Core.policy,wasm:ds41Core.wasmHash,maskWasm:ds32Core.wasmHash,column:ds34Resolve(map,p.column,"col")[7],expression:ds33Core.mapRefs(m.expression,ref=>ds34Resolve(map,ref,"mask")[7]),alias:m.output,settings:m.settings,notes:m.notes};
 if(m.grouping){c.grouping=ds44Core.config({...m.grouping,columns:p.grouping.columns.map(ref=>ds34Resolve(map,ref,"col")[7])});c.groupWasm=ds44Core.wasmHash;c.groupPolicy=ds44Core.policy}
 return ["SUITCASE: .","WORK ORDER AS "+cp031Literal(m.name),"MAP "+cp031Literal(map.name),"CONFIGURATION "+JSON.stringify(c),ds41Operation].join("\n")
}
cp029ParseWko=function(name,raw){
 const s=cp029Text(raw);if(!s.endsWith("\n"+ds41Operation+"\n"))return ds41PriorParse(name,raw);
 const l=s.split("\n"),id=cp026Identity(name);if(!id||id.cls!=="WKO"||id.ext!=="txt"||raw.length>CP029_LIMIT||l.length!==6||l[0]!=="SUITCASE: .")throw Error("Invalid Describe Column Work Order");
 const lit=(i,p)=>{const m=new RegExp("^"+p+' "([^"\\x00-\\x1f]+)"'+String.fromCharCode(36)).exec(l[i]);if(!m||!m[1].trim())throw Error("Invalid "+p);return m[1]};
 const alias=lit(1,"WORK ORDER AS"),map=lit(2,"MAP");if(cp026Identity(map)?.cls!=="MAP"||!l[3].startsWith("CONFIGURATION "))throw Error("Invalid Describe Store/configuration");
 const c=JSON.parse(l[3].slice(14));
 if(!c||Object.keys(c).length!==(c.grouping?11:8)||l[3]!=="CONFIGURATION "+JSON.stringify(c)||c.policy!==ds41Core.policy||c.wasm!==ds41Core.wasmHash||c.maskWasm!==ds32Core.wasmHash||cp026Identity(c.column)?.cls!=="COL"||ds33Core.inspect(c.expression).some(x=>cp026Identity(x)?.cls!=="MSK")||typeof c.notes!=="string"||c.notes.length>10000)throw Error("Describe configuration/policy refused");
 const settings=ds41Core.config(c.settings);if(JSON.stringify(settings)!==JSON.stringify(c.settings))throw Error("Noncanonical Describe settings");
 let grouping;if(c.grouping){grouping=ds44Core.config(c.grouping);if(c.groupWasm!==ds44Core.wasmHash||c.groupPolicy!==ds44Core.policy||JSON.stringify(grouping)!==JSON.stringify(c.grouping)||grouping.columns.some(x=>cp026Identity(x)?.cls!=="COL"))throw Error("Grouped Describe configuration/policy refused")}
 return {operation:ds41Operation,alias,map,column:c.column,expression:c.expression,output:ds41Alias(c.alias),settings,notes:c.notes,text:s,...(grouping?{grouping}:{})}
};
async function ds41Worker(options,{write,progress,guard}){
 const code=[ds35FrequencyCore.toString(),ds41DescribeCore.toString(),ds44GroupedCore.toString(),ds32MaskCore.toString(),ds33BuildCore.toString(),`
 let waiting=null,cancelled=false;
 onmessage=async e=>{
  const m=e.data;
  if(m.type==="cancel"){cancelled=true;return}
  if(m.type==="ack"){if(waiting){const w=waiting;waiting=null;m.error?w.reject(Error(m.error)):w.resolve()}return}
  if(m.type!=="run")return;
  const guard=()=>{if(cancelled)throw Error("Describe Column cancelled")};
  try{
   const result=await (m.options.grouping?ds44GroupedCore():ds41DescribeCore()).execute({...m.options,maskCore:ds32MaskCore(),compiler:ds33BuildCore(),guard,progress:p=>postMessage({type:"progress",p}),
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
   worker.onerror=e=>finish(reject,Error(e.message||"Describe worker stopped unexpectedly; inspect local scratch on next run"));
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
async function ds41Transform({target,parsed,reviewed,guard,perf,facts,beginCommit,progress,worker=ds41Worker,raster=ds35Png}){
 const dir=target.handle,live=await ds35Preflight(target,parsed,guard);
 if(reviewed.map.name!==live.map.name||reviewed.entries.length!==live.entries.length)throw Error("Reviewed Store or dependencies changed");
 for(let i=0;i<live.entries.length;i++){const a=live.entries[i],b=reviewed.entries[i];if(a.name!==b.name||!await a.handle.isSameEntry(b.handle)||a.file.size!==b.file.size||a.file.lastModified!==b.file.lastModified)throw Error("Reviewed input changed")}
 const {map,binding,tree}=live,cfg=ds41Core.config(parsed.settings),col=binding.columns[0];
 facts.map=map.name;facts.rid=map.rid;facts.store=map.store;facts.column={alias:col.alias,file:col.name};facts.masks=binding.masks.map(m=>({alias:m.alias,file:m.name}));facts.expression=tree;facts.logicalExpression=ds33Core.mapRefs(tree,ref=>ds34Resolve(map,ref,"mask")[6]);facts.settings=cfg;facts.output=parsed.output;if(parsed.grouping){facts.grouping={...parsed.grouping,columns:binding.columns.slice(1).map(c=>({alias:c.alias,file:c.name}))}}
 perf?.mark("Validate certified Store, column, masks and Row Number");
 const kernel=await ds34Core.create(),session=new ds34Core.Session({kernel,maskKernel:null,compiler:ds33Core,cache:new ds34Core.IndexCache(),namespace:binding.namespace,rid:binding.rid,columns:[col],masks:binding.masks,tree,guard,stats:live.stats});
 const n=await session.inspect();await cp038VerifyRid(binding.rid.file,BigInt(n),guard);facts.expected=String(n);facts.ridBytes=binding.rid.file.size;
 await live.check();const staged=[],published=[],stamp=new Date().toISOString().replace(/[-:.]/g,"");let committing=false;
 const occupied=async name=>{for await(const [x] of dir.entries())if(x.toLowerCase()===name.toLowerCase())return true;return false};
 async function openStage(ext,kind=""){
  guard();let name,stage;for(let i=0;i<16;i++){const token=newUuidV4();name="__DS__DSC__"+stamp+"__"+token+(kind?"__"+kind.toUpperCase():"")+"."+ext;stage="__DS__SCR__"+stamp+"__"+token+"."+ext;if(!await occupied(name)&&!await occupied(stage))break;name=null}
  if(!name||cp026Identity(name)?.cls!=="DSC")throw Error("Describe Column artifact identity collision");const h=await dir.getFileHandle(stage,{create:true});const item={name,stage,h,writer:null,bytes:0,sha256:"",ext:kind?kind+"."+ext:ext};staged.push(item);if(typeof h.move!=="function")throw Error("Strict SCR rename unsupported");item.writer=await h.createWritable({keepExistingData:false});return item;
 }
 async function addChart(kind,ext,bytes){const s=await openStage(ext,kind);await s.writer.write(bytes);await s.writer.close();s.writer=null;s.bytes=bytes.length;s.sha256=new ds41Core.Sha256().update(bytes).digest();return s}
 try{
  const csv=await openStage("csv");perf?.mark("Exact Rust/WASM aggregation and local spill/merge");
  const result=await worker({file:col.file,header:col.header,n,masks:binding.masks.map(m=>({name:m.name,file:m.file})),tree,settings:cfg,...(parsed.grouping?{grouping:parsed.grouping,groupColumns:binding.columns.slice(1).map(c=>({name:c.name,alias:c.alias,file:c.file,header:c.header}))}:{})},{guard,progress,write:async b=>{guard();await csv.writer.write(b)}});
  facts.stats={...result.stats};facts.index=result.index;facts.edges=result.grouped?null:result.edges;facts.histogram=result.grouped?[]:result.chart;if(result.grouped){facts.groupCount=result.summaries.length;facts.numericGroups=result.numericGroups;facts.chartGroups=result.groupCharts.map(x=>x.id);facts.chartCoverage=result.coverage}
  await csv.writer.close();csv.writer=null;csv.bytes=result.stats.outputBytes;csv.sha256=result.sha256;
  const draw=result.grouped?ds44Core:ds41Core;const histogram=cfg.histogram?draw.histogram(result,cfg):"",boxplot=cfg.boxplot?draw.boxplot(result,cfg):"";
  for(const [kind,svg,settings] of [["histogram",histogram,ds41Core.histSettings(cfg)],["boxplot",boxplot,cfg.box]]){
   if(svg){if(cfg.svg)await addChart(kind,"svg",new TextEncoder().encode(svg));if(cfg.png)await addChart(kind,"png",await raster(svg,settings))}
  }
  perf?.mark("Independent streaming output hash readback");
  for(const s of staged){guard();const f=await s.h.getFile();if(f.size!==s.bytes||await ds35Core.shaFile(f,guard)!==s.sha256)throw Error("Output size or SHA-256 readback mismatch")}
  await live.check(staged.map(s=>s.stage));for(const s of staged)if(await occupied(s.name))throw Error("Output identity collision");
  guard();beginCommit();committing=true;perf?.mark("Publish governed report artifacts");
  for(const s of staged){await s.h.move(s.name);const actual=await dir.getFileHandle(s.name);if(!await actual.isSameEntry(s.h)||await occupied(s.stage)||(await actual.getFile()).size!==s.bytes)throw Error("Describe Column publication readback refused");published.push({filename:s.name,format:s.ext,bytes:s.bytes,sha256:s.sha256})}
  facts.outputs=published;facts.verified=true;facts.result="SUCCESS";facts.published=csv.name;
  return {...result,outputs:published,csv:csv.name,handle:csv.h,histogram,boxplot}
 }catch(e){
  for(const s of staged){if(s.writer)try{await s.writer.abort()}catch(_){}if(!committing)try{const h=await dir.getFileHandle(s.stage);if(await h.isSameEntry(s.h))await dir.removeEntry(s.stage)}catch(_){}}
  facts.outputs=published;if(committing)facts.uncertainOutput=staged.map(s=>s.name+" / "+s.stage).join("; ");
  throw Error(e.message+(committing?"; publication uncertain, inspect governed output and SCR evidence":""))
 }
}
cp030Receipt=function(f,name,utc){
 if(f.operation!==ds41Operation)return ds41PriorReceipt(f,name,utc);
 const id=cp026Identity(name),w=cp026Identity(f.wko);if(!id||id.cls!=="RCP"||id.ext!=="txt"||!w||w.cls!=="WKO"||id.ms!==Date.parse(utc)||w.ms>Date.parse(f.started)||Date.parse(f.started)>Date.parse(f.finished)||Date.parse(f.finished)>id.ms)throw Error("Receipt chronology or identity refused");
 const s=f.stats||{},q=cp030Q,pairs=[["RECEIPT_VERSION",1],["RECEIPT_FILENAME",q(name)],["RECEIPT_UTC",utc],["WORK_ORDER_FILENAME",q(f.wko)],["OPERATION",f.operation],["RUN_STARTED_UTC",f.started],["RUN_FINISHED_UTC",f.finished],["RESULT",f.result],["DIAGNOSTIC_ID",f.result==="SUCCESS"?"NONE":"DS41-DESCRIBE-REFUSED"],
 ["POLICY",ds41Core.policy],["DESCRIBE_WASM_SHA256",ds41Core.wasmHash],["MASK_WASM_SHA256",ds32Core.wasmHash],["STORE_ALIAS",q(f.store||"")],["BASE_MAP_FILENAME",q(f.map||"")],["RID_FILENAME",q(f.rid||"")],["COLUMN",JSON.stringify(f.column||null)],["MASKS",JSON.stringify(f.masks||[])],["FILTER_EXPRESSION",JSON.stringify(f.logicalExpression??null)],["PHYSICAL_EXPRESSION",JSON.stringify(f.expression??null)],["SUITCASE_CERTIFICATE",q(f.certificate||"")],["REPORT_ALIAS",q(f.output||"")],["SETTINGS",JSON.stringify(f.settings||null)],["COMMENTS",JSON.stringify(f.notes||"")],["EXPECTED_ROWS",f.expected||"NOT_AVAILABLE"],["ROWS_PROCESSED",s.rows||0],["ELIGIBLE_ROWS",s.eligible||0],["MASK_EXCLUDED_ROWS",s.excluded||0],["EMPTY_ROWS",s.effectiveEmpty||0],["INVALID_NUMERIC_ROWS",s.invalid||0],["RANGE_EXCLUDED_ROWS",s.rangeExcluded||0],["COUNTED_ROWS",s.counted||0],["DISTINCT_VALUES",s.distinct??"NOT_APPLICABLE"],["HISTOGRAM_EDGES",JSON.stringify(f.edges||null)],["HISTOGRAM_COUNTS",JSON.stringify(f.histogram||[])],["OUTPUTS",JSON.stringify(f.outputs||[])],["OUTPUT_VERIFICATION",f.verified?"SHA256_PASS":"NOT_COMPLETED"],["COL_INPUT_BYTES",s.colBytes||0],["MASK_INPUT_BYTES",s.maskBytes||0],["SRID_BYTES_VERIFIED",f.ridBytes||0],["SCRATCH_BYTES_WRITTEN",s.scratchWritten||0],["SCRATCH_BYTES_READ",s.scratchRead||0],["SPILL_RUNS",s.spillRuns||0],["MERGE_GROUPS",s.mergePasses||0],["ORIGINAL_SOURCE_BYTES_READ",0],["STATISTICS",JSON.stringify(s)]];
 if(f.grouping)pairs.push(["GROUP_POLICY",ds44Core.policy],["GROUP_WASM_SHA256",ds44Core.wasmHash],["GROUPING",JSON.stringify(f.grouping)],["GROUP_COUNT",f.groupCount??0],["NUMERIC_GROUPS",f.numericGroups??0],["CHART_GROUP_IDS",JSON.stringify(f.chartGroups||[])],["CHART_COVERAGE",JSON.stringify(f.chartCoverage||null)]);
 if(f.reason)pairs.push(["FAILURE_REASON",JSON.stringify(f.reason)],["UNCERTAIN_OUTPUT",JSON.stringify(f.uncertainOutput||"")]);
 return cp025Encoder.encode(pairs.map(([a,b])=>a+": "+b).join("\n")+"\n")
};
function ds41Status(p,text,progress){p.status=text;p.progress=progress??0;const out=$("ds41Status"),bar=$("ds41Progress");if(out)out.textContent=text;if(bar)bar.value=p.progress}
async function ds41Run(r){
 const target=suitcase,p=ds41State(r),model=ds41Model(r),draft=ds41Draft(r);
 if(!target?.certificate||target.scanError||cp040Dirty(cp040Context)||activeMat||activeUtf8||certBusy||!r.node.enabled)throw Error("Certified Suitcase required");
 if(await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission required");
 const job={p,cancel:false,committing:false},guard=()=>{if(job.cancel||target!==suitcase||!target.certificate||cp040Dirty(cp040Context))throw Error("Run cancelled or Suitcase changed")};
 ds31ManualStart(r);const perf=dsPerfStart("Describe Column",model.store);cp026ClearError();activeMat=job;cp026ElapsedBegin();p.result=null;p.rows=[];ds41Status(p,"Validating certified inputs…",0);render();let facts;
 try{
  await perf.begin();const reviewed=await ds35Preflight(target,{...model,map:p.map,column:p.column},guard);
  const auth=await cp030SaveOrReuse({dir:target.handle,draft,uuid:newUuidV4,choose:(a,f)=>cp031Choose(a,f,p,"Describe Column"),guard});if(auth.cancelled)throw Error("Work Order save cancelled");
  facts={operation:ds41Operation,wko:auth.name,output:model.output,notes:model.notes,certificate:target.certificate,result:"REFUSED",started:new Date().toISOString(),retries:0,stats:{}};
  let result;
  try{result=await ds41Transform({target,parsed:auth.parsed,reviewed,guard,perf,facts,beginCommit:()=>{job.committing=true;ds41Status(p,"Publishing verified outputs…",1)},progress:v=>ds41Status(p,v.phase+" · "+v.rows.toLocaleString()+" / "+v.n.toLocaleString(),v.n?v.rows/v.n:1)})}
  catch(e){facts.reason=e.message;throw e}
  finally{facts.finished=new Date().toISOString();job.committing=true;perf.mark("Receipt publication");try{const receipt=await cp030Publish(target.handle,facts,newUuidV4);facts.receipt=receipt.filename}catch(e){throw Error("Analytical outcome "+facts.result+"; Receipt persistence FAILED: "+e.message)}}
  if(facts.result!=="SUCCESS"||!facts.receipt)throw Error("Describe Column did not retain governed outputs and Receipt");
  p.result=result;p.result.modified=(await result.handle.getFile()).lastModified;p.result.receipt=facts.receipt;p.result.target=target;p.page=1;p.rows=result.rows;
  const s=result.stats;ds41Status(p,(result.grouped?result.stats.groupCount+" groups · ":"")+s.counted.toLocaleString()+" counted / "+s.rows.toLocaleString()+" source rows · "+result.index.rows.toLocaleString()+" statistics · Receipt committed.",1);
  appendLog("[Describe Column] "+p.status);ds31ManualSuccess(r,model,facts,target);return facts;
 }finally{
  const s=facts?.stats||{};dsPerfEnd(perf,facts?.result==="SUCCESS"&&facts?.receipt?"success":"fail",{"Rows examined":s.rows||0,"Eligible rows":s.eligible||0,"Counted rows":s.counted||0,"Exact distinct values":s.distinct??"N/A","Column scans":s.scans||0,"COL bytes read":s.colBytes||0,"MASK bytes read":s.maskBytes||0,"SRID bytes verified":facts?.ridBytes||0,"Original source bytes read":0,"Spill runs":s.spillRuns||0,"Merge groups":s.mergePasses||0,"Scratch bytes written":s.scratchWritten||0,"Scratch bytes read":s.scratchRead||0,"Peak scratch bytes":s.peakScratch||0,"Combined WASM allocated bytes":s.peakWasm||0,"Aggregation estimated bytes":s.peakEstimate||0,"Report CSV bytes":s.outputBytes||0});
  try{await scanSuitcase(target)}catch(e){failScan(target,e)}activeMat=null;updateSuitcaseChrome();try{render()}finally{cp026ElapsedEnd();$("runConsole").hidden=true}
 }
}

function ds41EditorImpl(r){
 const p=ds41State(r),maps=ds33Currents(),m=maps.find(x=>x.name===p.map),cols=(m?.rows||[]).filter(cp032IsCol),masks=(m?.rows||[]).filter(cp032IsMask),c=p.settings,busy=!!activeMat||!!activeUtf8||certBusy;
 const opt=(v,label,sel)=>'<option value="'+esc(String(v))+'" '+(String(v)===String(sel??"")?'selected':'')+'>'+esc(label)+'</option>';
 const settings=k=>k.includes(".")?c[k.split(".")[0]][k.split(".")[1]]:c[k];
 const select=(k,label,values)=>'<label class="field"><span>'+esc(label)+'</span><select data-ds41-setting="'+k+'">'+values.map(([v,t])=>opt(v,t,settings(k))).join("")+'</select></label>';
 const field=(k,label,type="text",extra="")=>'<label class="field"><span>'+esc(label)+'</span><input data-ds41-setting="'+k+'" type="'+type+'" value="'+esc(String(settings(k)))+'" '+extra+'></label>';
 const check=(k,label)=>'<label class="select-header-row"><input data-ds41-setting="'+k+'" type="checkbox" '+(settings(k)?'checked':'')+'>'+esc(label)+'</label>';
 const chart=(k,title)=>'<h4>'+title+'</h4><div class="grid2">'+field(k+".title","Title")+field(k+".subtitle","Subtitle")+field(k+".xLabel","Horizontal axis label")+field(k+".yLabel","Vertical axis label")+field(k+".color","Colour","color")+field(k+".background","Background","color")+field(k+".width","Width (px)","number",'min="400" max="4096"')+field(k+".height","Height (px)","number",'min="300" max="4096"')+(k==="box"?select(k+".orientation","Orientation",[["vertical","Vertical"],["horizontal","Horizontal"]]):"")+'</div>';
 const grouping=p.grouping??(p.grouping=ds44Core.defaults());
 const groupUI='<h4>Group By (optional)</h4><label class="field"><span>Add grouping column</span><select id="ds44GroupAdd">'+opt("","Choose source or derived column…","")+cols.filter(x=>!grouping.columns.includes(x[7])).map(x=>opt(x[7],x[6],"")).join("")+'</select></label><button id="ds44Add" '+(busy||grouping.columns.length>=8?"disabled":"")+'>Add Group By column</button><label class="field"><span>Ordered grouping columns (select to move or remove)</span><select id="ds44GroupOrder" size="'+Math.max(2,Math.min(8,grouping.columns.length))+'">'+grouping.columns.map((v,i)=>opt(i,(i+1)+". "+(cols.find(x=>x[7]===v)?.[6]||v),0)).join("")+'</select></label><div class="select-actions"><button id="ds44Up">Move up</button><button id="ds44Down">Move down</button><button id="ds44Remove">Remove</button></div><div class="grid2"><label class="field"><span>Group key whitespace</span><select id="ds44Whitespace">'+Object.entries(ds36Labels).map(([v,t])=>opt(v,t,grouping.whitespace)).join("")+'</select></label><label class="field"><span>Maximum groups (1–256)</span><input id="ds44MaxGroups" type="number" min="1" max="256" value="'+grouping.maxGroups+'"></label><label class="field"><span>Maximum chart groups (1–32)</span><input id="ds44ChartLimit" type="number" min="1" max="32" value="'+grouping.chartLimit+'"></label></div>';
 const result=p.result?.target===suitcase?p.result:null;let results="";
 if(result?.grouped){results='<div class="section wo-section ds41-results"><div class="sectionhead"><h3>Grouped statistical report</h3></div><div class="sectionbody"><p>'+result.stats.groupCount+' groups · '+result.stats.eligible+' included rows · '+result.stats.excluded+' excluded rows</p><p class="small">'+esc(result.csv)+' · Receipt: '+esc(result.receipt)+'</p>'+cp026Table(["Group","Key values","Rows","Missing","Distinct","Finite","Mean","Median"],result.summaries.map(x=>[String(x.id),x.label,String(x.rows),String(x.missing),String(x.distinct),String(x.finite),String(x.mean??"—"),String(x.median??"—")]),"No eligible groups")+'<p class="small">Complete statistics for every group are in the governed CSV. Chart coverage is shown on each chart.</p><button id="ds41DownloadCsv">Export complete CSV</button><div id="ds41Histogram" style="overflow:auto"></div><div class="select-actions" '+(!result.histogram?"hidden":"")+'><button id="ds41HistSvg">Export grouped histogram SVG</button><button id="ds41HistPng">Export grouped histogram PNG</button></div><div id="ds41Boxplot" style="overflow:auto"></div><div class="select-actions" '+(!result.boxplot?"hidden":"")+'><button id="ds41BoxSvg">Export comparative box plot SVG</button><button id="ds41BoxPng">Export comparative box plot PNG</button></div></div></div>'}else if(result){
  const rr=result.report,sections=[...new Set(result.rows.map(x=>x[0]))];results='<div class="section wo-section ds41-results"><div class="sectionhead"><h3>Statistical report</h3></div><div class="sectionbody"><div class="stats">'+[["Included rows",rr.eligible],["Missing",rr.missing],["Distinct",rr.distinct],["Finite numeric",rr.finite]].map(([k,v])=>'<div class="stat"><span class="small muted">'+k+'</span><strong>'+v.toLocaleString()+'</strong></div>').join("")+'</div><p class="small">'+esc(result.csv)+' · Receipt: '+esc(result.receipt)+'</p>'+(rr.precisionSensitive?'<p class="small">Warning: '+rr.precisionSensitive+' numeric observations at or beyond 2^53; text distinctness is preserved; numeric interpretation may lose integer precision.</p>':"")+(rr.numeric&&rr.finite<rr.nonmissing?'<p class="small">Numeric analysis excludes '+(rr.nonmissing-rr.finite)+' invalid/nonfinite nonmissing observations.</p>':"")+
  sections.map(x=>'<details '+(x==="General"||x==="Numeric"?'open':'')+'><summary>'+esc(x)+'</summary>'+cp026Table(["Statistic","Value","Status"],result.rows.filter(a=>a[0]===x).map(a=>a.slice(1)),"No applicable values")+'</details>').join("")+
  '<button id="ds41DownloadCsv">Export complete CSV</button><div id="ds41Histogram" style="overflow:auto;background:white"></div><div class="select-actions" id="ds41HistActions" '+(!result.chart.length?'hidden':'')+'><button id="ds41HistSvg">Export histogram SVG</button><button id="ds41HistPng">Export histogram PNG</button></div><div id="ds41Boxplot" style="overflow:auto;background:white"></div><div class="select-actions" id="ds41BoxActions" '+(!rr.numeric||!rr.finite||!c.boxplot?'hidden':'')+'><button id="ds41BoxSvg">Export box plot SVG</button><button id="ds41BoxPng">Export box plot PNG</button></div><p class="small muted">Cosmetic changes affect ordinary downloads only. Governed artifacts retain Run settings.</p></div></div>'
 }
 return (ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionbody"><button id="ds41ExecutedView">View Workflow</button> <button id="ds41ExecutedExport">Export Workflow</button></div></div>':"")+
 '<div class="section wo-section"><div class="sectionhead"><h3>Describe Column</h3></div><div class="sectionbody"><label class="field"><span>Store</span><select id="ds41Map">'+opt("","Choose Store…",p.map)+maps.map(x=>opt(x.name,x.store,p.map)).join("")+'</select></label><label class="field"><span>Column</span><select id="ds41Column">'+opt("","Choose one source or derived column…",p.column)+cols.map(x=>opt(x[7],x[6],p.column)).join("")+'</select></label><label class="field"><span>Report alias</span><input id="ds41Alias" maxlength="120" value="'+esc(p.alias)+'"></label>'+
 groupUI+select("mode","Analysis",[["auto","Automatic detection"],["general","General profile only"],["numeric","General and numeric (valid finite subset)"]])+select("whitespace","Whitespace handling",Object.entries(ds36Labels))+check("emptyMissing","Treat effective empty fields as missing")+check("blankMissing","Treat nonempty whitespace-only fields as missing")+
 '<label class="field"><span>Missing markers (one per line, case-sensitive)</span><textarea id="ds41Markers" rows="3">'+esc(c.markers.join("\n"))+'</textarea></label>'+field("trim","Trimmed mean (% removed from each tail)","number",'min="0" max="49.99" step=".1"')+'<label class="field"><span>Additional percentiles (%)</span><input id="ds41Percentiles" value="'+esc(c.percentiles.join(", "))+'"></label>'+
 '<h4>Governed filters (optional)</h4><label class="field"><span>Compatible mask</span><select id="ds41Mask">'+opt("","Choose MASK…","")+masks.map(x=>opt(x[6],x[6],"")).join("")+'</select></label><div class="select-actions"><button id="ds41InsertMask">Insert mask</button>'+["AND","OR","NOT","(",")","XOR"].map(x=>'<button data-ds41-token="'+x+'">'+x+'</button>').join("")+'<button id="ds41ClearMasks">Clear masks</button></div><label class="field"><span>Filter expression</span><textarea id="ds41Expr" rows="3" placeholder="All rows">'+esc(p.expr)+'</textarea></label><pre id="ds41Expression" class="ds30-code-preview"></pre>'+
 '<h4>Output options</h4><p>Governed CSV report is always retained.</p>'+check("histogram","Histogram")+check("boxplot","Tukey box plot")+check("svg","Save governed SVG")+check("png","Save governed PNG")+
 (c.histogram?select("binMode","Histogram binning",[["auto","Automatic (Freedman–Diaconis)"],["count","Bin count"],["width","Bin width"]])+ (c.binMode==="count"?field("bins","Number of bins","number",'min="1" max="1000"'):c.binMode==="width"?field("binWidth","Bin width"):"")+field("min","Minimum (blank = automatic)")+field("max","Maximum (blank = automatic)")+select("metric","Frequency scale",[["count","Count"],["percentage","Percentage of in-range values"]])+chart("hist","Histogram appearance"):"")+(c.boxplot?chart("box","Box plot appearance"):"")+
 '<label class="field"><span>Comments (optional)</span><textarea id="ds41Notes" maxlength="10000">'+esc(r.node.notes||"")+'</textarea></label><p id="ds41Hint" class="small muted"></p><div class="select-actions"><button class="primary" id="ds41Run" '+(busy?'disabled':'')+'>Run Describe Column</button><button data-execution-console>View Execution Console</button></div><p role="status" id="ds41Status">'+esc(p.status||"Exact full-population counts and ranks; no source changes.")+'</p><progress id="ds41Progress" max="1" value="'+(p.progress||0)+'" '+(activeMat?.p===p?"":"hidden")+'></progress></div></div>'+results+'<div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds41Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>'
}
function ds41BindImpl(r){
 const p=ds41State(r),root=$("content"),busy=!!activeMat||!!activeUtf8||certBusy;
 function paint(){if(p.result?.target!==suitcase)return;try{const draw=p.result.grouped?ds44Core:ds41Core;if($("ds41Histogram"))$("ds41Histogram").innerHTML=draw.histogram(p.result,p.settings);if($("ds41Boxplot"))$("ds41Boxplot").innerHTML=draw.boxplot(p.result,p.settings)}catch(e){ds41Status(p,e.message)}}
 function ready(){let ok=false;try{const m=ds41Model(r);ds41Draft(r);ds30PaintPreview($("ds41Expression"),m.expression?ds33Core.format(m.expression):"All rows");ds30PaintPreview($("ds41Steps"),ds30.stepText(m));$("ds41Hint").textContent="Ready — complete governed statistical report and selected charts.";ok=true}catch(e){$("ds41Hint").textContent=e.message;ds30PaintPreview($("ds41Steps"),e.message,true)}$("ds41Run").disabled=!ok||busy||!r.node.enabled;ds31WorkspaceChanged();paint()}
 function changed(repaint=false){p.result=null;p.rows=[];p.status="Settings changed — Run to create a new report.";if(repaint)render();else{root.querySelector?.(".ds41-results")?.remove?.();ready()}}
 $("ds41Map").onchange=e=>{p.map=e.target.value;p.column="";p.expr="";p.grouping=ds44Core.defaults();changed(true)};$("ds41Column").onchange=e=>{p.column=e.target.value;changed(true)};$("ds41Alias").oninput=e=>{p.alias=e.target.value;ready()};$("ds41Notes").oninput=e=>{r.node.notes=e.target.value;ready()};
 const g=p.grouping??(p.grouping=ds44Core.defaults());$("ds44Add").onclick=()=>{const v=$("ds44GroupAdd").value;if(!busy&&v&&!g.columns.includes(v)&&g.columns.length<8){g.columns.push(v);changed(true)}};
 function move(d){const i=Number($("ds44GroupOrder").value),j=i+d;if(!busy&&i>=0&&i<g.columns.length&&j>=0&&j<g.columns.length){[g.columns[i],g.columns[j]]=[g.columns[j],g.columns[i]];changed(true);$("ds44GroupOrder").value=String(j)}}
 $("ds44Up").onclick=()=>move(-1);$("ds44Down").onclick=()=>move(1);$("ds44Remove").onclick=()=>{const i=Number($("ds44GroupOrder").value);if(!busy&&i>=0&&i<g.columns.length){g.columns.splice(i,1);changed(true)}};for(const [id,key] of [["ds44Whitespace","whitespace"],["ds44MaxGroups","maxGroups"],["ds44ChartLimit","chartLimit"]])$(id).onchange=e=>{g[key]=key==="whitespace"?e.target.value:Number(e.target.value);changed()};
 $("ds41Markers").oninput=e=>{p.settings.markers=e.target.value===""?[]:e.target.value.split(/\r?\n/);changed()};
 $("ds41Percentiles").oninput=e=>{p.settings.percentiles=e.target.value.trim()===""?[]:e.target.value.split(",").map(s=>s.trim()===""?NaN:Number(s.trim()));changed()};
 const expr=$("ds41Expr"),insert=t=>{if(!t)return;const a=expr.selectionStart??expr.value.length,b=expr.selectionEnd??a;p.expr=expr.value=expr.value.slice(0,a)+" "+t+" "+expr.value.slice(b);changed(true)};
 expr.oninput=e=>{p.expr=e.target.value;changed()};$("ds41InsertMask").onclick=()=>{if($("ds41Mask").value)insert(ds33Core.quote($("ds41Mask").value))};$("ds41ClearMasks").onclick=()=>{p.expr="";changed(true)};root.querySelectorAll("[data-ds41-token]").forEach(e=>e.onclick=()=>insert(e.dataset.ds41Token));
 root.querySelectorAll("[data-ds41-setting]").forEach(el=>{const k=el.dataset.ds41Setting;el.disabled=busy;const handle=()=>{const value=el.type==="checkbox"?el.checked:el.type==="number"?Number(el.value):el.value;if(k.includes(".")){const [g,n]=k.split(".");p.settings[g][n]=value;ready()}else{p.settings[k]=value;if(["mode","binMode","histogram","boxplot"].includes(k))changed(true);else if(["metric","svg","png"].includes(k))ready();else changed()}};el.onchange=handle;if(el.type==="text"||el.type==="color")el.oninput=handle});
 $("ds41Run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds41Run(r)}catch(e){appendLog("[Describe Column] "+e.message);cp026Error(e.message);ds41Status(p,e.message);render()}};
 if(ds31ManualAvailable(r)){$("ds41ExecutedView").onclick=()=>$("ds30-manual-view").onclick();$("ds41ExecutedExport").onclick=()=>$("ds30-manual-export").onclick()}
 if(busy)root.querySelectorAll("input,select,textarea").forEach(e=>e.disabled=true);
 if(p.result?.target===suitcase){const result=p.result,draw=result.grouped?ds44Core:ds41Core;
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  $("ds41DownloadCsv").onclick=async()=>{try{const f=await result.handle.getFile(),expected=result.outputs.find(x=>x.format==="csv");if(f.name!==expected.filename||f.size!==expected.bytes||f.lastModified!==result.modified)throw Error("Governed report changed since publication");download(f,result.csv)}catch(e){ds41Status(p,e.message)}};
  for(const [kind,svgId,pngId,make,settings]of [["histogram","ds41HistSvg","ds41HistPng",draw.histogram,()=>ds41Core.histSettings(p.settings)],["boxplot","ds41BoxSvg","ds41BoxPng",draw.boxplot,()=>p.settings.box]]){
   if($(svgId))$(svgId).onclick=()=>{try{const svg=make(result,p.settings);if(svg)download(new Blob([svg],{type:"image/svg+xml"}),kind+".svg")}catch(e){ds41Status(p,e.message)}};
   if($(pngId))$(pngId).onclick=async()=>{try{const svg=make(result,p.settings);if(svg)download(new Blob([await ds35Png(svg,settings())],{type:"image/png"}),kind+".png")}catch(e){ds41Status(p,e.message)}};
  }
 }
 cp031BindConsoleShortcut();ready()
}
const ds41PriorIdentity=cp026Identity;
cp026Identity=function(name){const m=/^(__DS__DSC__.+)__(HISTOGRAM|BOXPLOT)\.(svg|png)$/.exec(name);return m?ds41PriorIdentity(m[1]+"."+m[3]):ds41PriorIdentity(name)};
cp026Registered.add("DSC");cp026Classes.push(["DSC","DSC — Describe Column"]);
ds41Editor=ds41EditorImpl;ds41Bind=ds41BindImpl;
