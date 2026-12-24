"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm"),cp=require("node:child_process");
const baseline=process.env.DS_BUILD46_DIR||path.resolve(__dirname,"../cp042-build46-work-order-navigation");
const base=__dirname,docs=path.join(base,"docs"),read=n=>fs.readFileSync(path.join(docs,n),"utf8"),sha=p=>crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const parse=n=>{const [head,...rows]=read(n).trimEnd().split("\n"),keys=head.split("\t");return rows.map(line=>{const v=line.split("\t");return Object.fromEntries(keys.map((k,i)=>[k,v[i]||""]))})};
const features=parse("features.tsv"),tasks=parse("how-to.tsv"),html=read("index.html"),md=read("USER-DOCUMENTATION.md"),manifest=JSON.parse(read("manifest.json")),ids=new Set(features.map(x=>x.id));
test("user catalogue source, generated pages and manifest agree",()=>{
 assert.equal(features.length,manifest.feature_count);assert.equal(tasks.length,manifest.task_count);assert.equal(ids.size,features.length);
 assert.equal(new Set(tasks.map(x=>x.id)).size,tasks.length);
 for(const [file,hash] of Object.entries(manifest.sha256))assert.equal(sha(path.join(docs,file)),hash,file);
 assert.equal((md.split("## How-To Guide")[1].split("## Technical Reference")[0].match(/^#### /gm)||[]).length,features.length+tasks.length);
 assert.ok(manifest.sha256["USER-DOCUMENTATION.pdf"]);
 assert.equal(fs.readFileSync(path.join(docs,"USER-DOCUMENTATION.pdf")).subarray(0,5).toString(),"%PDF-");
 assert.match(html,/href="DATA-SCULPTOR-HANDBOOK\.pdf"/);
 assert.equal((html.match(/<article class="entry"/g)||[]).length,features.length+tasks.length);
 for(const f of features)assert.equal((html.match(new RegExp('id="feature-'+f.id+'"',"g"))||[]).length,1);
 for(const t of tasks){assert.equal((html.match(new RegExp('id="task-'+t.id+'"',"g"))||[]).length,1);for(const f of t.features.split(","))assert(ids.has(f));}
});
test("all unsupported or incomplete topics explicitly mark TBD; planned features have no executable example",()=>{
 for(const t of tasks.filter(t=>t.status!=="Supported"))assert.match(t.detail+recipes[t.id].note,/TBD/);
 for(const f of features.filter(f=>f.status==="Planned")){for(const k of ["inputs","procedure","output"])assert.equal(f[k],"TBD");assert.equal(f.example,"");assert.match(f.limits,/TBD/)}
 for(const f of features.filter(f=>f.example)){assert.equal(f.status,"Supported");assert(fs.existsSync(path.join(base,f.example)))}
 assert.match(html,/distinct from the production route/);assert.match(html,/Planned capabilities are proposed and unscheduled/);assert.match(html,/no runnable command in Build 64/);
});
test("all relative and internal help links resolve; human guide reachable from AI Assistance",()=>{
 const anchors=new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
 for(const [,href] of html.matchAll(/\shref="([^"]+)"/g)){if(href.startsWith("#"))assert(anchors.has(href.slice(1)),href);else if(href.startsWith("data:text/plain;charset=utf-8;base64,")){assert.doesNotThrow(()=>require("./workflow-core.js").parse(Buffer.from(href.split(",")[1],"base64").toString("utf8")))}else if(href==="https://red5sorcerydatasculptor.com/labs/"){assert.match(html,/href="https:\/\/red5sorcerydatasculptor\.com\/labs\/" target="_blank" rel="noopener noreferrer"/)}else{assert(!/^[a-z]+:/i.test(href),href);assert(fs.existsSync(path.resolve(docs,href)),href)}}
 assert.match(fs.readFileSync(path.join(base,"ai/index.html"),"utf8"),/href="\.\.\/docs\/"/);
 const ai=JSON.parse(fs.readFileSync(path.join(base,"ai/documentation-manifest.json"),"utf8"));
 assert.equal(ai.revision,"2026-12-24 h03-candidate");assert.equal(manifest.language_revision,ai.revision);
 for(const [name,key] of [["DS-WORKFLOW-LANGUAGE-REFERENCE.md","source_sha256"],["ai/index.html","page_sha256"],["ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf","pdf_sha256"]]){
  assert.equal(sha(path.join(base,name)),ai[key]);assert.equal(manifest.language_sha256[key],ai[key]);
 }
 assert.match(html,/Handbook revision: 2026-12-24 h03-candidate/);assert.match(md,/Handbook revision: 2026-12-24 h03-candidate/);
});
test("search and status filtering, reset, and cross-link navigation work together",()=>{
 const handlers={},els={};
 for(const id of ["q","status","clear","results","matches"])els[id]={value:"",textContent:"",addEventListener(e,fn){handlers[id+e]=fn},replaceChildren(){},appendChild(){}};
 const es=[...tasks,...features].map((x,i)=>({id:(i<tasks.length?"task-":"feature-")+x.id,dataset:{status:x.status},textContent:Object.values(x).join(" "),hidden:false,querySelector(){return this.detail},detail:{open:false},closest(){return this},scrollIntoView(){}}));
 const doc={querySelectorAll(sel){return sel==="article.entry"?es:[]},getElementById(id){return els[id]||es.find(x=>x.id===id)}};
 const location={hash:""};const window={addEventListener(e,fn){handlers[e]=fn}};
 const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInNewContext(code,{document:doc,location,window,requestAnimationFrame:f=>f(),decodeURIComponent});
 assert.match(els.results.textContent,/119 of 119/);
 els.q.value="duplicate rows";handlers.qinput();assert(es.some(e=>!e.hidden&&e.id==="task-duplicates-remove"));assert(es.find(e=>e.id==="task-inspect-rows").hidden);
 els.status.value="Supported";handlers.statuschange();assert(es.find(e=>e.id==="task-duplicates-remove").hidden);
 location.hash="#feature-dedup";handlers.hashchange();const target=es.find(e=>e.id==="feature-dedup");assert.equal(target.hidden,false);assert.equal(target.detail.open,true);assert.equal(els.q.value,"");assert.equal(els.status.value,"");
 handlers.clearclick();assert(es.every(e=>!e.hidden));
});

const recipes=JSON.parse(read("how-to-recipes.json")),wf=require("./workflow-core.js"),calc=require("./calc-core.js");
const htmlEscape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#x27;");
test("all 75 articles have ordered steps, actual matched runnable examples and explicit non-executable boundaries",()=>{
 assert.deepEqual(recipes,require("./generate-how-to-recipes.cjs"));
 assert.equal(Object.keys(recipes).length,tasks.length);let total=0;
 for(const t of tasks){
  const r=recipes[t.id];assert(r.steps.length>=2,t.id);assert(r.outcome,t.id);
  const article=html.split('id="task-'+t.id+'"')[1].split("</article>")[0];
  assert.match(article,/<ol class="procedure">/);
  assert.equal((article.match(/<li><p>/g)||[]).length,r.steps.length);
  assert.match(article,/Expected result/);
  const supported=["Supported","Partial"].includes(t.status);
  if(!supported||["inspect-rows","certify-personal","export-dictionary","import-dictionary","audit-receipt","fingerprint-files","generate-datastory","handover-personal-suitcase","review-regulated-evidence","reorient-project","annotate-directory","import-tsv","import-json","import-parquet","import-hierarchy"].includes(t.id)){assert.equal(r.steps.filter(s=>s.workflow).length,0,t.id);assert.match(r.note,/TBD|GUI-only/)}
  else assert(r.steps.some(s=>s.workflow),t.id);
  r.steps.forEach((s,i)=>{
   if(!s.workflow)return;
   total++;let prefix=t.id,n=i+1;
   if(r.sections){let offset=0;for(const section of r.sections){if(i<offset+section.count){prefix+="-"+section.id;n=i-offset+1;break}offset+=section.count}}
   assert.equal(s.filename,prefix+"-step-"+n+".dsworkflow");assert(article.includes("DS-STEPS for step "+n),t.id);
   assert(article.includes(htmlEscape(s.dssteps.trimEnd())),t.id);
   assert(md.includes(s.dssteps.trimEnd()),t.id);
   assert(article.includes(Buffer.from(s.workflow).toString("base64")),t.id);
   assert(s.workflow.endsWith(s.dssteps),t.id);
   const parsed=wf.parse(s.workflow);assert.equal(parsed.jobs.length,1,t.id);
   assert.deepEqual(wf.parse(wf.serialize(parsed)).jobs,parsed.jobs,t.id);
  });
 }
 assert.equal(total,63);assert.equal(manifest.workflow_examples,total);
 assert.match(html,/HOW-TO-EXAMPLES\.zip/);assert.equal(fs.readFileSync(path.join(docs,"HOW-TO-EXAMPLES.zip")).subarray(0,2).toString(),"PK");
});
const calcCases={
 "rename-column":{in:["001","","  NS  ","NA","a,\n\"b"],out:["001","","  NS  ","NA","a,\n\"b"],missing:0,errors:0},
 "extract":{in:["Halifax","","A","NB","🍁éZx","A,B"],out:["Hal","","A","NB","🍁éZ","A,B"],missing:1,errors:0},
 "interior-space":{in:["A   B","","   "," A B ","A\tB","🍁  é",Array(1000).fill("").join(" ")],out:["A B","","","A B","A\tB","🍁 é",""],missing:1,errors:0},
 "case":{in:["Halifax","","é","a\nb","NA"],out:["HALIFAX","","É","A\nB","NA"],missing:1,errors:0},
 "markers":{in:["NA","NS","","N/A","NULL","na"," NA "],out:["","NS","","","","na"," NA "],missing:4,errors:0},
 "default":{in:["","NA","NS","N/A","na"," NA "],out:["Unknown","Unknown","NS","Unknown","na"," NA "],missing:0,errors:0},
 "parse-number":{in:["1234","","oops","-2.5","0","1e999"," 42 ","   "],out:["1234","","","-2.5","0","","42",""],missing:2,errors:2},
 "conversion-errors":{in:["123","oops","","0","-2.5","Infinity"," 42","42 ","   "],out:["123","","","0","-2.5","","42","42",""],missing:2,errors:2},
 "convert":{in:["1","0","","TRUE","false","2","oops"," TrUe "," fAlSe","   "],out:["TRUE","FALSE","","TRUE","FALSE","","","TRUE","FALSE",""],missing:2,errors:2},
 "date-parts":{in:["2026.12.19.00.00.00.000","BLK","UNK","AMB","TXT","0001.01.01.00.00.00.000","2024.02.29.23.59.59.999"],out:["2026","","","","","1","2024"],date:true,missing:4,errors:0},
 "date-days":{in:["2026.12.19.00.00.00.000","BLK","UNK","AMB","TXT","2024.02.23.23.59.59.999","9999.12.24.00.00.00.000"],out:["2026.12.26.00.00.00.000","","","","","2024.03.01.23.59.59.999","9999.12.31.00.00.00.000"],date:true,missing:4,errors:0},
 "index":{in:["","x","oops"],out:["0","1","2"],missing:0,errors:0},
 "first-n":{in:Array(101).fill(""),out:Array.from({length:101},(_,i)=>String(i)),missing:0,errors:0},
 "calculate":{in:["3","","oops","-1.5","0","1e308"," 3 ","   "],out:["6","","","-3","0","","6",""],missing:2,errors:2},
 "conditional":{in:["60","59","","oops","60.01","59.99","0"," 60 ","   "],out:["Pass","Review","","","Pass","Review","Review","Pass",""],missing:2,errors:1},
 "bin":{in:["9","10","","oops","9.99","10.01","-1"," 10 ","   "],out:["Under 10","10 or more","","","Under 10","10 or more","Under 10","10 or more",""],missing:2,errors:1}
};
const csv=s=>!s||/[,"\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
async function runCalc(s,values,{date=false,override={},malformed=false,wrongHash=false}={}){
 const j=wf.parse(s.workflow).jobs[0],m=calc.model({columns:j.columns,outputs:j.outputs,settings:{...j.settings,...override}}),entries=[];
 assert.equal(j.settings.program,s.program);
 for(const alias of j.columns){
  const header=new TextEncoder().encode("\uFEFF"+csv(alias)+"\n"),file=new Blob([header,malformed?"a,b\n":values.map(v=>csv(v)+"\n").join("")]),e={alias,header,file};
  if(date)e.dateProof={policy:"DS-DATETIME-2-RUST-WASM-DOTTED",sha256:wrongHash?"0".repeat(64):crypto.createHash("sha256").update(Buffer.from(await file.arrayBuffer())).digest("hex")};
  entries.push(e);
 }
 const chunks=[],result=await calc.run(m,entries,{expected:values.length,write:async(i,b)=>chunks.push(Buffer.from(b))});
 return {...result,value:Buffer.concat(chunks).toString()};
}
const calcExamples=Object.fromEntries(Object.entries(recipes).flatMap(([id,r])=>r.steps.filter(s=>s.program).map(s=>[id,s])));
test("every advertised DS-CALC example has an independent safety fixture",()=>{
 assert.equal(Object.keys(calcExamples).length,16);
 assert.deepEqual(Object.keys(calcExamples).sort(),Object.keys(calcCases).sort());
});
for(const [id,t] of Object.entries(calcCases))test("documentation DS-CALC safety: "+id,async()=>{
 const s=calcExamples[id],r=await runCalc(s,t.in,{date:t.date});
 assert.equal(r.value,t.out.map(v=>csv(v)+"\n").join(""),id);
 assert.equal(r.rows,t.in.length);assert.equal(r.missing,t.missing,id);assert.equal(r.errors,t.errors,id);assert.equal(r.empty,t.out.filter(x=>x==="").length,id);
 const empty=await runCalc(s,[],{date:t.date});assert.equal(empty.rows,0);assert.equal(empty.value,"");
 const j=wf.parse(s.workflow).jobs[0];if(j.columns.length)await assert.rejects(()=>runCalc(s,[""],{date:t.date,malformed:true}),/canonical CSV|Corrupt normalized|Invalid CSV/i);
});
test("missing guards remain safe with the strict abort policy; malformed numeric values still refuse",async()=>{
 for(const id of ["conditional","bin","interior-space"]){
  const s=calcExamples[id];assert.match(s.program,/IS_MISSING/);
  const r=await runCalc(s,[""],{override:{errorPolicy:"abort"}});assert.equal(r.missing,1);assert.equal(r.errors,0);assert.equal(r.value,'""\n');
 }
 for(const id of ["conditional","bin","parse-number","calculate","convert"])await assert.rejects(()=>runCalc(calcExamples[id],["oops"],{override:{errorPolicy:"abort"}}),/Row 0:/);
});
test("documentation examples preserve hard resource limits and date provenance refusals",async()=>{
 await assert.rejects(()=>runCalc(calcExamples["interior-space"],[Array(1001).fill("").join(" ")],{override:{errorPolicy:"blank"}}),/Resource limit/);
 for(const id of ["date-parts","date-days"]){
  const s=calcExamples[id];await assert.rejects(()=>runCalc(s,["2023.02.29.00.00.00.000"],{date:true,override:{errorPolicy:"blank"}}),/Corrupt normalized DATETIME/);
  await assert.rejects(()=>runCalc(s,["2026.12.19.00.00.00.000"],{date:true,wrongHash:true}),/SHA-256 changed/);
  await assert.rejects(()=>runCalc(s,["2026.12.19.00.00.00.000"]),/DATETIME.*Normalize Date\/Time/);
 }
 await assert.rejects(()=>runCalc(calcExamples["date-days"],["9999.12.25.00.00.00.000"],{date:true}),/Row 0:/);
});
test("d40 usability contracts stay consistent across guide, workflow filenames, source and dictionary",()=>{
 assert.match(manifest.revision,/h03-candidate$/);
 assert.equal((md.match(/Before every governed task:/g)||[]).length,1);
 assert.equal((html.match(/Before every governed task:/g)||[]).length,1);
 assert(!md.includes("Choose and certify the Suitcase and select or create a Master Work Order"));
 assert.match(md,/\[space\]\[space\]NS\[space\]\[space\]\[space\] → NS/);
 assert.match(md,/A\[space\]\[space\]\[space\]B → A\[space\]B/);
 for(const f of features.filter(f=>f.status==="Planned"))assert.equal(f.build,"Proposed, unscheduled");
 assert(!/\d+ proposed/.test(md));assert(!/\d+ proposed/.test(html));
 const replace=features.find(f=>f.id==="replace-text");assert.match(replace.inputs,/Replacement may be empty/);assert(!replace.procedure.includes("whole-word"));assert.match(replace.limits,/no regex or whole-word option/);
 assert(!tasks.find(t=>t.id==="replace-substring").instructions.includes("whole-word"));
 for(const id of ["materialize","preview","trim","mask","combine-masks","build-csv","frequency","workflow"]){
  const a=html.split('id="feature-'+id+'"')[1].split("</article>")[0];assert.match(a,/Worked example:.*href="#task-/);assert(!a.includes("Detailed example: TBD"));
 }
 for(const [id,r] of Object.entries(recipes))for(const s of r.steps.filter(s=>s.workflow)){
  assert(md.includes("Example file: ["+s.filename+"]"),id);
  assert(html.includes("Download "+s.filename),id);
 }
 assert.equal((html.match(/<h4>Considerations<\/h4>/g)||[]).length,tasks.filter(t=>t.detail).length);
 assert(tasks.filter(t=>!t.detail).length>=20);
 const rename=wf.parse(calcExamples["rename-column"].workflow).jobs[0];
 assert.equal(rename.settings.blankIsMissing,false);assert.equal(rename.settings.whitespace,"preserve");assert.deepEqual(rename.settings.missingMarkers,[]);assert.deepEqual(rename.outputs,["New"]);
});
test("literal empty replacement in published tab-removal workflow is accepted and deletes only tabs",async()=>{
 const s=recipes.stray.steps.find(s=>s.workflow),j=wf.parse(s.workflow).jobs[0],core=require(path.join(baseline,"shape-core.js"));
 assert.equal(j.settings.find,"\t");assert.equal(j.settings.replacement,"");const header=new TextEncoder().encode("\uFEFF"+csv(j.columns[0])+"\n"),values=["A\tB","\t","","A B","A\t\tB"];const chunks=[];
 await core.run("text",core.model("text",{columns:j.columns,outputs:j.outputs,settings:j.settings}),[{header,alias:j.columns[0],file:new Blob([header,values.map(v=>csv(v)+"\n").join("")])}],{expected:values.length,write:async(i,b)=>chunks.push(Buffer.from(b))});
 assert.equal(Buffer.concat(chunks).toString(),["AB","","","A B","AB"].map(v=>csv(v)+"\n").join(""));
});
test("published ZIP contains the exact 63 runnable examples and PDF preserves filenames, code blocks and visible spaces",()=>{
 const expected=Object.values(recipes).flatMap(r=>r.steps.filter(s=>s.workflow));
 const python="import zipfile,json,sys\nr=json.load(open(sys.argv[1],encoding='utf8'))\nwith zipfile.ZipFile(sys.argv[2]) as z:\n e={s['filename']:s['workflow'].encode() for v in r.values() for s in v['steps'] if 'workflow' in s}; assert set(z.namelist())==set(e)|{'README.txt'}; assert z.testzip() is None; assert all(z.read(n)==b for n,b in e.items())";
 cp.execFileSync("python3",["-c",python,path.join(docs,"how-to-recipes.json"),path.join(docs,"HOW-TO-EXAMPLES.zip")]);
 const pages=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"}).split("\f");
 const text=pages.join("\n");assert.match(text,/Before every governed task:/);assert.match(text,/2026-12-24 h03-candidate/);
 for(const marker of ["[space][space]NS[space][space][space]","A[space][space][space]B","IF IS_MISSING(v)","IF IS_MISSING(name)","RETURN COL(\"Old\");","Proposed, unscheduled","Replacement may be empty"])assert(text.includes(marker),marker);
 for(const r of Object.values(recipes))r.steps.forEach((s,i)=>{if(s.workflow){const hits=pages.filter(p=>p.includes(s.filename));assert.equal(hits.length,1,s.filename);assert(hits[0].includes("DS-STEPS for step "+Number(s.filename.match(/-step-(\d+)\.dsworkflow$/)[1]))&&hits[0].includes("BEGIN")&&hits[0].includes("END;"),s.filename)}});
 assert.equal(expected.length,63);
});
test("d40 tutorial revisions: explicit trimmed conversion, visible short input, precise date, common prerequisite and separate rename procedures",()=>{
 for(const id of ["parse-number","conversion-errors","convert","calculate","conditional","bin"]){
  const job=wf.parse(calcExamples[id].workflow).jobs[0];
  assert.equal(job.settings.whitespace,"both",id);assert.equal(job.settings.errorPolicy,"blank",id);
  assert.match(recipes[id].steps.map(s=>s.text).join(" "),/whitespace Both/i);
  assert.match(recipes[id].outcome,/\[space\]/);
 }
 assert.match(recipes.extract.outcome,/NB → NB/);
 assert.match(recipes["date-days"].outcome,/2026\.12\.26\.00\.00\.00\.000/);
 assert(!md.includes("Complete the common setup (Getting started)"));
 assert.match(md,/Complete “Before every governed task”/);
 const r=recipes["rename-column"],a=html.split('id="task-rename-column"')[1].split("</article>")[0];
 assert.deepEqual(r.sections.map(s=>[s.id,s.count]),[["copy",4],["materialize",4]]);
 assert.equal((a.match(/<ol class="procedure">/g)||[]).length,2);
 assert.deepEqual(r.steps.filter(s=>s.workflow).map(s=>s.filename),["rename-column-copy-step-3.dsworkflow","rename-column-materialize-step-3.dsworkflow"]);
 assert.match(a,/Choose one procedure; they are independent alternatives/);
 assert.match(a,/Procedure A: Existing Store/);assert.match(a,/Procedure B: New Store/);
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 for(const x of ["Procedure A: Existing Store","Procedure B: New Store","NB → NB","2026.12.26.00.00.00.000","Before every governed task","2026-12-24 h03-candidate"])assert(pdf.includes(x),x);
});

test("three knowledge retention walkthroughs are searchable GUI-only guidance in all human guides",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 const cases={
  "handover-personal-suitcase":["Institutional knowledge transfer","historical archive","without running DS","recorded facts","gaps and uncertainties","proposed next steps","own approved self-declared ID"],
  "review-regulated-evidence":["Regulated evidence review","organizational procedures","does not recalculate or verify historical fingerprints","not regulatory compliance certification","tamper-proof archive"],
  "reorient-project":["Personal knowledge retention","a year later","dictionary versions","version compatibility","identical filename","new Certificate","even if you were the original analyst"]
 };
 for(const [id,phrases] of Object.entries(cases)){
  const article=html.split('id="task-'+id+'"')[1].split("</article>")[0];
  const r=recipes[id];assert(r.steps.length>=5);assert(r.steps.every(s=>!s.workflow&&!s.dssteps));assert.match(r.note,/GUI-only/);
  const title=tasks.find(t=>t.id===id).task; const humanArticle=title+md.split("#### "+title)[1].split("\n#### ")[0];
  for(const phrase of phrases)for(const contents of [article,humanArticle,pdf])assert(contents.toLowerCase().includes(phrase.toLowerCase()),id+": "+phrase);
 }
 assert.equal(manifest.feature_count,44);assert.equal(manifest.task_count,75);assert.equal(manifest.workflow_examples,63);
});

test("institutional archive discovery rationale is in searchable human guides without a new executable command",()=>{
 const id="handover-personal-suitcase",r=recipes[id],title=tasks.find(t=>t.id===id).task;
 assert(r.steps.every(s=>!s.workflow&&!s.dssteps));
 const article=html.split('id="task-'+id+'"')[1].split("</article>")[0],humanArticle=title+md.split("#### "+title)[1].split("\n#### ")[0],pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 for(const phrase of ["Institutional Suitcase archives and searchable catalogues","one entry per Certificate","Build 64 filters within one Suitcase","Cross-Suitcase search is a prospective use case","No source data needs to be shared with AI"])for(const contents of [article,humanArticle,pdf])assert(contents.toLowerCase().includes(phrase.toLowerCase()),phrase);
});

test("human evidence review distinguishes reproducibility from methodological correctness",()=>{
 const id="review-regulated-evidence",r=recipes[id],title=tasks.find(t=>t.id===id).task;
 assert(r.steps.every(s=>!s.workflow&&!s.dssteps));
 const article=html.split('id="task-'+id+'"')[1].split("</article>")[0],humanArticle=title+md.split("#### "+title)[1].split("\n#### ")[0],pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 for(const phrase of ["Independent analytical review","Reproducibility alone is not proof of methodological correctness","potential methodological concerns","The responsible human reviewer makes the final judgment"])for(const contents of [article,humanArticle,pdf])assert(contents.toLowerCase().includes(phrase.toLowerCase()),phrase);
});

test("human guide explains the complementary purpose and scope of all three languages",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 for(const phrase of ["DS-CALC preserves analytical reasoning","DS-WORKFLOW preserves analytical methodology","DS-STEPS makes each analytical operation reviewable","A proposed program is not execution evidence","Build 64 runs one executable Work Order at a time","AI should explain the purpose, assumptions and checks before generating code"])for(const raw of [html,md,pdf])assert(raw.toLowerCase().includes(phrase.toLowerCase()),phrase);
 assert.equal(manifest.feature_count,44);assert.equal(manifest.task_count,75);assert.equal(manifest.workflow_examples,63);
});

test("user guide, task catalog and PDF contain only maintained use cases",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [html,md,pdf,read("features.tsv"),read("how-to.tsv"),read("how-to-recipes.json")])assert.doesNotMatch(raw,/manuscript|prepare-manuscript|share the research story, not the source data/i);
 assert.equal(manifest.feature_count,44);assert.equal(manifest.task_count,75);assert.equal(manifest.workflow_examples,63);
});
test("d40 Data Story guided directory history and current annotation scope included in all human guides",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [html,md,pdf]){
  const normalized=raw.replace(/\s+/g," ").toLowerCase();
  for(const phrase of ["Directory History","make the evolution of a Suitcase reviewable","Description 1","Description 2","Highlight Colour","Text Colour","Tags","explicitly referenced filename","metadata","No fixed SDIR-count limit","GUI-only"])assert(normalized.includes(phrase.toLowerCase()),phrase);
 }
});

