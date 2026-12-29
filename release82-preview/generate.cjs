"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),{execFileSync}=require("node:child_process");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error("Build 82 anchor mismatch: "+a.slice(0,160));return s.replace(a,()=>b);},safe=s=>JSON.stringify(s).replace(/</g,"\\u003c");
const rev=process.env.DS82_SOURCE_REVISION||execFileSync("git",["rev-parse","HEAD"],{cwd:root,encoding:"utf8"}).trim(),generatedUtc=process.env.DS82_GENERATED_UTC||new Date().toISOString();
if(!/^[a-f0-9]{40}$/.test(rev)||new Date(generatedUtc).toISOString()!==generatedUtc)throw Error("Invalid Build 82 provenance");
const previous=JSON.parse(read("app/build81/build-manifest.json")),manifest={...previous,build:82,sourceRevision:rev,generatedUtc};
let launcher=read("app/index.html");
const oldManifest=JSON.stringify(JSON.stringify(previous)).slice(1,-1),newManifest=JSON.stringify(JSON.stringify(manifest)).slice(1,-1);
launcher=exact(launcher,oldManifest,newManifest).replaceAll("81-production","82-preview").replaceAll("CP042 Build 81","CP042 Build 82").replaceAll("CP042 · Build 81","CP042 · Build 82").replaceAll("Build #81","Build #82").replaceAll("Build 81 · In development","Build 82 · In development").replaceAll("Data Sculptor Build 81 is","Data Sculptor Build 82 is").replaceAll("Build 81 refused to start","Build 82 refused to start").replaceAll("Build 81 uses the temporary","Build 82 uses the temporary");
const corePatches=[
 ['        if(is("KEEP")){',`        if(is("SORT")){
          expect("SORT");expect("TEXT");expect(";");const sortKeys=[],seen=new Set();
          while(is("COLUMN")){expect("COLUMN");const column=str(alias);if(!column.trim()||/^__DS__/i.test(column)||seen.has(key(column)))fail("Invalid or duplicate sort column");seen.add(key(column));const direction=is("ASC")?"ASC":"DESC";expect(direction);expect(";");sortKeys.push({column,direction});}
          if(sortKeys.length<1||sortKeys.length>3)fail("Sort requires one to three text columns");
          expect("USING");if(str(x=>x)!=="DS_SORT_TEXT_V1")fail("Unsupported sort policy");expect(";");
          expect("OUTPUT");const output=str(filename);if(output.trim()!==output||output.length>200||/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\\.|$)/i.test(output)||new TextEncoder().encode(output).length>255)fail("Invalid output CSV filename");expect(";");
          expect("BUILD");expect("CSV");expect(";");expect("END");expect(";");
          return {buildCsv:true,fullSource:true,sortKeys,columns:sortKeys.map(k=>k.column),expression:null,store,output,notes};
        }
        if(is("KEEP")){`],
 ['    if(d.buildCsv){',`    if(d.sortKeys){
      const keys=d.sortKeys;if(!Array.isArray(keys)||keys.length<1||keys.length>3||keys.some(k=>!k||typeof k.column!=="string"||!["ASC","DESC"].includes(k.direction))||new Set(keys.map(k=>key(k.column))).size!==keys.length||d.expression!==null||!d.fullSource)throw Error("Invalid sort configuration");
      return note(d.notes)+"BEGIN\\n    USE STORE "+quote(d.store)+";\\n    SORT TEXT;\\n"+keys.map(k=>"    COLUMN "+quote(k.column)+" "+k.direction+";").join("\\n")+"\\n    USING 'DS_SORT_TEXT_V1';\\n    OUTPUT "+quote(filename(d.output))+";\\n    BUILD CSV;\\nEND;\\n";
    }
    if(d.buildCsv){`]
];
const direct=read("release82-preview/sort-direct-ui.js");
const uiPatches=[
 ['let ds71FinalizeMaterialization=()=>{},','let ds82FinalizeSort=()=>{};\nlet ds71FinalizeMaterialization=()=>{},'],
 ['  update();\n}\nds30Install();',direct+'\n  update();\n}\nds30Install();'],
 ['node.ds33={map:live.map.name,chosen:live.selected.map(x=>x[7]),expr:ds33Core.format(j.expression),output:j.output,mat:null,fullSource:!!j.fullSource};continue;',
  'node.ds33={map:live.map.name,chosen:live.selected.map(x=>x[7]),expr:ds33Core.format(j.expression),output:j.output,mat:null,fullSource:!!j.fullSource,...(j.sortKeys?{sortKeys:live.sortKeys.map(k=>({...k}))}:{})};continue;'],
 ["const routeView='DS78 Direct Build CSV',featureName='Build CSV';","const routeView='DS78 Direct Build CSV',featureName='Filter & Build CSV';"],
 ["$('crumb').textContent='Data Preparation (CSV) / Build CSV';","$('crumb').textContent='Data Preparation (CSV) / Filter & Build CSV';"],
 ['id="ds78-run">Build CSV</button>','id="ds78-run">Filter & Build CSV</button>'],
 ['const commands=new Set(["FILE",','const commands=new Set(["SORT","TEXT","ASC","DESC","FILE",']
];
let core=read("app/build80/workflow-core.js"),ui=read("app/build80/workflow-ui.js");for(const [a,b] of corePatches)core=exact(core,a,b);for(const [a,b] of uiPatches)ui=exact(ui,a,b);
new vm.Script(core);new vm.Script(ui);
const worker=read("release82-preview/sort-core.js")+"\n"+read("release82-preview/sort-worker.js");
const overlay=read("release82-preview/sort-core.js")+"\nconst DS82_WORKER_SOURCE="+JSON.stringify(worker)+";\n"+read("release82-preview/sort-ui.js");
new vm.Script(overlay);
const anchor=' const end=runtime.lastIndexOf("})();");',insertion='\n // Build 82: preserve all frozen Build 81 inputs; extend only the governed output route.\n for(const [a,b] of '+safe(corePatches)+')core=exact(core,a,b);\n for(const [a,b] of '+safe(uiPatches)+')ui=exact(ui,a,b);\n storyCore=exact(storyCore,"OPERATION|POLICY|SOURCE_|INPUT_|OUTPUT_|PUBLISHED_|COLUMN|MASKS|FILTER_|PHYSICAL_|RID_|BASE_MAP|SUCCESSOR_MAP|PROGRAM_SHA|DICTIONARY","OPERATION|POLICY|SOURCE_|INPUT_|OUTPUT_|PUBLISHED_|COLUMN|MASKS|FILTER_|PHYSICAL_|RID_|BASE_MAP|SUCCESSOR_MAP|PROGRAM_SHA|DICTIONARY|SORT_KEY_|TIE_BREAKER|ORIGINAL_SOURCE_");\n importRuntime=importRuntime+"\\n"+'+safe(overlay)+';\n';
launcher=exact(launcher,anchor,insertion+anchor);
launcher=exact(launcher,"ds73FinalizeNavigation();}\\n","ds73FinalizeNavigation();ds82FinalizeSort();}\\n");
// No changes to legacy route IDs or the language verb BUILD CSV.
const out=path.join(root,"candidate/cp042-build82-sort-build-csv");fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"index.html"),launcher);fs.writeFileSync(path.join(out,"build-manifest.json"),JSON.stringify(manifest,null,2)+"\n");
const tmp=path.join(root,".build82-test");fs.mkdirSync(tmp,{recursive:true});fs.writeFileSync(path.join(tmp,"workflow-core.js"),core);fs.writeFileSync(path.join(tmp,"workflow-ui.js"),ui);
console.log("Generated Build 82 from",rev,generatedUtc);
