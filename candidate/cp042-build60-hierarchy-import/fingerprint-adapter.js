/* Read-only Suitcase view integration. No Work Order, writes, receipt, or network access. */
const wasmBytes = Uint8Array.from(atob(wasmBase64), c=>c.charCodeAt(0));
const checkedKernel = async () => {
  const actual=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",wasmBytes)),b=>b.toString(16).padStart(2,"0")).join("");
  if(actual!==wasmSha256)throw Error("DS-FINGERPRINT Rust/WASM asset digest mismatch");
  return wasmBytes;
};
if(typeof module!=="undefined" && module.exports)module.exports={createRustHasher,listSuitcaseFiles,fingerprintSelected,fingerprintCSV,wasmBytes,wasmSha256};
if(typeof HTMLElement!=="function" || !(document.querySelector(".layout") instanceof HTMLElement))return;
const nav=document.querySelector('[data-view="DS-HEADERS"]');
if(!nav)throw Error("DS-FINGERPRINT navigation anchor unavailable");
const button=document.createElement("button");button.className="nav";button.dataset.view="DS-FINGERPRINT";button.textContent="DS-FINGERPRINT";
button.type="button";button.onclick=()=>navigate("DS-FINGERPRINT");nav.insertAdjacentElement("afterend",button);
const style=document.createElement("style");
style.textContent=`
#ds48-panel{min-width:0;overflow-wrap:anywhere}
#ds48-panel h2{font-size:16px;margin:0 0 10px}
#ds48-panel section>div:first-of-type{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
#ds48-panel section>div:nth-of-type(2){max-height:45vh;overflow:auto;overscroll-behavior:contain;padding:8px;border:1px solid var(--line);border-radius:6px}
#ds48-panel section>div:nth-of-type(2)>div{padding:4px 0}
#ds48-panel label{display:flex;gap:8px;align-items:flex-start;font-size:13px;overflow-wrap:anywhere;min-width:0}
#ds48-panel input[type=checkbox]{width:auto;flex:none}
#ds48-panel progress{width:min(100%,560px);accent-color:var(--purple)}
#ds48-panel p[role=status]{white-space:pre-wrap;overflow-wrap:anywhere}
`;
document.head.append(style);
let mounted=null,target=null,panel=null,generation=0;
function dispose(){++generation;mounted?.destroy();mounted=null;target=null;panel=null;}
const available=()=>!!suitcase&&!certBusy&&!activeMat&&!activeUtf8&&!cp031SavingProcedure&&!cp040Dirty(cp040Context);
const oldRenderContent=renderContent;
renderContent=function(...args){
 if(view!=="DS-FINGERPRINT"){dispose();return oldRenderContent(...args)}
 document.querySelector(".workhead").hidden=false;
 $("crumb").textContent="Personal Suitcase / DS-FINGERPRINT";$("heading").textContent="DS-FINGERPRINT";$("viewstatus").textContent="Read-only file fingerprints";
 if(target===suitcase&&panel?.isConnected&&available())return;
 dispose();const root=$("content");
 root.replaceChildren();
 const wrapper=document.createElement("div");wrapper.className="section";const body=document.createElement("div");body.className="sectionbody";wrapper.append(body);root.append(wrapper);
 panel=body;body.id="ds48-panel";
 if(!available()){
   const p=document.createElement("p");p.textContent="Choose and certify your Personal Suitcase before fingerprinting files.";body.append(p);
   const choose=document.createElement("button");choose.type="button";choose.className="primary";choose.textContent="Choose Suitcase";choose.onclick=()=>$("chooseSuitcase").click();body.append(choose);return;
 }
 target=suitcase;const captured=target,version=generation;
 const help=document.createElement("p");help.className="small muted";help.textContent="The output is a two-column Fingerprint.csv download. Save it in the Personal Suitcase yourself if you want it available for a future Data Story. No selected file is written or modified.";body.append(help);
 const loading=document.createElement("p");loading.setAttribute("role","status");loading.textContent="Checking the fingerprint engine…";body.append(loading);
 checkedKernel().then(bytes=>{
   if(generation!==version||view!=="DS-FINGERPRINT"||suitcase!==captured||!body.isConnected)return;
   loading.remove();
   mounted=mountFingerprintPanel(body,{getDirectory:()=>view==="DS-FINGERPRINT"&&suitcase===captured&&available()?captured.handle:null,wasmBytes:bytes});
 }).catch(e=>{if(generation===version)loading.textContent="Fingerprint engine unavailable: "+e.message});
};
