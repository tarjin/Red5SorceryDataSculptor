/* Build 46: navigation only. All Work Order creation and engine guards remain native. */
// Build 65: expose the help link where the user sees the Suitcases workspace title.
function ds65LinkSuitcasesHeading(heading,active){
  if(!heading||!active||heading.textContent!=="Suitcases"||heading.querySelector("#ds65-suitcase-help"))return;
  const help=document.createElement("a");help.id="ds65-suitcase-help";
  help.href="./how-it-works/";help.target="_blank";help.rel="noopener noreferrer";
  help.title="Learn what a Suitcase is and how Data Sculptor works (opens in a new tab)";
  help.textContent="Suitcases";heading.replaceChildren(help);
}
// Build 65: the certified Suitcases workspace leads into the existing source-selection feature.
function ds65PaintMaterializeShortcut(status,active,certified,busy,selectFeature,openFeature){
  if(!status||!selectFeature)return;
  let button=document.getElementById("ds65-materialize-shortcut");
  if(!button){
    button=document.createElement("button");button.id="ds65-materialize-shortcut";
    button.type="button";button.className="primary";
    button.textContent=selectFeature.textContent;
    status.before(button);
  }
  const ready=active&&certified;
  button.hidden=!ready;
  button.disabled=!ready||busy||selectFeature.disabled;
  button.onclick=()=>{if(!button.hidden&&!button.disabled)openFeature();};
  // Retain meaningful error or progress states and statuses in other workspaces.
  status.hidden=ready&&status.textContent.trim()==="Certified · UTF-8 validation available";
}
// Reparent the existing catalogue; no duplicate feature controls or change to operations.
function ds65FeatureExplorer(sidebar,catalogue){
  const glossary=sidebar.querySelector('[data-view="Glossary"]')||Array.from(sidebar.querySelectorAll("button.nav")).find(b=>b.textContent.trim().endsWith("Glossary"));
  if(!glossary)throw Error("Build 65 Glossary navigation anchor missing");
  const explorer=document.createElement("details");explorer.id="ds65-feature-explorer";
  const summary=document.createElement("summary");summary.className="nav";summary.id="ds65-features-nav";
  const icon=document.createElement("span");icon.className="sym";icon.setAttribute("aria-hidden","true");icon.textContent="◈";
  summary.append(icon," Data Preparation");explorer.append(summary,catalogue);glossary.replaceWith(explorer);
  return explorer;
}
// Build 65: independently expandable analysis module with direct feature entries.
function ds65AnalysisExplorer(featureExplorer,catalogue){
  const explorer=document.createElement("details");explorer.id="ds65-analysis-explorer";
  const summary=document.createElement("summary");summary.className="nav";summary.id="ds65-analysis-nav";
  const icon=document.createElement("span");icon.className="sym";icon.setAttribute("aria-hidden","true");icon.textContent="▥";
  summary.append(icon," Profiles");explorer.append(summary,catalogue);featureExplorer.after(explorer);
  return explorer;
}
// Run after the inherited UI extensions have registered their real controls.
function ds65FinalizeNav(){
  const root=document.getElementById("ds46-nav-scroll");
  if(!root)return; // Engine-only DOM harness: there is no browser navigation to assemble.
  const find=selector=>{const el=root.querySelector(selector);if(!el)throw Error("Build 65 navigation anchor missing: "+selector);return el;};
  const getting=root.querySelector('[data-view="Getting Started"]')||Array.from(root.querySelectorAll("button.nav")).find(b=>b.textContent.trim().endsWith("Getting Started"));
  if(!getting)throw Error("Build 65 Getting Started anchor missing");
  const personal=find('[data-view="Suitcases"]'),workflowNav=find("#ds65-workflow-nav"),prep=find("#ds65-feature-explorer"),analysis=find("#ds65-analysis-explorer");
  const catalogue=find("#ds46-catalogue"),management=find("#ds65-management-group");
  const convert=find("#ds60-convert-nav"),formats=find("#ds60-convert-formats"),csv=find("#ds65-csv-nav");
  const headers=find('[data-view="DS-HEADERS"]'),fingerprint=find('[data-view="DS-FINGERPRINT"]');
  const directory=find('[data-view="Directory"]'),story=find('[data-view="DS-DATASTORY"]'),resources=find("#ds56-resources");
  const imports=document.createElement("div");imports.id="ds65-import-group";
  convert.textContent="Import & Conversion";imports.append(convert,formats);
  catalogue.prepend(imports,csv);
  // Retain existing header and file-fingerprint capabilities in Data Management.
  for(const node of [headers,fingerprint])node.classList.add("ds46-feature");
  management.querySelector("summary").after(headers,fingerprint);
  const separator=()=>{const el=document.createElement("div");el.className="ds65-nav-separator";el.setAttribute("aria-hidden","true");return el;};
  const futureModule=(label,id,symbol)=>{
    const button=document.createElement("button");button.className="nav ds65-future-module";button.type="button";button.id=id;button.disabled=true;
    const icon=document.createElement("span");icon.className="sym";icon.setAttribute("aria-hidden","true");icon.textContent=symbol;
    button.append(icon," "+label);return button;
  };
  const stats=futureModule("STATS","ds65-stats-nav","∑"),geo=futureModule("GEO","ds65-geo-nav","◎");
  getting.replaceWith(workflowNav,personal,separator(),prep,analysis,stats,geo,separator(),directory,story,separator(),resources);
  // Build 68 startup: select the first workspace before the inherited final render.
  // Do not invoke the click handler or move focus/scroll; explicit Suitcase routes remain native.
  if(view==="Suitcases"&&!suitcase&&!cp040Context){view="Workflow";selection=null;}
  // Existing Work Order tree and its native title/controls are not moved or recreated.
}
function ds46Install(){
  const layout=document.querySelector(".layout"),sidebar=layout?.querySelector(".sidebar"),
    workspace=layout?.querySelector(".workspace"),shell=document.querySelector(".shell");
  if(!layout||!sidebar||!workspace||!shell||!$("tree")||!$("ds30-workflow")||!$("ds42-file-utilities")||!$("ds43-combine-utility"))throw Error("Build 46 navigation anchors missing");
  const column=document.createElement("div");column.id="ds46-main-column";
  layout.append(column);
  // Move actual nodes; never clone forms, controls, dialogs, or listeners.
  const context=$("cp040Context");
  if(context)column.append(context);
  for(const consolePanel of Array.from(shell.querySelectorAll(":scope > details.console")))column.append(consolePanel);
  const workflow=$("ds30-workflow"),split=$("ds42-file-utilities"),combine=$("ds43-combine-utility");
  // Preserve the actual utility forms and their listeners, but only expose the selected utility.
  const utilityView="DS65 CSV Utility";
  split.querySelector("h2").textContent="Split CSV Files";split.querySelector("h3").remove();
  const oldCombineHeading=combine.querySelector("h3"),combineHeading=document.createElement("h2");
  combineHeading.textContent=oldCombineHeading.textContent;oldCombineHeading.replaceWith(combineHeading);
  const utilityPanels=new Map([[split.id,split],[combine.id,combine]]);
  for(const panel of utilityPanels.values()){panel.hidden=true;panel.classList.add("ds65-csv-panel");panel.setAttribute("role","region");panel.setAttribute("aria-label",panel.querySelector("h2").textContent);}
  column.append(workspace,workflow,split,combine);
  sidebar.setAttribute("aria-label","Data Sculptor navigation");
  const style=document.createElement("style");style.id="ds46-style";
  style.textContent=`
    .layout{align-items:start;grid-template-columns:300px minmax(0,1fr);gap:16px}
    .sidebar{position:sticky;top:12px;max-height:calc(100dvh - 24px);display:flex;flex-direction:column;overflow:hidden}
    #ds46-nav-scroll{overflow-y:auto;overscroll-behavior-y:contain;scrollbar-gutter:stable;min-height:0;flex:1;padding-right:2px}
    #ds46-main-column{min-width:0;display:flex;flex-direction:column;gap:12px}
    #ds46-main-column>.workspace{min-height:440px}
    #ds46-main-column > [hidden]{display:none!important}
    .ds65-csv-panel{border:1px solid var(--line);border-radius:10px;padding:14px;background:var(--panel,#17131f);overflow-wrap:anywhere}
    .ds65-csv-panel h2{margin:0 0 12px}
    .ds65-csv-panel input,.ds65-csv-panel textarea{max-width:100%}
    #ds65-csv-nav{margin:2px 0}
    #ds65-csv-nav > summary{list-style:none;cursor:pointer;padding:8px 10px;border-radius:6px;color:var(--text);font-weight:600;font-size:13px}
    #ds65-csv-nav > summary::-webkit-details-marker{display:none}
    #ds65-csv-nav > summary:hover{background:var(--raised)}
    #ds65-csv-nav > summary:focus-visible{outline:2px solid var(--purple);outline-offset:-2px}
    #ds65-csv-nav .nav{display:block;width:calc(100% - 12px);margin-left:12px;text-align:left;white-space:normal;font-size:12px}
    #ds65-csv-nav .nav[aria-current=true]{background:#38244f;border-color:#8258b7;color:#fff}
    #ds46-main-column>details,#ds46-main-column>section{margin:0!important;min-width:0;scroll-margin-top:14px}
    #ds46-main-column>section input[type=file]{min-width:0}
    #ds46-context{flex:none;padding:6px 8px 10px;margin:0 0 4px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
    #ds46-context strong{display:block;font-size:13px;color:var(--text);margin:4px 0 1px}
    #ds46-context .small{display:block}
    #ds46-jumps{display:flex;gap:5px;margin-top:8px}
    #ds46-jumps button{flex:1;padding:5px;font-size:11px;white-space:nowrap}
    #ds46-nav-scroll:focus-visible{outline:2px solid var(--purple);outline-offset:-2px}
    #ds65-feature-explorer,#ds65-analysis-explorer{min-width:0;margin:0}
    .ds65-nav-separator{height:1px;background:var(--line);margin:6px 6px}
    #ds65-workflow-nav[aria-current=true]{background:#38244f;border-color:#8258b7;color:#fff}
    #ds30-workflow h2:focus-visible{outline:2px solid var(--purple);outline-offset:3px}
    .ds65-future-module:disabled{opacity:.65;color:var(--muted);background:transparent;border-color:transparent;cursor:not-allowed}
    #ds65-import-group{margin:1px 3px 6px}
    #ds46-catalogue #ds60-convert-nav{cursor:pointer;padding:7px 8px;font-size:12px;font-weight:650;color:var(--purple);border-radius:5px;text-align:left;width:100%;border:1px solid transparent}
    #ds46-catalogue #ds60-convert-nav:hover{background:var(--raised)}
    #ds46-catalogue #ds60-convert-nav:focus-visible{outline:2px solid var(--purple);outline-offset:-2px}
    #ds46-catalogue #ds60-convert-formats:not([hidden]){padding-left:12px}
    #ds46-catalogue #ds65-csv-nav>summary{padding:7px 8px;font-size:12px;font-weight:650;color:var(--purple)}
    :is(#ds65-features-nav,#ds65-analysis-nav){list-style:none;cursor:pointer;display:flex;align-items:center;box-sizing:border-box;width:100%;color:var(--text);border:1px solid transparent;border-radius:7px}
    :is(#ds65-features-nav,#ds65-analysis-nav)::-webkit-details-marker{display:none}
    :is(#ds65-features-nav,#ds65-analysis-nav):hover{background:var(--raised);border-color:var(--line)}
    :is(#ds65-features-nav,#ds65-analysis-nav):focus-visible{outline:2px solid var(--purple);outline-offset:-2px}
    #ds65-materialize-shortcut[hidden],#viewstatus[hidden]{display:none!important}
    #ds65-materialize-shortcut{white-space:normal;max-width:100%;overflow-wrap:anywhere}
    #heading #ds65-suitcase-help{color:var(--purple);text-decoration:underline;text-underline-offset:.16em;text-decoration-thickness:.055em}
    #heading #ds65-suitcase-help:hover{color:var(--purple)}
    #heading #ds65-suitcase-help:focus-visible{outline:2px solid var(--purple);outline-offset:3px;border-radius:2px}
    #ds46-catalogue,#ds65-analysis-catalogue{padding:4px 0 8px 10px;margin-bottom:2px}
    #ds46-catalogue details{margin:1px 3px 6px}
    #ds46-catalogue summary{cursor:pointer;padding:7px 8px;font-size:12px;font-weight:650;color:var(--purple);border-radius:5px}
    #ds46-catalogue summary:hover{background:var(--raised)}
    #ds46-catalogue summary:focus-visible{outline:2px solid var(--purple);outline-offset:-2px}
    :is(#ds46-catalogue,#ds65-analysis-catalogue) .ds46-feature{display:block;text-align:left;width:calc(100% - 10px);margin:2px 0 2px 10px;padding:7px 8px;line-height:1.35;font-size:13px;border:1px solid transparent;background:transparent;overflow-wrap:anywhere}
    :is(#ds46-catalogue,#ds65-analysis-catalogue) .ds46-feature:hover:not(:disabled){background:var(--raised);border-color:var(--line)}
    :is(#ds46-catalogue,#ds65-analysis-catalogue) .ds46-feature[aria-current=true],.ds46-shortcut[aria-current=true]{background:#38244f;border-color:#8258b7;color:#fff}
    :is(#ds46-catalogue,#ds65-analysis-catalogue) .ds46-feature[disabled]{opacity:.55}
    :is(#ds46-catalogue,#ds65-analysis-catalogue) .ds46-feature[data-view]{display:flex}
    #ds46-feature-card .field{max-width:460px;margin:12px 0}
    #ds46-feature-card .actions{justify-content:flex-start}
    #ds46-feature-card h3{margin-top:0}
    #ds46-feature-card p{max-width:720px}
    #ds46-main-column>.workspace,#ds46-main-column>.workspace .content{min-width:0}
    @media(max-width:1050px){.layout{grid-template-columns:260px minmax(0,1fr)}}
    @media(max-width:720px){.layout{grid-template-columns:minmax(0,1fr)}.sidebar{position:sticky;top:0;z-index:4;max-height:34dvh;border-radius:8px;overscroll-behavior:contain}#ds46-context{padding:3px 8px 5px}#ds46-context .eyebrow{display:none}#ds46-jumps{margin-top:4px}.workspace{min-height:360px}#ds46-main-column>section{scroll-margin-top:36dvh}}
    @media print{.sidebar{position:static;max-height:none;overflow:visible}}
  `;
  document.head.append(style);
  const ctx=document.createElement("div");ctx.id="ds46-context";
  ctx.innerHTML='<div class="eyebrow">Active workspace</div><strong id="ds46-suitcase">No Suitcase selected</strong><span class="small muted" id="ds46-master">No Master Work Order selected</span><div id="ds46-jumps" role="group" aria-label="Jump within navigation"><button id="ds46-jump-orders" type="button">Work Orders</button><button id="ds46-jump-features" type="button">Data Preparation</button></div>';
  sidebar.prepend(ctx);
  const existingTree=$("tree"),catalogue=document.createElement("nav");catalogue.id="ds46-catalogue";catalogue.setAttribute("aria-label","Data Preparation features");
  const featureExplorer=ds65FeatureExplorer(sidebar,catalogue);
  const analysisCatalogue=document.createElement("nav");analysisCatalogue.id="ds65-analysis-catalogue";analysisCatalogue.setAttribute("aria-label","Profiles features");
  const analysisExplorer=ds65AnalysisExplorer(featureExplorer,analysisCatalogue);
  // Build 45 registers some proposed duplicates after their implemented counterparts.
  // Offer only executable Work Order entries; use native fx metadata.
  const available=new Map();
  for(const f of fx)if(f.status==="Available"&&!available.has(f.id))available.set(f.id,f);
  const groups=[
    ["Data Management",["select","@preview"]],
    ["Transformations",["normalizedatetime","trimwhitespace","replacevalues","replacetext","changelettercase","mergecolumns","splitcolumns","expandvector","calculatedcolumn"]],
    ["Filtering & Output",["filtermask","combinemasks","filtertext","buildcsv"]]
  ];
  const analysisIds=["frequency","describe","@grouped"];
  const represented=new Set([...groups.flatMap(g=>g[1]),...analysisIds]);
  const other=Array.from(available.keys()).filter(id=>!represented.has(id));
  if(other.length)groups.push(["Other available features",other]);
  let chosen=null,shortcut=null,pendingSelectMaster=null;
  const buttons=new Map();
  function sectionLink(label,id){
    const b=document.createElement("button");b.type="button";b.className="ds46-feature ds46-shortcut";b.textContent=label;b.dataset.ds46Shortcut=id;
    b.onclick=()=>{if(lock())return;if(utilityPanels.has(id)){openUtility(id);return;}if(view===utilityView){view="Suitcases";render();}shortcut=id;paint();const target=$(id);target.scrollIntoView({block:"start",behavior:"instant"});target.setAttribute("tabindex","-1");target.focus({preventScroll:true});};
    return b;
  }
  const suitcaseLink=sidebar.querySelector('[data-view="Suitcases"]');
  const workflowNav=document.createElement("button");workflowNav.id="ds65-workflow-nav";workflowNav.type="button";workflowNav.className="nav";
  const workflowIcon=document.createElement("span");workflowIcon.className="sym";workflowIcon.setAttribute("aria-hidden","true");workflowIcon.textContent="↳";
  workflowNav.append(workflowIcon," Workflow");workflowNav.setAttribute("aria-controls",workflow.id);
  workflowNav.onclick=()=>{
    if(lock())return;
    chosen=null;shortcut=null;view="Workflow";selection=null;render();
    workflow.scrollIntoView({block:"start",behavior:"instant"});
    const title=workflow.querySelector("h2");title.setAttribute("tabindex","-1");title.focus({preventScroll:true});
  };
  const utilityNav=document.createElement("details");utilityNav.id="ds65-csv-nav";
  const utilitySummary=document.createElement("summary");utilitySummary.textContent="CSV Utilities";utilityNav.append(utilitySummary);
  for(const [label,id] of [["Split CSV Files",split.id],["Combine CSV Files",combine.id]]){
    const button=sectionLink(label,id);button.classList.remove("ds46-feature");button.classList.add("nav");button.setAttribute("aria-controls",id);utilityNav.append(button);
  }
  const encoding=document.createElement("button");encoding.type="button";encoding.className="nav";encoding.id="ds65-encoding-nav";
  encoding.textContent="Windows-1252 CSV to UTF-8";encoding.disabled=true;utilityNav.append(encoding);
  suitcaseLink.after(workflowNav,utilityNav);
  for(const [label,ids] of [...groups,["Profiles",analysisIds]]){
    const isAnalysis=label==="Profiles",d=isAnalysis?analysisCatalogue:document.createElement("details");
    if(!isAnalysis){
      if(label==="Data Management")d.id="ds65-management-group";
      const summary=document.createElement("summary");summary.textContent=label;d.append(summary);
    }
    for(const id of ids){
      let b;
      if(id==="@preview"){
        b=$("ds34Nav");if(!b)throw Error("Build 46 Preview navigation missing");
        b.classList.add("ds46-feature");b.textContent="Preview Data";
        b.onclick=()=>{if(lock())return;shortcut=null;chosen=null;navigate("Preview Data");showWorkspace();};
      }else{
        const f=available.get(id==="@grouped"?"describe":id);
        if(!f)throw Error("Build 46 missing executable feature: "+id);
        b=document.createElement("button");b.type="button";b.className="ds46-feature";b.dataset.ds46Feature=id;
        b.textContent=id==="@grouped"?"Grouped Describe Column":f.name;
        b.onclick=()=>{if(lock())return;chosen=id;shortcut=null;view="DS46 Feature";render();showWorkspace();};
        buttons.set(id,b);
      }
      d.append(b);
    }
    if(!isAnalysis)catalogue.append(d);
  }
  const navScroll=document.createElement("div");navScroll.id="ds46-nav-scroll";navScroll.setAttribute("role","region");navScroll.setAttribute("aria-label","Work Orders, Data Preparation and Profiles");
  for(const child of Array.from(sidebar.children))if(child!==ctx)navScroll.append(child);
  sidebar.append(navScroll);
  function jumpTo(el){
    navScroll.scrollTop+=el.getBoundingClientRect().top-navScroll.getBoundingClientRect().top;
    el.setAttribute("tabindex","-1");el.focus({preventScroll:true});
  }
  $("ds46-jump-orders").onclick=()=>jumpTo(existingTree);
  $("ds46-jump-features").onclick=()=>{featureExplorer.open=true;jumpTo($("ds65-features-nav"));};
  // Show utility editors in the main workspace only after explicit sidebar selection
  // or an imported utility workflow. Their actual DOM nodes and form state are retained.
  function openUtility(id){
    if(!utilityPanels.has(id))throw Error("Unknown CSV utility");
    chosen=null;shortcut=id;view=utilityView;featureExplorer.open=true;utilityNav.open=true;render();
    const target=utilityPanels.get(id);target.scrollIntoView({block:"start",behavior:"instant"});
    const title=target.querySelector("h2");title.setAttribute("tabindex","-1");title.focus({preventScroll:true});
  }
  function showWorkspace(){
    const rect=workspace.getBoundingClientRect(),small=window.matchMedia("(max-width:720px)").matches;
    if(small||rect.top<0||rect.top>window.innerHeight*.75){workspace.scrollIntoView({block:"start",behavior:"instant"});if(small)window.scrollBy(0,-sidebar.getBoundingClientRect().height-8);}
    $("heading")?.setAttribute("tabindex","-1");$("heading")?.focus({preventScroll:true});
  }
  function currentMaster(){const r=lookup(targetOrder);return r?.kind==="order"?r.order:null;}
  function editBlocked(){return lock()||!!existingTree.inert;}
  function paint(){
    ds65LinkSuitcasesHeading($("heading"),view==="Suitcases");
    $("ds46-suitcase").textContent=suitcase?.name||"No Suitcase selected";
    $("ds46-master").textContent=currentMaster()?"Master Work Order: "+currentMaster().name:"No Master Work Order selected";
    if(view!=="DS46 Feature")chosen=null;
    const utilityActive=view===utilityView&&utilityPanels.has(shortcut);
    if(!utilityActive&&utilityPanels.has(shortcut))shortcut=null;
    workspace.hidden=utilityActive||view==="Workflow";workflow.hidden=view!=="Workflow";
    workflowNav.setAttribute("aria-current",String(view==="Workflow"));workflowNav.disabled=lock();
    for(const [id,panel] of utilityPanels)panel.hidden=!(utilityActive&&shortcut===id);
    const r=view==="Transformations"&&transformView==="editor"?lookup(selection):null;
    for(const [id,b] of buttons){
      const selected=!shortcut&&(chosen===id||!!(r?.kind==="procedure"&&(id==="@grouped"?r.node.fxId==="describe"&&!!r.node.ds41?.grouping?.columns?.length:r.node.fxId===id&&!(id==="describe"&&r.node.ds41?.grouping?.columns?.length))));
      b.setAttribute("aria-current",String(selected));b.disabled=lock();
    }
    ds65PaintMaterializeShortcut($("viewstatus"),view==="Suitcases",!!suitcase,lock(),buttons.get("select"),()=>{
      if(lock()||!suitcase||view!=="Suitcases")return;
      featureExplorer.open=true;$("ds65-management-group").open=true;
      buttons.get("select").click();
    });
    const add=$("ds46-add"),dest=$("ds46-destination");if(add&&dest)add.disabled=editBlocked()||!dest.value;
    if($("ds46-new"))$("ds46-new").disabled=editBlocked();
    for(const b of sidebar.querySelectorAll("[data-ds46-shortcut]")){
      b.setAttribute("aria-current",String(shortcut===b.dataset.ds46Shortcut));b.disabled=lock();
    }
  }
  // Scroll only native controls after explicit user navigation. Existing workflow
  // imports, certificate and result scrolling remain intact.
  for(const b of sidebar.querySelectorAll("[data-view]"))b.addEventListener("click",()=>{shortcut=null;paint();showWorkspace();});
  existingTree.addEventListener("click",e=>{if(e.target.closest("[data-select],[data-add]")&&!lock()){shortcut=null;paint();showWorkspace();}});
  $("nameForm").addEventListener("submit",()=>{
    // Native naming/creation runs first. Invalid input or cancellation creates no Work Order.
    if(pendingSelectMaster&&pendingSelectMaster.suitcase===suitcase&&!lock()){
      const fresh=orders.filter(o=>!pendingSelectMaster.ids.has(o.id));
      if(fresh.length===1){
        pendingSelectMaster=null;targetOrder=fresh[0].id;buttons.get("select").click();return;
      }
    }
    if(view==="Transformations"&&!lock())showWorkspace();
  });
  $("nameDialog").addEventListener("close",()=>{pendingSelectMaster=null;});
  const navObserver=new MutationObserver(()=>paint());navObserver.observe(existingTree,{attributes:true,attributeFilter:["inert"]});
  const originalChoose=chooseNode;
  chooseNode=function(...args){shortcut=null;const v=originalChoose(...args);return v;};
  const originalRenderContent=renderContent;
  renderContent=function(...args){
    if(view===utilityView||view==="Workflow")return; // persistent panels are rendered separately; never destroy their forms
    if(view!=="DS46 Feature"||!chosen)return originalRenderContent(...args);
    const f=available.get(chosen==="@grouped"?"describe":chosen);
    if(!f)throw Error("Unknown Build 46 feature");
    const label=chosen==="@grouped"?"Grouped Describe Column":f.name;
    document.querySelector(".workhead").hidden=false;
    $("crumb").textContent=(analysisIds.includes(chosen)?"Profiles / ":"Data Preparation / ")+label;$("heading").textContent=label;$("viewstatus").textContent="Available";
    const master=currentMaster(),grouped=chosen==="@grouped";
    const description=grouped?"Calculate descriptive statistics for categories using the Group By controls in Describe Column.":f.desc;
    const body=!suitcase?'<p class="small muted">Choose and certify a Suitcase before creating a Work Order.</p><button id="ds46-choose" class="primary">Choose Suitcase</button>':
      !orders.length?'<p class="small muted">Create a Master Work Order to organize your operations.</p><button id="ds46-new" class="primary">New Master Work Order</button>':
      '<label class="field"><span>Add to Master Work Order</span><select id="ds46-destination">'+
      '<option value="">Choose Master Work Order…</option>'+orders.map(o=>'<option value="'+esc(o.id)+'" '+(master?.id===o.id||!master&&orders.length===1?'selected':'')+'>'+esc(o.name)+'</option>').join("")+'</select></label><button id="ds46-add" type="button" class="primary">+ Add Work Order</button>'+(chosen==="select"?' <button id="ds46-new" type="button">New Master Work Order</button>':'');
    const sourceNotice=chosen==="select"&&suitcase&&!suitcase.scanError&&Array.isArray(suitcase.files)&&!suitcase.files.some(f=>eligibleSource(f.name))?
      '<p class="small muted">No source CSV files are currently available. Add a CSV to the Suitcase or use Import &amp; Conversion before materializing.</p>':"";
    $("content").innerHTML='<section class="section" id="ds46-feature-card"><div class="sectionbody"><p>'+esc(description)+'</p>'+sourceNotice+
      (grouped?'<p class="small muted">The same governed Describe Column editor supports both grouped and ungrouped statistics; choose one or more grouping columns there.</p>':'')+body+
      '<p class="small muted">Browsing does not create a draft or execute an operation.</p></div></section>';
    if($("ds46-choose"))$("ds46-choose").onclick=()=>{if(!lock())$("chooseSuitcase").click();};
    if($("ds46-new")){$("ds46-new").disabled=editBlocked();$("ds46-new").onclick=()=>{
      if(editBlocked())return;
      const nativeNew=$("newOrder");if(!nativeNew)return;
      if(chosen==="select")pendingSelectMaster={suitcase,ids:new Set(orders.map(o=>o.id))};
      nativeNew.click();
    };}
    if($("ds46-add")){
      const dest=$("ds46-destination"),add=$("ds46-add");
      const sync=()=>{add.disabled=editBlocked()||!dest.value;};dest.onchange=sync;sync();
      add.onclick=()=>{const destination=lookup(dest.value);if(editBlocked()||destination?.kind!=="order"||!suitcase)return;
        targetOrder=destination.order.id;view="Transformations";transformView="library";addProcedure(f.id);showWorkspace();};
    }
  };
  const originalRender=render;
  render=function(...args){const result=originalRender(...args);paint();return result;};
  // A utility workflow imported in DS-WORKFLOW routes to its existing panel.
  const originalSplitLoad=ds42Load,originalCombineLoad=ds43Load;
  ds42Load=function(...args){const result=originalSplitLoad(...args);openUtility(split.id);return result;};
  ds43Load=function(...args){const result=originalCombineLoad(...args);openUtility(combine.id);return result;};
  paint();
}
// Native browser UI only; the legacy Node engine harness uses a minimal mock DOM.
if(typeof HTMLElement==="function"&&document.querySelector(".layout") instanceof HTMLElement)ds46Install();

