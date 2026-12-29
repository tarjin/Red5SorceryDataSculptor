/* Build 81 — immutable, browser-local build provenance; no network or filesystem access. */
(function installDS81(root){
"use strict";
const heading="Data Sculptor Build Details";
const esc=v=>String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const string=(v,max=250)=>{if(typeof v!=="string"||!v.length||v.length>max||/[\u0000-\u001f\u007f]/.test(v))throw Error("Invalid build detail");return v;};
const keys=(v,list)=>{if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length!==list.length||!list.every(k=>Object.hasOwn(v,k)))throw Error("Invalid build details schema");};
function validate(m){
 keys(m,["schemaVersion","build","generatedUtc","sourceRevision","architecture","rust","target","retainedKernel","dependencies"]);
 if(m.schemaVersion!==1||!Number.isSafeInteger(m.build)||m.build<1||typeof m.sourceRevision!=="string"||!/^[a-f0-9]{40}$/.test(m.sourceRevision)||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(m.generatedUtc)||new Date(m.generatedUtc).toISOString()!==m.generatedUtc)throw Error("Invalid build identity");
 keys(m.retainedKernel,["component","compiler","compilerVersion","sha256"]);
 const k=m.retainedKernel;
 if(typeof k.sha256!=="string"||!/^[a-f0-9]{64}$/.test(k.sha256))throw Error("Invalid retained kernel fingerprint");
 if(!Array.isArray(m.dependencies)||m.dependencies.length>100)throw Error("Invalid dependency inventory");
 const seen=new Set(),dependencies=m.dependencies.map(d=>{keys(d,["component","version","licence"]);const component=string(d.component);if(seen.has(component))throw Error("Duplicate component");seen.add(component);return {component,version:string(d.version),licence:string(d.licence)};});
 return {schemaVersion:1,build:m.build,generatedUtc:m.generatedUtc,sourceRevision:m.sourceRevision,architecture:string(m.architecture),rust:string(m.rust),target:string(m.target),retainedKernel:{component:string(k.component),compiler:string(k.compiler),compilerVersion:string(k.compilerVersion),sha256:k.sha256},dependencies};
}
function section(manifest,includeHeading=true){
 const m=validate(manifest),k=m.retainedKernel;
 const rows=[["Build",m.build],["Build date (UTC)",m.generatedUtc],["Source revision",m.sourceRevision],["Architecture",m.architecture],["Rust compiler",m.rust],["Compilation target",m.target]];
 const tr=([a,b])=>'<tr><th scope="row">'+esc(a)+'</th><td>'+esc(b)+'</td></tr>';
 const deps=m.dependencies.map(d=>'<tr><td>'+esc(d.component)+'</td><td>'+esc(d.version)+'</td><td>'+esc(d.licence)+'</td></tr>').join("");
 return '<section aria-label="'+heading+'">'+(includeHeading?'<h2>'+heading+'</h2>':'')+'<h3>Build Information</h3><table><tbody>'+rows.map(tr).join("")+'</tbody></table><h3>Software Dependencies</h3><table><thead><tr><th scope="col">Component</th><th scope="col">Version</th><th scope="col">Licence</th></tr></thead><tbody>'+deps+'</tbody></table><h3>Retained Kernel Provenance</h3><table><tbody>'+[[ "Component",k.component],["Compiler",k.compiler],["Compiler version",k.compilerVersion],["SHA-256",k.sha256]].map(tr).join("")+'</tbody></table><p class="muted">Build-time snapshot of the bundled software. Retained analytical kernels were not recompiled for this release.</p>'+(includeHeading?'<p class="muted">Developed by Tarjin Rahman &amp; Spock (ChatGPT)</p><p class="muted">🇨🇦 Proudly Canadian</p>':"")+'</section>';
}
function html(manifest){
 return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+heading+' · Red5Sorcery</title><style>:root{color-scheme:dark;--bg:#0b0910;--panel:#17131f;--line:#514060;--text:#eee8f4;--muted:#bdafcd;--purple:#c4a0ff}*{box-sizing:border-box}body{background:var(--bg);color:var(--text);font:15px/1.55 "Segoe UI",system-ui,sans-serif;margin:0;padding:24px}main{max-width:980px;margin:auto;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:28px}header{border-bottom:2px solid var(--purple);padding-bottom:15px}.brand{color:var(--purple);font-size:21px;font-weight:750;margin:0}.muted{color:var(--muted)}h1{font-size:clamp(24px,4vw,34px);line-height:1.2;margin:20px 0 16px}h3{font-size:18px;color:var(--purple);margin:20px 0 8px}p{margin:8px 0}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{padding:8px 10px;border-bottom:1px solid #352942;vertical-align:top;text-align:left;overflow-wrap:anywhere}th{width:34%;color:var(--muted)}footer{border-top:1px solid var(--line);padding-top:16px;margin-top:20px}footer p{margin:3px 0}.canada{color:var(--purple)}@media(max-width:550px){body{padding:8px}main{padding:16px}th,td{padding:6px 4px}}@media print{:root{color-scheme:light;--bg:#fff;--panel:#fff;--text:#21192c;--muted:#483956;--purple:#593d86;--line:#ccc}body{padding:0}main{border:0;padding:0}tr{break-inside:avoid}}</style></head><body><main><header><p class="brand">Red5Sorcery Data Sculptor</p><p class="muted">Sovereign by design.</p></header><h1>'+heading+'</h1>'+section(manifest,false)+'<footer><p>Developed by Tarjin Rahman &amp; Spock (ChatGPT)</p><p class="canada">🇨🇦 Proudly Canadian</p></footer></main></body></html>';
}
const snapshot=validate(__DS81_MANIFEST__);
Object.freeze(snapshot.retainedKernel);snapshot.dependencies.forEach(Object.freeze);Object.freeze(snapshot.dependencies);Object.freeze(snapshot);
function attach(dialog){
 const source=html(snapshot),frame=dialog.querySelector("iframe");
 frame.srcdoc=source;
 dialog.querySelector("[data-ds81-download]").onclick=()=>{
  const url=URL.createObjectURL(new Blob([source],{type:"text/html;charset=utf-8"})),a=document.createElement("a");
  a.href=url;a.download="Data_Sculptor_Build_"+snapshot.build+"_Details.html";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 };
}
Object.defineProperty(root,"DS81BuildDetails",{value:Object.freeze({current:snapshot,validate,section,html,attach}),writable:false,configurable:false});
})(globalThis);
