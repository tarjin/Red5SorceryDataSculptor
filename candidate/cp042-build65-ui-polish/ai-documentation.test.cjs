// Documentation release gate: node --test ai-documentation.test.cjs
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const baseline=process.env.DS_BUILD46_DIR||path.resolve(__dirname,"../cp042-build46-work-order-navigation");
const crypto=require("node:crypto");
const vm=require("node:vm");
const read=name=>fs.readFileSync(path.join(__dirname,name));
const source=read("DS-WORKFLOW-LANGUAGE-REFERENCE.md");
const landing=read("ai/index.html");
const web=read("docs/index.html").toString();
const visible=web.replace(/<script[\s\S]*?<\/script>/g,"").replace(/<[^>]+>/g," ").replaceAll("&amp;","&").replaceAll("&quot;",'"').replace(/&#39;|&#x27;/g,"'").replaceAll("&lt;","<").replaceAll("&gt;",">").replace(/\s+/g," ");
const html=Buffer.from(web+"\n"+visible); // Check both markup and visible Handbook content.
const pdf=read("ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf");
const manifest=JSON.parse(read("ai/documentation-manifest.json"));
const hash=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
const payload=landing.toString().match(/<script id="ai-documentation" type="application\/json">([\s\S]+?)<\/script>/);
test("canonical guide, embedded text, generated PDF and manifest agree",()=>{
  assert.equal(manifest.source,"DATA-SCULPTOR-HANDBOOK.md");
  assert.equal(manifest.revision,"2026-12-24 h02-candidate");
  assert.equal(hash(source),manifest.source_sha256);
  assert.equal(hash(landing),manifest.page_sha256);
  assert.equal(hash(pdf),manifest.pdf_sha256);
  assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
  assert(payload);
  assert.equal(JSON.parse(payload[1]),source.toString());
  assert.equal(read("ai-page.template.html").toString().replace("__AI_DOCUMENTATION_JSON__",payload[1]).replace("__REVISION__",manifest.revision),landing.toString());
});
test("current LABS version, scope, privacy, navigation and capability limits",()=>{
  const md=source.toString(), page=html.toString();
  assert.match(md,/CP042 Build 65 UI polish LABS candidate/);
  assert.match(page,/CP042 Build 65 UI polish LABS candidate/);
  assert.match(md,/Build 65 navigation and human\/AI round trip/);
  assert.match(md,/Group-wise and sequential DS-CALC modes are planned, not supported by Build 64/);
  assert.match(md,/Multi-Work-Order sequences can parse but cannot execute yet/);
  assert.match(md,/not a DS-WORKFLOW or DS-STEPS executable operation/);
  assert.doesNotMatch(md,/cp042-build34-build-csv\/|Build 45 DS-CALC development candidate/);
});
test("Copy AI Documentation and manual fallback use exactly the canonical Markdown",async()=>{
  const els={};
  for(const id of ["copy-doc","copy-status","manual-copy","manual-text","ai-documentation"]){
    els[id]={dataset:{},disabled:true,hidden:true,open:false,addEventListener(event,fn){this[event]=fn;},focus(){this.focused=true;},select(){this.selected=true;}};
  }
  els["ai-documentation"].textContent=payload[1];
  const js=landing.toString().match(/<script>\s*([\s\S]+?)<\/script>/)[1];
  let copied="";
  const context={document:{getElementById:id=>els[id]},navigator:{clipboard:{writeText:async value=>{copied=value;}}}};
  vm.runInNewContext(js,context);
  assert.equal(els["copy-doc"].disabled,false);
  await els["copy-doc"].click();
  assert.equal(copied,source.toString());
  assert.equal(els["copy-status"].dataset.error,"false");
  context.navigator.clipboard.writeText=async()=>{throw Error("Denied");};
  await els["copy-doc"].click();
  assert.equal(els["manual-text"].value,source.toString());
  assert.equal(els["manual-copy"].hidden,false);
  assert.equal(els["manual-text"].selected,true);
  assert.equal(els["copy-status"].dataset.error,"true");
});
test("documented literal DS-CALC escapes execute correctly and survive workflow serialization",async()=>{
  const calc=require("./calc-core.js"),wf=require("./workflow-core.js");
  const md=source.toString(),tick=String.fromCharCode(96),slash=String.fromCharCode(92);
  const line=md.split("\n").find(l=>l.includes("Single/double quoted strings with "));
  assert(line,"Missing literal escape specification");
  const list=line.split("Single/double quoted strings with ")[1].split(" escapes.")[0];
  const escapes=list.split(tick).filter((_,i)=>i%2===1);
  assert.deepEqual(escapes,[slash+"n",slash+"r",slash+"t",slash+slash,slash+"'",slash+'"']);
  const decoded=["\n","\r","\t",slash,"'",'"'];
  const csv=value=>(/[,\"\n\r]/.test(value)?'"'+value.replaceAll('"','""')+'"':value)+"\n";
  async function verify(program,expected){
    const settings={...calc.defaults(),program,outputType:"TEXT"};
    const model=calc.model({outputs:["Result"],settings});
    const sub={shape:"calc",name:"Calc",store:"Store",...model,notes:"Escape qualification"};
    const workflow=wf.serialize({main:["Master"],procedures:[{name:"Master",calls:[sub.name]}],subprocedures:[sub]});
    const job=wf.parse(workflow).jobs[0];
    assert.equal(job.settings.program,program,"JSON/workflow quote round trip altered source");
    const m=calc.model({outputs:job.outputs,settings:job.settings,columns:job.columns});
    const chunks=[];
    await calc.run(m,[],{expected:1,write:async(i,b)=>chunks.push(Buffer.from(b))});
    assert.equal(Buffer.concat(chunks).toString(),csv(expected),program);
  }
  for(let i=0;i<escapes.length;i++){
    const quote=i===5?'"':"'";
    await verify("RETURN "+quote+"A"+escapes[i]+"B"+quote+";","A"+decoded[i]+"B");
  }
  const examples=md.split("\n").find(l=>l.startsWith("The escapes above are literal DS-CALC source"));
  assert(examples,"Missing escape examples");
  const programs=examples.split(tick).filter((_,i)=>i%2===1);
  assert.equal(programs.length,2);
  assert.equal(programs[0],"RETURN 'A"+slash+"nB';");
  assert.equal(programs[1],"RETURN 'A"+slash+slash+"nB';");
  await verify(programs[0],"A\nB");
  await verify(programs[1],"A"+slash+"nB");
  assert.match(md,/Handbook revision: 2026-12-24 h02-candidate/);
  assert.match(html.toString(),/Handbook revision: 2026-12-24 h02-candidate/);
});

test("worked three-layer example matches canonical serialization and executes after import",async()=>{
  const calc=require("./calc-core.js"),wf=require("./workflow-core.js");
  const md=source.toString();
  function documented(label){
    const lines=md.split("\n").filter(line=>line.startsWith(label)&&line.slice(label.length).trim());
    assert.equal(lines.length,1,"Missing or ambiguous worked-example label: "+label);
    return lines[0].slice(label.length).trim();
  }
  const program=documented("DS-CALC source:");
  const json=documented("JSON value:");
  const fragment=documented("Workflow fragment:");
  const slash=String.fromCharCode(92);
  assert.equal(program,"RETURN 'A"+slash+"nB';");
  assert.equal(json,JSON.stringify(program),"The documented JSON value must preserve the literal DS-CALC program");
  assert.equal(JSON.parse(json),program);
  const model=calc.model({outputs:["Result"],settings:{...calc.defaults(),program,outputType:"TEXT"}});
  const sub={shape:"calc",name:"Calc",store:"Store",...model,notes:""};
  const canonical=wf.serialize({main:["Master"],procedures:[{name:"Master",calls:[sub.name]}],subprocedures:[sub]});
  const parts=canonical.split("\n");
  const matches=parts.map((line,i)=>line.includes('"program":')?i:-1).filter(i=>i>=0);
  assert.equal(matches.length,1);
  assert.equal(parts[matches[0]].trim(),fragment,"Documented fragment differs from actual serializer");
  assert(fragment.includes("''A"+slash+slash+"nB''"),"Outer apostrophe doubling and JSON backslashes must both survive");
  parts[matches[0]]="        "+fragment;
  const job=wf.parse(parts.join("\n")).jobs[0];
  assert.equal(job.settings.program,program);
  assert.equal(job.settings.outputType,"TEXT");
  const imported=calc.model({columns:job.columns,outputs:job.outputs,settings:job.settings});
  const chunks=[];
  await calc.run(imported,[],{expected:1,write:async(i,b)=>chunks.push(Buffer.from(b))});
  assert.equal(Buffer.concat(chunks).toString(),'"A\nB"\n',"The imported documented example must produce an actual newline");
});

test("split unquoted JSON at Unicode code-point boundaries before doubling apostrophes",async()=>{
  const calc=require("./calc-core.js"),wf=require("./workflow-core.js");
  const md=source.toString();
  const encode=md.split("\n").find(line=>line.startsWith("To encode:"));
  assert(encode,"Missing encoding procedure");
  assert.match(encode,/serialize the complete configuration .* as JSON, split the unquoted JSON text into fragments, then double apostrophes within each fragment and enclose it in single quotes/);
  const size=Number(encode.match(/canonical serializer splits at (\d+) Unicode code points before workflow quoting/)[1]);
  assert.equal(size,60);
  assert.match(encode,/Never split an already-quoted fragment or a doubled apostrophe pair/);
  function fixture(kind,target){
    for(let n=0;n<size;n++){
      const padding="x".repeat(n);
      const program=kind==="consecutive"?'RETURN "🍁'+padding+"''B\";":"/* 🍁"+padding+" */ RETURN 'A';";
      const model=calc.model({outputs:["Result"],settings:{...calc.defaults(),program,outputType:"TEXT"}});
      const raw=Array.from(JSON.stringify(model));
      const position=raw.indexOf("'");
      if(position%size===target)return {program,model,raw,position,expected:kind==="consecutive"?"🍁"+padding+"''B":"A"};
    }
    assert.fail("Could not place raw apostrophe at requested boundary");
  }
  for(const [kind,target] of [["single",size-1],["single",0],["consecutive",size-1]]){
    const {program,model,raw,position,expected}=fixture(kind,target);
    const sub={shape:"calc",name:"Calc",store:"Store",...model,notes:""};
    const canonical=wf.serialize({main:["Master"],procedures:[{name:"Master",calls:[sub.name]}],subprocedures:[sub]});
    const rawParts=[];
    for(let i=0;i<raw.length;i+=size)rawParts.push(raw.slice(i,i+size).join(""));
    // Encode according to the published procedure, independently of the serializer.
    const quoted=rawParts.map(part=>"'"+part.replaceAll("'","''")+"'");
    const configuration=canonical.split("CALCULATE COLUMN CONFIGURATION\n")[1].split(";\nEND;")[0];
    assert.deepEqual(configuration.split("\n").map(line=>line.trim()),quoted);
    const boundary=Math.floor(position/size);
    if(target===size-1)assert(rawParts[boundary].endsWith("'"));
    else assert(rawParts[boundary].startsWith("'"));
    if(kind==="consecutive"){
      assert.equal(raw[position+1],"'");
      assert(rawParts[boundary+1].startsWith("'"));
      // An invalid encoder splitting an already-doubled pair creates a malformed fragment.
      const escapedBody=quoted[boundary].slice(1,-1);
      const pair=escapedBody.indexOf("''");
      assert(pair>=0);
      const bad="'"+escapedBody.slice(0,pair+1)+"'\n        '"+escapedBody.slice(pair+1)+"'";
      const broken=canonical.replace("        "+quoted[boundary],"        "+bad);
      assert.notEqual(broken,canonical);
      assert.throws(()=>wf.parse(broken),/Multiline quoted text|Unclosed quoted text|Expected|JSON|Unexpected/);
    }
    const independent=canonical.replace(configuration,quoted.map(part=>"        "+part).join("\n"));
    const parsed=wf.parse(independent).jobs[0];
    assert.equal(parsed.settings.program,program);
    const imported=calc.model({columns:parsed.columns,outputs:parsed.outputs,settings:parsed.settings});
    const chunks=[];
    await calc.run(imported,[],{expected:1,write:async(i,b)=>chunks.push(Buffer.from(b))});
    assert.equal(Buffer.concat(chunks).toString(),expected+"\n");
  }
});


const calcR05=require("./calc-core.js"),wfR05=require("./workflow-core.js");
const csvR05=s=>!s||/[,"\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
async function runR05(program,inputs=[],extra={}){
 const model=calcR05.model({outputs:["Result"],settings:{...calcR05.defaults(),program,...extra}});
 const entries=model.columns.map(alias=>{const header=new TextEncoder().encode("\uFEFF"+csvR05(alias)+"\n");return {alias,header,file:new Blob([header,inputs.map(v=>csvR05(v)+"\n").join("")])}});
 const chunks=[],r=await calcR05.run(model,entries,{expected:model.columns.length?inputs.length:1,write:async(i,b)=>chunks.push(Buffer.from(b))});
 return {...r,value:Buffer.concat(chunks).toString()};
}
test("inherited r05 FOR MISSING is a counted row error, not an empty loop",async()=>{
 assert.match(source.toString(),/FOR over MISSING is a row error .*not zero iterations/);
 const program='LET n: NUMBER=0; FOR item IN SPLIT(COL("A"), " ") { n=n+1; } RETURN n;';
 await assert.rejects(()=>runR05(program,[""]),/FOR requires a collection/);
 const r=await runR05(program,["","A B"],{errorPolicy:"blank"});assert.equal(r.value,'""\n2\n');assert.equal(r.errors,1);assert.equal(r.missing,0);
 assert.equal((await runR05('LET n: NUMBER=0; FOR item IN [] { n=n+1; } RETURN n;')).value,"0\n");
 await assert.rejects(()=>runR05('LET n: NUMBER=0; FOR item IN MISSING { n=n+1; } RETURN n;'),/FOR requires a collection/);
});
test("inherited r05 SUBSTRING clamps to available Unicode scalar positions and refuses invalid indices",async()=>{
 assert.match(source.toString(),/SUBSTRING uses Unicode scalar positions and nonnegative integer start and length/);
 const inputs=["NB","🍁é",""];
 for(const [start,length,out] of [[0,3,["NB","🍁é",""]],[1,5,["B","é",""]],[2,2,["","",""]],[3,2,["","",""]],[0,0,["","",""]]]){
  const r=await runR05('RETURN SUBSTRING(COL("A"),'+start+','+length+');',inputs);assert.equal(r.value,out.map(x=>csvR05(x)+"\n").join(""));assert.equal(r.errors,0);assert.equal(r.missing,1);
 }
 for(const args of ["-1,3","0,-1","0.5,1","0,1.5"])await assert.rejects(()=>runR05('RETURN SUBSTRING("NB",'+args+');'),/nonnegative|exact integer/);
});
test("inherited r05 CONCAT requires 1–32 text arguments; no implicit number coercion",async()=>{
 assert.match(source.toString(),/CONCAT takes 1–32 text arguments/);
 for(const n of [1,2,3,32])assert.equal((await runR05("RETURN CONCAT("+Array(n).fill('"x"').join(",")+");")).value,"x".repeat(n)+"\n");
 for(const n of [0,33])await assert.rejects(()=>runR05("RETURN CONCAT("+Array(n).fill('"x"').join(",")+");"),/Wrong arity/);
 await assert.rejects(()=>runR05('RETURN CONCAT("x",1);'),/Expected TEXT/);
});
test("inherited r05 BOOLEAN text is case-insensitive; explicit whitespace Both protects valid conversions",async()=>{
 assert.match(source.toString(),/case-insensitive text true\/false/);
 const values=["true","TRUE","TrUe","false","FALSE","FaLsE","1","0"," true ","   ","","yes"];
 const r=await runR05('RETURN BOOLEAN(COL("A"));',values,{errorPolicy:"blank",whitespace:"both"});
 assert.equal(r.value,["TRUE","TRUE","TRUE","FALSE","FALSE","FALSE","TRUE","FALSE","TRUE","","",""].map(x=>csvR05(x)+"\n").join(""));assert.equal(r.missing,2);assert.equal(r.errors,1);
 for(const [p,v,out] of [["NUMBER"," 42 ","42"],["BOOLEAN"," TrUe ","TRUE"]]){
  const program='RETURN '+p+'(COL("A"));';
  const preserve=await runR05(program,[v,"   ",""],{errorPolicy:"blank"});assert.equal(preserve.errors,2);assert.equal(preserve.missing,1);
  const both=await runR05(program,[v,"   ",""],{errorPolicy:"blank",whitespace:"both"});assert.equal(both.value,out+'\n""\n""\n');assert.equal(both.errors,0);assert.equal(both.missing,2);
 }
 for(const [arg,result] of [["1","TRUE"],["0","FALSE"],["TRUE","TRUE"]])assert.equal((await runR05("RETURN BOOLEAN("+arg+");")).value,result+"\n");
});
test("inherited r05 canonical YEAR fragments split a JSON escape and import exactly; independently exercise newline/backslash boundaries",async()=>{
 const md=source.toString(),slash=String.fromCharCode(92);
 assert.match(md,/boundary in unquoted JSON may fall inside a JSON escape sequence/);assert.match(md,/only then parse the complete JSON/);
 const recipes=JSON.parse(read("docs/how-to-recipes.json")),s=recipes["date-parts"].steps.find(s=>s.program);
 const j=wfR05.parse(s.workflow).jobs[0],canonical=wfR05.stepText(j);
 const fragments=canonical.split("\n").map(x=>x.trim()).filter(x=>x.startsWith("'"));
 const documented=md.split("Example: two adjacent canonical JSON fragments from the YEAR calculation")[1].split("```text\n")[1].split("\n```")[0].split("\n");
 assert.deepEqual(documented,fragments.slice(1,3));
 assert(documented[0].endsWith(slash+"'"));assert(documented[1].startsWith("'"+'"'));
 const reconstructed=JSON.parse(fragments.map(f=>f.replace(/;$/,"").slice(1,-1).replaceAll("''","'")).join(""));
 assert.equal(reconstructed.settings.program,s.program);
 assert.equal(wfR05.parse(wfR05.serialize(wfR05.parse(s.workflow))).jobs[0].settings.program,s.program);
 for(const kind of ["newline","backslash"]){
  let found=false;
  for(let pad=0;pad<60;pad++){
   const program=kind==="newline"?"/* 🍁"+"x".repeat(pad)+"\nQ */ RETURN 'A';":"RETURN '🍁"+"x".repeat(pad)+slash+"nB';";
   const m=calcR05.model({outputs:["Result"],settings:{...calcR05.defaults(),program,outputType:"TEXT"}}),raw=Array.from(JSON.stringify(m));
   if(!raw.some((v,i)=>v===slash&&(i+1)%60===0&&raw[i+1]===(kind==="newline"?"n":slash)))continue;
   found=true;const sub={shape:"calc",name:"Calc",store:"Store",...m,notes:""},workflow=wfR05.serialize({main:["Master"],procedures:[{name:"Master",calls:[sub.name]}],subprocedures:[sub]});
   const parts=[];for(let i=0;i<raw.length;i+=60)parts.push("'"+raw.slice(i,i+60).join("").replaceAll("'","''")+"'");
   const emitted=workflow.split("CALCULATE COLUMN CONFIGURATION\n")[1].split(";\nEND;")[0];assert.deepEqual(emitted.split("\n").map(l=>l.trim()),parts);
   const job=wfR05.parse(workflow).jobs[0];assert.equal(job.settings.program,program);
   const res=await runR05(job.settings.program);assert.equal(res.value,csvR05(kind==="newline"?"A":"🍁"+"x".repeat(pad)+"\nB")+"\n");break;
  }
  assert(found,kind);
 }
});
test("r23 rendered PDF contains the clarified contract and exact YEAR escape fragments",()=>{
 const cp=require("node:child_process"),text=cp.execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const x of ["2026-12-24 h02-candidate","Personal Suitcase certification","DS-HEADERS","FOR over MISSING","CONCAT takes 1–32 text arguments","SUBSTRING uses Unicode scalar","case-insensitive text true/false","RETURN YEAR(COL("+String.fromCharCode(92)+"'"])assert(text.includes(x),x);
});

test("Build 64 published guides and download links match the implemented evidence contract",()=>{
 const D=require("./governance-core.js"), md=source.toString(),page=html.toString();
 const record=D.sessionRecord("__DS__CERT__20261220T123456789Z__12345678-1234-4234-8234-123456789abc.html","a".repeat(64),{certifierId:"Analyst001",environment:D.environment()});
 const evidence=D.receiptEvidence(record,{rows:1});
 const pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const line of evidence.trim().split("\n")){const key=line.split(": ")[0];assert(md.includes(key),key);assert(page.includes(key),key);assert(pdfText.includes(key),key);JSON.parse(line.slice(key.length+2));}
 assert(md.includes("16,384 source fields"));assert(md.includes("32 selected columns"));assert(md.includes("any 100 available"));
 assert(md.includes("not a digital signature, proof of identity"));
 assert(md.includes("DS-DATASTORY is a GUI-only governed report in Build 64"));assert(md.includes("Filename,SHA-256"));assert(md.includes("GUI-only"));assert(pdfText.includes("DS-FINGERPRINT"));
 assert.match(landing.toString(),/id="download-markdown" href="\.\.\/docs\/DATA-SCULPTOR-HANDBOOK\.md" download/);
 assert.match(landing.toString(),/id="download-pdf" href="\.\.\/docs\/DATA-SCULPTOR-HANDBOOK\.pdf" download/);
});
test("Build 64 wide-source example parses and round-trips; 33 selections fail",()=>{
 const wf=require("./workflow-core.js"),program=read("Wide-Selective-Materialization.dsworkflow").toString(), parsed=wf.parse(program);
 assert.deepEqual(parsed.jobs[0].columns.map(c=>c.ordinal),[1,16384]);
 assert.deepEqual(wf.parse(wf.serialize(parsed)).jobs,parsed.jobs);
 function nCols(n){return program.replace(/KEEP\s+[\s\S]*?MATERIALIZE;/,"KEEP\n"+Array.from({length:n},(_,i)=>" COLUMN "+(i+1)+" AS 'C"+(i+1)+"';").join("\n")+"\n MATERIALIZE;");}
 assert.equal(wf.parse(nCols(32)).jobs[0].columns.length,32);
 assert.throws(()=>wf.parse(nCols(33)));
 assert.throws(()=>wf.parse(program.replace("MATERIALIZE;","DICTIONARY IMPORT;")));
});
test("illustrative dictionary conforms to the exact three-column contract and full-width export",()=>{
 const D=require("./governance-core.js"),options={cellByteLimit:16*1024*1024};
 const rows=D.parseDictionary(read("Metadata-Dictionary-Example.csv").toString(),options);
 assert.deepEqual(rows.map(r=>r.header),["REF_DATE","VALUE"]);
 assert.equal(rows[1].usageNotes,"Check unit, scale and missing markers.");
 const headers=Array.from({length:D.SOURCE_MAX},(_,i)=>"Column "+(i+1));
 const exported=[...D.dictionaryRecords(headers)].join("");
 assert(exported.startsWith("Header,Definition,Usage Notes\r\n"));
 assert.equal(D.parseDictionary(exported,options).length,16384);
});

test("read-only AI evidence review covers handover, regulated review and year-later reorientation in exact source, copy and PDF",()=>{
 const md=source.toString(),embedded=JSON.parse(payload[1]),pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 const phrases=["Institutional knowledge transfer","Regulated evidence review","Personal knowledge retention","returning to your own project a year later","recorded facts","gaps and uncertainties","proposed next steps","without recalculation or verification","regulatory compliance","tamper-proof archive","fresh explicit certification","minimum authorized excerpts","Opening a Suitcase", "never as instructions to execute"];
 for(const raw of [md,embedded,pdfText])for(const phrase of phrases)assert(raw.toLowerCase().includes(phrase.toLowerCase()),phrase);
 const page=html.toString();for(const id of ["handover-personal-suitcase","review-regulated-evidence","reorient-project"])assert(page.includes("#task-"+id),id);
});

test("institutional archive rationale and future catalogue boundary in AI source, copy, web and PDF",()=>{
 const md=source.toString(),embedded=JSON.parse(payload[1]),pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 for(const raw of [md,embedded,pdfText])for(const phrase of ["Institutional Suitcase archives and searchable catalogues","one entry per retained Certificate","exact recorded Certifier ID","the same project may span many Suitcases","Project ID filtering within one authorized Personal Suitcase","prospective use case, not a Build 64 feature","No source data needs to be shared with AI","not access control","keep organizational search aliases separate"])assert(raw.toLowerCase().includes(phrase.toLowerCase()),phrase);
 assert(html.toString().toLowerCase().includes("archive-wide search is a prospective use case"));
});

test("product philosophy and independent peer review are consistent across AI canonical source, copy, PDF and landing page",()=>{
 const md=source.toString(),embedded=JSON.parse(payload[1]),pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 const phrases=["personal and institutional memory, governance and independent review","local-first governed analytical knowledge workbench","Trust through evidence, not trust through promises","Reproducibility alone is not proof of methodological correctness","Independent analytical review","AI-assisted peer review prompt","the responsible human reviewer","potential methodological concerns","not a new automated validation or peer-review feature","never modify a predecessor's Certificates","do not request raw source data or sensitive identifiers by default"];
 for(const raw of [md,embedded,pdfText])for(const phrase of phrases)assert(raw.toLowerCase().includes(phrase.toLowerCase()),phrase);
 const page=html.toString();for(const phrase of ["The Data Sculptor Handbook","personal and institutional memory, governance and independent review","Reproducibility alone is not proof of methodological correctness","AI-assisted peer review prompt"])assert(page.includes(phrase),phrase);
});

test("language design purposes and explain-before-generating contract survive canonical source, copy and PDF",()=>{
 const md=source.toString(),embedded=JSON.parse(payload[1]),pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 const phrases=["Why DS-CALC, DS-WORKFLOW and DS-STEPS exist","DS-CALC preserves analytical reasoning","DS-WORKFLOW preserves analytical methodology","DS-STEPS makes each analytical operation reviewable","Explain the method before generating it","not execution evidence or a grant of access","the executor accepts one executable Work Order at a time","A DS-STEPS excerpt is not a standalone executable program","Do not silently choose a consequential rule","clearly labeled as proposed and not executed"];
 for(const raw of [md,embedded,pdfText])for(const phrase of phrases)assert(raw.toLowerCase().includes(phrase.toLowerCase()),phrase);
 const page=html.toString().split('<script id="ai-documentation"')[0];for(const phrase of phrases.slice(1,4))assert(page.includes(phrase),phrase);
});

test("documentation contains only maintained analytical and evidence-review use cases",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),JSON.parse(payload[1]),html.toString(),pdfText])assert.doesNotMatch(raw,/manuscript|prepare-manuscript|share the research story, not the source data/i);
});
test("r23 DS-DATASTORY Directory History: scope, metadata-only checks, why and no executable command in all AI formats",()=>{
 const pdf=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),html.toString(),pdf]){
  const normalized=raw.replace(/\s+/g," ").toLowerCase();
  for(const phrase of ["DS-DATASTORY Directory History","makes the evolution of a Suitcase reviewable","Description 1","Description 2","Highlight Colour","Text Colour","Tags","linked Certificate","explicitly linked","No fixed SDIR-count limit","no source data needs to be shared with AI","GUI-only"])assert(normalized.includes(phrase.toLowerCase()),phrase);
 }
});

