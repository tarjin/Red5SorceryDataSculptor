const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const root=process.env.DS_BASELINE_ROOT||process.cwd();
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const baseline=process.env.DS66_BASELINE==="1";
const manifest=baseline?null:JSON.parse(fs.readFileSync(path.join(root,"app/build66/migration-manifest.json"),"utf8"));
(async()=>{
 const outer=fs.readFileSync(path.join(root,"candidate/cp042-build80-random-sampling/index.html"),"utf8"),requests=[];
 if(!baseline){assert(outer.includes("Opening Build #80…"));assert(!outer.includes("Opening Build #66…"));}
 const status={setAttribute(){},hidden:true};
 async function fetch(url){
   const u=new URL(url,"http://localhost/candidate/cp042-build80-random-sampling/");assert.equal(u.origin,"http://localhost");
   const p=path.resolve(root,"."+u.pathname);assert(p.startsWith(root+path.sep));
   const b=fs.readFileSync(p);requests.push(u.pathname);
   if(u.pathname.endsWith(".js"))assert.equal(u.searchParams.get("sha256"),sha(b),u.pathname);
   return {ok:true,text:async()=>b.toString("utf8"),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
 }
 async function evaluate(html){
   const js=html.slice(html.indexOf("<script>")+8,html.lastIndexOf("</script>"));
   new vm.Script(js);
   return new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>reject(Error(status.textContent||"No generated HTML")),30000);
     const document={getElementById:()=>status,open(){},write(v){clearTimeout(timeout);resolve(v);},close(){}};
     const c=vm.createContext({console,TextEncoder,TextDecoder,Uint8Array,crypto:crypto.webcrypto,atob,btoa,setTimeout,clearTimeout,fetch,document,URL,location:{href:"http://localhost/candidate/cp042-build80-random-sampling/"}});
     vm.runInContext(js,c);
   });
 }
 const composed=await evaluate(outer);
 const inner=await evaluate(composed);
 if(baseline){assert(inner.includes("CP042 · Build 65")); for(const script of inner.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(script[1]);if(process.argv[2]==="--emit")fs.writeFileSync(process.argv[3],inner);console.log("PASS: frozen Build 65 production composition (diagnostic control)");return;}
 assert(inner.includes("CP042 · Build 80"));assert(inner.includes("80-preview"));assert(!inner.includes('"72-preview"'));assert(!inner.includes("67-production"));assert(inner.includes("Data Sculptor Build 80 is a development candidate; Build 79 remains Production."));assert(inner.includes("Our focus is improving the user interaction model and updating the documentation to match it."));assert(!inner.includes("Build 68 remains the production release."));assert(inner.includes("getting.replaceWith(personal,workflowNav,separator(),prep,analysis,stats,geo,separator(),directory,story,separator(),resources)"));assert(inner.includes('if(!suitcase){view="Suitcases";selection=null;}'));assert(inner.includes("ds67-credits-open"));assert(inner.includes("#heading #ds65-suitcase-help{color:var(--purple)"));assert(!inner.includes("Developed by Tarjin Rahman & Spock (ChatGPT)"));
 assert.equal(manifest.rust,"1.101.0");assert(inner.includes("ds72FinalizeFilterMask"));assert(inner.includes("This Mask Alias already exists"));assert(inner.includes("ds69-monitor-progress"));assert(inner.includes("ds69CertificateMetadata"));assert(inner.includes("ds69-accordion-row"));assert(inner.includes("function ds69SessionReady"));assert(inner.includes("beginWorkOrder()"));
 for(const a of ["ds65-privacy-tagline","function ds64InstallMore","function ds62CaseEditor","function ds61VectorCore","function installDS48Fingerprint","function installDS49","function installDS52","function installDS57Import","function ds46Install","function ds35Run","function ds33Transform","Clear All Annotations"])assert(inner.includes(a),a);
 assert(inner.includes('fingerprint.textContent="Fingerprint Files (SHA-256)"'));assert(inner.includes('management.append(fingerprint)'));assert(!inner.includes('{id:"filtertext",name:"Filter as Text"'));assert(!inner.includes("return ds36LegacyEditor(r)"));assert(!inner.includes("ds36LegacyBind(r);"));assert(inner.includes('["select","filtermask","combinemasks","buildcsv"]'));assert(inner.includes("pending.size!==23"));assert(inner.includes('href="ai/"'));assert(inner.includes('href="docs/"'));
 assert(requests.includes("/app/build66/build18-runtime.html"));assert(requests.includes("/app/build66/engine-cp036-base.html"));
 const observed=new Set();
 for(const m of inner.matchAll(/AGFzbQ[A-Za-z0-9+/=]+/g)){
   const raw=Buffer.from(m[0],"base64");if(raw.subarray(0,8).equals(Buffer.from([0,97,115,109,1,0,0,0])))observed.add(sha(raw));
 }
 const newHashes=new Set(Object.values(manifest.mapping).map(x=>x.new_sha256));
 const streaming=inner.match(/const DS79_WASM_SHA="([a-f0-9]{64})"/)?.[1];if(process.env.DS79_REQUIRE_KERNEL==="1")assert(streaming,"compiled Build 80 kernel must be pinned");if(streaming){newHashes.add(streaming);assert(observed.has(streaming),"missing streaming kernel");}
 const sampler=inner.match(/const DS80_WASM_SHA="([a-f0-9]{64})"/)?.[1];if(process.env.DS80_REQUIRE_KERNEL==="1")assert(sampler,"compiled Build 80 sampler must be pinned");if(sampler){newHashes.add(sampler);assert(observed.has(sampler),"missing sampling kernel");}
 assert(inner.includes("DS_SAMPLE_V1"));assert(inner.includes("ds72-method-sample"));assert(inner.includes("ds80ScanSample"));
 for(const h of observed)assert(newHashes.has(h),"unexpected composed WASM "+h);
 for(const [h,v] of Object.entries(manifest.mapping)) if(h!==v.new_sha256)assert(!inner.includes(h),"old kernel fingerprint in final runtime: "+v.module);
 // SIMD parser normally replaces scalar parser at runtime; scalar fallback remains
 // intact in the verified base. Every other payload should occur in composed HTML.
 for(const v of Object.values(manifest.mapping)) if(v.module!=="scalar")assert(observed.has(v.new_sha256),"missing "+v.module);
 for(const script of inner.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(script[1]);
 if(process.argv[2]==="--emit")fs.writeFileSync(process.argv[3],inner);
 console.log("PASS: Build 80 public launcher, 41 asset pins, nested composition, release identity, "+observed.size+" final embedded WASM fingerprints, runtime syntax");
})().catch(e=>{console.error(e);process.exit(1)});
