from pathlib import Path
import json,re,shutil,datetime
root=Path(__file__).resolve().parent.parent
out=root/'candidate/cp042-build84-workflow-governance'
app=root/'app'
src=(app/'index.html').read_text()
rules=[]
def patch(var,a,b):rules.append((var,a,b))
patch('core','function tokenize(input) {','function tokenize(input, flat=false) {')
patch('core','if (x === "\\n" || x === "\\r") error("Multiline quoted text");','if ((x === "\\n" || x === "\\r") && !(flat&&tokens.at(-1)?.value==="PURPOSE")) error("Multiline quoted text");')
patch('core','const ts = tokenize(text); let i = 0;', '''const flat=/^\\uFEFF?\\s*DS-WORKFLOW\\s+1\\.0\\s*;/i.test(text);
    if(/^\\uFEFF?\\s*DS-WORKFLOW\\b/i.test(text)&&!flat)throw Error("Unsupported DS-WORKFLOW version");
    if(typeof text!=="string"||new TextEncoder().encode(text).length>LIMIT)throw Error("Workflow exceeds the 1 MiB limit");
    const ts = tokenize(flat?text.replace(/^\\uFEFF?\\s*DS-WORKFLOW\\s+1\\.0\\s*;/i,""):text,flat); let i = 0;''')
patch('core','    expect("REQUIRES");\n    const requires=', '''    let workflowName=null,runId=null,certification=null;
    if(flat){
      expect("WORKFLOW");workflowName=str();expect(";");
      if(is("WORKFLOW")){expect("WORKFLOW");expect("RUN");expect("ID");runId=str(x=>{if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x))fail("Invalid Workflow Run ID");return x;});expect(";");}
    }
    expect("REQUIRES");
    const requires=''')
# accept repeated REQUIRES in flat, preserve legacy
patch('core','while(is("FILE")||is("STORE")){','''while(is("FILE")||is("STORE")||(flat&&is("REQUIRES"))){
      if(is("REQUIRES"))expect("REQUIRES");''')
