/* Build 47 development checkpoint. Browser-local governance primitives.
 * No device IDs, network requests, or authentication claims.
 * The target materialization ceiling is not a claim about the legacy engine.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.DS47 = api;
})(globalThis, function () {
  "use strict";
  const SOURCE_MAX=16384, MATERIALIZE_TARGET=32, LEGACY_ENGINE_MAX=32, PREVIEW_MAX=100;
  const FORMAT=["Header","Definition","Usage Notes"];
  const enc = new TextEncoder();
  const fail = m => {throw Error(m);};
  // Count Unicode code points, never normalize or fold case. Reject control/format
  // characters (including bidi controls), use explicit safe identifier punctuation.
  function identifier(value,label,min) {
    if(typeof value!=="string"||/[\p{Cc}\p{Cf}\p{Cs}]/u.test(value))fail("Invalid "+label+"; use letters, marks, digits, spaces and common identifier separators.");
    const s=value.trim(),len=Array.from(s).length;
    if(!s&&min===0)return "";
    if(len<min||len>150||!/[\p{L}\p{Nd}]/u.test(s)||!/^[\p{L}\p{M}\p{Nd} ._@'’\-]+$/u.test(s))fail(label+" must contain "+(min?min+"–150":"1–150")+" characters; use Unicode letters, marks, digits, spaces and common identifier separators.");
    return s;
  }
  function certifierId(value){return identifier(value,"Certifier ID",8)}
  function projectId(value){return identifier(value,"Project ID",0)}
  const unavailable = reason => ({status:"UNAVAILABLE",reason});
  const reported = value => ({status:"REPORTED",value});
  const clean = v => typeof v==="string"&&v.length&&v.length<=512 ? reported(v) : unavailable("Browser did not expose a bounded value");
  const positive = v => Number.isSafeInteger(v)&&v>0 ? reported(v):unavailable("Browser did not expose a positive integer");
  function environment(nav={}, cap={}, build="47-candidate") {
    // Deliberately omit raw device identifiers, network details, full UA strings, and display fingerprinting.
    const brands=nav.userAgentData?.brands;
    const br=Array.isArray(brands) ? brands.slice(0,12).filter(b=>typeof b.brand==="string"&&typeof b.version==="string").map(b=>({brand:b.brand.slice(0,128),version:b.version.slice(0,128)})) : [];
    return {version:1,observedUtc:new Date().toISOString(),build,
      platform:clean(nav.userAgentData?.platform||nav.platform),
      browserBrands:br.length?reported(br):unavailable("UA client hints not exposed"),
      logicalProcessors:positive(nav.hardwareConcurrency),
      approximateDeviceMemoryGiB:typeof nav.deviceMemory==="number"&&Number.isFinite(nav.deviceMemory)&&nav.deviceMemory>0?reported(nav.deviceMemory):unavailable("Browser did not expose deviceMemory"),
      architecture:clean(cap.architecture),bitness:clean(cap.bitness),
      wasmSimd:typeof cap.simd==="boolean"?reported(cap.simd):unavailable("Not tested"),
      wasmThreads:typeof cap.threads==="boolean"?reported(cap.threads):unavailable("Not tested"),
      engineVariants:Array.isArray(cap.engines)?reported(cap.engines):unavailable("Engine identities not yet bound")
    };
  }
  function snapshotJson(snapshot) {
    if(!snapshot||snapshot.version!==1||typeof snapshot.build!=="string"||!Number.isFinite(Date.parse(snapshot.observedUtc)))fail("Invalid environment snapshot");
    const s=JSON.stringify(snapshot);if(enc.encode(s).length>16384)fail("Environment snapshot exceeds bound");return s;
  }
  function certificateFields(id,snapshot,project) {
    return {certifierId:certifierId(id),environment:JSON.parse(snapshotJson(snapshot)),...(project===undefined?{}:{projectId:projectId(project)})};
  }
  async function sha256(bytes) {
    return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)), b=>b.toString(16).padStart(2,"0")).join("");
  }
  function sessionRecord(certificateName,hash,fields) {
    if(!/^__DS__CERT__\d{8}T\d{9}Z__[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.html$/.test(certificateName))fail("Invalid certificate filename");
    if(!/^[a-f0-9]{64}$/.test(hash))fail("Invalid certificate digest");
    return {version:1,certificateId:certificateName.slice(12,-5),certificateName,certificateSha256:hash,...certificateFields(fields.certifierId,fields.environment,fields.projectId)};
  }
  function cacheSession(storage,key,record) {
    // Cache is not authority. An unavailable browser storage API must not prevent 
    // relying on an independently verified live session.
    try{storage.setItem(key,JSON.stringify(record));return true;}catch{return false;}
  }
  async function verifiedSession(active,storage,key,readCertificate,parseCertificate) {
    // 'active' must come from a presently authorized directory and fresh explicit certification.
    // Never infer the active certificate from browser storage or a previous receipt.
    if(!active||!active.certificateName||!active.certificateSha256)fail("Fresh Personal Suitcase certification required");
    const raw=await readCertificate(active.certificateName);
    if(!(raw instanceof Uint8Array)||raw.length>100000)fail("Certificate bytes refused");
    const digest=await sha256(raw);
    if(digest!==active.certificateSha256)fail("Active Certificate changed; recertify");
    const parsed=parseCertificate(active.certificateName,new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(raw));
    const authoritative=sessionRecord(active.certificateName,digest,parsed);
    if(authoritative.certifierId!==active.certifierId||authoritative.projectId!==active.projectId||snapshotJson(authoritative.environment)!==snapshotJson(active.environment))fail("Active certificate context differs; recertify");
    cacheSession(storage,key,authoritative);
    return authoritative;
  }
  function receiptEvidence(record,measurements={}) {
    if(!record)fail("Certification evidence missing");
    // JSON encoding of every value keeps line-delimited receipt values unambiguous.
    return [
      ["DS47_CERTIFICATE_ID",record.certificateId],
      ["DS47_CERTIFIER_ID",record.certifierId],
      ["DS47_CERTIFICATE_FILENAME",record.certificateName],
      ["DS47_CERTIFICATE_SHA256",record.certificateSha256],
      ["DS47_EXECUTION_ENVIRONMENT",record.environment],
      ["DS47_OPERATION_MEASUREMENTS",measurements],
    ].map(([k,v])=>k+": "+JSON.stringify(v)).join("\n")+"\n";
  }
  function excelPosition(n) {
    if(!Number.isInteger(n)||n<1||n>SOURCE_MAX)fail("Invalid source position");
    let a="";while(n){n--;a=String.fromCharCode(65+n%26)+a;n=Math.floor(n/26)}return a;
  }
  function validateHeaders(headers) {
    if(!Array.isArray(headers)||!headers.length||headers.length>SOURCE_MAX||headers.some(h=>typeof h!=="string"))fail("Source must have 1–16,384 exact header fields");
    return headers;
  }
  function headerInventory(headers,metadata=new Map()) {
    validateHeaders(headers);const counts=new Map();
    for(const h of headers)counts.set(h,(counts.get(h)||0)+1);
    return headers.map((header,i)=>({ordinal:i+1,excel:excelPosition(i+1),header,
      duplicate:counts.get(header)>1,blank:header==="",
      whitespace:header!==header.trim(),definition:metadata.get(i+1)?.definition??"",usageNotes:metadata.get(i+1)?.usageNotes??""}));
  }
  function compileSearch(query,mode="partial",sensitive=false) {
    if(typeof query!=="string"||query.length>256)fail("Search must not exceed 256 characters");
    if(!query)return ()=>true;
    if(mode==="regex")fail("Regular-expression search remains gated until bounded execution is qualified");
    if(mode!=="exact"&&mode!=="partial")fail("Invalid search mode");
    const normalize=s=>sensitive?s:s.toLocaleLowerCase("en-US"), q=normalize(query);
    return s=>mode==="exact"?normalize(s)===q:normalize(s).includes(q);
  }
  function filterRows(rows,{query="",mode="partial",caseSensitive=false,scope="all",selectedOnly=false,selected=[]}={}) {
    const test=compileSearch(query,mode,caseSensitive),set=new Set(selected);
    if(!["all","header","definition","usageNotes"].includes(scope))fail("Unknown search scope");
    return rows.filter(row=>(!selectedOnly||set.has(row.ordinal))&&(scope==="all"?[row.header,row.definition,row.usageNotes].some(test):test(row[scope])));
  }
  function validateSelection(selected,width,{executionLimit=MATERIALIZE_TARGET}={}) {
    if(!Number.isInteger(width)||width<1||width>SOURCE_MAX)fail("Invalid source width");
    if(!Number.isInteger(executionLimit)||executionLimit<1||executionLimit>MATERIALIZE_TARGET)fail("Invalid engine ceiling");
    if(!Array.isArray(selected)||selected.length===0||selected.length>executionLimit)fail("Select 1–"+executionLimit+" source columns");
    const set=new Set();for(const x of selected){if(!Number.isInteger(x)||x<1||x>width||set.has(x))fail("Invalid or duplicate source position");set.add(x);}
    return [...selected];
  }
  function addSelection(current,add,width,executionLimit=MATERIALIZE_TARGET) {
    const merged=[...new Set([...current,...add])];
    return validateSelection(merged,width,{executionLimit});
  }
  function quote(v) {if(typeof v!=="string")fail("Non-text dictionary cell");return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
  function* dictionaryRecords(headers,metadata=new Map(),blank=false) {
    validateHeaders(headers);yield FORMAT.join(",")+"\r\n";
    for(let i=0;i<headers.length;i++){
      const m=blank?{}:metadata.get(i+1)||{};
      yield [headers[i],m.definition??"",m.usageNotes??""].map(quote).join(",")+"\r\n";
    }
  }
  // Logical CSV record parser; bounded payload and existing engine field limit supplied
  // explicitly by host. No silent trimming, coercion or truncation.
  function parseDictionary(text,{cellByteLimit,maxTextBytes=64*1024*1024}={}) {
    if(!Number.isInteger(cellByteLimit)||cellByteLimit<=0)fail("Host must supply qualified cell-byte limit");
    if(typeof text!=="string"||enc.encode(text).length>maxTextBytes)fail("Dictionary exceeds import bound");
    if(text.charCodeAt(0)===0xfeff)text=text.slice(1);
    const rows=[];let row=[],field="",mode=0,recordStarted=false;
    const endField=()=>{if(enc.encode(field).length>cellByteLimit)fail("Dictionary cell exceeds existing DS byte limit");row.push(field);field="";mode=0;if(row.length>3)fail("Dictionary must contain exactly three fields");};
    const endRow=()=>{endField();if(row.length!==3)fail("Dictionary must contain exactly three fields per logical record");rows.push(row);row=[];recordStarted=false;if(rows.length>SOURCE_MAX+1)fail("Dictionary exceeds source-column bound");};
    for(let i=0;i<text.length;i++){
      const c=text[i];recordStarted=true;
      if(mode===2){if(c==='"')mode=3;else field+=c;continue;}
      if(mode===3&&c==='"'){field+='"';mode=2;continue;}
      if(c===','){endField();continue;}
      if(c==='\n'||c==='\r'){if(c==='\r'){if(text[i+1]!=='\n')fail("Bare CR outside quotes");i++;}endRow();continue;}
      if(mode===3)fail("Unexpected character after quoted field");
      if(c==='"'){if(mode!==0)fail("Unexpected quote");mode=2;continue;}
      mode=1;field+=c;
    }
    if(mode===2)fail("Unclosed quoted dictionary cell");
    if(recordStarted||row.length||field.length||mode!==0)endRow();
    if(!rows.length||FORMAT.some((h,i)=>rows[0][i]!==h))fail("Expected header Header,Definition,Usage Notes");
    return rows.slice(1).map(([header,definition,usageNotes],i)=>({entry:i+1,header,definition,usageNotes}));
  }
  function previewImport(headers,entries,existing=new Map(),manual=new Map(),exclusions=new Set()) {
    validateHeaders(headers);const byName=new Map(),seen=new Set(),out=[];
    headers.forEach((h,i)=>{if(!byName.has(h))byName.set(h,[]);byName.get(h).push(i+1)});
    const entryCounts=new Map();for(const e of entries)entryCounts.set(e.header,(entryCounts.get(e.header)||0)+1);
    for(const e of entries){
      const candidates=byName.get(e.header)||[];
      if(exclusions.has(e.entry)){out.push({...e,status:"excluded"});continue;}
      let ordinal=manual.get(e.entry);
      if(ordinal!==undefined&&!candidates.includes(ordinal))fail("Explicit mapping does not match exact source header");
      if(ordinal===undefined&&candidates.length===1&&e.header!==""&&entryCounts.get(e.header)===1)ordinal=candidates[0];
      if(ordinal===undefined){out.push({...e,status:candidates.length?"ambiguous":"unmatched",candidates});continue;}
      if(seen.has(ordinal))fail("Conflicting duplicate assignment to source position "+ordinal);
      seen.add(ordinal);const previous=existing.get(ordinal)||{definition:"",usageNotes:""};
      const proposed={definition:e.definition||previous.definition||"",usageNotes:e.usageNotes||previous.usageNotes||""};
      const status=proposed.definition===(previous.definition||"")&&proposed.usageNotes===(previous.usageNotes||"")?"unchanged":"changed";
      out.push({...e,status,ordinal,previous,proposed});
    }return out;
  }
  function commitPreview(preview,existing=new Map()) {
    if(preview.some(x=>!["excluded","changed","unchanged"].includes(x.status)))fail("Resolve or explicitly exclude every unmatched or ambiguous dictionary entry");
    const next=new Map(existing);for(const e of preview)if(e.status!=="excluded")next.set(e.ordinal,{...e.proposed});return next;
  }
  return {SOURCE_MAX,MATERIALIZE_TARGET,LEGACY_ENGINE_MAX,PREVIEW_MAX,FORMAT,certifierId,projectId,environment,certificateFields,snapshotJson,sessionRecord,cacheSession,verifiedSession,sha256,receiptEvidence,excelPosition,headerInventory,compileSearch,filterRows,validateSelection,addSelection,dictionaryRecords,parseDictionary,previewImport,commitPreview};
});
