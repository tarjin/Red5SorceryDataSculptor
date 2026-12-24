"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const patch=read("patch-generated.js"),start=patch.indexOf(" // Build 65 presentation only."),end=patch.indexOf(" return html;",start);
assert(start>=0&&end>start);
const apply=new Function("html",'const exact=(a,b)=>{if(html.split(a).length!==2)throw Error("anchor mismatch: "+a);html=html.replace(a,()=>b)};'+patch.slice(start,end)+" return html;");
const fixture='<!doctype html><html><head><style>:root{color-scheme:dark;--text:#eee8f4;--line:#352942;--raised:#1b1524;--purple:#c4a0ff}input[type=text]{background:#0d0a13;color:var(--text);border:1px solid var(--line)}.actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.actions>label.field{flex:1;min-width:220px}body{font:14px/21px system-ui,sans-serif}*{box-sizing:border-box}</style></head><body><aside><div class="wo-procedures-title eyebrow">Procedures</div></aside><div id="cp040Context"><label class="field"><span>Purpose of this Suitcase · required</span><textarea id="cp040Purpose" maxlength="8000"></textarea><span id="cp041PurposeCount"></span></label><div class="actions"><label class="field">Certifier ID (required)<input id="ds47Certifier" type="text" required><small id="ds47Current">8–150 characters. Use a name, user ID or other identifier meaningful to you or your organization.</small></label><label class="field">Project ID (optional)<input id="ds50Project" type="text"><small id="ds50ProjectHelp">Optional · up to 150 characters.</small></label><button id="cp040Certify" disabled>Certify Suitcase</button></div><input id="file" type="file"><input id="radio" type="radio"><input id="check" type="checkbox"><input id="num" type="number"><input id="submit" type="submit"><button id="disabled" disabled>Disabled</button><button id="certify">Certify</button></div></body></html>';
test("UI patch changes only presentation; required fields and workspace labels",()=>{
 const html=apply(fixture);
 assert.match(html,/class="wo-procedures-title eyebrow">Work Orders<\/div>/);
 assert.match(html,/id="cp040Purpose" required aria-describedby="cp041PurposeCount"/);
 assert.match(html,/id="ds47Certifier" aria-describedby="ds47Current" type="text" required/);
 assert.match(html,/<span>Project ID \(optional\)<\/span><input id="ds50Project" aria-describedby="ds50ProjectHelp" type="text"/);
 assert.equal((html.match(/id="ds65-theme"/g)||[]).length,1);
 assert.throws(()=>apply(fixture.replace('id="cp040Purpose"','id="missing"')),/anchor mismatch/);
});
test("launcher pins changed modules and engine base remains inherited",()=>{
 const launch=read("index.html");new vm.Script(launch.slice(launch.indexOf("<script>")+8,launch.lastIndexOf("</script>")));
 for(const n of ["patch-generated.js","governance-ui.js","datastory-core.js","navigation-ui.js"]){
  const h=crypto.createHash("sha256").update(read(n)).digest("hex");
  assert.ok(launch.includes('["'+n+'","'+h+'"]'),n);
 }
 assert.ok(launch.includes('assetUrl.searchParams.set("sha256",expected)'));
 assert.ok(launch.includes('fetch(assetUrl,{cache:"no-store"})'));
 assert.ok(launch.includes("938734c2216c93de73c46a45c4d199c92af4188114be74a36ec6a2ff6d93fc6e"));
});
test("actual Chromium computes shared required style and controls remain native and keyboard operable", async t=>{
 const {chromium}=require("playwright");
 const executablePath=process.env.DS_CHROMIUM||chromium.executablePath();
 if(!fs.existsSync(executablePath)){t.skip("Chromium executable not installed; run in browser qualification environment");return;}
 const browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768}});await page.setContent(apply(fixture));
  const style=await page.evaluate(()=>{let e=id=>document.getElementById(id),css=(id,p)=>getComputedStyle(e(id))[p];return {purpose:css("cp040Purpose","backgroundColor"),certifier:css("ds47Certifier","backgroundColor"),project:css("ds50Project","backgroundColor"),purposeBorder:css("cp040Purpose","borderTopColor"),certBorder:css("ds47Certifier","borderTopColor"),number:css("num","backgroundColor"),file:css("file","backgroundColor"),radio:css("radio","accentColor"),fileButton:getComputedStyle(e("file"),"::file-selector-button").backgroundColor,required:[e("cp040Purpose").required,e("ds47Certifier").required,e("ds50Project").required],disabled:e("disabled").disabled}});
  assert.equal(style.purpose,style.certifier);assert.equal(style.purposeBorder,style.certBorder);assert.notEqual(style.purpose,style.project);assert.deepEqual(style.required,[true,true,false]);assert.equal(style.radio,"rgb(196, 160, 255)");assert.equal(style.fileButton,"rgb(27, 21, 36)");assert.equal(style.disabled,true);
  const alignment=await page.evaluate(()=>{let e=id=>document.getElementById(id),r=id=>e(id).getBoundingClientRect(),label=id=>e(id).parentElement.querySelector("span").getBoundingClientRect();return {cert:r("ds47Certifier").top,project:r("ds50Project").top,button:r("cp040Certify").top,certLabel:label("ds47Certifier").top,projectLabel:label("ds50Project").top}});
  assert.ok(Math.abs(alignment.cert-alignment.project)<1);assert.ok(Math.abs(alignment.certLabel-alignment.projectLabel)<1);assert.ok(Math.abs(alignment.cert-alignment.button)<1);

  await page.locator("#cp040Purpose").focus();await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.id),"ds47Certifier");
  await page.keyboard.type("Researcher 001");assert.equal(await page.locator("#ds47Certifier").inputValue(),"Researcher 001");
  await page.setViewportSize({width:375,height:812});assert.equal(await page.locator("#ds47Certifier").isVisible(),true);
 }finally{await browser.close();}
});
test("desktop-first note follows the sovereign tagline in baby blue and leaves the More menu intact", async t=>{
 const {chromium}=require("playwright");
 const executablePath=process.env.DS_CHROMIUM||chromium.executablePath();
 if(!fs.existsSync(executablePath)){t.skip("Chromium executable not installed");return;}
 const nav=read("navigation-ui.js"),start=nav.indexOf("function ds64InstallMore(){"),end=nav.indexOf("if(typeof HTMLElement",start);
 assert(start>=0&&end>start);
 const browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
 try {
  const page=await browser.newPage({viewport:{width:1024,height:768}});
  await page.setContent('<style>:root{--purple:#c4a0ff;--text:#eee8f4;--panel:#141019;--raised:#1b1524;--line:#352942;--bg:#0b0910}body{background:var(--bg)}.brand{display:flex;gap:10px}.shell>header{display:flex;flex-wrap:wrap;justify-content:space-between}</style><main class="shell"><header><div class="brand"><div class="logo"></div><div><h1>Data Sculptor</h1></div></div><div class="actions"></div></header></main>');
  await page.addScriptTag({content:nav.slice(start,end)+"\nds64InstallMore();"});
  const result=await page.locator("#ds65-device-note").evaluate(el=>({text:el.textContent,color:getComputedStyle(el).color,size:parseFloat(getComputedStyle(el).fontSize),prev:el.previousElementSibling.id,taglineSize:parseFloat(getComputedStyle(el.previousElementSibling).fontSize),tagline:el.previousElementSibling.textContent}));
  assert.equal(result.text,"Designed for desktops and laptops. Developed by Tarjin Rahman & Spock (ChatGPT)");assert.equal(result.color,"rgb(167, 216, 245)");assert.equal(result.prev,"ds65-privacy-tagline");assert(result.size<result.taglineSize);
  assert.equal(result.tagline,"Sovereign by design. Your data. Your private Suitcases. Local processing, no cloud uploads.");
  assert.equal(await page.locator("#ds65-privacy-tagline a").count(),0);
  const canada=await page.locator("#ds65-canada-note").evaluate(el=>({text:el.textContent,color:getComputedStyle(el).color,size:getComputedStyle(el).fontSize,previousLine:el.parentElement.previousElementSibling.id,parent:el.parentElement.id}));
  assert.deepEqual(canada,{text:"Proudly developed in Canada.",color:"rgb(196, 160, 255)",size:"11px",previousLine:"ds65-device-note",parent:"ds65-identity-line"});
  const flag=await page.locator("#ds65-canada-note svg").evaluate(el=>({namespace:el.namespaceURI,hidden:el.getAttribute("aria-hidden"),focusable:el.getAttribute("focusable"),viewBox:el.getAttribute("viewBox"),paths:el.querySelectorAll("path").length,ratio:el.getBoundingClientRect().width/el.getBoundingClientRect().height}));
  assert.equal(flag.namespace,"http://www.w3.org/2000/svg");assert.equal(flag.hidden,"true");assert.equal(flag.focusable,"false");assert.equal(flag.viewBox,"0 0 9600 4800");assert.equal(flag.paths,2);assert.ok(Math.abs(flag.ratio-2)<.02);
  const credit=await page.locator("#ds65-attribution-note").evaluate(el=>({text:el.textContent,color:getComputedStyle(el).color,size:getComputedStyle(el).fontSize,display:getComputedStyle(el).display,parent:el.parentElement.id,prevLine:el.parentElement.previousElementSibling.id}));
  assert.deepEqual(credit,{text:"Developed by Tarjin Rahman & Spock (ChatGPT)",color:"rgb(196, 160, 255)",size:"11px",display:"inline",parent:"ds65-device-note",prevLine:"ds65-privacy-tagline"});
  const desktopLayout=await page.locator("#ds65-device-note").evaluate(el=>{const range=document.createRange();range.selectNode(el.firstChild);const guidance=range.getBoundingClientRect(),credit=el.querySelector("#ds65-attribution-note").getBoundingClientRect(),canada=document.getElementById("ds65-canada-note").getBoundingClientRect(),row=el.getBoundingClientRect();return {sameLine:Math.abs(guidance.top-credit.top)<1,creditAfter:credit.left>=guidance.right-.5,canadaBelow:canada.top>=row.bottom&&Math.abs(canada.left-row.left)<2};}); assert.deepEqual(desktopLayout,{sameLine:true,creditAfter:true,canadaBelow:true});
  assert.equal(await page.locator("#ds65-attribution-note").count(),1);
  assert.equal(await page.locator("#ds65-device-note").count(),1);assert(await page.locator("#ds64-more-summary").isVisible());
  await page.setViewportSize({width:375,height:812});assert(await page.locator("#ds65-device-note").isVisible());assert(await page.locator("#ds65-attribution-note").isVisible());
  const narrow=await page.locator("#ds65-device-note").evaluate(el=>{const r=el.getBoundingClientRect(),credit=el.querySelector("#ds65-attribution-note"),canada=document.getElementById("ds65-canada-note").getBoundingClientRect();return {wrap:[...credit.getClientRects()].length>1||credit.getBoundingClientRect().top>r.top,below:canada.top>=r.bottom,within:[...credit.getClientRects()].every(b=>b.left>=r.left-1&&b.right<=r.right+1)};});assert.deepEqual(narrow,{wrap:true,below:true,within:true});
 } finally {await browser.close();}
});
test("desktop-first header insertion preserves tagline, order and exact baby-blue styling",()=>{
 const nav=read("navigation-ui.js"),start=nav.indexOf("function ds64InstallMore(){"),stop=nav.indexOf("  document.head.append(style);",start);
 assert(start>=0&&stop>start);
 const children=[],styles=[],el=tag=>({tag,id:"",textContent:"",children:[],append(...newEls){this.children.push(...newEls);},after(newEl){children.splice(children.indexOf(this)+1,0,newEl);}});
 const title=el("h1");title.textContent="Data Sculptor";children.push(title);
 const header={querySelector:s=>s===".brand h1"?title:s===".actions"?{}:null};
 const document={querySelector:s=>s===".shell > header"?header:null,getElementById:id=>children.find(e=>e.id===id),createElement:el,head:{append:e=>styles.push(e)}};
 const install=vm.runInNewContext("("+nav.slice(start,stop)+"  document.head.append(style);\n})",{document});
 install();
 assert.equal(children.length,4);assert.equal(children[1].id,"ds65-privacy-tagline");assert.equal(children[1].textContent,"Sovereign by design. Your data. Your private Suitcases. Local processing, no cloud uploads.");
 assert.equal(children[2].id,"ds65-device-note");assert.equal(children[2].textContent,"Designed for desktops and laptops. ");
 assert.equal(children[3].id,"ds65-identity-line");assert.equal(children[3].children.length,1);
 const [credit]=children[2].children,[canada]=children[3].children;assert.equal(credit.id,"ds65-attribution-note");assert.equal(credit.textContent,"Developed by Tarjin Rahman & Spock (ChatGPT)");
 assert.equal(canada.id,"ds65-canada-note");assert.match(canada.innerHTML,/<svg class="ds65-canada-flag" aria-hidden="true"[\s\S]*<\/svg>Proudly developed in Canada\.$/);
 assert.match(styles[0].textContent,/#ds65-identity-line\{margin:3px 0 0;font-size:11px;/);
 assert.match(styles[0].textContent,/#ds65-attribution-note\{display:inline;color:var\(--purple\)\}/);
 assert.match(styles[0].textContent,/#ds65-canada-note\{display:block;max-width:100%;color:var\(--purple\)\}/);
 assert.match(styles[0].textContent,/#ds65-device-note\{margin:3px 0 0;color:#A7D8F5;font-size:11px;/);
 assert.throws(install,/privacy tagline anchor mismatch/);
});

test("Suitcase explanation is a standalone local page with an app return link",()=>{
 const html=read("how-it-works/index.html");
 assert.match(html,/<title>How Data Sculptor Works/);
 assert.match(html,/<h1>How Data Sculptor Works<\/h1>/);
 assert.match(html,/<h2[^>]*>What is a Suitcase\?<\/h2>/);
 assert.match(html,/href="\.\.\/"/);
 assert.doesNotMatch(html,/<script\b|<iframe\b|<(?:img|link)\b[^>]*(?:src|href)="https?:/i);
});

test("Suitcases workspace title links to help; Data Preparation replaces Glossary without cloning controls",()=>{
 const nav=read("navigation-ui.js"),start=nav.indexOf("function ds65LinkSuitcasesHeading"),end=nav.indexOf("function ds46Install",start);assert(start>=0&&end>start);
 function el(tag,text=""){return {tag,textContent:text,children:[],append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},querySelector(sel){return this.children.find(x=>x.id===sel.slice(1))||null},setAttribute(k,v){this[k]=v}}}
 const heading=el("h2","Suitcases"),other=el("h2","Getting Started"),glossary=el("button","Glossary"),getting=el("button","Getting Started"),docs=el("a","Documentation"),side=[getting,glossary,docs];
 glossary.replaceWith=x=>side.splice(side.indexOf(glossary),1,x);
 const sidebar={querySelector:s=>s==='[data-view="Glossary"]'?glossary:null,querySelectorAll:()=>side};
 const feature=el("button","Trim Whitespace"),catalogue=el("nav");catalogue.append(feature);
 const {ds65LinkSuitcasesHeading:link,ds65FeatureExplorer:explore}=vm.runInNewContext(nav.slice(start,end)+";({ds65LinkSuitcasesHeading,ds65FeatureExplorer})",{document:{createElement:el}});
 link(other,false);assert.equal(other.children.length,0);
 link(heading,true);const anchor=heading.children[0];assert.equal(anchor.tag,"a");assert.equal(anchor.textContent,"Suitcases");assert.equal(anchor.href,"./how-it-works/");assert.equal(anchor.target,"_blank");assert.equal(anchor.rel,"noopener noreferrer");
 link(heading,true);assert.equal(heading.children[0],anchor);assert.equal(heading.children.length,1);
 const details=explore(sidebar,catalogue);assert.deepEqual(side,[getting,details,docs]);assert.equal(details.tag,"details");assert.equal(details.children[0].id,"ds65-features-nav");assert.equal(details.children[0].children[1]," Data Preparation");assert.equal(details.children[1],catalogue);assert.equal(details.children[1].children[0],feature);
 assert.match(nav,/ds65LinkSuitcasesHeading\(\$\("heading"\),view==="Suitcases"\)/);
 assert.match(nav,/featureExplorer\.open=true;jumpTo\(\$\("ds65-features-nav"\)\)/);
});

test("Data Preparation disclosure uses the shared left chevron, without a second trailing indicator",()=>{
 const nav=read("navigation-ui.js");
 assert.doesNotMatch(nav,/#ds65-features-nav::after/);
 assert.match(nav,/summary\.className="nav";summary\.id="ds65-features-nav"/);
});

test("Data Preparation labels agree across workspace and shortcut",()=>{
 const nav=read("navigation-ui.js");
 assert.match(nav,/id="ds46-jump-features" type="button">Data Preparation<\/button>/);
 assert.match(nav,/summary.append\(icon," Data Preparation"\)/);
 assert.match(nav,/analysisIds.includes\(chosen\)\?"Profiles \/ ":"Data Preparation \/ "/);
});

test("Workspace reorganization moves real module controls, preserves all Work Orders and separates analytics",()=>{
 const nav=read("navigation-ui.js"),start=nav.indexOf("function ds65LinkSuitcasesHeading"),end=nav.indexOf("function ds46Install",start);
 class Element {
   constructor(tag,id=""){this.tag=tag;this.id=id;this.children=[];this.parent=null;this.textContent="";this.classes=new Set();this.classList={add:c=>this.classes.add(c)};}
   setAttribute(k,v){this[k]=v}
   detach(){if(this.parent){const a=this.parent.children;a.splice(a.indexOf(this),1);this.parent=null;}}
   insert(i,...nodes){for(const n of nodes){if(typeof n==="string"){this.children.splice(i++,0,n);continue;}if(n.parent===this&&this.children.indexOf(n)<i)i--;n.detach();this.children.splice(i++,0,n);n.parent=this;}}
   append(...nodes){this.insert(this.children.length,...nodes)}
   prepend(...nodes){this.insert(0,...nodes)}
   after(...nodes){this.parent.insert(this.parent.children.indexOf(this)+1,...nodes)}
   replaceWith(...nodes){const parent=this.parent,index=parent.children.indexOf(this);this.detach();parent.insert(index,...nodes)}
   querySelector(selector){for(const n of this.children){if(typeof n==="string")continue;if(n.selector===selector||"#"+n.id===selector||n.tag===selector)return n;const deep=n.querySelector(selector);if(deep)return deep;}return null}
 }
 const el=(tag,id,selector)=>{const n=new Element(tag,id);n.selector=selector;return n;};
 const root=el("div","ds46-nav-scroll"),heading=el("div","workspaces-title"),getting=el("button","getting",'[data-view="Getting Started"]'),personal=el("button","personal",'[data-view="Suitcases"]'),workflowNav=el("button","ds65-workflow-nav"),prep=el("details","ds65-feature-explorer"),prepNav=el("nav","ds46-catalogue"),management=el("details","ds65-management-group"),manageSummary=el("summary"),select=el("button","select"),preview=el("button","preview"),transform=el("details","transform"),filter=el("details","filter"),analysis=el("details","ds65-analysis-explorer"),analysisNav=el("nav","ds65-analysis-catalogue"),frequency=el("button","frequency"),describe=el("button","describe"),grouped=el("button","grouped"),resources=el("nav","ds56-resources"),convert=el("button","ds60-convert-nav"),formats=el("div","ds60-convert-formats"),tsv=el("button","tsv"),headers=el("button","headers",'[data-view="DS-HEADERS"]'),fingerprint=el("button","fingerprint",'[data-view="DS-FINGERPRINT"]'),csv=el("details","ds65-csv-nav"),split=el("button","split"),combine=el("button","combine"),workOrdersTitle=el("div","workorders-title"),tree=el("div","tree"),directory=el("button","directory",'[data-view="Directory"]'),story=el("button","story",'[data-view="DS-DATASTORY"]');
 prep.append(prepNav);management.append(manageSummary,select,preview);prepNav.append(management,transform,filter);analysis.append(analysisNav);analysisNav.append(frequency,describe,grouped);csv.append(split,combine);formats.append(tsv);
 root.append(heading,getting,prep,analysis,resources,personal,workflowNav,convert,formats,headers,fingerprint,story,csv,workOrdersTitle,tree,directory);
 const doc={createElement:tag=>el(tag),getElementById:id=>id===root.id?root:null};
 const finalize=vm.runInNewContext(nav.slice(start,end)+";ds65FinalizeNav",{document:doc});
 finalize();
 const stats=root.querySelector("#ds65-stats-nav"),geo=root.querySelector("#ds65-geo-nav");
 assert.deepEqual(root.children.filter(x=>x.className!=="ds65-nav-separator"),[heading,personal,workflowNav,prep,analysis,stats,geo,directory,story,resources,workOrdersTitle,tree]);
 for(const [button,label] of [[stats,"STATS"],[geo,"GEO"]]){assert.equal(button.tag,"button");assert.equal(button.disabled,true);assert.equal(button.type,"button");assert.equal(button.children[1]," "+label);assert.equal(button.onclick,undefined);assert.equal(button.href,undefined);assert.equal(button.children[0]["aria-hidden"],"true");}
 assert.match(nav,/summary.append\(icon," Profiles"\)/);
 assert.equal(root.children.filter(x=>x.className==="ds65-nav-separator").length,3);
 assert.equal(getting.parent,null);assert.equal(personal.parent,root);
 assert.equal(prepNav.children[0].id,"ds65-import-group");assert.deepEqual(prepNav.children[0].children,[convert,formats]);assert.equal(convert.textContent,"Import & Conversion");assert.equal(formats.children[0],tsv);
 assert.deepEqual(prepNav.children.slice(1),[csv,management,transform,filter]);assert.deepEqual(csv.children,[split,combine]);assert.deepEqual(management.children,[manageSummary,headers,fingerprint,select,preview]);assert.deepEqual(analysisNav.children,[frequency,describe,grouped]);assert.equal(tree.parent,root);
 assert.match(nav,/analysisIds=\["frequency","describe","@grouped"\]/);
 assert.match(read("index.html"),/ds65FinalizeNav\(\)/);
 assert.doesNotMatch(nav,/#ds65-csv-nav[^\n]*::after/);
});

test("Workflow panel is visible only in its dedicated workspace",()=>{
 const nav=read("navigation-ui.js");
 assert.doesNotMatch(nav,/sectionLink\("DS-WORKFLOW"/);
 assert.match(nav,/const workflow=\$\("ds30-workflow"\)/);
 assert.match(nav,/column.append\(workspace,workflow,split,combine\)/);
 assert.match(nav,/workflow.hidden=view!=="Workflow"/);
});

test("Directory and Data Story use plain user-facing labels while retaining native identifiers",()=>{
 const directory=read("directory-ui.js"),story=read("datastory-ui.js"),launch=read("index.html");
 assert.match(directory,/querySelector\('\[data-view="Directory"\]'\)/);
 assert.match(directory,/nav\.textContent="Directory"/);assert.match(directory,/\$\("heading"\)\.textContent="Directory"/);
 assert.match(story,/nav\.dataset\.view="DS-DATASTORY";nav\.textContent="Data Story"/);
 assert.match(story,/textContent="Personal Suitcase \/ Data Story";\$\("heading"\)\.textContent="Data Story"/);
 assert.match(story,/navigate\("DS-DATASTORY"\)/);assert.match(story,/\[DS-DATASTORY\]/);
 for(const n of ["directory-ui.js","datastory-ui.js"]){const hash=crypto.createHash("sha256").update(read(n)).digest("hex");assert.ok(launch.includes('["'+n+'","'+hash+'"]'))}
});

test("Main workflow panel uses the user-facing Workflow label and preserves the technical panel ID",()=>{
 const ui=read("workflow-ui.js"),launch=read("index.html");
 assert.match(ui,/panel.id = "ds30-workflow"/);assert.match(ui,/panel.setAttribute\("aria-label","Workflow"\)/);
 assert.match(ui,/<h2 style="margin:0;font-size:19px">Workflow<\/h2>/);
 assert.match(ui,/DS-WORKFLOW parser/);
 const hash=crypto.createHash("sha256").update(ui).digest("hex");assert.ok(launch.includes('["workflow-ui.js","'+hash+'"]'));
});

test("Certifier ID attention follows the unchanged native validation and Project ID remains neutral",()=>{
 const gov=read("governance-ui.js"),flow=read("workflow-ui.js"),D=require("./governance-core.js");
 const begin=gov.indexOf("const oldPaint=cp040Paint;"),end=gov.indexOf('if($("ds47Certifier"))',begin);
 assert(begin>=0&&end>begin);
 const valid=fn=>s=>{try{fn(s);return true}catch{return false}};
 const elem=()=>({value:"",disabled:false,attrs:{},setAttribute(k,v){this.attrs[k]=v},setCustomValidity(message){this.message=message}});
 const els=Object.fromEntries(["ds47Certifier","ds50Project","cp040Certify","ds47Current","ds50ProjectHelp"].map(k=>[k,elem()]));
 const ctx={ds47Certifier:"",ds50Project:""};
 const env={cp040Context:ctx,cp040Paint(){els.cp040Certify.disabled=false},$:id=>els[id],validId:valid(D.certifierId),validProject:valid(D.projectId),isBusy:()=>false,active:null,suitcase:null};
 vm.runInNewContext(gov.slice(begin,end),env);
 for(const [id,ok] of [["",false],["1234567",false],["12345678",true],["Researcher 001",true],["a".repeat(150),true],["a".repeat(151),false],["invalid\nID",false],["",false]]){
   ctx.ds47Certifier=id;env.cp040Paint();
   assert.equal(els.ds47Certifier.attrs["aria-required"],"true");assert.equal(els.ds47Certifier.attrs["aria-invalid"],String(!ok));
   assert.equal(!!els.ds47Certifier.message,!ok);assert.equal(els.cp040Certify.disabled,!ok);
   assert.deepEqual(els.ds50Project.attrs,{});assert.equal(els.ds50Project.message,"");
 }
 ctx.ds47Certifier="Researcher 001";ctx.ds50Project="invalid\nID";env.cp040Paint();
 assert.equal(els.ds47Certifier.attrs["aria-invalid"],"false");assert.equal(els.cp040Certify.disabled,true);assert.notEqual(els.ds50Project.message,"");
 const styles=flow.slice(flow.indexOf("purposeStyle.textContent="),flow.indexOf("panel.append(purposeStyle)"));
 for(const state of ["true","false"]){
   assert.ok(styles.includes(':is(#cp040Purpose,#ds47Certifier)[aria-invalid="'+state+'"]'));
   assert.ok(styles.includes('label.field:has(#ds47Certifier[aria-invalid="'+state+'"]) > #ds47Current'));
 }
 assert.doesNotMatch(styles,/#ds50Project/);
});

test("certification row uses equal label metrics, top alignment and a neutral optional field",()=>{
 const html=apply(fixture);
 assert.match(html,/\.actions:has\(>label\.field>#ds47Certifier\)\{align-items:flex-start;/);
 assert.match(html,/\{font-size:12px;line-height:var\(--ds65-id-label-height\);font-weight:600;margin:0 0 var\(--ds65-id-label-gap\)\}/);
 assert.match(html,/#cp040Context label\.field:has\(>#ds50Project\)>span:first-child\{color:var\(--text\)\}/);
 assert.match(html,/margin-top:calc\(var\(--ds65-id-label-height\) \+ var\(--ds65-id-label-gap\)\);min-height:var\(--ds65-id-control-height\)/);
 assert.match(html,/id="ds50Project" aria-describedby="ds50ProjectHelp" type="text"/);
 assert.doesNotMatch(html,/id="ds50Project"[^>]*\srequired[\s>]/);
});

test("certified Suitcases workspace replaces only the redundant badge; the shortcut delegates to the existing feature",()=>{
 const nav=read("navigation-ui.js"),start=nav.indexOf("function ds65PaintMaterializeShortcut"),end=nav.indexOf("// Reparent",start);
 assert(start>=0&&end>start);
 const nodes=[],status={textContent:"Ready to choose",before(b){nodes.push(b)}},feature={textContent:"Select Source and Materialize Columns",disabled:false};
 const document={getElementById:id=>nodes.find(b=>b.id===id),createElement:tag=>({tag})};
 const paint=vm.runInNewContext("("+nav.slice(start,end)+")",{document});
 let clicks=0;const choose=()=>clicks++;
 paint(status,true,false,false,feature,choose);
 const b=nodes[0];assert.equal(b.hidden,true);assert.equal(b.disabled,true);assert.equal(status.hidden,false);b.onclick();assert.equal(clicks,0);
 status.textContent="Certified · UTF-8 validation available";
 paint(status,true,true,false,feature,choose);
 assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.equal(status.hidden,true);assert.equal(b.className,"primary");assert.equal(b.textContent,feature.textContent);
 b.onclick();assert.equal(clicks,1);
 paint(status,true,true,true,feature,choose);assert.equal(b.disabled,true);b.onclick();assert.equal(clicks,1);
 feature.disabled=true;paint(status,true,true,false,feature,choose);assert.equal(b.disabled,true);b.onclick();assert.equal(clicks,1);
 feature.disabled=false;status.textContent="Directory scan failed";paint(status,true,true,false,feature,choose);assert.equal(status.hidden,false);
 status.textContent="Available";paint(status,false,true,false,feature,choose);assert.equal(b.hidden,true);assert.equal(status.hidden,false);b.onclick();assert.equal(clicks,1);
 status.textContent="Ready to choose";paint(status,true,false,false,feature,choose);assert.equal(b.hidden,true);assert.equal(status.hidden,false);assert.equal(nodes.length,1);
 assert.match(nav,/if\(lock\(\)\|\|!suitcase\|\|view!=="Suitcases"\)return;\s*featureExplorer\.open=true;\$\("ds65-management-group"\)\.open=true;\s*buttons\.get\("select"\)\.click\(\);/);
 assert.match(nav,/#ds65-materialize-shortcut\[hidden\],#viewstatus\[hidden\]\{display:none!important\}/);
});

test("creating a Master Work Order from source selection resumes setup only after successful native creation",()=>{
 const nav=read("navigation-ui.js"),start=nav.indexOf('  $("nameForm").addEventListener("submit",()=>{'),end=nav.indexOf("  const navObserver=",start);
 assert(start>=0&&end>start);
 const form={},dialog={},suitcase={},orders=[],buttons=new Map(),events=[];
 form.addEventListener=(name,fn)=>form[name]=fn;dialog.addEventListener=(name,fn)=>dialog[name]=fn;
 buttons.set("select",{click:()=>events.push("select")});
 const run=vm.runInNewContext("(function(){let pendingSelectMaster=null,targetOrder=null;"+nav.slice(start,end)+";return {start:()=>pendingSelectMaster={suitcase,ids:new Set(orders.map(o=>o.id))},target:()=>targetOrder};})()",{
   $:id=>id==="nameForm"?form:dialog,suitcase,orders,buttons,lock:()=>false,view:"Transformations",showWorkspace:()=>events.push("show")
 });
 run.start();form.submit();assert.deepEqual(events,["show"]);assert.equal(run.target(),null);
 orders.push({id:"m1"});form.submit();assert.deepEqual(events,["show","select"]);assert.equal(run.target(),"m1");
 run.start();dialog.close();orders.push({id:"m2"});form.submit();assert.deepEqual(events,["show","select","show"]);assert.equal(run.target(),"m1");
 assert.match(nav,/targetOrder=destination\.order\.id;view="Transformations";transformView="library";addProcedure\(f\.id\);showWorkspace\(\);/);
 assert.match(nav,/No source CSV files are currently available/);
});

test("materialize editor places live read-only DS-STEPS before the native execution row and refreshes the exact draft",()=>{
 const workflow=read("workflow-ui.js"),core=require("./workflow-core.js");
 const subStart=workflow.indexOf("  function subFrom("),subEnd=workflow.indexOf("  function exportWorkspace(",subStart);
 const bStart=workflow.indexOf("  bindSelect=function(r){",workflow.indexOf("// Per-transformation DS-STEPS")),bEnd=workflow.indexOf("  function paintPurposeRequirement",bStart);
 assert(subStart>=0&&subEnd>subStart&&bStart>=0&&bEnd>bStart);
 class HTMLElement{constructor(){this.listeners={};this.parentElement={};}closest(s){return s===".actions"?actions:steps;}contains(){return false;}before(n){this.beforeNode=n;}addEventListener(ev,fn){this.listeners[ev]=fn;}}
 const materialize=new HTMLElement(),out=new HTMLElement(),steps=new HTMLElement(),actions=new HTMLElement(),store=new HTMLElement(),alias=new HTMLElement();
 const state={items:[]},r={node:{name:"Materialize",fxId:"select",enabled:true,notes:""},order:{}};
 const p={name:"example.csv",ok:true,headers:["ID","Value"],chosen:[],alias:"Analysis",edits:{}};
 let rendered="",native=0,execution=0;materialize.onclick=()=>execution++;
 const initial=materialize.onclick;
 const context={HTMLElement,el:id=>({"cp042-materialize":materialize,"ds30-steps":out}[id]),bindOriginal:()=>native++,activeBinding:()=>null,ds30:core,state:()=>state,draftFor:()=>{},aliasDefault:(p,i)=>p.headers[i],ds30PaintPreview:(_,text)=>rendered=text,refreshCurrentPreview:()=>{},document:{querySelectorAll:()=>[store,alias]}};
 const bind=vm.runInNewContext("(function(){let bindSelect;"+workflow.slice(subStart,subEnd)+workflow.slice(bStart,bEnd)+";return bindSelect;})()",context);
 bind(r);assert.match(rendered,/DS-STEPS not ready: Choose one enabled source/);assert.equal(actions.beforeNode,steps);assert.equal(materialize.onclick,initial);assert.equal(execution,0);
 state.items=[p];bind(r);assert.match(rendered,/Inspect the source and select columns/);
 p.chosen=[1];bind(r);assert.match(rendered,/SOURCE 'example\.csv'/);assert.match(rendered,/COLUMN 1 AS 'ID'/);assert.match(rendered,/MATERIALIZE/);
 p.edits[0]="Identifier";alias.listeners.input();assert.match(rendered,/COLUMN 1 AS 'Identifier'/);
 p.alias="Updated";store.listeners.change();assert.match(rendered,/STORE AS 'Updated'/);
 p.chosen=[1,2];bind(r);assert.match(rendered,/COLUMN 2 AS 'Value'/);
 p.chosen=[];bind(r);assert.match(rendered,/DS-STEPS not ready/);assert.equal(execution,0);assert.equal(native,5);
});

test("Workflow panel visibility is exclusive to Workflow, without replacing controls",()=>{
 const nav=read("navigation-ui.js"),anchor='workspace.hidden=utilityActive||view==="Workflow";workflow.hidden=view!=="Workflow";';
 assert.ok(nav.includes(anchor));
 const paint=vm.runInNewContext("(function(view,utilityActive,workspace,workflow){"+anchor+"})");
 const workspace={},workflow={state:"retained workflow",controls:["open","view","export","run"]};
 for(const view of ["Suitcases","Workflow","DS46 Feature","Transformations","Preview Data","Directory","DS-DATASTORY","DS-HEADERS","DS65 CSV Utility","Help"]){
   const utility=view==="DS65 CSV Utility";paint(view,utility,workspace,workflow);
   assert.equal(workflow.hidden,view!=="Workflow",view);assert.equal(workspace.hidden,utility||view==="Workflow");
   assert.equal(workflow.state,"retained workflow");assert.equal(workflow.controls.length,4);
 }
 paint("Suitcases",false,workspace,workflow);assert.equal(workflow.hidden,true);assert.equal(workspace.hidden,false);paint("Workflow",false,workspace,workflow);assert.equal(workflow.hidden,false);assert.equal(workspace.hidden,true);
});
test("explicit workflow preview and imported run outcomes navigate to the dedicated Workflow workspace",()=>{
 const workflow=read("workflow-ui.js"),a=workflow.indexOf("  function focusWorkflowWorkspace("),b=workflow.indexOf("  // Called only",a);
 assert(a>=0&&b>a);
 const scrolls=[],renders=[];
 const ctx={view:"Transformations",selection:"work-order",render:()=>renders.push("render"),el:id=>({scrollIntoView:()=>scrolls.push(id)})};
 const focus=vm.runInNewContext("("+workflow.slice(a,b)+")",ctx);
 focus("ds30-manual-result");assert.equal(ctx.view,"Workflow");assert.equal(ctx.selection,null);assert.equal(renders.length,1);assert.deepEqual(scrolls,["ds30-manual-result"]);
 focus("ds30-result");assert.equal(renders.length,1);assert.deepEqual(scrolls,["ds30-manual-result","ds30-result"]);
 assert.match(workflow,/if\(viewButton\)viewButton.onclick=\(\)=>\{if\(!manualAvailable\(\)\|\|manualResult.node!==r.node\)return;[\s\S]*?focusWorkflowWorkspace\("ds30-manual-result"\)/);
 assert.match(workflow,/update\(\);focusWorkflowWorkspace\(executionResult\?"ds30-result":"ds30-status"\)/);
 assert.match(workflow,/if\(canExecute\(\)\)return run\(\)/);
 assert.match(workflow,/const refresh=\(\)=>\{const out=el\("ds30-steps"\)/);
});
test("shared executed-workflow viewer works from all native editor types, even if preview was open",()=>{
 const workflow=read("workflow-ui.js"),a=workflow.indexOf('  el("ds30-manual-view").onclick=()=>{'),b=workflow.indexOf('  el("ds30-manual-export").onclick=',a);
 assert(a>=0&&b>a);
 const events=[],button={},box={hidden:false,scrollIntoView:()=>events.push("local scroll")},preview={};
 const ctx={view:"Transformations",manualAvailable:()=>true,manualResult:{text:"executed snapshot"},el:id=>({"ds30-manual-view":button,"ds30-manual-preview-box":box,"ds30-manual-preview":preview}[id]),ds30PaintPreview:(_,txt)=>events.push(txt),focusWorkflowWorkspace:id=>{events.push(id);ctx.view="Workflow";}};
 vm.runInNewContext(workflow.slice(a,b),ctx);
 button.onclick();assert.equal(box.hidden,false);assert.deepEqual(events,["executed snapshot","ds30-manual-result"]);
 button.onclick();assert.equal(box.hidden,true);assert.equal(events.length,2);
 button.onclick();assert.equal(box.hidden,false);assert.deepEqual(events.slice(2),["executed snapshot","local scroll"]);
});