patch('core','const main=calls(), procedures=[], subprocedures=[], byName=new Map();','''const procedures=[],subprocedures=[],byName=new Map(),main=flat?[]:calls();
    if(flat){
      const wrapper="DS-WORKFLOW 1.0 definition";
      while(is("WORK")){
        expect("WORK");expect("ORDER");const n=str();expect(";");
        const notes=comments().map(x=>x.replace(/^\\r?\\n/,"").replace(/\\r?\\n$/,"")).join("\\n\\n");
        if(notes.length>10000)fail("Configuration notes exceed 10,000 characters");
        if(byName.has(key(n)))fail("Duplicate Work Order name: "+n);
        const d={kind:"subprocedure",name:n,...steps(notes)};byName.set(key(n),d);subprocedures.push(d);
      }
      if(!subprocedures.length)fail("At least one Work Order is required");
      let master=wrapper;while(byName.has(key(master)))master+="_";
      const p={kind:"procedure",name:master,notes:"",calls:subprocedures.map(d=>d.name)};
      main.push(master);procedures.push(p);byName.set(key(master),p);
      expect("SUITCASE");expect("CERTIFICATION");expect(";");expect("BEGIN");
      expect("PURPOSE");const purpose=str(x=>{if(x.trim().length<10||x.length>8000||x.includes("\\u0000"))fail("Invalid Suitcase purpose");return x;});expect(";");
      expect("CERTIFIER");expect("ID");const certifierId=str(x=>{if(x.trim().length<8||x.length>150||/[\\u0000-\\u001f\\u007f]/u.test(x))fail("Invalid Certifier ID");return x;});expect(";");
      certification={purpose,certifierId};
      if(is("PROJECT")){expect("PROJECT");expect("ID");certification.projectId=str(x=>{if(x.length>150||/[\\u0000-\\u001f\\u007f]/u.test(x))fail("Invalid Project ID");return x});expect(";");}
      const hash=x=>{if(!/^[a-f0-9]{64}$/.test(x))fail("Invalid SHA-256");return x;};
      const local=x=>{if(!x||x.length>512||/[\\\\/:*?"<>|\\u0000-\\u001f]/u.test(x))fail("Expected local artifact filename");return x;};
      if(runId){
        expect("SUITCASE");expect("NAME");certification.suitcaseName=str(x=>x);expect(";");
        expect("CERTIFICATE");expect("ID");certification.certificateId=str();expect(";");
        expect("CERTIFICATION");expect("UTC");certification.utc=str(x=>{if(!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$/.test(x)||!Number.isFinite(Date.parse(x)))fail("Invalid certification UTC");return x;});expect(";");
        expect("CERTIFICATE");expect("FILE");certification.certificateName=str(local);expect("SHA256");certification.certificateSha256=str(hash);expect(";");
        if(is("BUILD")){
          expect("BUILD");expect("DETAILS");
          if(peek().type==="string"){certification.buildDetails=JSON.parse(str(x=>x));if(!certification.buildDetails||typeof certification.buildDetails!=="object"||Array.isArray(certification.buildDetails))fail("Invalid Build Details");expect(";");}
          else {
            expect(";");expect("BEGIN");
            const field=(...words)=>{for(const w of words)expect(w);const v=str(x=>x);expect(";");return v;};
            const integer=(...words)=>{for(const w of words)expect(w);const t=peek();if(t.type!=="number"||!Number.isSafeInteger(Number(t.value)))fail("Expected integer Build Detail");i++;expect(";");return Number(t.value);};
            const b={schemaVersion:integer("SCHEMA","VERSION"),build:integer("BUILD"),generatedUtc:field("GENERATED","UTC"),sourceRevision:field("SOURCE","REVISION"),architecture:field("ARCHITECTURE"),rust:field("RUST","VERSION"),target:field("TARGET")};
            if(is("RETAINED")){expect("RETAINED");expect("KERNEL");const component=str(x=>x);expect(";");expect("BEGIN");b.retainedKernel={component,compiler:field("COMPILER"),compilerVersion:field("COMPILER","VERSION"),sha256:field("SHA256")};hash(b.retainedKernel.sha256);expect("END");expect(";");}
            b.dependencies=[];while(is("DEPENDENCY")){expect("DEPENDENCY");const component=str(x=>x);expect("VERSION");const version=str(x=>x);expect("LICENCE");const licence=str(x=>x);expect(";");b.dependencies.push({component,version,licence});}
            expect("END");expect(";");certification.buildDetails=b;
          }
        }
        if(is("SUPPORTING")){expect("SUPPORTING");expect("ZIP");expect("FILE");const n=str(local);expect("BYTES");const t=peek();if(t.type!=="number")fail("Expected ZIP bytes");i++;const size=Number(t.value);if(!Number.isSafeInteger(size)||size<22||size>40000000||!/\\.zip$/i.test(n))fail("Invalid ZIP reference");expect("SHA256");const sha=str(hash);expect(";");certification.zip={name:n,size,sha};}
      }
      expect("END");expect(";");if(peek().type!=="eof")fail("Unexpected text after certification");
    }''')
patch('core','return {requires,...(requiresStores.length?{requiresStores}:{}),main,procedures,subprocedures,jobs};','return {requires,...(requiresStores.length?{requiresStores}:{}),main,procedures,subprocedures,jobs,...(flat?{workflowName,runId,certification}: {})};')
patch('core','  return Object.freeze({parse,serialize,stepText,key,name,filename,LIMIT});',(root/'release84-preview/core-flat.js').read_text()+'\n  return Object.freeze({parse,serialize,flatText,stepText,key,name,filename,LIMIT});')
# Add state before UI is used, and govern every path using the proven native operations.
patch('ui','const ds30 = ds30Core();','const ds30 = ds30Core();\n'+(root/'release84-preview/runtime-governance.js').read_text())
patch('ui','const filename=loaded?loaded.filename.replace(/\\.(txt|dsworkflow)$/i,"")+".dsworkflow":"Data Sculptor.dsworkflow";','const filename=loaded?.model.runId?"Data Sculptor.dsworkflow":loaded?loaded.filename.replace(/\\.(txt|dsworkflow)$/i,"")+".dsworkflow":"Data Sculptor.dsworkflow";')
patch('ui','function downloadWorkflow(text,filename){','function downloadWorkflow(text,filename){\n    text=ds84Draft(text);')
patch('ui','function ds30PaintPreview(out,text,diagnostic=false){','''function ds30PaintPreview(out,text,diagnostic=false){
  if(!diagnostic&&/^\\s*REQUIRES\\b/i.test(text)&&ds69SessionReady())text=ds84Draft(text);''')
