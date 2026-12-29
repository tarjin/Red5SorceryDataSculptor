let ds71FinalizeMaterialization=()=>{},ds72FinalizeFilterMask=()=>{},ds75FinalizeCombineMasks=()=>{},ds78FinalizeBuildCsv=()=>{};
let ds71FinalizeSuitcaseFiles=()=>{},ds71SyncSuitcaseFiles=()=>{};
// Build 70 plan and local HELP renderer. Existing native operation kernels remain unchanged.
let ds70Cancel=false,ds70AuthorizedRun=false;
function ds70Compose(files,core){
  if(!files.length)return {text:"",model:null,positions:[]};
  const main=[],procedures=[],subprocedures=[],positions=[],used=new Set();
  const unique=n=>{let r=n,i=2;while(used.has(core.key(r))){const t=" ("+(i++)+")";r=n.slice(0,120-t.length).trimEnd()+t}used.add(core.key(r));return r};
  for(let fi=0;fi<files.length;fi++){
    const {model}=files[fi],renames=new Map();
    for(const p of [...model.procedures,...model.subprocedures])renames.set(core.key(p.name),unique(p.name));
    for(const n of model.main){
      const p=model.procedures.find(q=>core.key(q.name)===core.key(n)),name=renames.get(core.key(n));
      main.push(name);procedures.push({...p,name,calls:p.calls.map(c=>renames.get(core.key(c)))});
      for(const c of p.calls){const j=model.subprocedures.find(x=>core.key(x.name)===core.key(c));subprocedures.push({...j,name:renames.get(core.key(c))});positions.push({file:fi,filename:files[fi].filename,original:j.name,master:p.name});}
    }
  }
  const text=files.length===1?files[0].text:core.serialize({main,procedures,subprocedures});
  if(new TextEncoder().encode(text).length>core.LIMIT)throw Error("Combined workflow exceeds the 1 MiB language limit");
  return {text,model:core.parse(text),positions};
}
function ds70HelpHtml(e){
 const E=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const keyValues=Object.entries(e.identification).map(([k,v])=>"<dt>"+E(k)+"</dt><dd>"+E(v)+"</dd>").join("");
 const checks=Object.entries(e.checks).map(([k,v])=>"<tr><th scope='row'>"+E(k)+"</th><td>"+E(v)+"</td></tr>").join("");
 const block=(title,value)=>"<details><summary>"+E(title)+"</summary><pre>"+E(value||"Not available")+"</pre></details>";
 return "<!doctype html><html lang='en'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Data Sculptor — HELP</title><style>body{font:16px system-ui;background:#141218;color:#f0eaf7;margin:0}main{max-width:900px;margin:auto;padding:24px}h1,h2,summary{color:#c4a0ff}dl{display:grid;grid-template-columns:minmax(130px,1fr) 2fr;gap:8px}dt,th{text-align:left;color:#c4a0ff}dd{margin:0;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #544764}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#211d28;padding:12px}details{border:1px solid #544764;padding:12px;margin:12px 0}footer{margin-top:24px}</style><main><h1>Data Sculptor — HELP</h1><p>Execution halted</p><dl>"+keyValues+"</dl><h2>Diagnostic checklist</h2><table>"+checks+"</table><h2>Failure details</h2><pre>"+E(e.error)+"</pre><h2>Execution outcome</h2><pre>"+E(e.outcome)+"</pre>"+block("DS-STEPS",e.steps)+block("Execution Console",e.log)+block("Performance Console",e.perf)+"<h2>AI Assistance</h2><p>Review this report for sensitive information before providing it to an AI of your choice. Nothing is transmitted automatically.</p><pre>Please review this Red5Sorcery Data Sculptor HELP report. Explain why the Work Order failed, what has been preserved and what steps I should take to resolve the problem. Distinguish confirmed findings from possible causes.</pre><footer>Powered by Red5Sorcery Data Sculptor</footer></main></html>";
}

/* Injected once inside the frozen CP042 runtime closure. Existing engine functions
   remain private; this adapter never interprets source text as JavaScript. */
const ds30 = ds30Core();
const ds30WorkflowRefs = new WeakSet();
const ds70NativeChoose=cp029Choose,ds70NativeTransformChoose=cp031Choose;
cp029Choose=(...a)=>ds70AuthorizedRun?Promise.resolve(true):ds70NativeChoose(...a);
cp031Choose=(...a)=>ds70AuthorizedRun?Promise.resolve(true):ds70NativeTransformChoose(...a);
let ds30ManualStart=()=>{},ds30ManualSuccess=()=>{},ds69NativeProgress=()=>{},ds69RefreshGate=()=>{};
function ds69SessionReady(){return !!globalThis.DS47UI?.isActive(suitcase);}

let ds31WorkspaceChanged=()=>{},ds31ImportedRun=()=>false,ds31ManualStart=()=>{},ds31ManualSuccess=()=>{},ds31ManualAvailable=()=>false;
// Presentation only: the existing DS-WORKFLOW parser remains the sole validator.
// Preserve every original character (including whitespace, escaped quotes and
// doubled closing braces). Never interpret imported text as HTML.
function ds30PreviewTokens(text) {
  const structure=new Set(["REQUIRES","BEGIN","END","PROCEDURE","SUBPROCEDURE","MASTER","WORK","ORDER"]);
  const commands=new Set(["FILE","CALL","EXECUTE","SOURCE","STORE","KEEP","COLUMN","MATERIALIZE","USE","NORMALIZE","DATETIME","USING","TRIM","MERGE","SPLIT","CALCULATE","COLUMNS","CONFIGURATION","REPLACE","VALUES","SHA256","WHITESPACE","PRESERVE","LEADING","TRAILING","BOTH","DESCRIBE","GROUP","BY","REPORT","DISTRIBUTION","SETTINGS","GENERATE","FILTER","TEXT","NUMERIC","BLANK","EXCEPTION","COMBINE","MASKS","APPLY","OUTPUT","BUILD","CSV","EQUALS","NOT_EQUALS","CONTAINS","NOT_CONTAINS","STARTS_WITH","ENDS_WITH","NOT_STARTS_WITH","NOT_ENDS_WITH","GREATER_THAN","AT_LEAST","LESS_THAN","AT_MOST","BETWEEN","AFTER","BEFORE","ON_OR_AFTER","ON_OR_BEFORE","IS_EMPTY","IS_NOT_EMPTY","IS_BLANK","IS_NOT_BLANK","IS_CODE","AND","OR","NOT","AND_NOT","XOR","CASE","SENSITIVE","INSENSITIVE","FROM","THROUGH"]);
  const modifiers=new Set(["AS","ALL","AUTOMATIC","PREFER","DMY","MDY","FORMAT","EXCEL"]);
  // Scan individual lexical starts; skip quotes/comments as a whole so their
  // contents can never be styled as commands or numbers.
  const starts=/[{';]|[A-Za-z0-9_]+/g;
  const tokens=[];let cursor=0,match;
  while((match=starts.exec(text))!==null){
    const start=match.index,raw=match[0];
    if(start>cursor)tokens.push(["plain",text.slice(cursor,start)]);
    let end=starts.lastIndex,kind="plain";
    if(raw==="{"||raw==="'"){
      const delimiter=raw==="{"?"}":"'";
      kind=raw==="{"?"comment":"string";
      while(end<text.length){
        const next=text.indexOf(delimiter,end);
        if(next<0){end=text.length;break;}
        end=next+1;
        if(text[end]===delimiter){end++;continue;}
        break;
      }
      starts.lastIndex=end;
    }else if(raw===";")kind="punctuation";
    else {
      const word=raw.toUpperCase();
      kind=structure.has(word)?"structure":commands.has(word)?"command":modifiers.has(word)?"modifier":/^[0-9]+$/.test(raw)?"number":"plain";
    }
    tokens.push([kind,text.slice(start,end)]);
    cursor=end;
  }
  if(cursor<text.length)tokens.push(["plain",text.slice(cursor)]);
  return tokens;
}
const ds30PreviewCache=new WeakMap();
function ds30PaintPreview(out,text,diagnostic=false){
  const cached=ds30PreviewCache.get(out);
  if(cached&&cached.text===text&&cached.diagnostic===diagnostic)return;
  const fragment=document.createDocumentFragment();
  for(const [kind,value] of diagnostic?[["diagnostic",text]]:ds30PreviewTokens(text)){
    if(kind==="plain"){fragment.append(document.createTextNode(value));continue;}
    const span=document.createElement("span");
    span.className="ds30-token-"+kind;
    span.textContent=value;
    fragment.append(span);
  }
  out.replaceChildren(fragment);
  ds30PreviewCache.set(out,{text,diagnostic});
}
// Console presentation: no changes to appendLog, dsPerfRender, copy handlers,
// retained report arrays, engine clocks, governed files, or execution authorization.
const ds30ConsoleColors=Object.freeze({
  timestamp:"#a69ab6",structure:"#d7b6ff",label:"#d7b6ff",info:"#a5ceff",
  success:"#91eed9",warning:"#ffd28b",error:"#ffc2cb",number:"#a5ceff",
  string:"#ffd28b",muted:"#aebfb4"
});
function ds30ConsoleStatus(word){
  const status=word.trim().toUpperCase();
  if(/^(?:SUCCESS|PASS|PASSED|COMMITTED|PUBLISHED|REUSED|READY|COMPLETED)$/.test(status))return "success";
  if(/^(?:FAIL|FAILED|FAILURE|ERROR|REFUSED|DENIED|FATAL)$/.test(status))return "error";
  if(/^(?:WARN|WARNING|CANCEL|CANCELLED|CANCELED|INCOMPLETE|DEPRECATED|SKIPPED)$/.test(status))return "warning";
  if(/^(?:INFO|RUNNING|STARTED|DEBUG|TRACE)$/.test(status))return "info";
  return null;
}
function ds30ConsoleTokens(text,mode){
  const tokens=[];
  const put=(kind,value)=>{
    if(!value)return;
    const prior=tokens[tokens.length-1];
    if(prior?.[0]===kind)prior[1]+=value;else tokens.push([kind,value]);
  };
  function body(value){
    // Recognize complete status words and quantities, not digits embedded in
    // filenames, version strings or UUIDs. Negative outcome phrases take
    // precedence; the colour is a lexical cue, never an execution verdict.
    const pattern=/\b(?:no (?:PASS|SUCCESS) claimed|no Run invoked|NOT (?:COMMITTED|PUBLISHED|SUCCESSFUL))\b|\b(?:PASS|PASSED|SUCCESS|COMMITTED|PUBLISHED|REUSED|COMPLETED|FAIL|FAILED|FAILURE|ERROR|REFUSED|DENIED|FATAL|WARN|WARNING|CANCELLED|CANCELED|INCOMPLETE|DEPRECATED|SKIPPED)\b|(?<![\w.\-])[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[eE][+-]?\d+)?(?:[ \t]*(?:MiB\/s|GiB\/s|KiB\/s|GiB|MiB|KiB|bytes?|rows?|columns?|ms|s|%))?(?![\w.\-])/g;
    let end=0;
    for(const m of value.matchAll(pattern)){
      put("plain",value.slice(end,m.index));
      const part=m[0];
      const kind=/^(?:no |NOT )/.test(part)?"warning":ds30ConsoleStatus(part)||"number";
      put(kind,part);end=m.index+part.length;
    }
    put("plain",value.slice(end));
  }
  // Split by LF but preserve the delimiter and any CR exactly.
  const lines=text.split("\n");
  for(let i=0;i<lines.length;i++){
    const original=lines[i],cr=original.endsWith("\r")?"\r":"";
    let line=cr?original.slice(0,-1):original;
    const stamp=line.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z(?=\s|$)/);
    if(stamp){put("timestamp",stamp[0]);line=line.slice(stamp[0].length);}
    if(mode==="execution"){
      const tag=line.match(/^([ \t]*)(\[([^\]\r\n]+)\])/);
      if(tag){put("plain",tag[1]);put(ds30ConsoleStatus(tag[3])||"label",tag[2]);line=line.slice(tag[0].length);}
      body(line);
    }else if(stamp){
      const result=line.match(/(\s·\s)([A-Za-z]+)$/);
      const kind=result&&ds30ConsoleStatus(result[2]);
      if(kind){put("plain",line.slice(0,result.index)+result[1]);put(kind,result[2]);}
      else body(line);
    }else if(/^(?:MEMORY|PROCESSING|PHASE WALL TIMES(?: \([^)]*\))?)$/.test(line)){
      put("structure",line);
    }else if(/^=+$/.test(line)){
      put("muted",line);
    }else {
      const field=line.match(/^([^:\r\n]{1,140})(:)([ \t]*)(.*)$/);
      if(field){
        put("label",field[1]);put("plain",field[2]+field[3]);
        if(field[1]==="Source")put("string",field[4]);
        else if(/^(?:Unavailable|N\/A|Not available|Not measured)$/i.test(field[4]))put("muted",field[4]);
        else body(field[4]);
      }else if(line==="No completed operations yet.")put("muted",line);
      else body(line);
    }
    put("plain",cr+(i<lines.length-1?"\n":""));
  }
  return tokens;
}
function ds30ConsolePaletteCss(scope=""){
  return Object.entries(ds30ConsoleColors).map(([kind,color])=>scope+".ds30-log-"+kind+"{color:"+color+";"+(["structure","label","success","warning","error"].includes(kind)?"font-weight:600;":"")+"}").join("\n");
}
function ds30ConsolePaint(out,text,mode){
  const fragment=document.createDocumentFragment();
  for(const [kind,value] of ds30ConsoleTokens(text,mode)){
    if(kind==="plain"){fragment.append(document.createTextNode(value));continue;}
    const span=document.createElement("span");span.className="ds30-log-"+kind;span.textContent=value;fragment.append(span);
  }
  out.replaceChildren(fragment);
}
function ds30ConsoleEscape(text){
  return String(text).replace(/[&<>"'\r]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","\r":"&#13;"}[ch]));
}
function ds30ConsoleReportHtml(text,mode,exportedUtc){
  const title=mode==="performance"?"Performance Console":"Execution Console";
  const body=ds30ConsoleTokens(text,mode).map(([kind,value])=>kind==="plain"?ds30ConsoleEscape(value):'<span class="ds30-log-'+kind+'">'+ds30ConsoleEscape(value)+'</span>').join("");
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>Data Sculptor · '+title+'</title><style>'+
    'html{color-scheme:dark;background:#0b0910;color:#eee8f4;font:14px/1.5 "Segoe UI",system-ui,sans-serif}body{margin:24px}main{max-width:1400px;margin:auto}header{border-bottom:1px solid #544764;padding:0 0 14px;margin:0 0 16px}.brand{margin:0;color:#c4a0ff;font-size:12px;font-weight:700;letter-spacing:.08em}h1{font-size:26px;margin:3px 0}p.meta{color:#c3b7d5;margin:4px 0}pre{margin:0;padding:16px;border:1px solid #544764;border-radius:8px;background:#15121d;color:#eee8f4;font:13px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:4;user-select:text}code{font:inherit}'+
    ds30ConsolePaletteCss()+'</style></head><body><main><header><p class="brand">RED5SORCERY DATA SCULPTOR</p><h1>'+title+'</h1><p class="meta">CP042 · Build 35 · Exported '+ds30ConsoleEscape(exportedUtc)+'</p><p class="meta">Retained console contents · UTC · newest first</p></header><pre id="console-report"><code>'+body+'</code></pre></main></body></html>';
}
function ds30ConsoleDownload(out,mode,status){
  try{
    const stamp=new Date().toISOString();
    const text=out.textContent; // snapshot at the explicit export click
    const kind=mode==="performance"?"Performance":"Execution";
    const filename="DS_"+kind+"_Console_Build31_"+stamp.replace(/[-:.]/g,"")+".html";
    const href=URL.createObjectURL(new Blob([ds30ConsoleReportHtml(text,mode,stamp)],{type:"text/html;charset=utf-8"}));
    const a=document.createElement("a");a.href=href;a.download=filename;document.body.append(a);
    try{a.click();}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);}
    status.textContent="HTML export requested: "+filename;
  }catch(e){status.textContent="HTML export refused: "+e.message;}
}
function ds30InstallConsolePresentation(){
  // Modern browsers support MutationObserver. If the console is absent or
  // this is a compatibility harness, leave the original console unchanged.
  if(typeof MutationObserver!=="function")return;
  const configs=[
    {mode:"execution",outId:"log",copyId:"executionCopy"},
    {mode:"performance",outId:"perfLog",copyId:"perfCopy"}
  ];
  const style=document.createElement("style");
  style.textContent=ds30ConsolePaletteCss("#log ")+ds30ConsolePaletteCss("#perfLog ");
  document.body.append(style);
  for(const {mode,outId,copyId} of configs){
    const out=document.getElementById(outId),copy=document.getElementById(copyId);
    if(!out||!copy||!copy.parentElement)continue;
    const details=out.closest("details");if(!details)continue;
    const id="ds30-"+mode+"-export-html";
    if(document.getElementById(id))continue;
    const button=document.createElement("button");button.type="button";button.id=id;
    button.textContent="Export as HTML";button.setAttribute("aria-label","Export "+mode+" console as HTML");
    button.style.marginLeft="8px";button.disabled=!!copy.disabled;
    const status=document.createElement("span");status.className="small muted";status.id=id+"-status";status.setAttribute("role","status");status.style.marginLeft="8px";
    copy.parentElement.insertBefore(button,copy.nextSibling);copy.parentElement.insertBefore(status,button.nextSibling);
    button.onclick=()=>{if(!copy.disabled)ds30ConsoleDownload(out,mode,status);};
    let dirty=true,pending=false;
    const frame=typeof requestAnimationFrame==="function"?requestAnimationFrame:cb=>setTimeout(cb,0);
    function sync(){
      button.disabled=!!copy.disabled;
      // No tokenization while the console is collapsed; only paint on a
      // UI frame, coalescing multiple updates from the existing renderers.
      if(!details.open||pending||!dirty)return;
      pending=true;
      frame(()=>{
        pending=false;if(!details.open||!dirty)return;
        const text=out.textContent,top=out.scrollTop,left=out.scrollLeft;
        dirty=false;
        observer.disconnect();
        try{ds30ConsolePaint(out,text,mode);out.scrollTop=top;out.scrollLeft=left;}
        finally{observe();}
      });
    }
    const observer=new MutationObserver(records=>{
      if(records.some(r=>r.target!==copy))dirty=true;
      sync();
    });
    function observe(){
      observer.observe(out,{childList:true,characterData:true,subtree:true});
      observer.observe(copy,{attributes:true,attributeFilter:["disabled"]});
    }
    observe();details.addEventListener("toggle",sync);sync();
  }
}

function ds30Install() {
  const panel = document.createElement("section");
  panel.id = "ds30-workflow";
  panel.setAttribute("aria-label","Workflow");
  panel.style.cssText="border:1px solid #544764;border-radius:10px;margin:12px 18px;padding:14px;background:var(--panel,#17131f);";
  panel.innerHTML=`
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <h2 style="margin:0;font-size:19px">Workflow</h2>
      <a id="ds30-ai-assistance" href="ai/" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;color:#a7f3df;background:#163b38;border:1px solid #49ad9e;border-radius:7px;padding:8px 13px;text-decoration:none;font-weight:600"><span aria-hidden="true" style="color:#75e6cc">✦</span> AI Assistance</a>
      <div style="min-width:0;flex:1"><strong style="color:#a7f3df">Create workflows with the help of your AI of choice.</strong><div class="small muted">Author anywhere. Execute locally.</div></div>
    </div>
    <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)">
      <div role="group" aria-label="Workflow file actions" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <button type="button" id="ds30-open" class="primary">Open Workflow Files</button>
        <button type="button" id="ds70-add" hidden>Add Workflow Files</button>
        <button type="button" id="ds30-view" style="border-color:#a78bfa">View Workflow</button>
        <button type="button" id="ds30-export">Export Workflow</button>
        <button type="button" id="ds30-run" class="primary" hidden disabled>Run Workflow</button>
      </div>
      <input type="file" id="ds30-file" accept=".dsworkflow,.txt,text/plain" multiple hidden>
    </div>
    <p id="ds71-open-hint" style="margin:12px 0 0;color:#e2d8f0;font-weight:600">Open a workflow &nbsp;→&nbsp; Run Workflow</p>
    <p id="ds71-rerun-status" class="small muted" role="status" hidden></p>
    <div id="ds30-drop" tabindex="0" role="button" aria-label="Open or drop a workflow file" style="margin-top:12px;border:2px dashed #9c86b8;border-radius:8px;min-height:112px;box-sizing:border-box;padding:20px;display:flex;align-items:center;justify-content:center;background:rgba(156,134,184,.035);text-align:center;cursor:pointer">Drop a .dsworkflow file here</div>
    <p id="ds30-status" role="status" aria-live="polite" class="small" style="margin:8px 0 0">Certify a Personal Suitcase before opening, running or editing a Workflow.</p>
    <section id="ds69-monitor" hidden tabindex="-1" aria-labelledby="ds69-monitor-title" style="margin-top:14px;padding:18px;border:1px solid #786391;border-radius:10px;background:#18131f;overflow-wrap:anywhere">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <h3 id="ds69-monitor-title" style="margin:0;font-size:21px">Running Workflow</h3>
        <strong id="ds69-monitor-state" role="status" style="color:#c4a0ff">In progress</strong>
      </div>
      <p id="ds69-monitor-target" class="small muted" style="margin:6px 0 14px"></p>
      <div id="ds71-monitor-count-row" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <span id="ds69-monitor-label" class="small muted">Work Orders completed</span><strong id="ds69-monitor-count"></strong>
      </div>
      <progress id="ds69-monitor-progress" aria-labelledby="ds69-monitor-label" max="1" value="0"></progress>
      <div id="ds71-monitor-phase-row" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <span id="ds69-current-label" class="small muted">Current phase</span><strong id="ds69-current-count"></strong>
      </div>
      <progress id="ds69-current-progress" aria-labelledby="ds69-current-label" max="1"></progress>
      <div class="ds69-metrics">
        <div><span class="small muted">Elapsed time</span><div id="ds69-monitor-time" style="font-size:26px;font-weight:700;font-variant-numeric:tabular-nums">00:00:00</div></div>
        <div id="ds69-current-step-metric"><span class="small muted">Current step</span><div id="ds69-monitor-current" style="font-weight:600"></div></div>
      </div>
      <ol id="ds71-monitor-stages" class="ds69-steps" aria-label="Workflow execution stages">
        <li><span>Check certified Suitcase and required files</span><strong id="ds69-check-state"></strong></li>
        <li><span id="ds69-work-name"></span><strong id="ds69-work-state"></strong></li>
      </ol>
      <p id="ds69-monitor-detail" class="small muted" style="margin:10px 0 0"></p>
      <p id="ds69-monitor-error" role="alert" hidden style="margin:10px 0 0;color:#ffc2cb"></p>
      <div id="ds70-monitor-list" aria-label="Work Order outcomes" style="margin-top:12px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button id="ds70-cancel" type="button" hidden>Cancel Immediately</button>
        <button id="ds70-stop" type="button" hidden>Stop After Current Work Order Completes</button>
        <button id="ds70-help" type="button" hidden>View Help</button>
      </div>
      <div id="ds71-result-actions" hidden style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)">
        <button id="ds71-result-directory" type="button" class="primary">View Directory</button>
      </div>
    </section>
    <section id="ds30-manual-result" hidden aria-label="Last GUI Work Order workflow" style="margin-top:14px;padding:16px;border:1px solid #49ad9e;border-radius:10px;background:#12332e;color:#e4fff4">
      <h3 style="margin:0 0 8px;color:#a7f3df">Last GUI Work Order</h3>
      <p id="ds30-manual-summary" role="status" style="margin:0 0 10px"></p>
      <div role="group" aria-label="Executed GUI workflow actions" style="display:flex;gap:10px;flex-wrap:wrap">
        <button type="button" id="ds30-manual-view">View Workflow</button>
        <button type="button" id="ds30-manual-export">Export Workflow</button>
      </div>
      <div id="ds30-manual-preview-box" hidden style="margin-top:10px">
        <pre id="ds30-manual-preview" class="ds30-code-preview" tabindex="0" role="region" aria-label="Executed GUI workflow (read only)" style="min-height:240px"></pre>
      </div>
    </section>
    <div id="ds30-loaded" hidden style="margin-top:12px">
      <div style="display:flex;justify-content:space-between;gap:8px"><strong>Execution Order</strong><span id="ds70-file-count"></span></div>
      <div id="ds70-queue" aria-label="Ordered workflow files"></div>
      <p id="ds70-validation" role="status" class="small"></p>
      <div style="margin-top:10px"><strong>Required Suitcase files</strong><ul id="ds30-dependencies" aria-label="Required Suitcase files" style="margin:4px 0 8px;padding-left:24px"></ul></div>
      <p id="ds30-plan" class="small cert-warn" hidden></p>
      
    </div>
    <div id="ds71-clear-row" hidden style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)" role="group" aria-label="Clear loaded workflow">
      <button type="button" id="ds30-unload" hidden>Clear Workflow</button>
    </div>
    <dialog id="ds30-workflow-viewer" aria-labelledby="ds30-viewer-title" style="width:min(1040px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);box-sizing:border-box;overflow:auto;padding:20px;border:1px solid #786391;border-radius:12px;background:var(--panel,#17131f);color:#eee8f4">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div><h2 id="ds30-viewer-title" style="margin:0;font-size:22px">View Workflow</h2><p id="ds30-viewer-filename" class="small muted" style="margin:4px 0;overflow-wrap:anywhere"></p></div>
        <button type="button" id="ds30-viewer-close" autofocus>Close</button>
      </div>
      <div role="group" aria-label="Workflow version" style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 8px">
        <button type="button" id="ds30-view-original" aria-pressed="true">Original Workflow</button>
        <button type="button" id="ds30-view-current" aria-pressed="false">Current Workflow</button>
      </div>
      <p id="ds30-viewer-description" class="small muted" style="margin:8px 0"></p>
      <pre id="ds30-preview" class="ds30-code-preview" tabindex="0" role="region" aria-label="Original workflow script (read only)" style="height:clamp(220px,54vh,620px);max-height:none;resize:vertical;white-space:pre;overflow-wrap:normal;font-size:14px"></pre>
      <pre id="ds30-current-preview" hidden class="ds30-code-preview" tabindex="0" role="region" aria-label="Current workflow script (read only)" style="height:clamp(220px,54vh,620px);max-height:none;resize:vertical;white-space:pre;overflow-wrap:normal;font-size:14px"></pre>
      <p id="ds30-viewer-error" hidden role="status" style="margin:8px 0;color:#ffc2cb;overflow-wrap:anywhere"></p>
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px">
        <button type="button" id="ds30-viewer-copy" class="primary">Copy Workflow</button>
        <p id="ds30-viewer-copy-status" role="status" aria-live="polite" class="small" style="margin:0"></p>
      </div>
    </dialog>`;
  const layout=document.querySelector(".layout");
  if(!layout)throw Error("Build 30 Workspace layout anchor missing");
  layout.before(panel);
  // Match required-state attention colors for Suitcase Purpose and Certifier ID; Project ID stays neutral.
  const purposeStyle=document.createElement("style");
  purposeStyle.textContent=`
    #ds30-workflow [hidden],#ds69-monitor[hidden],#ds69-monitor [hidden]{display:none!important}
    #ds69-monitor:focus-visible{outline:2px solid #c4a0ff;outline-offset:3px}
    :is(#ds69-monitor-progress,#ds69-current-progress){display:block;width:100%;height:12px;accent-color:#a78bfa;margin:8px 0 16px;border:0;border-radius:8px;overflow:hidden;background:#342943}
    :is(#ds69-monitor-progress,#ds69-current-progress)::-webkit-progress-bar{background:#342943;border-radius:8px}
    :is(#ds69-monitor-progress,#ds69-current-progress)::-webkit-progress-value{background:#a78bfa;border-radius:8px}
    #ds69-monitor[data-terminal="true"] #ds71-monitor-count-row{justify-content:flex-start!important;align-items:baseline;margin-bottom:12px;gap:12px!important}
    #ds69-monitor[data-terminal="true"] #ds69-monitor-count{font-size:22px}
    #ds69-monitor[data-terminal="true"] .ds69-metrics{margin-bottom:8px}
    #ds69-current-progress:indeterminate::-webkit-progress-bar{background:linear-gradient(90deg,#342943 0%,#a78bfa 45%,#342943 90%);background-size:220% 100%;animation:ds69Pulse 1.7s linear infinite}
    @keyframes ds69Pulse{from{background-position:160% 0}to{background-position:-60% 0}}
    @media(prefers-reduced-motion:reduce){#ds69-current-progress:indeterminate::-webkit-progress-bar{animation:none}}
    .ds69-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:12px;margin-bottom:12px}
    #ds70-monitor-list{max-width:100%;min-width:0;overflow-x:auto}
    #ds72-results-table{width:100%;min-width:560px;table-layout:fixed;border-collapse:collapse}
    #ds72-results-table .ds72-results-status{width:110px}
    #ds72-results-table .ds72-results-time{width:100px}
    #ds72-results-table .ds72-results-consoles{width:96px}
    #ds72-results-table .ds72-results-preview{width:134px}
    #ds72-results-table th,#ds72-results-table td{padding:11px 7px;border-top:1px solid var(--line);text-align:left;vertical-align:middle;overflow-wrap:anywhere}
    #ds72-results-table :is(th,td):first-child{padding-left:0}
    #ds72-results-table :is(th,td):last-child{padding-right:0}
    #ds72-results-table thead th{color:var(--muted);font-size:12px;font-weight:600;padding-top:8px;padding-bottom:8px}
    #ds72-results-table thead th:nth-child(3),#ds72-results-table .ds72-results-elapsed{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
    #ds72-results-table tbody th{font-weight:400}
    #ds72-results-table .ds72-results-name{font-weight:600;color:var(--text)}
    #ds72-results-table :is(.ds72-results-file,.ds72-results-output,.ds72-results-note){margin-top:3px}
    #ds72-results-table .ds72-results-state[data-state=completed]{color:#a7f3df}
    #ds72-results-table .ds72-results-state[data-state=running]{color:#d7b6ff}
    #ds72-results-table .ds72-results-state[data-state=failed]{color:#ffc2cb}
    #ds72-results-table .ds72-results-state:is([data-state=cancelled],[data-state=stopped]){color:#ffd28b}
    #ds72-results-table .ds72-results-state:is([data-state=pending],[data-state=not-executed]){color:var(--muted)}
    #ds72-results-table .ds72-results-action button{width:100%;box-sizing:border-box;white-space:normal;padding:8px 6px;text-align:center}
    #ds72-results-table .ds72-results-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
    .ds69-steps{list-style:none;margin:0;padding:0;border-top:1px solid #544764}
    .ds69-steps li{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 0;flex-wrap:wrap;border-bottom:1px solid #544764}
    .ds69-steps strong{white-space:nowrap;font-size:13px}
    .ds69-steps [data-state="completed"]{color:#a7f3df}
    .ds69-steps [data-state="running"]{color:#d7b6ff}
    .ds69-steps [data-state="failed"]{color:#ffc2cb}
    .ds69-steps [data-state="pending"]{color:#aaa0b8}
    #ds30-workflow-viewer::backdrop {background:rgba(0,0,0,.72);}
    #ds30-workflow-viewer textarea[hidden], #ds30-workflow-viewer [hidden] {display:none!important;}
    #ds30-workflow-viewer button[aria-pressed="true"] {background:#352547;border-color:#a78bfa;color:#fff;}
    :is(#cp040Purpose,#ds47Certifier)[aria-invalid="true"] { background:#2c2115; color:#fff0d1; border:2px solid #d9ad68; }
    :is(#cp040Purpose,#ds47Certifier)[aria-invalid="true"]::placeholder { color:#cbb48d; opacity:1; }
    :is(#cp040Purpose,#ds47Certifier)[aria-invalid="false"] { background:#132824; color:#e5fff6; border:2px solid #49ad9e; }
    #cp040Context label.field:has(:is(#cp040Purpose,#ds47Certifier)[aria-invalid="true"]) > span { color:#f4c981; }
    #cp040Context label.field:has(:is(#cp040Purpose,#ds47Certifier)[aria-invalid="false"]) > span { color:#a7f3df; }
    #cp040Context label.field:has(#ds47Certifier[aria-invalid="true"]) > #ds47Current { color:#f4c981; }
    #cp040Context label.field:has(#ds47Certifier[aria-invalid="false"]) > #ds47Current { color:#a7f3df; }
    :is(#cp040Purpose,#ds47Certifier)[aria-invalid="true"]:focus-visible { outline:2px solid #f4c981; outline-offset:2px; }
    :is(#cp040Purpose,#ds47Certifier)[aria-invalid="false"]:focus-visible { outline:2px solid #a7f3df; outline-offset:2px; }
  `;
  panel.append(purposeStyle);
  const previewStyle=document.createElement("style");
  previewStyle.textContent=`
    .ds30-code-preview { box-sizing:border-box; width:100%; min-height:150px; max-height:440px; overflow:auto; margin:8px 0 0; padding:12px; border:1px solid #544764; border-radius:7px; background:#15121d; color:#eee8f6; font:13px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace; white-space:pre-wrap; overflow-wrap:anywhere; tab-size:4; user-select:text; }
    .ds30-code-preview:focus-visible { outline:2px solid #a7f3df; outline-offset:2px; }
    .ds30-code-preview .ds30-token-structure { color:#d7b6ff; font-weight:600; }
    .ds30-code-preview .ds30-token-command { color:#91eed9; font-weight:600; }
    .ds30-code-preview .ds30-token-modifier { color:#a5ceff; }
    .ds30-code-preview .ds30-token-string { color:#ffd28b; }
    .ds30-code-preview .ds30-token-number { color:#a5ceff; }
    .ds30-code-preview .ds30-token-comment { color:#aebfb4; font-style:italic; }
    .ds30-code-preview .ds30-token-punctuation { color:#c3b7d5; }
    .ds30-code-preview .ds30-token-diagnostic { color:#ffc2cb; }
  `;
  panel.append(previewStyle);
  for(const b of document.querySelectorAll(".nav-coming"))if(/Master Script (Import|Export)/.test(b.textContent))b.remove();
  let manualResult=null;const executedSnapshots=new WeakMap();
  let invalidSessionCertificate=null;
  let loaded=null,busy=false,reading=false,choosing=false,certRequest=null,approval=null,validation=null,executionResult=null,executionStage="",serial=0,importError="",pendingFilename="";
  const el=id=>document.getElementById(id);
  const report=msg=>{el("ds30-status").textContent=msg;};
  // Presentation only. The two milestones are actual guarded preflight and
  // actual Work Order execution (including its retained Receipt). Never
  // simulate row progress or report success before the existing runner does.
  let monitor=null,monitorTimer=null,queue=[],appendFiles=false,planStatus=null,planEpoch=0;
  const clock69=ms=>{const sec=Math.max(0,Math.floor(ms/1000));return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,"0")).join(":");};
