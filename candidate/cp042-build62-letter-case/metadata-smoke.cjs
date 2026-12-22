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
const source=html.slice(html.indexOf("<script>")+8,html.lastIndexOf("</script>")).replace("globalThis.DS47UI={","globalThis.__metadataQA={operation,loadMetadata,currentSource,model};globalThis.DS47UI={");
console.log("Suitcase:",root);
(async()=>{
 vm.runInContext(source,c,{filename:"composed-build47.js"});
 const headers=Array.from({length:16384},(_,i)=>"C"+(i+1));
 fs.writeFileSync(path.join(root,"Wide.csv"),headers.join(",")+"\n");
 await vm.runInContext("authorizeSuitcase()",c);
 get("cp040Purpose").oninput({target:{value:"Build 47 metadata fixture"}});
 get("ds47Certifier").oninput({target:{value:"Analyst001"}});
 await get("cp040Certify").onclick();
 const target=vm.runInContext("suitcase",c);assert(target);
 const file=await(await dir.getFileHandle("Wide.csv")).getFile();
 const q={name:file.name,size:file.size,modified:file.lastModified,headers,chosen:[],edits:{}};
 const D=c.DS47,qa=c.__metadataQA;
 const result=await qa.operation(target,q,"DICTIONARY IMPORT","DICT","json",async(source,filename,record)=>new TextEncoder().encode(JSON.stringify({version:1,filename,source,prior:null,certificateId:record.certificateId,rows:[{ordinal:16384,definition:"Last column",usageNotes:"Use as needed"}]})+"\n"));
 const retained=await qa.loadMetadata(target,q);assert.equal(retained.map.get(16384).definition,"Last column");assert.equal(retained.ref.filename,result.filename);
 const exported=await qa.operation(target,q,"DICTIONARY EXPORT","HINV","csv",async()=>new TextEncoder().encode([...D.dictionaryRecords(headers,retained.map)].join("")));
 const rows=D.parseDictionary(fs.readFileSync(path.join(root,exported.filename),"utf8"),{cellByteLimit:16777216});assert.equal(rows.length,16384);assert.equal(rows[16383].definition,"Last column");
 assert.match(fs.readFileSync(path.join(root,exported.receipt),"utf8"),/DS47_CERTIFIER_ID: "Analyst001"/);
 const cert=target.certificate;const cerPath=path.join(root,cert),original=fs.readFileSync(cerPath);fs.appendFileSync(cerPath,"tampered");
 await assert.rejects(c.DS47UI.verify(dir),/changed/);fs.writeFileSync(cerPath,original);
 console.log("PASS — full-width dictionary version publication and reload, 16,384-row export, linked receipt, active certificate tamper refusal");
 for(const w of allWorkers)w.terminate();
})().catch(e=>{console.error(e.stack);process.exitCode=1});