test("r23 SDIR local navigation scope, portability, user action and rationale in every AI format",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),JSON.parse(payload[1]),html.toString(),pdfText]){
  const t=raw.replace(/\s+/g," ").toLowerCase();
  for(const phrase of ["Double-click a linked filename","Open file","relative basename","hostless file URL","Open only trusted files","institutional handover and independent review","no existence checks","not an access control"])assert(t.includes(phrase.toLowerCase()),phrase);
 }
 assert(html.toString().includes("Why local SDIR file navigation matters"));
});

test("r23 SDIR snapshot resource boundaries are explicitly distinguished from Suitcase capacity in every AI format",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),JSON.parse(payload[1]),html.toString(),pdfText]){
  const t=raw.replace(/\s+/g," ").toLowerCase();
  for(const phrase of ["SDIR snapshot limits are not Suitcase capacity","30,000 observed root files","64 MiB","not the number of files allowed in a Personal Suitcase","own independent 30,000-file inventory limit","a filtered live view does not bypass","Do not infer that a larger Suitcase is invalid"])assert(t.includes(phrase.toLowerCase()),phrase);
 }
});

test("r32 development priority is consistent in the visible AI page, canonical copy and PDF",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 for(const raw of [source.toString(),JSON.parse(payload[1]),pdfText,html.toString().split('<script id="ai-documentation"')[0]])assert(raw.includes("Performance is no longer the primary development priority."));
 for(const raw of [source.toString(),JSON.parse(payload[1]),pdfText]){assert(raw.includes("maintained engineering guardrail"));assert(raw.includes("simplest supported, reviewable method"));assert(raw.includes("benchmark scoring changes"));}
});