// Build 72 shared, read-only result navigation and direct execution telemetry.
// Bind physical artifact filenames at the successful attempt, never later aliases.
let ds72PreviewReturn=null,ds72DirectRun=null,ds72DirectTimer=null;
function ds72ResultBinding(target,f,store=f?.store,materialized=false){
  if(!f||f.result!=='SUCCESS'||!f.rid||!store)return null;
  const produced=materialized?f.cols:f.published;
  const outputs=Array.isArray(produced)?produced:[produced];
  // Only native row-aligned artifacts are supported by Preview Data.
  if(!outputs.length||!outputs.every(n=>typeof n==='string'&&/^__DS__(?:COL|COLM|MSK|MASK)__/.test(n)))return null;
  const inputs=materialized?[]:f.inputs||f.sourceCols||(f.sourceCol?[f.sourceCol]:[]);
  const chosen=[...new Set([...inputs,...outputs])];
  return {target,store,rid:f.rid,chosen,receipt:f.receipt};
}
function ds72PreviewMap(result){
  if(!result||result.target!==suitcase||!certified()||!ds34Available())throw Error('A certified, resolved Suitcase is required to preview this result.');
  const maps=ds34MapsGUI().filter(m=>m.store===result.store&&m.rid===result.rid);
  if(maps.length!==1)throw Error('The executed Store is no longer current.');
  const map=maps[0];ds34Core.validateSelection(result.chosen);
  if(!result.chosen.length||!result.chosen.every(n=>map.rows.some(row=>row[7]===n&&row[1]===map.rid&&(cp032IsCol(row)||cp032IsMask(row)))))throw Error('The executed input or output is no longer current. No newer version will be substituted.');
  return map;
}
function ds72PreviewProblem(result){try{ds72PreviewMap(result);return ''}catch(e){return e.message}}
async function ds72OpenPreview(result,{label,id,ready,back}){
  if(!ready())return;
  let map;try{map=ds72PreviewMap(result)}catch(e){render();return}
  clearTimeout(ds34State?.scrollTimer);ds34Cache.clear();
  const p=ds34State=ds34NewState();
  p.map=map.name;p.chosen=result.chosen.slice();p.expr='';p.status='Preparing read-only result preview…';
  const context={target:result.target,state:p,result,label,id,ready,back};
  ds72PreviewReturn=context;navigate('Preview Data');
  if(view!=='Preview Data'||ds34State!==p){ds72PreviewReturn=null;return}
  await ds34Run(p,'new');
  if(view==='Preview Data'&&ds72PreviewReturn===context){
    const b=document.getElementById(id);b?.parentElement?.scrollIntoView({block:'start',behavior:'instant'});b?.focus({preventScroll:true});
  }
}
function ds72WorkflowPreviewButton(node,note,result,key){
  const problem=result?ds72PreviewProblem(result):'';
  node.hidden=!result||!hasTerminalMonitor();node.disabled=!resultTargetReady()||!!problem;
  note.hidden=node.hidden||!problem;note.textContent=problem;node.title=problem||'Preview the exact governed result';
  node.onclick=()=>{
    const m=monitor;
    void ds72OpenPreview(result,{label:'Return to Workflow Results',id:'ds72-return-workflow-results',ready:()=>monitor===m&&resultTargetReady(),back:()=>{
      view='Workflow';selection=null;render();paintMonitor();update();
      const b=document.getElementById(key);b?.scrollIntoView({block:'center',behavior:'instant'});b?.focus({preventScroll:true});
    }});
  };
}
function ds72StartDirect(d){
  clearInterval(ds72DirectTimer);
  ds72DirectRun={draft:d,start:performance.now(),end:null,phase:'Verifying certified inputs and configuration',done:null,total:null,unit:null,outcome:'Running'};
  ds72DirectTimer=setInterval(ds72PaintDirect,100);ds72PaintDirect();
}
function ds72DirectTelemetry(phase,done,total,unit,detail){
  const m=ds72DirectRun;if(!m||m.end!==null)return;
  const measured=unit&&Number.isSafeInteger(Number(done))&&Number.isSafeInteger(Number(total))&&Number(total)>0&&Number(done)>=0&&Number(done)<=Number(total);
  Object.assign(m,{phase:String(phase),detail:detail||'',done:measured?Number(done):null,total:measured?Number(total):null,unit:measured?unit:null});ds72PaintDirect();
}
function ds72FinishDirect(ok,error=''){
  if(!ds72DirectRun)return;clearInterval(ds72DirectTimer);ds72DirectTimer=null;
  Object.assign(ds72DirectRun,{end:performance.now(),outcome:ok?'Completed':/cancel/i.test(error)?'Cancelled':'Stopped',phase:ok?'Governed output and Receipt retained':error||'Execution stopped',unit:null});ds72PaintDirect();
}
function ds72DirectMarkup(d){
  if(ds72DirectRun?.draft!==d)return '';
  return '<section id="ds72-direct-monitor" class="ds72-direct-monitor" aria-label="Work Order execution progress"><div class="ds72-row"><strong id="ds72-direct-state"></strong><span id="ds72-direct-time" class="small muted"></span></div><div class="ds72-row"><span id="ds72-direct-stage" role="status"></span><span id="ds72-direct-count" class="small"></span></div><progress id="ds72-direct-bar" aria-label="Current execution phase"></progress></section>';
}
function ds72PaintDirect(){
  const m=ds72DirectRun,box=document.getElementById('ds72-direct-monitor');if(!m||!box)return;
  const terminal=m.end!==null,bar=el('ds72-direct-bar');
  box.dataset.state=m.outcome.toLowerCase();box.setAttribute('aria-busy',String(!terminal));
  monitorText('ds72-direct-state',terminal?m.outcome:'Running Work Order');
  monitorText('ds72-direct-time','Elapsed time: '+clock69((m.end??performance.now())-m.start));
  monitorText('ds72-direct-stage',m.phase);bar.hidden=terminal;
  if(!terminal&&m.unit){bar.max=m.total;bar.value=m.done;monitorText('ds72-direct-count',m.done.toLocaleString()+' / '+m.total.toLocaleString()+' '+m.unit+' · '+(100*m.done/m.total).toFixed(1)+'%');}
  else{bar.max=1;bar.removeAttribute('value');monitorText('ds72-direct-count',terminal?'':'Working…');}
}