# Preserve single imported original order/name when possible, but use validated model.
patch('ui','const inputs=await preflight(target,model),binding=inputs.get(j.source);','const inputs=await preflight(target,model),binding=inputs.get(j.source);\n      await ds84StartRun(target,{...model,workflowName:loaded.model.workflowName});')
patch('ui','if(r)ds30WorkflowRefs.delete(r);ds70AuthorizedRun=false;','ds84EndRun();if(r)ds30WorkflowRefs.delete(r);ds70AuthorizedRun=false;')
patch('ui','if(reviewed)await checkPins(target,reviewed.pins);','if(reviewed)await checkPins(target,reviewed.pins);\n      if(!m.request)await ds84StartRun(target,w.text);')
patch('ui','if(m.request)break;\n        const it=m.items[i]','if(m.request)break;\n        ds84Run.position=i+1;\n        const it=m.items[i]')
patch('ui','m.end=performance.now();clearInterval(monitorTimer);','ds84EndRun();m.end=performance.now();clearInterval(monitorTimer);')
# Target the direct work-order handlers uniformly after their certification guard.
# Match the direct current.text draft and not unrelated session validations.
patch('ui','ds30WorkflowRefs.add(r);await materializeBatch(r,s);\n        if(!p.materializationCommitted','await ds84StartRun(target,current.text);ds30WorkflowRefs.add(r);await materializeBatch(r,s);\n        if(!p.materializationCommitted')
# repeated anchors depend on exact count, replace via scoped regex in composer.
patch('governanceCore','].map(([k,v])=>k+": "+JSON.stringify(v)).join("\\n")+"\\n";','].map(([k,v])=>k+": "+JSON.stringify(v)).join("\\n")+"\\n"+ds84ReceiptFields(record);')
patch('governanceUI','globalThis.DS47UI={observe,validId,validProject,setActive,clearActive,isActive,panel,bind,verify,preparePicker,materializationMetrics};','globalThis.DS47UI={observe,validId,validProject,setActive,clearActive,isActive,panel,bind,verify,preparePicker,materializationMetrics,draftIntent(target){if(!isActive(target))return null;return {certifierId:active.record.certifierId,projectId:active.record.projectId};}};')
# Share the exact canonical Certificate presentation with Receipt 2.0.
# The helper is declared in the common runtime (function declarations are hoisted).
# Retain the historical engine table and its reported() helper for format 2.
g=(app/'build80/governance-ui.js').read_text()
start=g.index(' const bool=item=>')
end=g.index(' const engines=',start)
patch('governanceUI',g[start:end],'')
start=g.index(' const os=reported(env.platform);',end)
end=g.index(' const table=rows.map',start)
patch('governanceUI',g[start:end],' const rows=ds84EnvironmentRows(env,format);\n')
# Build 82 sort overrides the common Receipt builder after governance installs.
# Attach certificate and workflow evidence in that override exactly once.
patch('importRuntime','return cp025Encoder.encode(pairs.map(([a,b])=>a+": "+b).join("\\n")+"\\n");\n};\nds33Run=async function(r){','if(!f.ds47Evidence)throw Error("Operation certificate evidence missing");\n return cp025Encoder.encode(pairs.map(([a,b])=>a+": "+b).join("\\n")+"\\n"+globalThis.DS47.receiptEvidence(f.ds47Evidence.record,f.ds47Evidence.measurements));\n};\nds33Run=async function(r){')
# Generate candidate composer after the prior builds' exact anchors have applied.
js='\n // Build 84 changes the versioned workflow adapter, not any analytical kernel.\n'
for var,a,b in rules:js+=f' {var}=exact({var},{json.dumps(a)},{json.dumps(b)});\n'
js+=r'''
 // Direct editor run handlers, including the Build 82 Sort & Build CSV editor.
 let ds84Direct=0;
 ui=ui.replace(/(by\('run'\)\.onclick=async\(\)=>\{\s*if\(blocked\(\)\)return;let current;[\s\S]*?\n\s*finally\{)([\s\S]*?\n\s*\};)/g,(all,head,tail)=>{
   if(!head.includes("current.text")||!head.includes("verifySession({target,name:target.certificate})"))return all;
   if(!head.includes("await ds84StartRun(")){
     const marker=/((?:if\(target!==suitcase[^\n]*?throw Error\([^\n]*?\);)) /;
     const guard=/if\(target!==suitcase[^\n]*?throw Error\([^\n]*?\);/;
     if(!guard.test(head))throw Error("Build 84 direct certification guard missing");
     head=head.replace(guard,m=>m+"\n        await ds84StartRun(target,current.text);");
   }
   ds84Direct++;
   return head+"ds84EndRun();"+tail;
 });
 if(ds84Direct!==4)throw Error("Build 84 expected four direct editors, found "+ds84Direct);
 ui=exact(ui,'try{await verifySession({target,name:target.certificate});if(target!==suitcase||!certified())throw Error("Suitcase changed");\n    const facts=await ds33Run(r);','try{await verifySession({target,name:target.certificate});if(target!==suitcase||!certified())throw Error("Suitcase changed");\n    await ds84StartRun(target,current.text);const facts=await ds33Run(r);');
 ui=exact(ui,'appendLog("[Sort & Build CSV] "+e.message)}\n   finally{executing=false;','appendLog("[Sort & Build CSV] "+e.message)}\n   finally{ds84EndRun();executing=false;');
 ui=ui.replaceAll("Build 83 uses the temporary Build 70 workflow grammar.","DS-WORKFLOW 1.0 · reusable workflow definition; execution automatically preserves a governed copy.").replaceAll("Build 79 workflow grammar.","DS-WORKFLOW 1.0.");
 ui=ui.replaceAll("83-production","84-preview");
 governanceUI=governanceUI.replaceAll('83-production','84-preview');
 storyCore=storyCore.replaceAll('83-production','84-preview');
'''
# Install versioned artifact writers after all operation-specific runtime overrides.
js+='\n importRuntime=importRuntime+"\\n"+'+json.dumps((root/'release84-preview/format-codec.js').read_text()+'\n'+(root/'release84-preview/runtime-formats.js').read_text())+';\n'
js+='\n storyCore=exact(storyCore,'+json.dumps('function receipt(name,raw,identify=identity){')+','+json.dumps('function receipt(name,raw,identify=identity){\n if(raw.startsWith("DS-RECEIPT 2.0;\\n"))raw=ds84ReceiptLegacy(raw);')+');\n'
src=src.replace(' const end=runtime.lastIndexOf("})();");',js+'\n const end=runtime.lastIndexOf("})();");',1)
# Outer title/status/candidate links; do not change previous composer patch anchors.
src=src.replace('CP042 Build 83</title>','CP042 Build 84 Preview</title>').replace('CP042 · Build 83</span>','CP042 · Build 84 Preview</span>').replace('Build 83 refused to start:','Build 84 refused to start:').replace('<title>Data Sculptor · CP042 Build 83"','<title>Data Sculptor · CP042 Build 84 Preview"')
# Candidate-relative documentation and build-details fetch. Mirror previous candidate routes.
prior=(root/'candidate/cp042-build83-linux-bundle/index.html').read_text()
# prior candidate has candidate path declarations in a single path rebinding block; inspect later.
src=src.replace('/app/build83/build-manifest.json','/candidate/cp042-build84-workflow-governance/build-manifest.json')
for path in ['/app/docs/','/app/ai/','/app/how-it-works/','/app/DS-WORKFLOW-LANGUAGE-REFERENCE.md']:
 src=src.replace(path,path.replace('/app/','/candidate/cp042-build84-workflow-governance/'))
