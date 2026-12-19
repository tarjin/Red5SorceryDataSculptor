"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm"),cp=require("node:child_process");
const base=__dirname,docs=path.join(base,"docs"),read=n=>fs.readFileSync(path.join(docs,n),"utf8"),sha=p=>crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const parse=n=>{const [head,...rows]=read(n).trimEnd().split("\n"),keys=head.split("\t");return rows.map(line=>{const v=line.split("\t");return Object.fromEntries(keys.map((k,i)=>[k,v[i]||""]))})};
const features=parse("features.tsv"),tasks=parse("how-to.tsv"),html=read("index.html"),md=read("USER-DOCUMENTATION.md"),manifest=JSON.parse(read("manifest.json")),ids=new Set(features.map(x=>x.id));
test("user catalogue source, generated pages and manifest agree",()=>{
 assert.equal(features.length,manifest.feature_count);assert.equal(tasks.length,manifest.task_count);assert.equal(ids.size,features.length);
 assert.equal(new Set(tasks.map(x=>x.id)).size,tasks.length);
 for(const [file,hash] of Object.entries(manifest.sha256))assert.equal(sha(path.join(docs,file)),hash,file);
 assert.equal((md.match(/^#### /gm)||[]).length,features.length+tasks.length);
 assert.ok(manifest.sha256["USER-DOCUMENTATION.pdf"]);
 assert.equal(fs.readFileSync(path.join(docs,"USER-DOCUMENTATION.pdf")).subarray(0,5).toString(),"%PDF-");
 assert.match(html,/href="USER-DOCUMENTATION\.pdf"/);
 assert.equal((html.match(/<article class="entry"/g)||[]).length,features.length+tasks.length);
 for(const f of features)assert.equal((html.match(new RegExp('id="feature-'+f.id+'"',"g"))||[]).length,1);
 for(const t of tasks){assert.equal((html.match(new RegExp('id="task-'+t.id+'"',"g"))||[]).length,1);for(const f of t.features.split(","))assert(ids.has(f));}
});
test("all unsupported or incomplete topics explicitly mark TBD; planned features have no executable example",()=>{
 for(const t of tasks.filter(t=>t.status!=="Supported"))assert.match(t.detail,/TBD/);
 for(const f of features.filter(f=>f.status==="Planned")){for(const k of ["inputs","procedure","output"])assert.equal(f[k],"TBD");assert.equal(f.example,"");assert.match(f.limits,/TBD/)}
 for(const f of features.filter(f=>f.example)){assert.equal(f.status,"Supported");assert(fs.existsSync(path.join(base,f.example)))}
 assert.match(html,/not production Build 28/);assert.match(html,/Proposed build numbers are provisional/);assert.match(html,/no runnable command in Build 46/);
});
test("all relative and internal help links resolve; human guide reachable from AI Assistance",()=>{
 const anchors=new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
 for(const [,href] of html.matchAll(/\shref="([^"]+)"/g)){if(href.startsWith("#"))assert(anchors.has(href.slice(1)),href);else if(href.startsWith("data:text/plain;charset=utf-8;base64,")){assert.doesNotThrow(()=>require("./workflow-core").parse(Buffer.from(href.split(",")[1],"base64").toString("utf8")))}else{assert(!/^[a-z]+:/i.test(href),href);assert(fs.existsSync(path.resolve(docs,href)),href)}}
 assert.match(fs.readFileSync(path.join(base,"ai/index.html"),"utf8"),/href="\.\.\/docs\/"/);
 assert.equal(sha(path.join(base,"DS-WORKFLOW-LANGUAGE-REFERENCE.md")),"bb0fc588cf741282e7cd223577d8453d50216646c33a03ec794efa4a8a102513");
 assert.equal(sha(path.join(base,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf")),"4779febc4ab36fb03dd7195bdcc68eedd6238268a7319de1729dad833f39d986");
});
test("search and status filtering, reset, and cross-link navigation work together",()=>{
 const handlers={},els={};
 for(const id of ["q","status","clear","results"])els[id]={value:"",textContent:"",addEventListener(e,fn){handlers[id+e]=fn},focus(){}};
 const es=[...tasks,...features].map((x,i)=>({id:(i<tasks.length?"task-":"feature-")+x.id,dataset:{status:x.status},textContent:Object.values(x).join(" "),hidden:false,classList:{contains:()=>true},querySelector(){return this.detail},detail:{open:false},scrollIntoView(){}}));
 const groups=[{hidden:false,querySelectorAll(){return es}}];
 const doc={querySelector(sel){return els[sel.slice(1)]},querySelectorAll(sel){return sel===".entry"?es:sel===".topic-group"?groups:[]},getElementById(id){return es.find(x=>x.id===id)}};
 const location={hash:""};
 const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInNewContext(code,{document:doc,location,addEventListener:(e,fn)=>handlers[e]=fn,decodeURIComponent});
 assert.match(els.results.textContent,/88 entries/);
 els.q.value="duplicate rows";handlers.qinput();assert(es.some(e=>!e.hidden&&e.id==="task-duplicates-remove"));assert(es.find(e=>e.id==="task-inspect-rows").hidden);
 els.status.value="Supported";handlers.statuschange();assert(es.find(e=>e.id==="task-duplicates-remove").hidden);
 location.hash="#feature-dedup";handlers.hashchange();const target=es.find(e=>e.id==="feature-dedup");assert.equal(target.hidden,false);assert.equal(target.detail.open,true);assert.equal(els.q.value,"");assert.equal(els.status.value,"");
 handlers.clearclick();assert(es.every(e=>!e.hidden));
});

const recipes=JSON.parse(read("how-to-recipes.json")),wf=require("./workflow-core"),calc=require("./calc-core");
const htmlEscape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#x27;");
test("all 59 articles have ordered steps, actual matched runnable examples and explicit non-executable boundaries",()=>{
 assert.deepEqual(recipes,require("./generate-how-to-recipes.cjs"));
 assert.equal(Object.keys(recipes).length,tasks.length);let total=0;
 for(const t of tasks){
  const r=recipes[t.id];assert(r.steps.length>=2,t.id);assert(r.outcome,t.id);
  const article=html.split('id="task-'+t.id+'"')[1].split("</article>")[0];
  assert.match(article,/<ol class="procedure">/);
  assert.equal((article.match(/<li><p>/g)||[]).length,r.steps.length);
  assert.match(article,/Expected result/);
  const supported=["Supported","Partial"].includes(t.status);
  if(!supported||t.id==="inspect-rows"){assert.equal(r.steps.filter(s=>s.workflow).length,0,t.id);assert.match(r.note,/TBD|GUI-only/)}
  else assert(r.steps.some(s=>s.workflow),t.id);
  r.steps.forEach((s,i)=>{
   if(!s.workflow)return;
   total++;assert.equal(s.filename,t.id+"-step-"+(i+1)+".dsworkflow");assert(article.includes("DS-STEPS for step "+(i+1)),t.id);
   assert(article.includes(htmlEscape(s.dssteps.trimEnd())),t.id);
   assert(md.includes(s.dssteps.trimEnd()),t.id);
   assert(article.includes(Buffer.from(s.workflow).toString("base64")),t.id);
   assert(s.workflow.endsWith(s.dssteps),t.id);
   const parsed=wf.parse(s.workflow);assert.equal(parsed.jobs.length,1,t.id);
   assert.deepEqual(wf.parse(wf.serialize(parsed)).jobs,parsed.jobs,t.id);
  });
 }
 assert.equal(total,60);assert.equal(manifest.workflow_examples,total);
 assert.match(html,/HOW-TO-EXAMPLES\.zip/);assert.equal(fs.readFileSync(path.join(docs,"HOW-TO-EXAMPLES.zip")).subarray(0,2).toString(),"PK");
});
const calcCases={
 "extract":{in:["Halifax"],out:"Hal"},
 "interior-space":{in:["A   B"],out:"A B"},
 "case":{in:["Halifax"],out:"HALIFAX"},
 "markers":{in:["NA","NS"],out:['','NS']},
 "default":{in:["","NA","NS"],out:["Unknown","Unknown","NS"]},
 "parse-number":{in:["1234"],out:"1234"},
 "conversion-errors":{in:["123","oops"],out:["123",""]},
 "convert":{in:["1","0"],out:["TRUE","FALSE"]},
 "date-parts":{in:["2026.12.19.00.00.00.000"],out:"2026",date:true},
 "date-days":{in:["2026.12.19.00.00.00.000"],out:"2026.12.26.00.00.00.000",date:true},
 "index":{in:["","",""],out:["0","1","2"]},
 "first-n":{in:["",""],out:["0","1"]},
 "calculate":{in:["3"],out:"6"},
 "conditional":{in:["60","59"],out:["Pass","Review"]},
 "bin":{in:["9","10"],out:["Under 10","10 or more"]}
};
const csv=s=>!s||/[,"\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
test("all 15 doc DS-CALC examples execute with synthetic inputs and expected outputs",async()=>{
 let completed=0;
 for(const [id,r] of Object.entries(recipes))for(const s of r.steps.filter(s=>s.program)){
  const j=wf.parse(s.workflow).jobs[0],t=calcCases[id];assert(t,id);
  const m=calc.model({columns:j.columns,outputs:j.outputs,settings:j.settings}),entries=[];
  assert.equal(j.settings.program,s.program);
  for(const alias of j.columns){
   const header=new TextEncoder().encode("\uFEFF"+csv(alias)+"\n"),file=new Blob([header,t.in.map(v=>csv(v)+"\n").join("")]),e={alias,header,file};
   if(t.date)e.dateProof={policy:"DS-DATETIME-2-RUST-WASM-DOTTED",sha256:crypto.createHash("sha256").update(Buffer.from(await file.arrayBuffer())).digest("hex")};
   entries.push(e);
  }
  const chunks=[];await calc.run(m,entries,{expected:t.in.length,write:async(i,b)=>chunks.push(Buffer.from(b))});
  const expected=(Array.isArray(t.out)?t.out:[t.out]).map(v=>csv(v)+"\n").join("");
  assert.equal(Buffer.concat(chunks).toString(),expected,id);completed++;
 }
 assert.equal(completed,15);
});
