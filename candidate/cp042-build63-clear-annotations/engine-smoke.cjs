const fs=require("node:fs"),fsp=fs.promises,path=require("node:path"),os=require("node:os"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {performance}=require("node:perf_hooks");
const {File,Blob}=require("node:buffer");
const {TextEncoder,TextDecoder}=require("node:util");
// Run: node candidate/cp042-build30/smoke-q1.cjs /path/to/Fixture_500.csv
// The browser APIs are simulated, but this executes the untouched composed JS/WASM
// materializer and worker source against real local disk files, not mock engine functions.
const {execFileSync}=require("node:child_process");
process.env.DS_BASELINE_ROOT ||= path.resolve(__dirname,"../..");
const root=fs.mkdtempSync(path.join(os.tmpdir(),"ds30-q1-"));
const values=["\u00a0 2024\u2003","2024-12-18","December 18, 2024","18 décembre 2024","03/04/2024","2024-02-30","", "Not applicable","2024-12-18T14:30:15.123456","2024-12-18T14:30:00-04:00","14:30","18/12/24","2024-02-29","quote, \" and newline\ntext"];
const expected=["2024.01.01.00.00.00.000","2024.12.18.00.00.00.000","2024.12.18.00.00.00.000","2024.12.18.00.00.00.000","AMB","UNK","BLK","TXT","2024.12.18.14.30.15.123","UNK","UNK","AMB","2024.02.29.00.00.00.000","TXT"];
const fields=values.map((v,i)=>'"'+v.replaceAll('"','""')+'",'+(i+1));
fs.writeFileSync(path.join(root,"Fixture.csv"),"REF_DATE,ID\n"+fields.join("\n")+"\n");
const rendered=path.join(root,"..",path.basename(root)+"-composed.html");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
execFileSync(process.execPath,[path.join(__dirname,"verify-composition.cjs"),"--emit",rendered],{stdio:"inherit"});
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
  get textContent(){return this._text;}set textContent(t){this._text=String(t);}
  set innerHTML(s){this._html=String(s);this.previewChecks=Array.from(this._html.matchAll(/<input type="checkbox" data-ds34-col="([^"]+)"([^>]*)>/g),m=>{const el=new El();el.dataset.ds34Col=m[1];el.checked=/\bchecked\b/.test(m[2]);el.disabled=/\bdisabled\b/.test(m[2]);return el;});for(const m of this._html.matchAll(/\bid=["']([^"']+)["']/g)){if(!elements.has(m[1]))elements.set(m[1],new El(m[1]));}}
  get innerHTML(){return this._html||"";}
  get parentElement(){return this._parent||new El();}
  setAttribute(k,v){this.attributes[k]=v;}
  getAttribute(k){return this.attributes[k]??null;}
  removeAttribute(k){delete this.attributes[k];}
  hasAttribute(k){return k in this.attributes;}
  addEventListener(k,fn){(this.listeners??={})[k]=fn;}
  removeEventListener(){} querySelectorAll(selector){return selector==="[data-ds34-col]"?(this.previewChecks||[]):[];}querySelector(){return new El();}
  append(...nodes){this.children.push(...nodes);for(const el of nodes)if(el&&typeof el==="object"){el._parent=this;if(el.id)elements.set(el.id,el);}}
  insertAdjacentElement(_,node){this.append(node);}
  after(...nodes){this.parentElement.append(...nodes);}
  appendChild(n){this.append(n);return n;}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  before(n){if(n.id)elements.set(n.id,n);}
  setCustomValidity(value){this.validationMessage=value;} remove(){} focus(){}select(){}scrollIntoView(){} click(){return this.onclick?.();}
  showModal(){this.open=true;}close(){this.open=false;this.listeners?.close?.();}
}
const get=id=>{if(!elements.has(id))elements.set(id,new El(id));return elements.get(id);};
const document={getElementById:get,querySelectorAll:()=>[],querySelector:()=>new El(),createElement:()=>new El(),createDocumentFragment:()=>new El(),createTextNode:text=>Object.assign(new El(),{textContent:text}),body:new El("body"),documentElement:new El("html"),addEventListener(){},execCommand(){return false;},visibilityState:"visible"};
const decode=s=>s.replace(/&(?:amp|lt|gt|quot|#39|#x27);/g,k=>({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'","&#x27;":"'"}[k]||k));
class DOMParser{parseFromString(s){return {getElementById(id){const m=new RegExp('<([a-z0-9]+)[^>]*\\bid=["\']'+id+'["\'][^>]*>([\\s\\S]*?)<\\/\\1>','i').exec(s);return m?{textContent:decode(m[2].replace(/<[^>]*>/g,""))}:null;}};}}
const blobs=new Map();let serial=0;
class BlobURL extends URL{static createObjectURL(b){const n="blob:smoke/"+(++serial);blobs.set(n,b);return n;}static revokeObjectURL(n){blobs.delete(n);}}
let nativeCanvas=null;try{nativeCanvas=require("@napi-rs/canvas")}catch(_){}
class ImageShim{set src(url){const b=blobs.get(url);if(!b){this.onerror?.();return}b.arrayBuffer().then(x=>nativeCanvas.loadImage(Buffer.from(x))).then(x=>{this.image=x;this.onload?.()},()=>this.onerror?.())}}
if(nativeCanvas){const create=document.createElement;document.createElement=tag=>{
 if(tag!=="canvas")return create(tag);let canvas=nativeCanvas.createCanvas(1,1);
 return {set width(w){canvas.width=w},set height(h){canvas.height=h},getContext(){const ctx=canvas.getContext("2d");return {drawImage:(im,...args)=>ctx.drawImage(im.image,...args)}},toBlob(cb){cb(new Blob([canvas.toBuffer("image/png")],{type:"image/png"}))}};
};}
const allWorkers=new Set();let workerCount=0;
const shared={console,File,Blob,TextEncoder,TextDecoder,Uint8Array,Uint32Array,Int32Array,Uint16Array,Int16Array,Uint8ClampedArray,Float64Array,ArrayBuffer,SharedArrayBuffer,DataView,WebAssembly,performance,crypto:crypto.webcrypto,atob,btoa,DOMException,setTimeout,clearTimeout,setInterval,clearInterval,queueMicrotask,URL:BlobURL,URLSearchParams,structuredClone,FileSystemFileHandle:Handle,FileSystemDirectoryHandle:Dir,navigator:{hardwareConcurrency:4},crossOriginIsolated:false};
class WorkerShim{
 constructor(url){this.dead=false;allWorkers.add(this);workerCount++;const blob=blobs.get(url);if(!blob)throw Error("missing worker blob");
 this.ready=blob.text().then(code=>{
   const c=vm.createContext({...shared});c.self=c;c.globalThis=c;c.postMessage=(data,transfer)=>{if(data.type==="write"&&transfer?.length)data=structuredClone(data,{transfer});if(!this.dead)setImmediate(()=>{if(!this.dead)this.onmessage?.({data});});};
   c.Worker=WorkerShim;this.c=c;vm.runInContext(code,c,{filename:"worker-"+workerCount+".js"});
 }).catch(e=>{this.onerror?.({message:e.stack});throw e;});
 }
 postMessage(data,transfer){this.ready.then(()=>{if(!this.dead)setImmediate(()=>{if(this.dead)return;try{Promise.resolve(this.c.onmessage({data})).catch(e=>this.onerror?.({message:e.stack}));}catch(e){this.onerror?.({message:e.stack});}});}).catch(()=>{});}
 terminate(){this.dead=true;allWorkers.delete(this);}
}
const c=vm.createContext({...shared,document,DOMParser,Image:ImageShim,Worker:WorkerShim,location:{origin:"http://localhost",pathname:"/candidate/cp042-build45-ds-calc/",search:""},alert:msg=>console.log("alert",msg),confirm:msg=>{if(msg.startsWith("All ")&&msg.includes("required Suitcase file"))throw Error("Unexpected generic workflow confirmation");console.log("CONFIRM",msg);return true;},showDirectoryPicker:async()=>dir,fetch:async()=>{throw Error("network disabled for this smoke test");},addEventListener(){},removeEventListener(){},requestAnimationFrame:fn=>setTimeout(fn,0),cancelAnimationFrame:clearTimeout,localStorage:{getItem:()=>null,setItem(){}},isSecureContext:true});
c.window=c;c.globalThis=c;
const html=fs.readFileSync(rendered,"utf8");fs.unlinkSync(rendered);
const source=html.slice(html.indexOf("<script>")+8,html.lastIndexOf("</script>"));
console.log("Suitcase:",root);
(async()=>{
 vm.runInContext(source,c,{filename:"composed-build30.js"});
 console.log("Actual app booted",get("ds30-status").textContent);
 // Standalone file utilities run before any Suitcase certification.
 const utilityRoot=fs.mkdtempSync(path.join(os.tmpdir(),"ds43-file-utility-")),utilityDir=new Dir(utilityRoot),origPicker=c.showDirectoryPicker;
 c.showDirectoryPicker=async()=>utilityDir;
 const raw=Buffer.from('\ufeffA,B\r\n"one\ntwo","é""x"\r\n,\r\nz,9');
 get("ds42-source").files=[new File([raw],"a.csv")];get("ds42-rows").value="2";get("ds42-prefix").value="part";get("ds42-width").value="4";get("ds42-manifest").checked=true;get("ds42-alias").value="Split test";get("ds42-comments").value="Original notes";
 await get("ds42-folder").onclick();await get("ds42-run").onclick();assert.match(get("ds42-status").textContent,/Completed: 3 data rows in 2 files/);
 const readUtility=n=>fs.readFileSync(path.join(utilityRoot,n));
 get("ds43-files").files=["part_0002.csv","part_0001.csv"].map(n=>new File([readUtility(n)],n));get("ds43-files").onchange();
 get("ds43-manifest").files=[new File([readUtility("part_split.manifest.json")],"part_split.manifest.json")];await get("ds43-manifest").onchange();
 get("ds43-output").value="combined.csv";get("ds43-alias").value="Combine test";get("ds43-comments").value="Combine notes";await get("ds43-folder").onclick();await get("ds43-run").onclick();assert.match(get("ds43-status").textContent,/Completed: combined.csv/);assert.deepEqual(readUtility("combined.csv"),raw);
 const executedUtility=get("ds43-script").textContent;assert.match(executedUtility,/inputSha256/);get("ds30-file").onchange({target:{files:[new File([executedUtility],"CSV-utility.dsworkflow")],value:""}});
 for(let i=0;i<100&&!get("ds43-status").textContent.startsWith("Workflow loaded.");i++)await new Promise(r=>setTimeout(r,10));
 assert.match(get("ds43-status").textContent,/Workflow loaded/);assert.equal(get("ds43-output").value,"combined.csv");c.showDirectoryPicker=origPicker;
 console.log("PASS — standalone Split/Combine UI before Suitcase certification, manifest sequence, raw SHA-256 reconstruction, executed workflow import and GUI population");
 const certifyRun=async(expectReady=true)=>{
   const before=fs.readdirSync(root).sort();
   await get("ds30-run").onclick();
   assert.equal(get("cp040Context").open,true,"workflow did not open certification panel");
   assert.deepEqual(fs.readdirSync(root).sort(),before,"Run must not write without certification");
   assert.equal(get("cp040Purpose").getAttribute("aria-required"),"true");
   if(before.length===1)assert.equal(get("cp040Purpose").getAttribute("aria-invalid"),"true");
   get("cp040Purpose").oninput({target:{value:"Build 30 DS-WORKFLOW real DS-Q1 fixture smoke test"}});
   assert.equal(get("cp040Purpose").getAttribute("aria-invalid"),"false");
   get("ds47Certifier").oninput({target:{value:"Analyst001"}});
   await get("cp040Certify").onclick();
   for(let i=0;i<100&&get("ds30-run").textContent==="Checking required files…";i++)await new Promise(r=>setTimeout(r,10));
   assert.equal(get("ds30-run").textContent,expectReady?"Execute Workflow":"Recheck Required Files");
   assert.equal(fs.readdirSync(root).length,before.length+1,"one fresh CERT required");
   return fs.readdirSync(root).sort();
 };
 const core=require("./workflow-core.js");
 const build=core.serialize({main:["Prepare"],procedures:[{name:"Prepare",calls:["Materialize"]}],subprocedures:[{name:"Materialize",source:"Fixture.csv",store:"Fixture.csv",columns:[{ordinal:1,alias:"REF_DATE"},{ordinal:2,alias:"ID"}],notes:"Synthetic fixture"}]});
 const normalize=core.serialize({main:["Prepare dates"],procedures:[{name:"Prepare dates",calls:["Normalize reference date"]}],subprocedures:[{normalize:true,name:"Normalize reference date",store:"Fixture.csv",column:"REF_DATE",output:"Draft date alias",mode:"automatic",arg:"",notes:"Normalize mixed values; keep source } unchanged."}]});
 const importProgram=async text=>{
   const before=fs.readdirSync(root).sort();
   const wf=new File([text],"Candidate.dsworkflow");
   get("ds30-file").onchange({target:{files:[wf],value:""}});
   for(let i=0;i<100&&get("ds30-run").disabled;i++)await new Promise(r=>setTimeout(r,10));
   assert.equal(get("ds30-run").disabled,false,"run unavailable "+get("ds30-status").textContent);
   assert.deepEqual(fs.readdirSync(root).sort(),before,"import must not write");
 };
 await importProgram(build);await certifyRun();await get("ds30-run").onclick();
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 const before=fs.readdirSync(root),rid=before.find(n=>n.startsWith("__DS__SRID__")),cols=before.filter(n=>n.startsWith("__DS__COLM__")),initialMap=before.filter(n=>n.startsWith("__DS__SMAP__")).find(n=>fs.readFileSync(path.join(root,n),"utf8").startsWith("store_alias"));
 assert(rid&&initialMap&&cols.length===2,"expected source materialization");
 const preserved=new Map([rid,...cols,initialMap].map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 await importProgram(normalize);await certifyRun();
 // Editing the populated native normalization Work Order must affect actual execution.
 assert.equal(typeof get("ds31Alias").oninput,"function","native normalization Work Order not populated");
 get("ds31Alias").oninput({target:{value:"Reference Date Normalized"}});
 get("ds31Notes").oninput({target:{value:"Edited in Workspace before executing"}});
 await get("ds31Run").onclick();

 console.log("NORMALIZATION STATUS",get("ds30-status").textContent,"LOG",get("log").textContent);
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 const after=fs.readdirSync(root),added=after.filter(n=>!before.includes(n)&&n.startsWith("__DS__COLM__"));assert.equal(added.length,1);
 const col=fs.readFileSync(path.join(root,added[0]),"utf8");assert.equal(col,"\uFEFFReference Date Normalized\n"+expected.join("\n")+"\n");
 for(const [name,hash] of preserved) assert.equal(sha(fs.readFileSync(path.join(root,name))),hash,"source artifact changed "+name);
 const newMaps=after.filter(n=>n!==initialMap&&n.startsWith("__DS__SMAP__")&&fs.readFileSync(path.join(root,n),"utf8").startsWith("store_alias"));assert.equal(newMaps.length,1);
 const map=fs.readFileSync(path.join(root,newMaps[0]),"utf8");assert(map.includes(rid)&&map.includes(added[0])&&map.includes("Reference Date Normalized")&&map.includes("16385"));
 const receipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");for(const field of ["RESULT: SUCCESS","NORMALIZATION_POLICY: DS-DATETIME-2-RUST-WASM-DOTTED","NORMALIZATION_OUTPUT_WIDTH: 23","YYYY.MM.DD.HH.mm.ss.SSS","NORMALIZED_COUNT: 6","AMB_COUNT: 2","UNK_COUNT: 3","BLK_COUNT: 1","TXT_COUNT: 2"])assert(receipt.includes(field),field);
 assert(receipt.includes(added[0])&&receipt.includes(rid)&&receipt.includes(newMaps[0]));
 const wasm=require(process.env.DS_BASELINE_ROOT+"/candidate/cp042-build46-work-order-navigation/./normalize-core");assert(receipt.includes(wasm.wasmHash));
 const work=after.filter(n=>n.startsWith("__DS__WORK__")).map(n=>fs.readFileSync(path.join(root,n),"utf8")).find(t=>t.includes("NORMALIZE DATETIME"));
 assert(work.includes(wasm.version)&&work.includes(wasm.outputFormat)&&work.includes(wasm.wasmHash));
 assert.match(get("perfLog").textContent,/Normalize Date\/Time/);assert.match(get("perfLog").textContent,/Rows processed: 14/);
 const beforeExport=new Set(blobs.keys());get("ds30-result-export").onclick();
 const exported=[...blobs.entries()].filter(([k,v])=>!beforeExport.has(k)&&v.type.includes("text/plain"));assert.equal(exported.length,1);
 const executed=core.parse(await exported[0][1].text());assert.equal(executed.jobs[0].output,"Reference Date Normalized");assert.equal(executed.jobs[0].notes,"Edited in Workspace before executing");

 assert(after.filter(n=>n.startsWith("__DS__SRID__")).length===1);
 assert(!after.some(n=>n.startsWith("__DS__SCR")));
 // The latest Build 30 post-run snapshot is available for the normalized GUI operation too.
 get("ds30-unload").onclick();
 get("renameNode").onclick();get("draftName").value="Manual Normalize Work Order";get("nameForm").onsubmit({preventDefault(){}});
 get("ds31Alias").oninput({target:{value:"Manual Normalized"}});
 await get("ds31Run").onclick();
 assert.match(get("ds30-manual-summary").textContent,/Manual Normalized/);
 assert.equal(get("ds30-manual-export").hidden,false);
 const manualBefore=new Set(blobs.keys());get("ds30-manual-export").onclick();
 const manual=[...blobs.entries()].filter(([k,v])=>!manualBefore.has(k)&&v.type.includes("text/plain"));assert.equal(manual.length,1);assert.equal(core.parse(await manual[0][1].text()).jobs[0].output,"Manual Normalized");
 for(const [name,hash] of preserved)assert.equal(sha(fs.readFileSync(path.join(root,name))),hash);
 assert(!fs.readdirSync(root).some(n=>n.startsWith("__DS__SCR")));
 console.log("PASS — edited imported Work Order executed; retained workflow snapshot, Normalize performance report and manual-workflow snapshot verified");

 const mk=(name,edit)=>core.serialize({main:["Mask analysis "+name],procedures:[{name:"Mask analysis "+name,calls:[name]}],subprocedures:[{mask:true,name,store:"Fixture.csv",column:"ID",other:"",output:name,mode:"NUMERIC",op:"AT_LEAST",a:"7",b:"",sensitive:false,codes:[],notes:"Filter } notes\nsecond line",...edit}]});
 const runMask=async(name,edit,want)=>{
   const prior=fs.readdirSync(root),keep=new Map(prior.filter(n=>/^__DS__(SRID|COLM|MASK|SMAP)__/.test(n)).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
   await importProgram(mk(name,edit));await certifyRun();assert.equal(typeof get("ds32Notes").oninput,"function");
   get("ds32Notes").oninput({target:{value:"Edited filter } comment\nmore"}});
   await get("ds32Run").onclick();
   assert.match(get("ds30-status").textContent,/Workflow completed/);
   const list=fs.readdirSync(root),newmask=list.filter(n=>!prior.includes(n)&&n.startsWith("__DS__MASK__"));
   assert.equal(newmask.length,1);assert.match(newmask[0],/^__DS__MASK__\d{8}T\d{9}Z__[0-9a-f-]{36}\.csv$/);
   assert.equal(fs.readFileSync(path.join(root,newmask[0]),"utf8"),"\uFEFFMSK\n"+want.map(n=>n+"\n").join(""));
   for(const [n,h] of keep)assert.equal(sha(fs.readFileSync(path.join(root,n))),h,n+" changed");
   const rc=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");assert(rc.includes("RESULT: SUCCESS"));assert(rc.includes(newmask[0]));assert(rc.includes("MATCHED_ROWS: "+want.filter(x=>x===1).length));
   const work=list.filter(n=>!prior.includes(n)&&n.startsWith("__DS__WORK__")).map(n=>fs.readFileSync(path.join(root,n),"utf8")).find(x=>x.includes("CREATE FILTER MASK"));assert(work.includes(JSON.stringify("Edited filter } comment\nmore")));
   assert(!list.some(n=>n.startsWith("__DS__SCR")));
   const prev=new Set(blobs.keys());get("ds30-result-export").onclick();const exp=[...blobs.entries()].filter(([k,v])=>!prev.has(k)&&v.type.includes("text/plain"));assert.equal(exp.length,1);assert.equal(core.parse(await exp[0][1].text()).jobs[0].notes,"Edited filter } comment\nmore");
   get("ds30-unload").onclick();return newmask[0];
 };
 await runMask("ID7",{},Array.from({length:14},(_,i)=>+(i>=6)));
 const validDates=expected.map(x=>+x.startsWith("2024."));
 await runMask("Dates2024",{mode:"DATETIME",column:"Reference Date Normalized",op:"BETWEEN",a:"2024.01.01.00.00.00.000",b:"2024.12.31.23.59.59.999"},validDates);
 await runMask("Both",{mode:"COMBINE",op:"AND",column:"ID7",other:"Dates2024",a:"",b:""},validDates.map((v,i)=>v*+(i>=6)));
 const buildCsvCore=require(process.env.DS_BASELINE_ROOT+"/candidate/cp042-build46-work-order-navigation/./build-csv-core.js");
 const quote=v=>v===""?'""':/[",\r\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v;
 const runBuild=async(name,expr,want)=>{
   const prior=fs.readdirSync(root),keep=new Map(prior.filter(n=>/^__DS__(SRID|COLM|MASK|SMAP)__/.test(n)).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
   const job={buildCsv:true,name:"Build "+name,store:"Fixture.csv",columns:["ID","Reference Date Normalized","REF_DATE"],expression:buildCsvCore.parse(expr),output:name+".csv",notes:"CSV } comments"};
   const program=core.serialize({main:["CSV "+name],procedures:[{name:"CSV "+name,calls:[job.name]}],subprocedures:[job]});
   await importProgram(program);await certifyRun();assert.equal(typeof get("ds33Notes").oninput,"function");
   get("ds33Notes").oninput({target:{value:"Edited CSV } comment\nmore"}});
   if(name==="Filtered"){get("ds33Expression").oninput({target:{value:"('Dates2024' OR 'ID7') AND NOT 'Both'"}});job.expression=buildCsvCore.parse("('Dates2024' OR 'ID7') AND NOT 'Both'");}
   await get("ds33Run").onclick();assert.match(get("ds30-status").textContent,/Workflow completed/);
   const list=fs.readdirSync(root),csv=fs.readFileSync(path.join(root,name+".csv"),"utf8");
   const expectedCsv="\uFEFFID,Reference Date Normalized,REF_DATE\n"+values.map((v,i)=>want[i]?[String(i+1),expected[i],quote(v)].join(",")+"\n":"").join("");
   assert.equal(csv,expectedCsv);
   for(const [n,h] of keep)assert.equal(sha(fs.readFileSync(path.join(root,n))),h,n+" changed");
   assert.equal(list.filter(n=>!prior.includes(n)&&/^__DS__(SRID|COLM|MASK)__/.test(n)).length,0);
   assert.equal(list.filter(n=>!prior.includes(n)&&n.startsWith("__DS__SMAP__")&&fs.readFileSync(path.join(root,n),"utf8").startsWith("store_alias")).length,0);
   assert(!list.some(n=>n.startsWith("__DS__SCR")));
   const rc=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");assert(rc.includes("RESULT: SUCCESS"));assert(rc.includes("ROWS_EXPORTED: "+want.filter(Boolean).length));assert(rc.includes("ORIGINAL_SOURCE_BYTES_READ: 0"));assert(rc.includes("INTERMEDIATE_MASK_FILES: 0"));assert(rc.includes("OUTPUT_VERIFICATION: PASS"));assert(rc.includes("Edited CSV } comment"));
   const prev=new Set(blobs.keys());get("ds30-result-export").onclick();const exp=[...blobs.entries()].filter(([k,v])=>!prev.has(k)&&v.type.includes("text/plain"));assert.equal(exp.length,1);const exported=core.parse(await exp[0][1].text()).jobs[0];assert.equal(exported.notes,"Edited CSV } comment\nmore");assert.deepEqual(exported.expression,job.expression);
   get("ds30-unload").onclick();
 };
 await runBuild("Filtered","('ID7' OR 'Dates2024') AND NOT 'Both'",validDates.map((v,i)=>Boolean(v||i>=6)&&!(v&&i>=6)));
 await runBuild("Zero","'ID7' AND NOT 'ID7'",values.map(()=>false));
 await runBuild("Unfiltered","",values.map(()=>true));
 // Manual run from the now-unloaded imported editor; inspect executed snapshot.
 get("renameNode").onclick();get("draftName").value="Manual Build CSV";get("nameForm").onsubmit({preventDefault(){}});
 get("ds33Output").oninput({target:{value:"Manual.csv"}});
 get("ds33Expression").oninput({target:{value:"NOT 'ID7'"}});
 await get("ds33Run").onclick();
 assert.match(get("ds30-manual-summary").textContent,/Manual.csv/);
 assert.equal(fs.readFileSync(path.join(root,"Manual.csv"),"utf8").split("\n").length,8);
 const prevManual=new Set(blobs.keys());get("ds30-manual-export").onclick();const exportedManual=[...blobs.entries()].filter(([k,v])=>!prevManual.has(k)&&v.type.includes("text/plain"));assert.equal(exportedManual.length,1);assert.equal(core.parse(await exportedManual[0][1].text()).jobs[0].output,"Manual.csv");
 // No overwrite: repeat the output, expect refusal before WKO save.
 const beforeCollision=fs.readdirSync(root).sort();await get("ds33Run").onclick();assert.deepEqual(fs.readdirSync(root).sort(),beforeCollision);
 assert.match(get("ds33Status").textContent,/already exists/);

 // Build 35: run imported distribution on a derived column and governed filter.
 const frequencyCore=require(process.env.DS_BASELINE_ROOT+"/candidate/cp042-build46-work-order-navigation/./frequency-core.js");
 const freqJob={frequency:true,name:"Frequency of normalized date",store:"Fixture.csv",column:"Reference Date Normalized",output:"Date frequency",expression:buildCsvCore.parse("'ID7' OR 'Dates2024'"),settings:{...frequencyCore.defaults(),png:!!nativeCanvas},notes:"Frequency } comments"};
 const freqProgram=core.serialize({main:["Frequency Analysis"],procedures:[{name:"Frequency Analysis",calls:[freqJob.name]}],subprocedures:[freqJob]});
 assert(core.parse(freqProgram).jobs[0].frequency);const freqBefore=fs.readdirSync(root),freqKeep=new Map(freqBefore.filter(n=>/^__DS__(SRID|COLM|MASK|SMAP)__/.test(n)).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 await importProgram(freqProgram);await certifyRun();
 assert.equal(typeof get("ds35Notes").oninput,"function","native frequency editor not populated");
 get("ds35Notes").oninput({target:{value:"Edited frequency } comment"}});
 await get("ds35Run").onclick();
 console.log("FREQUENCY STATUS",get("ds30-status").textContent,get("ds35Status").textContent);
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 const newFreq=fs.readdirSync(root).filter(n=>!freqBefore.includes(n)&&n.startsWith("__DS__FDS__"));assert.equal(newFreq.length,nativeCanvas?3:2);
 const freqCsv=newFreq.find(n=>n.endsWith(".csv")),freqSvg=newFreq.find(n=>n.endsWith(".svg"));assert(freqCsv&&freqSvg);
 const freqText=fs.readFileSync(path.join(root,freqCsv),"utf8"),eligible=validDates.map((v,i)=>Boolean(v||i>=6));
 const expectedCounts=new Map();expected.forEach((v,i)=>{if(eligible[i])expectedCounts.set(v,(expectedCounts.get(v)||0)+1)});
 let cumulative=0;const total=eligible.filter(Boolean).length;
 const freqExpected="Value,Count,Percentage,Cumulative Count,Cumulative Percentage\n"+[...expectedCounts].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0)).map(([v,c])=>{cumulative+=c;return [quote(v),c,(100*c/total).toFixed(6),cumulative,(100*cumulative/total).toFixed(6)].join(",")+"\n"}).join("");
 assert.equal(freqText,freqExpected);
 assert(fs.readFileSync(path.join(root,freqSvg),"utf8").startsWith("<svg "));
 if(nativeCanvas){const png=newFreq.find(n=>n.endsWith(".png"));assert(png);const b=fs.readFileSync(path.join(root,png));assert.equal(b.readUInt32BE(16),1200);assert.equal(b.readUInt32BE(20),800);console.log("PASS — SVG rasterized to PNG via native canvas shim, verified signature/dimensions");}
 const freqReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");
 for(const v of ["RESULT: SUCCESS","OPERATION: FREQUENCY DISTRIBUTIONS","OUTPUT_VERIFICATION: SHA256_PASS",sha(fs.readFileSync(path.join(root,freqCsv))),sha(fs.readFileSync(path.join(root,freqSvg)))])assert(freqReceipt.includes(v),v);
 for(const name of newFreq)assert(freqReceipt.includes(sha(fs.readFileSync(path.join(root,name)))));
 for(const [name,digest] of freqKeep)assert.equal(sha(fs.readFileSync(path.join(root,name))),digest);
 assert(!fs.readdirSync(root).some(n=>n.startsWith("__DS__SCR")));
 const beforeFreqExport=new Set(blobs.keys());get("ds30-result-export").onclick();const freqExport=[...blobs.entries()].filter(([k,v])=>!beforeFreqExport.has(k)&&v.type.includes("text/plain"));assert.equal(freqExport.length,1);assert.equal(core.parse(await freqExport[0][1].text()).jobs[0].notes,"Edited frequency } comment");
 get("ds30-unload").onclick();
 console.log("PASS — exact governed Build 35 categorical frequency, reusable filters, derived column, CSV/SVG hash readback, workflow and immutable Store");
 // Build 36: governed standalone Trim Whitespace, preserving the original COLs and SRID.
 const trimJob={normalize:true,name:"Trim reference date",store:"Fixture.csv",column:"REF_DATE",output:"Reference Date Trimmed",mode:"trim",arg:"",whitespace:"both",notes:"Unicode trim"};
 const trimProgram=core.serialize({main:["Trim whitespace"],procedures:[{name:"Trim whitespace",calls:[trimJob.name]}],subprocedures:[trimJob]});
 const beforeTrim=fs.readdirSync(root),trimKeep=new Map(beforeTrim.filter(n=>/^__DS__(SRID|COLM|MASK|SMAP)__/.test(n)).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 assert.equal(core.parse(trimProgram).jobs[0].whitespace,"both");
 await importProgram(trimProgram);await certifyRun();
 assert.match(get("content").innerHTML,/Trim Whitespace/);
 await get("ds31Run").onclick();
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 const trimCols=fs.readdirSync(root).filter(n=>!beforeTrim.includes(n)&&n.startsWith("__DS__COLM__"));assert.equal(trimCols.length,1);
 assert.equal(fs.readFileSync(path.join(root,trimCols[0]),"utf8"),"\uFEFFReference Date Trimmed\n"+values.map(v=>quote(v.trim())+"\n").join(""));
 const trimReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");assert(trimReceipt.includes("OPERATION: TRIM WHITESPACE"));assert(trimReceipt.includes("WHITESPACE_POLICY: both"));
 for(const [n,h] of trimKeep)assert.equal(sha(fs.readFileSync(path.join(root,n))),h);
 assert(!fs.readdirSync(root).some(n=>n.startsWith("__DS__SCR")));
 get("ds30-unload").onclick();
 await runMask("Whitespace text",{mode:"TEXT",column:"REF_DATE",op:"EQUALS",a:" 2024 ",whitespace:"both"},values.map(v=>+(v.trim()==="2024")));
 console.log("PASS — Build 36 standalone trim, Unicode boundaries, original COL/SRID immutable, governed receipt, explicit-policy text mask");
 // Open the actual Build 34 preview workspace using the inherited certified Suitcase.
 const beforePreview=new Map(fs.readdirSync(root).sort().map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 const currentMap=fs.readdirSync(root).filter(n=>n.startsWith("__DS__SMAP__")&&fs.readFileSync(path.join(root,n),"utf8").startsWith("store_alias")).sort().at(-1);
 get("ds34Nav").onclick();
 assert.match(get("content").innerHTML,/Preview Data/);
 get("ds34Map").onchange({target:{value:currentMap}});
 assert.equal(get("ds34Run").disabled,false,get("ds34Expression").textContent);
 await get("ds34Run").onclick();
 assert.match(get("ds34Status").textContent,/14 displayed/);
 assert.match(get("content").innerHTML,/Row Number/);
 assert.match(get("content").innerHTML,/data-ds34-cell="0:0"[^>]*>0<\/button>/);
 assert.match(get("content").innerHTML,/data-ds34-cell="13:0"[^>]*>13<\/button>/);
 get("ds34Expr").oninput({target:{value:"'ID7' AND NOT 'Both'"}});
 get("ds34Mode").onchange({target:{value:"last"}});
 await get("ds34Run").onclick();
 assert.match(get("ds34Status").textContent,/displayed · Row Numbers/);
 get("ds34Mode").onchange({target:{value:"range"}});
 get("ds34Expr").oninput({target:{value:""}});
 get("ds34Start").oninput({target:{value:"2"}});
 get("ds34End").oninput({target:{value:"4"}});
 await get("ds34Run").onclick();
 assert.match(get("ds34Status").textContent,/3 displayed · Row Numbers 2–4/);
 assert.match(get("content").innerHTML,/data-ds34-cell="0:0"[^>]*>2<\/button>/);
 assert.match(get("content").innerHTML,/data-ds34-cell="2:0"[^>]*>4<\/button>/);
 assert.deepEqual(fs.readdirSync(root).sort(),[...beforePreview.keys()]);
 for(const [n,h] of beforePreview)assert.equal(sha(fs.readFileSync(path.join(root,n))),h,"Preview changed "+n);
 assert.match(get("perfLog").textContent,/Preview Data/);
 console.log("PASS — composed Build 34 certified preview first/last/range, decoded original Row Number, filters, no filesystem changes");
 // Add a second disposable Store to exercise 500-row pagination and clipboard.
 fs.writeFileSync(path.join(root,"Preview500.csv"),"ID,Text\n"+Array.from({length:500},(_,i)=>i+",value "+i+"\n").join(""));
 // Synthetic governed Store independent of Build CSV's separate operation limits.
 const stamp=new Date().toISOString().replace(/[-:.]/g,""),governed=kind=>"__DS__"+kind+"__"+stamp+"__"+crypto.randomUUID()+".csv";
 const wideRid=governed("SRID"),wideMap=governed("SMAP"),wideHeaders=Array.from({length:500},(_,i)=>"C"+String(i+1).padStart(3,"0"));
 fs.writeFileSync(path.join(root,wideRid),"\uFEFFN=2\nA\nB\n");
 fs.writeFileSync(path.join(root,"Wide500.csv"),wideHeaders.join(",")+"\n"+wideHeaders.map(h=>h+"-0").join(",")+"\n"+wideHeaders.map(h=>h+"-1").join(",")+"\n");
 const wideRows=wideHeaders.map((h,i)=>{const name=governed("COLM");fs.writeFileSync(path.join(root,name),"\uFEFF"+h+"\n"+h+"-0\n"+h+"-1\n");return ["Wide500",wideRid,"RID","Wide500.csv",i+1,h,h,name].join(",")});
 const wideMask=governed("MASK");fs.writeFileSync(path.join(root,wideMask),"\uFEFFMSK\n1\n0\n");
 wideRows.push(["Wide500",wideRid,"RID","Wide500.csv","","","WideMask",wideMask].join(","));
 fs.writeFileSync(path.join(root,wideMap),"store_alias,rid_filename,rid_alias,source_filename,source_column_number,source_header,alias,column_filename\n"+wideRows.join("\n")+"\n");
 const build500=core.serialize({main:["Prepare 500"],procedures:[{name:"Prepare 500",calls:["Materialize 500"]}],subprocedures:[{name:"Materialize 500",source:"Preview500.csv",store:"Preview500",columns:[{ordinal:1,alias:"ID"},{ordinal:2,alias:"Text"}]}]});
 await importProgram(build500);await certifyRun();await get("ds30-run").onclick();assert.match(get("ds30-status").textContent,/Workflow completed/);
 const map500=fs.readdirSync(root).filter(n=>n.startsWith("__DS__SMAP__")&&fs.readFileSync(path.join(root,n),"utf8").includes("Preview500,")).sort().at(-1);assert(map500);
 const before500=new Map(fs.readdirSync(root).sort().map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 get("ds34Nav").onclick();get("ds34Map").onchange({target:{value:map500}});await get("ds34Run").onclick();
 assert.match(get("ds34Status").textContent,/50 displayed · Row Numbers 0–49/);
 await get("ds34Next").onclick();assert.match(get("ds34Status").textContent,/50 displayed · Row Numbers 50–99/);
 await get("ds34Prev").onclick();assert.match(get("ds34Status").textContent,/50 displayed · Row Numbers 0–49/);
 get("ds34Mode").onchange({target:{value:"last"}});get("ds34Size").onchange({target:{value:"250"}});await get("ds34Run").onclick();
 assert.match(get("ds34Status").textContent,/250 displayed · Row Numbers 0–249/);
 await get("ds34Next").onclick();assert.match(get("ds34Status").textContent,/250 displayed · Row Numbers 250–499/);
 let clipboard="";c.navigator.clipboard={writeText:async text=>{clipboard=text}};
 get("ds34Headers").checked=true;await get("ds34CopyPage").onclick();
 assert.match(get("ds34Status").textContent,/Copied selection/);
 assert.equal(clipboard.split("\n").length,251);assert.equal(clipboard.split("\n")[0],"Row Number\tID\tText");
 assert.equal(clipboard.split("\n").at(-1),"499\t499\tvalue 499");
 assert.deepEqual(fs.readdirSync(root).sort(),[...before500.keys()]);
 for(const [n,h] of before500)assert.equal(sha(fs.readFileSync(path.join(root,n))),h,"500-row preview changed "+n);
 console.log("PASS — composed 500-row Store, 50/250 page navigation, copy page exact decimal identities and text, immutable Suitcase");

 // A Store may be wider than the Preview Data selection limit.
 get("ds34Map").onchange({target:{value:wideMap}});
 assert.match(get("content").innerHTML,/100 \/ 100 selected · 501 available/);
 assert.match(get("content").innerHTML,/Select first 100 columns/);
 assert.match(get("content").innerHTML,/First 100 of 500 data columns selected/);
 get("ds34AllArtifacts").onclick();
 assert.match(get("content").innerHTML,/100 \/ 100 selected · 501 available/);
 function searchPreview(q){get("ds34PickerSearch").oninput({target:{value:q,selectionStart:q.length}});}
 function checkPreview(name){const el=get("content").querySelectorAll("[data-ds34-col]").find(x=>x.dataset.ds34Col===name);assert(el,"Missing preview choice "+name);return el;}
 const colName=i=>wideRows[i-1].split(",").at(-1);
 searchPreview("C500");let el=checkPreview(colName(500));assert.equal(el.disabled,true);
 // Even if a disabled UI action is invoked, the selection guard refuses 101.
 el.checked=true;el.onchange();assert.match(get("ds34Status").textContent,/at most 100/);assert.equal(el.checked,false);
 searchPreview("C100");el=checkPreview(colName(100));assert.equal(el.disabled,false);el.checked=false;el.onchange();
 searchPreview("C500");el=checkPreview(colName(500));assert.equal(el.disabled,false);el.checked=true;el.onchange();
 // Filter-only masks do not consume one of the 100 displayed slots.
 get("ds34Expr").oninput({target:{value:"'WideMask' OR NOT 'WideMask'"}});
 await get("ds34Run").onclick();
 assert.match(get("ds34Status").textContent,/2 displayed · Row Numbers 0–1/);
 assert.match(get("content").innerHTML,/data-ds34-cell="0:1"[^>]*>C001-0<\/button>/);
 assert.doesNotMatch(get("content").innerHTML,/data-ds34-cell="0:100"/);
 get("ds34ColJump").value="100";await get("ds34GoCol").onclick();
 assert.match(get("content").innerHTML,/data-ds34-cell="0:100"[^>]*>C500-0<\/button>/);
 assert.doesNotMatch(get("content").innerHTML,/data-ds34-cell="0:1"/);
 await get("ds34CopyVisible").onclick();
 assert.match(get("ds34Status").textContent,/Copied selection/);
 assert(clipboard.split("\n")[0].split("\t").length<32);
 assert(clipboard.split("\n").at(-1).endsWith("C500-1"));
 // A displayed mask does count toward the combined cap.
 searchPreview("WideMask");el=checkPreview(wideMask);assert.equal(el.disabled,true);
 searchPreview("C099");el=checkPreview(colName(99));el.checked=false;el.onchange();
 searchPreview("WideMask");el=checkPreview(wideMask);assert.equal(el.disabled,false);el.checked=true;el.onchange();
 assert.match(get("content").innerHTML,/100 \/ 100 selected · 501 available/);
 await get("ds34Run").onclick();await get("ds34CopyPage").onclick();
 assert.match(get("ds34Status").textContent,/Copied selection/);
 const selected=[...wideHeaders.slice(0,98),"C500"];
 assert.equal(clipboard.split("\n").length,3);
 assert.deepEqual(clipboard.split("\n")[0].split("\t"),["Row Number",...selected,"WideMask"]);
 assert.deepEqual(clipboard.split("\n")[1].split("\t"),["0",...selected.map(h=>h+"-0"),"1"]);
 assert.deepEqual(clipboard.split("\n")[2].split("\t"),["1",...selected.map(h=>h+"-1"),"0"]);
 assert.deepEqual(fs.readdirSync(root).sort(),[...before500.keys()]);
 for(const [n,h] of before500)assert.equal(sha(fs.readFileSync(path.join(root,n))),h,"wide preview changed "+n);
 console.log("PASS — 500-column Store, enforced 100-column/mask cap, selection of C500, independent filter, viewport jump and exact clipboard, immutable Suitcase");

 // Build 37: dictionary as external certified Suitcase dependency, derived COL and receipt.
 const dictionaryText="Original Value,Replacement Value\r\n BLK ,Missing\r\nTXT,\r\nUNK,AMB\r\nAMB,UNK\r\n2024.01.01.00.00.00.000,2024.01.01.00.00.00.000\r\n";
 fs.writeFileSync(path.join(root,"ReplaceDictionary.csv"),dictionaryText);
 fs.writeFileSync(path.join(root,"RawDictionary.csv"),"Original Value,Replacement Value\n,No value\n 2024 ,Year\n");
 fs.writeFileSync(path.join(root,"ConflictingDictionary.csv"),"Original Value,Replacement Value\nA,B\n a ,C\n");
 const repJob={replace:true,name:"Replace normalized dates",store:"Fixture.csv",column:"Reference Date Normalized",dictionary:"ReplaceDictionary.csv",output:"Replaced Date",settings:{whitespace:"both",sensitive:false},fingerprint:null,notes:"Governed replacement"};
 const repProgram=core.serialize({main:["Replace date values"],procedures:[{name:"Replace date values",calls:[repJob.name]}],subprocedures:[repJob]});
 const repBefore=fs.readdirSync(root),repKeep=new Map(repBefore.filter(n=>/^__DS__(SRID|COLM|MASK|SMAP)__/.test(n)).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 await importProgram(repProgram);await certifyRun();
 assert.match(get("content").innerHTML,/Replace Values/);assert.equal(typeof get("ds37Notes").oninput,"function");
 get("ds37Notes").oninput({target:{value:"Edited replace } comment"}});
 await get("ds37Run").onclick();
 console.log("REPLACE STATUS",get("ds30-status").textContent,get("ds37Status").textContent);
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 const repCols=fs.readdirSync(root).filter(n=>!repBefore.includes(n)&&n.startsWith("__DS__COLM__"));assert.equal(repCols.length,1);
 const mapping=new Map([["BLK","Missing"],["TXT",""],["UNK","AMB"],["AMB","UNK"],["2024.01.01.00.00.00.000","2024.01.01.00.00.00.000"]]);
 const replaced=expected.map(v=>mapping.has(v)?mapping.get(v):v);
 assert.equal(fs.readFileSync(path.join(root,repCols[0]),"utf8"),"\uFEFFReplaced Date\n"+replaced.map(v=>quote(v)+"\n").join(""));
 const repReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");
 const matched=expected.filter(v=>mapping.has(v)).length,changed=expected.filter((v,i)=>v!==replaced[i]).length;
 for(const v of ["OPERATION: REPLACE VALUES","DICTIONARY_SHA256: "+sha(Buffer.from(dictionaryText)),"MATCHED_ROWS: "+matched,"UNMATCHED_ROWS: "+(expected.length-matched),"CHANGED_ROWS: "+changed,"OUTPUT_SHA256: "+sha(fs.readFileSync(path.join(root,repCols[0]))),"OUTPUT_VERIFICATION: SHA256_PASS","Edited replace } comment"])assert(repReceipt.includes(v),v);
 for(const [n,h] of repKeep)assert.equal(sha(fs.readFileSync(path.join(root,n))),h);
 const beforeRepExport=new Set(blobs.keys());get("ds30-result-export").onclick();const repExport=[...blobs.entries()].filter(([k,v])=>!beforeRepExport.has(k)&&v.type.includes("text/plain"));assert.equal(repExport.length,1);
 const repExecuted=core.parse(await repExport[0][1].text()).jobs[0];assert.equal(repExecuted.fingerprint,sha(Buffer.from(dictionaryText)));assert.equal(repExecuted.notes,"Edited replace } comment");
 get("ds30-unload").onclick();
 // Raw source column and valid empty field mapping in the native editor.
 const rawRep={...repJob,name:"Replace raw reference dates",column:"REF_DATE",dictionary:"RawDictionary.csv",output:"Replaced Raw Date",settings:{whitespace:"both",sensitive:true},fingerprint:null};
 await importProgram(core.serialize({main:["Raw dictionary"],procedures:[{name:"Raw dictionary",calls:[rawRep.name]}],subprocedures:[rawRep]}));await certifyRun();
 get("ds30-unload").onclick(); // keep the populated native Work Order, run manually
 const rawBefore=fs.readdirSync(root);await get("ds37Run").onclick();
 assert.match(get("ds37Status").textContent,/2 matched · 12 unmatched · 2 changed · Receipt committed/);
 const rawCols=fs.readdirSync(root).filter(n=>!rawBefore.includes(n)&&n.startsWith("__DS__COLM__"));assert.equal(rawCols.length,1);
 assert.equal(fs.readFileSync(path.join(root,rawCols[0]),"utf8"),"\uFEFFReplaced Raw Date\n"+values.map(v=>quote(v.trim()===""?"No value":v.trim()==="2024"?"Year":v)+"\n").join(""));
 assert.match(get("ds30-manual-summary").textContent,/Replaced Raw Date/);
 const beforeRawExport=new Set(blobs.keys());get("ds30-manual-export").onclick();const rawExport=[...blobs.entries()].filter(([k,v])=>!beforeRawExport.has(k)&&v.type.includes("text/plain"));assert.equal(rawExport.length,1);
 assert.equal(core.parse(await rawExport[0][1].text()).jobs[0].fingerprint,sha(fs.readFileSync(path.join(root,"RawDictionary.csv"))));
 const badRep={...repJob,name:"Conflicting replacement",dictionary:"ConflictingDictionary.csv",output:"Refused output"};
 await importProgram(core.serialize({main:["Bad dictionary"],procedures:[{name:"Bad dictionary",calls:[badRep.name]}],subprocedures:[badRep]}));await certifyRun();
 const beforeReject=fs.readdirSync(root).sort();await get("ds37Run").onclick();assert.match(get("ds30-status").textContent,/Conflicting duplicate/);assert.deepEqual(fs.readdirSync(root).sort(),beforeReject);
 get("ds30-unload").onclick();
 console.log("PASS — Build 37 governed derived-column replacement, simultaneous swaps and empty output, pinned dictionary, matched/unmatched/changed counts, immutable row artifacts, workflow export and conflict refusal");
 // Build 38: merge physical source and derived COLs in a user-selected order.
 const mergeJob={shape:"merge",name:"Merge verified columns",store:"Fixture.csv",columns:["ID","Replaced Raw Date"],outputs:["Merged ID Date"],settings:{separator:" | ",whitespace:"both",skipEmpty:true},notes:"Merge test"};
 const mergeProgram=core.serialize({main:["Merge master"],procedures:[{name:"Merge master",calls:[mergeJob.name]}],subprocedures:[mergeJob]});
 const mergeBefore=fs.readdirSync(root),mergeKeep=new Map(mergeBefore.filter(n=>/^__DS__(SRID|COLM|MASK|SMAP)__/.test(n)).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 await importProgram(mergeProgram);await certifyRun();
 assert.match(get("content").innerHTML,/Merge Columns/);
 get("ds38Notes").oninput({target:{value:"Edited merge comment"}});
 await get("ds38Preview").onclick();
 assert.match(get("ds38Sample").innerHTML||get("content").innerHTML,/Merged ID Date/);
 get("ds38Down0").onclick(); // reverse source order
 await get("ds38Run").onclick();
 console.log("MERGE STATUS",get("ds30-status").textContent,get("ds38Status").textContent);
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 const mergeCols=fs.readdirSync(root).filter(n=>!mergeBefore.includes(n)&&n.startsWith("__DS__COLM__"));assert.equal(mergeCols.length,1);
 const rawReplaced=values.map(v=>v.trim()===""?"No value":v.trim()==="2024"?"Year":v);
 assert.equal(fs.readFileSync(path.join(root,mergeCols[0]),"utf8"),"\uFEFFMerged ID Date\n"+rawReplaced.map((v,i)=>quote(v.trim()+" | "+(i+1))+"\n").join(""));
 const mergeReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");assert.match(mergeReceipt,/OPERATION: MERGE COLUMNS/);assert(mergeReceipt.includes("Edited merge comment"));assert(mergeReceipt.includes(sha(fs.readFileSync(path.join(root,mergeCols[0])))));
 for(const [n,h] of mergeKeep)assert.equal(sha(fs.readFileSync(path.join(root,n))),h);
 const beforeMergeExport=new Set(blobs.keys());get("ds30-result-export").onclick();const mergeExport=[...blobs.entries()].filter(([k,v])=>!beforeMergeExport.has(k)&&v.type.includes("text/plain"));assert.equal(mergeExport.length,1);
 const mergeExecuted=core.parse(await mergeExport[0][1].text()).jobs[0];assert.deepEqual(mergeExecuted.columns,["Replaced Raw Date","ID"]);assert.equal(mergeExecuted.notes,"Edited merge comment");get("ds30-unload").onclick();
 console.log("PASS — Build 38 governed merge, source and derived inputs, order, preview, Receipt, immutable original row artifacts and imported/exported workflow");
 // Build 39: divide a governed Build 38 merged column. Analysis and preview read only.
 const splitJob={shape:"split",name:"Split merged address",store:"Fixture.csv",columns:["Merged ID Date"],outputs:["Split Reference Date","Split Identifier","Unused Extra"],settings:{method:"all",delimiter:" | ",quotes:false,whitespace:"both",overflow:"remainder"},notes:"Split test"};
 const splitProgram=core.serialize({main:["Split master"],procedures:[{name:"Split master",calls:[splitJob.name]}],subprocedures:[splitJob]});
 const splitBefore=fs.readdirSync(root),splitKeep=new Map(splitBefore.filter(n=>/^__DS__(SRID|COLM|MASK|SMAP)__/.test(n)).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 await importProgram(splitProgram);await certifyRun();assert.match(get("content").innerHTML,/Split Columns/);
 const preAnalysis=fs.readdirSync(root).sort();await get("ds39Analyze").onclick();
 assert.deepEqual(fs.readdirSync(root).sort(),preAnalysis);assert.match(get("content").innerHTML,/2 maximum required columns/);
 get("ds39UseWidth").onclick();await get("ds38Preview").onclick();assert.deepEqual(fs.readdirSync(root).sort(),preAnalysis);
 get("ds38Notes").oninput({target:{value:"Edited split comment"}});
 await get("ds38Run").onclick();
 console.log("SPLIT STATUS",get("ds30-status").textContent,get("ds38Status").textContent);
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 const splitCols=fs.readdirSync(root).filter(n=>!splitBefore.includes(n)&&n.startsWith("__DS__COLM__"));assert.equal(splitCols.length,2);
 const splitFiles=splitCols.map(n=>[n,fs.readFileSync(path.join(root,n),"utf8")]);
 assert(splitFiles.some(([,v])=>v==="\uFEFFSplit Reference Date\n"+rawReplaced.map(v=>quote(v.trim())+"\n").join("")));
 assert(splitFiles.some(([,v])=>v==="\uFEFFSplit Identifier\n"+rawReplaced.map((v,i)=>(i+1)+"\n").join("")));
 const splitMaps=fs.readdirSync(root).filter(n=>!splitBefore.includes(n)&&n.startsWith("__DS__SMAP__")&&fs.readFileSync(path.join(root,n),"utf8").startsWith("store_alias"));assert.equal(splitMaps.length,1);
 const splitMapText=fs.readFileSync(path.join(root,splitMaps[0]),"utf8");for(const n of splitCols)assert(splitMapText.includes(n));
 const splitReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");assert.match(splitReceipt,/OPERATION: SPLIT COLUMNS/);assert(splitReceipt.includes("Edited split comment"));for(const n of splitCols)assert(splitReceipt.includes(sha(fs.readFileSync(path.join(root,n)))));
 for(const [n,h] of splitKeep)assert.equal(sha(fs.readFileSync(path.join(root,n))),h);
 const beforeSplitExport=new Set(blobs.keys());get("ds30-result-export").onclick();const splitExport=[...blobs.entries()].filter(([k,v])=>!beforeSplitExport.has(k)&&v.type.includes("text/plain"));assert.equal(splitExport.length,1);
 const splitExecuted=core.parse(await splitExport[0][1].text()).jobs[0];assert.deepEqual(splitExecuted.outputs,["Split Reference Date","Split Identifier"]);assert.equal(splitExecuted.notes,"Edited split comment");get("ds30-unload").onclick();
 // Reject excess values: governed output artifacts and successful receipts must not appear.
 const rejectSplit={...splitJob,name:"Reject excess split",columns:["REF_DATE"],outputs:["Rejected Part 1","Rejected Part 2"],settings:{method:"all",delimiter:" ",quotes:false,whitespace:"preserve",overflow:"reject"}};
 await importProgram(core.serialize({main:["Reject split master"],procedures:[{name:"Reject split master",calls:[rejectSplit.name]}],subprocedures:[rejectSplit]}));await certifyRun();
 const artifactNames=()=>fs.readdirSync(root).filter(n=>/^__DS__(SRID|COLM|MASK|RCPT)__/.test(n)||n.startsWith("__DS__SMAP__")&&fs.readFileSync(path.join(root,n),"utf8").startsWith("store_alias")).sort();
 const beforeSplitReject=artifactNames();await get("ds38Run").onclick();assert.match(get("ds30-status").textContent,/Too many split values/);assert.deepEqual(artifactNames(),beforeSplitReject);assert(!fs.readdirSync(root).some(n=>/^__DS__SCRT__/.test(n)));get("ds30-unload").onclick();
 // 100 governed output columns: one successor map, one receipt and canonical empty padding.
 const wideSplit={...splitJob,name:"Wide split",columns:["ID"],outputs:Array.from({length:100},(_,i)=>"Wide Part "+(i+1)),settings:{method:"all",delimiter:"-",quotes:false,whitespace:"preserve",overflow:"remainder"}};
 await importProgram(core.serialize({main:["Wide split master"],procedures:[{name:"Wide split master",calls:[wideSplit.name]}],subprocedures:[wideSplit]}));await certifyRun();
 const wideBefore=artifactNames();get("ds30-unload").onclick();await get("ds38Run").onclick();assert.match(get("ds38Status").textContent,/14 rows · 100 new governed columns · Receipt committed/);
 const wideAdded=artifactNames().filter(n=>!wideBefore.includes(n));assert.equal(wideAdded.filter(n=>n.startsWith("__DS__COLM__")).length,100);assert.equal(wideAdded.filter(n=>n.startsWith("__DS__SMAP__")).length,1);assert.equal(wideAdded.filter(n=>n.startsWith("__DS__RCPT__")).length,1);
 const wideTexts=wideAdded.filter(n=>n.startsWith("__DS__COLM__")).map(n=>fs.readFileSync(path.join(root,n),"utf8"));assert(wideTexts.includes("\uFEFFWide Part 1\n"+rawReplaced.map((_,i)=>(i+1)+"\n").join("")));for(let i=2;i<=100;i++)assert(wideTexts.includes("\uFEFFWide Part "+i+"\n"+'""\n'.repeat(14)));
 assert.match(get("ds30-manual-summary").textContent,/Wide Part 100/);
 console.log("PASS — Build 39 governed split, read-only full width analysis and preview, exact 2 COL outputs with one successor SMAP and Receipt, overflow rejection cleanup, 100 governed COL outputs, manual and imported workflow integration, immutable originals");
 // Build 40: derived source, explicit selection, read-only preview, edited literal, governed receipt.
 const textJob={shape:"text",name:"Replace date punctuation",store:"Fixture.csv",columns:["Split Reference Date"],outputs:["Clean Date Text"],settings:{find:"-",replacement:"/",occurrence:"all",sensitive:true,whitespace:"both"},notes:"Text test"};
 const textProgram=core.serialize({main:["Replace text master"],procedures:[{name:"Replace text master",calls:[textJob.name]}],subprocedures:[textJob]});
 const textBefore=artifactNames(),textKeep=new Map(textBefore.map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 await importProgram(textProgram);await certifyRun();assert.match(get("content").innerHTML,/Replace Text/);assert.match(get("content").innerHTML,/id="ds40Column"/);
 assert.equal(typeof get("ds40Column").onchange,"function");assert.equal(typeof get("ds40Find").oninput,"function");
 get("ds40Find").oninput({target:{value:""}});assert.equal(get("ds38Run").disabled,true);
 get("ds40Find").oninput({target:{value:"-"}});get("ds40Replacement").oninput({target:{value:"."}});get("ds38Notes").oninput({target:{value:"Edited literal text comment"}});
 const previewBefore=fs.readdirSync(root).sort();await get("ds38Preview").onclick();assert.deepEqual(fs.readdirSync(root).sort(),previewBefore);
 assert.match(get("content").innerHTML,/Clean Date Text/);
 await get("ds38Run").onclick();console.log("TEXT STATUS",get("ds30-status").textContent,get("ds38Status").textContent);
 assert.match(get("ds30-status").textContent,/Workflow completed/);
 const textAdded=artifactNames().filter(n=>!textBefore.includes(n)),textCols=textAdded.filter(n=>n.startsWith("__DS__COLM__"));assert.equal(textCols.length,1);assert.equal(textAdded.filter(n=>n.startsWith("__DS__SMAP__")).length,1);assert.equal(textAdded.filter(n=>n.startsWith("__DS__RCPT__")).length,1);
 const textSource=rawReplaced.map(v=>v.trim()),textOut=textSource.map(v=>v.replaceAll("-",".")),textMatches=textSource.filter(v=>v.includes("-")).length,textCount=textSource.reduce((n,v)=>n+v.split("-").length-1,0);
 assert.equal(fs.readFileSync(path.join(root,textCols[0]),"utf8"),"\uFEFFClean Date Text\n"+textOut.map(v=>quote(v)+"\n").join(""));
 const textReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");for(const field of ["OPERATION: REPLACE TEXT","MATCHED_ROWS: "+textMatches,"UNMATCHED_ROWS: "+(textSource.length-textMatches),"REPLACEMENT_OCCURRENCES: "+textCount,"CHANGED_ROWS: "+textMatches,"UNCHANGED_ROWS: "+(textSource.length-textMatches),"Edited literal text comment",sha(fs.readFileSync(path.join(root,textCols[0]))),sha(fs.readFileSync(path.join(root,splitFiles.find(([,v])=>v.startsWith("\uFEFFSplit Reference Date\n"))[0]))),"OUTPUT_VERIFICATION: SHA256_PASS"])assert(textReceipt.includes(field),field);
 for(const [n,h] of textKeep)assert.equal(sha(fs.readFileSync(path.join(root,n))),h);
 const prevTextExport=new Set(blobs.keys());get("ds30-result-export").onclick();const textExport=[...blobs.entries()].filter(([k,v])=>!prevTextExport.has(k)&&v.type.includes("text/plain"));assert.equal(textExport.length,1);
 const textExecuted=core.parse(await textExport[0][1].text()).jobs[0];assert.deepEqual(textExecuted.columns,["Split Reference Date"]);assert.equal(textExecuted.settings.replacement,".");assert.equal(textExecuted.notes,"Edited literal text comment");get("ds30-unload").onclick();
 // Manual native selection is mandatory; select physical source ID instead of imported derived COL.
 const manualText={...textJob,name:"Manually select source",outputs:["Draft replacement"]};
 await importProgram(core.serialize({main:["Manual text master"],procedures:[{name:"Manual text master",calls:[manualText.name]}],subprocedures:[manualText]}));await certifyRun();get("ds30-unload").onclick();
 get("ds40Column").onchange({target:{value:""}});assert.equal(get("ds38Run").disabled,true);
 const idCol=cols.find(n=>fs.readFileSync(path.join(root,n),"utf8").startsWith("\uFEFFID\n"));assert(idCol);
 get("ds40Column").onchange({target:{value:idCol}});assert.match(get("content").innerHTML,/ID_ReplacedText/);
 get("ds40Find").oninput({target:{value:"1"}});get("ds40Replacement").oninput({target:{value:""}});get("ds40Occurrence").onchange({target:{value:"last"}});
 get("ds38Alias0").oninput({target:{value:"ID Removed Digit"}});const manualTextBefore=artifactNames();await get("ds38Run").onclick();assert.match(get("ds38Status").textContent,/14 rows.*Receipt committed/);
 const manualTextAdded=artifactNames().filter(n=>!manualTextBefore.includes(n)),manualTextCol=manualTextAdded.find(n=>n.startsWith("__DS__COLM__"));assert(manualTextCol);
 const manualTextOut=Array.from({length:14},(_,i)=>String(i+1)).map(v=>{const x=v.lastIndexOf("1");return x<0?v:v.slice(0,x)+v.slice(x+1)});
 assert.equal(fs.readFileSync(path.join(root,manualTextCol),"utf8"),"\uFEFFID Removed Digit\n"+manualTextOut.map(v=>quote(v)+"\n").join(""));
 const manualTextBlobs=new Set(blobs.keys());get("ds30-manual-export").onclick();const exp=[...blobs.entries()].filter(([k,v])=>!manualTextBlobs.has(k)&&v.type.includes("text/plain"));assert.equal(exp.length,1);const manualTextExported=core.parse(await exp[0][1].text()).jobs[0];assert.deepEqual(manualTextExported.columns,["ID"]);assert.equal(manualTextExported.settings.occurrence,"last");assert.equal(manualTextExported.settings.replacement,"");
 console.log("PASS — Build 40 explicit source/derived COL selection, required nonempty Find, bounded read-only preview, exact output, one successor SMAP, Receipt statistics and hashes, unchanged historical artifacts, editable and executed workflows");

 // Build 41: governed numeric profile with all chart output types when rasterizer is available.
 const describeCore=require(process.env.DS_BASELINE_ROOT+"/candidate/cp042-build46-work-order-navigation/./describe-core.js");
 const describeJob={describe:true,name:"Describe ID statistics",store:"Fixture.csv",column:"ID",output:"ID profile",expression:null,settings:describeCore.config({mode:"numeric",png:!!nativeCanvas,binMode:"count",bins:4,percentiles:[0,25,50,100],hist:{title:"ID histogram",width:800,height:600},box:{title:"ID distribution",orientation:"horizontal",width:700,height:500}}),notes:"Full ID profile"};
 const describeProgram=core.serialize({main:["Describe master"],procedures:[{name:"Describe master",calls:[describeJob.name]}],subprocedures:[describeJob]});
 const describeBefore=fs.readdirSync(root).sort(),describeKeep=new Map(describeBefore.filter(n=>/^__DS__(SRID|COLM|MASK|SMAP|FDS|RCPT)__/.test(n)).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 await importProgram(describeProgram);await certifyRun();assert.match(get("content").innerHTML,/Describe Column/);
 assert.match(get("content").innerHTML,/id="ds41Column"/);get("ds41Notes").oninput({target:{value:"Edited profile comment"}});
 await get("ds41Run").onclick();console.log("DESCRIBE STATUS",get("ds30-status").textContent,get("ds41Status").textContent);assert.match(get("ds30-status").textContent,/Workflow completed/);
 const dAdded=fs.readdirSync(root).filter(n=>!describeBefore.includes(n)&&n.startsWith("__DS__DSC__"));assert.equal(dAdded.length,nativeCanvas?5:3);
 const report=fs.readFileSync(path.join(root,dAdded.find(n=>n.endsWith(".csv"))),"utf8");assert.match(report,/"Numeric","Median \/ Q2","7.5","OK"/);assert.match(report,/"General","Distinct nonmissing text values","14","OK"/);
 const dReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");for(const field of ["OPERATION: DESCRIBE COLUMN","DESCRIBE_WASM_SHA256:","Edited profile comment","OUTPUT_VERIFICATION: SHA256_PASS",...dAdded.map(n=>sha(fs.readFileSync(path.join(root,n))))])assert(dReceipt.includes(field),field);
 for(const [n,h]of describeKeep)assert.equal(sha(fs.readFileSync(path.join(root,n))),h,n);
 const newData=fs.readdirSync(root).filter(n=>!describeBefore.includes(n)&&/^__DS__(SRID|COLM|MASK)__/.test(n));assert.equal(newData.length,0);
 const newStoreMaps=fs.readdirSync(root).filter(n=>!describeBefore.includes(n)&&n.startsWith("__DS__SMAP__")&&fs.readFileSync(path.join(root,n),"utf8").startsWith("store_alias"));assert.equal(newStoreMaps.length,0);
 if(nativeCanvas){for(const n of dAdded.filter(n=>n.endsWith(".png"))){const b=fs.readFileSync(path.join(root,n));assert.equal(b.readUInt32BE(16),n.includes("HISTOGRAM")?800:700);assert.equal(b.readUInt32BE(20),n.includes("HISTOGRAM")?600:500)}}
 const ds41Blobs=new Set(blobs.keys());get("ds30-result-export").onclick();const desExp=[...blobs.entries()].filter(([k,v])=>!ds41Blobs.has(k)&&v.type.includes("text/plain"));assert.equal(desExp.length,1);const desExecuted=core.parse(await desExp[0][1].text()).jobs[0];assert.equal(desExecuted.describe,true);assert.equal(desExecuted.notes,"Edited profile comment");
 get("ds30-unload").onclick();
 const groupedJob={...describeJob,name:"Grouped ID statistics",output:"Grouped ID profile",grouping:{columns:["REF_DATE","ID"],whitespace:"both",maxGroups:20,chartLimit:4},notes:"Grouped profile evidence"};
 const groupedProgram=core.serialize({main:["Group master"],procedures:[{name:"Group master",calls:[groupedJob.name]}],subprocedures:[groupedJob]});
 const groupedBefore=fs.readdirSync(root).sort();
 await importProgram(groupedProgram);await certifyRun();assert.match(get("content").innerHTML,/Group By/);
 get("ds41Notes").oninput({target:{value:"Edited grouped profile comment"}});
 await get("ds41Run").onclick();console.log("GROUPED STATUS",get("ds30-status").textContent,get("ds41Status").textContent);assert.match(get("ds30-status").textContent,/Workflow completed/);
 const gAdded=fs.readdirSync(root).filter(n=>!groupedBefore.includes(n)&&n.startsWith("__DS__DSC__"));assert.equal(gAdded.length,nativeCanvas?5:3);
 const groupedReport=fs.readFileSync(path.join(root,gAdded.find(n=>n.endsWith(".csv"))),"utf8");assert.match(groupedReport,/"Group ID","Group 1: REF_DATE","Group 2: ID"/);assert.match(groupedReport,/"Run","Group count","14","OK"/);
 const gReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");for(const field of ["GROUP_COUNT: 14","GROUP_WASM_SHA256:","Edited grouped profile comment","OUTPUT_VERIFICATION: SHA256_PASS",...gAdded.map(n=>sha(fs.readFileSync(path.join(root,n))))])assert(gReceipt.includes(field),field);
 const gBlobs=new Set(blobs.keys());get("ds30-result-export").onclick();const gExp=[...blobs.entries()].filter(([k,v])=>!gBlobs.has(k)&&v.type.includes("text/plain"));assert.equal(gExp.length,1);const gExecuted=core.parse(await gExp[0][1].text()).jobs[0];assert.deepEqual(gExecuted.grouping,groupedJob.grouping);assert.equal(gExecuted.notes,"Edited grouped profile comment");
 assert.equal(fs.readdirSync(root).filter(n=>!groupedBefore.includes(n)&&/^__DS__(SRID|COLM|MASK)__/.test(n)).length,0);
 get("ds30-unload").onclick();console.log("PASS — Build 44 Group By GUI, composed worker, exact CSV, chart hashes and Receipt, exported workflow and no new data columns");

 { // Build 45, imported executable program referencing source and existing derived COL.
 const calcCore=require("./calc-core.js"),calcSource="// Original imported program\nLET x: NUMBER = NUMBER(COL('ID'));\nIF IS_MISSING(COL('Clean Date Text')) { RETURN x; }\nFOR j IN [1,2] { x=x+j; }\nRETURN x + ROW_NUMBER();";
 const calcSettings={...calcCore.defaults(),program:calcSource,outputType:"NUMBER",blankIsMissing:false};
 const calcJob={shape:"calc",name:"Governed calculated score",store:"Fixture.csv",columns:["ID","Clean Date Text"],outputs:["Calculated Score"],settings:calcSettings,notes:"Calculated source plus derived"};
 const calcWorkflow=core.serialize({main:["Calc master"],procedures:[{name:"Calc master",calls:[calcJob.name]}],subprocedures:[calcJob]});
 await importProgram(calcWorkflow);await certifyRun();assert.match(get("content").innerHTML,/Create Calculated Column/);assert.equal(get("ds45Program").value,calcSource);
 const snapshotBefore=fs.readdirSync(root).sort(),immutable=new Map(snapshotBefore.map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 await get("ds38Preview").onclick();assert.match(get("content").innerHTML,/Calculated Score/);assert.deepEqual(fs.readdirSync(root).sort(),snapshotBefore);
 get("ds45Program").value=calcSource.replace("x + ROW_NUMBER()","x + ROW_NUMBER() + 10");get("ds45Program").oninput();
 get("ds45Notes").oninput({target:{value:"Edited program and comments"}});
 await get("ds38Run").onclick();console.log("CALC STATUS",get("ds30-status").textContent,get("ds38Status").textContent);assert.match(get("ds30-status").textContent,/Workflow completed/);
 const calcAdded=fs.readdirSync(root).filter(n=>!snapshotBefore.includes(n)),calcCols=calcAdded.filter(n=>n.startsWith("__DS__COLM__")),calcMaps=calcAdded.filter(n=>n.startsWith("__DS__SMAP__")&&fs.readFileSync(path.join(root,n),"utf8").startsWith("store_alias"));
 assert.equal(calcCols.length,1);assert.equal(calcMaps.length,1);assert.equal(fs.readFileSync(path.join(root,calcCols[0]),"utf8"),"\uFEFFCalculated Score\n"+Array.from({length:14},(_,i)=>String(2*i+14)+"\n").join(""));
 const calcReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");for(const field of ["OPERATION: CALCULATE COLUMN","DS_CALC_MODE: ROW","MISSING_RESULT_ROWS: 0","ROW_ERRORS_WRITTEN_BLANK: 0","Edited program and comments","OUTPUT_VERIFICATION: SHA256_PASS",sha(fs.readFileSync(path.join(root,calcCols[0]))),sha(Buffer.from(calcSource.replace("x + ROW_NUMBER()","x + ROW_NUMBER() + 10")))])assert(calcReceipt.includes(field),field);
 for(const [n,h] of immutable)assert.equal(sha(fs.readFileSync(path.join(root,n))),h,n);
 const calcBlobs=new Set(blobs.keys());get("ds30-result-export").onclick();const calcExp=[...blobs.entries()].filter(([k,v])=>!calcBlobs.has(k)&&v.type.includes("text/plain"));assert.equal(calcExp.length,1);
 const calcExecuted=core.parse(await calcExp[0][1].text()).jobs[0];assert.equal(calcExecuted.settings.program,calcSource.replace("x + ROW_NUMBER()","x + ROW_NUMBER() + 10"));assert.equal(calcExecuted.notes,"Edited program and comments");
 get("ds30-unload").onclick();
 // Qualify all four generated letter-case programs in the composed governed engine.
 for(const [mode,expectedValue] of [["UPPER","NOT APPLICABLE"],["LOWER","not applicable"],["SENTENCE_CASE","Not applicable"],["TITLE_CASE","Not Applicable"]]){
  const alias="Case "+mode, caseProgram=require("./letter-case-ui.js").program(mode,"REF_DATE");
  const j={...calcJob,name:alias,columns:["REF_DATE"],outputs:[alias],settings:{...calcSettings,outputType:"TEXT",program:caseProgram}};
  await importProgram(core.serialize({main:["Case master"],procedures:[{name:"Case master",calls:[j.name]}],subprocedures:[j]}));await certifyRun();
  const pre=artifactNames(),immutable=new Map(pre.map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
  await get("ds38Run").onclick();assert.match(get("ds30-status").textContent,/Workflow completed/);
  const added=artifactNames().filter(n=>!pre.includes(n)),cols=added.filter(n=>n.startsWith("__DS__COLM__"));assert.equal(cols.length,1);
  assert(fs.readFileSync(path.join(root,cols[0]),"utf8").includes("\n"+expectedValue+"\n"),mode);
  const receipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");assert(receipt.includes("OPERATION: CALCULATE COLUMN"));assert(receipt.includes("OUTPUT_VERIFICATION: SHA256_PASS"));assert(receipt.includes(sha(Buffer.from(caseProgram))));
  for(const [n,h] of immutable)assert.equal(sha(fs.readFileSync(path.join(root,n))),h,n);
  assert.equal(added.filter(n=>n.startsWith("__DS__SMAP__")).length,1);get("ds30-unload").onclick();
 }
 console.log("PASS — all four letter-case functions: composed governed calculation, verified output, program hash, immutable original artifacts and successor SMAP");
 // Manual row calculation, including refusal and no staged files.
 const serializeCalc=j=>core.serialize({main:["Manual calc master"],procedures:[{name:"Manual calc master",calls:[j.name]}],subprocedures:[j]});
 const refuseJob={...calcJob,name:"Refused calculation",columns:[],outputs:["Refused Calc"],settings:{...calcSettings,program:"RETURN 1/0;"}};await importProgram(serializeCalc(refuseJob));await certifyRun();get("ds30-unload").onclick();
 const beforeRefuse=artifactNames();await get("ds38Run").onclick();assert.match(get("ds38Status").textContent,/Division by zero/);
 assert.deepEqual(artifactNames(),beforeRefuse);assert(!fs.readdirSync(root).some(n=>/^__DS__SCRT?__/.test(n)));
 const manualJob={...refuseJob,name:"Manual row number",outputs:["Manual Row Number"],settings:{...calcSettings,program:"RETURN ROW_NUMBER();"}};await importProgram(serializeCalc(manualJob));await certifyRun();get("ds30-unload").onclick();
 const manualBefore=artifactNames();await get("ds38Run").onclick();assert.match(get("ds38Status").textContent,/14 rows.*Receipt committed/);
 const manualCol=artifactNames().filter(n=>!manualBefore.includes(n)&&n.startsWith("__DS__COLM__"));assert.equal(manualCol.length,1);assert.equal(fs.readFileSync(path.join(root,manualCol[0]),"utf8"),"\uFEFFManual Row Number\n"+Array.from({length:14},(_,i)=>i+"\n").join(""));
 // Date provenance is certified before validation, preview, or publication.
 get("ds30-unload").onclick();
 const dateJob={...calcJob,name:"Governed date offset",columns:["Reference Date Normalized"],outputs:["Verified Date Year"],settings:{...calcSettings,program:'LET d: DATETIME = COL("Reference Date Normalized"); RETURN YEAR(d);',missingMarkers:["TXT","UNK","AMB"]}};
 const dateRun=async(job,method)=>{await importProgram(serializeCalc(job));await certifyRun();const prior=artifactNames();await get("ds45Validate").onclick();assert.match(get("ds38Status").textContent,/Validated syntax and 1 governed DATETIME/);assert.deepEqual(artifactNames(),prior);await get("ds38Preview").onclick();assert.deepEqual(artifactNames(),prior);await get("ds38Run").onclick();assert.match(get("ds30-status").textContent,/Workflow completed/);const result=artifactNames().filter(n=>!prior.includes(n)&&n.startsWith("__DS__COLM__"));assert.equal(result.length,1);assert.equal(fs.readFileSync(path.join(root,result[0]),"utf8"),"\uFEFF"+job.outputs[0]+"\n"+expected.map(v=>v.length===23?v.slice(0,4):'""').join("\n")+"\n");const r=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");assert(r.includes("DATETIME_PROVENANCE:")&&r.includes(method));get("ds30-unload").onclick();return r};
 const dateReceipt=await dateRun(dateJob,"receipt-sha256");
 assert(dateReceipt.includes(sha(fs.readFileSync(path.join(root,added[0])))));
 // Reproduce the earlier legitimate dotted normalizer receipt format in disposable test data.
 const legacyReceiptName=fs.readdirSync(root).find(n=>n.startsWith("__DS__RCPT__")&&fs.readFileSync(path.join(root,n),"utf8").includes('OUTPUT_COL_ALIAS: "Manual Normalized"'));
 assert(legacyReceiptName);const legacyReceiptPath=path.join(root,legacyReceiptName),legacyText=fs.readFileSync(legacyReceiptPath,"utf8");assert.match(legacyText,/OUTPUT_SHA256:/);fs.writeFileSync(legacyReceiptPath,legacyText.replace(/^OUTPUT_(SHA256|VERIFICATION):.*\n/gm,""));
 const legacyJob={...dateJob,name:"Legacy verified date",columns:["Manual Normalized"],outputs:["Legacy Verified Year"],settings:{...dateJob.settings,program:dateJob.settings.program.replace("Reference Date Normalized","Manual Normalized")}};
 await dateRun(legacyJob,"legacy-normalization-replay");
 const rawJob={...dateJob,name:"Date-like plain text",columns:[],outputs:["Plain Date Lookalike"],settings:{...dateJob.settings,program:"RETURN '2024.01.01.00.00.00.000';",outputType:"TEXT"}};
 await importProgram(serializeCalc(rawJob));await certifyRun();await get("ds38Run").onclick();assert.match(get("ds30-status").textContent,/Workflow completed/);get("ds30-unload").onclick();
 const rawReject={...dateJob,name:"Refuse text date",columns:["Plain Date Lookalike"],outputs:["Refused Lookalike"],settings:{...dateJob.settings,program:dateJob.settings.program.replace("Reference Date Normalized","Plain Date Lookalike"),errorPolicy:"blank"}};
 await importProgram(serializeCalc(rawReject));await certifyRun(false);const priorReject=artifactNames();assert.match(get("ds30-status").textContent,/DATETIME|date|type/i);assert.deepEqual(artifactNames(),priorReject);get("ds30-unload").onclick();
 const legacyCol=fs.readdirSync(root).find(n=>n.startsWith("__DS__COLM__")&&fs.readFileSync(path.join(root,n),"utf8").startsWith("\uFEFFManual Normalized\n"));assert(legacyCol);
 const legacyPath=path.join(root,legacyCol),legacyBytes=fs.readFileSync(legacyPath,"utf8");fs.writeFileSync(legacyPath,legacyBytes.replace("2024.01.01","2025.01.01"));
 await importProgram(serializeCalc({...legacyJob,name:"Refuse tampered legacy date",outputs:["Tampered Legacy Year"]}));await certifyRun(false);assert.match(get("ds30-status").textContent,/legacy|DATETIME|replay/i);get("ds30-unload").onclick();fs.writeFileSync(legacyPath,legacyBytes);
 console.log("PASS — governed DATETIME binding, read-only validation and preview, exact year COL with exception markers, SHA-256 Receipt and legacy deterministic replay, raw lookalike and tamper refusal");
 console.log("PASS — Build 45 composed editor, source and derived bindings, read-only preview, nested program execution, exact COL bytes, successor SMAP, program/output hashes, refusal cleanup, manual constant calculation and executed workflow source");
 // Build 63: actual disk-backed materialization of projection and hierarchy vector CSV columns.
 const vecText='V,Encoding,Count,Kind\n12.50|~|__DS_NULL__|~|13.1,VECTOR,3,NUMBER\n2|~|4,VECTOR,2,INTEGER\nscalar|~|literal,TEXT,"",""\n__DS_EMPTY_STRING__|~|x,VECTOR,2,STRING\n',vecFile="VectorTree.csv";
 fs.writeFileSync(path.join(root,vecFile),vecText);
 const buildVec=core.serialize({main:["Prepare vectors"],procedures:[{name:"Prepare vectors",calls:["Materialize vectors"]}],subprocedures:[{name:"Materialize vectors",source:vecFile,store:vecFile,columns:["V","Encoding","Count","Kind"].map((alias,i)=>({ordinal:i+1,alias})),notes:"Synthetic hierarchy vector fixture"}]});
 await importProgram(buildVec);await certifyRun();await get("ds30-run").onclick();assert.match(get("ds30-status").textContent,/Workflow completed/);get("ds30-unload").onclick();
 const V=require("./vector-core.js").core,job={shape:"vector",name:"Expand hierarchy vectors",store:vecFile,columns:["V","Encoding","Count","Kind"],outputs:["First position","Third position"],settings:{...V.defaults(),declared:true,mode:"hierarchy",positions:[1,3]},notes:"Verified hierarchy metadata"};
 const vectorProgram=j=>core.serialize({main:["Vector master"],procedures:[{name:"Vector master",calls:[j.name]}],subprocedures:[j]});
 await importProgram(vectorProgram(job));await certifyRun();assert.match(get("content").innerHTML,/Expand Vector into Columns/);
 const beforeVector=artifactNames(),preserveVector=new Map(beforeVector.filter(n=>!n.startsWith("__DS__RCPT__")).map(n=>[n,sha(fs.readFileSync(path.join(root,n)))]));
 const noWrite=fs.readdirSync(root).sort();await get("ds61Analyze").onclick();assert.match(get("ds38Status").textContent,/4 rows analyzed/);await get("ds38Preview").onclick();assert.deepEqual(fs.readdirSync(root).sort(),noWrite);
 await get("ds38Run").onclick();assert.match(get("ds30-status").textContent,/Workflow completed/);const vAdded=artifactNames().filter(n=>!beforeVector.includes(n)),vCols=vAdded.filter(n=>n.startsWith("__DS__COLM__"));assert.equal(vCols.length,2);
 const content=vCols.map(n=>fs.readFileSync(path.join(root,n),"utf8"));assert(content.includes("\ufeffFirst position\n12.50\n2\n__DS_MISSING__\n\"\"\n".replace("\\ufeff","\ufeff")));assert(content.includes("\ufeffThird position\n13.1\n__DS_MISSING__\n__DS_MISSING__\n__DS_MISSING__\n".replace("\\ufeff","\ufeff")));
 const vReceipt=fs.readFileSync(path.join(root,get("ds30-result-receipt").textContent),"utf8");for(const phrase of ["OPERATION: EXPAND VECTOR INTO COLUMNS","VECTOR_CORE_SHA256: "+sha(fs.readFileSync(path.join(__dirname,"vector-core.js"))),"VECTOR_ROWS: 3","NON_VECTOR_ROWS: 1","ROWS_PROCESSED: 4","OUTPUT_VERIFICATION: SHA256_PASS"])assert(vReceipt.includes(phrase),phrase);
 for(const [n,h] of preserveVector)assert.equal(sha(fs.readFileSync(path.join(root,n))),h);assert.equal(vAdded.filter(n=>n.startsWith("__DS__SMAP__")).length,1);
 const vb=new Set(blobs.keys());get("ds30-result-export").onclick();const vx=[...blobs.entries()].filter(([k,v])=>!vb.has(k)&&v.type.includes("text/plain"));assert.equal(vx.length,1);assert.deepEqual(core.parse(await vx[0][1].text()).jobs[0].settings,V.config(job.settings));get("ds30-unload").onclick();
 const rejected={...job,name:"Refuse short vectors",outputs:["Bad first","Bad third"],settings:{...job.settings,short:"reject"}};await importProgram(vectorProgram(rejected));await certifyRun();const preReject=artifactNames();await get("ds38Run").onclick();assert.match(get("ds30-status").textContent,/shorter than selected position/);assert.deepEqual(artifactNames(),preReject);assert(!fs.readdirSync(root).some(n=>/^__DS__SCRT?__/.test(n)));get("ds30-unload").onclick();
 console.log("PASS — Build 63 actual governed hierarchy expansion, exact derived COL bytes, unchanged SRID/source, successor SMAP, linked Receipt and workflow replay/export, analysis/preview read-only, refusal cleanup");

 }
 console.log("PASS — Build 41 exact numeric report and governed histogram/box plots, workflow execution and edited comment, output hashes, immutable source COL/SRID/MASK/Store SMAP");
 console.log("PASS — nested multi-mask, zero matches and unfiltered CSV; reordered source + derived columns, UTF-8/quotes/multiline, original inputs immutable, no intermediate masks, Receipt and workflow snapshot");
 console.log("PASS — numeric, datetime and combined masks; one new MASK each, immutable SRID/COLM/SMAP/history, comments round-trip, receipt retained");
 console.log("PASS — actual composed candidate, synthetic mixed-date CSV, 14 rows; original SRID/COL/SMAP unchanged; one normalized COL and successor SMAP, retained receipt, no scratch");
 let linked=0;for(const name of fs.readdirSync(root).filter(n=>n.startsWith("__DS__RCPT__"))){
 const receipt=fs.readFileSync(path.join(root,name),"utf8"),read=k=>JSON.parse(receipt.split("\n").find(l=>l.startsWith(k+": ")).slice(k.length+2));
 const certificate=read("DS47_CERTIFICATE_FILENAME");assert.equal(read("DS47_CERTIFIER_ID"),"Analyst001");assert.equal(sha(fs.readFileSync(path.join(root,certificate))),read("DS47_CERTIFICATE_SHA256"));linked++;
 }
 assert(linked>20);console.log("PASS — "+linked+" governed receipts link to exact retained certificate SHA-256 and declared Certifier ID");
 console.log("Evidence directory:",root);
 for(const w of allWorkers)w.terminate();process.exit(0);
})().catch(e=>{console.error(e.stack);console.log("STATUS",get("ds30-status").textContent,"SUITCASE",get("suitcaseBadge").textContent,"LOG",get("log").textContent);console.log("FILES",fs.readdirSync(root));process.exit(1)});
