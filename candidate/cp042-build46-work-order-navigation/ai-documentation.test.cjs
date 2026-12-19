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
  assert.match(md,/2026-12-19 r02 \(DS-CALC escape syntax correction\)/);
  assert.match(html.toString(),/2026-12-19 r02 \(DS-CALC escape syntax correction\)/);
});

