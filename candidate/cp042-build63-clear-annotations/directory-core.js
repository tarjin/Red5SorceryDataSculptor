/* DS-DIRECTORY — metadata only; no source-content reads. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.DS51=api})(globalThis,function(){
"use strict";
const columns=[["description1","Description 1"],["description2","Description 2"],["highlight","Highlight Colour"],["text","Text Colour"],["tags","Tags"]];
const blank=()=>({description1:"",description2:"",highlight:"",text:"",tags:[]});
const fail=m=>{throw Error(m)};
function colour(value){
 const s=String(value??"").trim();if(!s)return "";
 if(/^#?[0-9a-f]{6}$/i.test(s))return "#"+s.replace(/^#/,"").toUpperCase();
 const inner=/^rgb\(\s*(.*?)\s*\)$/i.exec(s);const rgb=/^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})$/.exec(inner?inner[1]:s);
 if(rgb&&rgb.slice(1).every(n=>Number(n)<=255))return "#"+rgb.slice(1).map(n=>Number(n).toString(16).padStart(2,"0")).join("").toUpperCase();
 fail("Use six HEX digits or three RGB components from 0 to 255.");
}
function metadata(x={}){
 const o=blank();for(const k of ["description1","description2"]){if(typeof(x[k]??"")!=="string"||(x[k]??"").length>4096)fail("Descriptions may contain up to 4096 characters");o[k]=x[k]??""}
 o.highlight=colour(x.highlight);o.text=colour(x.text);
 const tags=Array.isArray(x.tags)?x.tags:String(x.tags??"").split(",");
 if(tags.some(t=>typeof t!=="string"||t.length>128)||tags.length>64)fail("Use up to 64 tags, each at most 128 characters");
 o.tags=[...new Set(tags.map(t=>t.trim()).filter(Boolean))];return o;
}
const observed=f=>({name:f.name,size:f.size,modified:f.modified});
const equal=(a,b)=>a&&b&&a.name===b.name&&a.size===b.size&&a.modified===b.modified;
function get(map,f){const x=map.get(f.name);return equal(x,f)?x.metadata:blank()}
const has=x=>columns.some(([k])=>k==="tags"?x.tags.length:!!x[k]);
const val=(x,k)=>k==="tags"?x.tags.join(", "):x[k];
const search=(x,q)=>columns.some(([k])=>val(x,k).toLowerCase().includes(q));
// Reset only the current annotation draft. Preserve lineage, inventory and view settings.
function clearAnnotations(state){return {...state,map:new Map(),dirty:true}}
function record(files,map,visible,prior,identity,certificate,receipt){
 if(files.length>30000)fail("Directory limit is 30,000 files");
 return {schema:1,identity,receipt,certificate,prior:prior||null,visible:columns.map(([k])=>visible.has(k)),files:files.map(f=>({...observed(f),metadata:get(map,f)}))};
}
function parse(raw,identity){
 if(typeof raw!=="string"||raw.length>64*1024*1024)fail("SDIR exceeds report limit");
 const match=/<script type="application\/json" id="ds51-directory-data">([^<]*)<\/script>/.exec(raw);
 if(!match)fail("Missing SDIR manifest");
 const x=JSON.parse(match[1]);
 if(x.schema!==1||x.identity!==identity||!Array.isArray(x.files)||x.files.length>30000||!Array.isArray(x.visible)||x.visible.length!==5||x.visible.some(v=>typeof v!=="boolean")||typeof x.receipt!=="string")fail("Invalid SDIR manifest");
 const map=new Map();
 for(const f of x.files){
  if(typeof f.name!=="string"||!f.name||f.name.length>1024||/[\\/\x00]/.test(f.name)||map.has(f.name)||!Number.isSafeInteger(f.size)||f.size<0||!Number.isFinite(f.modified)||!f.metadata)fail("Invalid SDIR file binding");
  map.set(f.name,{...observed(f),metadata:metadata(f.metadata)});
 }
 return {manifest:x,map,visible:new Set(columns.filter((_,i)=>x.visible[i]).map(([k])=>k))};
}
// Canonical UTC order is independent of filesystem modification time. Tied valid publications are ambiguous.
const sdirId=(n,identify)=>/^__DS__SDIR__\d{8}T\d{9}Z__[a-f0-9-]{36}\.html$/.test(n)&&identify(n)?.cls==="SDIR"?identify(n):null;
async function latest(files,identify,verify,{maxAttempts=32,maxBytes=256*1024*1024}={}){
 const candidates=files.map(f=>({file:f,id:sdirId(f.name,identify)})).filter(x=>x.id).sort((a,b)=>b.id.ms-a.id.ms||a.file.name.localeCompare(b.file.name));
 let attempts=0,bytes=0,exhausted=false;const rejected=[];
 const charge=n=>{if(!Number.isSafeInteger(n)||n<0||bytes+n>maxBytes){exhausted=true;throw Error("Automatic SDIR byte limit reached")}bytes+=n};
 for(let i=0;i<candidates.length;){
  const stamp=candidates[i].id.ms,valid=[];
  while(i<candidates.length&&candidates[i].id.ms===stamp){
   if(attempts>=maxAttempts)return {kind:"limit",rejected,attempts,bytes};
   const {file}=candidates[i++];attempts++;
   try{const parsed=await verify(file.name,charge);valid.push({filename:file.name,parsed})}
   catch(e){if(exhausted)return {kind:"limit",rejected,attempts,bytes};rejected.push({filename:file.name,reason:String(e?.message||e)})}
  }
  if(valid.length>1)return {kind:"ambiguous",names:valid.map(x=>x.filename),rejected,attempts,bytes};
  if(valid.length===1)return {kind:"loaded",...valid[0],rejected,attempts,bytes};
 }
 return {kind:"none",rejected,attempts,bytes};
}
function reconcile(parsed,files){
 const observed=new Map(files.map(f=>[f.name,f])),map=new Map();let skipped=0,newFiles=0;
 for(const [n,x] of parsed.map){if(!has(x.metadata))continue;if(equal(observed.get(n),x))map.set(n,x);else skipped++}
 for(const f of files)if(!parsed.map.has(f.name))newFiles++;
 return {map,visible:new Set(parsed.visible),skipped,newFiles};
}
// One observed root filename; never use paths, URL schemes or arbitrary executable targets.
function localFileHref(name){
 if(typeof name!=="string"||!name||name.length>1024||/[\\/:*?"<>|\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(name)||/[ .]$/.test(name)||name==="."||name==="..")return null;
 const stem=name.split(".")[0].trimEnd();
 if(/^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³]|CONIN\$|CONOUT\$)$/i.test(stem))return null;
 if(!/\.(?:html?|pdf|txt|log|md|csv|tsv|json|xml|png|jpe?g|gif|webp|bmp|tiff?|docx|xlsx|pptx|odt|ods|odp|dsworkflow|dscalc|zip|parquet|arrow|feather)$/i.test(name))return null;
 try{return "./"+encodeURIComponent(name)}catch{return null}
}
const json=x=>JSON.stringify(x).replace(/[<>&]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"));
const escape=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
return {columns,blank,colour,metadata,observed,equal,get,has,val,search,clearAnnotations,record,parse,sdirId,latest,reconcile,json,escape,localFileHref};
});