/* Build 64: user-initiated support and coming-soon Portable information, independent of analysis. */
function ds64InstallMore(){
  const header=document.querySelector(".shell > header"),actions=header?.querySelector(".actions");
  if(!actions||document.getElementById("ds64-more"))throw Error("Build 64 More menu anchor mismatch");
  // Build 65: concise product promise; no data handling or telemetry changes.
  const brandTitle=header.querySelector(".brand h1");
  if(!brandTitle||document.getElementById("ds65-privacy-tagline")||document.getElementById("ds65-device-note")||document.getElementById("ds65-canada-note")||document.getElementById("ds65-attribution-note")||document.getElementById("ds65-identity-line"))throw Error("Build 65 privacy tagline anchor mismatch");
  const tagline=document.createElement("p");tagline.id="ds65-privacy-tagline";
  tagline.textContent="Sovereign by design. Your data. Your private Suitcases. Local processing, no cloud uploads.";
  brandTitle.after(tagline);
  const deviceNote=document.createElement("p");deviceNote.id="ds65-device-note";
  deviceNote.textContent="Designed for desktops and laptops.";
  tagline.after(deviceNote);
  const identityLine=document.createElement("p");identityLine.id="ds65-identity-line";
  const canadaNote=document.createElement("span");canadaNote.id="ds65-canada-note";
  // An inline national flag avoids Windows regional-indicator emoji fallback; no network or font dependency.
  canadaNote.innerHTML='<svg class="ds65-canada-flag" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9600 4800"><path fill="#d52b1e" d="M0 0h2400l99 99h4602l99-99h2400v4800H7200l-99-99H2499l-99 99H0z"/><path fill="#fff" d="M2400 0h4800v4800H2400zm2490 4430l-45-863a95 95 0 01111-98l859 151-116-320a65 65 0 0120-73l941-762-212-99a65 65 0 01-34-79l186-572-542 115a65 65 0 01-73-38l-105-247-423 454a65 65 0 01-111-57l204-1052-327 189a65 65 0 01-91-27l-332-652-332 652a65 65 0 01-91 27l-327-189 204 1052a65 65 0 01-111 57l-423-454-105 247a65 65 0 01-73 38l-542-115 186 572a65 65 0 01-34 79l-212 99 941 762a65 65 0 0120 73l-116 320 859-151a95 95 0 01111 98l-45 863z"/></svg>Proudly Canadian';
  identityLine.append(canadaNote);
  deviceNote.after(identityLine);
  const style=document.createElement("style");
  style.textContent=`
    .shell > header > .brand,.shell > header > .brand > div{min-width:0}
    .shell > header > .brand > .logo{flex-shrink:0}
    #ds65-privacy-tagline{margin:4px 0 0;color:var(--purple);font-size:12px;font-weight:400;line-height:1.4;max-width:34rem;overflow-wrap:anywhere}
    #ds65-device-note{margin:3px 0 0;color:#A7D8F5;font-size:11px;font-weight:400;line-height:1.4;max-width:34rem;overflow-wrap:anywhere}
    #ds65-identity-line{margin:3px 0 0;font-size:11px;font-weight:400;line-height:1.4;max-width:34rem;overflow-wrap:anywhere}
    #ds65-canada-note{display:block;max-width:100%;color:var(--purple)}
    .ds65-canada-flag{display:inline-block;width:1.8em;height:.9em;vertical-align:-.08em;margin-right:.4em;flex:none}
    #ds64-more{position:relative;flex:none}
    #ds64-more summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:6px;color:var(--text);background:var(--raised);border:1px solid var(--line);border-radius:7px;padding:8px 13px;font-weight:600;white-space:nowrap}
    #ds64-more summary::-webkit-details-marker{display:none}
    #ds64-more summary:hover,#ds64-more[open] summary{border-color:var(--purple);background:#30213e}
    #ds64-more summary:focus-visible,.ds64-link:focus-visible{outline:2px solid var(--purple);outline-offset:2px}
    #ds64-more .ds64-caret{font-size:10px;color:var(--purple)}
    #ds64-menu{position:absolute;right:0;top:calc(100% + 5px);z-index:20;min-width:220px;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:8px;box-shadow:0 12px 32px #0008;display:grid;gap:6px}
    #ds64-more:not([open]) #ds64-menu{display:none}
    #ds64-menu button{text-align:left;width:100%;white-space:nowrap}
    .ds64-dialog{color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:12px;width:min(580px,calc(100% - 32px));max-height:calc(100dvh - 36px);padding:22px;overflow:auto;box-shadow:0 20px 60px #0008}
    .ds64-dialog::backdrop{background:rgba(11,9,16,.77)}
    .ds64-dialog h2{font-size:21px;line-height:1.3;margin:0;flex:1}
    .ds64-title{display:flex;gap:14px;align-items:flex-start;justify-content:space-between;margin-bottom:12px}
    .ds64-dialog p{margin:0 0 11px;line-height:1.55;color:var(--muted)}
    .ds64-dialog strong{color:var(--text)}
    .ds64-dialog a{color:var(--purple)}
    .ds64-dialog a.ds64-link{display:inline-block;text-decoration:none;padding:10px 16px;background:var(--purple);color:var(--bg);font-weight:700;border:1px solid var(--purple);border-radius:7px;margin:1px 0 5px}
    .ds64-dialog a.ds64-link:hover{background:var(--text);border-color:var(--text)}
    .ds64-dialog .small{font-size:12px;overflow-wrap:anywhere}
    #ds67-credits{box-sizing:border-box;width:min(840px,calc(100% - 32px));padding:0;border:1px solid var(--purple);border-radius:24px;background:linear-gradient(140deg,#211530,#15121e);color:var(--text)}
    #ds67-credits .ds64-title{align-items:center;margin:0;padding:24px 32px 28px;border-bottom:1px solid var(--line)}
    #ds67-credits .ds67-eyebrow{font-size:13px;font-weight:800;letter-spacing:.09em;color:var(--purple);margin:0 0 12px}
    #ds67-credits h2{font-family:Georgia,serif;font-size:clamp(30px,5vw,48px);line-height:1.12;color:#fff}
    #ds67-credits .ds64-close{flex:none;padding:10px 16px;background:#493262;border:1px solid var(--purple);font-weight:700;color:#fff}
    #ds67-credits .ds64-close:focus-visible{outline:2px solid var(--purple);outline-offset:3px}
    #ds67-credits .ds67-body{text-align:center;padding:32px 36px 24px}
    #ds67-credits .ds67-body p{font-size:18px;margin:0 0 24px;line-height:1.6;color:#e3d9ed}
    #ds67-credits .ds67-body .ds67-philosophy{font-style:italic;color:var(--purple);margin:32px 0}
    #ds67-credits .ds67-body .ds67-motto{font-size:20px;font-weight:800;color:#fff;margin:0 0 25px}
    #ds67-credits .ds67-footer{border-top:1px solid var(--line);padding-top:20px}
    #ds67-credits .ds67-footer p{font-size:13px;margin:0 0 8px;color:var(--muted)}
    @media(max-width:560px){#ds67-credits .ds64-title{padding:20px 18px;gap:8px}#ds67-credits .ds67-body{padding:24px 18px}#ds67-credits .ds67-body p{font-size:16px}#ds67-credits .ds67-footer p{font-size:12px}}
    @media(max-width:720px){.shell > header > .actions{width:100%}#ds64-more{margin-left:auto}#ds64-menu{min-width:200px;max-width:calc(100vw - 32px)}.ds64-dialog{padding:17px}}
  `;
  document.head.append(style);
  const more=document.createElement("details");more.id="ds64-more";
  more.innerHTML='<summary id="ds64-more-summary">More <span aria-hidden="true" class="ds64-caret">▼</span></summary><div id="ds64-menu"><button type="button" id="ds67-credits-open">Credits</button><button type="button" id="ds64-donate-open">Donate via PayPal</button><button type="button" id="ds64-portable-open">DS-Portable</button></div>';
  actions.append(more);
  const modal=(id,title,body)=>{
    const el=document.createElement("dialog");el.id=id;el.className="ds64-dialog";el.setAttribute("aria-labelledby",id+"-heading");
    el.innerHTML='<div class="ds64-title"><h2 id="'+id+'-heading">'+title+'</h2><button type="button" class="ds64-close" autofocus>Close</button></div>'+body;
    document.body.append(el);
    el.querySelector(".ds64-close").onclick=()=>el.close();
    el.addEventListener("close",()=>more.querySelector("summary").focus({preventScroll:true}));
    el.addEventListener("click",e=>{if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close();}});
    return el;
  };
  const donate=modal("ds64-donate","Support Data Sculptor",
    '<p>Data Sculptor is built for independent research and analysis. If you find it useful and would like to support its continued development, you can make a voluntary contribution.</p>'+
    '<p><strong>DS Web is free for everyone, including commercial users. Every released module is available without a subscription, trial, session limit, unlock code or paid feature gate. Donations are voluntary and do not grant access to DS-Portable.</strong></p>'+
    '<p>We share a PayPal account with our sister products, <a href="https://symphonycsvstudio.com/" target="_blank" rel="noopener noreferrer">SymphonyCSVStudio.com</a> and <a href="https://cloakyoursecrets.com/" target="_blank" rel="noopener noreferrer">CloakYourSecrets.com</a>. You will see <strong>@SymphonyCSVStudio</strong> when making a contribution.</p>'+
    '<a class="ds64-link" href="https://paypal.me/SymphonyCSVStudio" target="_blank" rel="noopener noreferrer">Donate via PayPal ↗</a>'+
    '<p class="small">PayPal handles payments on its own website. Data Sculptor does not receive your payment details.</p>');
  const portable=modal("ds64-portable","DS-Portable — Coming Soon",
    '<p>Data Sculptor for Windows. Work offline with your own copy, independent of the hosted service.</p>'+
    '<p style="font-size:20px;color:var(--purple);margin:14px 0"><strong style="color:var(--purple)">C$100 CAD</strong> <span style="font-size:13px;color:var(--muted)">per installation · Perpetual licence</span></p>'+
    '<p><strong>Free updates for life.</strong> Honour-system licensing. No subscription.</p>'+
    '<p>Not yet available. For inquiries:</p>'+
    '<a class="ds64-link" id="ds64-portable-contact" href="https://www.linkedin.com/in/red5sorcery/" target="_blank" rel="noopener noreferrer">Contact Tarjin Rahman</a>');
  // Build 67: dedicated, accessible Credits; no file operations or external requests.
  const credits=modal("ds67-credits","T &amp; Spock",
    '<div class="ds67-body"><p>Created by <strong>Tarjin Rahman — Red5Sorcery</strong></p>'+
    '<p>Developed in collaboration with <strong>Spock — ChatGPT by OpenAI</strong></p>'+
    '<p class="ds67-philosophy">Human-led. AI-assisted. Built through friendship, curiosity, rigor, and a commitment to analytical sovereignty.</p>'+
    '<p class="ds67-motto">Sovereign by design. Made with love.</p>'+
    '<footer class="ds67-footer"><p><strong>© 2026 Tarjin Rahman. All rights reserved.</strong></p><p>Third-party software retains its respective copyrights and licenses.</p></footer></div>');
  const creditHeading=credits.querySelector("h2"),creditTitle=document.createElement("div"),eyebrow=document.createElement("p");
  eyebrow.className="ds67-eyebrow";eyebrow.textContent="RED5SORCERY DATA SCULPTOR · CREDITS";
  creditHeading.before(creditTitle);creditTitle.append(eyebrow,creditHeading);
  credits.querySelector(".ds64-close").textContent="Close ×";
  const open=el=>{more.open=false;el.showModal();};
  more.querySelector("#ds64-donate-open").onclick=()=>open(donate);
  more.querySelector("#ds64-portable-open").onclick=()=>open(portable);
  more.querySelector("#ds67-credits-open").onclick=()=>open(credits);
  document.addEventListener("pointerdown",e=>{if(more.open&&!more.contains(e.target))more.open=false;});
  more.addEventListener("keydown",e=>{if(e.key==="Escape"&&more.open){e.preventDefault();more.open=false;more.querySelector("summary").focus();}});
  more.addEventListener("focusout",e=>{if(e.relatedTarget&&!more.contains(e.relatedTarget))more.open=false;});
}
if(typeof HTMLElement==="function"&&document.querySelector(".shell > header") instanceof HTMLElement)ds64InstallMore();