// One semantic table for all Work Order outcomes. The fixed columns
// preserve alignment even when a result/console is unavailable or names wrap.
function ds72ResultRows(m,list){
  const table=document.createElement('table');table.id='ds72-results-table';table.setAttribute('aria-label','Work Order results');
  const group=document.createElement('colgroup');
  for(const key of ['work','status','time','consoles','preview']){const col=document.createElement('col');col.className='ds72-results-'+key;group.append(col)}
  const head=document.createElement('thead'),headers=document.createElement('tr');
  for(const [label,action] of [['Work Order',false],['Status',false],['Elapsed time',false],['Consoles',true],['Preview Result',true]]){
    const th=document.createElement('th');th.scope='col';
    if(action){const span=document.createElement('span');span.className='ds72-results-sr';span.textContent=label;th.append(span)}else th.textContent=label;
    headers.append(th);
  }
  head.append(headers);
  const body=document.createElement('tbody');
  const rows=m.items.map((it,i)=>{
    const row=document.createElement('tr'),work=document.createElement('th');work.scope='row';
    const n=document.createElement('div'),file=document.createElement('div'),output=document.createElement('div'),note=document.createElement('div');
    n.className='ds72-results-name';n.textContent=it.job.name;
    file.className='small muted ds72-results-file';file.textContent=it.position.filename;
    output.className='small muted ds72-results-output';output.hidden=true;
    note.id=m.multi?'ds72-multi-note-'+i:'ds72-single-note';note.className='small muted ds72-results-note';note.hidden=true;
    work.append(n,file,output,note);
    const status=document.createElement('td'),v=document.createElement('strong');v.className='ds72-results-state';status.append(v);
    const time=document.createElement('td');time.className='ds72-results-elapsed';
    const consoleCell=document.createElement('td'),b=document.createElement('button');consoleCell.className='ds72-results-action';
    b.type='button';b.textContent='Consoles';b.hidden=true;
    b.setAttribute('aria-label','Consoles for '+it.job.name);
    b.onclick=()=>{
      const d=document.createElement('dialog'),pre=document.createElement('pre'),close=document.createElement('button');
      pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-width:75vw;max-height:60vh;overflow:auto';
      pre.textContent='Execution Console\n'+(it.log||'Not retained')+'\n\nPerformance Console\n'+(it.perf||'Not retained');close.textContent='Close';close.onclick=()=>d.close();d.addEventListener('close',()=>d.remove());d.append(pre,close);document.body.append(d);d.showModal();
    };
    consoleCell.append(b);
    const previewCell=document.createElement('td'),preview=document.createElement('button');previewCell.className='ds72-results-action';
    preview.type='button';preview.id=m.multi?'ds72-multi-preview-'+i:'ds72-single-preview';preview.textContent='Preview Result';preview.hidden=true;
    preview.setAttribute('aria-label','Preview Result for '+it.job.name);
    preview.setAttribute('aria-describedby',note.id);previewCell.append(preview);
    row.append(work,status,time,consoleCell,previewCell);body.append(row);
    return {n,file,v,b,preview,note,time,output};
  });
  table.append(group,head,body);list.replaceChildren(table);return rows;
}
function ds72PaintResults(m){
  if(!m.rows)m.rows=ds72ResultRows(m,el('ds70-monitor-list'));
  for(let i=0;i<m.items.length;i++)ds72PaintResultRow(m,m.items[i],m.rows[i]);
}
function ds72PaintResultRow(m,it,row){
  // Single-file binding may resolve a unique name during preflight.
  if(row.n.textContent!==it.job.name){
    row.n.textContent=it.job.name;
    row.b.setAttribute('aria-label','Consoles for '+it.job.name);
    row.preview.setAttribute('aria-label','Preview Result for '+it.job.name);
  }

  if(row.v.textContent!==it.status)row.v.textContent=it.status;
  row.v.dataset.state=it.status.toLowerCase().replaceAll(' ','-');
  const elapsed=it.start!=null?clock69((it.end??performance.now())-it.start):'—';
  if(row.time.textContent!==elapsed)row.time.textContent=elapsed;
  const output=it.actualOutput?'Output: '+it.actualOutput:'';
  if(row.output.textContent!==output)row.output.textContent=output;
  row.output.hidden=!output;row.b.hidden=!it.log&&!it.perf;
  ds72WorkflowPreviewButton(row.preview,row.note,it.status==='Completed'?it.preview:null,row.preview.id);
}

  function resetMonitor(){
    clearInterval(monitorTimer);monitorTimer=null;monitor=null;ds70Cancel=false;el("ds71-result-actions").hidden=true;el("ds69-monitor").hidden=true;el("ds70-monitor-list").replaceChildren();el("ds70-help").hidden=true;el("ds70-cancel").hidden=true;el("ds70-stop").hidden=true;
  }
  function monitorText(id,text){const node=el(id);if(node.textContent!==text)node.textContent=text;}
  function monitorStep(id,status){
    const node=el(id);node.dataset.state=status;monitorText(id,({completed:"✓ Completed",running:"Running…",pending:"Pending",failed:"Failed"})[status]);
  }
  // Only engine-reported counters can establish a determinate phase.
  // The clock and indeterminate animation never fabricate completion.
  ds69NativeProgress=(p,phase,done,total,unit,detail)=>{
    ds72DirectTelemetry(phase,done,total,unit,detail);
    if(!monitor||monitor.phase!==1||monitor.end!==null||!busy)return;
    const measured=unit&&Number.isSafeInteger(Number(done))&&Number.isSafeInteger(Number(total))&&Number(total)>0&&Number(done)>=0&&Number(done)<=Number(total);
    monitor.telemetry={phase:String(phase),detail:detail||String(phase),done:measured?Number(done):null,total:measured?Number(total):null,unit:measured?unit:null};
    // Byte events are already throttled by the native worker. Paint them as
    // they arrive, so even short runs expose genuine intermediate counters.
    if(measured&&(unit==="source bytes"||unit==="SRID bytes"))paintMonitor();
  };
  function paintPhase(m,finished,failed){
    const bar=el("ds69-current-progress"),t=m.telemetry;
    const phase=finished?(failed?"Execution stopped":"Execution progress"):m.phase===0?"Verifying certified inputs and configuration":t?.phase||"Preparing governed Work Order";
    const measured=!finished&&m.phase===1&&t?.unit;
    monitorText("ds69-current-label",phase);
    if(finished){bar.max=1;bar.value=failed?0:1;monitorText("ds69-current-count",failed?"Stopped":"Complete");}
    else if(measured){
      bar.max=t.total;bar.value=t.done;
      const percent=(100*t.done/t.total).toFixed(1);
      monitorText("ds69-current-count",t.done.toLocaleString("en-US")+" / "+t.total.toLocaleString("en-US")+" "+t.unit+" · "+percent+"%");
    }else{bar.max=1;bar.removeAttribute("value");monitorText("ds69-current-count","Working…");}
  }
  const hasTerminalMonitor=()=>!!monitor&&monitor.workflow===loaded&&monitor.end!==null;
  const resultTargetReady=()=>hasTerminalMonitor()&&monitor.target===suitcase&&certified()&&!busy&&!reading&&!choosing&&!lock()&&validation?.phase!=="checking"&&(!monitor.multi||planStatus?.state!=="checking");
  function updateResultActions(){
    const terminal=hasTerminalMonitor(),available=resultTargetReady();
    el("ds71-result-actions").hidden=!terminal;
    el("ds71-result-directory").disabled=!available;
    if(monitor?.rows)for(let i=0;i<monitor.items.length;i++){
      const it=monitor.items[i],row=monitor.rows[i];ds72WorkflowPreviewButton(row.preview,row.note,it.status==="Completed"?it.preview:null,row.preview.id);
    }
  }
  function paintMonitorPresentation(m,finished){
    el("ds69-monitor").dataset.terminal=String(finished);
    for(const id of ["ds69-monitor-progress","ds69-current-progress","ds71-monitor-phase-row","ds69-current-step-metric"])el(id).hidden=finished;
    el("ds71-monitor-stages").hidden=finished;
    updateResultActions();
  }
  el("ds71-result-directory").onclick=()=>{if(resultTargetReady())navigate("Directory");};
  function paintMonitor(){
    if(!monitor||monitor.workflow!==loaded)return;
    if(monitor.multi)return paintMultiMonitor();
    const m=monitor,box=el("ds69-monitor"),finished=m.end!==null,failed=finished&&!!m.error;
    box.hidden=false;box.dataset.state=failed?"failed":finished?"completed":"running";
    box.setAttribute("aria-busy",String(!finished));
    monitorText("ds69-monitor-title",failed?"Workflow stopped":finished?"Workflow completed":"Running Workflow");
    monitorText("ds69-monitor-state",failed?"Failed":finished?"Completed":"In progress");
    el("ds69-monitor-state").style.color=failed?"#ffc2cb":finished?"#a7f3df":"#c4a0ff";
    monitorText("ds69-monitor-target",m.filename+" · "+m.suitcase);
    monitorText("ds69-monitor-time",clock69((m.end??performance.now())-m.start));
    const completed=m.phase;
    el("ds69-monitor-progress").value=completed===2?1:0;
    monitorText("ds69-monitor-count",(completed===2?1:0)+" of 1");
    paintPhase(m,finished,failed);
    monitorText("ds69-work-name",m.job.name);
    paintMonitorPresentation(m,finished);
    monitorText("ds69-monitor-current",completed===2?"All done":completed===0?"Checking required files":m.job.name);
    monitorStep("ds69-check-state",completed>=1?"completed":failed?"failed":"running");
    monitorStep("ds69-work-state",completed===2?"completed":completed===0?"pending":failed?"failed":"running");
    monitorText("ds69-monitor-detail",failed?"Execution stopped. See the diagnostic below.":finished?"Governed output and Receipt retained.":completed===0?"Verifying the certified inputs and configuration…":(m.telemetry?.detail||"Preparing governed Work Order…"));
    el("ds69-monitor-detail").style.color="";
    el("ds69-monitor-error").hidden=!failed;monitorText("ds69-monitor-error",m.error||"");
    ds72PaintResults(m);
  }
  function beginMonitor(job,r,target){
    resetMonitor();
    monitor={workflow:loaded,filename:loaded.filename,suitcase:target.name,target,job,r,start:performance.now(),end:null,phase:0,error:"",telemetry:null,items:[{job,position:loaded.positions[0],status:"Pending"}]};
    paintMonitor();
    monitorTimer=setInterval(paintMonitor,100);
  }
  function beginWorkOrder(){
    executionStage="Executing…";monitor.phase=1;const it=monitor.items[0];it.start=performance.now();it.status="Running";paintMonitor();update();
  }
  function finishMonitor(error){
    if(!monitor||monitor.end!==null)return;
    clearInterval(monitorTimer);monitorTimer=null;monitor.end=performance.now();
    monitor.error=error||"";if(!error)monitor.phase=2;
    const it=monitor.items[0];
    it.status=error?(it.start!=null?"Failed":"Not Executed"):"Completed";
    if(it.start!=null){
      it.end=monitor.end;it.log=el("log")?.textContent||"";it.perf=el("perfLog")?.textContent||"";
    }
    if(!error){
      it.preview=monitor.preview;
      if(monitor.job.buildCsv)it.actualOutput=executionResult?.source;
    }
    paintMonitor();
  }
  // No editor navigation or Suitcase changes during the async execution,
  // including the preflight interval before the engine takes its native lock.
  const navigationInert=new Map();
  function syncRunNavigation(){
    if(busy||validation?.phase==="checking"&&validation.runOnReady){
      for(const node of [document.querySelector(".sidebar"),el("chooseSuitcase"),el("cp040Context")]){
        if(!node)continue;
        if(!navigationInert.has(node))navigationInert.set(node,!!node.inert);
        node.inert=true;
      }
    }else{
      for(const [node,prior] of navigationInert)node.inert=prior;
      navigationInert.clear();
    }
  }
  // Workflow is a dedicated workspace. Navigate there for an explicitly
  // requested preview or full-run outcome, without changing draft contents.
  function focusWorkflowWorkspace(id){
    if(view!=="Workflow"){view="Workflow";selection=null;render();}
    el(id)?.scrollIntoView?.({block:"center",behavior:"smooth"});
  }
  // Called only from the existing materializer; never author from a later draft.
  // Presentation failures must not change engine success or its Receipt.
  ds30ManualStart=(r,s)=>{
    if(ds30WorkflowRefs.has(r))return;
    manualResult=null;
    const box=el("ds30-manual-preview-box");if(box)box.hidden=true;
    if(s.items.length!==1)manualResult={target:s.target,notice:"This GUI batch uses multiple source files. Build 31 can export an executable snapshot only for a single-source materialization."};
  };
  ds30ManualSuccess=(r,s,j)=>{
    if(s.items.length!==1||!j.result||j.facts?.result!=="SUCCESS"||!j.receipt)return;
    try{
      const a=j.auth.parsed, master=r.order.name, work=r.node.name;
      const text=ds30.serialize({main:[master],procedures:[{name:master,notes:r.order.notes||"",calls:[work]}],subprocedures:[{name:work,source:a.source,store:j.route.base?.store??a.storeAlias??a.source,notes:a.notes||"",columns:a.columns.map(c=>({ordinal:c.column,alias:c.alias}))}]});
      if(ds30WorkflowRefs.has(r)){
        const store=j.route.base?.store??a.storeAlias??a.source;
        const preview=ds72ResultBinding(s.target,{...j.facts,receipt:j.receipt},store,true);
        executedSnapshots.set(r,{text,store,preview});
        if(monitor&&!monitor.multi&&monitor.r===r&&busy)monitor.preview=preview;
        return;
      }
      manualResult={target:s.target,node:r.node,text,summary:master+" / "+work+" · "+a.source+" · Store and Receipt retained. This snapshot represents the executed Work Order, not later draft edits."};
    }catch(e){if(!ds30WorkflowRefs.has(r))manualResult={target:s.target,notice:"Materialization succeeded, but its workflow cannot be represented: "+e.message};}
  };
  ds31ManualStart=r=>{if(ds30WorkflowRefs.has(r))return;manualResult=null;const box=el("ds30-manual-preview-box");if(box)box.hidden=true;};
  ds31ManualSuccess=(r,model,facts,target)=>{
    if(facts.result!=="SUCCESS"||!facts.receipt)return;
    if(ds30WorkflowRefs.has(r)){
      if(monitor&&!monitor.multi&&monitor.r===r&&busy)monitor.preview=ds72ResultBinding(target,facts);
      return;
    }
    try{
      const master=r.order.name,work=model.name;
      const text=ds30.serialize({main:[master],procedures:[{name:master,notes:r.order.notes||"",calls:[work]}],subprocedures:[model.mask||model.buildCsv||model.frequency||model.describe||model.replace||model.shape?model:{...model,normalize:true}]});
      manualResult={target,node:r.node,text,summary:master+" / "+work+" · "+(model.shape?model.outputs.join(", ")+" · Governed COLs, SMAP and Receipt retained.":model.describe?model.output+" · Describe Column report and Receipt retained.":model.frequency?model.output+" · Frequency distribution and Receipt retained.":model.buildCsv?model.output+" · CSV and Receipt retained.":model.column+" → "+model.output+" · "+(model.mask?"MASK":"COL")+", SMAP and Receipt retained.")};
    }catch(e){manualResult={target,notice:"Normalization succeeded, but its workflow cannot be represented: "+e.message};}
  };
  ds31ImportedRun=r=>{if(activeBinding()?.masters.includes(r.order)&&loaded.model.jobs.length===1){return el("ds30-run").onclick()||Promise.resolve();}return null;};
  ds31WorkspaceChanged=()=>refreshCurrentPreview();
  function certified() {return ds69SessionReady()&&!!suitcase?.certificate&&cp040Context?.dir===suitcase.handle&&suitcase.certificate===cp040Context.previousName&&!suitcase.scanError&&!cp040Dirty(cp040Context)&&!(invalidSessionCertificate?.target===suitcase&&invalidSessionCertificate.name===suitcase.certificate);}
  // The Certificate belongs to the active session, not to an individual workflow.
  // Each imported program still needs its own verified inputs and execution approval.
  async function verifySession(ticket){
    try{await DS47UI.verify(ticket.target.handle);}
    catch(e){invalidSessionCertificate={target:ticket.target,name:ticket.name};throw Error("Active Suitcase Certificate could not be verified. Certify the Suitcase again. "+(e?.message||String(e)));}
  }
  function contextMatches(ticket){return !!ticket&&ticket.workflow===loaded&&ticket.context===cp040Context&&ticket.target===suitcase&&ticket.name===cp040Context?.previousName&&certified();}
  function approved(){return contextMatches(approval);}
  function canExecute(){return approved()&&validation?.approval===approval&&validation.phase==="ready"&&!!activeBinding();}
  function activeBinding(){return suitcase&&loaded?.bindings.get(suitcase)||null;}
  function bindingOrders(binding=activeBinding()){
    if(!binding||binding.target!==suitcase)throw Error("Populate the Workspace first.");
    const selected=orders.filter(o=>binding.masters.includes(o));
    if(selected.length!==binding.masters.length)throw Error("An imported Master Work Order was removed. Clear the workflow to work with the remaining drafts.");
    return selected;
  }
  let viewerMode="original",viewerText=null,copyEpoch=0;
  function currentViewAvailable(){return loaded?(loaded.model.jobs.length>1||!!activeBinding()):!!suitcase&&orders.length>0;}
  function viewerAvailable(){return ds69SessionReady()&&!busy&&!reading&&!choosing&&!lock()&&validation?.phase!=="checking"&&(!!loaded||currentViewAvailable());}
  function clearCopyStatus(){copyEpoch++;el("ds30-viewer-copy-status").textContent="";}
  function refreshCurrentPreview(){
    if(!el("ds30-workflow-viewer").open)return;
    const currentAvailable=currentViewAvailable();
    el("ds30-view-original").disabled=!loaded;
    el("ds30-view-current").disabled=!currentAvailable;
    if(viewerMode==="current"&&!currentAvailable&&loaded)viewerMode="original";
    const original=viewerMode==="original",source=el("ds30-preview"),current=el("ds30-current-preview");
    el("ds30-view-original").setAttribute("aria-pressed",String(original));
    el("ds30-view-current").setAttribute("aria-pressed",String(!original));
    source.hidden=!original;current.hidden=original;
    const previous=viewerText;viewerText=null;
    const error=el("ds30-viewer-error");error.hidden=true;error.textContent="";
    el("ds30-viewer-filename").textContent=loaded?loaded.filename:"Current Workspace";
    if(original&&loaded){
      viewerText=loaded.files?.length>1?loaded.files.map(f=>"{ "+f.filename.replaceAll("}","}}")+" }\n"+f.text).join("\n\n"):loaded.text;
      ds30PaintPreview(source,viewerText);
      el("ds30-viewer-description").textContent=(loaded.files?.length>1?"Combined source scripts in selected order · read only.":"Original imported script · read only.")+(currentAvailable?"":" Verify its Suitcase to populate and inspect the current Workspace workflow.");
    }else{
      el("ds30-viewer-description").textContent="Generated from the current Workspace configuration · read only. Changes to Work Orders are made in the Workspace.";
      try{
        if(!currentAvailable)throw Error("No populated Workspace workflow is available.");
        viewerText=loaded?.model.jobs.length>1?loaded.text:exportWorkspace(loaded?bindingOrders():orders,false);
        ds30PaintPreview(current,viewerText);
      }catch(e){ds30PaintPreview(current,"");error.hidden=false;error.textContent="Current workflow not ready: "+e.message;}
    }
    if(previous!==viewerText)clearCopyStatus();
    el("ds30-viewer-copy").disabled=viewerText===null;
  }
  function closeViewer(){
    const dialog=el("ds30-workflow-viewer");if(dialog.open)dialog.close();
    viewerText=null;clearCopyStatus();
  }
  el("ds30-view").onclick=()=>{
    if(!viewerAvailable())return;
    viewerMode=loaded?.files?.length>1?"current":loaded?"original":"current";
    clearCopyStatus();
    const dialog=el("ds30-workflow-viewer");if(!dialog.open)dialog.showModal();
    refreshCurrentPreview();
  };
  el("ds30-viewer-close").onclick=closeViewer;
  el("ds30-workflow-viewer").addEventListener("close",()=>{viewerText=null;clearCopyStatus();});
  el("ds30-view-original").onclick=()=>{if(!loaded)return;viewerMode="original";clearCopyStatus();refreshCurrentPreview();};
  el("ds30-view-current").onclick=()=>{if(!currentViewAvailable())return;viewerMode="current";clearCopyStatus();refreshCurrentPreview();};
  el("ds30-viewer-copy").onclick=async()=>{
    if(!el("ds30-workflow-viewer").open||viewerText===null)return;
    const text=viewerText,mode=viewerMode,epoch=++copyEpoch,status=el("ds30-viewer-copy-status");
    const stillVisible=()=>el("ds30-workflow-viewer").open&&epoch===copyEpoch&&text===viewerText&&mode===viewerMode;
    try{
      if(typeof globalThis.navigator?.clipboard?.writeText!=="function")throw Error("Clipboard unavailable");
      await globalThis.navigator.clipboard.writeText(text);
      if(stillVisible())status.textContent="Workflow copied.";
    }catch(e){
      if(!stillVisible())return;
      const field=el(mode==="original"?"ds30-preview":"ds30-current-preview");
      field.focus();
      const range=document.createRange(),selection=document.getSelection();
      range.selectNodeContents(field);selection.removeAllRanges();selection.addRange(range);
      status.textContent="Automatic copy unavailable. The script is selected; press Ctrl+C or Command+C to copy.";
    }
  };
  function clearGuidance(){certRequest=null;approval=null;validation=null;}
  ds30PendingCertification=c=>!!certRequest&&certRequest.workflow===loaded&&certRequest.context===c&&c===cp040Context&&!busy&&!reading;
  function outline(model) {
    const deps=el("ds30-dependencies");deps.replaceChildren();
    const external=new Set(),earlier=new Set();for(const j of model.jobs){for(const f of j.replace?[j.dictionary]:j.source?[j.source]:[])if(!earlier.has(f))external.add(f);if(j.buildCsv)earlier.add(j.output);}for(const file of model.requires){const item=document.createElement("li");item.textContent=external.has(file)||!earlier.has(file)?file:file+" (produced by an earlier Work Order)";deps.append(item);}for(const store of model.requiresStores||[]){const item=document.createElement("li");item.textContent="Store: "+store;deps.append(item);}
  }
  function update() {
    syncRunNavigation();
    const manualVisible=!loaded&&!busy&&!!manualResult&&manualResult.target===suitcase;
    el("ds30-manual-result").hidden=!manualVisible;
    if(manualVisible){
      el("ds30-manual-summary").textContent=manualResult.summary||manualResult.notice;
      el("ds30-manual-view").hidden=!manualResult.text;
      el("ds30-manual-export").hidden=!manualResult.text;
      el("ds30-manual-view").disabled=busy||reading||lock();
      el("ds30-manual-export").disabled=busy||reading||lock();
      ds30PaintPreview(el("ds30-manual-preview"),manualResult.text||"");
    }
    const drop=el("ds30-drop");
    const multi=loaded?.model.jobs.length>1,ready=!!loaded&&multi&&planStatus?.state==="ready"&&planStatus.target===suitcase,refused=!!loaded&&multi&&planStatus?.state==="failed";
    const dropMessage=reading?"Checking workflow syntax…":refused?"Workflow blocked — dependency validation failed":ready?"✓ Workflow ready to run: "+loaded.filename:loaded?(multi?"Workflow syntax valid · checking dependencies…":"Workflow syntax valid · dependency checks on Run"):importError?"Workflow refused: "+importError:"Drop .dsworkflow files here";
    const bad=refused||!!importError&&!loaded;
    drop.textContent=dropMessage;
    drop.setAttribute("aria-label",dropMessage+". Open or drop workflow files");
    drop.style.borderColor=ready?"#49ad9e":bad?"#ed9aa7":"#9c86b8";
    drop.style.borderStyle=loaded?"solid":"dashed";
    drop.style.background=ready?"#163b38":bad?"rgba(237,154,167,.08)":"rgba(156,134,184,.035)";
    drop.style.color=ready?"#a7f3df":bad?"#ffc2cb":"";
    drop.style.fontWeight=reading||loaded||importError?"600":"";
    drop.style.overflowWrap="anywhere";
    el("ds30-open").disabled=!ds69SessionReady()||busy||reading||choosing||lock()||validation?.phase==="checking";
    el("ds30-open").className=loaded?"":"primary";
    el("ds30-file").disabled=el("ds30-open").disabled;
    el("ds30-unload").disabled=busy||reading||choosing||lock()||validation?.phase==="checking";
    el("ds30-export").disabled=!ds69SessionReady()||busy||reading||lock()||validation?.phase==="checking";
    const selectedName=cp040Context?.dir?.name||suitcase?.name||"";
    if(approval&&!approved()){approval=null;validation=null;}
    if(certRequest&&(certRequest.workflow!==loaded||certRequest.context!==cp040Context))certRequest=null;
    let justCertified=false;
    if(certRequest&&certified()&&!lock()&&cp040Context?.previousName&&cp040Context.previousName!==certRequest.previousName){
      approval={workflow:loaded,context:cp040Context,target:suitcase,name:cp040Context.previousName};
      const runOnReady=certRequest.runOnReady;certRequest=null;justCertified=true;
      validation={approval,phase:"checking",inputs:null,runOnReady};
      report("Suitcase certified: "+suitcase.name+". Checking required files…");
    }
    const readySuitcase=approved(),checking=readySuitcase&&validation?.phase==="checking",validated=canExecute(),validationFailed=readySuitcase&&validation?.phase==="failed",completed=!!executionResult&&executionResult.workflow===loaded;
    const binding=activeBinding();
    const activeRun=busy||checking&&validation.runOnReady;
    const terminal=hasTerminalMonitor();
    el("ds30-loaded").hidden=!loaded||completed||activeRun||terminal;
    // The syntax drop zone explains an idle execution plan, not its outcome.
    el("ds71-open-hint").hidden=activeRun||terminal;
    drop.hidden=activeRun||terminal;
    const rerun=el("ds71-rerun-status");
    rerun.hidden=!terminal||!multi||planStatus?.state==="ready"&&planStatus.target===suitcase;
    rerun.textContent=rerun.hidden?"":planStatus?.state==="failed"?"Rerun unavailable. "+el("ds70-validation").textContent:"Checking dependencies for a new run…";
    updateResultActions();
    if(ds69SessionReady()&&!loaded&&!reading&&!importError&&el("ds30-status").textContent.startsWith("Certify a Personal Suitcase"))report("Open a Workflow to run against the certified Suitcase.");
    el("ds30-status").hidden=completed||!!monitor&&!el("ds69-monitor").hidden||!el("ds30-status").textContent;
    el("ds71-clear-row").hidden=!loaded;el("ds30-unload").hidden=!loaded;
    el("ds30-view").disabled=!viewerAvailable();
    if(el("ds30-workflow-viewer").open){
      if(!viewerAvailable())closeViewer();
      else refreshCurrentPreview();
    }
    const runButton=el("ds30-run");
    runButton.hidden=!loaded||activeRun;
    runButton.disabled=!ds69SessionReady()||busy||reading||choosing||checking||!loaded||lock()||(loaded.model.jobs.length>1&&(planStatus?.state!=="ready"||planStatus.target!==suitcase));
    runButton.textContent="Run Workflow";
    runButton.className="primary";
    runButton.title="Verify the Suitcase and execute this workflow";
    // Block edits only while resolving dependencies/performing execution. Once
    // populated, the same native Workspace drafts are the editable source of truth.
    const tree=el("tree");
    if(tree)tree.inert=busy||checking||!!loaded&&!binding;
    const content=el("content");
    if(content)content.inert=busy||checking&&view==="Transformations"||!!loaded&&!binding&&view==="Transformations";
    el("ds30-plan").hidden=true;
    el("ds70-add").hidden=!loaded;el("ds70-add").disabled=el("ds30-open").disabled;
    for(const b of el("ds70-queue").querySelectorAll("button"))b.disabled=busy||reading||checking||lock()||b.dataset.edge==="1";
    ds69RefreshGate();ds71SyncSuitcaseFiles();
    if(justCertified){void validateApproval(validation);}else if(loaded?.model.jobs.length>1&&certified()&&!busy&&!lock()&&!reading&&!choosing&&planStatus&&planStatus.target!==suitcase)void autoPlan();
  }
  function open(append=false) {if(ds69SessionReady()&&!busy&&!reading&&!choosing&&!lock()&&validation?.phase!=="checking"){appendFiles=append===true;el("ds30-file").click();}}
  el("ds30-open").onclick=()=>open(false);el("ds70-add").onclick=()=>open(true);
  async function guideSuitcase(runOnReady=false){
    if(!ds69SessionReady()||busy||reading||choosing||!loaded||lock()||validation?.phase==="checking")return;
    const workflow=loaded;
    resetMonitor();executionResult=null;certRequest=null;approval=null;validation=null;
    if(!cp040Context?.dir){
      choosing=true;
      report("Choose the folder containing the required files and grant read/write access when asked.");
      update();
      try{await authorizeSuitcase();}
      catch(e){if(loaded===workflow)report("Suitcase selection did not complete: "+(e?.message||String(e)));return;}
      finally{choosing=false;update();}
      if(loaded!==workflow)return;
      if(!cp040Context?.dir){
        report("No Suitcase selected. "+(typeof noticeText==="string"&&noticeText?noticeText:"Select a folder and grant read/write access.")+" Click Run Workflow to try again.");
        return;
      }
    }
    if(loaded!==workflow)return;
    if(certified()){
      certRequest=null;approval={workflow,context:cp040Context,target:suitcase,name:cp040Context.previousName};
      validation={approval,phase:"checking",inputs:null,runOnReady};
      report("Using the active Suitcase Certificate. Checking required files…");update();
      await validateApproval(validation);return;
    }
    certRequest={workflow,context:cp040Context,previousName:cp040Context.previousName,runOnReady};
    view="Suitcases";selection=null;render();cp040Paint();
    const contextPanel=el("cp040Context");
    if(contextPanel&&!contextPanel.hidden){
      contextPanel.open=true;contextPanel.scrollIntoView?.({block:"start",behavior:"smooth"});
    }else el("heading")?.scrollIntoView?.({block:"start",behavior:"smooth"});
    report("Certification required for "+cp040Context.dir.name+". Review or enter its purpose and click Certify Suitcase. A valid session Certificate is required; "+(runOnReady?"the requested workflow will resume after certification.":"no workflow will run until you click Run Workflow."));
  }
  el("ds30-drop").onclick=open;
  el("ds30-drop").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}};
  async function importFiles(files,append=false) {
    if(!ds69SessionReady()||busy||reading||choosing||lock()||validation?.phase==="checking"||!files.length)return;
    const prior=queue.slice();closeViewer();reading=true;pendingFilename=files.map(f=>f.name).join(", ");
    resetMonitor();executionResult=null;clearGuidance();importError="";update();
    try{
      const incoming=[];
      for(const file of files){
        if(!/\.(dsworkflow|txt)$/i.test(file.name)||file.size>ds30.LIMIT)throw Error("Choose UTF-8 .dsworkflow or .txt files, each no larger than 1 MiB");
        const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer()),model=ds30.parse(text);
        incoming.push({filename:file.name,text,model});
      }
      const next=append?[...prior,...incoming]:incoming;
      if(next.length===1&&next[0].model.jobs.length===1&&next[0].model.jobs[0].utility){
        queue=[];loaded=null;const j=next[0].model.jobs[0];(j.utility.mode==="split"?ds42Load:ds43Load)(j);report("CSV utility workflow loaded below. Select source and destination.");return;
      }
      if(next.some(f=>f.model.jobs.some(j=>j.utility)))throw Error("Standalone CSV utility files must be opened individually and authorized separately.");
      setQueue(next);
    }catch(e){importError=e.message;report("Workflow refused: "+e.message);if(prior.length)setQueue(prior);else{queue=[];loaded=null;}}
    finally{reading=false;pendingFilename="";update();}
  }
  function setQueue(next){
    let composed;try{composed=ds70Compose(next,ds30);}catch(e){report("Workflow composition refused: "+e.message);throw e;}queue=next;resetMonitor();executionResult=null;clearGuidance();planStatus=null;
    loaded=next.length?{filename:next.length===1?next[0].filename:"Combined Workflow.dsworkflow",text:composed.text,model:composed.model,files:next.slice(),positions:composed.positions,bindings:new WeakMap()}:null;
    report("");if(loaded){outline(loaded.model);ds30PaintPreview(el("ds30-preview"),loaded.text);}
    paintQueue();if(loaded?.model.jobs.length>1)void autoPlan();update();
  }
  function paintQueue(){
    const list=el("ds70-queue");list.replaceChildren();
    const count=(n,label)=>n+" "+label+(n===1?"":"s");
    el("ds70-file-count").textContent=count(queue.length,"file")+" · "+count(loaded?.model.jobs.length||0,"Work Order");
    for(let i=0;i<queue.length;i++){
      const f=queue[i],row=document.createElement("div"),details=document.createElement("details"),summary=document.createElement("summary"),actions=document.createElement("div");
      row.style.cssText="display:flex;align-items:start;justify-content:space-between;gap:8px;border-bottom:1px solid var(--line);padding:8px 0";details.style.cssText="flex:1;min-width:0;overflow-wrap:anywhere";
      summary.textContent=(i+1)+". "+f.filename+" · "+count(f.model.jobs.length,"Work Order");details.append(summary);
      for(const j of f.model.jobs){const item=document.createElement("p");item.className="small";item.textContent=j.name;details.append(item);}
      actions.style.cssText="display:flex;gap:4px;flex-wrap:wrap";
      for(const [label,edge,fn] of [["↑",i===0,()=>{const a=queue.slice();[a[i-1],a[i]]=[a[i],a[i-1]];setQueue(a)}],["↓",i===queue.length-1,()=>{const a=queue.slice();[a[i],a[i+1]]=[a[i+1],a[i]];setQueue(a)}],["Remove",false,()=>{setQueue(queue.filter((_,k)=>k!==i))}]]){
        const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-label",(label==="↑"?"Move up ":label==="↓"?"Move down ":"Remove ")+f.filename);b.dataset.edge=edge?"1":"0";b.disabled=edge;b.onclick=()=>{if(!busy&&!reading&&!lock()&&!edge)fn()};actions.append(b);
      }
      row.append(details,actions);list.append(row);
    }
    el("ds70-validation").textContent=loaded?.model.jobs.length===1?"Syntax valid. Required inputs will be checked on Run.":"";
  }
  el("ds30-file").onchange=e=>{const files=[...e.target.files];e.target.value="";const append=appendFiles;appendFiles=false;void importFiles(files,append);};
  for(const ev of ["dragenter","dragover"])el("ds30-drop").addEventListener(ev,e=>{e.preventDefault();e.dataTransfer.dropEffect=busy||reading?"none":"copy";});
  el("ds30-drop").ondrop=e=>{e.preventDefault();void importFiles([...e.dataTransfer.files],!!loaded);};
  el("ds30-unload").onclick=()=>{if(busy||reading||choosing||lock()||validation?.phase==="checking")return;closeViewer();queue=[];loaded=null;planEpoch++;planStatus=null;resetMonitor();executionResult=null;clearGuidance();importError="";serial++;report("");el("ds30-dependencies").replaceChildren();paintQueue();cp040Paint();update();};
  // Keep the existing GUI draft names globally unique within the selected Workspace.
  const allNames=()=>orders.flatMap(o=>[o,...o.workOrders]);
  const originalDialog=nameDialog;
  let renameId=null;
  nameDialog=function(title,initial,callback){
    renameId=title.startsWith("Rename ")?selection:null;
    return originalDialog(title,initial,callback);
  };
  el("nameForm").onsubmit=e=>{
    e.preventDefault();const n=el("draftName").value.trim();
    try{ds30.name(n);if(allNames().some(x=>x.id!==renameId&&ds30.key(x.name)===ds30.key(n)))throw Error("Name already used by another Master Work Order or Work Order.");}
    catch(err){el("nameError").textContent=err.message;return;}
    const cb=nameCallback;el("nameDialog").close();if(cb)cb(n);
  };
  const add=addProcedure;
  addProcedure=function(...args){
    const before=new Set(allNames().map(x=>x.id));add(...args);
    const fresh=allNames().find(x=>!before.has(x.id));
    if(!fresh)return;
    const used=new Set(allNames().filter(x=>x!==fresh).map(x=>ds30.key(x.name)));
    const base=fresh.name;let n=2;while(used.has(ds30.key(fresh.name)))fresh.name=base+" ("+n++ +")";
    render();
  };
  function subFrom(r,validate=true) {
    if(["mergecolumns","splitcolumns","replacetext","calculatedcolumn","expandvector","changelettercase"].includes(r.node.fxId)){if(!r.node.enabled)throw Error("Enable "+r.node.name);return ds38Model(r,validate);}
    if(r.node.fxId==="replacevalues"){if(!r.node.enabled)throw Error("Enable "+r.node.name);return ds37Model(r,validate);}
    if(r.node.fxId==="describe"){if(!r.node.enabled)throw Error("Enable "+r.node.name);return ds41Model(r);}
    if(r.node.fxId==="frequency"){if(!r.node.enabled)throw Error("Enable "+r.node.name);return ds35Model(r);}
    if(r.node.fxId==="buildcsv"){if(!r.node.enabled)throw Error("Enable "+r.node.name);return ds33Model(r);}
    if(["filtermask","combinemasks"].includes(r.node.fxId)){if(!r.node.enabled)throw Error("Enable "+r.node.name);return ds32Model(r,validate);}
    if(["normalizedatetime","trimwhitespace"].includes(r.node.fxId)){if(!r.node.enabled)throw Error("Enable "+r.node.name);return {...ds31Model(r,validate),normalize:true};}
    if(r.node.fxId!=="select")throw Error("Unsupported transformation: "+r.node.name);
    const s=state(r);
    if(!r.node.enabled||s.items.length!==1)throw Error("Choose one enabled source in "+r.node.name);
    const p=s.items[0];if(!p.ok||!p.headers||!p.chosen.length)throw Error("Inspect the source and select columns in "+r.node.name);
    // Reuse engine's exact alias and Work Order validation.
    if(validate)draftFor(r,p);
    return {name:r.node.name,source:p.name,store:p.alias.trim()?p.alias:p.name,notes:r.node.notes||"",columns:p.chosen.slice().sort((a,b)=>a-b).map(n=>({ordinal:n,alias:p.edits[n-1]??aliasDefault(p,n-1)}))};
  }
  function exportWorkspace(group=orders,validate=true) {
    if(!group.length)throw Error("No Master Work Orders to export.");
    const procedures=[],subprocedures=[];
    for(const o of group){
      if(!o.workOrders.length)throw Error("Empty Master Work Order: "+o.name);
      procedures.push({name:o.name,notes:o.notes||"",calls:o.workOrders.map(p=>p.name)});
      for(const p of o.workOrders)subprocedures.push(subFrom(lookup(p.id),validate));
    }
    return ds30.serialize({main:group.map(o=>o.name),procedures,subprocedures});
  }
  function downloadWorkflow(text,filename){
    const href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"})),a=document.createElement("a");
    a.href=href;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);
    report("Workflow exported as "+filename+". No governed files changed.");
  }
  function exportWorkflow(){
    if(!ds69SessionReady()||busy||reading||lock()||validation?.phase==="checking")return;
    try{
      const text=loaded?.model.jobs.length>1?loaded.text:executionResult&&executionResult.workflow===loaded?executionResult.text:activeBinding()?exportWorkspace(bindingOrders()):loaded?loaded.text:exportWorkspace();
      const filename=loaded?loaded.filename.replace(/\.(txt|dsworkflow)$/i,"")+".dsworkflow":"Data Sculptor.dsworkflow";
      downloadWorkflow(text,filename);
    }catch(e){report("Export refused: "+e.message);}
    el("ds30-status").hidden=false;
  }
  ds31ManualAvailable=r=>manualAvailable()&&manualResult.node===r.node;
  const manualAvailable=()=>ds69SessionReady()&&!busy&&!reading&&!lock()&&manualResult?.target===suitcase&&!!manualResult?.text;
  el("ds30-manual-view").onclick=()=>{
    if(!manualAvailable())return;
    const fromEditor=view!=="Workflow",box=el("ds30-manual-preview-box");
    box.hidden=fromEditor?false:!box.hidden;
    if(!box.hidden){
      ds30PaintPreview(el("ds30-manual-preview"),manualResult.text);
      if(fromEditor)focusWorkflowWorkspace("ds30-manual-result");else box.scrollIntoView?.({block:"nearest"});
    }
  };
  el("ds30-manual-export").onclick=()=>{
    if(!manualAvailable())return;
    try{downloadWorkflow(manualResult.text,"Executed Work Order.dsworkflow");}catch(e){report("Export refused: "+e.message);}
  };
  el("ds30-export").onclick=exportWorkflow;
  // Master Work Order notes are part of the native GUI configuration too.
  if(typeof renderConstruction==="function"){
    const originalConstruction=renderConstruction;
    renderConstruction=function(...args){
      const result=originalConstruction(...args),r=lookup(selection);
      if(r?.kind==="order"){
        const section=document.createElement("div");
        section.className="section wo-section";
        section.innerHTML='<div class="sectionhead"><h3>Master Work Order notes</h3></div><div class="sectionbody"><label class="field"><span>Configuration notes (optional)</span><textarea id="ds30-master-notes" class="wo-notes ds-work-order-comments" maxlength="10000" rows="4"></textarea></label></div>';
        el("content").append(section);
        const notes=el("ds30-master-notes");
        if(notes){notes.value=r.node.notes||"";notes.disabled=lock()||busy;notes.oninput=e=>{if(!lock()&&!busy){r.node.notes=e.target.value;refreshCurrentPreview();}};}
      }
      return result;
    };
  }
  // Per-transformation DS-STEPS is a generated read-only view, never an editor.
  const selectOriginal=selectEditor,bindOriginal=bindSelect;
  selectEditor=function(r){
    return selectOriginal(r)+(manualResult?.target===suitcase&&manualResult.node===r.node&&manualResult.text?`<div class="section wo-section"><div class="sectionhead"><h3>Executed workflow</h3></div><div class="sectionbody"><button type="button" id="ds30-editor-view">View Workflow</button> <button type="button" id="ds30-editor-export">Export Workflow</button></div></div>`:"")+`<div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds30-steps" class="ds30-code-preview" tabindex="0" role="region" aria-label="Generated DS-STEPS (read only)" style="min-height:180px"></pre></div></div>`;
  };
  bindSelect=function(r){
    bindOriginal(r);
    const materialize=el("cp042-materialize");
    // Review the generated steps in the same editor, immediately before the native
    // execution controls. Move the existing read-only node; never duplicate it.
    if(materialize&&typeof HTMLElement==="function"&&materialize instanceof HTMLElement){
      const steps=el("ds30-steps")?.closest(".wo-section");
      const actions=materialize.closest(".actions")||materialize.parentElement;
      if(steps&&actions?.parentElement&&!actions.contains(steps)&&!steps.contains(actions))actions.before(steps);
    }
    // Single imported Work Order: both execution buttons go through the same
    // session certification and dependency guard, using the real editable draft.
    if(materialize&&activeBinding()?.masters.includes(r.order)&&loaded.model.jobs.length===1)materialize.onclick=()=>el("ds30-run").onclick();
    const viewButton=el("ds30-editor-view"),exportButton=el("ds30-editor-export");
    if(viewButton)viewButton.onclick=()=>{if(!manualAvailable()||manualResult.node!==r.node)return;el("ds30-manual-preview-box").hidden=false;ds30PaintPreview(el("ds30-manual-preview"),manualResult.text);focusWorkflowWorkspace("ds30-manual-result");};
    if(exportButton)exportButton.onclick=()=>{if(manualAvailable()&&manualResult.node===r.node)el("ds30-manual-export").onclick();};
    const refresh=()=>{const out=el("ds30-steps");if(!out)return;try{ds30PaintPreview(out,ds30.stepText(subFrom(r)));}catch(e){ds30PaintPreview(out,"DS-STEPS not ready: "+e.message,true);}refreshCurrentPreview();};
    refresh();
    for(const node of document.querySelectorAll("[data-cp042-store],[data-cp042-alias],textarea:not([readonly])")){
      node.addEventListener("input",refresh);node.addEventListener("change",refresh);
    }
  };
  function paintPurposeRequirement(){
    const field=el("cp040Purpose");
    if(!field||!cp040Context)return;
    const valid=cp041PurposeValid(cp040Context.purpose);
    field.setAttribute("aria-required","true");
    field.setAttribute("aria-invalid",String(!valid));
    field.setAttribute("aria-describedby","cp041PurposeCount");
  }
  const originalPaint=cp040Paint;
  cp040Paint=function(...args){const result=originalPaint(...args);paintPurposeRequirement();update();return result;};
  const originalRender=render;
  render=function(...args){const result=originalRender(...args);update();return result;};
  // Read-only preflight: confirm every declared input exists, is eligible,
  // matches the certified inventory and is still the same file at inspection.
  // No governed artifact is created here. Keep the existing engine's guards.
  async function preflight(target,model) {
    const inputs=new Map();
    for(const j of model.jobs.filter(x=>x.shape)){
      if(!model.requiresStores?.includes(j.store))throw Error("Only standalone column shaping Work Orders are executable");
      const live=await ds38Preflight(target,{...j,map:j.store},()=>{if(target!==suitcase||!certified()||lock())throw Error("Suitcase changed")});
      inputs.set("SHAPE:"+ds30.key(j.name),live);
    }
    for(const j of model.jobs.filter(x=>x.replace)){
      if(!model.requiresStores?.includes(j.store))throw Error("Only standalone Replace Values Work Orders are executable");
      const live=await ds37Preflight(target,{...j,map:j.store},()=>{if(target!==suitcase||!certified()||lock())throw Error("Suitcase changed")});
      if(j.fingerprint&&await ds35Core.shaFile(live.dict.file)!==j.fingerprint)throw Error("Replacement dictionary does not match workflow SHA-256 pin");
      inputs.set("REPLACE:"+ds30.key(j.name),live);
    }
    for(const j of model.jobs.filter(x=>x.describe)){
      if(!model.requiresStores?.includes(j.store))throw Error("Only standalone Describe Column Work Orders are executable in this candidate");
      const live=await ds35Preflight(target,{...j,map:j.store},()=>{if(target!==suitcase||!certified()||lock())throw Error("Suitcase changed")});
      inputs.set("DESCRIBE:"+ds30.key(j.name),live);
    }
    for(const j of model.jobs.filter(x=>x.frequency)){
      if(!model.requiresStores?.includes(j.store))throw Error("Only standalone Frequency Work Orders are executable in this candidate");
      const live=await ds35Preflight(target,{...j,map:j.store},()=>{if(target!==suitcase||!certified()||lock())throw Error("Suitcase changed")});
      inputs.set("FREQUENCY:"+ds30.key(j.name),live);
    }
    for(const j of model.jobs.filter(x=>x.buildCsv)){
      if(!model.requiresStores?.includes(j.store))throw Error("Only standalone Build CSV Work Orders are executable in this candidate");
      const live=await ds33Preflight(target.handle,{...j,map:j.store},()=>{if(target!==suitcase||!certified()||lock())throw Error("Suitcase changed");});
      const scan=target.files.find(f=>f.mapDetails?.name===live.map.name);
      if(!scan||(live.source&&!target.files.some(f=>f.name===live.source.file.name&&f.size===live.source.file.size&&f.modified===live.source.file.lastModified))||live.entries.some(({row,file})=>!target.files.some(f=>f.name===row[7]&&f.size===file.size&&f.modified===file.lastModified)))throw Error("Store or Build CSV input changed since Suitcase scan");
      inputs.set("BUILD CSV:"+ds30.key(j.name),live);
    }
    for(const j of model.jobs.filter(x=>x.mask)){
      if(!model.requiresStores?.includes(j.store))throw Error("Only standalone MASK work orders are executable in this candidate");
      const live=await ds32Preflight(target.handle,{...j,map:j.store},()=>{if(target!==suitcase||!certified()||lock())throw Error("Suitcase changed");},true);
      const scan=target.files.find(f=>f.mapDetails?.name===live.map.name);
      if(!scan||live.entries.some(({row,file})=>!target.files.some(f=>f.name===row[7]&&f.size===file.size&&f.modified===file.lastModified))||live.population&&!target.files.some(f=>f.name===live.population.file.name&&f.size===live.population.file.size&&f.modified===live.population.file.lastModified))throw Error("Store or MASK input changed since Suitcase scan");
      inputs.set("MASK:"+ds30.key(j.name),live);
    }
    for(const j of model.jobs.filter(x=>x.normalize)){
      if(!model.requiresStores?.includes(j.store))throw Error("Only standalone normalization is executable in this candidate");
      const binding=await ds31Preflight(target.handle,{map:j.store,col:j.column,output:j.output,mode:j.mode,arg:j.arg,whitespace:j.whitespace},()=>{if(target!==suitcase||!certified()||lock())throw Error("Suitcase changed");});
      const scan=target.files.find(f=>f.mapDetails?.name===binding.map.name),entry=target.files.find(f=>f.name===binding.row[7]);
      if(!scan||!entry||entry.size!==binding.file.size||entry.modified!==binding.file.lastModified)throw Error("Store or source COL changed since Suitcase scan");
      inputs.set("NORMALIZE:"+ds30.key(j.name),binding);
    }
    for(const name of model.requires){
      if(target!==suitcase||!certified()||lock())throw Error("Suitcase or execution state changed during dependency preflight");
      const entry=target.files.find(f=>f.name===name&&eligibleSource(f.name));
      if(!entry)throw Error("Required FILE not found in certified Suitcase: "+name);
      let handle,file;
      try{handle=await target.handle.getFileHandle(name);file=await handle.getFile();}
      catch(e){throw Error("Required FILE unavailable: "+name+" · "+e.message);}
      if(file.name!==name||file.size!==entry.size||file.lastModified!==entry.modified)throw Error("Required FILE changed since Suitcase scan: "+name+" — refresh the Suitcase.");
      inputs.set(name,{entry,handle,file});
    }
    if(target!==suitcase||!certified()||lock())throw Error("Suitcase or execution state changed during dependency preflight");
    return inputs;
  }
  async function populateWorkspace(ticket,inputs,oneModel=null,masterMap=null){
    const target=ticket.target,model=oneModel||ticket.workflow.model;
    const existing=oneModel?null:ticket.workflow.bindings.get(target);
    if(existing)return existing;
    const used=new Set(allNames().map(n=>ds30.key(n.name)));let renamed=0;
    function unique(n){let result=n,i=2;while(used.has(ds30.key(result))){const suffix=" ("+(i++)+")";result=n.slice(0,120-suffix.length).trimEnd()+suffix;}if(result!==n)renamed++;used.add(ds30.key(result));return result;}
    const masters=[],attachments=[];
    // Construct and inspect privately, then append atomically. Never replace
    // existing Workspace drafts or write a Store, Work Order or Receipt.
    for(const name of model.main){
      const master=model.procedures.find(p=>ds30.key(p.name)===ds30.key(name));
      const existingMaster=masterMap?.get(ds30.key(master.name));const order={id:existingMaster?.id||uid(),name:existingMaster?.name||unique(master.name),notes:master.notes,workOrders:[]};masters.push(order);attachments.push({order,existingMaster,logical:ds30.key(master.name)});
      for(const name of master.calls){
        const j=model.subprocedures.find(p=>ds30.key(p.name)===ds30.key(name));
        const node={id:uid(),name:unique(j.name),enabled:true,fxId:j.shape==="vector"?"expandvector":j.shape==="calc"?"calculatedcolumn":j.shape==="merge"?"mergecolumns":j.shape==="split"?"splitcolumns":j.shape==="text"?"replacetext":j.replace?"replacevalues":j.describe?"describe":j.frequency?"frequency":j.buildCsv?"buildcsv":j.mask?(j.mode==="COMBINE"?"combinemasks":"filtermask"):j.normalize?(j.mode==="trim"?"trimwhitespace":"normalizedatetime"):"select",notes:j.notes};order.workOrders.push(node);
        if(j.shape){
          const live=inputs.get("SHAPE:"+ds30.key(j.name));if(!live)throw Error("Missing column shape dependency");
          node.ds38={map:live.map.name,columns:live.selected.map(x=>x[7]),outputs:j.outputs.slice(),settings:{...j.settings},preset:"custom",mat:null};continue;
        }
        if(j.replace){
          const live=inputs.get("REPLACE:"+ds30.key(j.name));if(!live)throw Error("Missing Replace Values dependency");
          node.ds37={map:live.map.name,col:live.row[7],dictionary:j.dictionary,output:j.output,sensitive:j.settings.sensitive,whitespace:j.settings.whitespace,fingerprint:j.fingerprint,mat:null};continue;
        }
        if(j.describe){
          const live=inputs.get("DESCRIBE:"+ds30.key(j.name));if(!live)throw Error("Missing Describe dependency");
          node.ds41={map:live.map.name,column:live.selected[0][7],expr:ds33Core.format(j.expression),alias:j.output,settings:j.settings,grouping:j.grouping?{...j.grouping,columns:live.selected.slice(1).map(x=>x[7])}:ds44Core.defaults(),status:"",result:null,page:1,pageSize:100,rows:[]};continue;
        }
        if(j.frequency){
          const live=inputs.get("FREQUENCY:"+ds30.key(j.name));if(!live)throw Error("Missing Frequency dependency");
          node.ds35={map:live.map.name,column:live.selected[0][7],expr:ds33Core.format(j.expression),alias:j.output,settings:j.settings,status:"",result:null,page:1,pageSize:100,rows:[]};continue;
        }
        if(j.buildCsv){
          const live=inputs.get("BUILD CSV:"+ds30.key(j.name));if(!live)throw Error("Missing Build CSV dependency");
          node.ds33={map:live.map.name,chosen:live.selected.map(x=>x[7]),expr:ds33Core.format(j.expression),output:j.output,mat:null,fullSource:!!j.fullSource};continue;
        }
        if(j.mask){
          const live=inputs.get("MASK:"+ds30.key(j.name));if(!live)throw Error("Missing MASK dependency");
          node.ds32={map:live.map.name,column:live.entries[0]?.row[7]||"",other:live.entries[1]?.row[7]||"",output:j.output,mode:j.mode,op:j.op,a:j.a,b:j.b,sensitive:j.sensitive,codes:j.codes,whitespace:j.whitespace,...(j.mode==="SAMPLE"?{sampleSize:j.sampleSize,seed:j.seed,samplePolicy:j.samplePolicy,population:String(live.population.count)}:{}),...(j.chain?{chain:{masks:live.entries.map(e=>e.row[7]),operators:j.chain.operators.slice()}}:{}),mat:null};continue;
        }
        if(j.normalize){
          const live=inputs.get("NORMALIZE:"+ds30.key(j.name));
          if(!live)throw Error("Missing validated normalization dependency");
          node.ds31={map:live.map.name,col:live.row[7],output:j.output,mode:j.mode,arg:j.arg,whitespace:j.whitespace,mat:null};continue;
        }
        const r={kind:"procedure",node,order,list:order.workOrders},f=inputs.get(j.source).entry,s=state(r);
        const p={name:f.name,size:f.size,modified:f.modified,alias:j.store,ok:false,headers:null,chosen:[],edits:{},status:"Not inspected",progress:0};
        s.items=[p];s.opened.add(f.name);
        await cp019Inspect(r,s);
        if(!contextMatches(ticket)||!p.ok||!p.headers)throw Error(p.status||"Header inspection refused");
        const binding=inputs.get(j.source);
        if(!p.fileHandle||typeof p.fileHandle.isSameEntry!=="function"||!await p.fileHandle.isSameEntry(binding.handle))throw Error("Required FILE identity changed during inspection: "+j.source);
        const columns=j.columns===null?p.headers.map((_,i)=>({ordinal:i+1,alias:aliasDefault(p,i)})):j.columns;
        if(!columns.length||columns.length>32||columns.some(c=>c.ordinal>p.headers.length))throw Error("KEEP does not match the inspected source (1–32 existing columns required)");
        p.chosen=columns.map(c=>c.ordinal);p.edits=Object.fromEntries(columns.map(c=>[c.ordinal-1,c.alias]));p.alias=j.store;
        draftFor(r,p);
      }
    }
    const current=await preflight(target,model);
    for(const [name,prior] of inputs){const live=current.get(name);if(prior.entries){if(!live||live.map.name!==prior.map.name||live.entries.length!==prior.entries.length)throw Error("MASK dependency changed");if(prior.population&&(!live.population||!await live.population.handle.isSameEntry(prior.population.handle)||live.population.file.size!==prior.population.file.size||live.population.file.lastModified!==prior.population.file.lastModified))throw Error("Sampling SRID changed during Workspace population");for(let i=0;i<prior.entries.length;i++){const l=live.entries[i],p=prior.entries[i];if((l.row?.[7]??l.name)!==(p.row?.[7]??p.name)||!await l.handle.isSameEntry(p.handle)||l.file.size!==p.file.size||l.file.lastModified!==p.file.lastModified)throw Error("Governed dependency changed");}continue;}if(prior.dict&&(!live?.dict||!await live.dict.handle.isSameEntry(prior.dict.handle)||live.dict.file.size!==prior.dict.file.size||live.dict.file.lastModified!==prior.dict.file.lastModified))throw Error("Replacement dictionary changed during Workspace population");if(!live||!await live.handle.isSameEntry(prior.handle)||live.file.size!==prior.file.size||live.file.lastModified!==prior.file.lastModified||prior.map&&live.map.name!==prior.map.name||prior.row&&live.row[7]!==prior.row[7])throw Error("Required dependency changed during Workspace population: "+name);}
    if(!contextMatches(ticket)||lock())throw Error("Suitcase changed during Workspace population");
    for(const {order,existingMaster,logical} of attachments){if(existingMaster)existingMaster.workOrders.push(...order.workOrders);else{orders.push(order);masterMap?.set(logical,order);}}
    const binding={target,masters,renamed};if(!oneModel)ticket.workflow.bindings.set(target,binding);
    return binding;
  }
  async function validateApproval(check){
    if(!check||validation!==check||approval!==check.approval||!approved())return;
    const ticket=check.approval,target=ticket.target;
    if(ticket.workflow.model.jobs.length>1&&check.runOnReady)return runMulti(ticket,check);
    if(check.runOnReady){
      beginMonitor(ticket.workflow.model.jobs[0],null,target);
      el("cp040Context").open=false;view="Workflow";selection=null;render();update();
      el("ds69-monitor").focus?.({preventScroll:true});el("ds69-monitor").scrollIntoView?.({block:"start",behavior:"instant"});
    }
    try{
      if(typeof target.handle.queryPermission!=="function"||await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission is required; reopen the Suitcase using its normal authorization controls.");
      if(!contextMatches(ticket)||lock()||validation!==check)throw Error("Suitcase or certification changed during validation");
      await verifySession(ticket);
      await scanSuitcase(target);
      if(!contextMatches(ticket)||lock()||validation!==check)throw Error("Suitcase or certification changed during validation");
      const existing=activeBinding(),model=existing?ds30.parse(exportWorkspace(bindingOrders(existing),false)):ticket.workflow.model;
      const inputs=await preflight(target,model);
      if(!contextMatches(ticket)||lock()||validation!==check)throw Error("Suitcase or certification changed during validation");
      const binding=await populateWorkspace(ticket,inputs);
      if(!contextMatches(ticket)||validation!==check)throw Error("Suitcase changed during Workspace population");
      check.inputs=inputs;check.phase="ready";
      if(check.runOnReady)return await run();
      report("Workspace populated: "+binding.masters.length+" Master Work Order(s). "+(binding.renamed?binding.renamed+" conflicting name(s) given unique suffixes; existing drafts preserved. ":"")+"Ready to run in Workflow; editing Work Orders is optional.");
      el("cp040Context").open=false;view="Workflow";selection=null;render();focusWorkflowWorkspace("ds30-run");
    }catch(e){
      if(validation!==check||approval!==ticket)return;
      check.phase="failed";check.inputs=null;report("Workflow stopped: "+e.message);
      if(check.runOnReady)finishMonitor(e?.message||String(e));
    }finally{
      if(validation===check&&approval===ticket){update();if(check.phase!=="ready")focusWorkflowWorkspace(check.runOnReady?"ds69-monitor":"ds30-run");}
    }
  }
  async function run() {
    if(busy||reading||!loaded||lock())return;
    let r=null,model,text;
    const target=suitcase;
    if(!canExecute()||loaded.model.jobs.length!==1){const msg="A valid certified Suitcase, verified required files, and exactly one supported Work Order are required.";report(msg);finishMonitor(msg);update();focusWorkflowWorkspace(monitor?"ds69-monitor":"ds30-status");return;}
    try{
      const group=bindingOrders();text=exportWorkspace(group,false);model=ds30.parse(text);
      if(model.jobs.length!==1)throw Error("Run Workflow requires exactly one supported Work Order. Execute individual Work Orders in the Workspace or clear the workflow.");
      r=lookup(group[0].workOrders[0].id);
    }catch(e){report("Workflow stopped: "+e.message);finishMonitor(e?.message||String(e));update();focusWorkflowWorkspace(monitor?"ds69-monitor":"ds30-status");return;}
    const j=model.jobs[0],executionApproval=approval,verifiedInputs=validation.inputs;
    clearGuidance();executionResult=null;executionStage="Checking required files…";busy=true;ds70AuthorizedRun=true;
    try{
      if(monitor?.workflow===loaded&&monitor.end===null){monitor.job=j;monitor.r=r;monitor.items[0].job=j;paintMonitor();}else beginMonitor(j,r,target);
      view="Workflow";selection=null;render();update();
      const monitorBox=el("ds69-monitor");monitorBox.focus?.({preventScroll:true});monitorBox.scrollIntoView?.({block:"start",behavior:"instant"});
      if(typeof target.handle.queryPermission!=="function"||await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission is required; reopen the Suitcase using its normal authorization controls.");
      if(!contextMatches(executionApproval)||lock())throw Error("Suitcase or certification changed before execution");
      await verifySession(executionApproval);
      if(!contextMatches(executionApproval)||lock())throw Error("Suitcase or certification changed before execution");
      const inputs=await preflight(target,model),binding=inputs.get(j.source);
      if(j.shape){
        const live=inputs.get("SHAPE:"+ds30.key(j.name)),previous=[...verifiedInputs.values()].find(v=>v.map?.name===live?.map.name&&v.entries&&v.bound);
        if(!previous||!live)throw Error("Column shaping Store changed after validation; recheck required files");
        if(j.shape==="calc"&&JSON.stringify(previous.dateBindings)!==JSON.stringify(live.dateBindings))throw Error("Governed DATETIME provenance changed after validation; verify again");
        for(const e of live.bound){const p=previous.bound.find(x=>x.name===e.name);if(p&&(!await e.handle.isSameEntry(p.handle)||e.file.size!==p.file.size||e.file.lastModified!==p.file.lastModified))throw Error("Column shaping input changed after validation")}
        if(!contextMatches(executionApproval)||lock()||exportWorkspace(bindingOrders(),false)!==text)throw Error("Workspace or certification changed before execution");
        beginWorkOrder();ds30WorkflowRefs.add(r);const f=await ds38Run(r);
        if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error("Column shaping did not retain COLs, SMAP and Receipt");
        executionResult={workflow:loaded,target,suitcase:target.name,source:j.columns.join(", "),store:j.store,rows:f.stats.rows,columns:j.outputs.length,receipt:f.receipt,summary:r.node.ds38.mat.text,text};
        report("Workflow completed · "+executionResult.summary);return;
      }
      if(j.replace){
        const live=inputs.get("REPLACE:"+ds30.key(j.name)),previous=[...verifiedInputs.values()].find(v=>v.map?.name===live?.map.name&&v.row?.[7]===live?.row?.[7]&&v.dict?.name===live?.dict.name);
        if(!previous||!live||!await live.handle.isSameEntry(previous.handle)||live.file.size!==previous.file.size||live.file.lastModified!==previous.file.lastModified||!await live.dict.handle.isSameEntry(previous.dict.handle)||live.dict.file.size!==previous.dict.file.size||live.dict.file.lastModified!==previous.dict.file.lastModified)throw Error("Source or dictionary changed after validation; recheck required files");
        if(!contextMatches(executionApproval)||lock()||exportWorkspace(bindingOrders(),false)!==text)throw Error("Workspace or certification changed before execution");
        beginWorkOrder();ds30WorkflowRefs.add(r);const f=await ds37Run(r);
        if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error("Replace Values did not retain COL, SMAP and Receipt");
        const executed=ds30.serialize({...model,subprocedures:model.subprocedures.map(s=>s.replace?{...s,fingerprint:f.fingerprint}:s)});
        executionResult={workflow:loaded,target,suitcase:target.name,source:j.column,store:j.store,rows:f.stats.rows,columns:1,receipt:f.receipt,summary:r.node.ds37.mat.text,text:executed};
        report("Workflow completed · "+executionResult.summary);return;
      }
      if(j.describe){
        const live=inputs.get("DESCRIBE:"+ds30.key(j.name));
        const previous=[...verifiedInputs.values()].find(v=>v.map?.name===live?.map.name&&v.binding);
        if(!previous||!live)throw Error("Describe Store changed after validation");
        for(const l of live.entries){const p=previous.entries.find(e=>e.name===l.name);if(p&&(!await l.handle.isSameEntry(p.handle)||l.file.size!==p.file.size||l.file.lastModified!==p.file.lastModified))throw Error("Describe input changed after validation");}
        if(!contextMatches(executionApproval)||lock()||exportWorkspace(bindingOrders(),false)!==text)throw Error("Workspace or certification changed before execution");
        beginWorkOrder();ds30WorkflowRefs.add(r);const f=await ds41Run(r);
        if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error("Describe Column did not retain outputs and Receipt");
        executionResult={workflow:loaded,target,suitcase:target.name,source:f.published,store:j.store,rows:f.stats.counted,columns:1,receipt:f.receipt,summary:r.node.ds41.status,text};
        report("Workflow completed · "+executionResult.summary);return;
      }

      if(j.frequency){
        const live=inputs.get("FREQUENCY:"+ds30.key(j.name));
        const previous=[...verifiedInputs.values()].find(v=>v.map?.name===live?.map.name&&v.binding);
        if(!previous||!live)throw Error("Frequency Store changed after validation");
        for(const l of live.entries){const p=previous.entries.find(e=>e.name===l.name);if(p&&(!await l.handle.isSameEntry(p.handle)||l.file.size!==p.file.size||l.file.lastModified!==p.file.lastModified))throw Error("Frequency input changed after validation");}
        if(!contextMatches(executionApproval)||lock()||exportWorkspace(bindingOrders(),false)!==text)throw Error("Workspace or certification changed before execution");
        beginWorkOrder();ds30WorkflowRefs.add(r);const f=await ds35Run(r);
        if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error("Frequency distribution did not retain outputs and Receipt");
        executionResult={workflow:loaded,target,suitcase:target.name,source:f.published,store:j.store,rows:f.stats.counted,columns:1,receipt:f.receipt,summary:r.node.ds35.status,text};
        report("Workflow completed · "+executionResult.summary);return;
      }

      if(j.buildCsv){
        const live=inputs.get("BUILD CSV:"+ds30.key(j.name));
        const previous=[...verifiedInputs.values()].find(v=>v.map?.name===live?.map.name&&v.selected&&v.masks);
        if(!previous||!live)throw Error("Build CSV Store changed after validation; recheck the current configuration");if(live.source&&previous.source)await ds79Same(live.source,previous.source);
        // Permit edited/reordered selections within the certified current Store.
        // Preflight above checks every new input against the certified inventory;
        // for overlapping inputs additionally require the originally verified handle.
        for(const l of live.entries){const p=previous.entries.find(e=>e.row[7]===l.row[7]);if(p&&(!await l.handle.isSameEntry(p.handle)||l.file.size!==p.file.size||l.file.lastModified!==p.file.lastModified))throw Error("Build CSV input changed after validation");}
        if(!contextMatches(executionApproval)||lock()||exportWorkspace(bindingOrders(),false)!==text)throw Error("Workspace or certification changed before execution");
        beginWorkOrder();ds30WorkflowRefs.add(r);const f=await ds33Run(r);
        if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error("Build CSV did not retain CSV and Receipt");
        executionResult={workflow:loaded,target,suitcase:target.name,source:f.published,store:j.store,rows:f.stats.exported,columns:j.fullSource?f.sourceWidth:j.columns.length,receipt:f.receipt,summary:r.node.ds33.mat.text,text};
        report("Workflow completed · "+executionResult.summary);return;
      }
      if(j.mask){
        const live=inputs.get("MASK:"+ds30.key(j.name));
        const previous=[...verifiedInputs.values()].find(v=>v.map?.name===live?.map.name&&v.entries?.length===live?.entries.length&&v.entries.every((e,i)=>e.row[7]===live.entries[i].row[7]));
        if(!previous||!live)throw Error("MASK dependency changed after validation");
        if(live.population&&(!previous.population||!await live.population.handle.isSameEntry(previous.population.handle)||live.population.file.size!==previous.population.file.size||live.population.file.lastModified!==previous.population.file.lastModified))throw Error("Sampling SRID changed after validation.");
        for(let i=0;i<live.entries.length;i++){const l=live.entries[i],p=previous.entries[i];if(!await l.handle.isSameEntry(p.handle)||l.file.size!==p.file.size||l.file.lastModified!==p.file.lastModified)throw Error("MASK input changed after validation");}
        if(!contextMatches(executionApproval)||lock()||exportWorkspace(bindingOrders(),false)!==text)throw Error("Workspace or certification changed before execution");
        beginWorkOrder();ds30WorkflowRefs.add(r);const f=await ds32Run(r);
        if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error("MASK did not retain MASK, SMAP and Receipt");
        executionResult={workflow:loaded,target,suitcase:target.name,source:j.column,store:j.store,rows:f.stats.rows,columns:1,receipt:f.receipt,summary:r.node.ds32.mat.text,text};
        report("Workflow completed · "+executionResult.summary);return;
      }
      if(j.normalize){
        const live=inputs.get("NORMALIZE:"+ds30.key(j.name));
        const previous=[...verifiedInputs.values()].find(v=>v.map&&v.map.name===live?.map.name&&v.row?.[7]===live?.row?.[7]);
        if(!previous||!live||!await live.handle.isSameEntry(previous.handle)||live.file.size!==previous.file.size||live.file.lastModified!==previous.file.lastModified)throw Error("Store or source COL changed after validation. Recheck the current configuration.");
        if(!contextMatches(executionApproval)||lock()||exportWorkspace(bindingOrders(),false)!==text)throw Error("Workspace or certification changed before execution");
        beginWorkOrder();ds30WorkflowRefs.add(r);
        const f=await ds31Run(r);
        if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error("Normalization did not retain COL, SMAP and Receipt");
        executionResult={workflow:loaded,target,suitcase:target.name,source:j.column,store:j.store,rows:f.stats.rows,columns:1,receipt:f.receipt,summary:r.node.ds31.mat.text,text};
        report("Workflow completed · "+executionResult.summary);return;
      }
      for(const name of model.requires){
        const previous=verifiedInputs.get(name),live=inputs.get(name);
        if(!previous||!live||typeof live.handle.isSameEntry!=="function"||!await live.handle.isSameEntry(previous.handle)||live.file.size!==previous.file.size||live.file.lastModified!==previous.file.lastModified)throw Error("Required FILE changed after validation: "+name+". Recheck the current configuration.");
      }
      const s=state(r),p=s.items[0];
      if(!contextMatches(executionApproval)||!ready(r,s)||!p.fileHandle||!await p.fileHandle.isSameEntry(binding.handle))throw Error("Governed materializer did not authorize this configuration");
      draftFor(r,p);
      const current=await preflight(target,model),now=current.get(j.source);
      if(!await now.handle.isSameEntry(binding.handle)||now.file.size!==binding.file.size||now.file.lastModified!==binding.file.lastModified)throw Error("Required FILE changed before execution: "+j.source);
      if(!contextMatches(executionApproval)||!ready(r,s)||exportWorkspace(bindingOrders(),false)!==text)throw Error("Workspace or certification changed before execution");
      beginWorkOrder();
      ds30WorkflowRefs.add(r);
      report("Running the governed materializer using the current Workspace configuration.");
      await materializeBatch(r,s);
      if(!p.materializationCommitted||!p.ds30ReceiptRetained)throw Error("Execution did not retain both Store and Receipt. "+(p.materializationStatus||p.status||"")+" · "+s.summary);
      const executed=executedSnapshots.get(r);
      executionResult={workflow:loaded,target,suitcase:target.name,source:j.source,store:executed?.store??j.store,rows:p.ds30CommittedRows,columns:p.chosen.length,receipt:p.ds30ReceiptFilename,summary:s.summary,text:executed?.text??text};
      report("Workflow completed · "+s.summary);
    }catch(e){report("Workflow stopped: "+e.message);finishMonitor(e?.message||String(e));}
    finally{
      if(executionResult)finishMonitor("");
      else if(monitor?.end===null)finishMonitor("No successful governed output and Receipt were confirmed.");
      if(r)ds30WorkflowRefs.delete(r);ds70AuthorizedRun=false;busy=false;executionStage="";update();focusWorkflowWorkspace("ds69-monitor");
    }
  }
  function singleModel(model,j){
    const master=model.procedures.find(p=>ds30.key(p.name)===ds30.key(j.master));
    return ds30.parse(ds30.serialize({main:[master.name],procedures:[{...master,calls:[j.name]}],subprocedures:[j]}));
  }
  // Project only explicitly declared logical outputs. The guarded native
  // preflight always resolves and verifies the physical artifacts at runtime.
  async function projectedPlan(target,model,reservations=null){
    const files=new Map(target.files.map(f=>[f.name,f])),stores=new Map(),pins=new Map(),native=new Map(),seenFiles=new Set([...files.keys()]),produced=new Map(),resolved=new Map(),exports=new Map(),usedStores=new Set();
    const key=ds30.key,actualMaps=ds33Currents(),findStore=n=>[...stores.keys()].find(k=>key(k)===key(n));
    for await(const n of target.handle.keys())seenFiles.add(n);
    for(const m of actualMaps){
      if(findStore(m.store))throw Error("Ambiguous current Store: "+m.store);
      const rows=m.rows.filter(cp032IsCol).map(r=>({ordinal:Number(r[4]),header:r[5],alias:r[6]}));
      stores.set(m.store,{alias:m.store,source:m.source,rows,masks:new Set(m.rows.filter(cp032IsMask).map(r=>r[6])),actual:true,changed:false});usedStores.add(key(m.store));
    }
    const reqFile=async n=>{
      if(pins.has(n))return;
      const entry=files.get(n);if(!entry||!eligibleSource(n))throw Error("Required FILE unavailable: "+n);
      const h=await target.handle.getFileHandle(n),f=await h.getFile();
      if(f.size!==entry.size||f.lastModified!==entry.modified)throw Error("Required FILE changed: "+n);
      pins.set(n,{handle:h,file:f});
    };
    const derived=j=>j.normalize||j.mask||j.shape||j.replace||j.buildCsv||j.frequency||j.describe;
    for(const original of model.jobs){
      try{
        let j={...original};if(j.utility)throw Error("Standalone CSV utilities require individual authorization");
        const sourceOutput=!derived(j)?produced.get(j.source):null,dictionaryOutput=j.replace?produced.get(j.dictionary):null;
        if(sourceOutput)j.source=sourceOutput.name;
        if(dictionaryOutput)j.dictionary=dictionaryOutput.name;
        const m=singleModel(model,original);
        for(const n of m.requires)if(!produced.has(n))await reqFile(n);
        if(!derived(j)){
          let headers,p;
          if(sourceOutput)headers=sourceOutput.headers;
          else{
            const order={id:uid(),name:j.master,workOrders:[]},node={id:uid(),name:j.name,enabled:true,fxId:"select",notes:j.notes||""},r={kind:"procedure",node,order,list:order.workOrders};order.workOrders.push(node);
            const f=files.get(j.source),s=state(r);p={name:f.name,size:f.size,modified:f.modified,alias:j.store,ok:false,headers:null,chosen:[],edits:{},status:"Not inspected",progress:0};s.items=[p];s.opened.add(f.name);
            await cp019Inspect(r,s);if(!p.ok||!p.headers)throw Error(p.status||"Source inspection refused");
            headers=p.headers;
          }
          const cols=j.columns===null?headers.map((h,i)=>({ordinal:i+1,alias:cp025DefaultColumn(h,i+1)})):j.columns;
          if(!cols.length||cols.length>32||cols.some(c=>c.ordinal>headers.length))throw Error("KEEP does not match inspected source");
          const logical=j.store,priorKey=findStore(logical),prior=priorKey?stores.get(priorKey):null;
          if(priorKey&&priorKey!==logical)throw Error("Store alias differs only by case: "+logical);
          const sourceMatches=[...new Set([...stores.values()].filter(v=>v.source===j.source))];
          if(sourceMatches.length>1)throw Error("Multiple Store lineages for source: "+j.source);
          const base=sourceMatches[0];
          if(base&&(!prior||prior!==base)&&base.alias!==logical)throw Error("Source already belongs to Store "+base.alias+"; use that Store alias");
          let st=base||prior;
          if(st&&st.source!==j.source){
            if(!sourceOutput)throw Error("Store "+logical+" belongs to a different source: "+st.source);
            // A new versioned output CSV has a new permanent row lineage.
            // Allocate a distinct Store alias and bind the logical alias for this attempt.
            let next,i=1;do{next=logical+"_"+i++;cp025Alias(next);}while(usedStores.has(key(next)));
            j.store=next;st=null;
          }else if(st)j.store=st.alias;
          if(!st)st={alias:j.store,source:j.source,rows:[],masks:new Set(),actual:false,changed:true};
          else st={...st,rows:st.rows.slice(),masks:new Set(st.masks),changed:true};
          if(st.rows.some(r=>r.ordinal<DS31_DERIVED_FIRST&&headers[r.ordinal-1]!==r.header))throw Error("Source headers no longer match inherited Store mapping");
          const rowMap=new Map(st.rows.map(r=>[r.ordinal,r]));
          for(const c of cols){
            const old=rowMap.get(c.ordinal);if(old&&old.header!==headers[c.ordinal-1])throw Error("Source header changed for existing ordinal "+c.ordinal);
            rowMap.set(c.ordinal,{ordinal:c.ordinal,header:headers[c.ordinal-1],alias:c.alias});
          }
          st.rows=[...rowMap.values()];st.headers=headers;
          const aliases=[...st.rows.map(r=>r.alias),...st.masks,"RID"];if(new Set(aliases.map(key)).size!==aliases.length)throw Error("Materialized source aliases conflict with existing columns or MASKs");
          stores.set(logical,st);usedStores.add(key(st.alias));resolved.set(j.name,j);continue;
        }
        const st=stores.get(j.store);if(!st)throw Error("Required Store unavailable or produced too late: "+j.store);
        j.store=st.alias;
        const need=(values,n,type)=>{if(!values.has(n))throw Error("Required "+type+" unavailable or produced too late: "+n)};
        const cols=new Set(st.rows.map(r=>r.alias));
        if(j.shape||j.buildCsv)for(const c of j.columns)need(cols,c,"COL");
        else if(j.mask&&j.mode==="SAMPLE"){ds80SampleConfig(j);}
        else if(j.mask&&j.mode==="COMBINE"){for(const a of j.chain?.masks||(j.op==="NOT"?[j.column]:[j.column,j.other]))need(st.masks,a,"MASK");}
        else need(cols,j.column,"COL");
        for(const c of j.grouping?.columns||[])need(cols,c,"COL");
        for(const c of j.expression?ds33Core.inspect(j.expression):[])need(st.masks,c,"MASK");
        if(st.actual&&!st.changed&&!dictionaryOutput){
          const validated=await preflight(target,singleModel(model,j));native.set(j.name,validated);
          for(const v of validated.values()){
            const candidates=[v,...(v.entries||[]),...(v.bound||[]),...(v.dict?[v.dict]:[]),...(v.source?[v.source]:[]),...(v.population?[v.population]:[])];
            for(const e of candidates)if(e.handle&&e.file&&!pins.has(e.file.name))pins.set(e.file.name,{handle:e.handle,file:e.file});
          }
        }
        const outputAliases=j.shape?j.outputs:j.normalize||j.replace||j.mask?[j.output]:[];
        for(const a of outputAliases){
          if(key(a)==="rid")throw Error("Reserved output alias: "+a);
          const col=st.rows.find(r=>key(r.alias)===key(a)),mask=[...st.masks].find(x=>key(x)===key(a));
          if(j.mask){if(col||mask&&mask!==a)throw Error("MASK alias conflicts with a column or ambiguous alias: "+a);st.masks.add(a);}
          else{
            if(mask||col&&(col.alias!==a||col.ordinal<DS31_DERIVED_FIRST))throw Error("Output alias conflicts with a source column, MASK or ambiguous alias: "+a);
            if(!col){const ordinal=Math.max(DS31_DERIVED_FIRST-1,...st.rows.map(r=>r.ordinal))+1;if(ordinal>DS31_DERIVED_LAST)throw Error("Derived column ordinal space exhausted");st.rows.push({ordinal,header:a,alias:a});}
          }
          st.changed=true;
        }
        
        if(j.buildCsv){const actual=ds70CsvName(seenFiles,j.output,{preferred:reservations?.get(j.name)});let headers=j.columns.slice();
          if(j.fullSource){
            headers=st.headers||[...(native.get(j.name)?.values()||[])].find(v=>v.source)?.source.headers;
            if(!headers){const earlier=[...produced.values()].find(v=>v.name===st.source);if(earlier)headers=earlier.headers;
              else {await reqFile(st.source);const file=pins.get(st.source).file,len=Math.min(file.size,1048576);headers=parsePreviewHeader(new Uint8Array(await file.slice(0,len).arrayBuffer()),len===file.size);}}
          }
          seenFiles.add(actual);exports.set(j.name,actual);produced.set(j.output,{name:actual,headers});
        }
        resolved.set(j.name,j);
      }catch(e){throw Error(original.name+": "+e.message);}
    }
    return {pins,native,resolved,exports};
  }
  async function autoPlan(){
    const epoch=++planEpoch,w=loaded;if(!w||w.model.jobs.length<2)return;
    planStatus={state:"checking",target:suitcase};el("ds70-validation").textContent="Checking dependencies and expected outputs…";update();
    try{
      if(!certified())throw Error("Certify the selected Suitcase first");
      const target=suitcase;await verifySession({target,name:target.certificate});if(epoch!==planEpoch||loaded!==w||suitcase!==target)return;await scanSuitcase(target);if(epoch!==planEpoch||loaded!==w||suitcase!==target)return;
      const plan=await projectedPlan(target,w.model);
      if(epoch!==planEpoch||loaded!==w||suitcase!==target)return;
      planStatus={state:"ready",plan,target};const versions=w.model.jobs.filter(j=>j.buildCsv&&plan.exports.get(j.name)!==j.output).map(j=>j.output+" → "+plan.exports.get(j.name));el("ds70-validation").textContent="Dependency validation passed. Runtime checks will verify actual committed artifacts."+(versions.length?" Existing CSVs will be preserved: "+versions.join("; ")+".":"");
    }catch(e){if(epoch!==planEpoch||loaded!==w)return;planStatus={state:"failed",target:suitcase};el("ds70-validation").textContent="Dependency validation refused: "+e.message+". Review the execution order, required files and aliases, then reopen or rearrange the workflow.";}
    finally{if(epoch===planEpoch)update();}
  }
  async function checkPins(target,pins){
    for(const [n,p] of pins){const h=await target.handle.getFileHandle(n),f=await h.getFile();if(!await h.isSameEntry(p.handle)||f.size!==p.file.size||f.lastModified!==p.file.lastModified)throw Error("Required FILE changed since preflight: "+n);}
  }
  function paintMultiMonitor(){
    const m=monitor,box=el("ds69-monitor"),finished=m.end!==null,done=m.items.filter(x=>x.status==="Completed").length;
    box.hidden=false;box.dataset.state=finished?m.outcome.toLowerCase():"running";box.setAttribute("aria-busy",String(!finished));
    monitorText("ds69-monitor-title",finished?"Workflow "+m.outcome.toLowerCase():"Running Workflow");
    monitorText("ds69-monitor-state",finished?m.outcome:m.request==="stop"?"Stopping after current Work Order":m.request==="cancel"?"Cancellation requested":"In progress");
    el("ds69-monitor-state").style.color=finished?(m.outcome==="Completed"?"#a7f3df":m.outcome==="Failed"?"#ffc2cb":"#ffd28b"):"#c4a0ff";
    monitorText("ds69-monitor-target",m.filename+" · "+m.suitcase+" · "+m.items.length+" Work Orders · "+m.workflow.files.length+" files");
    monitorText("ds69-monitor-time",clock69((m.end??performance.now())-m.start));
    el("ds69-monitor-progress").max=m.items.length;el("ds69-monitor-progress").value=done;monitorText("ds69-monitor-count",done+" of "+m.items.length);
    const now=m.items[m.index];monitorText("ds69-work-name",now?.job.name||"");monitorText("ds69-monitor-current",now?.job.name||"Checking required files");
    paintMonitorPresentation(m,finished);monitorStep("ds69-check-state",m.preflight?"completed":finished?"failed":"running");
    monitorStep("ds69-work-state",now?.status==="Completed"?"completed":now?.status==="Failed"?"failed":now?.status==="Running"?"running":"pending");
    paintPhase(m,finished,finished&&m.outcome!=="Completed");
    ds72PaintResults(m);
    monitorText("ds69-monitor-detail",finished?(m.outcome==="Completed"?"Governed outputs and individual Receipts retained.":done+" completed. Previously completed Work Orders were not rolled back."):m.telemetry?.detail||"Checking required files…");
    el("ds69-monitor-error").hidden=!m.error;monitorText("ds69-monitor-error",m.error||"");
    el("ds70-cancel").hidden=finished;el("ds70-stop").hidden=finished;el("ds70-cancel").disabled=!!m.request;el("ds70-stop").disabled=!!m.request;
    el("ds70-help").hidden=!m.help;el("ds70-help").textContent=m.help?.filename?"View Help":"View Help (not retained)";
  }
  el("ds70-cancel").onclick=()=>{if(monitor?.multi&&monitor.end===null){monitor.request="cancel";ds70Cancel=true;if(activeMat&&!activeMat.committing)activeMat.cancel=true;paintMonitor();}};
  el("ds70-stop").onclick=()=>{if(monitor?.multi&&monitor.end===null){monitor.request="stop";paintMonitor();}};
  el("ds70-help").onclick=()=>{if(!monitor?.help)return;const u=URL.createObjectURL(new Blob([monitor.help.html],{type:"text/html"}));const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener noreferrer";a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);};
  async function retainHelp(target,m,it,error){
    const checks={"Workflow syntax":"Passed","Work Order configuration":m.preflight?"Passed":"Not checked","Suitcase certification":m.certified?"Passed":"Not checked","Store availability":it?.bound?"Passed":"Not checked","Input dependencies":it?.bound?"Passed":"Not checked","Artifact integrity":"Not checked","Resource availability":"Not checked","Operation execution":it?.nativeStarted?"Failed":"Not checked","Output verification":"Not checked","Artifact registration":"Not checked","Success Receipt generation":"Not checked"};
    const html=ds70HelpHtml({identification:{"Build":"80-production","UTC":new Date().toISOString(),"Execution attempt":m.id,"Workflow file":it?.position.filename||m.filename,"Work Order":it?.job.name||"Preflight","Execution position":it?String(m.index+1)+" of "+m.items.length:"Not started","Suitcase":target.name,"Certificate":target.certificate||"Unavailable","Retained attempt receipts":it?.receipts?.join(" · ")||"Not confirmed"},checks,error,steps:it?ds30.stepText(it.job):"",log:it?.log||el("log")?.textContent,perf:it?.perf||el("perfLog")?.textContent,outcome:m.items.map(x=>x.job.name+": "+x.status).join("\n")+"\nPreviously completed Work Orders were not rolled back."});
    m.help={html,filename:null};
    try{
      await DS47UI.verify(target.handle);const filename="__DS__"+cp037PhysicalClass("HLP")+"__"+new Date().toISOString().replace(/[-:.]/g,"")+"__"+newUuidV4()+".html";
      try{await target.handle.getFileHandle(filename);throw Error("HELP filename conflict")}catch(e){if(e.name!=="NotFoundError")throw e}
      const h=await target.handle.getFileHandle(filename,{create:true}),w=await h.createWritable();try{await w.write(html);await w.close()}catch(e){try{await w.abort()}catch(_){}throw e}
      if(await(await h.getFile()).text()!==html)throw Error("HELP readback mismatch");
      m.help.filename=filename;await scanSuitcase(target);
    }catch(e){m.error+=" · HELP not confirmed retained: "+e.message;}
  }
  async function dispatchMulti(r,j){
    ds30WorkflowRefs.add(r);
    try{
      let f;
      if(j.shape)f=await ds38Run(r);else if(j.replace)f=await ds37Run(r);else if(j.describe)f=await ds41Run(r);else if(j.frequency)f=await ds35Run(r);else if(j.buildCsv)f=await ds33Run(r);else if(j.mask)f=await ds32Run(r);else if(j.normalize)f=await ds31Run(r);
      else{const s=state(r),p=s.items[0];await materializeBatch(r,s);if(!p.materializationCommitted||!p.ds30ReceiptRetained)throw Error(p.materializationStatus||s.summary||"Materialization did not retain output and Receipt");return {receipt:p.ds30ReceiptFilename,preview:executedSnapshots.get(r)?.preview};}
      if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error(f?.reason||"Native operation did not confirm output and Receipt");
      return {receipt:f.receipt,published:j.buildCsv?f.published:null,preview:ds72ResultBinding(suitcase,f)};
    }finally{ds30WorkflowRefs.delete(r);}
  }
  async function runMulti(ticket,check){
    const target=ticket.target,w=ticket.workflow,model=w.model,reviewed=planStatus?.target===ticket.target?planStatus.plan:null;busy=true;ds70Cancel=false;ds70AuthorizedRun=true;executionResult=null;resetMonitor();
    monitor={multi:true,workflow:w,filename:w.filename,suitcase:target.name,target,start:performance.now(),end:null,phase:0,error:"",telemetry:null,id:newUuidV4(),items:model.jobs.map((job,i)=>({job,position:w.positions[i],status:"Pending"})),index:-1,outcome:"Running",request:"",preflight:false};
    const m=monitor,masterMap=new Map();monitorTimer=setInterval(paintMonitor,100);view="Workflow";selection=null;render();update();paintMonitor();
    try{
      await verifySession(ticket);m.certified=true;await scanSuitcase(target);
      if(!contextMatches(ticket)||lock())throw Error("Suitcase or Certificate changed");
      const plan=await projectedPlan(target,model,reviewed?.exports);m.preflight=true;
      if(reviewed)await checkPins(target,reviewed.pins);
      check.phase="ready";
      for(let i=0;i<m.items.length;i++){
        if(m.request)break;
        const it=m.items[i],j=plan.resolved.get(it.job.name),one=singleModel(model,j);m.index=i;it.start=performance.now();it.status="Running";m.phase=0;m.telemetry=null;paintMonitor();
        const before=new Set(target.files.map(f=>f.name));
        try{
          await verifySession(ticket);await scanSuitcase(target);await checkPins(target,plan.pins);
          if(!contextMatches(ticket)||lock())throw Error("Suitcase or Certificate changed before Work Order");
          if(j.buildCsv){
            // Recheck the reservation immediately before native dispatch. If a
            // newly occupied name is detected, allocate a new identity and
            // update only later explicit bindings to that particular output.
            const prior=plan.exports.get(j.name),occupied=new Set();
            for await(const n of target.handle.keys())occupied.add(n);
            for(const [name,n] of plan.exports)if(name!==j.name)occupied.add(n);
            const actual=ds70CsvName(occupied,j.output,{preferred:prior});
            if(actual!==prior){
              plan.exports.set(j.name,actual);
              for(const later of m.items.slice(i+1)){
                const bound=plan.resolved.get(later.job.name);
                if(bound.source===prior)bound.source=actual;
                if(bound.dictionary===prior)bound.dictionary=actual;
              }
            }
          }
          const inputs=await preflight(target,one);const binding=await populateWorkspace(ticket,inputs,one,masterMap);it.bound=true;
          const r=lookup(binding.masters[0].workOrders[0].id);if(!r)throw Error("Native Work Order was not populated");if(j.buildCsv)r.node.ds33.expectedOutput=plan.exports.get(j.name);
          if(m.request==="cancel"){it.status="Cancelled";break}
          m.phase=1;it.nativeStarted=true;paintMonitor();
          const result=await dispatchMulti(r,j);it.receipts=[result.receipt];it.preview=result.preview;it.status="Completed";
          if(j.buildCsv){it.actualOutput=result.published;if(result.published!==plan.exports.get(j.name))throw Error("Published CSV version differed from the validated plan; no downstream Work Order was started");
            const e=target.files.find(f=>f.name===result.published);if(!e)throw Error("Published CSV missing from certified inventory: "+result.published);
            const h=await target.handle.getFileHandle(e.name),f=await h.getFile();if(f.size!==e.size||f.lastModified!==e.modified)throw Error("Published CSV changed after registration");plan.pins.set(e.name,{handle:h,file:f});}

          // Retain identity observations for newly committed row artifacts and maps.
          // Receipts remain independent and are never replaced.
          for(const e of target.files.filter(f=>!before.has(f.name)&&["MAP","COL","MSK","RID","RCP","WKO"].includes(f.type))){
            const h=await target.handle.getFileHandle(e.name),f=await h.getFile();
            if(f.size!==e.size||f.lastModified!==e.modified)throw Error("Committed artifact changed after registration: "+e.name);
            plan.pins.set(e.name,{handle:h,file:f});
          }
        }catch(e){
          // Only confirmed native cancellation is labelled Cancelled; other
          // execution errors remain failures even when a stop was requested.
          const msg=e?.message||String(e);
          if(m.request==="cancel"&&/cancel|materialization stopped/i.test(msg)){it.status="Cancelled";m.outcome="Cancelled";break;}
          if(it.status!=="Completed")it.status="Failed";throw e;
        }finally{
          it.end=performance.now();it.log=el("log")?.textContent||"";it.perf=el("perfLog")?.textContent||"";
          if(!it.receipts)it.receipts=target.files.filter(f=>!before.has(f.name)&&/^__DS__RCPT__/.test(f.name)).map(f=>f.name);
          paintMonitor();
        }
      }
      m.outcome=m.items.every(it=>it.status==="Completed")?"Completed":m.request==="cancel"||m.items.some(it=>it.status==="Cancelled")?"Cancelled":"Stopped";
    }catch(e){m.error=e.message||String(e);m.outcome="Failed";const it=m.items[m.index];if(it?.status==="Running")it.status="Failed";for(const x of m.items)if(x.status==="Pending")x.status="Not Executed";await retainHelp(target,m,it,m.error);}
    finally{
      for(const it of m.items)if(it.status==="Pending")it.status="Not Executed";
      m.end=performance.now();clearInterval(monitorTimer);monitorTimer=null;ds70Cancel=false;ds70AuthorizedRun=false;busy=false;clearGuidance();executionStage="";
      // The imported queue and its outcomes belong to Workflow, not manual draft navigation.
      for(const order of masterMap.values()){const at=orders.indexOf(order);if(at>=0)orders.splice(at,1);}
      selection=null;render();paintMonitor();update();focusWorkflowWorkspace("ds69-monitor");
      if(loaded===w&&certified())void autoPlan();
    }
  }

  el("ds30-run").onclick=()=>{
    if(!ds69SessionReady()||busy||reading||choosing||!loaded||lock()||validation?.phase==="checking"||(loaded.model.jobs.length>1&&(planStatus?.state!=="ready"||planStatus.target!==suitcase)))return;
    focusWorkflowWorkspace("ds30-run");
    return guideSuitcase(true);
  };
// Build 71 reference screen: direct manual materialization. Inserted into the existing
// ds30Install closure so it uses the same certified Suitcase and native runner.
const ds71ColumnLimit=32;
const ds71LimitMessage='Up to 32 columns can be materialized per Work Order.';
function ds71Ranges(raw, count) {
  const selected=new Set();
  if(!raw.trim())return [];
  for(const part of raw.split(',')){
    const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if(!m)throw Error('Use individual column numbers or ascending ranges separated by commas.');
    const a=Number(m[1]),b=Number(m[2]||m[1]);
    if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<1||b<a||b>count)throw Error('Column ranges must be between 1 and '+count+' in ascending order.');
    for(let i=a;i<=b;i++){selected.add(i);if(selected.size>ds71ColumnLimit)throw Error('Select no more than 32 columns.');}
  }
  return [...selected].sort((a,b)=>a-b);
}
function ds71FormatRange(numbers){
  const ordered=[...new Set(numbers)].sort((a,b)=>a-b),out=[];
  for(let i=0;i<ordered.length;i++){const a=ordered[i];while(i+1<ordered.length&&ordered[i+1]===ordered[i]+1)i++;const b=ordered[i];out.push(a===b?String(a):a+'-'+b)}
  return out.join(', ');
}
function ds71Matches(headers,filter){const q=filter.trim().toLowerCase();return headers.map((h,i)=>({header:h,ordinal:i+1})).filter(x=>!q||x.header.toLowerCase().includes(q))}
function ds71Bulk(numbers, matches, add){const s=new Set(numbers);for(const x of matches){if(add)s.add(x.ordinal);else s.delete(x.ordinal)}return [...s].sort((a,b)=>a-b)}
ds71FinalizeMaterialization=()=>{
  const routeView='DS71 Direct Materialization',featureName='Select Source and Materialize Columns';
  const button=document.querySelector('[data-ds46-feature="select"]');
  if(!button)throw Error('Build 71 materialization navigation anchor missing');
  let session=null,preparing=false;
  const blocked=()=>preparing||busy||reading||choosing||lock()||validation?.phase==='checking';
  function draft(){
    if(session?.target!==suitcase){
      session={target:suitcase,ref:{kind:'procedure',order:{name:'Materialization workflow'},node:{id:newUuidV4(),fxId:'select',name:featureName,notes:'',enabled:true}},filter:'',only:false,page:0,rangeText:'',rangeError:'',previous:null,notice:''};
    }
    return session;
  }
  const style=document.createElement('style');style.textContent=`
    #ds71-editor .ds71-fields{display:grid;gap:12px}
    #ds71-editor .field{margin:0;min-width:0;max-width:none}
    #ds71-editor .ds71-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    #ds71-editor .ds71-range{padding:12px;border:1px solid var(--line);border-radius:8px;display:grid;gap:8px}
    #ds71-editor .ds71-list{display:grid;gap:0}
    #ds71-editor .ds71-col{display:grid;grid-template-columns:26px 55px minmax(0,1fr);align-items:center;gap:7px;padding:7px 4px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
    #ds71-editor .ds71-col:has(input:checked){background:var(--raised)}
    #ds71-editor input[type=text],#ds71-editor textarea,#ds71-editor select{width:100%;box-sizing:border-box;min-width:0}
    #ds71-viewer{width:min(1040px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);box-sizing:border-box;overflow:auto;padding:20px;border:1px solid #786391;border-radius:12px;background:var(--panel,#17131f);color:#eee8f4}
    #ds71-viewer::backdrop{background:rgba(0,0,0,.65)}
    #ds71-workflow-text{height:clamp(220px,54vh,620px);max-height:none;resize:vertical;white-space:pre;overflow-wrap:normal;font-size:14px}
    #ds71-editor [hidden]{display:none!important}
    #ds71-editor .ds71-filter{display:grid;gap:7px}
    #ds71-editor .ds71-error{color:#ffc2cb}
    /* Shared Work Order comment standard. Legacy template IDs remain covered until their UI audits. */
    label:has(>textarea:is(.ds-work-order-comments,#procNotes,#ds31Notes,#ds32Notes,#ds33Notes,#ds35Notes,#ds37Notes,#ds38Notes,#ds45Notes,#ds62Notes,#ds41Notes,#ds42-comments,#ds43-comments)){
      display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;grid-column:1/-1
    }
    textarea:is(.ds-work-order-comments,#procNotes,#ds31Notes,#ds32Notes,#ds33Notes,#ds35Notes,#ds37Notes,#ds38Notes,#ds45Notes,#ds62Notes,#ds41Notes,#ds42-comments,#ds43-comments){
      display:block;box-sizing:border-box;width:100%;min-width:0;max-width:100%;line-height:1.5;padding:9px 10px;
      height:calc(6em + 20px);min-height:calc(3em + 20px);max-height:none;resize:vertical
    }
    /* Shared Work Order guidance treatment: lavender, not execution-status teal. */
    .ds71-usage-notes{min-width:0;padding:12px 14px;border:1px solid var(--line);border-color:color-mix(in srgb,var(--line) 68%,var(--purple) 32%);border-radius:8px;display:grid;gap:8px;overflow-wrap:anywhere;background:var(--raised);background:color-mix(in srgb,var(--raised) 95%,var(--purple) 5%)}
    .ds71-usage-notes h3,.ds71-usage-notes p{margin:0}
    .ds71-usage-notes h3,#ds71-editor .ds71-section-heading{color:var(--purple)}
    .ds71-usage-notes p{color:var(--text);line-height:1.55}
  `;document.head.append(style);
  const by=id=>document.getElementById('ds71-'+id);
  function config(d,p){
    if(!certified())throw Error('Certify the active Suitcase.');
    if(!p?.ok||!p.headers||!p.ds71RouteReady)throw Error('Select an available source and inspect its headers.');
    if(d.rangeError)throw Error(d.rangeError);
    if(!p.chosen.length||p.chosen.length>ds71ColumnLimit)throw Error(p.chosen.length?'Select no more than 32 columns.':'Select at least one column.');
    ds30.name(d.ref.node.name);
    // Header identity is preserved. The legacy engine has a unique, non-empty alias
    // contract; refuse ambiguous original headers rather than silently rename them.
    const seen=new Set(['RID']);
    for(const n of p.chosen){const h=p.headers[n-1];cp025Alias(h);if(aliasDefault(p,n-1)!==h||seen.has(h))throw Error('Original source header is not a distinct supported Store column: '+h);seen.add(h)}
    p.savedWorkAlias=d.ref.node.name;
    draftFor(d.ref,p);
    const j=subFrom(d.ref),master=ds30.key(j.name)==='workflow definition'?'Materialization workflow':'Workflow definition';
    // Temporary Build 70 serializer bridge, pending agreement on the flat grammar.
    return {job:j,text:ds30.serialize({main:[master],procedures:[{name:master,calls:[j.name]}],subprocedures:[j]})};
  }
  function selectionPaint(d,p){
    const entries=p?.headers?ds71Matches(p.headers,d.filter):[],matchesSelected=entries.filter(x=>p.chosen.includes(x.ordinal)).length;
    const visible=d.only?entries.filter(x=>p.chosen.includes(x.ordinal)):entries,limit=20;
    d.page=Math.max(0,Math.min(d.page,Math.max(0,Math.ceil(visible.length/limit)-1)));
    const start=d.page*limit,shown=visible.slice(start,start+limit),list=by('list');list.replaceChildren();
    for(const item of shown){
      const row=document.createElement('label');row.className='ds71-col';
      const cb=document.createElement('input');cb.type='checkbox';cb.checked=p.chosen.includes(item.ordinal);cb.disabled=blocked()||(!cb.checked&&p.chosen.length>=ds71ColumnLimit);cb.setAttribute('aria-label','Select column '+item.ordinal+' '+item.header);
      const number=document.createElement('span');number.textContent=String(item.ordinal);const header=document.createElement('span');header.textContent=item.header||'(empty header)';row.append(cb,number,header);list.append(row);
      cb.onchange=()=>{if(blocked())return;const next=ds71Bulk(p.chosen,[item],cb.checked);if(next.length>ds71ColumnLimit){cb.checked=p.chosen.includes(item.ordinal);return}p.chosen=next;syncSelection(d,p);};
    }
    if(!shown.length){const span=document.createElement('p');span.className='muted small';span.textContent=p?.headers?'No matching columns.':'Select a source CSV.';list.append(span)}
    by('total').textContent=(p?.chosen.length||0)+' / '+ds71ColumnLimit+' columns selected'+(p?.headers?' · '+p.headers.length.toLocaleString()+' source columns':'');
    by('matches').textContent=entries.length.toLocaleString()+' matching headers; '+matchesSelected+' selected'+((p?.chosen?.length||0)>matchesSelected?'; '+(p.chosen.length-matchesSelected)+' selected outside filter':'');
    by('page').textContent=shown.length?(start+1)+'–'+(start+shown.length)+' of '+visible.length.toLocaleString()+' columns':'0 matching columns';
    by('prev').disabled=blocked()||d.page===0;by('next').disabled=blocked()||start+limit>=visible.length;
    const selectionSize=p?.chosen.length||0,overflow=selectionSize+entries.length-matchesSelected>ds71ColumnLimit;
    by('all').disabled=blocked()||!p?.headers||p.headers.length>ds71ColumnLimit;by('all').title=p?.headers?.length>ds71ColumnLimit?'Source exceeds the 32-column Work Order limit. Select individual columns or ranges.':'Select every source column';
    by('clear').disabled=blocked()||!p?.headers;
    by('select-matches').disabled=blocked()||!entries.length||matchesSelected===entries.length||overflow;by('deselect-matches').disabled=blocked()||!matchesSelected;
    by('match-limit').hidden=!overflow||matchesSelected===entries.length;
  }
  function paintValidity(d,p){
    let valid=null,error='';try{valid=config(d,p)}catch(e){error=e.message;}
    by('range-error').textContent=d.rangeError;by('range-error').hidden=!d.rangeError;
    by('configuration').textContent=valid?'Configuration valid':error;by('configuration').className=valid?'cert-status small':'small muted';
    for(const id of ['view','export','run'])by(id).disabled=!valid||blocked();
    by('execution').textContent=d.previous?(valid?.text===d.previous.text?'Executed; Receipt: ':'Previous configuration executed; Receipt: ')+d.previous.receipt:'Not executed';
  }
  function syncSelection(d,p){d.rangeError='';d.rangeText=ds71FormatRange(p.chosen);by('ranges').value=d.rangeText;selectionPaint(d,p);paintValidity(d,p);}
  async function inspect(d,s,p){
    if(!p||blocked()||d.target!==suitcase)return;
    try{
      d.notice='';p.ds71RouteReady=false;await cp019Inspect(d.ref,s);
      if(d.target!==suitcase||state(d.ref).items[0]!==p||!p.ok)return;
      preparing=true;render();
      const target=d.target,guard=()=>{if(suitcase!==target||state(d.ref).items[0]!==p)throw Error('Source or Suitcase changed.');};
      const nativeRoute=await cp026Resolve(target.handle,p.name,guard);guard();
      p.ds71Inherited=!!nativeRoute.base;p.alias=nativeRoute.base?.store??p.alias;p.ds71RouteReady=true;
    }catch(e){d.notice='Header or Store inspection refused: '+e.message;}
    finally{preparing=false;render();}
  }
  const originalContent=renderContent;
  renderContent=function(...args){
    if(view!==routeView)return originalContent(...args);
    if(!certified()&&!lock()&&!preparing){view='Suitcases';return originalContent(...args)}
    const d=draft(),r=d.ref,s=state(r),p=s.items[0],files=suitcase&&!suitcase.scanError?suitcase.files.filter(f=>eligibleSource(f.name)):[],off=blocked();
    document.querySelector('.workhead').hidden=false;$('crumb').textContent='Data Preparation / '+featureName;$('heading').textContent=featureName;$('viewstatus').textContent='';
    $('content').innerHTML=`<section id="ds71-editor" class="section wo-section"><div class="sectionbody ds71-fields">
      <label class="field"><span>Work Order Name</span><input type="text" id="ds71-name" maxlength="120" value="${esc(r.node.name)}"${disabled(off)}></label>
      <label class="field"><span>Source CSV</span><select id="ds71-source"${disabled(off)}><option value="">Choose a source CSV…</option>${files.map(f=>`<option value="${esc(f.name)}"${p?.name===f.name?' selected':''}>${esc(f.name)}</option>`).join('')}</select></label>
      ${stageRows(s,'validation')}
      <div class="small muted" id="ds71-source-status">${esc(d.notice||s.validationSummary||s.summary||'Select a source to inspect its headers.')}</div>
      ${p&&!p.ds71RouteReady&&!off?'<button type="button" id="ds71-inspect">Inspect Headers</button>':''}
      <label class="field"><span>Store Alias</span><input id="ds71-store" type="text" value="${esc(p?.alias||'')}"${disabled(off||!p?.ds71RouteReady)}${p?.ds71Inherited?' readonly':''}></label>
      <div class="ds71-row"><h3 id="ds71-columns-heading" class="ds71-section-heading">Select Columns</h3><span id="ds71-total" class="small muted" aria-live="polite"></span></div>
      <div id="ds71-selectors"${p?.headers?'':' hidden'}>
        <div class="ds71-range"><label class="field"><span>Column numbers and ranges</span><input type="text" id="ds71-ranges" placeholder="1-10, 24, 50-55" value="${esc(d.rangeText)}"${disabled(off)}></label><div class="small muted">Use commas to separate individual numbers and inclusive ranges.</div><div id="ds71-range-error" class="ds71-error small" role="alert" hidden></div><div class="actions"><button id="ds71-all"${disabled(off)}>Select All</button><button id="ds71-clear"${disabled(off)}>Clear Selection</button></div><p class="small muted" id="ds71-limit">${ds71LimitMessage}</p></div>
        <div class="ds71-filter" style="margin-top:14px"><label class="field"><span>Filter column header names</span><input type="text" id="ds71-filter" placeholder="Search original source headers" value="${esc(d.filter)}"${disabled(off)}></label><div class="ds71-row"><span id="ds71-matches" class="small muted" aria-live="polite"></span><label><input type="checkbox" id="ds71-only"${d.only?' checked':''}${disabled(off)}> Selected only</label></div><div class="actions"><button id="ds71-select-matches">Select Matching</button><button id="ds71-deselect-matches">Deselect Matching</button></div><p id="ds71-match-limit" class="small muted" hidden>Selecting all matches would exceed 32 columns. Narrow the filter or deselect some columns.</p></div>
        <div class="ds71-col small muted"><span></span><strong>#</strong><strong>Original source header</strong></div><div id="ds71-list" class="ds71-list"></div>
        <div class="ds71-row"><span id="ds71-page" class="small muted"></span><div class="actions"><button id="ds71-prev">Previous</button><button id="ds71-next">Next</button></div></div>
      </div>
      <p class="small muted"${p?.headers?' hidden':''}>Column headers appear after selecting a source.</p>
      <section id="ds71-usage-notes" class="ds71-usage-notes" aria-labelledby="ds71-usage-heading">
        <h3 id="ds71-usage-heading">Usage Notes</h3>
        <p>Selected columns are stored independently so that subsequent analytical operations can access only the columns they need, reducing unnecessary data reads and memory requirements.</p>
        <p>All data rows and their original row identities are preserved. The source CSV remains unchanged. Materialization does not filter rows or transform values.</p>
      </section>
      <label class="field"><span>Comments (optional)</span><textarea id="ds71-comments" class="ds-work-order-comments" maxlength="10000" rows="4"${disabled(off)}>${esc(r.node.notes)}</textarea></label>
      <div class="ds71-row"><span id="ds71-configuration" aria-live="polite"></span><span id="ds71-execution" class="small muted"></span></div>
      <div class="actions"><button type="button" id="ds71-view">View Workflow</button><button type="button" id="ds71-export">Export Workflow</button><button type="button" id="ds71-run" class="primary">Materialize Selected Columns</button></div>
      ${clockMarkup(s,'materialization')}${stageRows(s,'materialization')}<div class="small muted" role="status">${esc(s.materializationSummary||'')}</div>
      <div class="actions" ${d.previous?.preview?'':'hidden'}><button type="button" id="ds72-materialization-preview" class="primary">Preview Result</button></div><p id="ds72-materialization-note" class="small muted" hidden></p>
      <dialog id="ds71-viewer" aria-labelledby="ds71-viewer-title"><div class="ds71-row"><h2 id="ds71-viewer-title" style="margin:0;font-size:22px">View Workflow</h2><button type="button" id="ds71-close-viewer" autofocus>Close</button></div><p class="small muted">Read only · Build 80 uses the temporary Build 70 workflow grammar.</p><pre id="ds71-workflow-text" class="ds30-code-preview" tabindex="0" role="region" aria-label="Workflow script (read only)"></pre><div class="ds71-row" style="margin-top:12px;justify-content:flex-start"><button type="button" id="ds71-copy" class="primary">Copy Workflow</button><span id="ds71-copy-status" role="status" aria-live="polite" class="small muted"></span></div></dialog>
    </div></section>`;
    by('name').oninput=e=>{r.node.name=e.target.value;paintValidity(d,p)};by('comments').oninput=e=>{r.node.notes=e.target.value;paintValidity(d,p)};
    by('source').onchange=e=>{if(blocked())return;const f=files.find(x=>x.name===e.target.value);d.filter='';d.only=false;d.page=0;d.rangeText='';d.rangeError='';d.notice='';s.items=f?[{name:f.name,size:f.size,modified:f.modified,alias:f.name,ok:false,headers:null,chosen:[],edits:{},status:'Not inspected',progress:0}]:[];s.validationTime=null;s.materializationTime=null;s.summary='';s.validationSummary='';s.materializationSummary='';render();if(f)void inspect(d,s,s.items[0]);};
    if(by('inspect'))by('inspect').onclick=()=>void inspect(d,s,p);
    by('store').oninput=e=>{if(p&&!p.ds71Inherited){p.alias=e.target.value;paintValidity(d,p)}};
    by('ranges').oninput=e=>{if(!p?.headers||blocked())return;d.rangeText=e.target.value;try{p.chosen=ds71Ranges(d.rangeText,p.headers.length);d.rangeError=''}catch(e){d.rangeError=e.message}selectionPaint(d,p);paintValidity(d,p)};
    by('ranges').onblur=()=>{if(p?.headers&&!d.rangeError){d.rangeText=ds71FormatRange(p.chosen);by('ranges').value=d.rangeText}};
    by('filter').oninput=e=>{d.filter=e.target.value;d.page=0;selectionPaint(d,p)};by('only').onchange=e=>{d.only=e.target.checked;d.page=0;selectionPaint(d,p)};
    by('prev').onclick=()=>{d.page--;selectionPaint(d,p)};by('next').onclick=()=>{d.page++;selectionPaint(d,p)};
    by('all').onclick=()=>{if(p?.headers&&!blocked()&&p.headers.length<=ds71ColumnLimit){p.chosen=p.headers.map((_,i)=>i+1);syncSelection(d,p)}};by('clear').onclick=()=>{if(p&&!blocked()){p.chosen=[];syncSelection(d,p)}};
    for(const [id,add] of [['select-matches',true],['deselect-matches',false]])by(id).onclick=()=>{if(p?.headers&&!blocked()){const next=ds71Bulk(p.chosen,ds71Matches(p.headers,d.filter),add);if(add&&next.length>ds71ColumnLimit)return;p.chosen=next;syncSelection(d,p)}};
    by('view').onclick=()=>{if(blocked())return;try{ds30PaintPreview(by('workflow-text'),config(d,p).text);by('copy-status').textContent='';by('viewer').showModal()}catch(e){paintValidity(d,p)}};by('close-viewer').onclick=()=>by('viewer').close();
    by('copy').onclick=async()=>{const viewer=by('viewer'),field=by('workflow-text'),status=by('copy-status');if(!viewer.open)return;try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(field.textContent);if(viewer.isConnected&&viewer.open)status.textContent='Workflow copied.';}catch(e){if(!viewer.isConnected||!viewer.open)return;field.focus();const range=document.createRange(),selection=document.getSelection();range.selectNodeContents(field);selection.removeAllRanges();selection.addRange(range);status.textContent='Automatic copy unavailable. Script selected; press Ctrl+C or Command+C to copy.';}};
    by('export').onclick=()=>{if(blocked())return;try{const text=config(d,p).text;downloadWorkflow(text,'Materialization.dsworkflow')}catch(e){paintValidity(d,p)}};
    by('run').onclick=async()=>{
      if(blocked())return;let current;try{current=config(d,p)}catch(e){paintValidity(d,p);return;}
      const target=d.target;busy=true;update();render();
      try{
        await verifySession({target,name:target.certificate});if(target!==suitcase||!certified()||state(r).items[0]!==p)throw Error('Suitcase or source changed.');
        ds30WorkflowRefs.add(r);await materializeBatch(r,s);
        if(!p.materializationCommitted||!p.ds30ReceiptRetained)throw Error(p.materializationStatus||s.summary||'Materialization did not retain Store and Receipt.');
        d.previous={text:current.text,receipt:p.ds30ReceiptFilename,preview:executedSnapshots.get(r)?.preview};p.ds71Inherited=true;p.alias=current.job.store;d.notice='';
      }catch(e){d.notice='Execution refused: '+e.message;}
      finally{ds30WorkflowRefs.delete(r);busy=false;await scanSuitcase(target).catch(()=>{});render();if(loaded?.model.jobs.length>1&&certified())void autoPlan();}
    };
    selectionPaint(d,p);paintValidity(d,p);
    const preview=el("ds72-materialization-preview"),note=el("ds72-materialization-note"),binding=d.previous?.preview;
    const problem=binding?ds72PreviewProblem(binding):"";preview.hidden=!binding;preview.disabled=blocked()||!!problem;note.hidden=!problem;note.textContent=problem;
    preview.onclick=()=>{if(binding&&!blocked())void ds72OpenPreview(binding,{label:"Return to Work Order",id:"ds72-return-work-order",ready:()=>!blocked()&&session===d&&d.target===suitcase&&certified(),back:()=>{view=routeView;selection=null;render();el("ds72-materialization-preview")?.focus();}});};
  };
  button.onclick=()=>{if(!blocked()&&certified()){draft();view=routeView;selection=null;render();$('heading')?.focus?.({preventScroll:true})}};
  // This direct authoring view has no HTML snapshot exporter; do not bind
  // the inherited generic action. Other views keep their native export paths.
  const inheritedExportBind=dsWorkspaceExportBind;
  dsWorkspaceExportBind=function(...args){if(view===routeView)return;return inheritedExportBind(...args);};
  const inheritedRender=render;
  render=function(...args){const result=inheritedRender(...args);if(view===routeView){$('viewstatus').hidden=true;button.setAttribute('aria-current','true');$('ds46-master').hidden=true;$('ds46-jump-orders').hidden=true;$('ds46-jump-features').hidden=true}else{$('ds46-jump-orders').hidden=false;$('ds46-jump-features').hidden=false}return result;};
};

// Build 72: direct Create Filter Mask editor; native mask adapter and Rust/WASM unchanged.
ds72FinalizeFilterMask=()=>{
  const routeView='DS72 Direct Filter Mask',featureName='Create Filter Mask';
  const button=document.querySelector('[data-ds46-feature="filtermask"]');
  if(!button)throw Error('Build 72 filter mask navigation anchor missing');
  let session=null,kernel=null,kernelError='',kernelLoading=false,executing=false;
  const blocked=()=>executing||busy||reading||choosing||lock()||validation?.phase==='checking';
  const by=id=>document.getElementById('ds72-'+id);
  const mapFor=d=>cp031CurrentGUI().find(m=>m.store===d.store);
  const nameFor=(map,column)=>map?.rows.find(row=>cp032IsCol(row)&&row[7]===column)?.[6]||'';
  function draft(){
    if(session?.target!==suitcase)session={target:suitcase,store:'',ref:{kind:'procedure',order:{name:'Filter mask workflow'},node:{id:newUuidV4(),fxId:'filtermask',name:featureName,notes:'',enabled:true}},previous:null,notice:''};
    return session;
  }
  async function previewResult(d){
    if(blocked())return;
    await ds72OpenPreview(d.previous.preview,{label:'Return to Work Order',id:'ds72-return-work-order',ready:()=>!blocked()&&session===d&&d.target===suitcase&&certified(),back:()=>{
      view=routeView;selection=null;render();const b=by('preview-result');b?.scrollIntoView({block:'nearest',behavior:'instant'});b?.focus({preventScroll:true});
    }});
  }
  async function prepareKernel(){
    if(kernel||kernelLoading||kernelError)return;
    kernelLoading=true;
    try{kernel=await ds32Core.create('preserve')}catch(e){kernelError=e.message}
    finally{kernelLoading=false;if(view===routeView)render();}
  }
  function config(d){
    if(!certified())throw Error('Certify the active Suitcase.');
    const p=ds32State(d.ref),map=mapFor(d);
    if(!map)throw Error('Choose an available Store.');
    p.map=map.name;
    ds30.name(d.ref.node.name);
    const model=ds32Model(d.ref);
    ds32Draft(d.ref);
    if(p.mode==="SAMPLE"){if(p.population===undefined)throw Error(d.populationError||'Reading available Store rows…');ds80SampleConfig(model,p.population);}
    else {
    if(kernelError)throw Error('Mask validation unavailable: '+kernelError);
    if(!kernel)throw Error('Preparing mask validation…');
    // The same Rust configuration validator used by the native runner refuses
    // malformed numeric and temporal literals and reversed ranges before export.
    kernel.reset();ds32Core.prepare(kernel,model);
    }
    const master=ds30.key(model.name)==='workflow definition'?'Filter mask workflow':'Workflow definition';
    const text=ds30.serialize({main:[master],procedures:[{name:master,calls:[model.name]}],subprocedures:[model]});
    return {model,text,owner:ds32AliasOwner(map,p.output)};
  }
  async function readPopulation(d){
    const p=ds32State(d.ref),map=mapFor(d);delete p.population;d.populationError='';const token=d.populationToken=Symbol();
    if(!map||p.mode!=='SAMPLE')return;
    try{const live=await ds80Population(d.target.handle,map,()=>{if(d.target!==suitcase||d.populationToken!==token)throw Error('Store changed.');});if(d.populationToken!==token)return;p.population=live.count;}
    catch(e){if(d.populationToken!==token)return;d.populationError=e.message;}
    if(view===routeView&&session===d&&d.target===suitcase)render();
  }
  const style=document.createElement('style');style.textContent=`
    #ds72-editor .ds72-fields{display:grid;gap:12px}
    #ds72-editor .field{margin:0;min-width:0;max-width:none}
    #ds72-editor .ds72-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    #ds72-editor .ds72-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    #ds72-editor input:not([type=checkbox]):not([type=radio]),#ds72-editor textarea,#ds72-editor select{width:100%;box-sizing:border-box;min-width:0}
    #ds72-editor .ds72-checks{display:flex;flex-wrap:wrap;gap:12px}
    #ds72-editor .ds72-alias-warning{color:#ffd28b;overflow-wrap:anywhere}
    button.ds72-context-return{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#163b38;border-color:#49ad9e;color:#a7f3df;font-weight:600}
    button.ds72-context-return:hover:not(:disabled){background:#214b47;border-color:#77d9c5;color:#d4fff2}
    button.ds72-context-return:focus-visible{outline:2px solid #77d9c5;outline-offset:2px}
    button.ds72-context-return:disabled{opacity:.45;cursor:not-allowed}
    .ds72-return-arrow{font-size:1.12em;line-height:1;flex:none}

    .ds72-direct-monitor{border:1px solid #786391;border-radius:10px;padding:14px;display:grid;gap:10px;background:var(--panel,#17131f)}
    .ds72-direct-monitor progress{width:100%;height:12px;accent-color:#a78bfa}
    .ds72-direct-monitor[data-state=completed] #ds72-direct-state{color:#a7f3df}
    .ds72-direct-monitor[data-state=stopped] #ds72-direct-state{color:#ffc2cb}
    .ds72-direct-monitor[data-state=cancelled] #ds72-direct-state{color:#ffd28b}
    #ds72-editor [hidden],#ds72-result-actions:has(button[hidden]){display:none!important}
    #ds72-viewer{width:min(1040px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);box-sizing:border-box;overflow:auto;padding:20px;border:1px solid #786391;border-radius:12px;background:var(--panel,#17131f);color:#eee8f4}
    #ds72-viewer::backdrop{background:rgba(0,0,0,.65)}
    #ds72-workflow-text{height:clamp(220px,54vh,620px);max-height:none;resize:vertical;white-space:pre;overflow-wrap:normal;font-size:14px}
    @media(max-width:850px){#ds72-editor .ds72-pair{grid-template-columns:1fr}}
  `;document.head.append(style);
  const labels={TEXT:'Text',NUMERIC:'Numeric',DATETIME:'Date and Time',BLANK:'Blank',EXCEPTION:'Exception'};
  const label=s=>s.toLowerCase().replaceAll('_',' ').replace(/^./,x=>x.toUpperCase());
  const opt=(v,t,selected)=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(t)+'</option>';
  function paint(d){
    let valid=null,error='';try{valid=config(d)}catch(e){error=e.message}
    const p=ds32State(d.ref),map=mapFor(d);
    let aliasNotice='';
    if(map&&p.output.trim()){
      try{if(ds32AliasOwner(map,p.output))aliasNotice='This Mask Alias already exists in the selected Store. Creating this mask will ask you to confirm a new version; the previous version will remain in history.'}
      catch(e){aliasNotice=e.message;}
    }
    by('alias-notice').textContent=aliasNotice;by('alias-notice').hidden=!aliasNotice;
    by('configuration').textContent=valid?'Configuration valid':error;by('configuration').className=valid?'cert-status small':'small muted';
    for(const id of ['view','export','run'])by(id).disabled=!valid||blocked();
    by('execution').textContent=d.previous?(valid?.text===d.previous.text?'Executed; Receipt: ':'Previous configuration executed; Receipt: ')+d.previous.receipt:'Not executed';
    const resultButton=by('preview-result'),resultNotice=by('preview-note');
    if(d.previous){
      const problem=ds72PreviewProblem(d.previous.preview);
      resultButton.hidden=false;resultButton.disabled=blocked()||!!problem;
      resultNotice.textContent=problem;resultNotice.hidden=!problem;
    }else{resultButton.hidden=true;resultButton.disabled=true;resultNotice.hidden=true;resultNotice.textContent='';}

  }
  const originalContent=renderContent;
  renderContent=function(...args){
    if(view!==routeView){
      const rendered=originalContent(...args);
      const context=ds72PreviewReturn;
      if(view==='Preview Data'&&context?.target===suitcase&&context.state===ds34State){
        const toolbar=$('ds34Run')?.parentElement;
        if(toolbar){
          const back=document.createElement('button');back.type='button';back.id=context.id;back.className='ds72-context-return';
          const arrow=document.createElement('span');arrow.className='ds72-return-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='←';
          back.append(arrow,document.createTextNode(context.label));
          back.disabled=!context.ready()||!!activeMat;back.onclick=()=>{
            if(!context.ready()||activeMat||ds72PreviewReturn!==context)return;
            clearTimeout(ds34State?.scrollTimer);ds72PreviewReturn=null;context.back();
          };
          toolbar.prepend(back);
        }
      }else if(context)ds72PreviewReturn=null;
      return rendered;
    }
    if(!certified()&&!lock()&&!executing){view='Suitcases';return originalContent(...args)}
    const d=draft(),r=d.ref,p=ds32State(r),maps=cp031CurrentGUI(),map=mapFor(d),off=blocked();
    if(map)p.map=map.name;
    const cols=(map?.rows||[]).filter(cp032IsCol);
    const select=(id,caption,options,value,extra=false)=>'<label class="field"><span>'+caption+'</span><select id="ds72-'+id+'"'+disabled(off||extra)+'>'+options.map(([v,t])=>opt(v,t,value)).join('')+'</select></label>';
    const input=(id,caption,value,placeholder='')=>'<label class="field"><span>'+caption+'</span><input type="text" id="ds72-'+id+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"'+disabled(off)+'></label>';
    const temporal=p.mode==='DATETIME',comparison=(id,caption,v)=> (temporal&&p.op!=='NOT_EQUALS'?'<label class="field"><span>'+caption+' — date (optional shortcut)</span><input type="date" id="ds72-'+id+'-date"'+disabled(off)+'></label>':'')+input(id,caption+(temporal?' (canonical; optional time)':''),v,temporal?'YYYY.MM.DD.HH.mm.ss.SSS':'');
    const sample=p.mode==='SAMPLE';let detail='';
    if(sample)detail='';
    else if(p.mode==='EXCEPTION')detail='<fieldset><legend>Exception codes (select one or more)</legend><div class="ds72-checks">'+ds32Core.codes.map(c=>'<label><input type="checkbox" id="ds72-code-'+c+'"'+(p.codes.includes(c)?' checked':'')+disabled(off)+'> '+c+'</label>').join('')+'</div></fieldset>';
    else if(p.mode!=='BLANK')detail=comparison('a',p.op==='BETWEEN'?'From (inclusive)':'Comparison Value',p.a)+(p.op==='BETWEEN'?comparison('b','To (inclusive)',p.b):'')+(p.mode==='TEXT'?'<label><input type="checkbox" id="ds72-case"'+(p.sensitive?' checked':'')+disabled(off)+'> Case sensitive</label>':'');
    const guidance={SAMPLE:'Sample exactly the requested number of distinct original row positions without replacement. The same seed, population and DS_SAMPLE_V1 algorithm reproduce the same positions. No shuffled SRID is retained; ensure the source Store has not changed.',TEXT:'Choose whether text matching is case sensitive and how boundary whitespace is treated.',NUMERIC:'Enter numeric comparisons; Between includes both endpoints. Invalid numeric comparison values are refused.',DATETIME:'Use canonical date/time values. Between includes both endpoints; the date shortcut for Equals selects the whole day.',BLANK:'Choose whether to test empty values or blank values; the selected whitespace policy applies.',EXCEPTION:'Select one or more reserved exception codes.'}[p.mode];
    document.querySelector('.workhead').hidden=false;$('crumb').textContent='Data Preparation / '+featureName;$('heading').textContent=featureName;$('viewstatus').textContent='';
    $('content').innerHTML=`<section id="ds72-editor" class="section wo-section"><div class="sectionbody ds72-fields">
      <label class="field"><span>Work Order Name</span><input type="text" maxlength="120" id="ds72-name" value="${esc(r.node.name)}"${disabled(off)}></label>
      ${select('store','Store',[['','Choose Store…'],...maps.map(m=>[m.store,m.store])],d.store)}
      <fieldset><legend>Mask Method</legend><div class="ds72-checks"><label><input id="ds72-method-condition" type="radio" name="ds72-method" value="condition"${sample?'':' checked'}${disabled(off)}> Column condition</label><label><input id="ds72-method-sample" type="radio" name="ds72-method" value="sample"${sample?' checked':''}${disabled(off)}> Random sample</label></div></fieldset>
      ${sample?`<div class="field"><span>Available rows</span><strong id="ds72-population">${p.population===undefined?esc(d.populationError||(!map?'Choose Store…':'Reading available rows…')):p.population.toLocaleString()}</strong></div>
      ${input('sample-size','Sample Size (rows)',p.sampleSize??'','1000')}${input('seed','Random Seed',p.seed??'','Enter a reproducible seed')}`:`
      ${select('column','Source Column' ,[['','Choose column…'],...cols.map(row=>[row[7],row[6]])],p.column,!map)}
      <div class="ds72-pair">${select('mode','Comparison Mode',ds32Core.modes.map(m=>[m,labels[m]]),p.mode)}${select('operator','Operator',ds32Core.operators[p.mode].map(o=>[o,label(o)]),p.op)}</div>
      ${detail}
      ${select('whitespace','Whitespace Policy',ds32Core.policies.map(v=>[v,ds36Labels[v]]),p.whitespace)}`}
      ${input('alias','Mask Alias',p.output)}
      <p id="ds72-alias-notice" class="small ds72-alias-warning" role="status" aria-live="polite" hidden></p>
      <section id="ds72-usage-notes" class="ds71-usage-notes" aria-labelledby="ds72-usage-heading">
        <h3 id="ds72-usage-heading">Usage Notes</h3>
        <p>Filter masks identify rows that satisfy a specified condition, allowing the same selection to be reused in subsequent analytical operations.</p>
        <p>A filter mask does not delete rows, change column values or modify the original source. It remains associated with the Store and its original row identities.</p>
        <p id="ds72-mode-guidance">${esc(guidance)}</p>
      </section>
      <label class="field"><span>Comments (optional)</span><textarea id="ds72-comments" class="ds-work-order-comments" maxlength="10000" rows="4"${disabled(off)}>${esc(r.node.notes||'')}</textarea></label>
      <div class="ds72-row"><span id="ds72-configuration" aria-live="polite"></span><span id="ds72-execution" class="small muted"></span></div>
      <div class="actions"><button type="button" id="ds72-view">View Workflow</button><button type="button" id="ds72-export">Export Workflow</button><button type="button" class="primary" id="ds72-run">Create Filter Mask</button><button type="button" data-execution-console>View Execution Console</button></div>
      ${ds72DirectMarkup(d)}
      <p class="small" id="ds32Status" role="status">${esc(d.notice||p.mat?.text||'One governed MASK; all original rows remain.')}</p>
      <div class="actions" id="ds72-result-actions"><button type="button" id="ds72-preview-result" class="primary" hidden disabled>Preview Result</button></div>
      <p id="ds72-preview-note" class="small muted" role="status" hidden></p>
      <dialog id="ds72-viewer" aria-labelledby="ds72-viewer-title"><div class="ds72-row"><h2 id="ds72-viewer-title" style="margin:0;font-size:22px">View Workflow</h2><button type="button" id="ds72-close-viewer" autofocus>Close</button></div><p class="small muted">Read only · Build 80 uses the temporary Build 70 workflow grammar.</p><pre id="ds72-workflow-text" class="ds30-code-preview" tabindex="0" role="region" aria-label="Workflow script (read only)"></pre><div class="ds72-row" style="margin-top:12px;justify-content:flex-start"><button type="button" id="ds72-copy" class="primary">Copy Workflow</button><span id="ds72-copy-status" role="status" aria-live="polite" class="small muted"></span></div></dialog>
    </div></section>`;
    by('name').oninput=e=>{r.node.name=e.target.value;paint(d)};
    by('comments').oninput=e=>{r.node.notes=e.target.value;paint(d)};
    by('store').onchange=e=>{d.store=e.target.value;p.map=mapFor(d)?.name||'';p.column='';p.output=sample?'Random_Sample_Mask':'';d.notice='';delete p.population;render();void readPopulation(d)};
    by('method-sample').onchange=()=>{p.mode='SAMPLE';p.column='';p.output='Random_Sample_Mask';p.sampleSize??='';p.seed??='';p.samplePolicy=DS80_SAMPLE_POLICY;d.notice='';render();void readPopulation(d)};
    by('method-condition').onchange=()=>{d.populationToken=Symbol();delete p.population;p.mode='TEXT';p.op='EQUALS';p.column='';p.output='';p.a=p.b='';p.whitespace='preserve';d.notice='';render()};
    if(sample){by('sample-size').oninput=e=>{p.sampleSize=e.target.value;paint(d)};by('seed').oninput=e=>{p.seed=e.target.value;paint(d)};}

    if(by('column'))by('column').onchange=e=>{const old=nameFor(map,p.column);if(!p.output||p.output===old+'_Mask'){const next=nameFor(map,e.target.value);p.output=next?next+'_Mask':''}p.column=e.target.value;d.notice='';render()};
    if(by('mode'))by('mode').onchange=e=>{p.mode=e.target.value;p.op=ds32Core.operators[p.mode][0];p.a=p.b='';d.notice='';render()};
    if(by('operator'))by('operator').onchange=e=>{p.op=e.target.value;if(p.op!=='BETWEEN')p.b='';render()};
    for(const [id,key] of [['a','a'],['b','b']]){
      if(by(id))by(id).oninput=e=>{p[key]=e.target.value;paint(d)};
      if(by(id+'-date'))by(id+'-date').onchange=e=>{if(!e.target.value)return;const day=e.target.value.replaceAll('-','.');if(p.op==='EQUALS'){p.op='BETWEEN';p.a=day+'.00.00.00.000';p.b=day+'.23.59.59.999';render();return}const end=key==='b'||['AFTER','ON_OR_BEFORE'].includes(p.op);p[key]=day+(end?'.23.59.59.999':'.00.00.00.000');by(id).value=p[key];paint(d)};
    }
    if(by('case'))by('case').onchange=e=>{p.sensitive=e.target.checked;paint(d)};
    for(const c of ds32Core.codes)if(by('code-'+c))by('code-'+c).onchange=e=>{p.codes=e.target.checked?[...new Set([...p.codes,c])]:p.codes.filter(x=>x!==c);paint(d)};
    if(by('whitespace'))by('whitespace').onchange=e=>{p.whitespace=e.target.value;paint(d)};
    by('alias').oninput=e=>{p.output=e.target.value;paint(d)};
    by('view').onclick=()=>{if(blocked())return;try{ds30PaintPreview(by('workflow-text'),config(d).text);by('copy-status').textContent='';by('viewer').showModal()}catch(e){paint(d)}};
    by('close-viewer').onclick=()=>by('viewer').close();
    by('copy').onclick=async()=>{const viewer=by('viewer'),field=by('workflow-text'),status=by('copy-status');if(!viewer.open)return;try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(field.textContent);if(viewer.isConnected&&viewer.open)status.textContent='Workflow copied.'}catch(e){if(!viewer.isConnected||!viewer.open)return;field.focus();const range=document.createRange(),selection=document.getSelection();range.selectNodeContents(field);selection.removeAllRanges();selection.addRange(range);status.textContent='Automatic copy unavailable. Script selected; press Ctrl+C or Command+C to copy.'}};
    by('export').onclick=()=>{if(blocked())return;try{downloadWorkflow(config(d).text,'Create Filter Mask.dsworkflow')}catch(e){paint(d)}};
    by('preview-result').onclick=()=>void previewResult(d);
    by('run').onclick=async()=>{
      if(blocked())return;let current;try{current=config(d)}catch(e){paint(d);return}
      const target=d.target;executing=true;busy=true;d.notice='';ds72StartDirect(d);update();render();
      try{
        await verifySession({target,name:target.certificate});
        if(target!==suitcase||!certified())throw Error('Suitcase changed.');
        // Native preflight independently rechecks the current alias owner and
        // explicitly confirms existing-mask updates before writing any Work Order.
        const facts=await ds32Run(r);
        if(facts?.result!=='SUCCESS'||!facts.receipt)throw Error('Mask operation did not retain a successful Receipt.');
        d.previous={text:current.text,receipt:facts.receipt,preview:ds72ResultBinding(target,facts)};d.notice='';ds72FinishDirect(true);
      }catch(e){ds72FinishDirect(false,e.message);d.notice='Execution refused: '+e.message;appendLog('[Create Filter Mask] '+e.message);}
      finally{executing=false;busy=false;await scanSuitcase(target).catch(()=>{});render();if(loaded?.model.jobs.length>1&&certified())void autoPlan();}
    };
    cp031BindConsoleShortcut();paint(d);ds72PaintDirect();
  };
  button.onclick=()=>{if(!blocked()&&certified()){draft();view=routeView;selection=null;render();void prepareKernel();$('heading')?.focus?.({preventScroll:true})}};
  const inheritedExportBind=dsWorkspaceExportBind;
  dsWorkspaceExportBind=function(...args){if(view===routeView)return;return inheritedExportBind(...args)};
  const inheritedRender=render;
  render=function(...args){const result=inheritedRender(...args);if(view!=='Preview Data'||ds72PreviewReturn?.target!==suitcase)ds72PreviewReturn=null;if(view===routeView){$('viewstatus').hidden=true;button.setAttribute('aria-current','true');$('ds46-master').hidden=true;$('ds46-jump-orders').hidden=true;$('ds46-jump-features').hidden=true}return result};
};

