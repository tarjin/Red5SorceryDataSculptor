const fs=require("node:fs"),fsp=fs.promises,path=require("node:path"),os=require("node:os"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {performance}=require("node:perf_hooks");
const {File,Blob}=require("node:buffer");
const {TextEncoder,TextDecoder}=require("node:util");
// Run: node candidate/cp042-build30/smoke-q1.cjs /path/to/Fixture_500.csv
// The browser APIs are simulated, but this executes the untouched composed JS/WASM
// materializer and worker source against real local disk files, not mock engine functions.
const {execFileSync}=require("node:child_process");
const root=fs.mkdtempSync(path.join(os.tmpdir(),"ds30-q1-"));
const fixture=path.resolve(process.argv[2]||"Fixture_500.csv");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
assert.equal(sha(fs.readFileSync(fixture)),"308a3b7c1817cb1565e1ce6ddfee8ef356725485a5a1e2d1b91a0c9a47f4f551","Not the frozen DS-Q1 fixture");
const rendered=path.join(root,"..",path.basename(root)+"-composed.html");
execFileSync(process.execPath,[path.join(__dirname,"verify-composition.cjs"),"--emit",rendered],{stdio:"inherit"});
fs.copyFileSync(fixture,path.join(root,"Fixture_500.csv"));
class Dir {
  constructor(root){this.root=root;this.name=path.basename(root);this.kind="directory";this.handles=new Map();}
  async getFileHandle(n,{create=false}={}){
    if(n!==path.basename(n)||!n)throw Error("non-local path");
    const p=path.join(this.root,n);
    if(!fs.existsSync(p)){if(!create)throw new DOMException("Missing: "+n,"NotFoundError");fs.writeFileSync(p,"",{flag:"wx"});}
    if(!this.handles.has(n))this.handles.set(n,new Handle(this,n));
    return this.handles.get(n);
  }
  async *entries(){for(const n of fs.readdirSync(this.root))yield [n,await this.getFileHandle(n)];}
  async *keys(){for(const n of fs.readdirSync(this.root))yield n;}
  async *values(){for(const n of fs.readdirSync(this.root))yield await this.getFileHandle(n);}
  async removeEntry(n){if(!fs.existsSync(path.join(this.root,n)))throw new DOMException("Missing","NotFoundError");fs.unlinkSync(path.join(this.root,n));this.handles.delete(n);}
  async queryPermission(){return "granted";}
  async requestPermission(){return "granted";}
  async isSameEntry(other){return this===other;}
  async resolve(h){return h.dir===this?[h.name]:null;}
}
class Handle{
  constructor(dir,name){this.dir=dir;this.name=name;this.kind="file";}
  get p(){return path.join(this.dir.root,this.name);}
  async getFile(){const s=fs.statSync(this.p);return new File([fs.readFileSync(this.p)],this.name,{lastModified:Math.trunc(s.mtimeMs)});}
  async isSameEntry(h){return this===h;}
  async move(n){if(n!==path.basename(n))throw Error("non-local move");if(fs.existsSync(path.join(this.dir.root,n)))throw Error("target exists");fs.renameSync(this.p,path.join(this.dir.root,n));this.dir.handles.delete(this.name);this.name=n;this.dir.handles.set(n,this);}
  async createWritable({keepExistingData=false}={}){
    let chunks=keepExistingData?[fs.readFileSync(this.p)]:[],closed=false;
    return {write:async data=>{if(closed)throw Error("closed");if(data instanceof Blob)data=await data.arrayBuffer();if(typeof data==="string")chunks.push(Buffer.from(data));else if(ArrayBuffer.isView(data))chunks.push(Buffer.from(data.buffer,data.byteOffset,data.byteLength).slice());else if(data instanceof ArrayBuffer)chunks.push(Buffer.from(data).slice());else throw Error("Unsupported write "+typeof data);},close:async()=>{if(closed)throw Error("closed");closed=true;fs.writeFileSync(this.p,Buffer.concat(chunks));},abort:async()=>{closed=true;chunks=[];}};
  }
}
const dir=new Dir(root);
const elements=new Map();
class El {
  constructor(id=""){this.id=id;this.children=[];this.style={};this.dataset={};this.classList={toggle(){},add(){},remove(){},contains(){return false;}};this.value="";this._text="";this.hidden=false;this.isConnected=true;this.disabled=false;this.open=false;this.attributes={};this.scrollTop=0;}
  get textContent(){return this.children.length?this.children.map(n=>n.textContent).join(""):this._text;}set textContent(t){this._text=String(t);this.children=[];}
  set innerHTML(s){this._html=String(s);for(const m of this._html.matchAll(/\bid=["']([^"']+)["']/g)){if(!elements.has(m[1]))elements.set(m[1],new El(m[1]));}}
  get innerHTML(){return this._html||"";}
  get parentElement(){return this._parent||new El();}
  setAttribute(k,v){this.attributes[k]=v;}
  getAttribute(k){return this.attributes[k]??null;}
  removeAttribute(k){delete this.attributes[k];}
  hasAttribute(k){return k in this.attributes;}
  addEventListener(k,fn){(this.listeners??={})[k]=fn;}
  removeEventListener(){} querySelectorAll(){return [];}querySelector(){return new El();}
  append(...nodes){this.children.push(...nodes);for(const el of nodes)if(el&&typeof el==="object"){el._parent=this;if(el.id)elements.set(el.id,el);}}
  appendChild(n){this.append(n);return n;}
  replaceChildren(...nodes){this.children=[];this._text="";this.append(...nodes.flatMap(n=>n.fragment?n.children:[n]));}
  before(n){if(n.id)elements.set(n.id,n);}
  remove(){} focus(){}select(){}scrollIntoView(){} click(){return this.onclick?.();}
  showModal(){this.open=true;}close(){this.open=false;this.listeners?.close?.();}
}
const get=id=>{if(!elements.has(id))elements.set(id,new El(id));return elements.get(id);};
const document={getElementById:get,querySelectorAll:()=>[],querySelector:()=>new El(),createElement:()=>new El(),createDocumentFragment:()=>Object.assign(new El(),{fragment:true}),createTextNode:text=>Object.assign(new El(),{textContent:text}),body:new El("body"),documentElement:new El("html"),addEventListener(){},execCommand(){return false;},visibilityState:"visible"};
const decode=s=>s.replace(/&(?:amp|lt|gt|quot|#39|#x27);/g,k=>({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'","&#x27;":"'"}[k]||k));
class DOMParser{parseFromString(s){return {getElementById(id){const m=new RegExp('<([a-z0-9]+)[^>]*\\bid=["\']'+id+'["\'][^>]*>([\\s\\S]*?)<\\/\\1>','i').exec(s);return m?{textContent:decode(m[2].replace(/<[^>]*>/g,""))}:null;}};}}
const blobs=new Map();let serial=0;
class BlobURL extends URL{static createObjectURL(b){const n="blob:smoke/"+(++serial);blobs.set(n,b);return n;}static revokeObjectURL(n){blobs.delete(n);}}
const allWorkers=new Set();let workerCount=0;
const shared={console,File,Blob,TextEncoder,TextDecoder,Uint8Array,Uint32Array,Int32Array,Uint16Array,Int16Array,Uint8ClampedArray,Float64Array,ArrayBuffer,SharedArrayBuffer,DataView,WebAssembly,performance,crypto:crypto.webcrypto,atob,btoa,DOMException,setTimeout,clearTimeout,setInterval,clearInterval,queueMicrotask,URL:BlobURL,URLSearchParams,structuredClone,FileSystemFileHandle:Handle,FileSystemDirectoryHandle:Dir,navigator:{hardwareConcurrency:4},crossOriginIsolated:false};
class WorkerShim{
 constructor(url){this.dead=false;allWorkers.add(this);workerCount++;const blob=blobs.get(url);if(!blob)throw Error("missing worker blob");
 this.ready=blob.text().then(code=>{
   const c=vm.createContext({...shared});c.self=c;c.globalThis=c;c.postMessage=(data,transfer)=>{if(!this.dead)setImmediate(()=>{if(!this.dead)this.onmessage?.({data});});};
   c.Worker=WorkerShim;this.c=c;vm.runInContext(code,c,{filename:"worker-"+workerCount+".js"});
 }).catch(e=>{this.onerror?.({message:e.stack});throw e;});
 }
 postMessage(data,transfer){this.ready.then(()=>{if(!this.dead)setImmediate(()=>{if(this.dead)return;try{Promise.resolve(this.c.onmessage({data})).catch(e=>this.onerror?.({message:e.stack}));}catch(e){this.onerror?.({message:e.stack});}});}).catch(()=>{});}
 terminate(){this.dead=true;allWorkers.delete(this);}
}
const c=vm.createContext({...shared,document,DOMParser,Worker:WorkerShim,location:{origin:"http://localhost",pathname:"/candidate/cp042-build30/",search:""},alert:msg=>console.log("alert",msg),confirm:msg=>{if(msg.startsWith("All ")&&msg.includes("required Suitcase file"))throw Error("Unexpected generic workflow confirmation");console.log("CONFIRM",msg);return true;},showDirectoryPicker:async()=>dir,fetch:async()=>{throw Error("network disabled for this smoke test");},addEventListener(){},removeEventListener(){},requestAnimationFrame:fn=>setTimeout(fn,0),cancelAnimationFrame:clearTimeout,localStorage:{getItem:()=>null,setItem(){}},isSecureContext:true});
c.window=c;c.globalThis=c;
const html=fs.readFileSync(rendered,"utf8");fs.unlinkSync(rendered);
const source=html.slice(html.indexOf("<script>")+8,html.lastIndexOf("</script>")).replace("ds30Install();",`ds30Install();
globalThis.ds30TestImported=()=>{
 const order=orders.find(o=>o.id===targetOrder),r=lookup(selection),s=state(r),p=s.items[0];
 if(!order||r.order!==order||!order.workOrders.includes(r.node)||!p.ok)throw Error("Native Workspace not populated");
 const result={master:order.name,work:r.node.name,source:p.name,store:p.alias,columns:p.chosen.map(n=>({ordinal:n,alias:p.edits[n-1]})),notes:r.node.notes};
 r.node.notes="Edited in native Workspace before execution";render();
 return JSON.stringify(result);
};
globalThis.ds30TestManual=async()=>{
 const node={id:uid(),name:"GUI first three columns",enabled:true,fxId:"select",notes:"GUI snapshot smoke"};
 const order={id:uid(),name:"GUI master",workOrders:[node]};orders.push(order);
 const r=lookup(node.id),s=state(r),f=suitcase.files.find(x=>x.name==="Fixture_500.csv");
 const p={name:f.name,size:f.size,modified:f.modified,alias:f.name,ok:false,headers:null,chosen:[],edits:{},status:"Not inspected",progress:0};
 s.items=[p];s.opened.add(f.name);await cp019Inspect(r,s);
 if(!p.ok)throw Error(p.status);p.chosen=[1,2,3];p.edits={0:"REF_DATE",1:"GEO",2:"DGUID"};
 await materializeBatch(r,s);
 if(!p.materializationCommitted||!p.ds30ReceiptRetained)throw Error(s.summary);
 node.notes="Changed after execution";p.edits[0]="Changed";render();
};
`);
console.log("Suitcase:",root);
(async()=>{
 vm.runInContext(source,c,{filename:"composed-build30.js"});
 console.log("Actual app booted",get("ds30-status").textContent);
 const certifyRun=async(expectReady=true)=>{
   const before=fs.readdirSync(root).sort();
   await get("ds30-run").onclick();
   assert.equal(get("cp040Context").open,true,"workflow did not open certification panel");
   assert.deepEqual(fs.readdirSync(root).sort(),before,"Run must not write without certification");
   assert.equal(get("cp040Purpose").getAttribute("aria-required"),"true");
   if(before.length===1)assert.equal(get("cp040Purpose").getAttribute("aria-invalid"),"true");
   get("cp040Purpose").oninput({target:{value:"Build 30 DS-WORKFLOW real DS-Q1 fixture smoke test"}});
   assert.equal(get("cp040Purpose").getAttribute("aria-invalid"),"false");
   await get("cp040Certify").onclick();
   for(let i=0;i<100&&get("ds30-run").textContent==="Checking required files…";i++)await new Promise(r=>setTimeout(r,10));
   assert.equal(get("ds30-run").textContent,expectReady?"Execute Workflow":"Recheck Required Files");
   assert.equal(fs.readdirSync(root).length,before.length+1,"one fresh CERT required");
   return fs.readdirSync(root).sort();
 };
 const workflow=fs.readFileSync(path.join(__dirname,"DS-Q1.dsworkflow"),"utf8");
 const importProgram=async text=>{
   const wf=new File([text],"DS-Q1.dsworkflow");
   get("ds30-file").onchange({target:{files:[wf],value:""}});
   for(let i=0;i<100&&get("ds30-run").disabled;i++)await new Promise(r=>setTimeout(r,10));
   assert.equal(get("ds30-run").disabled,false,"run unavailable");
 };
 const initialInventory=fs.readdirSync(root).sort();
 assert.equal(initialInventory.length,1);
 await importProgram(workflow.replaceAll("Fixture_500.csv","Absent.csv"));
 assert.deepEqual(fs.readdirSync(root).sort(),initialInventory,"import must not write");
 const certifiedInventory=await certifyRun(false);
 assert.match(get("ds30-status").textContent,/Required FILE not found/);
 assert.deepEqual(fs.readdirSync(root).sort(),certifiedInventory,"missing input must not write");
 console.log("PASS — missing declared dependency refused with no governed writes");
 await importProgram(workflow);
 const beforeViewer=fs.readdirSync(root).sort();
 get("ds30-view").onclick();assert.equal(get("ds30-workflow-viewer").open,true);
 assert.equal(get("ds30-preview").textContent,workflow);assert.equal(get("ds30-view-current").disabled,true);
 await get("ds30-viewer-copy").onclick();assert.match(get("ds30-viewer-copy-status").textContent,/Automatic copy unavailable/);
 get("ds30-viewer-close").onclick();assert.equal(get("ds30-workflow-viewer").open,false);
 assert.deepEqual(fs.readdirSync(root).sort(),beforeViewer,"original view must not write");
 await certifyRun();
 const moved=path.join(root,"..",path.basename(root)+"-withheld.csv");
 fs.renameSync(path.join(root,"Fixture_500.csv"),moved);
 try{
   const before=fs.readdirSync(root).sort();
   await get("ds30-run").onclick();
   assert.match(get("ds30-status").textContent,/Required FILE unavailable/);
   assert.deepEqual(fs.readdirSync(root).sort(),before,"missing live input must not write");
   console.log("PASS — removed source after certification refused with no governed writes");
 }finally{fs.renameSync(moved,path.join(root,"Fixture_500.csv"));}
 console.log("Import:",get("ds30-status").textContent,"Run disabled:",get("ds30-run").disabled);
 await certifyRun();
 const populated=JSON.parse(c.ds30TestImported()),declared=require("./workflow-core.js").parse(workflow).jobs[0];
 assert.equal(populated.master,declared.master);assert.equal(populated.work,declared.name);assert.equal(populated.source,declared.source);assert.equal(populated.store,declared.store);
 assert.deepEqual(populated.columns,declared.columns);assert.equal(populated.notes,declared.notes);
 assert.equal(get("tree").inert,false);assert.equal(get("content").inert,false);
 console.log("PASS — workflow populated the native editable Workspace before execution");
 const beforeCurrentViewer=fs.readdirSync(root).sort();
 get("ds30-view").onclick();get("ds30-view-current").onclick();
 const viewed=require("./workflow-core.js").parse(get("ds30-current-preview").textContent);
 assert.equal(viewed.jobs[0].notes,"Edited in native Workspace before execution");
 get("ds30-view-original").onclick();assert.equal(get("ds30-preview").textContent,workflow);
 get("ds30-viewer-close").onclick();
 assert.deepEqual(fs.readdirSync(root).sort(),beforeCurrentViewer,"viewer must not write");
 console.log("PASS — Original and Current Workflow viewer reflects native edits without governed writes");
 await get("ds30-run").onclick();
 console.log("RESULT",get("ds30-status").textContent);
 console.log("LOG",get("log").textContent);
 console.log("FILES",fs.readdirSync(root).map(n=>[n,fs.statSync(path.join(root,n)).size]));
 console.log("WORKERS",workerCount);
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 assert.equal(get("ds30-result").hidden,false);
 assert.equal(get("ds30-result-data").textContent,"500 rows × 16 columns");
 assert.equal(get("ds30-result-receipt").textContent,fs.readdirSync(root).find(n=>n.startsWith("__DS__RCPT__")));
 // Independent reference verification: compare the source cells, lengths and hashes.
 function csv(buf){
   const text=new TextDecoder("utf-8",{fatal:true}).decode(buf);let row=[],field="",rows=[],quoted=false,closed=false;
   const cell=()=>{row.push(field);field="";closed=false;};
   const line=()=>{cell();rows.push(row);row=[];};
   for(let i=0;i<text.length;i++){const x=text[i];
     if(quoted){if(x==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=x;continue;}
     if(x===',' ){cell();continue;}if(x==="\n"){line();continue;}if(x==="\r"&&text[i+1]==="\n"){i++;line();continue;}
     if(closed)throw Error("Unexpected CSV byte after closing quote");
     if(x==='"'){assert.equal(field,"");quoted=true;}else field+=x;
   }
   assert(!quoted);if(row.length||field.length||closed)line();return rows;
 }
 const referencePath=path.resolve(__dirname,"../../labs/methods/v0.2/reference_DS-Q1.json");
 const refBytes=fs.readFileSync(referencePath);
 assert.equal(sha(refBytes),"a029489955bbbcbe0dfd3fc84ec6a3c88cb81198704d0e8036c454b1b993a971");
 const reference=JSON.parse(refBytes);
 const rows=csv(fs.readFileSync(fixture));assert.equal(rows.length,501);
 assert(rows.every(row=>row.length===16));
 const files=fs.readdirSync(root);
 const map=files.filter(n=>n.startsWith("__DS__SMAP__")).map(n=>csv(fs.readFileSync(path.join(root,n)))).find(rows=>rows[0][0]==="store_alias");
 assert.equal(map.length,17);
 for(let i=0;i<16;i++){
   const m=map[i+1],expected=reference.Columns[i],col=csv(fs.readFileSync(path.join(root,m[7])));
   assert.equal(m[4],String(i+1));assert.equal(m[5],expected.Column);assert.equal(m[6],expected.Column);
   assert.deepEqual(col,rows.map(row=>[row[i]]));
   const digest=crypto.createHash("sha256");
   for(const [value] of col.slice(1)){const b=Buffer.from(value);const length=Buffer.alloc(8);length.writeBigUInt64BE(BigInt(b.length));digest.update(length);digest.update(b);}
   assert.equal(digest.digest("hex"),expected.SHA256);
   console.log("Verified "+expected.Column+" — 500 values, frozen SHA-256 matched");
 }
 const rid=csv(fs.readFileSync(path.join(root,map[1][1])));assert.equal(rid[0][0],"N=500");assert.equal(rid.length,501);assert.equal(new Set(rid.slice(1).map(x=>x[0])).size,500);
 const receiptNames=files.filter(n=>n.startsWith("__DS__RCPT__"));assert.equal(receiptNames.length,1);
 const rc=fs.readFileSync(path.join(root,receiptNames[0]),"utf8");
 for(const field of ["RESULT: SUCCESS","STAGE1_UTF8_OUTCOME: PASS","STAGE2_LOGICAL_ROW_COUNT: 500","PUBLISHED_COL_COUNT: 16"])assert(rc.includes(field));
 assert.equal(files.filter(n=>n.startsWith("__DS__CERT__")).length,3);assert.equal(files.filter(n=>n.startsWith("__DS__WORK__")).length,1);assert(fs.readFileSync(path.join(root,files.find(n=>n.startsWith("__DS__WORK__"))),"utf8").includes("Edited in native Workspace before execution"));assert(!files.some(n=>n.startsWith("__DS__SCR")));
 console.log("PASS — 500 records × 16 columns match frozen fingerprints; governed certificate, Work Order, Store MAP, RID and SUCCESS Receipt retained; no scratch residue");
 // Run the same governed materializer via a real manual Workspace reference.
 get("ds30-unload").onclick();
 await c.ds30TestManual();
 assert.equal(get("ds30-manual-result").hidden,false);
 get("ds30-manual-view").onclick();
 const captured=get("ds30-manual-preview").textContent,parsed=require("./workflow-core.js").parse(captured);
 assert.equal(parsed.jobs[0].master,"GUI master");assert.equal(parsed.jobs[0].name,"GUI first three columns");
 assert.equal(parsed.jobs[0].source,"Fixture_500.csv");assert.equal(parsed.jobs[0].notes,"GUI snapshot smoke");
 assert.deepEqual(parsed.jobs[0].columns,[{ordinal:1,alias:"REF_DATE"},{ordinal:2,alias:"GEO"},{ordinal:3,alias:"DGUID"}]);
 const afterManual=fs.readdirSync(root).sort();await importProgram(captured);
 assert.deepEqual(fs.readdirSync(root).sort(),afterManual,"reimport must not write");
 assert.equal(get("ds30-preview").textContent,captured);
 console.log("PASS — actual GUI materializer retained a Store and Receipt; captured immutable canonical workflow reimports without governed writes");
 console.log("Disposable evidence directory: "+root);
 for(const w of allWorkers)w.terminate();
 process.exit(0);
})().catch(e=>{console.error(e.stack);console.log("STATUS",get("ds30-status").textContent,"SUITCASE",get("suitcaseBadge").textContent,"LOG",get("log").textContent);console.log("FILES",fs.readdirSync(root));process.exit(1)});
