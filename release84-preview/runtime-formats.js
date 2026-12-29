/* The registry and native engine still validate resolved instruction bytes.
 * The versioned envelope presents the portable job first, then physical bindings
 * only where they cannot be recovered from that portable job alone.
 */
const ds84WkoPrior=cp029ParseWko,ds84SavePrior=cp030SaveOrReuse,ds84PublishPrior=cp030Publish,ds84ReceiptPrior=cp030Receipt;
function ds84MatNative(block){
 const q="'(?:''|[^'])*'",rx=new RegExp("^WORK ORDER ("+q+");\\nBEGIN\\n    SOURCE ("+q+");\\n    STORE AS ("+q+");\\n    KEEP\\n((?:        COLUMN [1-9]\\d* AS "+q+";\\n)+)    MATERIALIZE;\\nEND;\\n$");
 const m=rx.exec(block);if(!m)return null;
 const literal=s=>'"'+s.slice(1,-1).replaceAll("''","'")+'"';
 const col=m[4].trimEnd().split("\n").map(l=>{const r=new RegExp("^        COLUMN ([1-9]\\d*) AS ("+q+");$").exec(l);return "  COLUMN "+r[1]+" AS "+literal(r[2]);});
 const source=literal(m[2]),store=literal(m[3]);
 return ["SUITCASE: .","WORK ORDER AS "+literal(m[1]),"SOURCE "+source,...(source===store?[]:["STORE AS "+store]),"KEEP",...col,"MATERIALIZE"].join("\n")+"\n";
}
function ds84WkoText(job,id,position,native){
 const block="WORK ORDER "+("'"+job.name.replaceAll("'","''")+"'")+";\n"+ds30.stepText(job);
 let text="DS-WORK-ORDER 1.0;\nWORKFLOW RUN ID "+ds84Q(id)+";\nWORK ORDER POSITION "+position+";\nSUITCASE '.';\n\n"+block;
 const mat=ds84MatNative(block),normalize=s=>s.split("\n").filter(x=>x.trim()).join("\n");
 // Standard materialization needs no duplicate resolved block when every native instruction is recoverable.
 if(mat===null||normalize(mat)!==normalize(native)){
  text+="\nRESOLVED EXECUTION;\nBEGIN\n";
  // Each original instruction remains independently readable. Canonical JSON
  // arguments are expanded as typed values and restored for the native parser.
  for(const line of native.trimEnd().split("\n")){
   const m=/^(.*?)([\[{].*)$/.exec(line);let converted=false;
   if(m)try{const v=JSON.parse(m[2]);if(v&&typeof v==="object"&&JSON.stringify(v)===m[2]){text+=ds84Tree("INSTRUCTION "+m[1],v);converted=true;}}catch{}
   if(!converted)text+="    INSTRUCTION "+ds84Q(line)+";\n";
  }
  text+="END;\n";
 }
 return text;
}
function ds84WkoEnvelope(text){
 const m=/^DS-WORK-ORDER 1\.0;\nWORKFLOW RUN ID '([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})';\nWORK ORDER POSITION ([1-9]\d*);\nSUITCASE '\.';\n\n/.exec(text);
 if(!m||!Number.isSafeInteger(Number(m[2])))throw Error("Invalid versioned Work Order envelope");
 const rest=text.slice(m[0].length),marker="\nRESOLVED EXECUTION;\nBEGIN\n",at=rest.lastIndexOf(marker);
 const block=at<0?rest:rest.slice(0,at);
 if(!block.startsWith("WORK ORDER '")||!block.endsWith("END;\n"))throw Error("Invalid portable Work Order instructions");
 let native;
 if(at<0){native=ds84MatNative(block);if(!native)throw Error("Missing resolved execution instructions");}
 else {
  const lines=rest.slice(at+marker.length).trimEnd().split("\n").map(x=>x.trim()),c={i:0},a=[];
  while(lines[c.i]!=="END;"){
   if(c.i>=lines.length)throw Error("Unterminated resolved execution");
   const x=/^INSTRUCTION ('(?:''|[^'])*');$/.exec(lines[c.i]);
   if(x){a.push(ds84Unq(x[1]));c.i++;}else{const [k,v]=ds84ReadTree(lines,c);if(!k.startsWith("INSTRUCTION ")||!v||typeof v!=="object")throw Error("Invalid resolved instruction");a.push(k.slice(12)+JSON.stringify(v));}
  }
  if(c.i!==lines.length-1)throw Error("Unexpected resolved execution text");
  native=a.join("\n")+"\n";
 }
 return {id:m[1],position:Number(m[2]),block,native};
}
cp029ParseWko=function(name,raw){
 const text=cp029Text(raw);
 if(!text.startsWith("DS-WORK-ORDER "))return ds84WkoPrior(name,raw);
 if(raw.length>CP029_LIMIT)throw Error("Work Order exceeds inspection bound");
 const e=ds84WkoEnvelope(text),p=ds84WkoPrior(name,cp025Encoder.encode(e.native));
 return {...p,text,workflowRunId:e.id,workOrderPosition:e.position};
};
cp030SaveOrReuse=async function(args){
 if(!ds84Run)return ds84SavePrior(args);
 const run=ds84Run,job=run.jobs[run.position-1];
 if(!job)throw Error("Missing workflow Work Order");
 const draft=ds84WkoText(job,run.id,run.position,args.draft);
 const auth=await ds84SavePrior({...args,draft});
 if(auth?.name){
  if(auth.parsed.workflowRunId!==run.id||auth.parsed.workOrderPosition!==run.position)throw Error("Work Order provenance mismatch");
  const saved=await cp030Read(args.dir,auth.name);
  if(!cp025Equal(saved,auth.raw))throw Error("Work Order changed after persistence");
  run.workEvidence.set(auth.name,{position:run.position,sha:await globalThis.DS47.sha256(saved)});
 }
 return auth;
};
cp030Publish=async function(dir,f,uuid,now){
 if(ds84Run){
  const ev=ds84Run.workEvidence.get(f.wko);
  if(!ev||ev.position!==ds84Run.position)throw Error("Work Order receipt provenance unavailable");
  const raw=await cp030Read(dir,f.wko),sha=await globalThis.DS47.sha256(raw);
  if(sha!==ev.sha)throw Error("Work Order changed before receipt");
  const snapshot=await cp030Read(dir,ds84Run.filename);
  if(await globalThis.DS47.sha256(snapshot)!==ds84Run.sha)throw Error("Workflow changed before receipt");
  f.ds84WorkSha=sha;
 }
 return ds84PublishPrior(dir,f,uuid,now);
};
cp030Receipt=function(f,name,utc){
 let s=cp029Text(ds84ReceiptPrior(f,name,utc));
 if(f.ds84WorkSha)s+="WORK_ORDER_SHA256: "+JSON.stringify(f.ds84WorkSha)+"\n";
 return cp025Encoder.encode(ds84ReceiptText(s));
};
// Inventory shows the actual readable receipt. Legacy receipts remain readable.
cp030InspectReceipts=async function(entries,read){
 for(const f of entries.filter(x=>x.type==="RCP")){
  try{
   const raw=cp029Text(await read(f.name,CP029_LIMIT)),s=ds84ReceiptLegacy(raw),fields=ds84ReceiptPairs(s);
   if(JSON.parse(fields.get("RECEIPT_FILENAME"))!==f.name||!raw.endsWith("\n"))throw Error("Receipt envelope mismatch");
   f.rcpText=raw;f.note="Receipt text inspected; full canonical certification pending";
  }catch(e){f.note="Receipt unavailable: "+e.message;}
 }
};
