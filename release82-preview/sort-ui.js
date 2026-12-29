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
 p.mat={text:phase};ds69NativeProgress(p,phase,i,total,unit);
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
