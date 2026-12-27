// Build 73: label-only navigation and manual-authoring UI qualification boundary.
// The legacy operation registry, workflow execution and result-navigation routes
// are deliberately not changed. Pending sidebar entries stay visible.
function ds73FinalizeNavigation(){
  const root=$("ds46-nav-scroll"),prep=$("ds65-features-nav"),stats=$("ds65-stats-nav"),geo=$("ds65-geo-nav");
  if(!root||!prep||!stats||!geo)throw Error("Build 73 navigation anchors missing");
  prep.replaceChildren(prep.querySelector(".sym")," Data Preparation (CSV)");
  stats.replaceChildren(stats.querySelector(".sym")," Stats & Finance");
  $("ds46-catalogue").setAttribute("aria-label","Data Preparation (CSV) features");
  root.setAttribute("aria-label","Workspaces, Data Preparation (CSV), Profiles, Stats & Finance and GEO");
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
    combinemasks:"combine-masks",filtertext:"filter-text",buildcsv:"build-csv",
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
  if(pending.size!==26)throw Error("Build 73 pending feature inventory mismatch");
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
