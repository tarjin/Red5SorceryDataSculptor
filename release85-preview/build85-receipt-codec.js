/* Build 84: lossless textual projection of the existing audit evidence.
 * Strings use single quotes, doubled apostrophes and backslash control escapes.
 * JSON objects/arrays are rendered as typed, indented records, not JSON blobs.
 */
function ds84Q(s){return "'"+JSON.stringify(String(s)).slice(1,-1).replaceAll("'","''")+"'";}
function ds84Unq(s){
 if(!/^'(?:''|[^'])*'$/.test(s))throw Error("Invalid quoted artifact value");
 return JSON.parse('"'+s.slice(1,-1).replaceAll("''","'")+'"');
}
// Shared Certificate/Receipt presentation. No inference beyond the canonical Certificate's existing rules.
// Historical Certificate formats use their original display mode; Receipts use the current mode.
function ds84EnvironmentRows(env,format=4){
 if(env?.version===2)return DS85.environmentRows(env);
 const reported=(item,format=v=>String(v))=>item?.status==="REPORTED"?format(item.value):"Unavailable"+(item?.reason?" · "+String(item.reason):"");
 const bool=item=>reported(item,v=>v===true?"Supported":v===false?"Not supported":"Unavailable");
 const brands=reported(env.browserBrands,v=>Array.isArray(v)?v.map(b=>String(b.brand)+" "+String(b.version)).join(" · "):"Unavailable");
 const os=reported(env.platform);
 const major=env.platformVersion?.status==="REPORTED"?Number(String(env.platformVersion.value).split(".")[0]):-1;
 const platform=format===2?os:os==="Windows"?(major>=13?"Windows 11 or later":major>=1&&major<=10?"Windows 10":major===0?"Windows (before Windows 10)":"Windows (version unavailable)"):os;
 const primaryBrands=reported(env.browserBrands,v=>{
  if(!Array.isArray(v))return "Unavailable";
  const known=v.filter(b=>/^(Microsoft Edge|Google Chrome|Opera|Brave|Vivaldi|Chromium|Firefox|Safari)$/i.test(b.brand));
  const real=known.filter(b=>b.brand!=="Chromium");
  return (real.length?real:known).map(b=>String(b.brand)+" "+String(b.version)).join(" · ")||"Unavailable";
 });
 const arch=reported(env.architecture),bits=reported(env.bitness);
 const architecture=format===2?arch:arch==="x86"&&bits==="64"?"x86-64":arch==="arm"&&bits==="64"?"ARM64":arch;
 return [["Data Sculptor build",env.build],["Observed UTC",env.observedUtc],["Operating system / platform",platform],[format===2?"Browser brands":"Browser",format===2?brands:primaryBrands],["Architecture",architecture],["Bitness",reported(env.bitness,v=>String(v)+"-bit")],["Logical processors",reported(env.logicalProcessors)],["Reported device memory",reported(env.approximateDeviceMemoryGiB,v=>String(v)+" GiB (approx.)")],["WebAssembly SIMD",bool(env.wasmSimd)],["WebAssembly threads",bool(env.wasmThreads)]];
}
function ds84EnvironmentSummary(env){
 return ds84EnvironmentRows(env).map(([label,value])=>"    "+label.toUpperCase()+" "+ds84Q(String(value))+";\n").join("");
}
function ds84Tree(label,value,indent="    "){
 const pad=indent;
 if(value!==null&&typeof value==="object"){
  const array=Array.isArray(value);
  return pad+(array?"ARRAY ":"OBJECT ")+ds84Q(label)+";\n"+pad+"BEGIN\n"+
   Object.entries(value).map(([k,v])=>ds84Tree(k,v,pad+"    ")).join("")+pad+"END;\n";
 }
 return pad+"FIELD "+ds84Q(label)+" "+(typeof value==="string"?ds84Q(value):JSON.stringify(value))+";\n";
}
function ds84Scalar(s){
 if(s.startsWith("'"))return ds84Unq(s);
 if(!/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)$/.test(s))throw Error("Invalid structured scalar");
 const v=JSON.parse(s);if(typeof v==="number"&&!Number.isFinite(v))throw Error("Invalid numeric evidence");return v;
}
function ds84ReadTree(lines,c){
 const line=lines[c.i++],m=/^(FIELD|OBJECT|ARRAY) ('(?:''|[^'])*')(?: (.*))?;$/.exec(line||"");
 if(!m)throw Error("Invalid structured evidence: "+line);
 const key=ds84Unq(m[2]);
 if(m[1]==="FIELD"){if(m[3]===undefined)throw Error("Missing evidence value");return [key,ds84Scalar(m[3])];}
 if(m[3]!==undefined||lines[c.i++]!=="BEGIN")throw Error("Invalid evidence block");
 const a=m[1]==="ARRAY",v=a?[]:Object.create(null);
 while(lines[c.i]!=="END;"){
  if(c.i>=lines.length)throw Error("Unterminated evidence block");
  const [k,x]=ds84ReadTree(lines,c);
  if(Object.hasOwn(v,k)||a&&k!==String(v.length))throw Error("Invalid or duplicate evidence key");
  v[k]=x;
 }
 c.i++;return [key,v];
}
const ds84ReceiptSections=[
 ["WORKFLOW",["WORKFLOW_RUN_ID","WORKFLOW_FILENAME","WORKFLOW_SHA256","WORK_ORDER_POSITION","WORK_ORDER_FILENAME","WORK_ORDER_SHA256"]],
 ["EXECUTION SUMMARY",["OPERATION","RUN_STARTED_UTC","RUN_FINISHED_UTC","RESULT","DIAGNOSTIC_ID","IDENTITY_COLLISION_RETRIES"]],
 ["SUITCASE CERTIFICATION",["DS47_CERTIFICATE_ID","DS47_CERTIFIER_ID","DS47_CERTIFICATE_FILENAME","DS47_CERTIFICATE_SHA256","DS47_PROJECT_ID","SUITCASE_CERTIFICATE"]],
 ["SOURCE",["SOURCE_FILENAME","BASE_MAP_FILENAME","RID_FILENAME","RID_ACTION","CERTIFIED_SOURCE_BYTE_COUNT"]],
 ["VALIDATION",[/^(?:STAGE[12]_|UTF8_|WINDOWS_1252_|CSV_|NEW_COL_RID_CONTENT_READBACK)/]],
 ["MATERIALIZATION",[/^(?:REQUESTED_COLUMN_COUNT|RESOLVED_COLUMN_COUNT|PUBLISHED_COL_|SUCCESSOR_MAP_FILENAME|OPERATIONAL_NAME_FALLBACK_)/]],
 ["CREATED ARTIFACTS",[/^CREATED_ARTIFACT_/]],
 ["EXECUTION ENVIRONMENT",["DS47_EXECUTION_ENVIRONMENT"]],
 ["PERFORMANCE MEASUREMENTS",["DS47_OPERATION_MEASUREMENTS"]]
];
const ds84ReceiptLabels={RECEIPT_FILENAME:"RECEIPT FILE",WORKFLOW_RUN_ID:"RUN ID",WORKFLOW_FILENAME:"WORKFLOW FILE",WORKFLOW_SHA256:"WORKFLOW SHA256",WORK_ORDER_FILENAME:"WORK ORDER FILE",DS47_CERTIFICATE_ID:"CERTIFICATE ID",DS47_CERTIFIER_ID:"CERTIFIER ID",DS47_CERTIFICATE_FILENAME:"CERTIFICATE FILE",DS47_CERTIFICATE_SHA256:"CERTIFICATE SHA256",DS47_PROJECT_ID:"PROJECT ID",DS47_EXECUTION_ENVIRONMENT:"ENVIRONMENT",DS47_OPERATION_MEASUREMENTS:"MEASUREMENTS"};
function ds84ReceiptPairs(raw){
 const a=new Map();
 for(const line of raw.trimEnd().split("\n")){
  const m=/^([A-Z0-9_]+): (.*)$/.exec(line);
  if(!m||a.has(m[1]))throw Error("Invalid or duplicate legacy receipt fact: "+line);
  a.set(m[1],m[2]);
 }
 if(a.get("RECEIPT_VERSION")!=="1")throw Error("Unsupported receipt source version");
 return a;
}
function ds84ReceiptText(raw){
 const a=ds84ReceiptPairs(raw),take=k=>{const v=a.get(k);a.delete(k);return v;};
 const label=k=>ds84ReceiptLabels[k]||k.replaceAll("_"," ");
 const rawField=(k,v,pad="    ")=>{
  if(v===undefined)return "";
  if(/^[{\[]/.test(v))return ds84Tree(label(k),JSON.parse(v),pad);
  if(v.startsWith('"'))v=ds84Q(JSON.parse(v));else if(k==="OPERATION"||k.endsWith("_UTC"))v=ds84Q(v);else if(/\s/.test(v))v="RAW "+ds84Q(v);
  return pad+label(k)+" "+v+";\n";
 };
 const block=(title,inner)=>inner?"\n"+title+";\nBEGIN\n"+inner+"END;\n":"";
 take("RECEIPT_VERSION");
 const file=take("RECEIPT_FILENAME"),utc=take("RECEIPT_UTC");
 if(!file||!utc)throw Error("Receipt identity required");
 const id=JSON.parse(file).match(/__(\d{8}T\d{9}Z__[^.]+)\.txt$/)?.[1];
 if(!id)throw Error("Invalid Receipt filename");
 let out="DS-RECEIPT 2.0;\nRECEIPT ID "+ds84Q(id)+";\n"+rawField("RECEIPT_FILENAME",file,"")+rawField("RECEIPT_UTC",utc,"");
 for(const [title,keys] of ds84ReceiptSections){
  let body="",engines="",observations="";
  const ordered=[...keys.filter(x=>typeof x==="string"&&a.has(x)),...[...a.keys()].filter(k=>!keys.includes(k))];
  for(const k of ordered){
   if(!a.has(k)||!keys.some(x=>typeof x==="string"?x===k:x.test(k)))continue;
   const v=take(k);
   if(["WORKFLOW_FILENAME","WORK_ORDER_FILENAME","DS47_CERTIFICATE_FILENAME"].includes(k)){
    const h=({WORKFLOW_FILENAME:"WORKFLOW_SHA256",WORK_ORDER_FILENAME:"WORK_ORDER_SHA256",DS47_CERTIFICATE_FILENAME:"DS47_CERTIFICATE_SHA256"})[k];
    if(a.has(h)){body+="    "+(k==="WORKFLOW_FILENAME"?"FILE":label(k))+" "+ds84Q(JSON.parse(v))+" SHA256 "+ds84Q(JSON.parse(take(h)))+";\n";continue;}
   }
   if(k==="DS47_EXECUTION_ENVIRONMENT"){
    const env=JSON.parse(v);
    if(env.version===2){body+=ds84EnvironmentSummary(env);observations=ds84Tree(label(k),env);continue;}
    if(Object.hasOwn(env,"engineVariants")){engines=ds84Tree("engineVariants",env.engineVariants);delete env.engineVariants;}
    body+=ds84EnvironmentSummary(env);
    observations=ds84Tree(label(k),env);
   }else body+=rawField(k,v);
  }
  out+=block(title,body);
  if(observations)out+=block("BROWSER-REPORTED METADATA",observations);
  if(engines)out+=block("ENGINE IDENTITIES",engines);
 }
 if(a.size)out+=block("OPERATION DETAILS",[...a].map(([k,v])=>rawField(k,v)).join(""));
 return out;
}
function ds84ReceiptLegacy(raw){
 if(!raw.startsWith("DS-RECEIPT 2.0;\n"))return raw;
 const lines=raw.trimEnd().split("\n").map(s=>s.trim()),c={i:1},a=new Map([["RECEIPT_VERSION","1"]]);
 const inverse=Object.fromEntries(Object.entries(ds84ReceiptLabels).map(([k,v])=>[v,k]));
 const key=x=>inverse[x]||x.replaceAll(" ","_");
 let id,engines,summary;
 let metadataSection=false;
 function put(k,v){if(a.has(k))throw Error("Duplicate receipt fact "+k);a.set(k,v);}
 function field(line){
  const pair=/^(FILE|WORK ORDER FILE|CERTIFICATE FILE) ('(?:''|[^'])*') SHA256 ('(?:''|[^'])*');$/.exec(line||"");
  if(pair){const [f,h]=({FILE:["WORKFLOW_FILENAME","WORKFLOW_SHA256"],"WORK ORDER FILE":["WORK_ORDER_FILENAME","WORK_ORDER_SHA256"],"CERTIFICATE FILE":["DS47_CERTIFICATE_FILENAME","DS47_CERTIFICATE_SHA256"]})[pair[1]];const digest=ds84Unq(pair[3]);if(!/^[a-f0-9]{64}$/.test(digest))throw Error("Invalid evidence digest");put(f,JSON.stringify(ds84Unq(pair[2])));put(h,JSON.stringify(digest));return;}
  const m=/^([A-Z][A-Z0-9 ]*?) (.*);$/.exec(line||"");if(!m)throw Error("Invalid receipt field "+line);
  // Values are single-quoted strings or unquoted legacy tokens (which can contain spaces).
  const quoted=/^([A-Z][A-Z0-9 ]*) ('(?:''|[^'])*');$/.exec(line);
  let k,v;
  if(quoted){k=quoted[1];if(k.endsWith(" RAW")){k=k.slice(0,-4);v=ds84Unq(quoted[2]);}else v=JSON.stringify(ds84Unq(quoted[2]));}
  else{
   const tokens=m[2].split(" ");
   // Labels end at the first token that is not a word of the label. Known multiword enums
   // are matched explicitly, and all original unquoted multiword values are quoted via RAW.
   const split=line.lastIndexOf(" ");k=line.slice(0,split);v=line.slice(split+1,-1);
   if(line.includes(" RAW '")){const x=line.indexOf(" RAW '");k=line.slice(0,x);v=ds84Unq(line.slice(x+5,-1));}
  }
  if(k==="RECEIPT ID"){id=JSON.parse(v);return;}
  if(k==="OPERATION"||k.endsWith(" UTC")){if(v.startsWith('"'))v=JSON.parse(v);}
  put(key(k),v);
 }
 field(lines[c.i++]);field(lines[c.i++]);field(lines[c.i++]);
 while(c.i<lines.length){if(!lines[c.i]){c.i++;continue;}
  const section=lines[c.i++];if(![...ds84ReceiptSections.map(x=>x[0]),"OPERATION DETAILS","ENGINE IDENTITIES","BROWSER-REPORTED METADATA"].some(x=>section===x+";")||lines[c.i++]!=="BEGIN")throw Error("Invalid receipt section "+section);
  // Earlier 2.0 Receipts stored the raw object directly in EXECUTION ENVIRONMENT.
  // New Receipts add a readable, derived summary and move the unchanged raw object
  // to BROWSER-REPORTED METADATA. Never infer raw values from display strings.
  if(section==="EXECUTION ENVIRONMENT;"&&!lines[c.i]?.startsWith("OBJECT 'ENVIRONMENT'")){
   if(summary!==undefined)throw Error("Duplicate environment summary");
   const start=c.i;while(c.i<lines.length&&lines[c.i]!=="END;")c.i++;
   if(c.i>=lines.length)throw Error("Unterminated environment summary");
   summary=lines.slice(start,c.i);c.i++;continue;
  }
  if(section==="BROWSER-REPORTED METADATA;"){
   if(metadataSection)throw Error("Duplicate browser-reported metadata");
   metadataSection=true;
   const [k,v]=ds84ReadTree(lines,c);
   if(k!=="ENVIRONMENT"||!v||typeof v!=="object"||Array.isArray(v)||lines[c.i++]!=="END;")throw Error("Invalid browser-reported metadata block");
   put("DS47_EXECUTION_ENVIRONMENT",JSON.stringify(v));continue;
  }
  while(lines[c.i]!=="END;"){
   if(c.i>=lines.length)throw Error("Unterminated receipt section");
   if(/^(?:OBJECT|ARRAY|FIELD) '/.test(lines[c.i])){
    const [k,v]=ds84ReadTree(lines,c);if(section==="ENGINE IDENTITIES;"){if(k!=="engineVariants"||engines!==undefined)throw Error("Invalid engine identities");engines=v;}else put(key(k),JSON.stringify(v));
   }else field(lines[c.i++]);
  }
  c.i++;
 }
 if(engines!==undefined){const env=JSON.parse(a.get("DS47_EXECUTION_ENVIRONMENT"));env.engineVariants=engines;a.set("DS47_EXECUTION_ENVIRONMENT",JSON.stringify(env));}
 if(summary!==undefined||metadataSection){
  if(summary===undefined||!metadataSection)throw Error("Environment summary or original observations missing");
  const expected=ds84EnvironmentSummary(JSON.parse(a.get("DS47_EXECUTION_ENVIRONMENT"))).trimEnd().split("\n").map(s=>s.trim());
  if(JSON.stringify(summary)!==JSON.stringify(expected))throw Error("Execution environment summary differs from browser-reported metadata");
 }
 if(!id||!a.get("RECEIPT_FILENAME")||!JSON.parse(a.get("RECEIPT_FILENAME")).endsWith("__"+id+".txt")||!a.get("RECEIPT_UTC"))throw Error("Receipt identity mismatch");
 return [...a].map(([k,v])=>k+": "+v).join("\n")+"\n";
}