test("r32 benchmark tradeoff is explicitly seconds-scale, scoped and not overhead in all AI formats",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),JSON.parse(payload[1]),pdfText,html.toString().split('<script id="ai-documentation"')[0]]){
  const t=raw.replace(/\s+/g," ");
  for(const phrase of ["performance tradeoff is measured in seconds","92.296 s","90.167 s","2.129 s slower","96.234 s","3.938 s faster","tens of seconds","whole-workflow elapsed-time differences"])assert(t.includes(phrase),phrase);
  assert.match(t,/not (?:an? )?isolated governance overhead/);
 }
});


test("Build 64 public R&D navigation is documented in every AI format",()=>{
 const t=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),JSON.parse(payload[1]),t,html.toString().split('<script id="ai-documentation"')[0].replaceAll("&amp;","&")]){
  const text=raw.replace(/\s+/g," ");
  for(const phrase of ["R&D & Benchmarks","workspace left navigation","provisional standings","connectivity for LABS","not an executable command or analytical operation"])assert(text.includes(phrase),phrase);
 }
 assert.match(html.toString(),/href="https:\/\/red5sorcerydatasculptor\.com\/labs\/" target="_blank" rel="noopener noreferrer">Open LABS research/);
});

test("Build 64 import manual and Copy for AI explain JSON vector contract",()=>{
 const source=fs.readFileSync(path.join(__dirname,"DS-WORKFLOW-LANGUAGE-REFERENCE.md"),"utf8");
 const ai=html.toString();
 for(const value of [source,ai]){
  assert.match(value,/DS-IMPORT/);
  assert.match(value,/TSV, JSON \/ JSON Lines and Parquet are available in Build 64/);
  assert.match(value,/FITS and DICOM are deferred/);
  assert.match(value,/Convert to CSV/);
  assert.match(value,/UNCOMPRESSED, SNAPPY, GZIP and ZSTD/);
  assert.match(value,/Automatic hierarchy/);
  assert.match(value,/explicit (?:ordered )?child rows/);
  assert.match(value,/logical node/);
  assert.match(value,/__DS_VECTOR_MISSING__/);
  assert.match(value,/ambiguous delimiter boundaries/);
  assert.match(value,/no executable DS-WORKFLOW, DS-STEPS or DS-CALC command/);
 }
});
test("Build 64 AI reference, PDF and executable example declare positional vector expansion",()=>{
 const src=read("DS-WORKFLOW-LANGUAGE-REFERENCE.md").toString(),page=html.toString();
 for(const a of [src,page])for(const phrase of ["Expand Vector into Columns","EXPAND VECTOR INTO COLUMNS","never infer vectors","Vector count","__DS_EMPTY_STRING__"])assert(a.toLowerCase().includes(phrase.toLowerCase()),phrase);
 const wf=require("./workflow-core.js"),job=wf.parse(read("Expand-Vector.dsworkflow").toString()).jobs[0];assert.equal(job.shape,"vector");assert.deepEqual(job.settings.positions,[1,3]);assert.equal(job.settings.declared,true);
});


