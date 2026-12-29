/* Build 32 governed mask adapter. The Rust kernel owns all row evaluation
   and mask-token verification. The host inherits the certified Suitcase. */
const ds32Core=ds32MaskCore(),ds32PreviousParse=cp029ParseWko,ds32PreviousReceipt=cp030Receipt;
const DS80_WASM_B64="";
const DS80_WASM_SHA="";
async function ds80SampleKernel(){
 const bytes=Uint8Array.from(atob(DS80_WASM_B64),c=>c.charCodeAt(0));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
 if(hash!==DS80_WASM_SHA)throw Error("Random sampling WASM fingerprint mismatch.");
 return (await WebAssembly.instantiate(bytes)).instance.exports;
}
async function ds80Population(dir,map,guard=()=>{}){
 guard();const handle=await dir.getFileHandle(map.rid),file=await handle.getFile(),count=await cp027Tier1Rid(file,guard);guard();return {handle,file,count};
}
async function ds80ScanSample(p,n,guard,write,progress,perf){
 const conf=ds80SampleConfig(p,n),k=await ds80SampleKernel();
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(conf.seed));
 const seed=new DataView(digest).getBigUint64(0,true);
 guard();const status=k.sample_init(Number(n),conf.sampleSize,seed);
 if(status!==1)throw Error(status===-2?"Insufficient WASM memory for the sampling vector.":"Random sampling configuration refused.");
 try{
  let last=performance.now();
  for(;;){guard();const len=k.sample_chunk();if(!len)break;if(len%2||len>131072)throw Error("Invalid random MASK chunk.");
   await write(new Uint8Array(k.memory.buffer,k.sample_ptr(),len).slice());perf?.wasmSample(k);
   if(performance.now()-last>120){progress(k.sample_rows(),Number(n));await new Promise(r=>setTimeout(r,0));last=performance.now();}
  }
  const rows=k.sample_rows(),matches=k.sample_matches();
  if(BigInt(rows)!==n||matches!==conf.sampleSize)throw Error("Random sample cardinality mismatch.");
  progress(rows,Number(n));return {rows,matches,counts:{}};
 }finally{k.sample_clear();}
}
const ds32CountNames=["VALID","INVALID","BLANK","UNK","AMB","BLK","TXT"];
function ds32State(r){return r.node.ds32??(r.node.ds32={map:"",column:"",other:"",output:"",mode:r.node.fxId==="combinemasks"?"COMBINE":"TEXT",op:r.node.fxId==="combinemasks"?"AND":"EQUALS",a:"",b:"",sensitive:false,codes:["UNK"],whitespace:r.node.fxId==="combinemasks"?undefined:"preserve",mat:null});}
function ds32AliasOwner(map,alias){cp025Alias(alias);if(!alias.trim()||ds31Key(alias)==="rid"||[map.rid,map.ridAlias].some(x=>ds31Key(x)===ds31Key(alias))||map.rows.some(x=>ds31Key(x[7])===ds31Key(alias)))throw Error("Invalid or reserved mask alias");const found=map.rows.filter(x=>ds31Key(x[6])===ds31Key(alias));if(found.length){if(found.length!==1||found[0][6]!==alias||!cp032IsMask(found[0]))throw Error("Alias conflicts with an existing artifact");return found[0][7];}return null;}
function ds32Source(map,val,mask){const rows=map.rows.filter(x=>(mask?cp032IsMask(x):cp032IsCol(x))&&(x[6]===val||x[7]===val));if(rows.length!==1||rows[0][1]!==map.rid)throw Error("Select a compatible "+(mask?"MASK":"source column"));return rows[0];}
function ds32Model(r,validate=true){
 const p=ds32State(r),map=cp031CurrentGUI().find(x=>x.name===p.map||x.store===p.map);
 if(p.mode==="SAMPLE"){
  if(!map||!p.output.trim())throw Error("Select Store and mask alias");
  if(validate)ds32AliasOwner(map,p.output);else cp025Alias(p.output);
  const notes=r.node.notes||"";if(notes.length>10000)throw Error("Comments exceed 10,000 characters");
  return {mask:true,name:r.node.name,store:map.store,column:"",other:"",output:p.output,mode:"SAMPLE",...ds80SampleConfig(p,p.population),notes};
 }
 if(!map||!p.column||!p.output.trim())throw Error("Select Store, input and mask alias");const combo=p.mode==="COMBINE",row=ds32Source(map,p.column,combo),other=combo&&p.op!=="NOT"?ds32Source(map,p.other,true):null;
 if(validate)ds32AliasOwner(map,p.output);else cp025Alias(p.output);
 const m={mask:true,name:r.node.name,store:map.store,column:row[6],other:other?.[6]||"",output:p.output,mode:p.mode,op:p.op,a:p.mode==="COMBINE"||["BLANK","EXCEPTION"].includes(p.mode)?"":p.a,b:p.op==="BETWEEN"?p.b:"",sensitive:p.mode==="TEXT"&&p.sensitive,codes:p.mode==="EXCEPTION"?p.codes.slice():[],whitespace:combo?undefined:p.whitespace,notes:r.node.notes||""};if(m.notes.length>10000)throw Error("Comments exceed 10,000 characters");const chain=ds75ResolveChain(p,v=>ds32Source(map,v,true)[6]);if(chain)m.chain=chain;ds75Chain(m);ds32Core.config(m);return m;
}
function ds32Draft(r){const m=ds32Model(r),p=ds32State(r),map=cp031CurrentGUI().find(x=>x.name===p.map||x.store===p.map),combo=m.mode==="COMBINE",sample=m.mode==="SAMPLE",row=sample?null:ds32Source(map,p.column,combo),other=combo&&m.op!=="NOT"?ds32Source(map,p.other,true):null,owner=ds32AliasOwner(map,m.output);
 return ["SUITCASE: .","WORK ORDER AS "+cp031Literal(m.name),"MAP "+cp031Literal(map.name),"INPUT "+cp031Literal(sample?map.rid:row[7]),"OTHER "+JSON.stringify(other?.[7]||""),"MASK AS "+cp031Literal(m.output),"PREDICATE "+JSON.stringify(sample?{mode:"SAMPLE",...ds80SampleConfig(m),wasmSha256:DS80_WASM_SHA}:{mode:m.mode,op:m.op,a:m.a,b:m.b,sensitive:m.sensitive,codes:m.codes,version:ds32Core.version,wasmSha256:ds32Core.hashFor(m.whitespace),whitespace:m.whitespace,...(m.chain?{chain:ds75ResolveChain(m,v=>ds32Source(map,v,true)[7])}:{})}),"SUPERSEDES "+JSON.stringify(owner),"CONFIGURATION NOTES "+JSON.stringify(m.notes),"CREATE FILTER MASK"].join("\n");
}
cp029ParseWko=function(name,raw){
 const s=cp029Text(raw);if(!s.endsWith("\nCREATE FILTER MASK\n"))return ds32PreviousParse(name,raw);
 const l=s.split("\n"),id=cp026Identity(name);if(!id||id.cls!=="WKO"||id.ext!=="txt"||raw.length>CP029_LIMIT||l.length!==11||l[0]!=="SUITCASE: .")throw Error("Invalid MASK Work Order");
 const literal=(i,p)=>{const m=new RegExp("^"+p+' "([^"\\x00-\\x1f]+)"'+String.fromCharCode(36)).exec(l[i]);if(!m||!m[1].trim())throw Error("Invalid "+p);return m[1];};
 const json=(i,p)=>{if(!l[i].startsWith(p+" "))throw Error("Expected "+p);const v=JSON.parse(l[i].slice(p.length+1));if(l[i]!==p+" "+JSON.stringify(v))throw Error("Noncanonical "+p);return v;};
 const alias=literal(1,"WORK ORDER AS"),map=literal(2,"MAP"),column=literal(3,"INPUT"),other=json(4,"OTHER"),output=cp025Alias(literal(5,"MASK AS")),conf=json(6,"PREDICATE"),supersedes=json(7,"SUPERSEDES"),notes=json(8,"CONFIGURATION NOTES");
 if(conf?.mode==="SAMPLE"){
  if(Object.keys(conf).sort().join(",")!=="mode,samplePolicy,sampleSize,seed,wasmSha256"||typeof conf.sampleSize!=="number"||conf.wasmSha256!==DS80_WASM_SHA||typeof notes!=="string"||notes.length>10000||other!==""||cp026Identity(map)?.cls!=="MAP"||cp026Identity(column)?.cls!=="RID"||supersedes!==null&&cp026Identity(supersedes)?.cls!=="MSK")throw Error("Random MASK governance settings refused");
  ds80SampleConfig(conf);return {operation:"CREATE FILTER MASK",alias,map,column,other,output,supersedes,notes,...conf,text:s};
 }
 if(!conf||Object.keys(conf).length!==(conf.whitespace===undefined?8:9)+(conf.chain===undefined?0:1)||conf.version!==ds32Core.version||conf.wasmSha256!==ds32Core.hashFor(conf.whitespace)||typeof notes!=="string"||notes.length>10000||typeof other!=="string"||supersedes!==null&&cp026Identity(supersedes)?.cls!=="MSK")throw Error("MASK governance settings refused");
 ds32Core.config(conf);const combo=conf.mode==="COMBINE";if(cp026Identity(map)?.cls!=="MAP"||cp026Identity(column)?.cls!==(combo?"MSK":"COL")||(combo&&conf.op!=="NOT"?cp026Identity(other)?.cls!=="MSK":other!==""))throw Error("Invalid MASK inputs");
 const parsed={operation:"CREATE FILTER MASK",alias,map,column,other,output,supersedes,notes,...conf,text:s};
 const chain=ds75Chain(parsed);if(chain&&chain.masks.some(n=>cp026Identity(n)?.cls!=="MSK"))throw Error("Invalid ordered MASK identities");
 return parsed;
};
async function ds32Preflight(dir,p,guard=()=>{},allowUpdate=false){
 const initial=await cp031Maps(dir,guard);if(initial.names.some(n=>/^__DS__(?:SCR|SCRT)__/i.test(n)))throw Error("Unresolved scratch evidence");
 const refs=new Set(initial.maps.flatMap(m=>[m.rid,...m.rows.map(r=>r[7])]));if(initial.names.some(n=>/^__DS__(?:RID|SRID|COL|COLM|MSK|MASK)__/i.test(n)&&!refs.has(n)))throw Error("Unassociated governed artifact");
 const currents=cp026CurrentMaps(initial.maps),matches=[...new Map(initial.maps.filter(m=>m.name===p.map).concat(currents.filter(m=>m.store===p.map)).map(m=>[m.name,m])).values()];if(matches.length!==1)throw Error("Missing or ambiguous Store");const map=matches[0];
 if(!currents.some(m=>m.name===map.name))throw Error("Select the current Store SMAP");if(initial.maps.some(m=>m.rid!==map.rid&&m.rows.some(r=>map.rows.some(x=>x[7]===r[7]))))throw Error("Artifact belongs to incompatible SRID lineage");
 const owner=ds32AliasOwner(map,p.output);if(owner&&!allowUpdate&&p.supersedes!==owner)throw Error("Mask alias already exists; use a new alias");if(p.supersedes!==undefined&&p.supersedes!==owner)throw Error("Mask alias changed since review");
 if(p.mode==="SAMPLE"){
  if(p.column&&p.column!==map.rid)throw Error("Random MASK SRID binding changed.");
  const population=await ds80Population(dir,map,guard);ds80SampleConfig(p,population.count);
  return {initial,map,entries:[],owner,population};
 }
 const combo=p.mode==="COMBINE",rows=[ds32Source(map,p.column,combo)];if(combo&&p.op!=="NOT")rows.push(ds32Source(map,p.other,true));const chain=ds75Chain(p);if(chain)rows.push(...chain.masks.slice(2).map(v=>ds32Source(map,v,true)));
 const entries=[];for(const row of rows){guard();const handle=await dir.getFileHandle(row[7]),file=await handle.getFile();if(!combo)await cp027Tier1Col(file,row[5],guard);entries.push({row,handle,file});}
 const k=await ds32Core.create(p.whitespace);ds32Core.prepare(k,p);guard();return {initial,map,entries,owner};
}
function ds32Counts(k){return Object.fromEntries(ds32CountNames.map((name,i)=>[name,Number(k.count(i))]));}
async function ds32Read(k,ptr,file,start,len,guard){guard();const b=new Uint8Array(await file.slice(start,start+len).arrayBuffer());guard();if(b.length!==len)throw Error("Short governed input read");new Uint8Array(k.memory.buffer,ptr,len).set(b);}
async function ds32Scan(k,entries,p,n,guard,write,stats,progress=()=>{},perf){
 const chain=ds75Chain(p);
 if(chain)return ds75ScanChain(k,entries,chain,n,guard,write,stats,progress,perf);
 const conf=ds32Core.prepare(k,p),cap=k.capacity(),first=entries[0].file;let last=performance.now();
 const sample=async()=>{if(k.rows()>n)throw Error("Input exceeds SRID cardinality");perf?.wasmSample(k);if(performance.now()-last>120){progress(Number(k.rows()),Number(n));await new Promise(r=>setTimeout(r,0));last=performance.now();}};
 const drain=async()=>{const len=k.output_len();if(!len||len>cap||len%2)throw Error("MASK output geometry refused");await write(new Uint8Array(k.memory.buffer,k.output_ptr(),len).slice());k.drain();};
 if(conf.mode===5){
  for(const {file} of entries)await cp032Tier1Mask(file,n,guard);
  for(let off=CP032_HEADER.length;off<first.size;){const len=Math.min(cap,first.size-off);for(let i=0;i<entries.length;i++){await ds32Read(k,i?k.other_ptr():k.input_ptr(),entries[i].file,off,len,guard);stats.input+=len;stats.reads++;}if(k.combine(conf.op,len)!==1)throw Error("Rust refused MASK input: "+k.error_code());await drain();off+=len;await sample();}
 }else{
  const header=cp025Encoder.encode("\uFEFF"+(entries[0].row[5]===""?'""':cp025Quote(entries[0].row[5]))+"\n");const head=new Uint8Array(await first.slice(0,header.length).arrayBuffer());if(!cp025Equal(header,head))throw Error("COL header mismatch");
  let off=header.length,eof=false;
  for(;;){guard();const status=k.step();if(status===0)break;if(status<0)throw Error("Rust MASK COL refused: "+k.error_code());if(status===100)await drain();else if(status===1){if(eof)throw Error("Unexpected input after EOF");const len=Math.min(cap,first.size-off);await ds32Read(k,k.input_ptr(),first,off,len,guard);off+=len;eof=off===first.size;if(k.supply(len,eof?1:0)!==1)throw Error("MASK input refused");stats.input+=len;stats.reads++;}else throw Error("Unknown MASK status");await sample();}
 }
 const counts=ds32Counts(k),rows=Number(k.rows()),matches=Number(k.matches());if(k.rows()!==n||matches>rows||Object.values(counts).reduce((a,b)=>a+b,0)!==rows)throw Error("MASK row/count reconciliation refused");return {rows,matches,counts};
}
async function ds75ScanChain(k,entries,chain,n,guard,write,stats,progress=()=>{},perf){
 if(entries.length!==chain.masks.length)throw Error("Ordered MASK binding count mismatch");
 for(const {file} of entries)await cp032Tier1Mask(file,n,guard);
 const cap=k.capacity(),size=entries[0].file.size;
 let rows=0,matches=0,last=performance.now();
 const counts=Object.fromEntries(ds32CountNames.map(x=>[x,0]));
 for(let off=CP032_HEADER.length;off<size;){
  const len=Math.min(cap,size-off);if(!len||len%2)throw Error("Invalid MASK window");
  let accumulator=null;
  for(let i=1;i<entries.length;i++){
   guard();k.reset();
   if(i===1){await ds32Read(k,k.input_ptr(),entries[0].file,off,len,guard);stats.input+=len;stats.reads++;}
   else new Uint8Array(k.memory.buffer,k.input_ptr(),len).set(accumulator);
   await ds32Read(k,k.other_ptr(),entries[i].file,off,len,guard);stats.input+=len;stats.reads++;
   const op=ds32Core.combinations.indexOf(chain.operators[i-1]);
   if(k.combine(op,len)!==1||k.output_len()!==len||k.rows()!==BigInt(len/2))throw Error("Rust refused ordered MASK input: "+k.error_code());
   if(i===entries.length-1){rows+=Number(k.rows());matches+=Number(k.matches());const c=ds32Counts(k);for(const key of ds32CountNames)counts[key]+=c[key];}
   accumulator=new Uint8Array(k.memory.buffer,k.output_ptr(),len).slice();k.drain();perf?.wasmSample(k);
  }
  await write(accumulator);off+=len;
  if(performance.now()-last>120){progress(rows,Number(n));await new Promise(r=>setTimeout(r,0));last=performance.now();}
 }
 if(BigInt(rows)!==n||matches>rows||Object.values(counts).reduce((a,b)=>a+b,0)!==rows||BigInt(stats.input)!==2n*n*BigInt(entries.length))throw Error("Ordered MASK row/count/byte reconciliation refused");
 progress(rows,Number(n));return {rows,matches,counts};
}
async function ds32Verify(file,n,guard,perf){
 await cp032Tier1Mask(file,n,guard);const k=await ds32Core.create();k.reset();const cap=k.capacity();for(let off=CP032_HEADER.length;off<file.size;){const len=Math.min(cap,file.size-off);await ds32Read(k,k.input_ptr(),file,off,len,guard);if(k.combine(5,len)!==1)throw Error("Rust MASK readback refused");k.drain();off+=len;perf?.wasmSample(k);}if(k.rows()!==n)throw Error("MASK readback cardinality mismatch");return Number(k.matches());
}
async function ds32Transform({dir,parsed,uuid,guard=()=>{},beginCommit=()=>{},progress=()=>{},facts,engine,perf,now=()=>new Date()}){
 const {initial,map,entries}=await ds32Preflight(dir,parsed,guard),stats=facts.stats;
 facts.map=map.name;facts.rid=map.rid;facts.store=map.store;facts.inputs=entries.map(x=>x.row[7]);facts.supersedes=parsed.supersedes;
 perf?.mark("SRID and Store validation");const health=await cp027ValidateBase(dir,map,engine,guard,()=>{}),n=health.count;if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error("SRID exceeds safe row bound");await cp038VerifyRid(health.rf,n,guard);facts.expected=String(n);if(parsed.mode==="SAMPLE")ds80SampleConfig(parsed,n);
 const names=cp025Names(now(),uuid,1);names.MSK={...names.COLS[0],final:names.COLS[0].final.replace("__DS__COLM__","__DS__MASK__")};const mask=names.MSK,mp=names.MAP;if(cp026Identity(mask.final)?.cls!=="MSK"||cp026Identity(mp.final).ms<=map.ms)throw Error("MASK identity refused");
 const mapBytes=cp032Successor(map,parsed.output,names,parsed.supersedes??null),own=[],writers=new Set();const occupied=async name=>{for await(const [x] of dir.entries())if(x.toLowerCase()===name.toLowerCase())return true;return false;};const absent=async name=>{guard();if(await occupied(name))throw Error("Artifact filename collision: "+name);};
 const signature=ms=>JSON.stringify(ms.slice().sort((a,b)=>a.name.localeCompare(b.name)));
 async function stage(spec){await absent(spec.stage);await absent(spec.final);const h=await dir.getFileHandle(spec.stage,{create:true}),item={spec,h,name:spec.stage};own.push(item);if(typeof h.move!=="function")throw Error("Strict SCR rename unsupported");const w=await h.createWritable({keepExistingData:false});writers.add(w);return {item,w};}
 async function close(w){await w.close();writers.delete(w);}
 async function promote(item){await absent(item.spec.final);guard();await item.h.move(item.spec.final);item.name=item.spec.final;const actual=await dir.getFileHandle(item.name);if(!await item.h.isSameEntry(actual)||await occupied(item.spec.stage))throw Error("MASK rename readback failed");}
 let committing=false,committed=false;
 try{
  const st=await stage(mask);let bytes=0;const write=async b=>{guard();await st.w.write(b);bytes+=b.length;};await write(CP032_HEADER);
  perf?.mark(parsed.mode==="SAMPLE"?"Rust/WASM random selection and MASK write":"Rust/WASM predicate and MASK write");const result=parsed.mode==="SAMPLE"?await ds80ScanSample(parsed,n,guard,write,progress,perf):await ds32Scan(await ds32Core.create(parsed.whitespace),entries,parsed,n,guard,write,stats,progress,perf);facts.counts=result.counts;stats.rows=result.rows;stats.matches=result.matches;stats.output=bytes;await close(st.w);
  const closed=await st.item.h.getFile();if(closed.size!==bytes||BigInt(bytes)!==BigInt(CP032_HEADER.length)+2n*n)throw Error("MASK byte-count mismatch");perf?.mark("Rust/WASM MASK readback");if(await ds32Verify(closed,n,guard,perf)!==stats.matches)throw Error("MASK readback count mismatch");
  perf?.mark("SMAP publication");const sm=await stage(mp);await sm.w.write(mapBytes);await close(sm.w);await cp025VerifyChunks(await sm.item.h.getFile(),[mapBytes],guard);
  await health.check();for(const {handle,file} of entries){const latest=await handle.getFile();if(latest.size!==file.size||latest.lastModified!==file.lastModified||latest.name!==file.name)throw Error("MASK input changed");}
  const final=await cp031Maps(dir,guard);if(signature(final.maps)!==signature(initial.maps))throw Error("Store changed");const scratch=final.names.filter(n=>/^__DS__(?:SCR|SCRT)__/i.test(n));if(scratch.length!==2||scratch.some(x=>x!==mask.stage&&x!==mp.stage))throw Error("Unexpected scratch evidence");
  guard();beginCommit();committing=true;await promote(st.item);await health.check();const before=await cp031Maps(dir,guard);if(signature(before.maps)!==signature(initial.maps))throw Error("Store changed before SMAP commit");await promote(sm.item);committed=true;facts.result="SUCCESS";facts.published=mask.final;facts.successor=mp.final;
 }catch(e){for(const w of writers)try{await w.abort();}catch(_){}if(!committing)for(const item of own.reverse())try{const h=await dir.getFileHandle(item.name);if(await item.h.isSameEntry(h))await dir.removeEntry(item.name);}catch(_){}facts.reason=e.message;facts.residue=committing&&!committed?own.map(x=>x.name):[];throw Error(e.message+(facts.residue.length?"; publication uncertain: "+facts.residue.join(", "):""));}
}
cp030Receipt=function(f,name,utc){
 if(f.operation!=="CREATE FILTER MASK")return ds32PreviousReceipt(f,name,utc);
 const id=cp026Identity(name),w=cp026Identity(f.wko);if(!id||id.cls!=="RCP"||id.ext!=="txt"||!w||w.cls!=="WKO"||w.ext!=="txt"||id.ms!==Date.parse(utc)||w.ms>Date.parse(f.started)||Date.parse(f.started)>Date.parse(f.finished)||Date.parse(f.finished)>id.ms)throw Error("Receipt identity refused");
 const q=cp030Q,s=f.stats,c=f.counts||{},pairs=[["RECEIPT_VERSION",1],["RECEIPT_FILENAME",q(name)],["RECEIPT_UTC",utc],["WORK_ORDER_FILENAME",q(f.wko)],["OPERATION",f.operation],["RUN_STARTED_UTC",f.started],["RUN_FINISHED_UTC",f.finished],["RESULT",f.result],["DIAGNOSTIC_ID",f.result==="SUCCESS"?"NONE":"DS32-MASK-REFUSED"],["MASK_POLICY",f.predicate?.mode==="SAMPLE"?DS80_SAMPLE_POLICY:ds32Core.version],["MASK_WASM_SHA256",f.predicate?.mode==="SAMPLE"?DS80_WASM_SHA:ds32Core.hashFor(f.predicate?.whitespace)],...(f.predicate?.whitespace===undefined?[]:[["WHITESPACE_POLICY",f.predicate.whitespace]]),["CONDITION_JSON",JSON.stringify(f.predicate)],["STORE_ALIAS",q(f.store||"")],["BASE_MAP_FILENAME",q(f.map||"")],["RID_FILENAME",q(f.rid||"")],["RID_ACTION",f.rid?"REUSED":"NOT_RUN"],["INPUT_COUNT",(f.inputs||[]).length],...(f.inputs||[]).map((v,i)=>["INPUT_"+(i+1),q(v)]),["MASK_ALIAS",q(f.output)],["SUPERSEDES_MASK",q(f.supersedes||"")],["PUBLISHED_MSK_FILENAME",q(f.published||"")],["SUCCESSOR_MAP_FILENAME",q(f.successor||"")],["EXPECTED_ROWS",f.expected||"NOT_AVAILABLE"],["ROWS_PROCESSED",s.rows||0],["MATCHED_ROWS",s.matches||0],["NONMATCHED_ROWS",(s.rows||0)-(s.matches||0)],...(f.predicate?.mode==="SAMPLE"?[["SAMPLE_SIZE",f.predicate.sampleSize],["RANDOM_SEED",q(f.predicate.seed)],["SAMPLE_ALGORITHM",DS80_SAMPLE_POLICY]]:ds32CountNames.map(v=>[v+"_COUNT",c[v]||0])),["INPUT_BYTES_READ",s.input||0],["MASK_BYTES_WRITTEN",s.output||0],["ORIGINAL_SOURCE_BYTES_READ",0]];
 if(f.reason)pairs.push(["FAILURE_REASON",q(f.reason)],["RESIDUE",q((f.residue||[]).join(", "))]);return cp025Encoder.encode(pairs.map(([a,b])=>a+": "+b).join("\n")+"\n");
};
function ds32EditorInner(r){
 const p=ds32State(r);if(p.mode==="SAMPLE")return '<div class="section wo-section"><div class="sectionbody"><p>Imported Random sample (read only). Use Run Workflow or create a new Work Order in Create Filter Mask.</p><pre class="ds30-code-preview">'+esc(ds30.stepText(ds32Model(r)))+'</pre></div></div>';const combo=p.mode==="COMBINE",map=cp031CurrentGUI().find(x=>x.name===p.map||x.store===p.map),busy=!!activeMat||!!activeUtf8||certBusy;const opt=(v,label,selected)=>'<option value="'+esc(v)+'" '+(selected===v?'selected':'')+'>'+esc(label)+'</option>';
 const choices=(map?.rows||[]).filter(combo?cp032IsMask:cp032IsCol),input=(id,v,caption)=>'<label class="field"><span>'+caption+'</span><select id="'+id+'">'+opt("","Choose…",v)+choices.map(row=>opt(row[7],row[6],v)).join("")+'</select></label>';
 const label=s=>s.toLowerCase().replaceAll("_"," ").replace(/^./,x=>x.toUpperCase());
 if(p.chain)return '<div class="section wo-section"><div class="sectionhead"><h3>Combine Filter Masks</h3></div><div class="sectionbody"><p>Imported ordered mask composition (read only). Edit the portable workflow or author a new Work Order in Combine Filter Masks.</p><pre class="ds30-code-preview">'+esc(ds30.stepText(ds32Model(r)))+'</pre></div></div>';
 const value=(id,v,caption)=>'<label class="field"><span>'+caption+'</span><input id="'+id+'" value="'+esc(v)+'" '+(p.mode==="DATETIME"?'placeholder="YYYY.MM.DD.HH.mm.ss.SSS"':'')+'></label>';
 const dt=(id,v,caption)=>p.mode==="DATETIME"&&p.op!=="NOT_EQUALS"?'<label class="field"><span>'+caption+' — date (optional shortcut)</span><input type="date" id="'+id+'Date"></label>'+value(id,v,caption+" (canonical; optional time)"):value(id,v,caption);
 return (ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionbody"><button id="ds32ExecutedView">View Workflow</button> <button id="ds32ExecutedExport">Export Workflow</button></div></div>':'')+'<div class="section wo-section"><div class="sectionhead"><h3>'+(combo?"Combine Filter Masks":"Create Filter Mask")+'</h3></div><div class="sectionbody"><label class="field"><span>Store</span><select id="ds32Map">'+opt("","Choose Store…",p.map)+cp031CurrentGUI().map(x=>opt(x.name,x.store,p.map)).join("")+'</select></label>'+input("ds32Input",p.column,combo?"Mask A":"Source column")+(combo?"":'<label class="field"><span>Comparison mode</span><select id="ds32Mode">'+ds32Core.modes.map(m=>opt(m,label(m),p.mode)).join("")+'</select></label>')+'<label class="field"><span>Operator</span><select id="ds32Op">'+(combo?ds32Core.combinations:ds32Core.operators[p.mode]).map(o=>opt(o,label(o),p.op)).join("")+'</select></label>'+(combo?(p.op==="NOT"?"":input("ds32Other",p.other,"Mask B")):p.mode==="EXCEPTION"?'<label class="field"><span>Exception codes (select one or more)</span>'+ds32Core.codes.map(c=>'<label><input type="checkbox" id="ds32Code'+c+'" '+(p.codes.includes(c)?"checked":"")+'>'+c+'</label>').join("")+'</label>':p.mode==="BLANK"?"":dt("ds32A",p.a,p.op==="BETWEEN"?"From (inclusive)":"Comparison value")+(p.op==="BETWEEN"?dt("ds32B",p.b,"To (inclusive)"):"")+(p.mode==="TEXT"?'<label><input type="checkbox" id="ds32Case" '+(p.sensitive?"checked":"")+'>Case sensitive</label>':""))+'<label class="field"><span>Mask Alias</span><input id="ds32Alias" value="'+esc(p.output)+'"></label>'+(combo?"":ds36Select("ds32Whitespace",p.whitespace))+'<label class="field"><span>Comments (optional)</span><textarea id="ds32Notes" maxlength="10000" rows="3">'+esc(r.node.notes||"")+'</textarea></label><p id="ds32Hint" class="muted small"></p><div class="actions"><button id="ds32Run" class="primary" '+(busy?'disabled':'')+'>Run '+(combo?"Combine Masks":"Filter Mask")+'</button><button type="button" data-execution-console>View Execution Console</button></div><p class="small" id="ds32Status" role="status">'+esc(p.mat?.text||"One new governed MASK; all original rows remain.")+'</p></div></div><div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds32Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>';
}
function ds32BindInner(r){
 const p=ds32State(r);if(p.chain||p.mode==="SAMPLE")return;const update=()=>{let ready=false;try{ds32Draft(r);ds30PaintPreview($("ds32Steps"),ds30.stepText(ds32Model(r)));$("ds32Hint").textContent="Ready — one governed MASK. "+(p.mode==="COMBINE"&&p.op==="NOT"?"NOT complements every bit, including prior invalid nonmatches.":"");ready=true;}catch(e){ds30PaintPreview($("ds32Steps"),e.message,true);$("ds32Hint").textContent=e.message;}$("ds32Run").disabled=!ready||!r.node.enabled||!!activeMat||!!activeUtf8||certBusy;ds31WorkspaceChanged();};
 $("ds32Map").onchange=e=>{p.map=e.target.value;p.column="";p.other="";p.output="";render();};$("ds32Input").onchange=e=>{p.column=e.target.value;if(!p.output){const m=cp031CurrentGUI().find(x=>x.name===p.map),row=m?.rows.find(x=>x[7]===p.column);p.output=row?row[6]+"_Mask":"";}render();};
 if($("ds32Mode")&&p.mode!=="COMBINE")$("ds32Mode").onchange=e=>{p.mode=e.target.value;p.op=ds32Core.operators[p.mode][0];p.a=p.b="";render();};
 $("ds32Op").onchange=e=>{p.op=e.target.value;if(p.op!=="BETWEEN")p.b="";render();};if(p.mode==="COMBINE"&&p.op!=="NOT")$("ds32Other").onchange=e=>{p.other=e.target.value;update();};
 for(const [id,key] of [["ds32A","a"],["ds32B","b"]])if(p.mode!=="COMBINE"&&!["BLANK","EXCEPTION"].includes(p.mode)&&(key==="a"||p.op==="BETWEEN")){$(id).oninput=e=>{p[key]=e.target.value;update();};if(p.mode==="DATETIME"&&p.op!=="NOT_EQUALS")$(id+"Date").onchange=e=>{if(!e.target.value)return;const day=e.target.value.replaceAll("-",".");if(p.op==="EQUALS"){p.op="BETWEEN";p.a=day+".00.00.00.000";p.b=day+".23.59.59.999";render();return;}const end=key==="b"||["AFTER","ON_OR_BEFORE"].includes(p.op);p[key]=day+(end?".23.59.59.999":".00.00.00.000");$(id).value=p[key];update();};}
 if(p.mode==="TEXT")$("ds32Case").onchange=e=>{p.sensitive=e.target.checked;update();};if(p.mode==="EXCEPTION")for(const c of ds32Core.codes)$("ds32Code"+c).onchange=e=>{p.codes=e.target.checked?[...new Set([...p.codes,c])]:p.codes.filter(x=>x!==c);update();};
 if($("ds32Whitespace"))$("ds32Whitespace").onchange=e=>{p.whitespace=e.target.value||undefined;update();};
 $("ds32Alias").oninput=e=>{p.output=e.target.value;update();};$("ds32Notes").oninput=e=>{r.node.notes=e.target.value;update();};
 if(ds31ManualAvailable(r)){$("ds32ExecutedView").onclick=()=>$("ds30-manual-view").onclick();$("ds32ExecutedExport").onclick=()=>$("ds30-manual-export").onclick();}
 $("ds32Run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds32Run(r);}catch(e){appendLog("[Filter Mask] "+e.message);cp026Error(e.message);p.mat={text:e.message};render();}};cp031BindConsoleShortcut();update();
}
async function ds32Run(r){
 const target=suitcase,p=ds32State(r),model=ds32Model(r),draft=ds32Draft(r);
 if(!target?.certificate||target.scanError||cp040Dirty(cp040Context)||activeMat||activeUtf8||certBusy||!r.node.enabled)throw Error("Certified Suitcase required");if(await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission required");
 const job={p,cancel:false,committing:false},guard=()=>{if(job.cancel||target!==suitcase||!target.certificate||cp040Dirty(cp040Context))throw Error("Run cancelled or Suitcase changed");};ds31ManualStart(r);const perf=dsPerfStart("Governed Filter Mask",model.store);cp026ClearError();activeMat=job;cp026ElapsedBegin();p.mat={text:"Validating Store and Work Order…"};render();let facts;
 try{
  await perf.begin();const bound=await ds32Preflight(target.handle,{...model,map:p.map,column:p.column,other:p.other,...(p.chain?{chain:p.chain}:{})},guard,true);if(bound.owner&&!ds30WorkflowRefs.has(r)&&!confirm("Update the existing MASK alias "+model.output+"? Its previous version will remain in history."))throw Error("MASK update cancelled; no Work Order written");guard();const auth=await cp030SaveOrReuse({dir:target.handle,draft,uuid:newUuidV4,choose:(a,f)=>cp031Choose(a,f,p,"Governed Filter Mask"),guard});if(auth.cancelled)throw Error("Work Order save cancelled");
  facts={operation:"CREATE FILTER MASK",wko:auth.name,predicate:model.mode==="SAMPLE"?{mode:model.mode,...ds80SampleConfig(model)}:{mode:model.mode,op:model.op,a:model.a,b:model.b,sensitive:model.sensitive,codes:model.codes,whitespace:model.whitespace,...(model.chain?{chain:model.chain,compositionPolicy:"ORDERED_LEFT_FOLD_V1"}:{})},output:model.output,result:"REFUSED",started:new Date().toISOString(),stats:{input:0,reads:0,output:0,rows:0,matches:0}};
  try{const wasm=Uint8Array.from(atob(CP025_WASM_BASE64),c=>c.charCodeAt(0)),hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",wasm)),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==CP025_WASM_SHA256)throw Error("Validation WASM fingerprint mismatch");const engine=(await WebAssembly.instantiate(wasm)).instance.exports;await ds32Transform({dir:target.handle,parsed:auth.parsed,uuid:newUuidV4,guard,facts,engine,perf,progress:(i,n)=>{p.mat={text:i.toLocaleString()+" / "+n.toLocaleString()+" rows"};if($("ds32Status"))$("ds32Status").textContent=p.mat.text;},beginCommit:()=>{job.committing=true;}});}catch(e){facts.reason=e.message;throw e;}
  finally{facts.finished=new Date().toISOString();job.committing=true;perf.mark("Receipt publication");const receipt=await cp030Publish(target.handle,facts,newUuidV4);facts.receipt=receipt.filename;}
  if(facts.result!=="SUCCESS"||!facts.receipt)throw Error("MASK operation not committed");p.map=facts.successor;p.mat={text:facts.stats.matches.toLocaleString()+" matches / "+facts.stats.rows.toLocaleString()+" rows · Receipt committed."};appendLog("[Governed Filter Mask] "+p.mat.text);ds31ManualSuccess(r,model,facts,target);return facts;
 }finally{const s=facts?.stats||{};dsPerfEnd(perf,facts?.result==="SUCCESS"&&facts?.receipt?"success":"fail",{"Rows processed":s.rows||0,"Matches":s.matches||0,"MASK bytes":s.output||0,"Input bytes":s.input||0,...(facts?.counts||{})});try{await scanSuitcase(target);}catch(e){failScan(target,e);}activeMat=null;updateSuitcaseChrome();try{render();}finally{cp026ElapsedEnd();$("runConsole").hidden=true;}}
}
ds32Editor=ds32EditorInner;ds32Bind=ds32BindInner;

// Historical Filter as Text remains available with its frozen behavior.
// Selecting an explicit policy upgrades this Work Order to the governed
// Create Filter Mask adapter, preserving the input and comparison controls.
ds36LegacyEditor=r=>cp032Editor(r)+ '<div class="section wo-section"><div class="sectionhead"><h3>Whitespace handling</h3></div><div class="sectionbody">'+ds36Select("ds36LegacyWhitespace",undefined)+'<p class="muted small">Selecting an explicit policy opens Create Filter Mask with the same Store, column, condition and alias. Historical Filter as Text remains unchanged.</p></div></div>';
ds36LegacyBind=r=>{
 cp032Bind(r);
 $("ds36LegacyWhitespace").onchange=e=>{
  const whitespace=e.target.value;if(!whitespace)return;
  const p=cp032State(r),op=["EQUALS","NOT_EQUALS","CONTAINS","NOT_CONTAINS","STARTS_WITH","ENDS_WITH","IS_EMPTY","IS_NOT_EMPTY"][p.op];
  if(!op)throw Error("Unsupported historical text predicate");
  const map=cp031CurrentGUI().find(m=>m.name===p.map||m.store===p.map);
  r.node.ds32={map:map?.name||p.map,column:p.col,other:"",output:p.output,mode:p.op>=6?"BLANK":"TEXT",op,a:p.op>=6?"":p.term,b:"",sensitive:p.op<6&&p.sensitive,codes:[],whitespace,mat:null};
  r.node.fxId="filtermask";render();
 };
};
