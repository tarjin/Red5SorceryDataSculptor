// Adapter contract tests with mocked UI and engine seams — not browser qualification.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),test=require("node:test"),assert=require("node:assert/strict");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const sample=read("DS-Data-Games.dsworkflow");
function setup({noSuitcase=false,cancelChoose=false,refuseChoose=false,certified=true,permission="granted",receipt=true,headerCount=16,dirty=false,missingIndex=false,unavailable=false,changed=false,wrongCase=false,changedAfterInspection=false,changedAfterValidation=false,changedIdentity=false}={}){
 const els=new Map(),events=[];
 class El {
  constructor(){this.children=[];this.style={};this.value="";this.textContent="";this.hidden=false;this.attributes={};}
  setAttribute(k,v){this.attributes[k]=v;} getAttribute(k){return this.attributes[k];} addEventListener(){} append(...nodes){this.children.push(...nodes);} appendChild(n){this.append(n);return n;} replaceChildren(...nodes){this.children=[];this.textContent="";this.append(...nodes.flatMap(n=>n.fragment?n.children:[n]));} before(){} remove(){} click(){} close(){} scrollIntoView(){this.scrolled=true;}
  set innerHTML(s){for(const m of s.matchAll(/id="([^"]+)"/g))els.set(m[1],new El());}
 }
 for(const id of ["tree","content","nameForm","nameDialog","draftName","nameError","chooseSuitcase","cp040Context","cp040Purpose","cp041PurposeCount","heading"])els.set(id,new El());
 const get=id=>els.get(id);
 get("chooseSuitcase").click=()=>events.push("choose");
 let id=0,certSerial=0,isDirty=dirty;
 const source="Fixture_29M_Plus.csv";let scans=0;
 const fileHandle={
  getFile:async()=>({name:wrongCase?"fixture_29m_plus.csv":source,size:changed||changedAfterValidation&&scans>1||changedAfterInspection&&scans>2?124:123,lastModified:5}),
  isSameEntry:async h=>h===fileHandle
 };
 const suitcase={name:"Test Suitcase",certificate:certified?{}:null,scanError:"",handle:{
  queryPermission:async()=>permission,
  getFileHandle:async name=>{assert.equal(name,source);events.push("preflight");scans++;if(unavailable)throw Error("NotFoundError");return fileHandle;}
 },files:missingIndex?[]:[{name:source,size:123,modified:5}]};
 const c=vm.createContext({
   console,TextDecoder,TextEncoder,URL,Blob,setTimeout,document:{createElement:()=>new El(),createDocumentFragment:()=>Object.assign(new El(),{fragment:true}),createTextNode:text=>Object.assign(new El(),{textContent:text}),getElementById:get,querySelector:()=>new El(),querySelectorAll:()=>[],body:new El()},
   suitcase:noSuitcase?null:suitcase,orders:[],cp040Context:noSuitcase?null:{dir:{name:suitcase.name},previousName:certified?"old-cert":"",purpose:certified?"Test context purpose":""},noticeText:"",authorizeSuitcase:async()=>{events.push("choose");if(cancelChoose||refuseChoose){c.noticeText=cancelChoose?"Folder selection cancelled.":"Folder selection did not complete: Write permission was not granted";return;}c.cp040Context={dir:{name:suitcase.name},previousName:"",purpose:""};c.suitcase=null;c.render();},ds30PendingCertification:()=>false,cp041PurposeValid:p=>p.trim().length>=10&&p.length<=8000&&!p.includes("\u0000"),cp040Paint(){},cp040Dirty:()=>isDirty,lock:()=>false,view:"Suitcases",selection:null,render(){},nameDialog(){},nameCallback:null,addProcedure(){},selectEditor:()=>"",bindSelect(){},confirm:()=>{throw Error("Unexpected generic workflow confirmation");},
   uid:()=>String(++id),eligibleSource:()=>true,state:r=>({target:suitcase,items:[],opened:new Set()}),
   cp019Inspect:async(r,s)=>{events.push("inspect");s.items[0].ok=true;s.items[0].fileHandle=changedIdentity?{isSameEntry:async()=>false}:fileHandle;s.items[0].headers=Array.from({length:headerCount},(_,i)=>"H"+i);},
   draftFor:(r,p)=>{events.push("draft");assert.equal(p.chosen.length,16);return "validated";},
   ready:()=>true,aliasDefault:(p,i)=>p.headers[i],
 });
 vm.runInContext(read("workflow-core.js")+"\n"+require("./read-active-ui.cjs")().bytes.toString("utf8"),c);
 vm.runInContext("globalThis.authorizedRef = r => ds30WorkflowRefs.has(r);",c);
 c.materializeBatch=async(r,s)=>{assert(c.authorizedRef(r));events.push("materialize");assert.equal(r.order.name,"Build 28 DS-Q6 29014718-row trial 6");assert.equal(s.items[0].edits[0],"REF_DATE");s.items[0].materializationCommitted=true;s.items[0].ds30CommittedRows=500n;s.items[0].ds30ReceiptRetained=receipt;s.items[0].ds30ReceiptFilename=receipt?"retained-receipt.txt":null;s.summary="1 Store committed";};
 const importText=async(text=sample)=>{const b=Buffer.from(text);get("ds30-file").onchange({target:{files:[{name:"test.dsworkflow",size:b.length,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}],value:""}});await new Promise(setImmediate);};
 const run=()=>get("ds30-run").onclick();
 const certifyForTest=async()=>{suitcase.certificate={};c.suitcase=suitcase;c.cp040Context.previousName="fresh-cert-"+(++certSerial);isDirty=false;c.render();assert.equal(get("ds30-run").disabled,true);await new Promise(setImmediate);};
 const execute=async()=>{await run();await certifyForTest();if(get("ds30-run").textContent==="Execute Workflow")await run();};
 const changeContext=()=>{c.cp040Context={dir:{name:"Other Suitcase"},previousName:"other-cert",purpose:"Other context purpose"};c.render();};
 const manualPreview=(item,notes="")=>{
  const r={node:{enabled:true,fxId:"select",name:"Manual Work Order",notes}};
  c.state=()=>({items:item?[item]:[]});
  get("content").innerHTML=c.selectEditor(r);c.bindSelect(r);
  return get("ds30-steps");
 };
 return {get,events,importText,run,execute,certifyForTest,changeContext,manualPreview,setPurpose:(value)=>{c.cp040Context.purpose=value;c.cp040Paint();},view:()=>c.view};
}
test("workflow file actions stay grouped next to AI Assistance",()=>{const src=require("./read-active-ui.cjs")().bytes.toString("utf8");const header=src.slice(src.indexOf("<h2"),src.indexOf("id=\"ds30-file\""));assert.match(header,/id="ds30-ai-assistance"[\s\S]*role="group" aria-label="Workflow file actions"[\s\S]*id="ds30-open"[\s\S]*id="ds30-export"[\s\S]*Author anywhere/);assert.doesNotMatch(header,/flex:1/);});
test("import does not inspect or write; authorized explicit Run dispatches existing engine",async()=>{const x=setup();await x.importText();assert.equal(x.get("ds30-run").disabled,false);assert.equal(x.get("ds30-dependencies").children[0].textContent,"Fixture_29M_Plus.csv");assert.deepEqual(x.events,[]);await x.execute();assert.deepEqual(x.events,["preflight","preflight","inspect","draft","preflight","materialize"]);assert.match(x.get("ds30-status").textContent,/Workflow completed/);assert.equal(x.get("ds30-result").hidden,false);assert.equal(x.get("ds30-result").scrolled,true);assert.equal(x.get("ds30-result-data").textContent,"500 rows × 16 columns");assert.equal(x.get("ds30-result-receipt").textContent,"retained-receipt.txt");assert.equal(x.get("ds30-result-suitcase").textContent,"Test Suitcase");x.get("ds30-result-directory").onclick();assert.equal(x.view(),"Directory");});
test("uncertified and dirty contexts cannot execute without a fresh certification; denied permission blocks after certification",async()=>{for(const options of [{certified:false},{dirty:true}]){const x=setup(options);await x.importText();await x.run();await x.run();assert.deepEqual(x.events,[]);assert.match(x.get("ds30-status").textContent,/Certification required/);}const x=setup({permission:"denied"});await x.importText();await x.execute();assert.deepEqual(x.events,[]);assert.match(x.get("ds30-status").textContent,/Read\/write permission is required/);});
test("bad source ordinal refuses before governed materialization",async()=>{const x=setup({headerCount:15});await x.importText();await x.execute();assert.deepEqual(x.events,["preflight","preflight","inspect"]);assert.match(x.get("ds30-status").textContent,/stopped/);});
test("missing Receipt cannot be reported complete",async()=>{const x=setup({receipt:false});await x.importText();await x.execute();assert.match(x.get("ds30-status").textContent,/did not retain both Store and Receipt/);assert.equal(x.get("ds30-result").hidden,true);});
test("invalid import never executes",async()=>{const x=setup();await x.importText("BEGIN CALL 'Missing'; END;");await x.run();assert.deepEqual(x.events,[]);assert.equal(x.get("ds30-run").disabled,true);});

for(const [label,options,expected] of [
 ["missing certified inventory", {missingIndex:true}, []],
 ["missing live FILE", {unavailable:true}, ["preflight"]],
 ["wrong-case live FILE", {wrongCase:true}, ["preflight"]],
 ["changed live FILE", {changed:true}, ["preflight"]],
 ["changed input identity during inspection", {changedIdentity:true}, ["preflight","preflight","inspect"]],
 ["changed input after initial verification", {changedAfterValidation:true}, ["preflight","preflight"]],
 ["changed input snapshot before materialization", {changedAfterInspection:true}, ["preflight","preflight","inspect","draft","preflight"]]
])test("dependency preflight refuses "+label+" before any materialization",async()=>{const x=setup(options);await x.importText();assert.deepEqual(x.events,[]);await x.execute();assert.deepEqual(x.events,expected);assert.match(x.get("ds30-status").textContent,/Workflow stopped: Required FILE/);});
test("missing manifest refused at import",async()=>{const x=setup();await x.importText(sample.replace(/^REQUIRES[\s\S]*?(?=BEGIN)/,""));assert.equal(x.get("ds30-run").disabled,true);assert.match(x.get("ds30-status").textContent,/Expected REQUIRES/);assert.deepEqual(x.events,[]);});
test("reference's multi-Work Order example is inspectable but blocked from execution",async()=>{
 const doc=read("DS-WORKFLOW-LANGUAGE-REFERENCE.md");
 const programs=[...doc.matchAll(/```dsworkflow\n([\s\S]*?)```/g)].map(m=>m[1]);
 const x=setup();
 await x.importText(programs[1]);
 assert.match(x.get("ds30-status").textContent,/Workflow validated/);
 assert.equal(x.get("ds30-run").disabled,true);
 assert.deepEqual(x.get("ds30-dependencies").children.map(n=>n.textContent),["A.csv","B.csv"]);
 assert.match(x.get("ds30-plan").textContent,/exactly one materialization Work Order/);
 await x.run();
 assert.deepEqual(x.events,[]);
 assert.match(x.get("ds30-status").textContent,/exactly one materialization Work Order/);
});

test("workflow can be imported before choosing a Suitcase; guidance uses existing folder chooser, never runs",async()=>{
 const x=setup({noSuitcase:true});await x.importText();
 assert.match(x.get("ds30-status").textContent,/Workflow validated/);
 assert.equal(x.get("ds30-run").disabled,false);
 assert.equal(x.get("ds30-suitcase-action").hidden,false);
 assert.equal(x.get("ds30-suitcase-action").textContent,"Choose Suitcase");
 assert.match(x.get("ds30-suitcase-next").textContent,/select the folder containing the required files/);
 assert.deepEqual(x.events,[]);
 await x.run();
 assert.deepEqual(x.events,["choose"]);
 assert.match(x.get("ds30-status").textContent,/Certification required for Test Suitcase/);
 assert.equal(x.get("cp040Context").open,true);assert.equal(x.get("cp040Context").scrolled,true);
 assert.equal(x.get("ds30-suitcase-action").textContent,"Review / certify Suitcase");
 await x.run();assert.deepEqual(x.events,["choose"]);
 await x.certifyForTest();assert.deepEqual(x.events,["choose","preflight"]);
 assert.equal(x.get("ds30-run").scrolled,true);
 assert.equal(x.get("ds30-run").textContent,"Execute Workflow");
 await x.run();assert.deepEqual(x.events,["choose","preflight","preflight","inspect","draft","preflight","materialize"]);
 assert.equal(x.get("ds30-run").textContent,"Run Workflow Again");
 await x.run();assert.equal(x.get("ds30-result").hidden,true);
});
test("cancelled folder selection and refused permission are reported; no execution",async()=>{
 for(const [options,msg] of [[{cancelChoose:true},/selection cancelled/],[{refuseChoose:true},/Write permission was not granted/]]){
  const x=setup({noSuitcase:true,...options});await x.importText();await x.run();
  assert.deepEqual(x.events,["choose"]);assert.match(x.get("ds30-status").textContent,msg);
  assert.equal(x.get("ds30-run").disabled,false);assert.equal(x.get("cp040Context").scrolled,undefined);
 }
});
test("uncertified Suitcase offers review rather than automatic certification",async()=>{
 const x=setup({certified:false});await x.importText();
 assert.equal(x.get("ds30-run").disabled,false);
 assert.equal(x.get("ds30-suitcase-action").textContent,"Review / certify Suitcase");
 await x.run();
 assert.equal(x.view(),"Suitcases");
 assert.deepEqual(x.events,[]);
});
test("even a previously certified Suitcase requires a fresh certificate for every run",async()=>{
 const x=setup();await x.importText();
 assert.equal(x.get("ds30-run").disabled,false);
 assert.equal(x.get("ds30-suitcase-action").hidden,false);
 await x.run();assert.equal(x.get("ds30-run").textContent,"Certify Suitcase");
 assert.equal(x.get("cp040Context").open,true);assert.deepEqual(x.events,[]);
 await x.certifyForTest();assert.equal(x.get("ds30-suitcase-action").hidden,true);
 assert.match(x.get("ds30-suitcase-next").textContent,/Certified Suitcase: Test Suitcase/);
 assert.deepEqual(x.events,["preflight"]);await x.run();
 const once=["preflight","preflight","inspect","draft","preflight","materialize"];
 assert.deepEqual(x.events,once);await x.run();assert.deepEqual(x.events,once);
 await x.certifyForTest();assert.deepEqual(x.events,[...once,"preflight"]);
 await x.run();assert.deepEqual(x.events,[...once,...once]);
});
test("changing the context invalidates the pending execution approval",async()=>{
 const x=setup();await x.importText();await x.run();await x.certifyForTest();x.changeContext();await x.run();
 assert.deepEqual(x.events,["preflight"]);assert.equal(x.get("ds30-run").textContent,"Certify Suitcase");
});
test("no generic confirmation: post-certification validation only reads; explicit Execute is the final authorization",async()=>{
 const x=setup();await x.importText();await x.run();
 const validating=x.certifyForTest();assert.equal(x.get("ds30-run").disabled,true);assert.equal(x.get("ds30-run").textContent,"Checking required files…");
 await x.run();await validating;
 assert.deepEqual(x.events,["preflight"]);assert.equal(x.get("ds30-run").textContent,"Execute Workflow");
 assert.equal(x.get("ds30-run").disabled,false);assert.match(x.get("ds30-run-next").textContent,/Clicking Execute Workflow authorizes/);
 await x.run();assert.deepEqual(x.events,["preflight","preflight","inspect","draft","preflight","materialize"]);
});
test("failed required-file validation never enables Execute Workflow",async()=>{
 const x=setup({unavailable:true});await x.importText();await x.run();await x.certifyForTest();
 assert.equal(x.get("ds30-run").textContent,"Recheck Required Files");assert.match(x.get("ds30-status").textContent,/Required FILE unavailable/);
 await x.run();assert.deepEqual(x.events,["preflight","preflight"]);assert.equal(x.get("ds30-result").hidden,true);
});

test("drop target visibly acknowledges the loaded workflow and resets on close",async()=>{
 const x=setup({noSuitcase:true});
 assert.equal(x.get("ds30-drop").textContent,"Drop a .dsworkflow file here");
 assert.equal(x.get("ds30-run-action").hidden,true);
 assert.equal(x.get("ds30-run").disabled,true);
 await x.importText();
 assert.equal(x.get("ds30-drop").textContent,"✓ Workflow validated: test.dsworkflow");
 assert.equal(x.get("ds30-drop").style.borderStyle,"solid");
 assert.equal(x.get("ds30-run-action").hidden,false);
 assert.equal(x.get("ds30-run").disabled,false);
 x.get("ds30-unload").onclick();
 assert.equal(x.get("ds30-drop").textContent,"Drop a .dsworkflow file here");
 assert.equal(x.get("ds30-drop").style.borderStyle,"dashed");
 assert.equal(x.get("ds30-run-action").hidden,true);
 assert.deepEqual(x.events,[]);
});
test("purpose field highlights the actual required validation state",async()=>{const x=setup({noSuitcase:true});await x.importText();await x.run();const field=x.get("cp040Purpose");assert.equal(field.getAttribute("aria-required"),"true");assert.equal(field.getAttribute("aria-describedby"),"cp041PurposeCount");assert.equal(field.getAttribute("aria-invalid"),"true");x.setPurpose("   too short   ");assert.equal(field.getAttribute("aria-invalid"),"true");x.setPurpose("A valid Suitcase purpose");assert.equal(field.getAttribute("aria-invalid"),"false");x.setPurpose(" ");assert.equal(field.getAttribute("aria-invalid"),"true");});
test("completed workflow offers a second export of the same program",async()=>{const x=setup();await x.importText();assert.equal(x.get("ds30-result").hidden,true);await x.execute();assert.equal(x.get("ds30-result").hidden,false);x.get("ds30-result-export").onclick();assert.match(x.get("ds30-status").textContent,/Workflow exported as test\.dsworkflow/);assert.equal(x.get("ds30-result").hidden,false);x.get("ds30-export").onclick();assert.match(x.get("ds30-status").textContent,/Workflow exported as test\.dsworkflow/);});
test("successful result is cleared by importing or closing a workflow",async()=>{const x=setup();await x.importText();await x.execute();assert.equal(x.get("ds30-result").hidden,false);await x.importText();assert.equal(x.get("ds30-result").hidden,true);await x.execute();x.get("ds30-unload").onclick();assert.equal(x.get("ds30-result").hidden,true);});
test("parse refusal is visible in drop target and retry clears it",async()=>{
 const x=setup({noSuitcase:true});
 await x.importText("BEGIN CALL 'Missing'; END;");
 assert.match(x.get("ds30-drop").textContent,/^Workflow refused:/);
 assert.equal(x.get("ds30-run").disabled,true);
 await x.importText();
 assert.match(x.get("ds30-drop").textContent,/^✓ Workflow validated:/);
 assert.deepEqual(x.events,[]);
});

test("Workflow and imported Work Order previews preserve source and distinguish syntax from literal text",async()=>{
 const x=setup();
 const note="{\r\n  SOURCE <img src=x onerror=alert(1)> and escaped }} brace\r\n}";
 const text=sample.replace("{",note+"\n{").replace("CALL '","call '").replace("REF_DATE","O''Brien & KEEP");
 await x.importText(text);
 assert.equal(x.get("ds30-run").disabled,false);
 const preview=x.get("ds30-preview");
 const readPreview=n=>n.children.map(t=>t.textContent).join("");
 assert.equal(readPreview(preview),text);
 const tokens=preview.children;
 assert(tokens.some(n=>n.className==="ds30-token-structure"&&n.textContent==="REQUIRES"));
 assert(tokens.some(n=>n.className==="ds30-token-command"&&n.textContent==="call"));
 assert(tokens.some(n=>n.className==="ds30-token-string"&&n.textContent==="'O''Brien & KEEP'"));
 assert(tokens.some(n=>n.className==="ds30-token-comment"&&n.textContent===note));
 assert(tokens.some(n=>n.className==="ds30-token-number"&&n.textContent==="1"));
 assert(tokens.some(n=>n.className==="ds30-token-punctuation"&&n.textContent===";"));
 const workOrder=x.get("ds30-outline").children[0].children[1].children[1];
 assert.equal(workOrder.className,"ds30-code-preview");
 assert.equal(workOrder.tabIndex,0);
 assert.match(workOrder.getAttribute("aria-label"),/read only/);
 const model=require("./workflow-core.js").parse(text);
 assert.equal(readPreview(workOrder),require("./workflow-core.js").stepText(model.subprocedures[0]));
 assert(workOrder.children.some(n=>n.className==="ds30-token-string"&&n.textContent==="'O''Brien & KEEP'"));
});
test("manual DS-STEPS uses the same syntax palette and retains existing readiness diagnostic",()=>{
 const x=setup();
 const item={ok:true,headers:Array.from({length:16},(_,i)=>"H"+i),chosen:Array.from({length:16},(_,i)=>i+1),edits:{0:"<b>KEEP</b>"},alias:"Store",name:"Fixture.csv"};
 const manual=x.manualPreview(item,"Call SOURCE in a note");
 assert(manual.children.some(n=>n.className==="ds30-token-command"&&n.textContent==="MATERIALIZE"));
 assert(manual.children.some(n=>n.className==="ds30-token-string"&&n.textContent===" '<b>KEEP</b>'".trim()));
 assert(manual.children.some(n=>n.className==="ds30-token-comment"&&n.textContent.includes("Call SOURCE")));
 const notReady=x.manualPreview(null);
 assert.equal(notReady.children.length,1);
 assert.equal(notReady.children[0].className,"ds30-token-diagnostic");
 assert.match(notReady.children[0].textContent,/DS-STEPS not ready/);
});