// Build 75: five-operand direct editor, using the exact same certified
// MASK runner, portable workflow authoring, monitor and result binding.
ds75FinalizeCombineMasks=()=>{
  const routeView='DS75 Direct Combine Masks',featureName='Combine Filter Masks';
  const button=document.querySelector('[data-ds46-feature="combinemasks"]');
  if(!button)throw Error('Build 75 combine navigation anchor missing');
  let session=null,executing=false;
  const blocked=()=>executing||busy||reading||choosing||lock()||validation?.phase==='checking';
  const by=id=>document.getElementById('ds72-'+id);
  const mapFor=d=>cp031CurrentGUI().find(m=>m.store===d.store);
  const nameFor=(map,id)=>map?.rows.find(row=>cp032IsMask(row)&&row[7]===id)?.[6]||'';
  const quote=s=>"'"+s.replaceAll("'","''")+"'";
  const opt=(v,t,selected)=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(t)+'</option>';
  const opLabel=o=>o.replaceAll('_',' ');
  function draft(){
    if(session?.target!==suitcase)session={target:suitcase,store:'',masks:['',''],operators:['AND'],unary:false,autoAlias:true,ref:{kind:'procedure',order:{name:'Combine masks workflow'},node:{id:newUuidV4(),fxId:'combinemasks',name:featureName,notes:'',enabled:true}},previous:null,notice:''};
    return session;
  }
  function sync(d){
    const p=ds32State(d.ref),map=mapFor(d);
    p.map=map?.name||'';p.column=d.masks[0]||'';p.other=d.unary?'':d.masks[1]||'';p.op=d.unary?'NOT':d.operators[0];
    if(!d.unary&&d.masks.length>2)p.chain={masks:d.masks.slice(),operators:d.operators.slice()};else delete p.chain;
    return p;
  }
  function suggest(d){
    if(!d.autoAlias)return;
    const map=mapFor(d),p=sync(d),names=d.masks.slice(0,d.unary?1:2).map(v=>nameFor(map,v));
    p.output=names[0]?(d.unary?'NOT_'+names[0]:names[1]?names[0]+'_'+d.operators[0]+'_'+names[1]+(d.masks.length>2?'_Combined':''):'').slice(0,240):'';
  }
  function config(d){
    if(!certified())throw Error('Certify the active Suitcase.');
    const p=sync(d),map=mapFor(d);
    if(!map)throw Error('Choose an available Store.');
    const refs=d.unary?d.masks.slice(0,1):d.masks;
    if(refs.some(v=>!v)||refs.length>32||(!d.unary&&refs.length<2))throw Error('Select all compatible masks (2–32, or one for NOT).');
    ds30.name(d.ref.node.name);
    const model=ds32Model(d.ref);ds32Draft(d.ref);
    const master=ds30.key(model.name)==='workflow definition'?'Combine masks workflow':'Workflow definition';
    return {model,text:ds30.serialize({main:[master],procedures:[{name:master,calls:[model.name]}],subprocedures:[model]}),owner:ds32AliasOwner(map,p.output)};
  }
  function expression(d){
    const map=mapFor(d),masks=d.masks.slice(0,d.unary?1:d.masks.length).map((v,i)=>nameFor(map,v)||'Mask '+String(i+1));
    return d.unary?'(NOT '+quote(masks[0])+')':ds75Expression({masks,operators:d.operators},quote,true);
  }
  function paint(d){
    const p=sync(d),map=mapFor(d);
    let valid=null,error='';try{valid=config(d)}catch(e){error=e.message}
    let warning='';
    if(map&&p.output.trim())try{if(ds32AliasOwner(map,p.output))warning='This Mask Alias already exists in the selected Store. Combining these masks will ask you to confirm a new version; the previous version will remain in history.'}catch(e){warning=e.message}
    by('alias-notice').textContent=warning;by('alias-notice').hidden=!warning;
    by('expression').textContent=expression(d);
    by('configuration').textContent=valid?'Configuration valid':error;by('configuration').className=valid?'cert-status small':'small muted';
    for(const id of ['view','export','run'])by(id).disabled=!valid||blocked();
    by('execution').textContent=d.previous?(valid?.text===d.previous.text?'Executed; Receipt: ':'Previous configuration executed; Receipt: ')+d.previous.receipt:'Not executed';
    const resultButton=by('preview-result'),resultNotice=by('preview-note');
    if(d.previous){const problem=ds72PreviewProblem(d.previous.preview);resultButton.hidden=false;resultButton.disabled=blocked()||!!problem;resultNotice.textContent=problem;resultNotice.hidden=!problem;}
    else{resultButton.hidden=true;resultButton.disabled=true;resultNotice.hidden=true;resultNotice.textContent='';}
  }
  const style=document.createElement('style');style.textContent=`
    #ds75-operands{display:grid;gap:8px;max-height:480px;overflow:auto;padding:4px}
    #ds75-operands .ds75-operand{display:grid;grid-template-columns:minmax(100px,1fr) minmax(160px,2.5fr) auto;gap:8px;align-items:end}
    #ds75-operands .ds75-row-actions{display:flex;gap:4px;flex-wrap:nowrap}
    #ds75-operands .ds75-row-actions button{min-width:35px;padding:7px}
    #ds72-expression{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;min-height:0}
    @media(max-width:1050px){#ds75-operands .ds75-operand{grid-template-columns:minmax(92px,1fr) minmax(125px,2fr)}#ds75-operands .ds75-row-actions{grid-column:2;justify-content:flex-end}}
  `;document.head.append(style);
  const originalContent=renderContent;
  renderContent=function(...args){
    if(view!==routeView)return originalContent(...args);
    if(!certified()&&!lock()&&!executing){view='Suitcases';return originalContent(...args)}
    const d=draft(),r=d.ref,p=sync(d),maps=cp031CurrentGUI(),map=mapFor(d),off=blocked();
    const available=(map?.rows||[]).filter(cp032IsMask);
    const select=(id,caption,options,value,extra=false)=>'<label class="field"><span>'+caption+'</span><select id="ds72-'+id+'"'+disabled(off||extra)+'>'+options.map(([v,t])=>opt(v,t,value)).join('')+'</select></label>';
    const maskSelect=(i)=>select('mask-'+i,'Mask '+String(i+1),[['','Choose mask…'],...available.map(row=>[row[7],row[6]])],d.masks[i],!map);
    const row=(i)=>'<div class="ds75-operand">'+(i?select('operator-'+i,'Operator',ds75Operators.map(o=>[o,opLabel(o)]),d.operators[i-1]):'<span class="small muted">'+(d.unary?'NOT':'First mask')+'</span>')+maskSelect(i)+(d.unary?'':'<div class="ds75-row-actions"><button type="button" aria-label="Move mask '+String(i+1)+' up" id="ds72-up-'+i+'"'+disabled(off||i===0)+'>↑</button><button type="button" aria-label="Move mask '+String(i+1)+' down" id="ds72-down-'+i+'"'+disabled(off||i===d.masks.length-1)+'>↓</button><button type="button" aria-label="Remove mask '+String(i+1)+'" id="ds72-remove-'+i+'"'+disabled(off||d.masks.length<=2)+'>×</button></div>')+'</div>';
    document.querySelector('.workhead').hidden=false;$('crumb').textContent='Data Preparation (CSV) / '+featureName;$('heading').textContent=featureName;$('viewstatus').textContent='';
    $('content').innerHTML=`<section id="ds72-editor" class="section wo-section"><div class="sectionbody ds72-fields">
      <label class="field"><span>Work Order Name</span><input type="text" maxlength="120" id="ds72-name" value="${esc(r.node.name)}"${disabled(off)}></label>
      ${select('store','Store',[['','Choose Store…'],...maps.map(m=>[m.store,m.store])],d.store)}
      ${select('composition','Composition',[['binary','Combine masks (2–32)'],['unary','NOT (one mask)']],d.unary?'unary':'binary')}
      <div id="ds75-operands">${Array.from({length:d.unary?1:d.masks.length},(_,i)=>row(i)).join('')}</div>
      ${d.unary?'':'<div class="ds72-row"><button type="button" id="ds72-add-mask"'+disabled(off||!map||d.masks.length>=32)+'>Add Mask</button><span class="small muted">'+d.masks.length+' of 32 masks</span></div>'}
      <label class="field"><span>Logical Expression (read only)</span><pre id="ds72-expression" class="ds30-code-preview" tabindex="0"></pre></label>
      <label class="field"><span>Mask Alias</span><input type="text" id="ds72-alias" value="${esc(p.output)}"${disabled(off)}></label>
      <p id="ds72-alias-notice" class="small ds72-alias-warning" role="status" aria-live="polite" hidden></p>
      <section id="ds72-usage-notes" class="ds71-usage-notes" aria-labelledby="ds72-usage-heading">
        <h3 id="ds72-usage-heading">Usage Notes</h3>
        <p>Choose two to 32 masks from the same Store, or select NOT for one mask. The expression is evaluated from left to right as shown. Moving a mask changes its position; operators remain between positions.</p>
        <p>AND requires both sides, OR at least one, XOR exactly one of the two sides, AND NOT the left side but not the right. NOT complements every bit, including prior invalid nonmatches.</p>
        <p>Creates one reusable governed MASK. No intermediate MASKs are saved; original rows, masks, and Store lineage are preserved.</p>
      </section>
      <label class="field"><span>Comments (optional)</span><textarea id="ds72-comments" class="ds-work-order-comments" maxlength="10000" rows="4"${disabled(off)}>${esc(r.node.notes||'')}</textarea></label>
      <div class="ds72-row"><span id="ds72-configuration" aria-live="polite"></span><span id="ds72-execution" class="small muted"></span></div>
      <div class="actions"><button type="button" id="ds72-view">View Workflow</button><button type="button" id="ds72-export">Export Workflow</button><button type="button" class="primary" id="ds72-run">Combine Filter Masks</button><button type="button" data-execution-console>View Execution Console</button></div>
      ${ds72DirectMarkup(d)}
      <p class="small" id="ds32Status" role="status">${esc(d.notice||p.mat?.text||'One governed MASK; all original rows remain.')}</p>
      <div class="actions" id="ds72-result-actions"><button type="button" id="ds72-preview-result" class="primary" hidden disabled>Preview Result</button></div>
      <p id="ds72-preview-note" class="small muted" role="status" hidden></p>
      <dialog id="ds72-viewer" aria-labelledby="ds72-viewer-title"><div class="ds72-row"><h2 id="ds72-viewer-title" style="margin:0;font-size:22px">View Workflow</h2><button type="button" id="ds72-close-viewer" autofocus>Close</button></div><p class="small muted">Read only · Build 79 workflow grammar.</p><pre id="ds72-workflow-text" class="ds30-code-preview" tabindex="0" role="region" aria-label="Workflow script (read only)"></pre><div class="ds72-row" style="margin-top:12px;justify-content:flex-start"><button type="button" id="ds72-copy" class="primary">Copy Workflow</button><span id="ds72-copy-status" role="status" aria-live="polite" class="small muted"></span></div></dialog>
    </div></section>`;
    const changed=()=>{d.notice='';suggest(d);render()};
    by('name').oninput=e=>{r.node.name=e.target.value;paint(d)};
    by('comments').oninput=e=>{r.node.notes=e.target.value;paint(d)};
    by('store').onchange=e=>{d.store=e.target.value;d.masks=['',''];d.operators=['AND'];d.autoAlias=true;p.output='';changed()};
    by('composition').onchange=e=>{d.unary=e.target.value==='unary';changed()};
    for(let i=0;i<(d.unary?1:d.masks.length);i++){
      by('mask-'+i).onchange=e=>{d.masks[i]=e.target.value;changed()};
      if(i)by('operator-'+i).onchange=e=>{d.operators[i-1]=e.target.value;changed()};
      if(!d.unary){
        const move=delta=>{const j=i+delta;if(j<0||j>=d.masks.length||blocked())return;[d.masks[i],d.masks[j]]=[d.masks[j],d.masks[i]];changed()};
        by('up-'+i).onclick=()=>move(-1);by('down-'+i).onclick=()=>move(1);
        by('remove-'+i).onclick=()=>{if(d.masks.length<=2||blocked())return;d.masks.splice(i,1);d.operators.splice(Math.max(0,i-1),1);changed()};
      }
    }
    if(by('add-mask'))by('add-mask').onclick=()=>{if(d.masks.length>=32||blocked())return;d.masks.push('');d.operators.push('AND');changed()};
    by('alias').oninput=e=>{d.autoAlias=false;p.output=e.target.value;paint(d)};
    by('view').onclick=()=>{if(blocked())return;try{ds30PaintPreview(by('workflow-text'),config(d).text);by('copy-status').textContent='';by('viewer').showModal()}catch(e){paint(d)}};
    by('close-viewer').onclick=()=>by('viewer').close();
    by('copy').onclick=async()=>{const field=by('workflow-text'),status=by('copy-status');try{await navigator.clipboard.writeText(field.textContent);status.textContent='Workflow copied.'}catch(e){field.focus();const range=document.createRange();range.selectNodeContents(field);const selection=document.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Automatic copy unavailable. Script selected; press Ctrl+C or Command+C to copy.'}};
    by('export').onclick=()=>{if(blocked())return;try{downloadWorkflow(config(d).text,'Combine Filter Masks.dsworkflow')}catch(e){paint(d)}};
    by('preview-result').onclick=()=>void ds72OpenPreview(d.previous.preview,{label:'Return to Work Order',id:'ds72-return-work-order',ready:()=>!blocked()&&session===d&&d.target===suitcase&&certified(),back:()=>{view=routeView;selection=null;render();by('preview-result')?.focus({preventScroll:true})}});
    by('run').onclick=async()=>{
      if(blocked())return;let current;try{current=config(d)}catch(e){paint(d);return}
      const target=d.target;executing=true;busy=true;d.notice='';ds72StartDirect(d);update();render();
      try{
        await verifySession({target,name:target.certificate});
        if(target!==suitcase||!certified())throw Error('Suitcase changed.');
        const facts=await ds32Run(r);
        if(facts?.result!=='SUCCESS'||!facts.receipt)throw Error('Mask composition did not retain a successful Receipt.');
        d.previous={text:current.text,receipt:facts.receipt,preview:ds72ResultBinding(target,facts)};d.notice='';ds72FinishDirect(true);
      }catch(e){ds72FinishDirect(false,e.message);d.notice='Execution refused: '+e.message;appendLog('[Combine Filter Masks] '+e.message);}
      finally{executing=false;busy=false;await scanSuitcase(target).catch(()=>{});render();if(loaded?.model.jobs.length>1&&certified())void autoPlan();}
    };
    cp031BindConsoleShortcut();paint(d);ds72PaintDirect();
  };
  button.onclick=()=>{if(!blocked()&&certified()){draft();view=routeView;selection=null;render();$('heading')?.focus?.({preventScroll:true})}};
  const inheritedExportBind=dsWorkspaceExportBind;
  dsWorkspaceExportBind=function(...args){if(view===routeView)return;return inheritedExportBind(...args)};
  const inheritedRender=render;
  render=function(...args){const result=inheritedRender(...args);if(view===routeView){$('viewstatus').hidden=true;button.setAttribute('aria-current','true');$('ds46-master').hidden=true;$('ds46-jump-orders').hidden=true;$('ds46-jump-features').hidden=true}return result};
};

// Build 79: standalone governed CSV projection; one optional pre-existing mask.
ds78FinalizeBuildCsv=()=>{
  const routeView='DS78 Direct Build CSV',featureName='Build CSV';
  const button=document.querySelector('[data-ds46-feature="buildcsv"]');
  if(!button)throw Error('Build CSV navigation anchor missing');
  let session=null,executing=false;
  const blocked=()=>executing||busy||reading||choosing||lock()||validation?.phase==='checking';
  const by=id=>document.getElementById('ds78-'+id);
  const mapFor=d=>ds33Currents().find(m=>m.store===d.store);
  const option=(v,t,selected)=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(t)+'</option>';
  const colsFor=d=>(mapFor(d)?.rows||[]).filter(cp032IsCol);
  const matches=d=>colsFor(d).filter(row=>row[6].toLocaleLowerCase().includes(d.search.toLocaleLowerCase()));
  function draft(){
    if(session?.target!==suitcase)session={target:suitcase,store:'',search:'',mask:'',filtered:false,fullSource:false,ref:{kind:'procedure',order:{name:'Build CSV workflow'},node:{id:newUuidV4(),fxId:'buildcsv',name:featureName,notes:'',enabled:true}},previous:null,notice:''};
    return session;
  }
  function config(d){
    if(!certified())throw Error('Certify the active Suitcase.');
    const map=mapFor(d),p=ds33State(d.ref);
    if(!map)throw Error('Choose an available Store.');
    if((d.filtered||d.fullSource)&&!d.mask)throw Error('Select one compatible filter mask.');
    p.fullSource=d.fullSource;p.map=map.name;p.expr=(d.filtered||d.fullSource)?ds33Core.quote(d.mask):'';
    ds30.name(d.ref.node.name);
    const model=ds33Model(d.ref);ds33Draft(d.ref);
    const master=ds30.key(model.name)==='workflow definition'?'Build CSV workflow':'Workflow definition';
    return {model,text:ds30.serialize({main:[master],procedures:[{name:master,calls:[model.name]}],subprocedures:[model]})};
  }
  function paint(d){
    const p=ds33State(d.ref);let valid=null,error='';
    try{valid=config(d)}catch(e){error=e.message}
    const found=matches(d),chosen=new Set(p.chosen),unselected=found.filter(row=>!chosen.has(row[7]));
    by('count').textContent=p.chosen.length+' / 32 selected';
    by('matches').textContent=found.length+' matching columns';
    by('all').disabled=blocked()||!unselected.length||p.chosen.length+unselected.length>32;
    by('clear').disabled=blocked()||!p.chosen.length;
    by('limit').textContent=p.chosen.length+unselected.length>32?'Selecting all matching columns would exceed 32. Narrow the search or choose individually.':'';
    by('list').innerHTML=found.map(row=>'<label class="ds78-column"><input type="checkbox" data-ds78-col="'+esc(row[7])+'"'+(chosen.has(row[7])?' checked':'')+disabled(blocked()||(!chosen.has(row[7])&&p.chosen.length>=32))+'><span>'+esc(row[6])+'</span></label>').join('')||'<p class="small muted">No matching columns.</p>';
    by('list').querySelectorAll('[data-ds78-col]').forEach(el=>el.onchange=()=>{if(blocked())return;if(el.checked&&p.chosen.length<32&&!p.chosen.includes(el.dataset.ds78Col))p.chosen.push(el.dataset.ds78Col);else if(!el.checked)p.chosen=p.chosen.filter(x=>x!==el.dataset.ds78Col);paint(d)});
    const columns=colsFor(d);
    by('order').innerHTML=p.chosen.map((id,i)=>'<div class="ds72-row ds78-ordered"><span>'+esc(columns.find(r=>r[7]===id)?.[6]||'Unavailable column')+'</span><div class="actions"><button type="button" data-ds78-move="'+i+':-1" aria-label="Move column '+(i+1)+' up"'+disabled(blocked()||i===0)+'>↑</button><button type="button" data-ds78-move="'+i+':1" aria-label="Move column '+(i+1)+' down"'+disabled(blocked()||i===p.chosen.length-1)+'>↓</button></div></div>').join('')||'<p class="small muted">No columns selected.</p>';
    by('order').querySelectorAll('[data-ds78-move]').forEach(el=>el.onclick=()=>{if(blocked())return;const [i,delta]=el.dataset.ds78Move.split(':').map(Number),j=i+delta;if(j>=0&&j<p.chosen.length)[p.chosen[i],p.chosen[j]]=[p.chosen[j],p.chosen[i]];paint(d)});
    by('configuration').textContent=valid?'Configuration valid':error;
    for(const id of ['view','export','run'])by(id).disabled=!valid||blocked();
    by('execution').textContent=d.previous?(valid?.text===d.previous.text?'Executed; Receipt: ':'Previous configuration executed; Receipt: ')+d.previous.receipt:'Not executed';
    by('summary').textContent=d.previous?d.previous.summary:'';
    by('preview').hidden=!d.previous;by('preview').disabled=blocked()||!d.previous?.file;
  }
  const style=document.createElement('style');style.textContent='#ds78-list,#ds78-order{max-height:340px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:8px}#ds78-list .ds78-column{display:flex;align-items:center;gap:10px;padding:6px;overflow-wrap:anywhere}#ds78-list input{width:auto}#ds78-order .ds78-ordered{border-bottom:1px solid var(--line);padding:4px;overflow-wrap:anywhere}#ds78-order .actions{flex-wrap:nowrap}';document.head.append(style);
  const previous=renderContent;
  renderContent=function(...args){
    if(view!==routeView)return previous(...args);
    if(!certified()&&!lock()&&!executing){view='Suitcases';return previous(...args)}
    const d=draft(),r=d.ref,p=ds33State(r),map=mapFor(d),off=blocked();
    const maps=ds33Currents(),masks=(map?.rows||[]).filter(cp032IsMask);
    document.querySelector('.workhead').hidden=false;$('crumb').textContent='Data Preparation (CSV) / Build CSV';$('heading').textContent=featureName;$('viewstatus').textContent='';
    $('content').innerHTML=`<section id="ds78-editor" class="section wo-section"><div class="sectionbody ds72-fields">
      <label class="field"><span>Work Order Name</span><input id="ds78-name" maxlength="120" value="${esc(r.node.name)}"${disabled(off)}></label>
      <label class="field"><span>Store</span><select id="ds78-store"${disabled(off)}>${option('','Choose Store…',d.store)+maps.map(m=>option(m.store,m.store,d.store)).join('')}</select></label>
      <fieldset id="ds79-output-mode"><legend>Output Columns</legend>
      <label><input type="radio" name="ds79-output-columns" value="selected"${!d.fullSource?' checked':''}${disabled(off||!map)}> Selected materialized columns (up to 32)</label>
      <label><input type="radio" name="ds79-output-columns" value="source"${d.fullSource?' checked':''}${disabled(off||!map)}> All original source columns</label>
      </fieldset>
      <div id="ds79-column-controls"${d.fullSource?' hidden':''}>
      <div class="ds72-row"><strong>Select Output Columns</strong><span id="ds78-count" class="small muted"></span></div>
      <label class="field"><span>Search columns</span><input id="ds78-search" value="${esc(d.search)}"${disabled(off||!map)}></label>
      <div class="ds72-row"><button type="button" id="ds78-all">Select All Matching</button><button type="button" id="ds78-clear">Clear Selection</button><span class="small muted" id="ds78-matches"></span></div>
      <p id="ds78-limit" class="small muted" role="status"></p><div id="ds78-list" aria-label="Available output columns"></div>
      <strong>Output Column Order</strong><div id="ds78-order" aria-label="Output column order"></div></div>
      <p id="ds79-source-note"${d.fullSource?'':' hidden'} class="small muted">All original source columns, in original order. The analyst is responsible for ensuring the source CSV has not changed since Store materialization. This operation does not fingerprint the source.</p>
      <label class="field"${d.fullSource?' hidden style="display:none"':''}><span>Row Selection</span><select id="ds78-mode"${disabled(off||!map)}>${option('all','All rows',d.filtered?'mask':'all')+option('mask','Apply a filter mask',d.filtered?'mask':'all')}</select></label>
      <label class="field"><span>Select Filter Mask</span><select id="ds78-mask"${disabled(off||!map||!(d.filtered||d.fullSource))}>${option('','Choose compatible mask…',d.mask)+masks.map(row=>option(row[7],row[6],d.mask)).join('')}</select></label>
      <label class="field"><span>Output CSV Filename</span><input id="ds78-output" maxlength="200" placeholder="Result.csv" value="${esc(p.output)}"${disabled(off)}></label>
      <section class="ds71-usage-notes"><h3>Usage Notes</h3><p>Choose 1–32 materialized columns (aliases in selected order), or all original source columns (original headers and order) with one required mask. Source CSV unchanged since materialization is the analyst’s responsibility.</p><p>Use Combine Filter Masks first for multiple conditions. Creates a new verified UTF-8 CSV in the active Suitcase without changing the source, Store or masks. An existing filename is never overwritten.</p></section>
      <label class="field"><span>Comments (optional)</span><textarea id="ds78-comments" class="ds-work-order-comments" maxlength="10000" rows="4"${disabled(off)}>${esc(r.node.notes||'')}</textarea></label>
      <div class="ds72-row"><span id="ds78-configuration" aria-live="polite"></span><span id="ds78-execution" class="small muted"></span></div>
      <div class="actions"><button type="button" id="ds78-view">View Workflow</button><button type="button" id="ds78-export">Export Workflow</button><button type="button" class="primary" id="ds78-run">Build CSV</button><button type="button" data-execution-console>View Execution Console</button></div>
      ${ds72DirectMarkup(d)}
      <p id="ds33Status" role="status" class="small">${esc(d.notice||p.mat?.text||'No CSV generated yet.')}</p>
      <p id="ds78-summary" role="status"></p><button type="button" id="ds78-preview" hidden disabled>Preview Result</button>
      <dialog id="ds78-viewer"><div class="ds72-row"><h2>View Workflow</h2><button type="button" id="ds78-close" autofocus>Close</button></div><pre class="ds30-code-preview" id="ds78-text" tabindex="0"></pre><div class="actions"><button type="button" id="ds78-copy">Copy Workflow</button><span id="ds78-copy-status" role="status"></span></div></dialog>
      <dialog id="ds78-result"><div class="ds72-row"><h2>Preview Result</h2><button type="button" id="ds78-result-close" autofocus>Close</button></div><p id="ds78-result-note" role="status"></p><pre class="ds30-code-preview" id="ds78-result-text" tabindex="0"></pre></dialog>
    </div></section>`;
    by('name').oninput=e=>{r.node.name=e.target.value;paint(d)};
    by('comments').oninput=e=>{r.node.notes=e.target.value;paint(d)};
    by('output').oninput=e=>{p.output=e.target.value;paint(d)};
    by('store').onchange=e=>{d.store=e.target.value;d.search='';d.mask='';d.filtered=false;d.fullSource=false;p.fullSource=false;p.chosen=[];p.expr='';render()};
    document.querySelectorAll('[name=ds79-output-columns]').forEach(el=>el.onchange=()=>{if(blocked())return;d.fullSource=el.value==='source';p.fullSource=d.fullSource;p.chosen=[];if(d.fullSource)d.filtered=true;render()});
    by('search').oninput=e=>{d.search=e.target.value;paint(d)};
    by('all').onclick=()=>{if(blocked())return;const selected=new Set(p.chosen),add=matches(d).filter(row=>!selected.has(row[7])).map(row=>row[7]);if(p.chosen.length+add.length<=32)p.chosen.push(...add);paint(d)};
    by('clear').onclick=()=>{if(!blocked()){p.chosen=[];paint(d)}};
    by('mode').onchange=e=>{d.filtered=e.target.value==='mask';if(!d.filtered)d.mask='';render()};
    by('mask').onchange=e=>{d.mask=e.target.value;paint(d)};
    by('view').onclick=()=>{if(blocked())return;try{ds30PaintPreview(by('text'),config(d).text);by('copy-status').textContent='';by('viewer').showModal()}catch(e){paint(d)}};
    by('close').onclick=()=>by('viewer').close();
    by('copy').onclick=async()=>{try{await navigator.clipboard.writeText(by('text').textContent);by('copy-status').textContent='Workflow copied.'}catch(e){by('text').focus();by('copy-status').textContent='Copy unavailable; select and copy the workflow text.'}};
    by('export').onclick=()=>{if(!blocked())try{downloadWorkflow(config(d).text,'Build CSV.dsworkflow')}catch(e){paint(d)}};
    by('result-close').onclick=()=>by('result').close();
    by('preview').onclick=async()=>{
      if(blocked()||!d.previous?.file)return;const result=d.previous;
      try{const handle=await d.target.handle.getFileHandle(result.published),file=await handle.getFile();if(d.target!==suitcase||!certified()||!await handle.isSameEntry(result.handle)||file.size!==result.file.size||file.lastModified!==result.file.lastModified)throw Error('The exported CSV changed; preview refused.');
        const cap=65536,bytes=await file.slice(0,cap).arrayBuffer();if(d.target!==suitcase||blocked()||d.previous!==result)return;
        by('result-text').textContent=new TextDecoder('utf-8',{fatal:true}).decode(bytes,{stream:file.size>cap});by('result-note').textContent=result.published+(file.size>cap?' — first 64 KiB of original CSV (may end mid-record).':' — complete CSV text.');by('result').showModal();
      }catch(e){d.notice=e.message;by('result-text').textContent='';by('result-note').textContent=e.message;by('result').showModal()}
    };
    by('run').onclick=async()=>{
      if(blocked())return;let current;try{current=config(d)}catch(e){paint(d);return}
      const target=d.target;executing=true;busy=true;d.notice='';ds72StartDirect(d);update();render();
      try{
        await verifySession({target,name:target.certificate});if(target!==suitcase||!certified())throw Error('Suitcase changed.');
        const facts=await ds33Run(r);if(facts?.result!=='SUCCESS'||!facts.receipt)throw Error('Build CSV did not retain a successful Receipt.');
        const s=facts.stats;d.previous={text:current.text,receipt:facts.receipt,published:facts.published,summary:facts.published+' · '+(facts.fullSource?facts.sourceWidth:current.model.columns.length)+' columns · '+s.rows.toLocaleString()+' rows examined · '+s.exported.toLocaleString()+' exported · '+(s.rows-s.exported).toLocaleString()+' excluded · '+s.output.toLocaleString()+' bytes'};
        try{const handle=await target.handle.getFileHandle(facts.published);d.previous.handle=handle;d.previous.file=await handle.getFile()}catch(e){d.notice='CSV and Receipt retained; preview unavailable.'}
        ds72FinishDirect(true);
      }catch(e){ds72FinishDirect(false,e.message);d.notice='Execution refused: '+e.message;appendLog('[Build CSV] '+e.message)}
      finally{executing=false;busy=false;await scanSuitcase(target).catch(()=>{});render();if(loaded?.model.jobs.length>1&&certified())void autoPlan()}
    };
    cp031BindConsoleShortcut();paint(d);ds72PaintDirect();
  };
  button.onclick=()=>{if(!blocked()&&certified()){draft();view=routeView;selection=null;render();$('heading')?.focus?.({preventScroll:true})}};
  const inheritedExport=dsWorkspaceExportBind;dsWorkspaceExportBind=function(...args){if(view===routeView)return;return inheritedExport(...args)};
  const inheritedRender=render;render=function(...args){const result=inheritedRender(...args);if(view===routeView){$('viewstatus').hidden=true;button.setAttribute('aria-current','true');$('ds46-master').hidden=true;$('ds46-jump-orders').hidden=true;$('ds46-jump-features').hidden=true}return result};
};

// Build 71: a read-only physical file navigator, independent of the governed
// Directory. Only enumerate names/entry kinds; never read or write file data.
ds71FinalizeSuitcaseFiles=()=>{
  const menu=$("ds64-menu"),more=$("ds64-more"),header=document.querySelector(".shell > header");
  if(!menu||!more||!header)throw Error("Build 71 Suitcase Files menu anchor missing");
  const toggle=document.createElement("button");toggle.id="ds71-show-suitcase";toggle.type="button";toggle.textContent="Show Suitcase";
  toggle.setAttribute("aria-controls","ds71-suitcase-files");toggle.setAttribute("aria-expanded","false");
  // Credits remains the first More menu item.
  $("ds67-credits-open").after(toggle);
  const drawer=document.createElement("aside");drawer.id="ds71-suitcase-files";drawer.hidden=true;drawer.inert=true;drawer.setAttribute("aria-labelledby","ds71-files-heading");
  drawer.innerHTML='<div class="ds71-files-header"><h2 id="ds71-files-heading">Suitcase Files</h2><button type="button" id="ds71-files-refresh" title="Refresh Suitcase files" aria-label="Refresh Suitcase files">↻</button><button type="button" id="ds71-files-close" aria-label="Close Suitcase Files" title="Close Suitcase Files">×</button></div><button type="button" id="ds71-files-root" title="Select the Suitcase root folder"></button><p id="ds71-files-status" role="status" class="small muted" hidden></p><div id="ds71-files-list" aria-label="Physical files and folders"></div><div class="ds71-files-footer"><button type="button" id="ds71-files-open" class="primary">Open with…</button><p id="ds71-files-location" class="small muted"></p><p id="ds71-files-instructions" class="small muted">Right-click a file in the native file dialog and select <strong>Open with</strong> to choose an application. Double-clicking does not open it.</p><p id="ds71-files-picker-status" role="status" class="small muted" hidden></p></div>';
  document.body.append(drawer);
  const style=document.createElement("style");style.textContent=`
    #ds71-suitcase-files{--ds71-file-width:360px;position:fixed;z-index:30;top:var(--ds71-files-top,12px);right:12px;bottom:12px;width:min(var(--ds71-file-width),calc(100vw - 24px));box-sizing:border-box;display:flex;flex-direction:column;min-height:0;padding:14px;gap:10px;background:var(--panel);color:var(--text);border:1px solid color-mix(in srgb,var(--line) 56%,var(--purple));border-radius:12px;box-shadow:0 12px 36px #0008;animation:ds71-files-in .18s ease-out}
    #ds71-suitcase-files[hidden],#ds71-suitcase-files [hidden]{display:none!important}
    @keyframes ds71-files-in{from{transform:translateX(calc(100% + 12px));opacity:.65}to{transform:translateX(0);opacity:1}}
    @media(prefers-reduced-motion:reduce){#ds71-suitcase-files{animation:none}}
    body[data-ds71-files-open] #ds64-more{z-index:40}
    @media(min-width:1280px){body[data-ds71-files-open] .shell{margin-right:384px}}
    @media(max-width:1279px){#ds71-suitcase-files{--ds71-file-width:340px}}
    .ds71-files-header{display:flex;align-items:center;gap:7px;flex:none}
    .ds71-files-header h2{flex:1;min-width:0;font-size:18px;margin:0;color:var(--purple)}
    .ds71-files-header button{width:35px;height:35px;padding:0;font-size:21px;line-height:1}
    #ds71-files-root{flex:none;text-align:left;font-weight:700;min-width:0;white-space:normal;overflow-wrap:anywhere}
    #ds71-files-list{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;border-block:1px solid var(--line);padding:6px 0}
    #ds71-files-list details{margin:0;padding:0;border:0;background:none}
    #ds71-files-list details>div{padding-left:13px;border-left:1px solid var(--line);margin-left:8px}
    #ds71-files-list summary,#ds71-files-list button{box-sizing:border-box;display:flex;align-items:flex-start;gap:7px;width:100%;min-width:0;margin:0;padding:6px 7px;border:1px solid transparent;border-radius:6px;background:none;color:var(--text);font:inherit;text-align:left;white-space:normal;overflow-wrap:anywhere;cursor:pointer}
    #ds71-files-list summary{list-style:none}#ds71-files-list summary::-webkit-details-marker{display:none}
    #ds71-files-list summary::before{content:"›";color:var(--purple);font-weight:700;flex:none;line-height:1.2}
    #ds71-files-list details[open]>summary::before{content:"⌄"}
    #ds71-files-list .ds71-files-icon{color:var(--purple);flex:none}
    #ds71-files-list .ds71-files-name{min-width:0;overflow-wrap:anywhere}
    #ds71-files-list summary:hover,#ds71-files-list button:hover{background:var(--raised)}
    #ds71-files-list [aria-current=true],#ds71-files-root[aria-current=true]{background:#38244f;border-color:#8258b7}
    #ds71-files-list summary:focus-visible,#ds71-files-list button:focus-visible,#ds71-files-root:focus-visible{outline:2px solid var(--purple);outline-offset:-2px}
    #ds71-suitcase-files .small{margin:0;overflow-wrap:anywhere}
    .ds71-files-footer{display:grid;gap:7px;flex:none}
    #ds71-files-open{width:100%}
  `;document.head.append(style);
  const tree=$("ds71-files-list"),root=$("ds71-files-root"),refresh=$("ds71-files-refresh"),close=$("ds71-files-close"),openWith=$("ds71-files-open"),status=$("ds71-files-status"),pickerStatus=$("ds71-files-picker-status"),locationLabel=$("ds71-files-location");
  let target=null,certificate=null,epoch=0,loading=false,pickerBusy=false,pending=false,selected="[]",expanded=new Set(),locations=new Map();
  const key=parts=>JSON.stringify(parts),ready=()=>ds69SessionReady()&&!!suitcase?.handle,blocked=()=>busy||reading||choosing||lock()||validation?.phase==="checking";
  const active=()=>!drawer.hidden&&ready()&&target===suitcase&&certificate===suitcase.certificate;
  function position(){if(drawer.hidden)return;const top=innerWidth>=1280?12:Math.max(12,Math.min(innerHeight-180,header.getBoundingClientRect().bottom+8));drawer.style.setProperty("--ds71-files-top",Math.round(top)+"px");}
  window.addEventListener("resize",position);window.addEventListener("scroll",position,{passive:true});
  function message(node,value){node.textContent=value;node.hidden=!value;}
  function paintSelection(){
    const entry=locations.get(selected)||locations.get("[]");
    root.setAttribute("aria-current",String(selected==="[]"));
    for(const item of tree.querySelectorAll("[data-ds71-file-key]"))item.setAttribute("aria-current",String(item.dataset.ds71FileKey===selected));
    const path=entry?.folderPath||[];
    locationLabel.textContent=path.length?"Starting folder: "+target.name+" / "+path.join(" / "):"";
    locationLabel.hidden=!path.length;
  }
  function paintControls(){
    const opened=!drawer.hidden,usable=active()&&!blocked();
    toggle.textContent=opened?"Hide Suitcase":"Show Suitcase";toggle.setAttribute("aria-expanded",String(opened));toggle.disabled=!opened&&(!ready()||blocked());
    refresh.disabled=!usable||loading||pickerBusy;root.disabled=!usable||loading;
    openWith.disabled=!usable||loading||pickerBusy||!locations.has(selected)||typeof window.showOpenFilePicker!=="function";
    openWith.title=typeof window.showOpenFilePicker==="function"?"Open the native file picker in the selected item's folder. Selection does not import a file.":"Native file browsing is unavailable in this browser.";
    tree.setAttribute("aria-busy",String(loading));tree.inert=!usable||loading;
  }
  function hide(focus=false){
    ++epoch;drawer.hidden=true;drawer.inert=true;delete document.body.dataset.ds71FilesOpen;
    target=null;certificate=null;loading=false;pending=false;selected="[]";expanded.clear();locations.clear();tree.replaceChildren();root.textContent="";
    message(status,"");message(pickerStatus,"");locationLabel.textContent="";locationLabel.hidden=true;paintControls();
    if(focus)more.querySelector("summary").focus({preventScroll:true});
  }
  function select(k){if(!active()||blocked()||loading||!locations.has(k))return;selected=k;paintSelection();paintControls();}
  const sortEntries=(a,b)=>(a[1].kind==="directory"?0:1)-(b[1].kind==="directory"?0:1)||a[0].localeCompare(b[0],undefined,{numeric:true})||a[0].localeCompare(b[0]);
  async function refreshTree(){
    if(!active()||blocked()||loading){if(active())pending=true;return;}
    pending=false;loading=true;const ticket=++epoch,captured=target,keepFocus=tree.contains(document.activeElement)?document.activeElement.dataset.ds71FileKey:null,scrollTop=tree.scrollTop;
    const current=()=>ticket===epoch&&target===captured&&active();
    const next=new Map([["[]",{dir:captured.handle,folderPath:[]}]]);
    message(status,"Reading folder names…");paintControls();
    async function list(dir,parts){
      const fragment=document.createDocumentFragment(),entries=[];
      for await(const pair of dir.entries()){if(!current())return fragment;entries.push(pair);}
      entries.sort(sortEntries);
      for(const [name,handle] of entries){
        if(!current())break;
        const path=[...parts,name],k=key(path),folder=handle.kind==="directory";
        next.set(k,{dir:folder?handle:dir,folderPath:folder?path:parts});
        const row=document.createElement(folder?"summary":"button");
        if(!folder)row.type="button";
        row.dataset.ds71FileKey=k;row.title=name;
        const icon=document.createElement("span");icon.className="ds71-files-icon";icon.setAttribute("aria-hidden","true");icon.textContent=folder?"▰":"▤";
        const label=document.createElement("span");label.className="ds71-files-name";label.textContent=name;row.append(icon,label);
        if(folder){
          const details=document.createElement("details"),children=document.createElement("div");details.append(row,children);details.open=expanded.has(k);fragment.append(details);
          row.onclick=e=>{e.preventDefault();if(!active()||blocked()||loading)return;select(k);if(expanded.has(k))expanded.delete(k);else expanded.add(k);void refreshTree();};
          if(details.open){
            try{children.append(await list(handle,path));}catch(e){const p=document.createElement("p");p.className="small muted";p.textContent="Unable to list this folder: "+(e?.message||String(e));children.append(p);}
            if(!children.childNodes.length){const p=document.createElement("p");p.className="small muted";p.textContent="Empty folder";children.append(p);}
          }
        }else{row.onclick=()=>select(k);fragment.append(row);}
      }
      return fragment;
    }
    try{
      if(typeof captured.handle.queryPermission==="function"&&await captured.handle.queryPermission({mode:"read"})!=="granted")throw Error("Read permission is no longer granted.");
      const contents=await list(captured.handle,[]);
      if(!current())return;
      locations=next;if(!locations.has(selected))selected="[]";
      tree.replaceChildren(contents);if(!tree.childNodes.length){const p=document.createElement("p");p.className="small muted";p.textContent="Empty Suitcase";tree.append(p);}
      message(status,"");tree.scrollTop=scrollTop;paintSelection();

    }catch(e){if(current()){locations.clear();selected="[]";tree.replaceChildren();message(status,"Unable to list Suitcase files: "+(e?.message||String(e)));}}
    finally{if(current()){loading=false;paintControls();if(keepFocus)Array.from(tree.querySelectorAll("[data-ds71-file-key]")).find(n=>n.dataset.ds71FileKey===keepFocus)?.focus({preventScroll:true});if(pending&&!blocked())void refreshTree();}}
  }
  function sync(){
    if(!drawer.hidden&&!active()){hide(false);return;}
    paintControls();
    if(active()&&pending&&!loading&&!blocked()&&!pickerBusy)void refreshTree();
  }
  toggle.onclick=()=>{
    more.open=false;
    if(!drawer.hidden){hide(true);return;}
    if(!ready()||blocked())return;
    target=suitcase;certificate=target.certificate;root.textContent=target.name;
    drawer.hidden=false;drawer.inert=false;document.body.dataset.ds71FilesOpen="";position();paintControls();close.focus({preventScroll:true});void refreshTree();
  };
  close.onclick=()=>hide(true);
  drawer.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();hide(true);}});
  root.onclick=()=>select("[]");refresh.onclick=()=>void refreshTree();
  openWith.onclick=async()=>{
    if(!active()||blocked()||loading||pickerBusy||typeof window.showOpenFilePicker!=="function")return;
    const entry=locations.get(selected);if(!entry)return;
    const captured=target,identity=certificate;pickerBusy=true;message(pickerStatus,"");paintControls();
    // Native file picker, not ShellExecute: returning handles are deliberately ignored.
    try{await window.showOpenFilePicker({startIn:entry.dir,multiple:false,excludeAcceptAllOption:false});}
    catch(e){if(e?.name!=="AbortError"&&active()&&captured===target&&identity===certificate)message(pickerStatus,"Could not open the native file picker: "+(e?.message||String(e)));}
    finally{pickerBusy=false;sync();}
  };
  // Every governed operation already scans the Suitcase after retaining its
  // artifacts. Mark the open navigator stale; refresh once execution is idle.
  const previousScan=scanSuitcase;
  scanSuitcase=async function(t,...args){const result=await previousScan(t,...args);if(active()&&t===target){pending=true;sync();}return result;};
  const previousRender=render;render=function(...args){const result=previousRender(...args);sync();return result;};
  const previousChrome=updateSuitcaseChrome;updateSuitcaseChrome=function(...args){const result=previousChrome(...args);sync();return result;};
  ds71SyncSuitcaseFiles=sync;sync();
};

  update();
}
ds30Install();
ds30InstallConsolePresentation();