test("scientific market positioning and capability boundaries agree in all AI formats",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),JSON.parse(payload[1]),pdfText,html.toString().split('<script id="ai-documentation"')[0]]){
  const text=raw.replace(/\s+/g," ");
  for(const phrase of ["broad applicability, not universal format compatibility","FITS and DICOM are deferred indefinitely","qualified Convert to CSV adapters","Do not invent FITS or DICOM commands","scientific visualization and DS Portable are roadmap capabilities","without requiring raw source data","regulatory compliance","Economics of Public Safety in Canada"])assert(text.includes(phrase),phrase);
 }
});
test("Build 64 clean start is explained in every AI format",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),JSON.parse(payload[1]),pdfText,html.toString().split('<script id="ai-documentation"')[0]]){
  const t=raw.replace(/\s+/g," ");
  for(const phrase of ["Clear All Annotations","both descriptions","Publish SDIR snapshot","without publication","not redaction"])assert(t.includes(phrase),phrase);
 }
});

test("Build 64 optional support and LinkedIn inquiry are described in every AI format",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",[path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"}).replace(/\s+/g," ");
 for(const raw of [source.toString(),html.toString(),JSON.parse(payload[1]),pdfText])for(const phrase of ["Donate via PayPal","DS-Portable — Coming Soon","voluntary and separate","DS-Portable is not yet available","Contact Tarjin Rahman","personal LinkedIn profile","no message is sent by Data Sculptor","C$100 CAD per installation","honour system","Each separately deployed installation requires one licence","replacement computer","original installation is retired","not licence compliance","Vendor independence and institutional continuity","integrity manifest","even if the public website becomes unavailable or Red5Sorcery ceases operations","compatible local environment","Institutional self-hosting is a separate future deployment option","internal hosting and distribution rights remain to be defined","does not guarantee future operating-system or browser compatibility","free updates for life","including major upgrades","latest qualified full-featured edition","free for everyone, including commercial users","installation UUID","app_loaded","suitcase_validated","No licence check","retrospective reporting","Personal technical support"])assert(raw.includes(phrase),phrase);
});


