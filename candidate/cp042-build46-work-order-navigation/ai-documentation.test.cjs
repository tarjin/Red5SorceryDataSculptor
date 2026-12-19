// Documentation release gate: node --test ai-documentation.test.cjs
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const vm=require("node:vm");
const read=name=>fs.readFileSync(path.join(__dirname,name));
const source=read("DS-WORKFLOW-LANGUAGE-REFERENCE.md");
const html=read("ai/index.html");
const pdf=read("ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf");
const manifest=JSON.parse(read("ai/documentation-manifest.json"));
const hash=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
const payload=html.toString().match(/<script id="ai-documentation" type="application\/json">([\s\S]+?)<\/script>/);
test("canonical guide, embedded text, generated PDF and manifest agree",()=>{
  assert.equal(manifest.source,"DS-WORKFLOW-LANGUAGE-REFERENCE.md");
  assert.equal(hash(source),manifest.source_sha256);
  assert.equal(hash(html),manifest.page_sha256);
  assert.equal(hash(pdf),manifest.pdf_sha256);
  assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
  assert(payload);
  assert.equal(JSON.parse(payload[1]),source.toString());
  assert.equal(read("ai-page.template.html").toString().replace("__AI_DOCUMENTATION_JSON__",payload[1]),html.toString());
});
test("current LABS version, scope, privacy, navigation and capability limits",()=>{
  const md=source.toString(), page=html.toString();
  assert.match(md,/CP042 Build 46 Work Order Navigation LABS candidate/);
  assert.match(page,/Matches the CP042 Build 46 Work Order Navigation LABS candidate/);
  assert.match(md,/Build 46 navigation and human\/AI round trip/);
  assert.match(md,/Group-wise and sequential DS-CALC modes are planned, not supported by Build 46/);
  assert.match(md,/Multi-Work-Order sequences can parse but cannot execute yet/);
  assert.match(md,/not a DS-WORKFLOW or DS-STEPS executable operation/);
  assert.doesNotMatch(md,/Build 46 group-wise|Build 47 sequential|cp042-build33-build-csv\/|Build 45 DS-CALC development candidate/);
});
test("Copy AI Documentation and manual fallback use exactly the canonical Markdown",async()=>{
  const els={};
  for(const id of ["copy-doc","copy-status","manual-copy","manual-text","ai-documentation"]){
    els[id]={dataset:{},disabled:true,hidden:true,open:false,addEventListener(event,fn){this[event]=fn;},focus(){this.focused=true;},select(){this.selected=true;}};
  }
  els["ai-documentation"].textContent=payload[1];
  const js=html.toString().match(/<script>\s*([\s\S]+?)<\/script>/)[1];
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
  const calc=require("./calc-core"),wf=require("./workflow-core");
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
  assert.match(md,/2026-12-19 r04 \(DS-CALC fragment boundary qualification\)/);
  assert.match(html.toString(),/2026-12-19 r04 \(DS-CALC fragment boundary qualification\)/);
});

test("worked three-layer example matches canonical serialization and executes after import",async()=>{
  const calc=require("./calc-core"),wf=require("./workflow-core");
  const md=source.toString();
  function documented(label){
    const lines=md.split("\n").filter(line=>line.startsWith(label));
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
  const calc=require("./calc-core"),wf=require("./workflow-core");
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