// Build 69: one compact application-wide accordion, followed by independent
// Suitcase context. Reparent the actual details elements, preserving listeners.
function ds69FinalizePresentation(){
  const shell=document.querySelector(".shell"),notice=shell?.querySelector(":scope > .notice"),layout=shell?.querySelector(":scope > .layout");
  const context=document.getElementById("cp040Context"),execution=document.getElementById("log")?.closest("details"),performancePanel=document.getElementById("performanceConsole");
  const nav=document.getElementById("ds65-workflow-nav"),prep=document.getElementById("ds65-feature-explorer"),ann=notice?.querySelector(":scope > details");
  if(!notice||!ann||!layout||!context||!execution||!performancePanel||!nav||!prep)throw Error("Build 69 presentation anchors missing");
  // Build 71: put the most frequently used analytical operations first.
  // Move actual navigation nodes; retain their listeners, gating and feature groups.
  const navRoot=$("ds46-nav-scroll"),catalogue=$("ds46-catalogue"),resources=$("ds56-resources");
  const filtering=$("ds69-filtering-group"),management=$("ds65-management-group"),csvGroup=$("ds65-csv-nav"),imports=$("ds65-import-group");
  const transformations=Array.from(catalogue?.children||[]).find(n=>n.querySelector(":scope > summary")?.textContent.trim()==="Transformations");
  if(!navRoot||!resources||resources.parentElement!==navRoot||!filtering||!management||!csvGroup||!imports||!transformations)throw Error("Build 71 navigation anchors missing");
  transformations.id="ds71-transformations-group";
  catalogue.prepend(filtering,transformations,management,csvGroup);catalogue.append(imports);
  resources.querySelector('a[href="https://red5sorcerydatasculptor.com/labs/"]')?.remove();
  resources.setAttribute("aria-label","Documentation and AI Assistance");
  // Keep legacy renderer targets (including sessionSummary) mounted, but remove
  // everything beyond AI Assistance from the visible and keyboard navigation.
  for(let node=resources.nextElementSibling;node;node=node.nextElementSibling){
    node.hidden=true;node.inert=true;node.setAttribute("data-ds71-retired-nav","");
  }
  const accordion=document.createElement("div");accordion.id="ds69-global-panels";
  const row=document.createElement("div");row.id="ds69-accordion-row";
  const content=document.createElement("div");content.id="ds69-accordion-content";
  accordion.append(row,content);notice.before(accordion);
  const entries=[{title:"Announcements",details:ann,panel:notice,id:"ds69-announcements-panel"},{title:"Execution Console",details:execution,panel:execution,id:"ds69-execution-panel"},{title:"Performance Console",details:performancePanel,panel:performancePanel,id:"performanceConsole"}];
  for(const x of entries){
    x.panel.id=x.id;
    x.panel.classList.add("ds69-accordion-panel");
    const summary=x.details.querySelector(":scope > summary");summary.hidden=true;
    x.details.open=false;x.panel.hidden=true;content.append(x.panel);
    const button=document.createElement("button");button.type="button";button.className="ds69-accordion-button";button.setAttribute("aria-controls",x.id);button.setAttribute("aria-expanded","false");
    const arrow=document.createElement("span");arrow.className="ds69-accordion-arrow";arrow.setAttribute("aria-hidden","true");arrow.textContent="›";
    button.append(arrow,x.title);row.append(button);x.button=button;
    button.onclick=()=>select(x.details.open?null:x);
    x.details.addEventListener("toggle",()=>{if(x.details.open)select(x);else sync();});
  }
  function sync(){for(const x of entries){x.panel.hidden=!x.details.open;x.button.setAttribute("aria-expanded",String(x.details.open));}}
  function select(open){for(const x of entries)x.details.open=x===open;sync();}
  accordion.after(context);context.classList.add("ds69-independent-context");
  const style=document.createElement("style");
  style.textContent=`
    #ds69-global-panels{margin:12px 0;min-width:0}
    #ds69-accordion-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .ds69-accordion-button{display:flex;align-items:center;gap:9px;text-align:left;min-width:0;padding:12px 14px;color:var(--purple);font-size:12px;font-weight:750;letter-spacing:.06em;text-transform:uppercase;background:var(--panel);border:1px solid var(--line);border-radius:9px}
    .ds69-accordion-button[aria-expanded=true]{border-color:var(--purple);background:#251b34}
    .ds69-accordion-arrow{display:inline-block;font-size:24px;line-height:1;transition:transform .12s}
    .ds69-accordion-button[aria-expanded=true] .ds69-accordion-arrow{transform:rotate(90deg)}
    #ds69-accordion-content>.ds69-accordion-panel:not([hidden]){display:block!important;margin:10px 0 0;min-width:0;width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;background:var(--panel);overflow:hidden}
    #ds69-accordion-content>#ds69-announcements-panel{padding:12px 16px}
    #ds69-accordion-content [hidden],#ds69-global-panels [hidden],#cp040Context[hidden],#ds46-context [hidden]{display:none!important}
    #ds69-accordion-content>.ds69-accordion-panel>summary{display:none!important}
    #cp040Context.ds69-independent-context:not([hidden]){margin:0 0 12px!important;width:100%;box-sizing:border-box}
    /* Build 71: the sidebar is the sole manual-feature navigation. */
    #ds46-jumps,#ds46-nav-scroll > [data-ds71-retired-nav]{display:none!important}
    [data-ds69-gate]:is(details,.tree){opacity:.52}
    @media(max-width:720px){.ds69-accordion-button{letter-spacing:0;font-size:10px;gap:4px;padding:8px}.ds69-accordion-arrow{font-size:20px}#ds69-accordion-row{gap:5px}}
  `;document.head.append(style);
  // Keep the hidden compatibility nodes for the inherited renderer until the
  // remaining legacy feature editors and grammar are retired.
  $("ds46-jumps").hidden=true;$("ds46-jumps").inert=true;
  const icon=nav.querySelector(".sym");nav.replaceChildren(icon," Run Workflow");
  const tree=$("tree"),manualTree=document.createElement("section");manualTree.id="ds70-manual-orders";
  manualTree.style.cssText="padding:12px;border:1px solid var(--line);border-radius:10px;margin-bottom:12px";
  const work=document.querySelector(".workspace"),manualView="Manual Work Orders";document.querySelector(".workhead").after(manualTree);manualTree.append(tree);
  $("ds46-jump-orders").textContent="Manual Work Orders";$("ds46-jump-orders").onclick=()=>{if(ds69SessionReady()&&!lock()){navigate(manualView);manualTree.scrollIntoView({block:"start"});}};
  function paintManualTree(){manualTree.hidden=view!==manualView&&view!=="Transformations";$("ds46-master").hidden=view!=="Transformations"||$("ds46-master").textContent==="No Master Work Order selected";$("ds46-jump-orders").disabled=lock()||!ds69SessionReady();}
  paintManualTree();
  const label=document.createElement("div");label.id="ds69-manual-heading";label.className="sidehead eyebrow";label.textContent="Create Workflow Manually";label.setAttribute("role","heading");label.setAttribute("aria-level","3");prep.before(label);
  const validatorView="Validate UTF-8 CSV Source",csv=document.getElementById("ds65-csv-nav");
  const validatorNav=document.createElement("button");validatorNav.id="ds69-utf8-nav";validatorNav.type="button";validatorNav.className="nav";validatorNav.dataset.view=validatorView;validatorNav.textContent=validatorView;
  csv.querySelector("summary").after(validatorNav);validatorNav.onclick=()=>{if(ds69SessionReady()&&!lock())navigate(validatorView);};
  const priorContent=renderContent;
  renderContent=function(...args){
    if(view===manualView){document.querySelector(".workhead").hidden=false;$("crumb").textContent="Create Workflow Manually";$("heading").textContent="Work Orders";$("viewstatus").textContent="Session drafts";$("content").replaceChildren();return;}
    if(view!==validatorView)return priorContent(...args);
    document.querySelector(".workhead").hidden=false;
    $("crumb").textContent="Data Preparation / CSV Utilities";$("heading").textContent=validatorView;$("viewstatus").textContent="";
    $("content").replaceChildren();ds69RenderUtf8();
  };
  const oldHome=renderSuitcaseHome;
  renderSuitcaseHome=function(){
    if(!suitcase)return oldHome();
    const valid=ds69SessionReady(),target=suitcase,scanError=target.scanError,dirty=cp040Dirty(cp040Context);
    $("crumb").textContent="Workspace";$("heading").textContent="Suitcases";$("viewstatus").textContent=valid?"":"Certification required";
    const status=valid?"✓ Certified":dirty?"Uncertified changes":"Recertification required";
    const warnings=(noticeKind==="cert-error"||noticeKind==="cert-warn"?showCertNotice():"")+(scanError?'<p class="cert-warn">Directory scan incomplete: '+esc(scanError)+'</p>':"");
    $("content").innerHTML=warnings+'<section id="ds69-suitcase-summary" class="mini cert-card"><div class="ds69-home-title"><div><div class="eyebrow">Current Suitcase</div><h3>'+esc(target.name)+'</h3></div><span class="pill '+(valid?"cert-status":"cert-warn")+'">'+status+'</span></div><div class="ds69-home-counts"><div><span class="small muted">Top-level files</span><strong>'+ (scanError?"Unavailable":target.files.length.toLocaleString())+'</strong></div><div><span class="small muted">Source CSV files</span><strong>'+(scanError?"Unavailable":target.files.filter(f=>f.type==="SOURCE").length.toLocaleString())+'</strong></div></div><div class="cert-actions"><button id="viewCer">View Certificate</button><button id="openDirectory">Open Directory</button><button id="refreshHome">Refresh Listing</button><button id="homeChoose" class="primary">Change Suitcase</button></div></section>';
    $("viewCer").onclick=viewCertificate;$("openDirectory").onclick=()=>navigate("Directory");$("refreshHome").onclick=refreshDirectory;$("homeChoose").onclick=authorizeSuitcase;
    for(const id of ["viewCer","openDirectory","refreshHome","homeChoose"])$(id).disabled=lock();
  };
  style.textContent+=`
    #ds69-suitcase-summary{padding:18px;display:grid;gap:16px}
    .ds69-home-title{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
    .ds69-home-title h3{margin:5px 0 0;font-size:24px}
    .ds69-home-counts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;border-block:1px solid var(--line);padding:12px 0}
    .ds69-home-counts strong{display:block;color:var(--purple);font-size:24px}
    #cerFrame [hidden],#cerFrame [aria-label="Engine fingerprints"],#cerFrame #ds47Environment{display:none!important}
    #cerFrame section[aria-label="Execution environment"] th{text-align:left;padding:6px 12px 6px 0}
    #cerFrame section[aria-label="Execution environment"] td{padding:6px 0}
  `;
  // Keep existing certificate/source evidence isolated when changing folders.
  let utfEvidenceTarget=null;
  // Reuse the native bounded SRID header verification to report observed Store row counts.
  const nativeHealth=cp039InspectStoreHealth;
  cp039InspectStoreHealth=async function(entries,dir,warnings){
    await nativeHealth(entries,dir,warnings);
    const indexed=new Map(entries.map(f=>[f.name,f]));
    for(const f of entries.filter(x=>x.mapDetails&&["VALID","DEGRADED"].includes(x.storeHealth))){
      try{const prior=indexed.get(f.mapDetails.rid),file=await(await dir.getFileHandle(f.mapDetails.rid)).getFile();if(!prior||prior.size!==file.size||prior.modified!==file.lastModified)continue;f.storeRows=String(await cp027Tier1Rid(file,()=>{}));}catch(e){/* No unverified count is displayed. */}
    }
  };
  // The active in-memory Certificate and current context, not a previous disk
  // Certificate or a visual badge, unlock native actions. Native operation
  // guards and exact Certificate verification remain authoritative.
  const gates=new Map();
  function gate(node){
    if(!node)return;
    if(!gates.has(node))gates.set(node,{disabled:typeof node.disabled==="boolean"?node.disabled:undefined,inert:node.inert,aria:node.getAttribute("aria-disabled")});
    if(typeof node.disabled==="boolean"&&!node.disabled)node.disabled=true;
    if(!node.inert)node.inert=true;
    if(node.getAttribute("aria-disabled")!=="true")node.setAttribute("aria-disabled","true");
    if(!node.hasAttribute("data-ds69-gate"))node.setAttribute("data-ds69-gate","");
  }
  function restore(){
    for(const [node,prior] of gates){
      if(prior.disabled!==undefined)node.disabled=prior.disabled;
      node.inert=prior.inert;
      if(prior.aria===null)node.removeAttribute("aria-disabled");else node.setAttribute("aria-disabled",prior.aria);
      node.removeAttribute("data-ds69-gate");
    }gates.clear();
  }
  function paintGate(){
    if(ds69SessionReady()){restore();return;}
    // Personal Suitcases and documentation remain available. Startup and error
    // logs may be inspected, but their copy/export actions require certification.
    const root=document.getElementById("ds46-nav-scroll");
    for(const node of root.querySelectorAll("button,input,select,textarea,details")){
      if(node.matches('[data-view="Suitcases"]')||node.closest("#ds56-resources"))continue;
      if(node.tagName==="DETAILS"&&node.open)node.open=false;
      gate(node);
    }
    for(const node of document.querySelectorAll("#ds46-jumps button,#tree,#dsWorkspaceExport,#openDirectory,#refreshHome,#ds65-materialize-shortcut,#ds65-cloak-files,#ds30-open,#ds30-view,#ds30-export,#ds30-run,#ds30-file,#ds42-file-utilities,#ds43-combine-utility,#executionCopy,#perfCopy,#ds30-execution-export-html,#ds30-performance-export-html"))gate(node);
    const badge=document.getElementById("suitcaseBadge"),state=document.getElementById("cp040State");
    if(suitcase&&cp040Context&&!cp040Dirty(cp040Context)&&!lock()){badge.textContent="Recertification required · "+suitcase.name;badge.classList.remove("cert-status");state.textContent="Recertification required";state.className="pill cert-warn";}
  }
  // Legacy navigation paint runs after some native render and tree mutations.
  // Observe only actionable disabled/inert state, with idempotent writes.
  const navObserver=new MutationObserver(()=>{if(!ds69SessionReady())paintGate();});
  for(const root of [document.getElementById("ds46-nav-scroll"),document.getElementById("ds46-jumps")]){
    navObserver.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:["disabled","inert","open"]});
  }
  ds69RefreshGate=paintGate;
  const failedMonitor=()=>view==="Workflow"&&!document.getElementById("ds69-monitor").hidden&&document.getElementById("ds69-monitor").dataset.state==="failed";
  const nativeRender=render;
  render=function(...args){
    if(utfEvidenceTarget!==suitcase){utfEvidenceTarget=suitcase;cp020WorkspaceEvidence.clear();}
    if(ds69SessionReady())restore();
    else if(!failedMonitor()&&!lock()){view="Suitcases";selection=null;}
    const result=nativeRender(...args);paintManualTree();paintGate();return result;
  };
  const nativeNavigate=navigate;
  navigate=function(v){
    const route=ds69SessionReady()||v==="Suitcases"?v:"Suitcases",enter=route==="Directory"&&view!=="Directory"&&!lock();
    const result=nativeNavigate(route);
    if(enter&&ds69SessionReady()&&!lock())void refreshDirectory();
    return result;
  };
  const nativeChrome=updateSuitcaseChrome;
  updateSuitcaseChrome=function(...args){
    const result=nativeChrome(...args);
    if(!ds69SessionReady()&&view!=="Suitcases"&&!failedMonitor()&&!lock())render();else paintGate();
    return result;
  };
  view="Suitcases";selection=null;paintGate();
}

