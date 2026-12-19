/* Build 37 governed replacement; reuses Build 36 identity, certification and publication machinery. */
const ds37Core=ds37ReplaceCore(),ds37Op="REPLACE VALUES",ds37PriorParse=cp029ParseWko,ds37PriorReceipt=cp030Receipt;
function ds37State(r){return r.node.ds37??(r.node.ds37={map:"",col:"",dictionary:"",output:"",sensitive:true,whitespace:"preserve",fingerprint:null,mat:null})}
function ds37Fingerprint(s){if(s!==null&&!(typeof s==="string"&&/^[0-9a-f]{64}$/.test(s)))throw Error("Invalid dictionary SHA-256 pin");return s}
function ds37Model(r,validate=true){
 const p=ds37State(r),map=cp031CurrentGUI().find(m=>m.name===p.map||m.store===p.map);
 if(!map||!p.col||!p.output.trim()||!p.dictionary)throw Error("Choose Store, source column, dictionary CSV and output alias");
 const row=map.rows.find(x=>cp032IsCol(x)&&(x[7]===p.col||x[6]===p.col));if(!row)throw Error("Source column not found");
 if(validate)ds31ValidateAlias(map,p.output);else cp025Alias(p.output);
 ds30.filename(p.dictionary);if(!suitcase?.files.some(f=>f.name===p.dictionary&&eligibleSource(f.name)))throw Error("Dictionary must be an ordinary CSV inside the certified Suitcase");
 const settings=ds37Core.config(p),notes=r.node.notes||"";if(notes.length>10000)throw Error("Comments exceed 10,000 characters");
 return {replace:true,name:r.node.name,store:map.store,column:row[6],dictionary:p.dictionary,output:p.output,settings,fingerprint:ds37Fingerprint(p.fingerprint),notes};
}
function ds37Draft(r,m){
 const p=ds37State(r),map=cp031CurrentGUI().find(x=>x.name===p.map||x.store===p.map),row=map.rows.find(x=>cp032IsCol(x)&&(x[7]===p.col||x[6]===p.col));
 const c={policy:ds37Core.policy,wasm:ds37Core.wasmHash,column:row[7],dictionary:m.dictionary,fingerprint:m.fingerprint,output:m.output,settings:m.settings,notes:m.notes};
 return ["SUITCASE: .","WORK ORDER AS "+cp031Literal(m.name),"MAP "+cp031Literal(map.name),"CONFIGURATION "+JSON.stringify(c),ds37Op].join("\n");
}
cp029ParseWko=function(name,raw){
 const text=cp029Text(raw);if(!text.endsWith("\n"+ds37Op+"\n"))return ds37PriorParse(name,raw);
 const id=cp026Identity(name),l=text.split("\n");if(!id||id.cls!=="WKO"||id.ext!=="txt"||raw.length>CP029_LIMIT||l.length!==6||l[0]!=="SUITCASE: .")throw Error("Invalid REPLACE VALUES Work Order");
 const lit=(v,p)=>{const m=new RegExp("^"+p+' "([^"\\x00-\\x1f]+)"'+String.fromCharCode(36)).exec(v);if(!m||!m[1].trim())throw Error("Invalid "+p);return m[1]};
 const alias=lit(l[1],"WORK ORDER AS"),map=lit(l[2],"MAP"),c=JSON.parse(l[3].slice(14));
 if(!c||Object.keys(c).length!==8||l[3]!=="CONFIGURATION "+JSON.stringify(c)||cp026Identity(map)?.cls!=="MAP"||cp026Identity(c.column)?.cls!=="COL"||c.policy!==ds37Core.policy||c.wasm!==ds37Core.wasmHash||typeof c.notes!=="string"||c.notes.length>10000)throw Error("Invalid replacement configuration");
 const settings=ds37Core.config(c.settings);if(JSON.stringify(settings)!==JSON.stringify(c.settings)||!ds37Fingerprint(c.fingerprint))throw Error("Missing canonical settings or dictionary fingerprint");
 return {operation:ds37Op,alias,map,col:c.column,dictionary:ds30.filename(c.dictionary),fingerprint:c.fingerprint,output:cp025Alias(c.output),settings,notes:c.notes,text};
};
async function ds37Preflight(target,p,guard=()=>{}){
 const dir=target.handle,base=await ds31Preflight(dir,{map:p.map||p.store,col:p.col||p.column,output:p.output,mode:"trim",arg:"",whitespace:"both"},guard);
 const inventory=target.files,entry=inventory.find(f=>f.name===p.dictionary&&eligibleSource(f.name)),source=inventory.find(f=>f.name===base.row[7]),smap=inventory.find(f=>f.name===base.map.name),cert=inventory.find(f=>f.name===target.certificate);
 if(!entry||!source||!smap||!cert||source.size!==base.file.size||source.modified!==base.file.lastModified)throw Error("Dictionary or governed input not in current certified Suitcase scan");
 if(entry.size>ds37Core.maxBytes)throw Error("Replacement dictionary exceeds 32 MiB limit");
 const handle=await dir.getFileHandle(entry.name),file=await handle.getFile();
 if(file.name!==entry.name||file.size!==entry.size||file.lastModified!==entry.modified)throw Error("Dictionary changed since Suitcase scan");
 ds37Core.config(p.settings);ds37Fingerprint(p.fingerprint??null);
 const dict={name:entry.name,handle,file};
 async function check(){
  guard();for(const e of [dict,{name:base.row[7],handle:base.handle,file:base.file}]){
   const h=await dir.getFileHandle(e.name),f=await h.getFile();if(!await h.isSameEntry(e.handle)||f.name!==e.name||f.size!==e.file.size||f.lastModified!==e.file.lastModified)throw Error("Source or dictionary changed during Run");
  }
  for(const e of [smap,cert]){const h=await dir.getFileHandle(e.name),f=await h.getFile();if(f.name!==e.name||f.size!==e.size||f.lastModified!==e.modified)throw Error("Certified metadata changed during Run");}
  guard();
 }
 await check();return {...base,dict,check};
}
async function ds37Transform({target,parsed,reviewed,dictionary,uuid,guard=()=>{},beginCommit=()=>{},progress=()=>{},facts,engine,perf,now=()=>new Date()}){
 const dir=target.handle,{initial,map,row,file}=reviewed,stats=facts.stats;
 if(parsed.map!==map.name||parsed.col!==row[7]||parsed.dictionary!==reviewed.dict.name||parsed.fingerprint!==dictionary.sha256)throw Error("Saved Work Order differs from validated bindings");
 facts.map=map.name;facts.rid=map.rid;facts.sourceCol=row[7];facts.store=map.store;
 const health=await cp027ValidateBase(dir,map,engine,guard,()=>{}),n=health.count;
 if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error("SRID exceeds safe row bound");
 await cp038VerifyRid(health.rf,n,guard);facts.expected=String(n);
 const names=cp025Names(now(),uuid,1),col=names.COLS[0],mp=names.MAP;
 if(cp026Identity(mp.final).ms<=map.ms)throw Error("Successor SMAP timestamp must follow predecessor");
 const mapBytes=ds31Successor(map,parsed.output,names),own=[],writers=new Set();
 const occupied=async name=>{for await(const [x] of dir.entries())if(x.toLowerCase()===name.toLowerCase())return true;return false;};
 const absent=async n=>{guard();if(await occupied(n))throw Error("Artifact filename collision: "+n);};
 const signature=ms=>JSON.stringify(ms.slice().sort((a,b)=>a.name.localeCompare(b.name)));
 async function stage(spec){
  await absent(spec.stage);await absent(spec.final);const h=await dir.getFileHandle(spec.stage,{create:true}),item={spec,h,name:spec.stage};own.push(item);
  if(typeof h.move!=="function")throw Error("Strict SCR rename unsupported");const w=await h.createWritable({keepExistingData:false});writers.add(w);return {item,w};
 }
 async function close(w){await w.close();writers.delete(w);}
 async function promote(item){await absent(item.spec.final);guard();await item.h.move(item.spec.final);item.name=item.spec.final;const actual=await dir.getFileHandle(item.name);if(!await item.h.isSameEntry(actual)||await occupied(item.spec.stage))throw Error("Rename readback failed");}
 let committing=false;
 try{
  await reviewed.check();const st=await stage(col);let bytes=0;const sha=new ds35Core.Sha256();
  const write=async text=>{guard();const b=typeof text==="string"?cp025Encoder.encode(text):text;sha.update(b);await st.w.write(b);bytes+=b.length;};
  await write("\uFEFF"+cp025Quote(parsed.output)+"\n");
  const head=cp025Encoder.encode("\uFEFF"+(row[5]===""?'""':cp025Quote(row[5]))+"\n"),actual=new Uint8Array(await file.slice(0,head.length).arrayBuffer());
  if(!cp025Equal(head,actual))throw Error("COL header mismatch");
  perf?.mark("Rust WASM replacement and COL write");stats.expected=Number(n);
  const result=await ds37Core.transform(dictionary.k,file,head.length,{guard,write,progress,stats,perf});
  if(result.rows!==Number(n))throw Error("COL row count differs from original SRID count");
  Object.assign(stats,result,{output:bytes});await close(st.w);
  const closed=await st.item.h.getFile();if(closed.size!==bytes)throw Error("Closed COL byte reconciliation refused");
  const digest=sha.digest();perf?.mark("Canonical COL and SHA-256 readback");
  await cp027Tier1Col(closed,parsed.output,guard);
  const readback={input:0,reads:0};
  await ds31Scan(closed,parsed.output,{code:7,parameter:0,whitespace:"preserve"},guard,()=>{throw Error("Readback emitted output")},()=>{},n,readback,perf);
  if(await ds35Core.shaFile(closed,guard)!==digest)throw Error("Replacement COL SHA-256 readback mismatch");
  facts.outputSha256=digest;stats.verifyBytes=readback.input;stats.verifyReads=readback.reads;
  const sm=await stage(mp);await sm.w.write(mapBytes);await close(sm.w);await cp025VerifyChunks(await sm.item.h.getFile(),[mapBytes],guard);
  await health.check();await reviewed.check();
  // Validate exact original dictionary bytes again before committing. Reuse the snapshot identity checks.
  const currentDictionary=await (await dir.getFileHandle(parsed.dictionary)).getFile();
  if(await ds35Core.shaFile(currentDictionary,guard)!==parsed.fingerprint)throw Error("Replacement dictionary fingerprint changed before publication");
  const final=await cp031Maps(dir,guard);if(signature(final.maps)!==signature(initial.maps))throw Error("Store SMAP changed");
  const scratch=final.names.filter(n=>/^__DS__(?:SCR|SCRT)__/i.test(n));
  if(scratch.length!==2||scratch.some(x=>x!==col.stage&&x!==mp.stage))throw Error("Unexpected scratch evidence");
  guard();beginCommit();committing=true;await promote(st.item);await health.check();await reviewed.check();
  const before=await cp031Maps(dir,guard);if(signature(before.maps)!==signature(initial.maps))throw Error("Store SMAP changed before publication");
  await promote(sm.item);facts.result="SUCCESS";facts.published=col.final;facts.successor=mp.final;
 }catch(e){
  for(const w of writers)try{await w.abort()}catch(_){}
  const residue=[];for(const item of own){try{
   if(committing){residue.push(item.name);continue}
   const h=await dir.getFileHandle(item.name);if(!await h.isSameEntry(item.h))throw Error("Stage identity changed");await dir.removeEntry(item.name);
  }catch(_){residue.push(item.name)}}
  facts.reason=e.message;facts.residue=residue;
  throw Error(e.message+(committing?"; publication uncertain":"")+(residue.length?"; inspect attributable files: "+residue.join(", "):""));
 }
}
cp030Receipt=function(f,name,utc){
 if(f.operation!==ds37Op)return ds37PriorReceipt(f,name,utc);
 const id=cp026Identity(name),w=cp026Identity(f.wko);if(!id||id.cls!=="RCP"||id.ext!=="txt"||!w||w.cls!=="WKO"||w.ext!=="txt"||id.ms!==Date.parse(utc)||w.ms>Date.parse(f.started)||Date.parse(f.started)>Date.parse(f.finished)||Date.parse(f.finished)>id.ms)throw Error("Receipt chronology/identity refused");
 const s=f.stats,q=cp030Q,pairs=[["RECEIPT_VERSION",1],["RECEIPT_FILENAME",q(name)],["RECEIPT_UTC",utc],["WORK_ORDER_FILENAME",q(f.wko)],["OPERATION",f.operation],["RUN_STARTED_UTC",f.started],["RUN_FINISHED_UTC",f.finished],["DURATION_MS",f.durationMs],["RESULT",f.result],["DIAGNOSTIC_ID","NONE"],["POLICY",ds37Core.policy],["REPLACE_WASM_SHA256",ds37Core.wasmHash],["STORE_ALIAS",q(f.store)],["BASE_MAP_FILENAME",q(f.map)],["RID_FILENAME",q(f.rid)],["RID_ACTION","REUSED"],["SOURCE_COL_FILENAME",q(f.sourceCol)],["SUITCASE_CERTIFICATE",q(f.certificate)],["OUTPUT_COL_ALIAS",q(f.output)],["PUBLISHED_COL_FILENAME",q(f.published)],["SUCCESSOR_MAP_FILENAME",q(f.successor)],["DICTIONARY_FILENAME",q(f.dictionary)],["DICTIONARY_SHA256",f.fingerprint],["DICTIONARY_ENTRIES",f.entries],["UNIQUE_MAPPINGS",f.unique],["WHITESPACE_POLICY",f.settings.whitespace],["CASE_SENSITIVE",f.settings.sensitive?"YES":"NO"],["COMMENTS",JSON.stringify(f.notes)],["EXPECTED_ROWS",f.expected],["ROWS_PROCESSED",s.rows],["MATCHED_ROWS",s.matched],["UNMATCHED_ROWS",s.unmatched],["CHANGED_ROWS",s.changed],["OUTPUT_BYTES_WRITTEN",s.output],["OUTPUT_SHA256",f.outputSha256],["OUTPUT_VERIFICATION","SHA256_PASS"],["IDENTITY_COLLISION_RETRIES",f.retries]];
 return cp025Encoder.encode(pairs.map(([k,v])=>k+": "+v).join("\n")+"\n");
};
function ds37Status(p,text){p.mat={text};if($("ds37Status"))$("ds37Status").textContent=text;}
async function ds37Run(r){
 const target=suitcase,p=ds37State(r),model=ds37Model(r);
 if(!target?.certificate||target.scanError||cp040Dirty(cp040Context)||activeMat||activeUtf8||certBusy||!r.node.enabled)throw Error("Certified available Suitcase required");
 if(await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission required");
 const job={p,cancel:false,committing:false},guard=()=>{if(job.cancel||target!==suitcase||!target.certificate||cp040Dirty(cp040Context))throw Error("Run cancelled or Suitcase changed")};
 ds31ManualStart(r);const perf=dsPerfStart("Replace Values",model.store+" / "+model.column);cp026ClearError();activeMat=job;cp026ElapsedBegin();ds37Status(p,"Validating dictionary and Store…");render();let facts;
 try{
  await perf.begin();const reviewed=await ds37Preflight(target,{...model,map:p.map,col:p.col},guard);
  perf.mark("Strict dictionary CSV and SHA-256 validation");const dictionary=await ds37Core.dictionary(reviewed.dict.file,model.settings,guard,perf);
  if(model.fingerprint&&model.fingerprint!==dictionary.sha256)throw Error("Replacement dictionary does not match workflow SHA-256 pin");
  model.fingerprint=dictionary.sha256;const draft=ds37Draft(r,model);
  const auth=await cp030SaveOrReuse({dir:target.handle,draft,uuid:newUuidV4,choose:(a,f)=>cp031Choose(a,f,p,"Replace Values"),guard});if(auth.cancelled)throw Error("Work Order save cancelled");
  const start=performance.now();
  facts={operation:ds37Op,wko:auth.name,output:model.output,notes:model.notes,certificate:target.certificate,dictionary:model.dictionary,fingerprint:dictionary.sha256,entries:dictionary.entries,unique:dictionary.unique,settings:model.settings,result:"REFUSED",started:new Date().toISOString(),retries:0,stats:{}};
  const wasm=Uint8Array.from(atob(CP025_WASM_BASE64),c=>c.charCodeAt(0)),hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",wasm)),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==CP025_WASM_SHA256)throw Error("Validation WASM fingerprint mismatch");const engine=(await WebAssembly.instantiate(wasm)).instance.exports;
  await ds37Transform({target,parsed:auth.parsed,reviewed,dictionary,uuid:newUuidV4,guard,facts,engine,perf,progress:i=>ds37Status(p,i.toLocaleString()+" rows processed"),beginCommit:()=>{job.committing=true;ds37Status(p,"Publishing verified COL and successor SMAP…")}});
  facts.finished=new Date().toISOString();facts.durationMs=Math.round(performance.now()-start);
  perf.mark("Receipt publication");try{const receipt=await cp030Publish(target.handle,facts,newUuidV4);facts.receipt=receipt.filename}catch(e){throw Error("COL and SMAP published; Receipt persistence FAILED: "+e.message)}
  p.map=facts.successor;p.fingerprint=dictionary.sha256;
  ds37Status(p,facts.stats.matched.toLocaleString()+" matched · "+facts.stats.unmatched.toLocaleString()+" unmatched · "+facts.stats.changed.toLocaleString()+" changed · Receipt committed.");
  appendLog("[Replace Values] "+p.mat.text);ds31ManualSuccess(r,model,facts,target);return facts;
 }finally{
  const s=facts?.stats||{};dsPerfEnd(perf,facts?.result==="SUCCESS"&&facts?.receipt?"success":"fail",{"Rows processed":s.rows||0,"Matched rows":s.matched||0,"Unmatched rows":s.unmatched||0,"Changed rows":s.changed||0,"Dictionary entries":facts?.entries||0,"Unique mappings":facts?.unique||0,"COL bytes read":s.input||0,"COL bytes written":s.output||0,"Readback bytes":s.verifyBytes||0});
  try{await scanSuitcase(target)}catch(e){failScan(target,e)}activeMat=null;updateSuitcaseChrome();try{render()}finally{cp026ElapsedEnd();$("runConsole").hidden=true;}
 }
}
function ds37EditorInner(r){
 const p=ds37State(r),maps=cp031CurrentGUI(),map=maps.find(x=>x.name===p.map||x.store===p.map),files=(suitcase?.files||[]).filter(f=>eligibleSource(f.name));
 const opt=(v,label,s)=>'<option value="'+esc(v)+'" '+(v===s?'selected':'')+'>'+esc(label)+'</option>';
 return (ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionhead"><h3>Executed workflow</h3></div><div class="sectionbody"><button id="ds37ExecutedView">View Workflow</button> <button id="ds37ExecutedExport">Export Workflow</button></div></div>':'')+'<div class="section wo-section"><div class="sectionhead"><h3>Replace Values</h3></div><div class="sectionbody"><label class="field"><span>Store</span><select id="ds37Map">'+opt("","Choose Store…",p.map)+maps.map(m=>opt(m.name,m.store,p.map)).join("")+'</select></label><label class="field"><span>Source or derived column</span><select id="ds37Col">'+opt("","Choose column…",p.col)+(map?.rows||[]).filter(cp032IsCol).map(x=>opt(x[7],x[6],p.col)).join("")+'</select></label><label class="field"><span>Replacement dictionary CSV</span><select id="ds37Dict">'+opt("","Choose CSV from Suitcase…",p.dictionary)+files.map(f=>opt(f.name,f.name,p.dictionary)).join("")+'</select></label><div id="ds37Drop" style="border:1px dashed currentColor;border-radius:8px;padding:12px;margin:8px 0"><button id="ds37Browse" type="button">Browse dictionary CSV</button><span class="muted small"> or drop a CSV already in this Suitcase</span></div><p class="muted small">Place the dictionary CSV in the Suitcase before certification. Headers: Original Value, Replacement Value. Empty fields are valid. Up to 32 MiB / 250,000 mappings.</p><label class="field"><span>Case-sensitive matching</span><input type="checkbox" id="ds37Case" '+(p.sensitive?'checked':'')+'></label>'+ds36Select("ds37Whitespace",p.whitespace)+'<label class="field"><span>Output column alias</span><input id="ds37Alias" value="'+esc(p.output)+'" placeholder="Derived column alias"></label><label class="field"><span>Comments (optional)</span><textarea id="ds37Notes" maxlength="10000" rows="3">'+esc(r.node.notes||"")+'</textarea></label><p class="small" id="ds37Hint"></p><p class="small" id="ds37Pin">'+(p.fingerprint?'Dictionary SHA-256: '+esc(p.fingerprint):'Dictionary fingerprint will be computed at execution.')+'</p><div class="actions"><button id="ds37Run" class="primary">Run Replace Values</button></div><p class="small" id="ds37Status" role="status">'+esc(p.mat?.text||"")+'</p></div></div><div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds37Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>';
}
function ds37BindInner(r){
 const p=ds37State(r),update=()=>{let ready=false;try{const m=ds37Model(r);ds30PaintPreview($("ds37Steps"),ds30.stepText(m));$("ds37Hint").textContent="Ready — creates a new governed column; unmatched values remain unchanged.";ready=true}catch(e){ds30PaintPreview($("ds37Steps"),e.message,true);$("ds37Hint").textContent=e.message}
 $("ds37Run").disabled=!ready||!r.node.enabled||!!activeMat||!!activeUtf8||certBusy;ds31WorkspaceChanged();};
 $("ds37Map").onchange=e=>{p.map=e.target.value;p.col="";p.output="";render()};
 $("ds37Col").onchange=e=>{p.col=e.target.value;const m=cp031CurrentGUI().find(x=>x.name===p.map),row=m?.rows.find(x=>x[7]===p.col);p.output=row?row[6]+"_Replaced":"";render()};
 $("ds37Dict").onchange=e=>{if(p.dictionary!==e.target.value)p.fingerprint=null;p.dictionary=e.target.value;render()};
 async function chooseHandle(h){
  const target=suitcase;if(activeMat||activeUtf8||certBusy||!target?.certificate||!h||h.kind!=="file"||!eligibleSource(h.name)||!target.files.some(f=>f.name===h.name))throw Error("Select a CSV already in the certified Suitcase; copy external files there and recertify.");
  const existing=await target.handle.getFileHandle(h.name);
  if(target!==suitcase||!await existing.isSameEntry(h))throw Error("Dictionary must be the same file inside this certified Suitcase");
  if(p.dictionary!==h.name)p.fingerprint=null;p.dictionary=h.name;render();
 }
 const browse=$("ds37Browse");browse.disabled=typeof showOpenFilePicker!=="function"||!!activeMat||!!activeUtf8||certBusy;
 browse.onclick=async()=>{try{const [h]=await showOpenFilePicker({multiple:false,types:[{description:"Replacement CSV",accept:{"text/csv":[".csv"]}}]});await chooseHandle(h)}catch(e){if(e.name!=="AbortError")ds37Status(p,e.message)}};
 const drop=$("ds37Drop");drop.ondragover=e=>e.preventDefault();drop.ondrop=async e=>{e.preventDefault();try{const items=[...e.dataTransfer.items].filter(i=>i.kind==="file");if(items.length!==1||!items[0].getAsFileSystemHandle)throw Error("Drop one CSV from the Suitcase, or select it from the dropdown");const h=await items[0].getAsFileSystemHandle();await chooseHandle(h)}catch(err){ds37Status(p,err.message)}};

 $("ds37Case").onchange=e=>{p.sensitive=e.target.checked;update()};
 $("ds37Whitespace").onchange=e=>{p.whitespace=e.target.value;update()};
 $("ds37Alias").oninput=e=>{p.output=e.target.value;update()};$("ds37Notes").oninput=e=>{r.node.notes=e.target.value;update()};
 if($("ds37ExecutedView"))$("ds37ExecutedView").onclick=()=>$("ds30-manual-view").onclick();
 if($("ds37ExecutedExport"))$("ds37ExecutedExport").onclick=()=>$("ds30-manual-export").onclick();
 $("ds37Run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds37Run(r)}catch(e){appendLog("[Replace Values] "+e.message);cp026Error(e.message);ds37Status(p,e.message);render()}};
 update();
}
ds37Editor=ds37EditorInner;ds37Bind=ds37BindInner;