out.mkdir(parents=True,exist_ok=True)
(out/'index.html').write_text(src)
for n in ['docs','ai','how-it-works']:
 if not (out/n).exists():shutil.copytree(app/n,out/n)
for n in ['ai-page.template.html','DS-WORKFLOW-LANGUAGE-REFERENCE.md']:
 if not (out/n).exists():shutil.copy2(app/n,out/n)
oldm=json.loads((app/'build83/build-manifest.json').read_text());m=dict(oldm);m['build']=84
m['generatedUtc']="2026-12-29T16:43:37.000Z"
# Inline software provenance is the actual runtime authority, not a fetched manifest.
oldj=json.dumps(oldm,separators=(',',':'));newj=json.dumps(m,separators=(',',':'))
old_literal=json.dumps(oldj)[1:-1];new_literal=json.dumps(newj)[1:-1]
assert src.count(old_literal)==1
src=src.replace(old_literal,new_literal).replace('Build 83 · In development','Build 84 Preview · Workflow governance').replace('Data Sculptor Build 83 is still in development.','Data Sculptor Build 84 is a candidate, not Production.')
(out/'index.html').write_text(src)
# Source revision refers to the retained compiled kernel source, unchanged.
(out/'build-manifest.json').write_text(json.dumps(m,indent=2)+'\n')
print(out)