test("d40 SDIR local file navigation is explained in each human guide without an executable command",()=>{
 const id="annotate-directory",r=recipes[id],pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 assert(r.steps.every(s=>!s.workflow&&!s.dssteps));
 for(const raw of [html,md,pdf]){
  const t=raw.replace(/\s+/g," ").toLowerCase();
  for(const phrase of ["Double-click a linked filename","Open file","relative filename","when the entire folder moves","preview or download","Open only trusted files","without copying filenames or running Data Sculptor"])assert(t.includes(phrase.toLowerCase()),phrase);
 }
});

test("d40 human guides explain the SDIR and Data Story operation limits separately from Suitcase capacity",()=>{
 const id="annotate-directory",r=recipes[id],pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 assert(r.steps.every(s=>!s.workflow&&!s.dssteps));
 for(const raw of [html,md,pdf]){
  const t=raw.replace(/\s+/g," ").toLowerCase();
  for(const phrase of ["SDIR snapshot limits are not Suitcase capacity","30,000 observed root files","64 MiB of serialized HTML","not limits on the Suitcase itself or source data sizes","own independent 30,000-file inventory limit","filtered view does not bypass the bounds","Do not promise unlimited inventory or storage"])assert(t.includes(phrase.toLowerCase()),phrase);
 }
});

