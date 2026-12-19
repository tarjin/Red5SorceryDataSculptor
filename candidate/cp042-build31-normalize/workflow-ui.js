/* Injected once inside the frozen CP042 runtime closure. Existing engine functions
   remain private; this adapter never interprets source text as JavaScript. */
const ds30 = ds30Core();
const ds30WorkflowRefs = new WeakSet();
// Presentation only: the existing DS-WORKFLOW parser remains the sole validator.
// Preserve every original character (including whitespace, escaped quotes and
// doubled closing braces). Never interpret imported text as HTML.
function ds30PreviewTokens(text) {
  const structure=new Set(["REQUIRES","BEGIN","END","PROCEDURE","SUBPROCEDURE"]);
  const commands=new Set(["FILE","CALL","SOURCE","STORE","KEEP","COLUMN","MATERIALIZE","USE","NORMALIZE","DATETIME","USING"]);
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
function ds30PaintPreview(out,text,diagnostic=false){
  const fragment=document.createDocumentFragment();
  for(const [kind,value] of diagnostic?[["diagnostic",text]]:ds30PreviewTokens(text)){
    if(kind==="plain"){fragment.append(document.createTextNode(value));continue;}
    const span=document.createElement("span");
    span.className="ds30-token-"+kind;
    span.textContent=value;
    fragment.append(span);
  }
  out.replaceChildren(fragment);
}
function ds30Install() {
  const panel = document.createElement("section");
  panel.id = "ds30-workflow";
  panel.setAttribute("aria-label","DS-WORKFLOW");
  panel.style.cssText="border:1px solid #544764;border-radius:10px;margin:12px 18px;padding:14px;background:var(--panel,#17131f);";
  panel.innerHTML=`
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <h2 style="margin:0;font-size:19px">DS-WORKFLOW</h2>
      <a id="ds30-ai-assistance" href="ai/" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;color:#a7f3df;background:#163b38;border:1px solid #49ad9e;border-radius:7px;padding:8px 13px;text-decoration:none;font-weight:600"><span aria-hidden="true" style="color:#75e6cc">✦</span> AI Assistance</a>
      <div role="group" aria-label="Workflow file actions" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <button type="button" id="ds30-open" class="primary">Open Workflow</button>
        <button type="button" id="ds30-export">Export Workflow</button>
      </div>
      <span class="small muted">Author anywhere. Execute locally.</span>
      <input type="file" id="ds30-file" accept=".dsworkflow,.txt,text/plain" hidden>
    </div>
    <p style="margin:12px 0 0;color:#e2d8f0;font-weight:600">1. Open workflow &nbsp;→&nbsp; 2. Run Workflow and certify its Suitcase &nbsp;→&nbsp; 3. Execute Workflow</p>
    <div id="ds30-drop" tabindex="0" role="button" aria-label="Open or drop a workflow file" style="margin-top:12px;border:2px dashed #9c86b8;border-radius:8px;min-height:112px;box-sizing:border-box;padding:20px;display:flex;align-items:center;justify-content:center;background:rgba(156,134,184,.035);text-align:center;cursor:pointer">Drop a .dsworkflow file here</div>
    <section id="ds30-result" hidden aria-label="Workflow execution result" style="margin-top:14px;padding:20px;border:2px solid #49ad9e;border-radius:10px;background:#12332e;color:#e4fff4;overflow-wrap:anywhere">
      <div role="status" aria-live="polite">
        <h3 style="font-size:clamp(19px,2.1vw,23px);margin:0 0 8px;color:#a7f3df">✓ Workflow completed successfully</h3>
        <p id="ds30-result-summary" style="margin:0 0 16px;font-size:16px;font-weight:600"></p>
      </div>
      <dl style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px;margin:0 0 14px">
        <div><dt class="small" style="color:#a7f3df">Store committed</dt><dd id="ds30-result-store" style="margin:3px 0 0;font-weight:600"></dd></div>
        <div><dt class="small" style="color:#a7f3df">Source file</dt><dd id="ds30-result-source" style="margin:3px 0 0;font-weight:600"></dd></div>
        <div><dt class="small" style="color:#a7f3df">Data materialized</dt><dd id="ds30-result-data" style="margin:3px 0 0;font-weight:600"></dd></div>
        <div><dt class="small" style="color:#a7f3df">Saved in Suitcase</dt><dd id="ds30-result-suitcase" style="margin:3px 0 0;font-weight:600"></dd></div>
      </dl>
      <p style="margin:0 0 10px;color:#a7f3df;font-weight:600">✓ Execution Receipt retained</p>
      <details id="ds30-result-receipt-details" style="margin:0 0 14px"><summary>View Receipt filename</summary><p id="ds30-result-receipt" class="small" style="margin:8px 0 0;font-family:monospace;overflow-wrap:anywhere"></p></details>
      <div role="group" aria-label="Completed workflow actions" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <button type="button" id="ds30-result-directory" class="primary">View Suitcase Directory</button>
        <button type="button" id="ds30-result-export">Export Workflow</button>
      </div>
    </section>
    <div id="ds30-run-action" hidden style="text-align:center;margin:14px 0 4px">
      <button type="button" id="ds30-run" class="primary" disabled style="min-width:min(224px,100%);max-width:100%;padding:12px 24px;font-size:16px;font-weight:700">Run Workflow</button>
      <p id="ds30-run-next" class="small" style="margin:8px 0 0;color:#a7f3df" role="status"></p>
    </div>
    <p class="small" style="margin:10px 0 0;color:#a7f3df">Need a workflow? Use AI Assistance to author one with your preferred AI.</p>
    <p id="ds30-status" role="status" aria-live="polite" class="small" style="margin:8px 0 0">You can open and inspect a workflow before selecting a Suitcase. Or build and export Work Orders from the Workspace.</p>
    <div id="ds30-loaded" hidden style="margin-top:12px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <strong id="ds30-filename"></strong><span style="flex:1"></span>
        <button type="button" id="ds30-unload">Close Workflow</button>
      </div>
      <div style="margin-top:10px"><strong>Required Suitcase files</strong><ul id="ds30-dependencies" aria-label="Required Suitcase files" style="margin:4px 0 8px;padding-left:24px"></ul></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:10px 0;padding:12px;border:1px solid #544764;border-radius:8px">
        <p id="ds30-suitcase-next" class="small" role="status" aria-live="polite" style="margin:0;flex:1"></p>
        <button type="button" id="ds30-suitcase-action" class="primary">Choose Suitcase</button>
      </div>
      <details style="margin-top:8px"><summary>View workflow program (read only)</summary><pre id="ds30-preview" class="ds30-code-preview" tabindex="0" role="region" aria-label="Workflow program (read only)" style="min-height:230px"></pre></details>
      <p id="ds30-plan" class="small muted"></p>
      <div id="ds30-outline" aria-label="Workflow Work Orders"></div>
    </div>`;
  const layout=document.querySelector(".layout");
  if(!layout)throw Error("Build 30 Workspace layout anchor missing");
  layout.before(panel);
  // Scope attention colors to the required Suitcase Purpose field only.
  const purposeStyle=document.createElement("style");
  purposeStyle.textContent=`
    #cp040Purpose[aria-invalid="true"] { background:#2c2115; color:#fff0d1; border:2px solid #d9ad68; }
    #cp040Purpose[aria-invalid="true"]::placeholder { color:#cbb48d; opacity:1; }
    #cp040Purpose[aria-invalid="false"] { background:#132824; color:#e5fff6; border:2px solid #49ad9e; }
    #cp040Context label.field:has(#cp040Purpose[aria-invalid="true"]) > span { color:#f4c981; }
    #cp040Context label.field:has(#cp040Purpose[aria-invalid="false"]) > span { color:#a7f3df; }
    #cp040Purpose[aria-invalid="true"]:focus-visible { outline:2px solid #f4c981; outline-offset:2px; }
    #cp040Purpose[aria-invalid="false"]:focus-visible { outline:2px solid #a7f3df; outline-offset:2px; }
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
  let loaded=null,busy=false,reading=false,choosing=false,certRequest=null,approval=null,validation=null,executionResult=null,executionStage="",serial=0,importError="",pendingFilename="";
  const el=id=>document.getElementById(id);
  const report=msg=>{el("ds30-status").textContent=msg;};
  function certified() {return !!suitcase?.certificate&&!suitcase.scanError&&!cp040Dirty(cp040Context);}
  // A workflow execution needs a new, explicitly certified context, not just a
  // previously valid Suitcase. Bind the single-use approval to this program,
  // the selected folder context, the exact active Suitcase and the fresh CERT.
  function contextMatches(ticket){return !!ticket&&ticket.workflow===loaded&&ticket.context===cp040Context&&ticket.target===suitcase&&ticket.name===cp040Context?.previousName&&certified();}
  function approved(){return contextMatches(approval);}
  function canExecute(){return approved()&&validation?.approval===approval&&validation.phase==="ready";}
  function clearGuidance(){certRequest=null;approval=null;validation=null;}
  ds30PendingCertification=c=>!!certRequest&&certRequest.workflow===loaded&&certRequest.context===c&&c===cp040Context&&!busy&&!reading;
  function outline(model) {
    const out=el("ds30-outline");out.replaceChildren();
    const deps=el("ds30-dependencies");deps.replaceChildren();
    for(const file of model.requires){const item=document.createElement("li");item.textContent=file;deps.append(item);}for(const store of model.requiresStores||[]){const item=document.createElement("li");item.textContent="Store: "+store;deps.append(item);}
    for(const proc of model.procedures){
      const group=document.createElement("details"),summary=document.createElement("summary");
      summary.textContent=proc.name;group.append(summary);
      for(const call of proc.calls){
        const j=model.subprocedures.find(d=>ds30.key(d.name)===ds30.key(call));
        const step=document.createElement("details"),title=document.createElement("summary"),body=document.createElement("pre");
        title.textContent=j.name;body.className="ds30-code-preview";body.tabIndex=0;body.setAttribute("role","region");body.setAttribute("aria-label",j.name+" DS-STEPS (read only)");ds30PaintPreview(body,ds30.stepText(j));step.append(title,body);group.append(step);
      }
      out.append(group);
    }
  }
  function update() {
    const drop=el("ds30-drop");
    const dropMessage=reading?"Validating workflow: "+pendingFilename+"…":loaded?"✓ Workflow validated: "+loaded.filename:importError?"Workflow refused: "+importError:"Drop a .dsworkflow file here";
    drop.textContent=dropMessage;
    drop.setAttribute("aria-label",dropMessage+". Open or drop a workflow file");
    drop.style.borderColor=loaded?"#49ad9e":importError?"#ed9aa7":"#9c86b8";
    drop.style.borderStyle=loaded?"solid":"dashed";
    drop.style.background=loaded?"#163b38":importError?"rgba(237,154,167,.08)":"rgba(156,134,184,.035)";
    drop.style.color=loaded?"#a7f3df":importError?"#ffc2cb":"";
    drop.style.fontWeight=reading||loaded||importError?"600":"";
    drop.style.overflowWrap="anywhere";
    el("ds30-loaded").hidden=!loaded;
    el("ds30-open").disabled=busy||reading;
    el("ds30-open").className=loaded?"":"primary";
    el("ds30-file").disabled=busy||reading;
    el("ds30-unload").disabled=busy||reading;
    el("ds30-export").disabled=busy||reading;
    const selectedName=cp040Context?.dir?.name||suitcase?.name||"";
    if(approval&&!approved()){approval=null;validation=null;}
    if(certRequest&&(certRequest.workflow!==loaded||certRequest.context!==cp040Context))certRequest=null;
    let justCertified=false;
    if(certRequest&&certified()&&!lock()&&cp040Context?.previousName&&cp040Context.previousName!==certRequest.previousName){
      approval={workflow:loaded,context:cp040Context,target:suitcase,name:cp040Context.previousName};
      certRequest=null;justCertified=true;
      validation={approval,phase:"checking",inputs:null};
      report("Suitcase certified: "+suitcase.name+". Checking required files…");
    }
    const readySuitcase=approved(),checking=readySuitcase&&validation?.phase==="checking",validated=canExecute(),validationFailed=readySuitcase&&validation?.phase==="failed",completed=!!executionResult&&executionResult.workflow===loaded;
    const resultPanel=el("ds30-result");resultPanel.hidden=!completed;
    if(completed){
      const result=executionResult;
      el("ds30-result-summary").textContent=result.summary;
      el("ds30-result-store").textContent=result.store;
      el("ds30-result-source").textContent=result.source;
      el("ds30-result-data").textContent=((typeof result.rows==="bigint"&&result.rows>=0n||Number.isSafeInteger(result.rows)&&result.rows>=0)?result.rows.toLocaleString("en-US")+" rows × ":"")+result.columns.toLocaleString("en-US")+" columns";
      el("ds30-result-suitcase").textContent=result.suitcase;
      el("ds30-result-receipt-details").hidden=!result.receipt;
      el("ds30-result-receipt").textContent=result.receipt||"";
      el("ds30-result-directory").disabled=result.target!==suitcase||busy||lock();
      el("ds30-result-export").disabled=busy||reading;
    }
    el("ds30-run-action").hidden=!loaded;
    const runButton=el("ds30-run");
    // Enabled for an executable imported workflow, even before certification:
    // clicking guides the user to Suitcase setup rather than running uncertified.
    runButton.disabled=busy||reading||choosing||checking||!loaded||lock()||loaded.model.jobs.length!==1;
    runButton.textContent=busy?(executionStage||"Preparing…"):choosing?"Choosing Suitcase…":checking?"Checking required files…":validated?"Execute Workflow":validationFailed?"Recheck Required Files":certRequest?"Certify Suitcase":completed?"Run Workflow Again":"Run Workflow";
    runButton.className=completed?"":"primary";
    runButton.title=!loaded?"Open a workflow first":validated?"Authorize local execution":checking?"Verifying required files":validationFailed?"Retry required-file verification":"Choose and explicitly certify the Suitcase for this run";
    el("ds30-run-next").textContent=busy?"":completed?"A new run requires fresh Suitcase certification.":choosing?"Select the folder and allow read/write access.":checking?"✓ Suitcase certified. Checking required files…":validated?"✓ Required files verified. Clicking Execute Workflow authorizes creation or updates of governed Stores, Work Orders and Receipts.":validationFailed?"Required-file check failed. Resolve the issue, then recheck or certify the correct Suitcase.":certRequest?"Review the Suitcase purpose and click Certify Suitcase in its opened panel.":loaded?"Start here. Every workflow run requires explicit Suitcase certification.":"";
    const suitcaseAction=el("ds30-suitcase-action");
    suitcaseAction.hidden=validated||checking||busy||completed;
    suitcaseAction.disabled=busy||reading||choosing||checking||!loaded||lock();
    suitcaseAction.textContent=selectedName?"Review / certify Suitcase":"Choose Suitcase";
    el("ds30-suitcase-next").textContent=completed?"Last run completed in "+executionResult.suitcase+". Store and Receipt retained.":busy?"Suitcase certified for this execution.":readySuitcase
      ?"Certified Suitcase: "+suitcase.name+(validated?". All required files verified; ready to execute.":checking?". Checking required files.":". Required-file validation has not passed.")
      :selectedName?"Suitcase: "+selectedName+" · certification required for this run. Review its purpose and click Certify Suitcase."
      :"Click Run Workflow or Choose Suitcase to select the folder containing the required files. Review its purpose and certify it. Nothing executes automatically.";
    // The workflow is the sole editing surface for its imported program; existing
    // manual drafts remain separate and available after Close Workflow.
    const tree=el("tree");
    if(tree)tree.inert=!!loaded||busy;
    const content=el("content");
    if(content)content.inert=busy||!!loaded&&view==="Transformations";
    if(loaded){
      const j=loaded.model.jobs[0];
      el("ds30-plan").textContent=loaded.model.jobs.length!==1?"Development candidate supports exactly one Work Order.":(j.master+" / "+j.name+" · "+(j.normalize?j.store+" / "+j.column+" → "+j.output:j.source+" → "+j.store+" · "+(j.columns===null?"all columns":j.columns.length+" columns"))+" · "+(completed?"Completed in "+executionResult.suitcase:busy?"Certified for execution":readySuitcase?"Suitcase certified for this run: "+suitcase.name:selectedName?"Suitcase: "+selectedName+" · certification required":"Choose and certify a Suitcase."));
    }
    if(justCertified){runButton.scrollIntoView?.({block:"center",behavior:"smooth"});void validateApproval(validation); }
  }
  function open() {if(!busy&&!reading)el("ds30-file").click();}
  el("ds30-open").onclick=open;
  async function guideSuitcase(){
    if(busy||reading||choosing||!loaded||lock()||loaded.model.jobs.length!==1)return;
    const workflow=loaded;
    executionResult=null;el("ds30-result-receipt-details").open=false;approval=null;validation=null;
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
    certRequest={workflow,context:cp040Context,previousName:cp040Context.previousName};
    view="Suitcases";selection=null;render();cp040Paint();
    const contextPanel=el("cp040Context");
    if(contextPanel&&!contextPanel.hidden){
      contextPanel.open=true;contextPanel.scrollIntoView?.({block:"start",behavior:"smooth"});
    }else el("heading")?.scrollIntoView?.({block:"start",behavior:"smooth"});
    report("Certification required for "+cp040Context.dir.name+". Review or enter its purpose and click Certify Suitcase. A fresh CERT is required for this run; no workflow has run.");
  }
  el("ds30-suitcase-action").onclick=guideSuitcase;
  el("ds30-drop").onclick=open;
  el("ds30-drop").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}};
  async function importFile(file) {
    if(busy||reading||!file)return;
    const ticket=++serial;reading=true;loaded=null;executionResult=null;el("ds30-result-receipt-details").open=false;clearGuidance();importError="";pendingFilename=file.name;cp040Paint();update();
    try {
      if(!/\.(dsworkflow|txt)$/i.test(file.name))throw Error("Choose a .dsworkflow or .txt file");
      if(file.size>ds30.LIMIT)throw Error("Workflow exceeds the 1 MiB limit");
      const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
      const model=ds30.parse(text);
      if(ticket!==serial)return;
      loaded={filename:file.name,text,model};
      el("ds30-filename").textContent=file.name;ds30PaintPreview(el("ds30-preview"),text);outline(model);
      report("Workflow validated. No governed files have been created. Click Run Workflow to choose and explicitly certify its Suitcase before execution.");
    }catch(e){if(ticket===serial){importError=e.message;report("Workflow refused: "+importError);}}
    finally{if(ticket===serial){reading=false;pendingFilename="";update();}}
  }
  el("ds30-file").onchange=e=>{const file=e.target.files[0];e.target.value="";importFile(file);};
  for(const ev of ["dragenter","dragover"])el("ds30-drop").addEventListener(ev,e=>{e.preventDefault();e.dataTransfer.dropEffect=busy||reading?"none":"copy";});
  el("ds30-drop").ondrop=e=>{e.preventDefault();if(e.dataTransfer.files.length!==1){report("Drop exactly one Workflow file.");return;}importFile(e.dataTransfer.files[0]);};
  el("ds30-unload").onclick=()=>{if(busy||reading)return;loaded=null;executionResult=null;el("ds30-result-receipt-details").open=false;clearGuidance();importError="";pendingFilename="";serial++;report("Workflow closed. Manual Workspace drafts remain unchanged.");cp040Paint();update();};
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
  function subFrom(r) {
    if(r.node.fxId==="normalizedatetime")return {...ds31Model(r),normalize:true};
    if(r.node.fxId!=="select")throw Error("Unsupported transformation: "+r.node.name);
    const s=state(r);
    if(!r.node.enabled||s.items.length!==1)throw Error("Choose one enabled source in "+r.node.name);
    const p=s.items[0];if(!p.ok||!p.headers||!p.chosen.length)throw Error("Inspect the source and select columns in "+r.node.name);
    // Reuse engine's exact alias and Work Order validation.
    draftFor(r,p);
    return {name:r.node.name,source:p.name,store:p.alias.trim()?p.alias:p.name,notes:r.node.notes||"",columns:p.chosen.slice().sort((a,b)=>a-b).map(n=>({ordinal:n,alias:p.edits[n-1]??aliasDefault(p,n-1)}))};
  }
  function exportWorkspace() {
    if(!orders.length)throw Error("No Master Work Orders to export.");
    const procedures=[],subprocedures=[];
    for(const o of orders){
      if(!o.workOrders.length)throw Error("Empty Master Work Order: "+o.name);
      procedures.push({name:o.name,notes:o.notes||"",calls:o.workOrders.map(p=>p.name)});
      for(const p of o.workOrders)subprocedures.push(subFrom(lookup(p.id)));
    }
    return ds30.serialize({main:orders.map(o=>o.name),procedures,subprocedures});
  }
  function exportWorkflow(){
    if(busy||reading)return;
    try{
      const text=loaded?loaded.text:exportWorkspace();
      const filename=loaded?loaded.filename.replace(/\.(txt|dsworkflow)$/i,"")+".dsworkflow":"Data Sculptor.dsworkflow";
      const href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"})),a=document.createElement("a");
      a.href=href;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);
      report("Workflow exported as "+filename+". No governed files changed.");
    }catch(e){report("Export refused: "+e.message);}
  }
  el("ds30-export").onclick=exportWorkflow;
  el("ds30-result-export").onclick=()=>{if(executionResult&&executionResult.workflow===loaded)exportWorkflow();};
  // Per-transformation DS-STEPS is a generated read-only view, never an editor.
  const selectOriginal=selectEditor,bindOriginal=bindSelect;
  selectEditor=function(r){
    return selectOriginal(r)+`<div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds30-steps" class="ds30-code-preview" tabindex="0" role="region" aria-label="Generated DS-STEPS (read only)" style="min-height:180px"></pre></div></div>`;
  };
  bindSelect=function(r){
    bindOriginal(r);
    const refresh=()=>{const out=el("ds30-steps");if(!out)return;try{ds30PaintPreview(out,ds30.stepText(subFrom(r)));}catch(e){ds30PaintPreview(out,"DS-STEPS not ready: "+e.message,true);}};
    refresh();
    for(const node of document.querySelectorAll("[data-cp042-store],[data-cp042-alias],textarea:not([readonly])"))node.addEventListener("input",refresh);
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
    for(const j of model.jobs.filter(x=>x.normalize)){
      if(!model.requiresStores?.includes(j.store))throw Error("Only standalone normalization is executable in this candidate");
      const binding=await ds31Preflight(target.handle,{map:j.store,col:j.column,output:j.output,mode:j.mode,arg:j.arg},()=>{if(target!==suitcase||!certified()||lock())throw Error("Suitcase changed");});
      const scan=target.files.find(f=>f.mapDetails?.name===binding.map.name),entry=target.files.find(f=>f.name===binding.row[7]);
      if(!scan||!entry||entry.size!==binding.file.size||entry.modified!==binding.file.lastModified)throw Error("Store or source COL changed since Suitcase scan");
      inputs.set("STORE:"+j.store,binding);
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
  async function validateApproval(check){
    if(!check||validation!==check||approval!==check.approval||!approved())return;
    const ticket=check.approval,target=ticket.target,model=ticket.workflow.model;
    try{
      if(typeof target.handle.queryPermission!=="function"||await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission is required; reopen the Suitcase using its normal authorization controls.");
      if(!contextMatches(ticket)||lock()||validation!==check)throw Error("Suitcase or certification changed during validation");
      const inputs=await preflight(target,model);
      if(!contextMatches(ticket)||lock()||validation!==check)throw Error("Suitcase or certification changed during validation");
      check.inputs=inputs;check.phase="ready";
      report("All "+model.requires.length+" required Suitcase file(s) verified. Click Execute Workflow to run locally.");
    }catch(e){
      if(validation!==check||approval!==ticket)return;
      check.phase="failed";check.inputs=null;report("Workflow stopped: "+e.message);
    }finally{
      if(validation===check&&approval===ticket){update();el("ds30-run")?.scrollIntoView?.({block:"center",behavior:"smooth"});}
    }
  }
  async function run() {
    if(busy||reading||!loaded||lock())return;
    let r=null;
    const target=suitcase,model=loaded.model;
    if(!canExecute()||model.jobs.length!==1){report("A newly certified Suitcase, verified required files, and exactly one supported Work Order are required.");return;}
    const j=model.jobs[0];
    const executionApproval=approval,verifiedInputs=validation.inputs;
    clearGuidance();executionResult=null;executionStage="Checking required files…";busy=true;update();
    try{
      if(typeof target.handle.queryPermission!=="function"||await target.handle.queryPermission({mode:"readwrite"})!=="granted")throw Error("Read/write permission is required; reopen the Suitcase using its normal authorization controls.");
      if(target!==suitcase||!certified()||lock())throw Error("Suitcase or execution state changed");
      report("Checking all "+model.requires.length+" required Suitcase file(s)…");
      const inputs=await preflight(target,model);
      if(j.normalize){
        const prev=verifiedInputs.get("STORE:"+j.store),live=inputs.get("STORE:"+j.store);
        if(!prev||!live||prev.map.name!==live.map.name||prev.row[7]!==live.row[7]||!await prev.handle.isSameEntry(live.handle)||prev.file.size!==live.file.size||prev.file.lastModified!==live.file.lastModified||!contextMatches(executionApproval)||lock())throw Error("Store or source COL changed after validation");
        const node={id:uid(),name:j.name,enabled:true,fxId:"normalizedatetime",notes:j.notes,ds31:{map:live.map.name,col:live.row[7],output:j.output,mode:j.mode,arg:j.arg,mat:null}};
        r={kind:"procedure",node,order:{id:uid(),name:j.master,workOrders:[node]},list:[node]};
        executionStage="Executing…";update();const f=await ds31Run(r);
        if(!f||f.result!=="SUCCESS"||!f.receipt)throw Error("Normalization did not retain COL, SMAP and Receipt");
        executionResult={workflow:loaded,target,suitcase:target.name,source:j.column,store:j.store,rows:f.stats.rows,columns:1,receipt:f.receipt,summary:node.ds31.mat.text};report("Workflow completed · "+node.ds31.mat.text);return;
      }
      const binding=inputs.get(j.source),f=binding.entry;
      if(!contextMatches(executionApproval)||lock())throw Error("Suitcase or certification changed before execution");
      // The explicit Execute Workflow click is the authorization. Compare all
      // inputs to the earlier read-only validation before starting governed work.
      for(const name of model.requires){
        const previous=verifiedInputs.get(name),live=inputs.get(name);
        if(!previous||!live||typeof live.handle.isSameEntry!=="function"||!await live.handle.isSameEntry(previous.handle)||live.file.size!==previous.file.size||live.file.lastModified!==previous.file.lastModified)throw Error("Required FILE changed after validation: "+name);
      }
      if(!contextMatches(executionApproval)||lock())throw Error("Suitcase or certification changed before execution");
      executionStage="Executing…";update();
      const node={id:uid(),name:j.name,enabled:true,fxId:"select",notes:j.notes};
      r={kind:"procedure",node,order:{id:uid(),name:j.master,workOrders:[node]},list:[node]};
      const s=state(r);
      const p={name:f.name,size:f.size,modified:f.modified,alias:j.store,ok:false,headers:null,chosen:[],edits:{},status:"Not inspected",progress:0};
      s.items=[p];s.opened.add(f.name);
      report("Inspecting "+j.source+" using the governed engine…");
      await cp019Inspect(r,s);
      if(target!==suitcase||!p.ok||!p.headers)throw Error(p.status||"Header inspection refused");
      if(!p.fileHandle||typeof p.fileHandle.isSameEntry!=="function"||!await p.fileHandle.isSameEntry(binding.handle))throw Error("Required FILE identity changed during inspection: "+j.source);
      const columns=j.columns===null?p.headers.map((_,i)=>({ordinal:i+1,alias:aliasDefault(p,i)})):j.columns;
      if(!columns.length||columns.length>32||columns.some(c=>c.ordinal>p.headers.length))throw Error("KEEP does not match the inspected source (1–32 existing columns required)");
      p.chosen=columns.map(c=>c.ordinal);p.edits=Object.fromEntries(columns.map(c=>[c.ordinal-1,c.alias]));p.alias=j.store;
      draftFor(r,p);
      // Recheck exact live identity and inventory snapshot immediately before
      // invoking the governed materializer; the engine validates again on use.
      const current=await preflight(target,model),now=current.get(j.source);
      if(!await now.handle.isSameEntry(binding.handle)||now.file.size!==binding.file.size||now.file.lastModified!==binding.file.lastModified)throw Error("Required FILE changed before execution: "+j.source);
      if(!ready(r,s)||!contextMatches(executionApproval))throw Error("Governed materializer did not authorize this configuration");
      ds30WorkflowRefs.add(r);
      report("Running the Build 28 governed materializer. See the execution log for details.");
      await materializeBatch(r,s);
      if(!p.materializationCommitted||!p.ds30ReceiptRetained)throw Error("Execution did not retain both Store and Receipt. "+s.summary);
      executionResult={workflow:loaded,target,suitcase:target.name,source:j.source,store:j.store,rows:p.ds30CommittedRows,columns:p.chosen.length,receipt:p.ds30ReceiptFilename,summary:s.summary};
      report("Workflow completed · "+s.summary);
    }catch(e){report("Workflow stopped: "+e.message);}
    finally{if(r)ds30WorkflowRefs.delete(r);busy=false;executionStage="";update();if(executionResult)el("ds30-result").scrollIntoView?.({block:"center",behavior:"smooth"});}
  }
  el("ds30-result-directory").onclick=()=>{if(!executionResult||executionResult.target!==suitcase||busy||lock())return;view="Directory";selection=null;render();el("heading")?.scrollIntoView?.({block:"start",behavior:"smooth"});};
  el("ds30-run").onclick=()=>{
    if(busy||reading||choosing||!loaded||lock())return;
    if(loaded.model.jobs.length!==1)return run();
    if(!approved())return guideSuitcase();
    if(validation?.phase==="checking")return;
    if(validation?.phase==="failed"){
      validation={approval,phase:"checking",inputs:null};report("Checking required Suitcase files…");update();return validateApproval(validation);
    }
    if(canExecute())return run();
  };
  update();
}
ds30Install();