// Build 73: label-only navigation and manual-authoring UI qualification boundary.
// The legacy operation registry, workflow execution and result-navigation routes
// are deliberately not changed. Pending sidebar entries stay visible.
function ds73FinalizeNavigation(){
  const root=$("ds46-nav-scroll"),prep=$("ds65-features-nav"),stats=$("ds65-stats-nav"),geo=$("ds65-geo-nav");
  if(!root||!prep||!stats||!geo)throw Error("Build 73 navigation anchors missing");
  prep.replaceChildren(prep.querySelector(".sym")," Data Preparation (CSV)");
  stats.replaceChildren(stats.querySelector(".sym")," Stats, Finance & Science");
  $("ds46-catalogue").setAttribute("aria-label","Data Preparation (CSV) features");
  root.setAttribute("aria-label","Workspaces, Data Preparation (CSV), Profiles, Stats, Finance & Science and GEO");
  // Import & Conversion is a disclosure, not an unfinished editor entry.
  const imports=$("ds60-convert-nav"),formats=$("ds60-convert-formats");
  if(!imports||!formats)throw Error("Build 73 import navigation anchors missing");
  imports.removeAttribute("data-view");
  imports.onclick=()=>{if(imports.disabled)return;formats.hidden=!formats.hidden;imports.setAttribute("aria-expanded",String(!formats.hidden))};
  const pending=new Map();
  const register=(node,feature)=>{
    if(!node||pending.has(feature))throw Error("Build 73 missing or duplicate pending feature "+feature);
    node.dataset.ds73Pending=feature;
    node.title="Pending UI audit";
    node.setAttribute("aria-disabled","true");
    node.disabled=true;
    pending.set(feature,node);
  };
  for(const [id,feature] of Object.entries({
    normalizedatetime:"normalize",trimwhitespace:"trim",replacevalues:"replace-values",
    replacetext:"replace-text",changelettercase:"letter-case",mergecolumns:"merge-columns",
    splitcolumns:"split-columns",expandvector:"expand-vector",calculatedcolumn:"calc",
    frequency:"frequency",describe:"describe","@grouped":"grouped"
  }))register(root.querySelector('[data-ds46-feature="'+id+'"]'),feature);
  for(const [selector,feature] of [
    ['[data-view="DS-FINGERPRINT"]',"fingerprint"],["#ds34Nav","preview"],
    ['[data-view="DS-HEADERS"]',"data-dictionary"],["#ds69-utf8-nav","validate-utf8"],
    ['[aria-controls="ds42-file-utilities"]',"split-files"],['[aria-controls="ds43-combine-utility"]',"combine-files"],
    ["#ds60-nav-tsv","import-tsv"],["#ds60-nav-json","import-json"],["#ds60-nav-parquet","import-parquet"]
  ])register(root.querySelector(selector),feature);
  // These pending Handbook entries were previously combined into other editors.
  const add=(parent,after,label,feature,cls)=>{
    const node=document.createElement("button");node.type="button";node.className=cls;node.textContent=label;
    if(after)after.after(node);else parent.append(node);register(node,feature);
  };
  add(null,pending.get("data-dictionary"),"Inspect Source Headers (Data Dictionary)","header-inventory","ds46-feature");
  add(formats,null,"Automatic Hierarchy","import-hierarchy","nav ds60-convert-format");
  if(pending.size!==23)throw Error("Build 73 pending feature inventory mismatch");
  const style=document.createElement("style");
  style.textContent='#ds46-nav-scroll [data-ds73-pending]:disabled{opacity:.55;cursor:not-allowed}';
  document.head.append(style);
  // Inherited renderers may update their own native controls during certification
  // and busy-state changes. Reassert pending states synchronously after rendering
  // and observe other legacy navigation-only paints without changing app guards.
  const sync=()=>{for(const node of pending.values()){if(!node.disabled)node.disabled=true;if(node.getAttribute("aria-disabled")!=="true")node.setAttribute("aria-disabled","true");}
    for(const node of [stats,geo])if(!node.disabled)node.disabled=true;
  };
  const previousRender=render;render=function(...args){const result=previousRender(...args);sync();return result;};
  const previousChrome=updateSuitcaseChrome;updateSuitcaseChrome=function(...args){const result=previousChrome(...args);sync();return result;};
  const observer=new MutationObserver(sync);observer.observe(root,{subtree:true,attributes:true,attributeFilter:["disabled","aria-disabled"]});
  // Prevent activation even if an inherited handler momentarily repaints a
  // pending node; no new route or Work Order dispatch is introduced.
  root.addEventListener("click",event=>{if(event.target.closest("[data-ds73-pending]")){event.preventDefault();event.stopImmediatePropagation();}},true);
  sync();
}
