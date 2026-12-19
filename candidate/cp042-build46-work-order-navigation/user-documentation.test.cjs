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
 for(const [,href] of html.matchAll(/\shref="([^"]+)"/g)){if(href.startsWith("#"))assert(anchors.has(href.slice(1)),href);else{assert(!/^[a-z]+:/i.test(href),href);assert(fs.existsSync(path.resolve(docs,href)),href)}}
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
