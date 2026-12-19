const vm=require("node:vm"),test=require("node:test"),assert=require("node:assert/strict");
const ui=require("node:fs").readFileSync(require("node:path").join(__dirname,"workflow-ui.js"),"utf8");
const start=ui.indexOf("// Console presentation:");
const end=ui.indexOf("function ds30Install() {",start);
assert(start>=0&&end>start);
const moduleSource=ui.slice(start,end)+"\n;globalThis.exports={ds30ConsoleTokens,ds30ConsolePaint,ds30ConsoleReportHtml,ds30InstallConsolePresentation,ds30ConsolePaletteCss};";
function setup(){
 const observers=[],frames=[],downloaded=[],revoked=[],nodes=new Map();
 class El {
  constructor(tag="div"){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.attributes={};this.listeners={};this._text="";this.open=false;this.disabled=false;this.scrollTop=23;this.scrollLeft=11;}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this.children.length?this.children.map(n=>n.textContent).join(""):this._text;}
  set id(v){this._id=v;nodes.set(v,this);}
  get id(){return this._id;}
  get nextSibling(){const c=this.parentElement?.children??[];return c[c.indexOf(this)+1]??null;}
  append(...children){this.children.push(...children);for(const child of children)child.parentElement=this;}
  insertBefore(child,ref){const i=ref?this.children.indexOf(ref):this.children.length;assert(i>=0);this.children.splice(i,0,child);child.parentElement=this;}
  replaceChildren(...children){this._text="";this.children=[];for(const c of children)this.append(...(c.fragment?c.children:[c]));}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,cb){this.listeners[k]=cb;}
  closest(selector){assert.equal(selector,"details");let n=this;while(n&&n.tagName!=="DETAILS")n=n.parentElement;return n;}
  click(){if(this.tagName==="A"){downloaded.at(-1).filename=this.download;downloaded.at(-1).clicked=true;}return this.onclick?.();}
  remove(){if(this.parentElement){this.parentElement.children=this.parentElement.children.filter(n=>n!==this);}}
 }
 class Observer{
  constructor(cb){this.cb=cb;this.targets=[];observers.push(this);}
  observe(target,options){this.targets.push({target,options});}
  disconnect(){this.targets=[];}
  fire(target){this.cb([{target}]);}
 }
 const document={body:new El("body"),createElement:tag=>new El(tag),createDocumentFragment:()=>Object.assign(new El(),{fragment:true}),createTextNode:text=>Object.assign(new El("text"),{textContent:text}),getElementById:id=>nodes.get(id)};
 const create=(outId,copyId,text,disabled)=>{
  const details=new El("details"),actions=new El(),copy=new El("button"),out=new El("pre");
  out.id=outId;copy.id=copyId;copy.disabled=disabled;out.textContent=text;
  const originalCopy=()=>out.textContent;
  copy.onclick=originalCopy;actions.append(copy);details.append(actions,out);document.body.append(details);
  return {details,copy,out,originalCopy};
 };
 const exec=create("log","executionCopy","2026-12-19T01:00:00.000Z  [Ready] Choose a writable Suitcase.",false);
 const perf=create("perfLog","perfCopy","No completed operations yet.",true);
 const ctx=vm.createContext({document,MutationObserver:Observer,requestAnimationFrame:cb=>frames.push(cb),setTimeout:cb=>cb(),Date,Blob,URL:{createObjectURL:blob=>{downloaded.push({blob});return "blob:console-demo";},revokeObjectURL:href=>revoked.push(href)}});
 vm.runInContext(moduleSource,ctx);
 const flush=()=>{while(frames.length)frames.shift()();};
 return {...ctx.exports, exec,perf,frames,observers,flush,downloaded,revoked,get:id=>nodes.get(id)};
}
const exampleExec="2026-12-19T01:00:00.000Z  [Materialize] RECEIPT COMMITTED · 29,014,718 rows\n                          [Work Order] REFUSED · no Run invoked\n                          no PASS claimed. <script>alert(1)</script> & name.csv\r\n";
const examplePerf="2026-12-19T01:00:00.000Z · Materialize · success\nSource: Example-001.csv\n\nMEMORY\nJS heap estimate peak sampled: 12.3 MiB\nApplication estimate: Unavailable\n\nPROCESSING\nOperation wall time: 89.247 s\nSource reads: 7\nBytes examined: 7,250,808,204\n\nPHASE WALL TIMES (sequential, includes I/O and overhead)\nValidate: 21.718 s\n";
const raw=t=>t.map(x=>x[1]).join("");
function includes(t,kind,text){return t.some(x=>x[0]===kind&&x[1].includes(text));}
test("execution log tokens preserve exact text and distinguish timestamp, category, metrics and statuses",()=>{
 const x=setup(),t=x.ds30ConsoleTokens(exampleExec,"execution");assert.equal(raw(t),exampleExec);
 for(const [kind,value] of [["timestamp","2026-12-19"],["label","[Materialize]"],["success","COMMITTED"],["number","29,014,718 rows"],["error","REFUSED"],["warning","no Run invoked"],["warning","no PASS claimed"]])assert(includes(t,kind,value),kind+" "+value);
 assert(!includes(t,"success","PASS"),"negated PASS is not green");
});
test("performance report recognises actual engine section headings, metric labels, measured quantities and status",()=>{
 const x=setup(),t=x.ds30ConsoleTokens(examplePerf,"performance");assert.equal(raw(t),examplePerf);
 for(const [kind,value] of [["timestamp","2026-12-19"],["success","success"],["string","Example-001.csv"],["structure","MEMORY"],["structure","PROCESSING"],["label","Operation wall time"],["number","89.247 s"],["number","7,250,808,204"],["muted","Unavailable"]])assert(includes(t,kind,value),kind+" "+value);
 assert(!includes(t,"number","001"));assert.equal(raw(x.ds30ConsoleTokens("No completed operations yet.","performance")),"No completed operations yet.");
});
test("offline HTML export is escaped, script-free, self-contained, complete and dated",()=>{
 const x=setup(),stamp="2026-12-19T01:01:00.000Z";
 for(const [mode,text] of [["execution",exampleExec],["performance",examplePerf]]){
  const html=x.ds30ConsoleReportHtml(text,mode,stamp);
  assert.match(html,/^<!doctype html>/);assert(html.includes("CP042 · Build 33"));assert(html.includes(stamp));assert(html.includes(mode==="execution"?"Execution Console":"Performance Console"));
  assert(!/<script\b|<iframe\b|<img\b|<link\b/i.test(html));assert(!/https?:\/\//.test(html));assert.match(html,/default-src 'none'/);
  const body=html.match(/<pre id="console-report"><code>([\s\S]*?)<\/code><\/pre>/)[1];
  const decoded=body.replace(/<\/?span(?: class="[^"]+")?>/g,"").replace(/&(amp|lt|gt|quot|#39|#13);/g,(_,k)=>({"amp":"&","lt":"<","gt":">","quot":'"',"#39":"'","#13":"\r"}[k]));
  assert.equal(decoded,text);assert.match(body,/ds30-log-timestamp/);
 }
});
test("console installation preserves existing copy actions and defers highlighting while collapsed",()=>{
 const x=setup();x.ds30InstallConsolePresentation();
 assert.equal(x.exec.copy.onclick,x.exec.originalCopy);assert.equal(x.perf.copy.onclick,x.perf.originalCopy);
 assert.equal(x.frames.length,0);assert.equal(x.exec.out.children.length,0);
 assert.equal(x.get("ds30-execution-export-html").disabled,false);assert.equal(x.get("ds30-performance-export-html").disabled,true);
 x.exec.details.open=true;x.exec.details.listeners.toggle();assert.equal(x.frames.length,1);x.flush();
 assert.equal(x.exec.out.textContent,"2026-12-19T01:00:00.000Z  [Ready] Choose a writable Suitcase.");
 assert(x.exec.out.children.some(n=>n.className==="ds30-log-success"));assert.equal(x.exec.out.scrollTop,23);
 assert.equal(x.exec.copy.onclick(),x.exec.out.textContent);
 x.exec.out.textContent=exampleExec;x.observers[0].fire(x.exec.out);x.observers[0].fire(x.exec.out);assert.equal(x.frames.length,1);x.flush();
 assert.equal(x.exec.out.textContent,exampleExec);assert.equal(x.exec.copy.onclick(),exampleExec);
});
test("HTML buttons snapshot each live log, follow report availability and never export until clicked",async()=>{
 const x=setup();x.ds30InstallConsolePresentation();
 assert.equal(x.downloaded.length,0);
 x.get("ds30-performance-export-html").onclick();assert.equal(x.downloaded.length,0);
 x.exec.out.textContent=exampleExec;
 x.get("ds30-execution-export-html").onclick();
 assert.equal(x.downloaded.length,1);assert(x.downloaded[0].clicked);
 assert.match(x.downloaded[0].filename,/^DS_Execution_Console_Build31_.*\.html$/);
 assert.equal(x.downloaded[0].blob.type,"text/html;charset=utf-8");assert((await x.downloaded[0].blob.text()).includes("&lt;script&gt;"));
 x.perf.out.textContent=examplePerf;x.perf.copy.disabled=false;x.observers[1].fire(x.perf.out);x.observers[1].fire(x.perf.copy);
 assert.equal(x.frames.length,0);assert.equal(x.get("ds30-performance-export-html").disabled,false);
 x.perf.details.open=true;x.perf.details.listeners.toggle();x.flush();
 assert.equal(x.perf.copy.onclick(),examplePerf);
 x.get("ds30-performance-export-html").onclick();
 assert.equal(x.downloaded.length,2);assert(x.downloaded[1].clicked);
 assert.match(x.downloaded[1].filename,/^DS_Performance_Console_Build31_.*\.html$/);
 assert((await x.downloaded[1].blob.text()).includes("89.247 s"));
 assert.equal(x.revoked.length,2);
});