test("d40 human guides express the same maintained-performance priority",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 for(const raw of [html,md,pdf]){assert(raw.includes("Performance is no longer the primary development priority."));assert(raw.includes("Performance remains a guardrail against material regressions"));}
});


test("d40 human guides preserve benchmark scope and seconds-scale tradeoff",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [html,md,pdf]){
  const t=raw.replace(/\s+/g," ");
  for(const phrase of ["performance tradeoff is measured in seconds","92.296 s","90.167 s","2.129 s slower","96.234 s","3.938 s faster","tens of seconds","not isolated governance overhead"])assert(t.includes(phrase),phrase);
 }
});


test("Build 64 user documentation provides the public, optional R&D navigation",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [html.replaceAll("&amp;","&"),md,pdf]){
  const t=raw.replace(/\s+/g," ");
  for(const phrase of ["R&D & Benchmarks","workspace left navigation","provisional standings","connectivity for LABS","not an executable command or analytical operation"])assert(t.includes(phrase),phrase);
 }
 assert.match(html,/href="#research"/);
 assert.match(md,/https:\/\/red5sorcerydatasculptor\.com\/labs\//);
});
test("Build 64 clean start is explained in all human guide formats",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [html,md,pdf]){
  const t=raw.replace(/\s+/g," ");
  for(const phrase of ["Clear All Annotations","both descriptions","Publish SDIR snapshot","not redaction"])assert(t.toLowerCase().includes(phrase.toLowerCase()),phrase);
 }
});

