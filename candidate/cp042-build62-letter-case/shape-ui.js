/* Build 38 governed ordered column shaping. */
const DS61_VECTOR_SHA256="4638c9716d3c42e83af1712ca2221ffef5088ec42436411fd7db7b324c82ce83",ds38Core=ds61ExtendShape(ds38ShapeCore(),DS61_VECTOR_SHA256),ds38PriorParse=cp029ParseWko,ds38PriorReceipt=cp030Receipt;
const ds39Methods=[["first","First delimiter"],["last","Last delimiter"],["all","Every delimiter"],["fixed","Fixed character width"],["positions","Specific character positions"],["digit-nondigit","Digit to non-digit"],["nondigit-digit","Non-digit to digit"],["lower-upper","Lowercase to uppercase"],["upper-lower","Uppercase to lowercase"]];
const ds39Presets=[["comma","Comma"],["space","Space"],["tab","Tab"],["hyphen","Hyphen"],["custom","Custom"]];
const ds39Delimiter=m=>["first","last","all"].includes(m);
const ds39FixedCount=m=>["first","last","positions"].includes(m);
function ds39Defaults(method="all",whitespace="preserve",overflow="remainder"){return {method,whitespace,overflow:ds39FixedCount(method)?"remainder":overflow,...(ds39Delimiter(method)?{delimiter:",",quotes:false}:method==="fixed"?{width:3}:method==="positions"?{positions:[3]}:{})}}
function ds39Resize(p,n,source){
 if(!Number.isInteger(n)||n<2||n>100)throw Error("Choose 2–100 output columns");
 const base=Array.from(source||"Split").slice(0,1000).join("");
 p.outputs=Array.from({length:n},(_,i)=>p.outputs[i]||base+"."+(i+1));
}
const ds38Kind=r=>r.node.fxId==="expandvector"?"vector":["calculatedcolumn","changelettercase"].includes(r.node.fxId)?"calc":r.node.fxId==="mergecolumns"?"merge":r.node.fxId==="replacetext"?"text":"split";
const ds38Op=k=>k==="vector"?"EXPAND VECTOR INTO COLUMNS":k==="calc"?"CALCULATE COLUMN":k==="merge"?"MERGE COLUMNS":k==="text"?"REPLACE TEXT":"SPLIT COLUMNS";
const ds38Title=k=>k==="vector"?"Expand Vector into Columns":k==="calc"?"Create Calculated Column":k==="merge"?"Merge Columns":k==="text"?"Replace Text":"Split Columns";
function ds38State(r){if(r.node.fxId==="changelettercase")return r.node.ds38??(r.node.ds38={map:"",columns:[],outputs:[""],settings:{...ds45CalcCore().defaults(),outputType:"TEXT",blankIsMissing:false},caseMode:"UPPER",caseColumn:"",mat:null});if(ds38Kind(r)==="vector")return r.node.ds38??(r.node.ds38={map:"",columns:[],outputs:["",""],settings:ds61VectorCore().defaults(),mat:null});return r.node.ds38??(r.node.ds38={map:"",columns:[],outputs:ds38Kind(r)==="split"?["",""]:[""],settings:ds38Kind(r)==="calc"?ds45CalcCore().defaults():ds38Kind(r)==="merge"?{separator:",",whitespace:"preserve",skipEmpty:false}:ds38Kind(r)==="text"?{find:"",replacement:"",occurrence:"all",sensitive:true,whitespace:"preserve"}:ds39Defaults(),preset:"comma",mat:null})}
function ds38ValidateAliases(map,outputs){for(const a of outputs)ds31ValidateAlias(map,a);if(new Set(outputs.map(ds31Key)).size!==outputs.length)throw Error("Duplicate output alias")}
function ds38Model(r,validate=true){
 const p=ds38State(r),kind=ds38Kind(r),map=cp031CurrentGUI().find(m=>m.name===p.map||m.store===p.map);
 if(!map)throw Error("Choose a current Store");
 if(kind==="vector"&&p.positionsText!==undefined&&JSON.stringify(p.positionsText.split(",").map(x=>/^\s*\d+\s*$/.test(x)?Number(x):0))!==JSON.stringify(p.settings.positions))throw Error("Correct the vector position list");
 if(r.node.fxId==="changelettercase"){p.settings.program=ds62CaseProgram(p.caseMode,p.caseColumn);p.settings.outputType="TEXT";}
 if(kind==="calc"){const cols=ds45CalcCore().references(p.settings.program);p.columns=cols.map(c=>{const found=map.rows.filter(x=>cp032IsCol(x)&&x[6]===c);if(found.length!==1)throw Error("Missing or ambiguous exact COL alias: "+c);return found[0][7]})}
 const rows=p.columns.map(c=>ds34Resolve(map,c,"col")),notes=r.node.notes||"";
 if(notes.length>10000)throw Error("Comments exceed 10,000 characters");
 const m=ds38Core.model(kind,{columns:rows.map(x=>x[6]),outputs:p.outputs,settings:p.settings});
 if(validate)ds38ValidateAliases(map,m.outputs);
 return {shape:kind,name:r.node.name,store:map.store,...m,notes};
}
function ds38Draft(r,m,live){
 const c={policy:ds38Core.policy(m.shape),...(m.shape==="vector"?{coreSha256:ds38Core.hash(m.shape)}:{wasm:ds38Core.hash(m.shape)}),columns:live.selected.map(x=>x[7]),outputs:m.outputs,settings:m.settings,notes:m.notes,...(m.shape==="calc"?{dateBindings:live.dateBindings}: {})};
 return ["SUITCASE: .","WORK ORDER AS "+cp031Literal(m.name),"MAP "+cp031Literal(live.map.name),"CONFIGURATION "+JSON.stringify(c),ds38Op(m.shape)].join("\n");
}
cp029ParseWko=function(name,raw){
 const text=cp029Text(raw),kind=text.endsWith("\nEXPAND VECTOR INTO COLUMNS\n")?"vector":text.endsWith("\nCALCULATE COLUMN\n")?"calc":text.endsWith("\nMERGE COLUMNS\n")?"merge":text.endsWith("\nSPLIT COLUMNS\n")?"split":text.endsWith("\nREPLACE TEXT\n")?"text":null;
 if(!kind)return ds38PriorParse(name,raw);
 const id=cp026Identity(name),l=text.split("\n");
 if(!id||id.cls!=="WKO"||id.ext!=="txt"||raw.length>CP029_LIMIT||l.length!==6||l[0]!=="SUITCASE: .")throw Error("Invalid column shaping Work Order");
 const lit=(v,p)=>{const m=new RegExp("^"+p+' "([^"\\x00-\\x1f]+)"'+String.fromCharCode(36)).exec(v);if(!m||!m[1].trim())throw Error("Invalid "+p);return m[1]};
 const alias=lit(l[1],"WORK ORDER AS"),map=lit(l[2],"MAP"),c=JSON.parse(l[3].slice(14));
 const legacyCalc=kind==="calc"&&c?.policy==="DS-CALC-1-RUST-WASM"&&c?.wasm==="ed044070e4d1f6122e4d3eb6390772dd801c07006958359dcd797aac3675187c";
 const priorCalc=kind==="calc"&&c?.policy==="DS-CALC-1-RUST-WASM-DATETIME-PROVENANCE"&&c?.wasm==="a5faaa6c8a0210a27f124b2245aa8fa1b123def947e3c0652b1cfcd044af0157";
 if(!c||Object.keys(c).length!==(kind==="calc"&&!legacyCalc?7:6)||l[3]!=="CONFIGURATION "+JSON.stringify(c)||cp026Identity(map)?.cls!=="MAP"||!Array.isArray(c.columns)||c.columns.some(x=>cp026Identity(x)?.cls!=="COL")||(!legacyCalc&&!priorCalc&&(c.policy!==ds38Core.policy(kind)||(kind==="vector"?c.coreSha256:c.wasm)!==ds38Core.hash(kind)))||typeof c.notes!=="string"||c.notes.length>10000)throw Error("Invalid column shaping configuration");
 const dateBindings=kind==="calc"&&!legacyCalc?ds45EvidenceSchema(c.dateBindings):[];if(dateBindings.some(d=>!c.columns.includes(d.filename)))throw Error("Unbound DATETIME provenance");
 const settings=ds38Core.config(kind,c.settings);if(JSON.stringify(settings)!==JSON.stringify(c.settings)||!Array.isArray(c.outputs))throw Error("Noncanonical shape settings");
 // Validate the schema using logical dummy aliases; governed input IDs are separately validated.
 if(kind==="calc"){const m=ds45CalcCore().model({settings,outputs:c.outputs});if(m.columns.length!==c.columns.length)throw Error("DS-CALC physical reference count differs");}else ds38Core.model(kind,{columns:c.columns.map((_,i)=>{let a="Input "+i;while(c.outputs.some(x=>ds31Key(x)===ds31Key(a)))a+="!";return a}),outputs:c.outputs,settings});
 if(new Set(c.columns).size!==c.columns.length)throw Error("Duplicate physical column");
 return {operation:ds38Op(kind),shape:kind,alias,map,columns:c.columns,outputs:c.outputs,settings,notes:c.notes,text,...(kind==="calc"?{dateBindings,legacyCalc:legacyCalc||priorCalc}: {})};
};
// Physical DATETIME eligibility is established only from the certified Suitcase.
// Never accept a date type asserted in logical workflow JSON, a column name, or a value.
function ds45ParseReceipt(text,name){
 const fields=new Map();if(!text.endsWith("\n"))throw Error("Normalization Receipt is truncated");
 for(const line of text.slice(0,-1).split("\n")){const at=line.indexOf(": ");if(at<1)throw Error("Malformed normalization Receipt");const key=line.slice(0,at);if(fields.has(key))throw Error("Duplicate normalization Receipt field: "+key);fields.set(key,line.slice(at+2))}
 if(fields.get("RECEIPT_VERSION")!=="1"||fields.get("RECEIPT_FILENAME")!==cp030Q(name)||fields.get("OPERATION")!=="NORMALIZE DATETIME"||fields.get("RESULT")!=="SUCCESS"||fields.get("DIAGNOSTIC_ID")!=="NONE")throw Error("Normalization Receipt envelope or success evidence refused");
 return fields;
}
function ds45Unquote(v){if(typeof v!=="string"||!/^"(?:[^"\r\n]|"")*"$/.test(v))throw Error("Invalid quoted normalization evidence");return v.slice(1,-1).replaceAll('""','"')}
function ds45EvidenceSchema(v){
 if(!Array.isArray(v)||v.length>32)throw Error("Invalid DATETIME provenance binding list");
 const keys=["filename","alias","receipt","workOrder","predecessor","successor","policy","normalizationWasmSha256","method","sha256"];
 for(const e of v){if(!e||typeof e!=="object"||Object.keys(e).join("|")!==keys.join("|")||cp026Identity(e.filename)?.cls!=="COL"||typeof e.alias!=="string"||!e.alias||cp026Identity(e.receipt)?.cls!=="RCP"||cp026Identity(e.workOrder)?.cls!=="WKO"||cp026Identity(e.predecessor)?.cls!=="MAP"||cp026Identity(e.successor)?.cls!=="MAP"||e.policy!==ds31Norm.version||!["receipt-sha256","legacy-normalization-replay"].includes(e.method)||!/^([a-f0-9]{64})$/.test(e.normalizationWasmSha256)||!/^([a-f0-9]{64})$/.test(e.sha256))throw Error("Invalid DATETIME provenance binding");}
 if(new Set(v.map(e=>e.filename)).size!==v.length)throw Error("Duplicate DATETIME evidence");return v;
}
async function ds45BindDates(target,initial,map,selected,entries,bind,guard){
 const candidates=target.files.filter(f=>f.type==="RCP"&&typeof f.rcpText==="string"&&f.rcpText.includes("\nOPERATION: NORMALIZE DATETIME\n"));
 const proofs=[];let registry,n;
 for(let i=0;i<entries.length;i++){
  const e=entries[i],row=selected[i],found=candidates.filter(f=>f.rcpText.includes("\nPUBLISHED_COL_FILENAME: "+cp030Q(e.name)+"\n")&&f.rcpText.includes("\nRESULT: SUCCESS\n"));
  if(!found.length)continue;
  if(found.length!==1)throw Error("Ambiguous Normalize Date/Time Receipts for "+e.alias);
  const record=found[0],re=await bind(record.name,"Normalization Receipt for "+e.alias);if(re.file.size>CP029_LIMIT)throw Error("Normalization Receipt exceeds review bound");
  const raw=cp029Text(new Uint8Array(await re.file.arrayBuffer()));if(raw!==record.rcpText)throw Error("Normalization Receipt changed since certified scan");
  const f=ds45ParseReceipt(raw,re.name),q=k=>ds45Unquote(f.get(k)),g=k=>f.get(k);
  const rn=cp026Identity(re.name),wkoName=q("WORK_ORDER_FILENAME"),wkoId=cp026Identity(wkoName),started=Date.parse(g("RUN_STARTED_UTC")),finished=Date.parse(g("RUN_FINISHED_UTC"));
  if(!rn||rn.cls!=="RCP"||!wkoId||wkoId.cls!=="WKO"||rn.ms!==Date.parse(g("RECEIPT_UTC"))||!(wkoId.ms<=started&&started<=finished&&finished<=rn.ms))throw Error("Normalization Receipt chronology refused");
  if(q("STORE_ALIAS")!==map.store||q("RID_FILENAME")!==map.rid||g("RID_ACTION")!=="REUSED"||q("OUTPUT_COL_ALIAS")!==row[5]||row[5]!==row[6]||q("PUBLISHED_COL_FILENAME")!==e.name||g("NORMALIZATION_POLICY")!==ds31Norm.version||q("NORMALIZATION_OUTPUT_FORMAT")!==ds31Norm.outputFormat||g("NORMALIZATION_OUTPUT_WIDTH")!==String(ds31Norm.outputWidth))throw Error("Incompatible normalized DATETIME provenance: "+e.alias);
  const predecessor=q("BASE_MAP_FILENAME"),successor=q("SUCCESSOR_MAP_FILENAME"),source=q("SOURCE_COL_FILENAME");
  const base=initial.maps.find(x=>x.name===predecessor),next=initial.maps.find(x=>x.name===successor);
  if(!base||!next||base.store!==map.store||next.store!==map.store||base.rid!==map.rid||next.rid!==map.rid||!(base.ms<next.ms&&next.ms<=map.ms&&started<=next.ms&&next.ms<=finished)||cp026Identity(e.name)?.ms!==next.ms)throw Error("Normalized DATETIME predecessor/successor lineage refused");
  const src=base.rows.find(x=>cp032IsCol(x)&&x[7]===source);if(!src||!map.rows.some(x=>JSON.stringify(x)===JSON.stringify(src))||!next.rows.some(x=>JSON.stringify(x)===JSON.stringify(row)))throw Error("Normalized DATETIME physical source or output lineage refused");
  const baseEntry=await bind(base.name,"Normalization predecessor SMAP"),nextEntry=await bind(next.name,"Normalization successor SMAP");
  // Exact historical successor creation, not merely a matching column name.
  const expectedMap=ds31Successor(base,row[6],{COLS:[{final:e.name}],MAP:{final:next.name}});
  if(!cp025Equal(expectedMap,new Uint8Array(await nextEntry.file.arrayBuffer()))||JSON.stringify(cp026ParseMap(base.name,new Uint8Array(await baseEntry.file.arrayBuffer())))!==JSON.stringify(base))throw Error("Normalization successor SMAP is not the canonical lineage");
  if(!registry){registry=await cp029Inventory(target.handle,guard);if(!registry.current||registry.missing.length||registry.unknown.length||registry.warnings.length)throw Error("Normalization Work Order registry unavailable");await bind(registry.current.name,"Normalization Work Order registry")}
  const wko=await bind(wkoName,"Normalization Work Order");if(wko.file.size>CP029_LIMIT)throw Error("Normalization Work Order too large");
  const parsed=cp029ParseWko(wkoName,new Uint8Array(await wko.file.arrayBuffer()));
  if(!registry.current.rows.some(x=>["CURRENT","DEPRECATED"].includes(x[0])&&x[1]===parsed.alias&&x[2]===wkoName)||parsed.operation!=="NORMALIZE DATETIME"||parsed.version!==ds31Norm.version||parsed.outputFormat!==ds31Norm.outputFormat||parsed.wasmSha256!==ds31Norm.hashFor(parsed.whitespace)||g("NORMALIZATION_WASM_SHA256")!==parsed.wasmSha256||parsed.map!==base.name||parsed.col!==source||parsed.output!==row[6]||q("INPUT_MODE")!==parsed.mode||q("INPUT_MODE_ARGUMENT")!==(parsed.arg||"")||g("WHITESPACE_POLICY")!==parsed.whitespace)throw Error("Normalization Work Order evidence mismatch: "+e.alias);
  if(n===undefined){const rf=await bind(map.rid,"Normalization SRID");n=await cp027Tier1Rid(rf.file,guard);if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error("Normalization SRID row bound");}
  const counts={valid:Number(g("NORMALIZED_COUNT"))};for(const code of ds31Norm.codes)counts[code]=Number(g(code+"_COUNT"));
  if(Object.entries(counts).some(([k,v])=>!Number.isSafeInteger(v)||v<0||String(v)!==g(k==="valid"?"NORMALIZED_COUNT":k+"_COUNT"))||Object.values(counts).reduce((a,b)=>a+b,0)!==Number(n)||g("EXPECTED_ROWS")!==String(n)||g("ROWS_PROCESSED")!==String(n)||g("OUTPUT_BYTES_WRITTEN")!==String(e.file.size))throw Error("Normalization Receipt row/byte accounting refused: "+e.alias);
  const hash=await ds35Core.shaFile(e.file,guard);let method;
  if(f.has("OUTPUT_SHA256")||f.has("OUTPUT_VERIFICATION")){
   if(g("OUTPUT_VERIFICATION")!=="SHA256_PASS"||g("OUTPUT_SHA256")!==hash)throw Error("Normalized DATETIME output SHA-256 mismatch: "+e.alias);method="receipt-sha256";
  }else{
   // Old dotted normalization receipts did not pin the result hash. Replay the exact registered kernel.
   const original=await bind(source,"Original normalization input"),sha=new ds35Core.Sha256(),header=cp025Encoder.encode("\uFEFF"+cp025Quote(row[6])+"\n");sha.update(header);let bytes=header.length;
   const replay=await ds31Scan(original.file,src[5],ds31Config(parsed),guard,b=>{sha.update(b);bytes+=b.length},()=>{},n,{},undefined);
   if(sha.digest()!==hash||bytes!==e.file.size||Object.keys(counts).some(k=>replay.counts[k]!==counts[k]))throw Error("Legacy normalized DATETIME replay mismatch: "+e.alias);method="legacy-normalization-replay";
  }
  const proof={filename:e.name,alias:e.alias,receipt:re.name,workOrder:wkoName,predecessor,successor,policy:ds31Norm.version,normalizationWasmSha256:parsed.wasmSha256,method,sha256:hash};e.dateProof=proof;proofs.push(proof);
 }
 return ds45EvidenceSchema(proofs);
}
async function ds38Preflight(target,m,guard=()=>{},checkAliases=true){
 const dir=target.handle,initial=await cp031Maps(dir,guard);
 if(initial.names.some(n=>/^__DS__(?:SCR|SCRT)__/i.test(n)))throw Error("Unresolved scratch evidence");
 const refs=new Set(initial.maps.flatMap(x=>[x.rid,...x.rows.map(r=>r[7])]));
 if(initial.names.some(n=>/^__DS__(?:RID|SRID|COL|COLM|MSK|MASK)__/i.test(n)&&!refs.has(n)))throw Error("Unassociated governed artifact");
 const {map,current,selected}=cp031Select(initial.maps,m.map||m.store,m.columns);
 if(!current||current.name!==map.name)throw Error("Select the current Store SMAP");
 ds38Core.model(m.shape,{...m,columns:selected.map(r=>r[6])});if(checkAliases)ds38ValidateAliases(map,m.outputs);
 const inventory=new Map(target.files.map(f=>[f.name,f])),bound=[];
 async function bind(name,alias,header=null){guard();const h=await dir.getFileHandle(name),file=await h.getFile(),old=inventory.get(name);if(!old||file.name!==name||file.size!==old.size||file.lastModified!==old.modified)throw Error("Artifact changed since certified Suitcase scan: "+alias);const e={name,alias,handle:h,file,header};bound.push(e);return e}
 const entries=[];for(const row of selected){const head=cp025Encoder.encode("\uFEFF"+(row[5]===""?'""':cp025Quote(row[5]))+"\n");const e=await bind(row[7],row[6],head);await cp027Tier1Col(e.file,row[5],guard);entries.push(e)}
 await bind(map.rid,"SRID");await bind(map.name,"Store SMAP");await bind(target.certificate,"Suitcase certificate");
 async function check(){for(const e of bound){guard();const h=await dir.getFileHandle(e.name),file=await h.getFile();if(!await h.isSameEntry(e.handle)||file.name!==e.name||file.size!==e.file.size||file.lastModified!==e.file.lastModified)throw Error("Governed input changed: "+e.alias)}guard()}
 const dateBindings=m.shape==="calc"?await ds45BindDates(target,initial,map,selected,entries,bind,guard):[];
 if(m.shape==="calc")ds45CalcCore().validate(m,entries);
 await check();return {initial,map,selected,entries,bound,check,dateBindings};
}
function ds38Successor(map,outputs,names){
 ds38ValidateAliases(map,outputs);
 const ordinal=Math.max(DS31_DERIVED_FIRST-1,...map.rows.filter(cp032IsCol).map(r=>Number(r[4])));
 if(ordinal+outputs.length>DS31_DERIVED_LAST)throw Error("Derived column ordinal space exhausted");
 const rows=map.rows.filter(cp032IsCol).concat(outputs.map((a,i)=>[map.store,map.rid,map.ridAlias,map.source,String(ordinal+i+1),a,a,names.COLS[i].final]),map.rows.filter(cp032IsMask));
 const bytes=cp032MapBytes(rows);if(bytes.length>CP029_LIMIT)throw Error("Successor SMAP exceeds review bound");
 cp026ParseMap(names.MAP.final,bytes);return bytes;
}
async function ds38Transform({target,parsed,live,uuid,guard=()=>{},beginCommit=()=>{},progress=()=>{},facts,engine,perf,now=()=>new Date()}){
 const dir=target.handle,{map,initial,selected,entries}=live,stats=facts.stats;
 if(parsed.map!==map.name||JSON.stringify(parsed.columns)!==JSON.stringify(selected.map(x=>x[7])))throw Error("Saved Work Order differs from validated inputs");
 const model=ds38Core.model(parsed.shape,{...parsed,columns:selected.map(x=>x[6])});
 if(parsed.shape==="calc"){if(parsed.legacyCalc||JSON.stringify(parsed.dateBindings)!==JSON.stringify(live.dateBindings))throw Error("Saved Work Order kernel or DATETIME provenance differs from verified current bindings; save a new version");facts.dateBindings=live.dateBindings;const h=new ds35Core.Sha256();h.update(cp025Encoder.encode(model.settings.program));facts.programSha256=h.digest();}
 facts.store=map.store;facts.map=map.name;facts.rid=map.rid;facts.sourceCols=parsed.columns;facts.outputs=parsed.outputs;facts.settings=parsed.settings;
 const health=await cp027ValidateBase(dir,map,engine,guard,()=>{}),n=health.count;if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error("SRID exceeds safe row bound");
 await cp038VerifyRid(health.rf,n,guard);facts.expected=String(n);
 const names=cp025Names(now(),uuid,model.outputs.length),mp=names.MAP;
 if(cp026Identity(mp.final).ms<=map.ms)throw Error("Successor SMAP timestamp must follow predecessor");
 const mapBytes=ds38Successor(map,model.outputs,names),own=[],writers=new Set();
 const occupied=async name=>{for await(const [x] of dir.entries())if(x.toLowerCase()===name.toLowerCase())return true;return false};
 const absent=async name=>{guard();if(await occupied(name))throw Error("Artifact filename collision: "+name)};
 const signature=ms=>JSON.stringify(ms.slice().sort((a,b)=>a.name.localeCompare(b.name)));
 async function stage(spec){await absent(spec.stage);await absent(spec.final);const h=await dir.getFileHandle(spec.stage,{create:true}),item={spec,h,name:spec.stage};own.push(item);if(typeof h.move!=="function")throw Error("Strict SCR rename unsupported");const w=await h.createWritable({keepExistingData:false});writers.add(w);return {item,w,sha:new ds35Core.Sha256(),bytes:0}}
 async function close(w){await w.close();writers.delete(w)}
 async function promote(item){await absent(item.spec.final);guard();await item.h.move(item.spec.final);item.name=item.spec.final;const h=await dir.getFileHandle(item.name);if(!await h.isSameEntry(item.h)||await occupied(item.spec.stage))throw Error("Rename readback failed")}
 let committing=false;
 try{
  await live.check();const out=[];
  for(const spec of names.COLS)out.push(await stage(spec));
  const write=async (i,bytes)=>{guard();const s=out[i];s.sha.update(bytes);await s.w.write(bytes);s.bytes+=bytes.length};
  for(let i=0;i<out.length;i++)await write(i,cp025Encoder.encode("\uFEFF"+cp025Quote(model.outputs[i])+"\n"));
  perf?.mark(parsed.shape==="vector"?"Host-streamed UVE expansion and writers":"Rust WASM column generation and writers");
  const sourceHashes=entries.map(()=>new ds35Core.Sha256());const result=await ds38Core.run(parsed.shape,model,entries,{guard,write,progress,stats,expected:Number(n),perf,sourceHashes});facts.sourceDetails=entries.map((e,i)=>({alias:e.alias,filename:e.name,bytes:e.file.size,sha256:sourceHashes[i].digest()}));Object.assign(stats,result,{output:out.reduce((a,b)=>a+b.bytes,0)});
  perf?.mark("Canonical column and SHA-256 readback");
  facts.outputDetails=[];
  for(let i=0;i<out.length;i++){const s=out[i];await close(s.w);const file=await s.item.h.getFile(),sha=s.sha.digest();if(file.size!==s.bytes)throw Error("COL bytes mismatch");
   await cp027Tier1Col(file,model.outputs[i],guard);const rb={};await ds31Scan(file,model.outputs[i],{code:7,parameter:0,whitespace:"preserve"},guard,()=>{throw Error("Readback emitted data")},()=>{},n,rb,perf);
   if(await ds35Core.shaFile(file,guard)!==sha)throw Error("COL SHA-256 readback mismatch");
   stats.verifyBytes=(stats.verifyBytes||0)+rb.input;facts.outputDetails.push({alias:model.outputs[i],filename:s.item.spec.final,rows:Number(n),bytes:s.bytes,sha256:sha});
  }
  const sm=await stage(mp);await sm.w.write(mapBytes);await close(sm.w);await cp025VerifyChunks(await sm.item.h.getFile(),[mapBytes],guard);
  await health.check();await live.check();
  const final=await cp031Maps(dir,guard),scratch=final.names.filter(n=>/^__DS__(?:SCR|SCRT)__/i.test(n));
  if(signature(final.maps)!==signature(initial.maps)||scratch.length!==own.length||scratch.some(x=>!own.some(s=>s.name===x)))throw Error("Unexpected SMAP or scratch evidence");
  guard();beginCommit();committing=true;for(const s of out)await promote(s.item);await health.check();await live.check();
  if(signature((await cp031Maps(dir,guard)).maps)!==signature(initial.maps))throw Error("Store changed before successor publication");
  await promote(sm.item);facts.result="SUCCESS";facts.published=out.map(s=>s.item.spec.final);facts.successor=mp.final;
 }catch(e){for(const w of writers)try{await w.abort()}catch(_){}const residue=[];for(const item of own){try{if(committing){residue.push(item.name);continue}const h=await dir.getFileHandle(item.name);if(!await h.isSameEntry(item.h))throw Error("Stage identity changed");await dir.removeEntry(item.name)}catch(_){residue.push(item.name)}}facts.reason=e.message;facts.residue=residue;throw Error(e.message+(committing?"; publication uncertain":"")+(residue.length?"; inspect attributable files: "+residue.join(", "):""))}
}
cp030Receipt=function(f,name,utc){
 if(!["MERGE COLUMNS","SPLIT COLUMNS","REPLACE TEXT","CALCULATE COLUMN","EXPAND VECTOR INTO COLUMNS"].includes(f.operation))return ds38PriorReceipt(f,name,utc);
 const id=cp026Identity(name),w=cp026Identity(f.wko);
 if(!id||id.cls!=="RCP"||id.ext!=="txt"||!w||w.cls!=="WKO"||w.ext!=="txt"||id.ms!==Date.parse(utc)||w.ms>Date.parse(f.started)||Date.parse(f.started)>Date.parse(f.finished)||Date.parse(f.finished)>id.ms)throw Error("Receipt chronology/identity refused");
 const s=f.stats,q=cp030Q,pairs=[["RECEIPT_VERSION",1],["RECEIPT_FILENAME",q(name)],["RECEIPT_UTC",utc],["WORK_ORDER_FILENAME",q(f.wko)],["OPERATION",f.operation],["RUN_STARTED_UTC",f.started],["RUN_FINISHED_UTC",f.finished],["DURATION_MS",f.durationMs],["RESULT",f.result],["DIAGNOSTIC_ID","NONE"],["POLICY",ds38Core.policy(f.shape)],[f.shape==="vector"?"VECTOR_CORE_SHA256":"SHAPE_WASM_SHA256",ds38Core.hash(f.shape)],["STORE_ALIAS",q(f.store)],["BASE_MAP_FILENAME",q(f.map)],["RID_FILENAME",q(f.rid)],["RID_ACTION","REUSED"],["SOURCE_COL_FILENAMES",JSON.stringify(f.sourceCols)],["SOURCE_COLUMNS",JSON.stringify(f.sourceDetails)],["SUITCASE_CERTIFICATE",q(f.certificate)],["OUTPUT_COLUMNS",JSON.stringify(f.outputDetails)],["SUCCESSOR_MAP_FILENAME",q(f.successor)],["SETTINGS",JSON.stringify(f.settings)],["COMMENTS",JSON.stringify(f.notes)],["EXPECTED_ROWS",f.expected],["ROWS_PROCESSED",s.rows],["EMPTY_OUTPUT_FIELDS",s.empty],...(f.shape==="calc"?[["DS_CALC_VERSION",1],["DS_CALC_MODE","ROW"],["PROGRAM_SHA256",f.programSha256],["DATETIME_PROVENANCE",JSON.stringify(f.dateBindings)],["MISSING_RESULT_ROWS",s.missing],["ROW_ERRORS_WRITTEN_BLANK",s.errors],["PEAK_WASM_BYTES",s.peakWasm]]:f.shape==="vector"?[["VECTOR_ROWS",s.vectorRows],["NON_VECTOR_ROWS",s.nonVectorRows],["EMPTY_CONTAINERS",s.emptyContainers],["NULL_CONTAINERS",s.nullContainers],["MISSING_CONTAINERS",s.missingContainers],["NULL_OUTPUT_ELEMENTS",s.nullElements],["MISSING_OUTPUT_ELEMENTS",s.missingElements],["EMPTY_STRING_OUTPUT_ELEMENTS",s.emptyElements],["PADDED_OUTPUT_FIELDS",s.padded],["ROWS_ABOVE_HIGHEST_SELECTED_POSITION",s.overflow],["OBSERVED_MIN_VECTOR_WIDTH",s.minWidth],["OBSERVED_MAX_VECTOR_WIDTH",s.maxWidth]]:f.shape==="split"?[["PADDED_OUTPUT_FIELDS",s.padded],["OVERFLOW_ROWS",s.overflow],["OBSERVED_MAX_REQUIRED_COLUMNS",s.maxWidth]]:f.shape==="text"?[["MATCHED_ROWS",s.matched],["UNMATCHED_ROWS",s.unmatched],["REPLACEMENT_OCCURRENCES",s.occurrences],["CHANGED_ROWS",s.changed],["UNCHANGED_ROWS",s.unchanged]]:[]),["OUTPUT_BYTES_WRITTEN",s.output],["OUTPUT_VERIFICATION","SHA256_PASS"],["IDENTITY_COLLISION_RETRIES",f.retries]];
 return cp025Encoder.encode(pairs.map(([k,v])=>k+": "+v).join("\n")+"\n");
};
function ds38Status(p,text){p.mat={text};if($("ds38Status"))$("ds38Status").textContent=text}
async function ds38Run(r){
 const target=suitcase,p=ds38State(r),m=ds38Model(r),title=r.node.fxId==="changelettercase"?"Change Letter Case":ds38Title(m.shape);
 if(!target?.certificate||target.scanError||cp040Dirty(cp040Context)||activeMat||activeUtf8||certBusy||!r.node.enabled)throw Error("Certified available Suitcase required");
 if(await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission required");
 const job={p,cancel:false,committing:false},guard=()=>{if(job.cancel||target!==suitcase||!target.certificate||cp040Dirty(cp040Context))throw Error("Run cancelled or Suitcase changed")};
 ds31ManualStart(r);const perf=dsPerfStart(title,m.store);cp026ClearError();activeMat=job;cp026ElapsedBegin();ds38Status(p,"Validating Store…");render();let facts;
 try{
  await perf.begin();const live=await ds38Preflight(target,{...m,map:p.map,columns:p.columns},guard);
  const auth=await cp030SaveOrReuse({dir:target.handle,draft:ds38Draft(r,m,live),uuid:newUuidV4,choose:(a,f)=>cp031Choose(a,f,p,title),guard});if(auth.cancelled)throw Error("Work Order save cancelled");
  const start=performance.now();facts={shape:m.shape,operation:ds38Op(m.shape),wko:auth.name,notes:m.notes,certificate:target.certificate,result:"REFUSED",started:new Date().toISOString(),retries:0,stats:{}};
  const wasm=Uint8Array.from(atob(CP025_WASM_BASE64),c=>c.charCodeAt(0)),hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",wasm)),b=>b.toString(16).padStart(2,"0")).join("");if(hash!==CP025_WASM_SHA256)throw Error("Inherited validation WASM fingerprint mismatch");const engine=(await WebAssembly.instantiate(wasm)).instance.exports;
  await ds38Transform({target,parsed:auth.parsed,live,uuid:newUuidV4,guard,facts,engine,perf,progress:i=>ds38Status(p,i.toLocaleString()+(m.shape==="calc"?" / "+Number(facts.expected).toLocaleString():"")+" rows processed"),beginCommit:()=>{job.committing=true;ds38Status(p,"Publishing verified COLs and successor SMAP…")}});
  facts.finished=new Date().toISOString();facts.durationMs=Math.round(performance.now()-start);perf.mark("Receipt publication");
  try{facts.receipt=(await cp030Publish(target.handle,facts,newUuidV4)).filename}catch(e){throw Error("COLs and SMAP published; Receipt persistence FAILED: "+e.message)}
  p.map=facts.successor;ds38Status(p,facts.stats.rows.toLocaleString()+" rows · "+m.outputs.length+" new governed column"+(m.outputs.length===1?"":"s")+(m.shape==="calc"?" · "+facts.stats.missing+" missing · "+facts.stats.errors+" errors written blank":m.shape==="text"?" · "+facts.stats.matched.toLocaleString()+" matched · "+facts.stats.occurrences.toLocaleString()+" occurrences · "+facts.stats.changed.toLocaleString()+" changed":"")+" · Receipt committed.");appendLog("["+title+"] "+p.mat.text);ds31ManualSuccess(r,m,facts,target);return facts;
 }finally{const s=facts?.stats||{};dsPerfEnd(perf,facts?.result==="SUCCESS"&&facts?.receipt?"success":"fail",{"Rows processed":s.rows||0,"Output columns":m.outputs.length,"COL bytes read":s.input||0,"COL bytes written":s.output||0,"Readback bytes":s.verifyBytes||0});try{await scanSuitcase(target)}catch(e){failScan(target,e)}activeMat=null;updateSuitcaseChrome();try{render()}finally{cp026ElapsedEnd();$("runConsole").hidden=true}}
}
async function ds38Preview(r){
 const p=ds38State(r),target=suitcase,m=ds38Model(r);if(activeMat||activeUtf8||certBusy||!ds34Available())throw Error("Certified available Suitcase required");
 const job={p,cancel:false,committing:false,preview:true},guard=()=>{if(job.cancel||target!==suitcase||!ds34Available())throw Error("Preview cancelled or Suitcase changed")};
 activeMat=job;render();const draft=JSON.stringify(m);try{const live=await ds38Preflight(target,{...m,map:p.map,columns:p.columns},guard),out=m.outputs.map(()=>[]);const expected=m.shape==="calc"?Number(await cp027Tier1Rid(live.bound.find(e=>e.name===live.map.rid).file,guard)):undefined;if(m.shape==="calc")await cp038VerifyRid(live.bound.find(e=>e.name===live.map.rid).file,BigInt(expected),guard);await ds38Core.run(m.shape,m,live.entries,{guard,limit:10,expected,write:async(i,b)=>out[i].push(b)});await live.check();
 const texts=[];if(m.shape==="calc"){for(const e of live.entries){const rd=cp031Reader(e.file.slice(e.header.length),guard,{input:0,reads:0}),vals=[];for(let i=0;i<10;i++){const v=await rd.next();if(v===null)break;const x=ds31Value(v);vals.push(i+": "+JSON.stringify(x.slice(0,160))+(x.length>160?"…":""))}texts.push("Input · "+e.alias+"\n"+(vals.join("\n")||"No data rows"))}}for(let c=0;c<out.length;c++){const reader=cp031Reader(new Blob(out[c]),guard,{input:0,reads:0});const rows=[];for(let i=0;i<10;i++){const v=await reader.next();if(v===null)break;rows.push((m.shape==="calc"?i:i+1)+": "+JSON.stringify(ds31Value(v).slice(0,160))+(v.length>160?"…":""))}texts.push(m.outputs[c]+"\n"+(rows.join("\n")||"No data rows"))}if(JSON.stringify(ds38Model(r))!==draft)throw Error("Preview configuration changed");p.preview=texts.join("\n\n");
 }finally{activeMat=null;render()}
}
async function ds39Analyze(r){
 const p=ds38State(r),target=suitcase,m=ds38Model(r,false);if(m.shape!=="split"||activeMat||activeUtf8||certBusy||!ds34Available())throw Error("Certified available Suitcase required");
 const job={p,cancel:false,committing:false,preview:true},draft=JSON.stringify(m),guard=()=>{if(job.cancel||target!==suitcase||!ds34Available())throw Error("Width analysis cancelled or Suitcase changed")};
 activeMat=job;ds38Status(p,"Analyzing full column width (read only)…");render();
 try{const live=await ds38Preflight(target,{...m,map:p.map,columns:p.columns},guard,false),rf=live.bound.find(e=>e.name===live.map.rid).file,n=await cp027Tier1Rid(rf,guard);await cp038VerifyRid(rf,n,guard);if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error("SRID exceeds safe row bound");
  const result=await ds38Core.run("split",m,live.entries,{guard,analysis:true,expected:Number(n),progress:i=>ds38Status(p,i.toLocaleString()+" rows analyzed")});await live.check();
  if(JSON.stringify(ds38Model(r,false))!==draft)throw Error("Analysis configuration changed");
  p.analysis=result;ds38Status(p,result.rows.toLocaleString()+" rows analyzed · "+result.maxWidth+" maximum required columns"+(result.maxWidth>100?" (above 100-column limit)":"")+". No files written.");
 }finally{activeMat=null;render()}
}
function ds38EditorInner(r){
 if(ds38Kind(r)==="vector")return ds61Editor(r);
 if(r.node.fxId==="changelettercase")return ds62CaseEditor(r);
 if(ds38Kind(r)==="calc")return ds45Editor(r);
 const p=ds38State(r),kind=ds38Kind(r),maps=cp031CurrentGUI(),map=maps.find(x=>x.name===p.map||x.store===p.map),rows=(map?.rows||[]).filter(cp032IsCol),opt=(v,l,s)=>'<option value="'+esc(v)+'" '+(v===s?'selected':'')+'>'+esc(l)+'</option>';
 const choices=rows.filter(x=>!p.columns.includes(x[7]));
 const presets=[["none","None"],["space","Space"],["comma","Comma"],["tab","Tab"],["hyphen","Hyphen"],["custom","Custom"]];
 const mergeInputs='<label class="field"><span>Add source or derived column (up to 100)</span><select id="ds38Add">'+opt("","Choose column…","")+choices.map(x=>opt(x[7],x[6],"")).join("")+'</select></label><div>'+p.columns.map((v,i)=>'<div class="actions" style="justify-content:flex-start"><span>'+esc(rows.find(x=>x[7]===v)?.[6]||v)+'</span> <button id="ds38Up'+i+'" '+(i===0?'disabled':'')+'>↑</button><button id="ds38Down'+i+'" '+(i===p.columns.length-1?'disabled':'')+'>↓</button><button id="ds38Remove'+i+'">Remove</button></div>').join("")+'</div>';
 const mergeSettings='<label class="field"><span>Separator</span><select id="ds38Preset">'+presets.map(x=>opt(x[0],x[1],p.preset)).join("")+'</select></label>'+(p.preset==="custom"?'<label class="field"><span>Literal separator (multicharacter allowed)</span><textarea id="ds38Separator" rows="2">'+esc(p.settings.separator)+'</textarea></label>':'')+ds36Select("ds38Whitespace",p.settings.whitespace)+'<label class="field"><span>Skip empty values after whitespace handling</span><input type="checkbox" id="ds38Skip" '+(p.settings.skipEmpty?'checked':'')+'></label>';
 const splitInputs='<label class="field"><span>Source or derived column</span><select id="ds39Column">'+opt("","Choose column…",p.columns[0])+rows.map(x=>opt(x[7],x[6],p.columns[0])).join("")+'</select></label>';
 let splitSettings="";
 if(kind==="split"){
  const c=p.settings,method=c.method,delimiter=ds39Delimiter(method),fixed=ds39FixedCount(method);
  splitSettings='<label class="field"><span>Split method</span><select id="ds39Method">'+ds39Methods.map(x=>opt(x[0],x[1],method)).join("")+'</select></label>';
  if(delimiter)splitSettings+='<label class="field"><span>Delimiter</span><select id="ds39Preset">'+ds39Presets.map(x=>opt(x[0],x[1],p.preset)).join("")+'</select></label>'+(p.preset==="custom"?'<label class="field"><span>Literal delimiter</span><textarea id="ds39Delimiter" rows="2">'+esc(c.delimiter)+'</textarea></label>':'')+'<label class="field"><span>Quote-aware inner delimited text</span><input type="checkbox" id="ds39Quotes" '+(c.quotes?'checked':'')+'></label>';
  if(method==="fixed")splitSettings+='<label class="field"><span>Characters per output</span><input id="ds39Width" type="number" min="1" max="1048576" value="'+esc(c.width)+'"></label>';
  if(method==="positions")splitSettings+='<label class="field"><span>Split after character positions (comma separated)</span><input id="ds39Positions" value="'+esc(p.positionsText??c.positions.join(", "))+'"></label>';
  splitSettings+='<p class="muted small">Character positions count Unicode scalar values; digit transitions use ASCII 0–9 and case transitions use Unicode case predicates. Whitespace is handled after splitting.</p>'+ds36Select("ds38Whitespace",c.whitespace)+'<label class="field"><span>Number of output columns</span><input id="ds39Count" type="number" min="2" max="100" value="'+p.outputs.length+'" '+(fixed?'disabled':'')+'></label>';
  if(!fixed)splitSettings+='<label class="field"><span>When there are extra values</span><select id="ds39Overflow">'+opt("remainder","Keep remainder in final column",c.overflow)+opt("reject","Reject excess values",c.overflow)+'</select></label>';
  splitSettings+='<button id="ds39Analyze">Analyze full column width (read only)</button>'+(p.analysis?'<p class="small">'+p.analysis.maxWidth+' maximum required columns in '+p.analysis.rows+' rows.</p>'+(!fixed&&p.analysis.maxWidth<=100?'<button id="ds39UseWidth">Use '+Math.max(2,p.analysis.maxWidth)+' output columns</button>':''):'');
 }
 let textSettings="";
 if(kind==="text"){
  const c=p.settings;
  textSettings='<label class="field"><span>Find text (literal, required)</span><textarea id="ds40Find" rows="2">'+esc(c.find)+'</textarea></label><label class="field"><span>Replacement text (leave empty to delete)</span><textarea id="ds40Replacement" rows="2">'+esc(c.replacement)+'</textarea></label><label class="field"><span>Occurrences</span><select id="ds40Occurrence">'+[["all","All occurrences"],["first","First occurrence"],["last","Last occurrence"]].map(x=>opt(x[0],x[1],c.occurrence)).join("")+'</select></label><label class="field"><span>Case sensitive</span><input type="checkbox" id="ds40Sensitive" '+(c.sensitive?'checked':'')+'></label>'+ds36Select("ds38Whitespace",c.whitespace)+'<p class="muted small">Whitespace is handled before literal matching. No regular expressions. Empty replacement deletes the match. Each text field is limited to 4,096 UTF-8 bytes.</p>';
 }
 const inputs=kind==="merge"?mergeInputs:kind==="text"?splitInputs.replace('id="ds39Column"','id="ds40Column"'):splitInputs,settings=kind==="merge"?mergeSettings:kind==="text"?textSettings:splitSettings;
 return (ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionhead"><h3>Executed workflow</h3></div><div class="sectionbody"><button id="ds38View">View Workflow</button> <button id="ds38Export">Export Workflow</button></div></div>':'')+'<div class="section wo-section"><div class="sectionhead"><h3>'+ds38Title(kind)+'</h3></div><div class="sectionbody"><label class="field"><span>Store</span><select id="ds38Map">'+opt("","Choose Store…",p.map)+maps.map(m=>opt(m.name,m.store,p.map)).join("")+'</select></label>'+inputs+settings+p.outputs.map((v,i)=>'<label class="field"><span>Output column alias'+(p.outputs.length>1?' '+(i+1):'')+'</span><input id="ds38Alias'+i+'" value="'+esc(v)+'"></label>').join("")+'<label class="field"><span>Comments (optional)</span><textarea id="ds38Notes" maxlength="10000" rows="3">'+esc(r.node.notes||"")+'</textarea></label><p id="ds38Hint" class="small muted"></p><button id="ds38Preview">Preview first 10 rows</button><pre id="ds38Sample" style="white-space:pre-wrap">'+esc(p.preview||"")+'</pre><div class="actions"><button id="ds38Run" class="primary">Run '+ds38Title(kind)+'</button></div><p id="ds38Status" class="small" role="status">'+esc(p.mat?.text||"")+'</p></div></div><div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds38Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>';
}
function ds38BindInner(r){
 if(ds38Kind(r)==="vector")return ds61Bind(r);
 if(r.node.fxId==="changelettercase")return ds62CaseBind(r);
 if(ds38Kind(r)==="calc")return ds45Bind(r);
 const p=ds38State(r),kind=ds38Kind(r),update=()=>{let ready=false;try{const m=ds38Model(r);ds30PaintPreview($("ds38Steps"),ds30.stepText(m));$("ds38Hint").textContent="Ready — produces new governed columns; source values are unchanged.";ready=true}catch(e){ds30PaintPreview($("ds38Steps"),e.message,true);$("ds38Hint").textContent=e.message}const busy=!!activeMat||!!activeUtf8||certBusy;$("ds38Run").disabled=!ready||!r.node.enabled||busy;$("ds38Preview").disabled=!ready||busy;if(kind==="split")$("ds39Analyze").disabled=!ready||busy;ds31WorkspaceChanged()};
 const clear=()=>{p.preview="";p.analysis=null;if($("ds38Sample"))$("ds38Sample").textContent=""};const redraw=()=>{clear();render()};
 $("ds38Map").onchange=e=>{p.map=e.target.value;p.columns=[];p.outputs=kind==="split"?p.outputs.map(()=>""):[""];redraw()};
 if(kind==="merge"){
 $("ds38Add").onchange=e=>{if(e.target.value&&!p.columns.includes(e.target.value)&&p.columns.length<100){p.columns.push(e.target.value);if(!p.outputs[0])p.outputs[0]="Merged";redraw()}};
 p.columns.forEach((v,i)=>{for(const [id,delta] of [["ds38Up",-1],["ds38Down",1]])$(id+i).onclick=()=>{if(i+delta>=0&&i+delta<p.columns.length){[p.columns[i],p.columns[i+delta]]=[p.columns[i+delta],p.columns[i]];redraw()}};$("ds38Remove"+i).onclick=()=>{p.columns.splice(i,1);redraw()}});
 $("ds38Preset").onchange=e=>{p.preset=e.target.value;if(p.preset!=="custom")p.settings.separator={none:"",space:" ",comma:",",tab:"\t",hyphen:"-"}[p.preset];redraw()};
 if(p.preset==="custom")$("ds38Separator").oninput=e=>{p.settings.separator=e.target.value;clear();update()};
 $("ds38Skip").onchange=e=>{p.settings.skipEmpty=e.target.checked;clear();update()};
 }else if(kind==="text"){
  $("ds40Column").onchange=e=>{p.columns=e.target.value?[e.target.value]:[];const source=cp031CurrentGUI().find(x=>x.name===p.map)?.rows.find(x=>x[7]===p.columns[0])?.[6];p.outputs=[source?Array.from(source).slice(0,1000).join("")+"_ReplacedText":""];redraw()};
  for(const [id,field] of [["ds40Find","find"],["ds40Replacement","replacement"]]){$(id).value=p.settings[field];$(id).oninput=e=>{p.settings[field]=e.target.value;clear();update()}};
  $("ds40Occurrence").onchange=e=>{p.settings.occurrence=e.target.value;clear();update()};
  $("ds40Sensitive").onchange=e=>{p.settings.sensitive=e.target.checked;clear();update()};
 }else{
  const source=()=>cp031CurrentGUI().find(x=>x.name===p.map)?.rows.find(x=>x[7]===p.columns[0])?.[6]||"Split";
  $("ds39Column").onchange=e=>{p.columns=e.target.value?[e.target.value]:[];const n=p.outputs.length;p.outputs=[];ds39Resize(p,n,source());redraw()};
  $("ds39Method").onchange=e=>{p.settings=ds39Defaults(e.target.value,p.settings.whitespace,p.settings.overflow);p.preset="comma";p.positionsText=undefined;ds39Resize(p,ds39FixedCount(p.settings.method)?2:Math.max(2,p.outputs.length),source());redraw()};
  const method=p.settings.method;
  if(ds39Delimiter(method)){
   $("ds39Preset").onchange=e=>{p.preset=e.target.value;if(p.preset!=="custom")p.settings.delimiter={space:" ",comma:",",tab:"\t",hyphen:"-"}[p.preset];redraw()};
   if(p.preset==="custom")$("ds39Delimiter").oninput=e=>{p.settings.delimiter=e.target.value;clear();update()};
   $("ds39Quotes").onchange=e=>{p.settings.quotes=e.target.checked;clear();update()};
  }
  if(method==="fixed")$("ds39Width").oninput=e=>{p.settings.width=Number(e.target.value);clear();update()};
  if(method==="positions")$("ds39Positions").onchange=e=>{p.positionsText=e.target.value;const v=e.target.value.split(",").map(x=>/^\s*\d+\s*$/.test(x)?Number(x):0);p.settings.positions=v;try{ds38Core.config("split",p.settings);ds39Resize(p,v.length+1,source());redraw()}catch(err){clear();update();ds38Status(p,err.message)}};
  if(!ds39FixedCount(method)){
   $("ds39Count").onchange=e=>{try{ds39Resize(p,Number(e.target.value),source());redraw()}catch(err){ds38Status(p,err.message);render()}};
   $("ds39Overflow").onchange=e=>{p.settings.overflow=e.target.value;clear();update()};
   if(p.analysis&&p.analysis.maxWidth<=100)$("ds39UseWidth").onclick=()=>{ds39Resize(p,Math.max(2,p.analysis.maxWidth),source());redraw()};
  }
  $("ds39Analyze").onclick=async()=>{try{await ds39Analyze(r)}catch(e){ds38Status(p,e.message);render()}};
 }
 $("ds38Whitespace").onchange=e=>{p.settings.whitespace=e.target.value;clear();update()};
 p.outputs.forEach((v,i)=>{$("ds38Alias"+i).oninput=e=>{p.outputs[i]=e.target.value;clear();update()}});
 $("ds38Notes").oninput=e=>{r.node.notes=e.target.value;update()};
 if($("ds38View"))$("ds38View").onclick=()=>$("ds30-manual-view").onclick();if($("ds38Export"))$("ds38Export").onclick=()=>$("ds30-manual-export").onclick();
 $("ds38Preview").onclick=async()=>{try{await ds38Preview(r)}catch(e){ds38Status(p,e.message);render()}};
 $("ds38Run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds38Run(r)}catch(e){appendLog("["+ds38Title(ds38Kind(r))+"] "+e.message);cp026Error(e.message);ds38Status(p,e.message);render()}};update();
}

ds38Editor=ds38EditorInner;ds38Bind=ds38BindInner;
