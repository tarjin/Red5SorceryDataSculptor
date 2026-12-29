/* Generate the candidate from immutable Build 80 inputs and the Build 81 source revision. */
"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{execFileSync}=require("node:child_process");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),json=p=>JSON.parse(read(p));
const exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error("Build 81 anchor mismatch: "+a.slice(0,100));return s.replace(a,()=>b);};
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");
const out=path.join(root,"candidate/cp042-build81-build-details");
const sourceRevision=process.env.DS81_SOURCE_REVISION||execFileSync("git",["rev-parse","HEAD"],{cwd:root,encoding:"utf8"}).trim();
const generatedUtc=process.env.DS81_GENERATED_UTC||new Date().toISOString();
if(!/^[a-f0-9]{40}$/.test(sourceRevision)||new Date(generatedUtc).toISOString()!==generatedUtc)throw Error("Invalid generation provenance");
const launcher=read("app/index.html"),migration=json("app/build66/migration-manifest.json");
const vendor=read("app/parquet-vendor.js");
const vendorPin=launcher.match(/\["parquet-vendor\.js","([a-f0-9]{64})"\]/)?.[1];
if(sha(vendor)!==vendorPin)throw Error("Parquet bundle does not match runtime pin");
const retained=Object.values(migration.mapping).find(x=>x.module==="clang-simd");
if(!retained||retained.identity!=="non-Rust retained byte-for-byte")throw Error("Retained kernel provenance missing");
const build79=read(".github/workflows/build79-preview.yml"),build80=read(".github/workflows/build80-preview.yml");
const target=build79.match(/rustup toolchain install [\d.]+ --profile minimal --target (wasm32-unknown-unknown)/)?.[1];
if(!target||!build79.includes("rustup override set "+migration.rust)||!build80.includes("exact Rust "+migration.rust))throw Error("Rust compiler metadata does not match retained build evidence");
const bundled=fs.readdirSync(path.join(root,"app/vendor"),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort();
const deps=bundled.map(name=>{
 const p=json("app/vendor/"+name+"/package.json");
 if(p.name!==name||!p.version||!p.license||!vendor.split("\n")[0].includes(p.version)||!vendor.includes('"'+name+'/'))throw Error("Unverified bundled dependency "+name);
 return {component:p.name,version:p.version,licence:p.license};
});
if(!deps.length)throw Error("Bundled dependency inventory missing");
const manifest={schemaVersion:1,build:81,generatedUtc,sourceRevision,architecture:"Rust / WebAssembly / JavaScript",rust:migration.rust,target,retainedKernel:{component:retained.module,compiler:"Clang",compilerVersion:"Not recorded in retained build evidence",sha256:retained.new_sha256},dependencies:deps};
const helper=exact(read("release81-preview/build-details.js"),"__DS81_MANIFEST__",JSON.stringify(manifest));
const nav=read("app/navigation-ui.js"),gov=read("app/build80/governance-ui.js"),story=read("app/build80/datastory-core.js");
const credits='<button type="button" id="ds67-credits-open">Credits</button>';
const event='more.querySelector("#ds67-credits-open").onclick=()=>open(credits);';
const navChanges=[
 [credits,credits+'<button type="button" id="ds81-build-details-open">Data Sculptor Build Details</button>'],
 [event,event+'\n  const details=modal("ds81-build-details","Data Sculptor Build Details",\'<div style="display:flex;justify-content:flex-end;margin:0 0 10px"><button type="button" data-ds81-download>Download HTML</button></div><iframe sandbox title="Data Sculptor Build Details HTML" style="display:block;width:100%;height:min(65vh,640px);border:1px solid #514060;border-radius:8px"></iframe>\');\n  details.style.width="min(94vw,960px)";DS81BuildDetails.attach(details);more.querySelector("#ds81-build-details-open").onclick=()=>open(details);']
];
const govChanges=[
 ['"80-production"','"81-preview"'],
 ['const metadata={format,certificateName:name,utc,uuid,suitcaseName,result:"PASS",test:"CREATE_WRITE_CLOSE",purpose:ctx.purpose,zip,...f};','const buildDetails=format===4?DS81BuildDetails.validate(ctx.buildDetails):null;\n if(format===4&&!new RegExp("^"+buildDetails.build+"-(preview|production|candidate)$").test(env.build))throw Error("Build details do not match recorded session build");\n const metadata={format,certificateName:name,utc,uuid,suitcaseName,result:"PASS",test:"CREATE_WRITE_CLOSE",purpose:ctx.purpose,zip,...f,...(format===4?{buildDetails}:{})};'],
 ["(format===2?'<section aria-label=\"Engine fingerprints\">","(format===4?DS81BuildDetails.section(buildDetails):\"\")+\n (format===2?'<section aria-label=\"Engine fingerprints\">"],
 ['?formattedCer(name,utc,uuid,ctx):legacyCer','?formattedCer(name,utc,uuid,{...ctx,buildDetails:DS81BuildDetails.current},4):legacyCer'],
 ['if(m.format!==2&&m.format!==3)','if(m.format!==2&&m.format!==3&&m.format!==4)'],
 ['ctx={...legacy,...fields,suitcaseName:m.suitcaseName};','ctx={...legacy,...fields,suitcaseName:m.suitcaseName,...(m.format===4?{buildDetails:DS81BuildDetails.validate(m.buildDetails)}:{})};']
];
let patchedNav=nav,patchedGov=gov;for(const [a,b] of navChanges)patchedNav=exact(patchedNav,a,b);for(const [a,b] of govChanges)patchedGov=exact(patchedGov,a,b);
const storyChanges=[['"80-production"','"81-preview"']];for(const [a,b] of storyChanges)exact(story,a,b);
const workflow=read("app/build80/workflow-ui.js");
const workflowChanges=[['"80-production"','"81-preview"'],['$("ds67-credits-open").after(toggle);','$("ds81-build-details-open").after(toggle);']];
for(const [a,b] of workflowChanges)exact(workflow,a,b);
if(workflow.split("Build 80 uses the temporary Build 70 workflow grammar.").length!==3)throw Error("Workflow build label anchor mismatch");
const anchor=' const end=runtime.lastIndexOf("})();");';
const safe=s=>JSON.stringify(s).replace(/</g,"\\u003c");
const insertion='\n // Build 81: augment only after the original asset pins and composer patches have passed.\n'+
 ' for(const [a,b] of '+safe(navChanges)+')navigationUI=exact(navigationUI,a,b);\n'+
 ' for(const [a,b] of '+safe(govChanges)+')governanceUI=exact(governanceUI,a,b);\n'+
 ' for(const [a,b] of '+safe(storyChanges)+')storyCore=exact(storyCore,a,b);\n'+
 ' for(const [a,b] of '+safe(workflowChanges)+')ui=exact(ui,a,b);\n'+
 ' ui=ui.replaceAll("Build 80 uses the temporary Build 70 workflow grammar.","Build 81 uses the temporary Build 70 workflow grammar.");\n'+
 ' navigationUI='+safe(helper)+'+"\\n"+navigationUI;\n';
let candidate=exact(launcher,anchor,insertion+anchor);
// Labels only; pinned payloads and assets remain unchanged.
candidate=candidate.replaceAll("CP042 Build 80","CP042 Build 81").replaceAll("CP042 · Build 80","CP042 · Build 81").replaceAll("Build #80","Build #81").replaceAll("Build 80 · In development","Build 81 · In development").replaceAll("Data Sculptor Build 80 is still in development.","Data Sculptor Build 81 is still in development.").replaceAll("Build 80 refused to start","Build 81 refused to start");
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"index.html"),candidate);
fs.writeFileSync(path.join(out,"build-manifest.json"),JSON.stringify(manifest,null,2)+"\n");
fs.mkdirSync(path.join(root,".build81-test"),{recursive:true});
fs.writeFileSync(path.join(root,".build81-test/helper.js"),helper);
fs.writeFileSync(path.join(root,".build81-test/governance-ui.js"),patchedGov);
fs.writeFileSync(path.join(root,".build81-test/navigation-ui.js"),patchedNav);
console.log("Generated Build 81 from",sourceRevision,generatedUtc);