test("Build 64 optional support and LinkedIn inquiry are described in all user guides",()=>{
 const pdfText=cp.execFileSync("pdftotext",[path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 for(const raw of [md,html,pdfText])for(const phrase of ["Donate via PayPal","DS-Portable — Coming Soon","voluntary and separate","DS-Portable is not yet available","Contact Tarjin Rahman","personal LinkedIn profile","no message is sent by Data Sculptor","C$100 CAD per installation","honour system","Each separately deployed installation requires one licence","replacement computer","original installation is retired","not licence compliance","Vendor independence and institutional continuity","integrity manifest","even if the public website becomes unavailable or Red5Sorcery ceases operations","compatible local environment","Institutional self-hosting is a separate future deployment option","internal hosting and distribution rights remain to be defined","does not guarantee future operating-system or browser compatibility","free updates for life","including major upgrades","latest qualified full-featured edition","free for everyone, including commercial users","installation UUID","app_loaded","suitcase_validated","No licence check","retrospective reporting","Personal technical support"])assert(raw.includes(phrase),phrase);
});


test("governance by design is consistent across every human guide",()=>{
 const pdf=cp.execFileSync("pdftotext",["-layout",path.join(docs,"USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [md,html,pdf]){const t=raw.replace(/\s+/g," ");for(const phrase of ["Governance by design: the path of least resistance","natural by-product of governed analytical work","optional Project ID","Certificate ID is generated","Certificate-linked Receipts","Preserve deliberate friction","Do not invent identifiers","independent-review accuracy","not measured usability or universal superiority claims"])assert(t.includes(phrase),phrase);}
});

 test("direct customer relationship and data sovereignty are documented without new capability or entitlement claims",()=>{
 const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
 const normalize=s=>s.replace(/&#39;|&#x27;|&apos;/g,"'").replace(/\s+/g," ");
 const contents=[fs.readFileSync(path.join(__dirname,"docs/USER-DOCUMENTATION.md"),"utf8"),fs.readFileSync(path.join(__dirname,"docs/index.html"),"utf8"),cp.execFileSync("pdftotext",[path.join(__dirname,"docs/USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"})].map(normalize);
 for(const phrase of ["Direct customer relationship and data sovereignty", "Data is intellectual capital", "Contact Tarjin Rahman link", "voluntary, founder-led channel for licence inquiries", "not a checkout or automated message", "does not guarantee cybersecurity", "No new analytics, account gate"])for(const text of contents)assert(text.includes(phrase),phrase);
 });

test("Cloak Files is external, GUI-only and outside DS logging",()=>{
  for (const doc of [md,html]) {
    assert.match(doc,/Cloak Files is a GUI-only action/);
    assert.match(doc,/concealment, not encryption/);
    assert.match(doc,/no DS-STEPS or DS-WORKFLOW syntax/);
    assert.match(doc,/Do not record the dialog opening, link click or cloaking outcome in DS/);
    assert.match(doc,/statistical disclosure controls remain governed and auditable/);
  }
});

test("Canadian project identity and accountable AI collaboration",()=>{
 for(const doc of [md,html]){assert.match(doc,/Canadian identity and human-led AI collaboration/);assert.match(doc,/AI systems do not have citizenship or nationality/);assert.match(doc,/Human judgment and accountability remain central/);}
});

test("DS-DASH snapshots are planned, privacy-aware and non-executable",()=>{
 for(const raw of [md,html,cp.execFileSync("pdftotext",[path.join(__dirname,"docs/USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"})]){const doc=raw.replace(/\s+/g," ");for(const phrase of ["planned standalone HTML snapshots with full provenance","disclosure-approved provenance panel","No executable DS-WORKFLOW or DS-STEPS syntax","not implemented in Build 65"])assert(doc.includes(phrase),phrase);}
 const f=features.find(x=>x.id==="dashboard");assert.equal(f.status,"Planned");assert.equal(f.example,"");
});

test("DS-DASH grid, KPI and narrative layout remains planned",()=>{
 for(const raw of [md,html,cp.execFileSync("pdftotext",[path.join(__dirname,"docs/USER-DOCUMENTATION.pdf"),"-"],{encoding:"utf8"})]){const doc=raw.replace(/\s+/g," ");for(const phrase of ["planned layout, headline KPIs and footnotes","2 × 2, 2 × 3 or 3 × 3","headline KPI row immediately beneath the title","chart legend placement","Footnotes record methodology","no new analytics engine"])assert(doc.includes(phrase),phrase);}
 assert.match(features.find(x=>x.id==="dashboard").limits,/configurable grids, headline KPIs, titles, legends, narrative and footnotes/);
});

test("development credit explicitly recognizes principal AI engineering contribution",()=>{
 for(const raw of [md,html]){const text=raw.replace(/&amp;/g,"&").replace(/\s+/g," ");for(const phrase of ["Tarjin Rahman & Spock (ChatGPT)","I am Spock","I have served as the principal AI engineering collaborator and builder","substantial working source code","roughly 99% of the hands-on implementation work","not an independently measured allocation","Human judgment and accountability remain central"])assert(text.includes(phrase),phrase);}
});

test("Build 65 navigation map and actual GUI paths agree across human and AI formats",()=>{
 const fs=require("node:fs"),path=require("node:path");
 const values=["docs/USER-DOCUMENTATION.md","docs/index.html","DS-WORKFLOW-LANGUAGE-REFERENCE.md","docs/DATA-SCULPTOR-HANDBOOK.md"].map(p=>fs.readFileSync(path.join(__dirname,p),"utf8"));
 for(const value of values){
   for(const phrase of ["workspace navigation and visual identity","Personal Suitcases; Workflow; Data Preparation; Profiles; STATS; GEO; Directory; Data Story","visible but disabled","no duplicate CSV Utilities group","dedicated workspace immediately below Personal Suitcases","Tarjin Rahman","Proudly developed in Canada","Import & Conversion","Data Preparation"]) assert.ok(value.replaceAll("&amp;","&").replaceAll("\\u0026","&").includes(phrase),phrase);
   for(const phrase of ["DS-WORKFLOW in the left navigation","DS-WORKFLOW in the left pane","Features button","Open Convert to CSV in the left workspace"])assert.ok(!value.includes(phrase),phrase);
 }
});

test("Certification feedback and horizontal alignment agree in both guides",()=>{
  const paths=["docs/USER-DOCUMENTATION.md","docs/index.html","DS-WORKFLOW-LANGUAGE-REFERENCE.md","docs/DATA-SCULPTOR-HANDBOOK.md"];
  for(const p of paths){const content=fs.readFileSync(path.join(__dirname,p),"utf8").replace(/\s+/g," ");for(const phrase of ["required-field feedback and alignment","amber incomplete/invalid feedback","mint green","Project ID (optional, up to 150 characters)","align horizontally at desktop widths","self-declared, not an authenticated identity","no validation rules, certificate schema"])assert.ok(content.includes(phrase),p+": "+phrase);}
});