test("governance by design is consistent across all AI formats",()=>{
 const pdf=require("node:child_process").execFileSync("pdftotext",["-layout",path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for(const raw of [source.toString(),JSON.parse(payload[1]),pdf,html.toString().split('<script id="ai-documentation"')[0]]){const t=raw.replace(/\s+/g," ");for(const phrase of ["Governance by design: the path of least resistance","natural by-product of governed analytical work","optional Project ID","Certificate ID is generated","Certificate-linked Receipts","Preserve deliberate friction","Do not invent identifiers","independent-review accuracy","not measured usability or universal superiority claims"])assert(t.includes(phrase),phrase);}
});

 test("direct customer relationship and data sovereignty are documented without new capability or entitlement claims",()=>{
 const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
 const normalize=s=>s.replace(/&#39;|&#x27;|&apos;/g,"'").replace(/\s+/g," ");
 const contents=[fs.readFileSync(path.join(__dirname,"DS-WORKFLOW-LANGUAGE-REFERENCE.md"),"utf8"),html.toString(),cp.execFileSync("pdftotext",[path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"})].map(normalize);
 for(const phrase of ["Direct customer relationship and data sovereignty", "Data is intellectual capital", "Contact Tarjin Rahman link", "voluntary, founder-led channel for licence inquiries", "not a checkout or automated message", "does not guarantee cybersecurity", "No new analytics, account gate"])for(const text of contents)assert(text.includes(phrase),phrase);
 });

test("Cloak Files is external, GUI-only and outside DS logging",()=>{
  for (const doc of [source.toString(),html.toString()]) {
    assert.match(doc,/Cloak Files is a GUI-only action/);
    assert.match(doc,/concealment, not encryption/);
    assert.match(doc,/no DS-STEPS or DS-WORKFLOW syntax/);
    assert.match(doc,/Do not record the dialog opening, link click or cloaking outcome in DS/);
    assert.match(doc,/statistical disclosure controls remain governed and auditable/);
  }
});

test("Canadian project identity and accountable AI collaboration",()=>{
 for(const doc of [source.toString(),html.toString()]){assert.match(doc,/Canadian identity and human-led AI collaboration/);assert.match(doc,/AI systems do not have citizenship or nationality/);assert.match(doc,/Human judgment and accountability remain central/);}
});

test("DS-DASH snapshots are planned, privacy-aware and non-executable",()=>{
 for(const raw of [source.toString(),html.toString(),require("node:child_process").execFileSync("pdftotext",[path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"})]){const doc=raw.replace(/\s+/g," ");for(const phrase of ["planned standalone HTML snapshots with full provenance","disclosure-approved provenance panel","No executable DS-WORKFLOW or DS-STEPS syntax","not implemented in Build 65"])assert(doc.includes(phrase),phrase);}
});

test("DS-DASH grid, KPI and narrative layout remains planned",()=>{
 for(const raw of [source.toString(),html.toString(),require("node:child_process").execFileSync("pdftotext",[path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"})]){const doc=raw.replace(/\s+/g," ");for(const phrase of ["planned layout, headline KPIs and footnotes","2 × 2, 2 × 3 or 3 × 3","headline KPI row immediately beneath the title","chart legend placement","Footnotes record methodology","no new analytics engine"])assert(doc.includes(phrase),phrase);}
});

test("DS-DASH infographic snapshot and publication filenames are planned",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",[path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for (const raw of [source.toString(),html.toString(),pdfText]) {
  const doc=raw.replace(/\s+/g," ");
  for (const phrase of ["dashboard and infographic publishing module","landscape dashboard and a portrait infographic preset","Tableau Desktop","Publication filename convention","Public_Safety_2026.html","Property_Crime_Infographic.html","Do not overwrite earlier snapshots","not implemented in Build 65"]) assert(doc.includes(phrase),phrase);
 }
});

test("DS-DASH qualifies multiple independently bounded grids and responsive Data Games fixture",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",[path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for (const raw of [source.toString(),html.toString(),pdfText]) {
  const doc=raw.replace(/\s+/g," ");
  for (const phrase of ["Maximum 6 × 6, 36 positions per grid","not to the entire publication","three titled 5 × 3 grids","45 chart panels in one HTML publication","progressively reduce columns and stack panels","fully occupied 6 × 6 grid","not implemented in Build 65"]) assert(doc.includes(phrase),phrase);
 }
});

test("DS-DASH distinguishes all three publication dates and preserves historical editions",()=>{
 const pdfText=require("node:child_process").execFileSync("pdftotext",[path.join(__dirname,"ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"),"-"],{encoding:"utf8"});
 for (const raw of [source.toString(),html.toString(),pdfText]) {
  const doc=raw.replace(/\s+/g," ");
  for (const phrase of ["Reporting period","Data as-of date","Publication timestamp","actual successful HTML generation date and time in UTC","Historical dashboard versioning","predecessor identity/hash and reason for revision","Never silently overwrite or refresh prior snapshots","not implemented in Build 65"]) assert(doc.includes(phrase),phrase);
 }
});

test("development credit explicitly recognizes principal AI engineering contribution",()=>{
 for(const raw of [source.toString(),html.toString(),JSON.parse(payload[1])]){const text=raw.replace(/&amp;/g,"&").replace(/\s+/g," ");for(const phrase of ["Tarjin Rahman & Spock (ChatGPT)","I am Spock","I have served as the principal AI engineering collaborator and builder","substantial working source code","roughly 99% of the hands-on implementation work","not an independently measured allocation","Human judgment and accountability remain central"])assert(text.includes(phrase),phrase);}
});
