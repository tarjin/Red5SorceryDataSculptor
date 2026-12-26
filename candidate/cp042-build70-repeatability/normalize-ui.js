/* Candidate adapter. Inherits the existing certified Suitcase, WKO registry,
   canonical COL reader, versioned SMAP commit and Receipt publisher. */
const ds31Norm=ds31NormalizeCore();
const ds36Labels={preserve:"Preserve",leading:"Trim leading",trailing:"Trim trailing",both:"Trim both"};
function ds36Select(id,value,standalone=false){const options=standalone?["leading","trailing","both"]:ds31Norm.policies;return '<label class="field"><span>Whitespace handling</span><select id="'+id+'">'+(value===undefined&&!standalone?'<option value="" selected>Historical behavior (imported)</option>':'')+options.map(v=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+ds36Labels[v]+'</option>').join("")+'</select></label>';}
const ds36TrimOp="TRIM WHITESPACE";
const ds36Op=p=>p.mode==="trim"?ds36TrimOp:"NORMALIZE DATETIME";
const DS31_DERIVED_FIRST=16385,DS31_DERIVED_LAST=32768;
const ds31PriorWko=cp029ParseWko,ds31PriorReceipt=cp030Receipt;
const ds31Key=s=>s.normalize("NFC").toLocaleLowerCase("en-US");
// An exact existing derived COL alias is a version target, never a file overwrite.
function ds70DerivedOwner(map,alias){
 cp025Alias(alias);const key=ds31Key(alias);
 if(!alias.trim()||key==="rid"||[map.ridAlias,map.rid].some(v=>ds31Key(v)===key)||map.rows.some(r=>ds31Key(r[7])===key))throw Error("Output alias is reserved or names a physical artifact");
 const found=map.rows.filter(r=>ds31Key(r[6])===key);
 if(!found.length)return null;
 if(found.length!==1||found[0][6]!==alias||!cp032IsCol(found[0])||Number(found[0][4])<DS31_DERIVED_FIRST)throw Error("Output alias conflicts with a source column, MASK or ambiguous alias: "+alias);
 return found[0];
}
function ds31ValidateAlias(map,alias){ds70DerivedOwner(map,alias);}
function ds70DerivedSuccessor(map,outputs,names){
 const rows=map.rows.filter(cp032IsCol).map(r=>r.slice()),masks=map.rows.filter(cp032IsMask);
 let ordinal=Math.max(DS31_DERIVED_FIRST-1,...rows.map(r=>Number(r[4])));
 if(new Set(outputs.map(ds31Key)).size!==outputs.length)throw Error("Duplicate output alias");
 for(let i=0;i<outputs.length;i++){
  const alias=outputs[i],owner=ds70DerivedOwner(map,alias);
  if(owner){const r=rows.find(r=>r[7]===owner[7]);r[7]=names.COLS[i].final;}
  else {if(++ordinal>DS31_DERIVED_LAST)throw Error("Derived column ordinal space exhausted");rows.push([map.store,map.rid,map.ridAlias,map.source,String(ordinal),alias,alias,names.COLS[i].final]);}
 }
 const bytes=cp032MapBytes(rows.sort((a,b)=>Number(a[4])-Number(b[4])).concat(masks));if(bytes.length>CP029_LIMIT)throw Error("Successor SMAP exceeds review bound");
 cp026ParseMap(names.MAP.final,bytes);return bytes;
}
function ds31Config(p){return ds31Norm.config(p.mode||"automatic",p.arg||"",p.whitespace);}
cp029ParseWko=function(name,raw){
 const text=cp029Text(raw);if(!text.endsWith("\nNORMALIZE DATETIME\n")&&!text.endsWith("\nTRIM WHITESPACE\n"))return ds31PriorWko(name,raw);
 const id=cp026Identity(name),l=text.split("\n");
 if(!id||id.cls!=="WKO"||id.ext!=="txt"||raw.length>CP029_LIMIT||l.length!==9||l[0]!=="SUITCASE: .")throw Error("Invalid NORMALIZE DATETIME Work Order");
 const lit=(v,p)=>{const m=new RegExp("^"+p+" \"([^\"\\x00-\\x1f]+)\"$").exec(v);if(!m||!m[1].trim())throw Error("Invalid "+p);return m[1]};
 const alias=lit(l[1],"WORK ORDER AS"),map=lit(l[2],"MAP"),col=lit(l[3],"COL"),output=cp025Alias(lit(l[4],"COLUMN AS"));
 const conf=JSON.parse(l[5].replace(/^INTERPRETATION /,"")),notes=JSON.parse(l[6].replace(/^CONFIGURATION NOTES /,""));
 if(typeof notes!=="string"||notes.length>10000||l[6]!=="CONFIGURATION NOTES "+JSON.stringify(notes)||l[5]!=="INTERPRETATION "+JSON.stringify(conf)||!conf||typeof conf.mode!=="string"||typeof conf.arg!=="string")throw Error("Invalid conversion settings or notes");
 // Historical candidate Work Orders remain inspectable, but only the current
 // policy and fingerprint can authorize an actual normalization run.
 const historic=conf.version==="DS-DATETIME-1-RUST-WASM"&&Object.keys(conf).length===3;
 const current=conf.version===ds31Norm.version&&Object.keys(conf).length===(conf.whitespace===undefined?5:6)&&conf.outputFormat===(conf.mode==="trim"?"TEXT":ds31Norm.outputFormat)&&conf.wasmSha256===ds31Norm.hashFor(conf.whitespace)&&text.endsWith("\n"+(conf.mode==="trim"?"TRIM WHITESPACE":"NORMALIZE DATETIME")+"\n");
 if(!historic&&!current)throw Error("Unrecognized normalization policy, format or kernel fingerprint");
 ds31Config(conf);return {operation:conf.mode==="trim"?"TRIM WHITESPACE":"NORMALIZE DATETIME",alias,map,col,output,notes,mode:conf.mode,arg:conf.arg,whitespace:conf.whitespace,version:conf.version,outputFormat:historic?"YYYYMMDDHHmmssSSS":conf.outputFormat,wasmSha256:conf.wasmSha256||null,text};
};
function ds31Successor(base,alias,names){return ds70DerivedSuccessor(base,[alias],names);}
const ds31Counts=()=>({valid:0,UNK:0,AMB:0,BLK:0,TXT:0});
function ds31Value(raw){cp031Field(raw);return raw[0]==='"'?raw.slice(1,-1).replace(/""/g,'"'):raw;}
async function ds31Preflight(dir,p,guard=()=>{}){
 const initial=await cp031Maps(dir,guard);
 if(initial.names.some(n=>/^__DS__(?:SCR|SCRT)__/i.test(n)))throw Error("Unresolved SCR evidence");
 const refs=new Set(initial.maps.flatMap(m=>[m.rid,...m.rows.map(r=>r[7])]));
 if(initial.names.some(n=>/^__DS__(?:RID|SRID|COL|COLM|MSK|MASK)__/i.test(n)&&!refs.has(n)))throw Error("Unassociated governed row artifact");
 const {map,current,selected}=cp031Select(initial.maps,p.map,[p.col]);
 if(!current||current.name!==map.name)throw Error("Select the current Store SMAP");
 ds31ValidateAlias(map,p.output);ds31Config(p);
 const row=selected[0],handle=await dir.getFileHandle(row[7]),file=await handle.getFile();
 await cp027Tier1Col(file,row[5],guard);
 return {initial,map,row,handle,file};
}
async function ds31Scan(file,header,conf,guard,write,progress,n,stats,perf){
 const k=await ds31Norm.create(conf.whitespace);perf?.wasmSample(k);
 if(k.init(conf.code,conf.parameter)!==1||ds31Norm.policyCode(conf.whitespace)&&k.set_whitespace(ds31Norm.policyCode(conf.whitespace))!==1)throw Error("Rust WASM mode refused");
 const cap=k.capacity(),head=cp025Encoder.encode("\uFEFF"+(header===""?'""':cp025Quote(header))+"\n");
 const actual=new Uint8Array(await file.slice(0,head.length).arrayBuffer());
 if(actual.length!==head.length||actual.some((v,i)=>v!==head[i]))throw Error("COL header mismatch");
 let offset=head.length,last=performance.now(),eof=false;
 for(;;){
  guard();const status=k.step();
  if(status===0)break;
  if(status<0)throw Error("Rust WASM COL validation refused (code "+k.error_code()+")");
  if(status===1){
   if(eof)throw Error("Rust WASM requested input after EOF");
   const end=Math.min(file.size,offset+cap),bytes=new Uint8Array(await file.slice(offset,end).arrayBuffer());guard();
   if(bytes.length!==end-offset)throw Error("COL chunk read mismatch");
   new Uint8Array(k.memory.buffer,k.input_ptr(),bytes.length).set(bytes);
   offset=end;eof=offset===file.size;
   if(k.supply(bytes.length,eof?1:0)!==1)throw Error("Rust WASM input refused");
   stats.input=(stats.input||0)+bytes.length;stats.reads=(stats.reads||0)+1;
  }else if(status===100){
   const size=k.output_len();if(!size||size>cap+(conf.code===6?1048578:ds31Norm.outputWidth+1))throw Error("Rust WASM output bound refused");
   await write(new Uint8Array(k.memory.buffer,k.output_ptr(),size).slice());
   k.drain();
  }else throw Error("Unknown Rust WASM status");
  perf?.wasmSample(k);if(k.rows()>n)throw Error("COL exceeds SRID cardinality");
  if(performance.now()-last>120){progress(Number(k.rows()),Number(n));await new Promise(r=>setTimeout(r,0));last=performance.now();}
 }
 const rows=Number(k.rows()),counts=ds31Counts();["valid",...ds31Norm.codes].forEach((key,i)=>counts[key]=Number(k.count(i)));
 if(k.rows()!==n||Object.values(counts).reduce((a,b)=>a+b,0)!==rows)throw Error("COL row count does not match SRID");
 return {counts,rows};
}
async function ds31Transform({dir,parsed,uuid,guard=()=>{},beginCommit=()=>{},progress=()=>{},facts,engine,perf,now=()=>new Date()}){
 if(parsed.version!==ds31Norm.version||parsed.outputFormat!==(parsed.mode==="trim"?"TEXT":ds31Norm.outputFormat)||parsed.wasmSha256!==ds31Norm.hashFor(parsed.whitespace))throw Error("Historical or mismatched normalization policy; create a new Work Order version");
 facts.whitespace=parsed.whitespace;facts.wasmSha256=parsed.wasmSha256;perf?.mark("Source and SRID validation");const {initial,map,row,handle,file}=await ds31Preflight(dir,parsed,guard),stats=facts.stats;
 facts.map=map.name;facts.rid=map.rid;facts.sourceCol=row[7];facts.store=map.store;
 const health=await cp027ValidateBase(dir,map,engine,guard,()=>{}),n=health.count;
 if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error("RID exceeds safe row bound");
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
 let committed=false,committing=false;
 try{
  for(const name of [col.stage,col.final,mp.stage,mp.final])await absent(name);
  const st=await stage(col);let bytes=0;const sha=new ds35Core.Sha256();
  const write=async text=>{guard();const b=typeof text==="string"?cp025Encoder.encode(text):text;if(sha)sha.update(b);await st.w.write(b);bytes+=b.length;};
  await write("\uFEFF"+cp025Quote(parsed.output)+"\n");
  perf?.mark("Rust WASM normalization and COL write");const result=await ds31Scan(file,row[5],ds31Config(parsed),guard,write,progress,n,stats,perf);
  facts.counts=result.counts;stats.rows=result.rows;stats.output=bytes;
  await close(st.w);
  const closed=await st.item.h.getFile();if(closed.size!==bytes)throw Error("Closed COL byte reconciliation refused");
  await cp027Tier1Col(closed,parsed.output,guard);
  perf?.mark("Rust WASM normalized COL readback");const readback={input:0,reads:0};const verified=await ds31Scan(closed,parsed.output,{code:parsed.mode==="trim"?7:5,parameter:0,whitespace:parsed.mode==="trim"?parsed.whitespace:undefined},guard,()=>{throw Error("Verification emitted output");},()=>{},n,readback,perf);stats.verifyBytes=readback.input;stats.verifyReads=readback.reads;
  if(sha){const digest=sha.digest();if(await ds35Core.shaFile(closed,guard)!==digest)throw Error("Normalized or trimmed COL SHA-256 readback mismatch");facts.outputSha256=digest;}
  if(JSON.stringify(verified.counts)!==JSON.stringify(result.counts))throw Error("Normalized COL content reconciliation refused");
  perf?.mark("Successor SMAP and publication");const sm=await stage(mp);await sm.w.write(mapBytes);await close(sm.w);await cp025VerifyChunks(await sm.item.h.getFile(),[mapBytes],guard);
  await health.check();const latest=await handle.getFile();if(latest.size!==file.size||latest.lastModified!==file.lastModified||latest.name!==file.name)throw Error("Source COL changed");
  const final=await cp031Maps(dir,guard);if(signature(final.maps)!==signature(initial.maps))throw Error("Store SMAP changed");
  const scratch=final.names.filter(n=>/^__DS__(?:SCR|SCRT)__/i.test(n));if(scratch.length!==2||scratch.some(x=>x!==col.stage&&x!==mp.stage))throw Error("Unexpected scratch evidence");
  guard();beginCommit();committing=true;await promote(st.item);await health.check();
  const before=await cp031Maps(dir,guard);if(signature(before.maps)!==signature(initial.maps))throw Error("Store SMAP changed before publication");
  await promote(sm.item);committed=true;
  facts.result="SUCCESS";facts.published=col.final;facts.successor=mp.final;
 }catch(e){
  for(const w of writers)try{await w.abort();}catch(_){}
  // Preserve attributable SCR/final residue if commit is uncertain, as in Build 30.
  facts.reason=e.message;facts.residue=own.map(x=>x.name);
  throw Error(e.message+(committing&&!committed?"; publication uncertain":"")+"; inspect attributable files: "+facts.residue.join(", "));
 }
}
cp030Receipt=function(f,name,utc){
 if(f.operation!=="NORMALIZE DATETIME"&&f.operation!==ds36TrimOp)return ds31PriorReceipt(f,name,utc);
 const id=cp026Identity(name),w=cp026Identity(f.wko);
 if(!id||id.cls!=="RCP"||id.ext!=="txt"||!w||w.cls!=="WKO"||w.ext!=="txt"||id.ms!==Date.parse(utc)||w.ms>Date.parse(f.started)||Date.parse(f.started)>Date.parse(f.finished)||Date.parse(f.finished)>id.ms)throw Error("Receipt chronology/identity refused");
 const q=cp030Q,c=f.counts||ds31Counts(),pairs=[["RECEIPT_VERSION",1],["RECEIPT_FILENAME",q(name)],["RECEIPT_UTC",utc],["WORK_ORDER_FILENAME",q(f.wko)],["OPERATION",f.operation],["RUN_STARTED_UTC",f.started],["RUN_FINISHED_UTC",f.finished],["RESULT",f.result],["DIAGNOSTIC_ID",f.result==="SUCCESS"?"NONE":f.operation===ds36TrimOp?"DS36-TRIM-REFUSED":"DS31-NORMALIZE-REFUSED"],["NORMALIZATION_POLICY",ds31Norm.version],["NORMALIZATION_OUTPUT_FORMAT",q(f.operation===ds36TrimOp?"TEXT":ds31Norm.outputFormat)],["NORMALIZATION_OUTPUT_WIDTH",f.operation===ds36TrimOp?"VARIABLE":ds31Norm.outputWidth],["NORMALIZATION_WASM_SHA256",f.wasmSha256||ds31Norm.wasmHash],...(f.whitespace===undefined?[]:[["WHITESPACE_POLICY",f.whitespace]]),["INPUT_MODE",q(f.mode)],["INPUT_MODE_ARGUMENT",q(f.arg||"")],["STORE_ALIAS",q(f.store||"")],["BASE_MAP_FILENAME",q(f.map||"")],["RID_FILENAME",q(f.rid||"")],["RID_ACTION",f.rid?"REUSED":"NOT_RUN"],["SOURCE_COL_FILENAME",q(f.sourceCol||"")],["OUTPUT_COL_ALIAS",q(f.output)],["PUBLISHED_COL_FILENAME",q(f.published||"")],["SUCCESSOR_MAP_FILENAME",q(f.successor||"")],["EXPECTED_ROWS",f.expected||"NOT_AVAILABLE"],[f.operation===ds36TrimOp?"ROWS_WRITTEN":"NORMALIZED_COUNT",c.valid],...ds31Norm.codes.map(k=>[k+"_COUNT",c[k]]),["ROWS_PROCESSED",f.stats.rows||0],["OUTPUT_BYTES_WRITTEN",f.stats.output||0],...(f.outputSha256?[["OUTPUT_SHA256",f.outputSha256],["OUTPUT_VERIFICATION","SHA256_PASS"]]:[]),...(f.operation===ds36TrimOp?[]:[["MISSING_COMPONENT_POLICY","BEGINNING_OF_PERIOD"],["FRACTION_POLICY","TRUNCATE_TO_MILLISECONDS"],["TIMEZONE_POLICY","NO_CONVERSION_EXPLICIT_ZONE_UNK"]]),["IDENTITY_COLLISION_RETRIES",f.retries]];
 if(f.reason)pairs.push(["FAILURE_REASON",q(f.reason)],["RESIDUE",q((f.residue||[]).join(", "))]);
 return cp025Encoder.encode(pairs.map(([k,v])=>k+": "+v).join("\n")+"\n");
};
function ds31State(r){return r.node.ds31??(r.node.ds31={map:"",col:"",output:"",mode:r.node.fxId==="trimwhitespace"?"trim":"automatic",arg:"",whitespace:r.node.fxId==="trimwhitespace"?"both":"preserve",mat:null});}
function ds31Model(r,validate=true){
 const p=ds31State(r),map=cp031CurrentGUI().find(m=>m.name===p.map||m.store===p.map);
 if(!map||!p.col||!p.output.trim())throw Error("Select Store, source column and output alias");
 const row=map.rows.find(x=>cp032IsCol(x)&&(x[7]===p.col||x[6]===p.col));if(!row)throw Error("Source column not found");
 if(validate)ds31ValidateAlias(map,p.output);else cp025Alias(p.output);ds31Config(p);const notes=r.node.notes||"";if(notes.length>10000)throw Error("Comments exceed 10,000 characters");
 return {kind:"normalize",name:r.node.name,store:map.store,column:row[6],output:p.output,mode:p.mode,arg:p.arg,whitespace:p.whitespace,notes};
}
function ds31Draft(r){
 const p=ds31State(r),m=ds31Model(r),map=cp031CurrentGUI().find(x=>x.name===p.map||x.store===p.map);
 const row=map.rows.find(x=>cp032IsCol(x)&&(x[6]===p.col||x[7]===p.col));
 return ["SUITCASE: .","WORK ORDER AS "+cp031Literal(r.node.name),"MAP "+cp031Literal(map.name),"COL "+cp031Literal(row[7]),"COLUMN AS "+cp031Literal(m.output),"INTERPRETATION "+JSON.stringify({mode:m.mode,arg:m.arg,version:ds31Norm.version,outputFormat:m.mode==="trim"?"TEXT":ds31Norm.outputFormat,wasmSha256:ds31Norm.hashFor(m.whitespace),whitespace:m.whitespace}),"CONFIGURATION NOTES "+JSON.stringify(m.notes),ds36Op(m)].join("\n");
}
function ds31EditorInner(r){
 const p=ds31State(r),maps=cp031CurrentGUI(),map=maps.find(x=>x.name===p.map||x.store===p.map),busy=!!activeMat||!!activeUtf8||certBusy;
 const opt=(val,label,chosen)=>'<option value="'+esc(val)+'" '+(val===chosen?'selected':'')+'>'+esc(label)+'</option>';
 const trim=p.mode==="trim";const modes=[["automatic","Automatic"],["dmy","Automatic — prefer day/month/year"],["mdy","Automatic — prefer month/day/year"],["format","Specified input format"],["excel","Excel serial dates (explicit)"]];
 const args=p.mode==="format"?ds31Norm.formats:p.mode==="excel"?["1900","1904"]:[];
 let valid=true;try{ds31Draft(r);}catch(_){valid=false;}
 return (typeof ds31ManualAvailable==="function"&&ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionhead"><h3>Executed workflow</h3></div><div class="sectionbody"><button id="ds31ExecutedView" type="button">View Workflow</button> <button id="ds31ExecutedExport" type="button">Export Workflow</button></div></div>':'')+'<div class="section wo-section"><div class="sectionhead"><h3>'+(trim?"Trim Whitespace":"Normalize Date/Time")+'</h3></div><div class="sectionbody"><label class="field"><span>Store</span><select id="ds31Map">'+opt("","Choose Store…",p.map)+maps.map(m=>opt(m.name,m.store,p.map)).join("")+'</select></label><label class="field"><span>Source column</span><select id="ds31Col">'+opt("","Choose column…",p.col)+(map?.rows||[]).filter(cp032IsCol).map(x=>opt(x[7],x[6],p.col)).join("")+'</select></label><label class="field"><span>Column Alias</span><input id="ds31Alias" value="'+esc(p.output)+'" placeholder="Derived column alias"></label>'+ds36Select("ds31Whitespace",p.whitespace,trim)+(trim?"":'<label class="field"><span>Input interpretation</span><select id="ds31Mode">'+modes.map(x=>opt(x[0],x[1],p.mode)).join("")+'</select></label>'+(args.length?'<label class="field"><span>Input format / date system</span><select id="ds31Arg">'+args.map(a=>opt(a,a,p.arg)).join("")+'</select></label>':'')+'<p class="muted small">Output: YYYY.MM.DD.HH.mm.ss.SSS (23 characters). Missing trailing components default to the beginning of the period. No timezone conversion.</p>')+'<label class="field"><span>Comments (optional)</span><textarea id="ds31Notes" maxlength="10000" rows="3">'+esc(r.node.notes||"")+'</textarea></label><p id="ds31Hint" class="muted small"></p><button id="ds31Sample" '+(trim?'hidden ':'')+' '+(busy||!valid?'disabled':'')+'>Preview sample</button><pre id="ds31Preview" style="white-space:pre-wrap"></pre><div class="actions"><button id="ds31Run" class="primary" '+(busy||!valid||!r.node.enabled?'disabled':'')+'>Run '+(trim?"Trim Whitespace":"Normalize Date/Time")+'</button></div><p class="small">'+esc(p.mat?.text||"")+'</p></div></div><div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds31Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>';
}
function ds31BindInner(r){
 const p=ds31State(r),update=()=>{let ready=false;try{ds31Draft(r);ds30PaintPreview($("ds31Steps"),ds30.stepText({...ds31Model(r),normalize:true}));$("ds31Hint").textContent="Ready — one new governed column.";ready=true;}catch(e){ds30PaintPreview($("ds31Steps"),e.message,true);$("ds31Hint").textContent=e.message;}$("ds31Run").disabled=!ready||!r.node.enabled||!!activeMat||!!activeUtf8||certBusy;$("ds31Sample").disabled=!ready||!!activeMat||!!activeUtf8||certBusy;ds31WorkspaceChanged();};
 $("ds31Map").onchange=e=>{p.map=e.target.value;p.col="";p.output="";render();};
 $("ds31Col").onchange=e=>{p.col=e.target.value;const m=cp031CurrentGUI().find(x=>x.name===p.map);const row=m?.rows.find(x=>x[7]===p.col);p.output=row?row[6]+(p.mode==="trim"?"_Trimmed":"_Normalized"):"";render();};
 $("ds31Alias").oninput=e=>{p.output=e.target.value;update();};
 if($("ds31Mode"))$("ds31Mode").onchange=e=>{p.mode=e.target.value;p.arg=p.mode==="format"?ds31Norm.formats[0]:p.mode==="excel"?"1900":"";render();};
 if($("ds31Arg"))$("ds31Arg").onchange=e=>{p.arg=e.target.value;update();};
 $("ds31Whitespace").onchange=e=>{p.whitespace=e.target.value||undefined;update();};
 $("ds31Notes").oninput=e=>{r.node.notes=e.target.value;update();};
 $("ds31Sample").onclick=async()=>{try{const target=suitcase,draft=ds31Draft(r),m=ds31Model(r),map=cp031CurrentGUI().find(x=>x.name===p.map),row=map.rows.find(x=>x[7]===p.col),file=await (await target.handle.getFileHandle(row[7])).getFile(),reader=cp031Reader(cp031Body(file),()=>{if(target!==suitcase)throw Error("Suitcase changed");},{input:0,reads:0});await reader.next();const kernel=await ds31Norm.create(m.whitespace),records=[];for(let i=0;i<10;i++){const raw=await reader.next();if(raw===null)break;const v=ds31Value(raw);records.push(JSON.stringify(v.slice(0,160))+" → "+ds31Norm.classify(v,m.mode,m.arg,kernel,m.whitespace));}if(draft===ds31Draft(r)&&$("ds31Preview"))$("ds31Preview").textContent=records.join("\n")||"No data rows.";}catch(e){if($("ds31Preview"))$("ds31Preview").textContent=e.message;}};
 if($("ds31ExecutedView"))$("ds31ExecutedView").onclick=()=>{$("ds30-manual-view").onclick();$("ds30-manual-result").scrollIntoView?.({block:"center",behavior:"smooth"});};
 if($("ds31ExecutedExport"))$("ds31ExecutedExport").onclick=()=>$("ds30-manual-export").onclick();
 $("ds31Run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds31Run(r);}catch(e){appendLog("[Normalize Date/Time] "+e.message);cp026Error(e.message);p.mat={text:e.message};render();}};update();
}
async function ds31Run(r){
 const target=suitcase,p=ds31State(r),draft=ds31Draft(r),model=ds31Model(r);
 if(!target?.certificate||target.scanError||cp040Dirty(cp040Context)||activeMat||activeUtf8||certBusy||!r.node.enabled)throw Error("A certified available Suitcase is required");
 if(await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Suitcase read/write permission required");
 const job={p,cancel:false,committing:false},guard=()=>{if(job.cancel||target!==suitcase||!target.certificate||cp040Dirty(cp040Context))throw Error("Run cancelled or Suitcase changed");};
 ds31ManualStart(r);const perf=dsPerfStart(model.mode==="trim"?"Trim Whitespace":"Normalize Date/Time",model.store+" / "+model.column);cp026ClearError();activeMat=job;cp026ElapsedBegin();p.mat={text:"Validating Store and saving Work Order…"};render();let facts;
 try{
  await perf.begin();perf.mark("Work Order preflight and save");await ds31Preflight(target.handle,{map:p.map,col:p.col,output:p.output,mode:p.mode,arg:p.arg,whitespace:p.whitespace},guard);
  const auth=await cp030SaveOrReuse({dir:target.handle,draft,uuid:newUuidV4,choose:(alias,filename)=>cp031Choose(alias,filename,p,"Normalize Date/Time"),guard});
  if(auth.cancelled)throw Error("Work Order save cancelled; no Run invoked");
  facts={operation:ds36Op(model),whitespace:model.whitespace,wasmSha256:ds31Norm.hashFor(model.whitespace),wko:auth.name,mode:model.mode,arg:model.arg,output:model.output,result:"REFUSED",started:new Date().toISOString(),retries:0,stats:{input:0,reads:0,output:0,rows:0}};
  try{
   const wasm=Uint8Array.from(atob(CP025_WASM_BASE64),c=>c.charCodeAt(0)),hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",wasm)),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==CP025_WASM_SHA256)throw Error("Validation WASM fingerprint mismatch");const engine=(await WebAssembly.instantiate(wasm)).instance.exports;
   await ds31Transform({dir:target.handle,parsed:auth.parsed,uuid:newUuidV4,guard,facts,engine,perf,progress:(i,n)=>{p.mat={text:i.toLocaleString()+" / "+n.toLocaleString()+" rows"};},beginCommit:()=>{job.committing=true;}});
  }catch(e){facts.reason=e.message;throw e;}
  finally{perf.mark("Receipt publication");facts.finished=new Date().toISOString();job.committing=true;const receipt=await cp030Publish(target.handle,facts,newUuidV4);facts.receipt=receipt.filename;}
  if(facts.result!=="SUCCESS")throw Error(facts.reason||"Conversion refused");
  p.map=facts.successor;p.mat={text:(model.mode==="trim"?"Trimmed ":"Normalized ")+facts.counts.valid.toLocaleString()+" / "+facts.stats.rows.toLocaleString()+" rows · "+(model.mode==="trim"?"Canonical COL verified":ds31Norm.codes.map(k=>k+" "+facts.counts[k]).join(" · "))+" · Receipt committed."};appendLog("["+ (model.mode==="trim"?"Trim Whitespace":"Normalize Date/Time")+"] "+p.mat.text);ds31ManualSuccess(r,model,facts,target);
  return facts;
 }finally{const st=facts?.stats||{},c=facts?.counts||ds31Counts();dsPerfEnd(perf,facts?.result==="SUCCESS"&&facts?.receipt?"success":"fail",{"Rows processed":dsPerfNum(st.rows||0),"Source COL body bytes":dsPerfNum(st.input||0),"Source COL chunk reads":dsPerfNum(st.reads||0),"Output COL bytes":dsPerfNum(st.output||0),"Readback body bytes":dsPerfNum(st.verifyBytes||0),"Readback chunk reads":dsPerfNum(st.verifyReads||0),"Normalized rows":dsPerfNum(c.valid),"UNK":dsPerfNum(c.UNK),"AMB":dsPerfNum(c.AMB),"BLK":dsPerfNum(c.BLK),"TXT":dsPerfNum(c.TXT)});try{await scanSuitcase(target);}catch(e){failScan(target,e);}activeMat=null;updateSuitcaseChrome();try{render();}finally{cp026ElapsedEnd();$("runConsole").hidden=true;}}
}

// Connect only the GUI editor hooks to the outer legacy Workspace closure.
ds31Editor=ds31EditorInner;ds31Bind=ds31BindInner;
