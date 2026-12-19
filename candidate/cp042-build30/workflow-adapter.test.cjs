// Adapter contract tests with mocked UI and engine seams — not browser qualification.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),test=require("node:test"),assert=require("node:assert/strict");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const sample=read("DS-Data-Games.dsworkflow");
function setup({clipboard="available",noSuitcase=false,cancelChoose=false,refuseChoose=false,certified=true,permission="granted",receipt=true,headerCount=16,extraFiles=[],dirty=false,missingIndex=false,unavailable=false,changed=false,wrongCase=false,changedAfterInspection=false,changedAfterValidation=false,changedIdentity=false}={}){
 const els=new Map(),events=[],downloads=[],copies=[];
 class El {
  constructor(){this.children=[];this.style={};this.value="";this.textContent="";this.hidden=false;this.attributes={};this.open=false;}
  get textContent(){return this.children.length?this.children.map(n=>n.textContent).join(""):this._text||"";}set textContent(t){this._text=String(t);this.children=[];}
  setAttribute(k,v){this.attributes[k]=v;} getAttribute(k){return this.attributes[k];} addEventListener(k,fn){(this.listeners??={})[k]=fn;} append(...nodes){this.children.push(...nodes);} appendChild(n){this.append(n);return n;} replaceChildren(...nodes){this.children=[];this._text="";this.append(...nodes.flatMap(n=>n.fragment?n.children:[n]));} before(){} remove(){} click(){return this.onclick?.();} showModal(){this.open=true;} close(){this.open=false;this.listeners?.close?.();} focus(){this.focused=true;} select(){this.selected=true;} scrollIntoView(){this.scrolled=true;}
  set innerHTML(s){for(const m of s.matchAll(/id="([^"]+)"/g))els.set(m[1],new El());}
 }
 for(const id of ["tree","content","nameForm","nameDialog","draftName","nameError","chooseSuitcase","cp040Context","cp040Purpose","cp041PurposeCount","heading"])els.set(id,new El());
 const get=id=>els.get(id);
 get("chooseSuitcase").click=()=>events.push("choose");
 let id=0,certSerial=0,isDirty=dirty;const states=new WeakMap();
 const source="Fixture_29M_Plus.csv";let scans=0;const otherHandles=new Map(extraFiles.map(name=>{const h={getFile:async()=>({name,size:123,lastModified:5}),isSameEntry:async x=>x===h};return [name,h];}));
 const fileHandle={
  getFile:async()=>({name:wrongCase?"fixture_29m_plus.csv":source,size:changed||changedAfterValidation&&scans>1||changedAfterInspection&&scans>2?124:123,lastModified:5}),
  isSameEntry:async h=>h===fileHandle
 };
 const suitcase={name:"Test Suitcase",certificate:certified?{}:null,scanError:"",handle:{
  queryPermission:async()=>permission,
  getFileHandle:async name=>{assert(name===source||otherHandles.has(name));events.push("preflight");scans++;if(unavailable)throw Error("NotFoundError");return otherHandles.get(name)||fileHandle;}
 },files:missingIndex?[]:[{name:source,size:123,modified:5},...extraFiles.map(name=>({name,size:123,modified:5}))]};
 const c=vm.createContext({
   console,TextDecoder,TextEncoder,navigator:clipboard==="unavailable"?{}:{clipboard:{writeText:async t=>{if(clipboard==="denied")throw Error("denied");copies.push(t);}}},URL:{createObjectURL:blob=>{downloads.push(blob);return "blob:fixture";},revokeObjectURL(){}},Blob,setTimeout,document:{createElement:()=>new El(),createDocumentFragment:()=>Object.assign(new El(),{fragment:true}),createTextNode:text=>Object.assign(new El(),{textContent:text}),createRange:()=>({selectNodeContents(n){this.node=n;}}),getSelection:()=>({removeAllRanges(){},addRange(r){r.node.selected=true;}}),getElementById:get,querySelector:()=>new El(),querySelectorAll:()=>[],body:new El()},
   suitcase:noSuitcase?null:suitcase,orders:[],cp040Context:noSuitcase?null:{dir:{name:suitcase.name},previousName:certified?"old-cert":"",purpose:certified?"Test context purpose":""},noticeText:"",authorizeSuitcase:async()=>{events.push("choose");if(cancelChoose||refuseChoose){c.noticeText=cancelChoose?"Folder selection cancelled.":"Folder selection did not complete: Write permission was not granted";return;}c.cp040Context={dir:{name:suitcase.name},previousName:"",purpose:""};c.suitcase=null;c.render();},ds30PendingCertification:()=>false,cp041PurposeValid:p=>p.trim().length>=10&&p.length<=8000&&!p.includes("\u0000"),cp040Paint(){},cp040Dirty:()=>isDirty,lock:()=>false,view:"Suitcases",selection:null,render(){},nameDialog(){},nameCallback:null,addProcedure(){},selectEditor:()=>"",bindSelect(){},confirm:()=>{throw Error("Unexpected generic workflow confirmation");},
   uid:()=>String(++id),eligibleSource:()=>true,
   state:r=>{if(!states.has(r.node))states.set(r.node,{target:suitcase,items:[],opened:new Set()});return states.get(r.node);},
   lookup:id=>{for(const o of c.orders){if(o.id===id)return {kind:"order",node:o,order:o,list:c.orders};for(const n of o.workOrders)if(n.id===id)return {kind:"procedure",node:n,order:o,list:o.workOrders};}return null;},
   chooseNode:id=>{c.selection=id;c.view="Transformations";c.render();},
   cp019Inspect:async(r,s)=>{events.push("inspect");s.items[0].ok=true;s.items[0].fileHandle=changedIdentity?{isSameEntry:async()=>false}:(otherHandles.get(s.items[0].name)||fileHandle);s.items[0].headers=Array.from({length:headerCount},(_,i)=>"H"+i);},
   draftFor:(r,p)=>{events.push("draft");assert(p.chosen.length>0);return "validated";},
   ready:()=>true,aliasDefault:(p,i)=>p.headers[i],
 });
 vm.runInContext(read("workflow-core.js")+"\n"+require("./read-active-ui.cjs")().bytes.toString("utf8"),c);
 vm.runInContext("globalThis.authorizedRef = r => ds30WorkflowRefs.has(r); globalThis.manualStart=ds30ManualStart; globalThis.manualSuccess=ds30ManualSuccess;",c);
 c.materializeBatch=async(r,s)=>{assert(c.authorizedRef(r));events.push("materialize");c.executed={notes:r.node.notes,alias:s.items[0].edits[0],columns:[...s.items[0].chosen]};assert(c.orders.includes(r.order));assert(r.order.workOrders.includes(r.node));s.items[0].materializationCommitted=true;s.items[0].ds30CommittedRows=500n;s.items[0].ds30ReceiptRetained=receipt;s.items[0].ds30ReceiptFilename=receipt?"retained-receipt.txt":null;s.summary="1 Store committed";};
 const importText=async(text=sample)=>{const b=Buffer.from(text);get("ds30-file").onchange({target:{files:[{name:"test.dsworkflow",size:b.length,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}],value:""}});await new Promise(setImmediate);};
 const run=()=>get("ds30-run").onclick();
 const certifyForTest=async()=>{suitcase.certificate={};c.suitcase=suitcase;c.cp040Context.previousName="fresh-cert-"+(++certSerial);isDirty=false;c.render();assert.equal(get("ds30-run").disabled,true);await new Promise(setImmediate);};
 const execute=async()=>{await run();await certifyForTest();if(get("ds30-run").textContent==="Execute Workflow")await run();};
 const changeContext=()=>{c.cp040Context={dir:{name:"Other Suitcase"},previousName:"other-cert",purpose:"Other context purpose"};c.render();};
 return {get,events,downloads,copies,c,suitcase,importText,run,execute,certifyForTest,changeContext,setPurpose:(value)=>{c.cp040Context.purpose=value;c.cp040Paint();},view:()=>c.view};
}
test("workflow file actions stay grouped next to AI Assistance",()=>{const src=require("./read-active-ui.cjs")().bytes.toString("utf8");const header=src.slice(src.indexOf("<h2"),src.indexOf("id=\"ds30-file\""));assert.match(header,/id="ds30-ai-assistance"[\s\S]*role="group" aria-label="Workflow file actions"[\s\S]*id="ds30-open"[\s\S]*id="ds30-view"[\s\S]*id="ds30-export"[\s\S]*Author anywhere/);assert.doesNotMatch(header,/flex:1/);});
test("import does not inspect or write; authorized explicit Run dispatches existing engine",async()=>{const x=setup();await x.importText();assert.equal(x.get("ds30-run").disabled,false);assert.equal(x.get("ds30-dependencies").children[0].textContent,"Fixture_29M_Plus.csv");assert.deepEqual(x.events,[]);await x.execute();assert.deepEqual(x.events,["preflight","inspect","draft","preflight","preflight","draft","preflight","materialize"]);assert.match(x.get("ds30-status").textContent,/Workflow completed/);assert.equal(x.get("ds30-result").hidden,false);assert.equal(x.get("ds30-result").scrolled,true);assert.equal(x.get("ds30-result-data").textContent,"500 rows × 16 columns");assert.equal(x.get("ds30-result-receipt").textContent,"retained-receipt.txt");assert.equal(x.get("ds30-result-suitcase").textContent,"Test Suitcase");x.get("ds30-result-directory").onclick();assert.equal(x.view(),"Directory");});
test("uncertified and dirty contexts cannot execute without a fresh certification; denied permission blocks after certification",async()=>{for(const options of [{certified:false},{dirty:true}]){const x=setup(options);await x.importText();await x.run();await x.run();assert.deepEqual(x.events,[]);assert.match(x.get("ds30-status").textContent,/Certification required/);}const x=setup({permission:"denied"});await x.importText();await x.execute();assert.deepEqual(x.events,[]);assert.match(x.get("ds30-status").textContent,/Read\/write permission is required/);});
test("bad source ordinal refuses before governed materialization",async()=>{const x=setup({headerCount:15});await x.importText();await x.execute();assert.deepEqual(x.events,["preflight","inspect"]);assert.match(x.get("ds30-status").textContent,/stopped/);});
test("missing Receipt cannot be reported complete",async()=>{const x=setup({receipt:false});await x.importText();await x.execute();assert.match(x.get("ds30-status").textContent,/did not retain both Store and Receipt/);assert.equal(x.get("ds30-result").hidden,true);});
test("invalid import never executes",async()=>{const x=setup();await x.importText("BEGIN CALL 'Missing'; END;");await x.run();assert.deepEqual(x.events,[]);assert.equal(x.get("ds30-run").disabled,true);});

for(const [label,options,expected] of [
 ["missing certified inventory", {missingIndex:true}, []],
 ["missing live FILE", {unavailable:true}, ["preflight"]],
 ["wrong-case live FILE", {wrongCase:true}, ["preflight"]],
 ["changed live FILE", {changed:true}, ["preflight"]],
 ["changed input identity during inspection", {changedIdentity:true}, ["preflight","inspect"]],
 ["changed input after initial verification", {changedAfterValidation:true}, ["preflight","inspect","draft","preflight"]],
 ["changed input snapshot before materialization", {changedAfterInspection:true}, ["preflight","inspect","draft","preflight","preflight"]]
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
 await x.certifyForTest();assert.deepEqual(x.events,["choose","preflight","inspect","draft","preflight"]);
 assert.equal(x.get("ds30-run").scrolled,true);
 assert.equal(x.get("ds30-run").textContent,"Execute Workflow");
 await x.run();assert.deepEqual(x.events,["choose","preflight","inspect","draft","preflight","preflight","draft","preflight","materialize"]);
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
 assert.deepEqual(x.events,["preflight","inspect","draft","preflight"]);await x.run();
 const once=["preflight","inspect","draft","preflight","preflight","draft","preflight","materialize"];
 assert.deepEqual(x.events,once);await x.run();assert.deepEqual(x.events,once);
 await x.certifyForTest();assert.deepEqual(x.events,[...once,"preflight"]);
 await x.run();assert.deepEqual(x.events,[...once,"preflight","preflight","draft","preflight","materialize"]);
});
test("changing the context invalidates the pending execution approval",async()=>{
 const x=setup();await x.importText();await x.run();await x.certifyForTest();x.changeContext();await x.run();
 assert.deepEqual(x.events,["preflight","inspect","draft","preflight"]);assert.equal(x.get("ds30-run").textContent,"Certify Suitcase");
});
test("no generic confirmation: post-certification validation only reads; explicit Execute is the final authorization",async()=>{
 const x=setup();await x.importText();await x.run();
 const validating=x.certifyForTest();assert.equal(x.get("ds30-run").disabled,true);assert.equal(x.get("ds30-run").textContent,"Checking required files…");
 await x.run();await validating;
 assert.deepEqual(x.events,["preflight","inspect","draft","preflight"]);assert.equal(x.get("ds30-run").textContent,"Execute Workflow");
 assert.equal(x.get("ds30-run").disabled,false);assert.match(x.get("ds30-run-next").textContent,/Clicking Execute Workflow authorizes/);
 await x.run();assert.deepEqual(x.events,["preflight","inspect","draft","preflight","preflight","draft","preflight","materialize"]);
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
test("GUI completion displays and exports immutable authorized selection, not unrelated drafts",async()=>{
 const x=setup(),r={order:{name:"T's Master",notes:"Master note"},node:{name:"Materialize first three",notes:"Draft notes"}},s={target:x.suitcase,items:[{}]};
 x.c.manualStart(r,s);x.c.render();assert.equal(x.get("ds30-manual-result").hidden,true);
 const j={result:{},facts:{result:"SUCCESS"},receipt:"success.receipt",route:{base:{store:"Inherited Store"}},auth:{parsed:{source:"Fixture_29M_Plus.csv",storeAlias:null,notes:"Executed note }",columns:[{column:1,alias:"One"},{column:3,alias:"Three"}]}}};
 x.c.manualSuccess(r,s,j);x.c.render();
 assert.equal(x.get("ds30-manual-result").hidden,false);
 r.node.notes="Changed later";j.auth.parsed.columns[0].alias="Changed later";
 x.get("ds30-manual-view").onclick();const text=x.get("ds30-manual-preview").textContent;
 assert.equal(x.get("ds30-manual-preview-box").hidden,false);
 const model=require("./workflow-core.js").parse(text);
 assert.deepEqual(model.requires,["Fixture_29M_Plus.csv"]);assert.equal(model.jobs[0].master,"T's Master");assert.equal(model.jobs[0].store,"Inherited Store");assert.equal(model.jobs[0].notes,"Executed note }");
 assert.deepEqual(model.jobs[0].columns,[{ordinal:1,alias:"One"},{ordinal:3,alias:"Three"}]);
 x.get("ds30-manual-export").onclick();assert.equal(await x.downloads[0].text(),text);
 x.c.manualStart(r,s);x.c.render();assert.equal(x.get("ds30-manual-result").hidden,true);
 x.c.manualSuccess(r,s,{...j,receipt:null});x.c.render();assert.equal(x.get("ds30-manual-result").hidden,true);
});
test("multi-source GUI batch explicitly declines an executable snapshot",()=>{
 const x=setup(),r={order:{name:"Master"},node:{name:"Work"}},s={target:x.suitcase,items:[{},{}]};
 x.c.manualStart(r,s);x.c.render();
 assert.equal(x.get("ds30-manual-result").hidden,false);
 assert.match(x.get("ds30-manual-summary").textContent,/multiple source files/);
 assert.equal(x.get("ds30-manual-export").hidden,true);
});
test("import populates actual editable Workspace; edited draft runs and exports; success export stays immutable",async()=>{
 const x=setup(),W=require("./workflow-core.js");
 await x.importText();assert.equal(x.c.orders.length,0);
 await x.run();await x.certifyForTest();
 assert.equal(x.c.orders.length,1);assert.equal(x.view(),"Transformations");
 const o=x.c.orders[0],n=o.workOrders[0],r=x.c.lookup(n.id),p=x.c.state(r).items[0],original=W.parse(sample);
 assert.equal(o.name,original.procedures[0].name);assert.equal(o.notes,original.procedures[0].notes);
 assert.equal(n.name,original.jobs[0].name);assert.equal(n.notes,original.jobs[0].notes);
 assert.equal(p.alias,original.jobs[0].store);assert.equal(p.name,original.jobs[0].source);
 assert.equal(p.chosen.length,16);assert.equal(p.edits[0],"REF_DATE");
 assert.equal(x.get("tree").inert,false);assert.equal(x.get("content").inert,false);
 assert(!x.events.includes("materialize"));
 p.edits[0]="Revised Alias";n.notes="Revised notes";p.chosen=[1,2];x.c.render();
 x.get("ds30-export").onclick();const revised=W.parse(await x.downloads.at(-1).text());
 assert.equal(revised.jobs[0].notes,"Revised notes");assert.deepEqual(revised.jobs[0].columns,[{ordinal:1,alias:"Revised Alias"},{ordinal:2,alias:"GEO"}]);
 await x.run();assert.equal(x.c.executed.alias,"Revised Alias");assert.deepEqual(x.c.executed.columns,[1,2]);assert.equal(x.c.executed.notes,"Revised notes");
 p.edits[0]="Changed after execution";x.get("ds30-result-export").onclick();assert.equal(W.parse(await x.downloads.at(-1).text()).jobs[0].columns[0].alias,"Revised Alias");
 x.get("ds30-unload").onclick();assert.equal(x.c.orders[0],o);assert.equal(n.notes,"Revised notes");
});
test("conflicting names preserve existing drafts; fresh-certification retry does not duplicate populated orders",async()=>{
 const x=setup(),W=require("./workflow-core.js"),parsed=W.parse(sample);
 const existing={id:"existing",name:parsed.procedures[0].name,workOrders:[{id:"existing-child",name:parsed.jobs[0].name}]};
 x.c.orders.push(existing);await x.importText();await x.run();await x.certifyForTest();
 assert.equal(x.c.orders.length,2);assert.equal(x.c.orders[0],existing);assert.match(x.c.orders[1].name,/\(2\)$/);assert.match(x.c.orders[1].workOrders[0].name,/\(2\)$/);
 assert.match(x.get("ds30-status").textContent,/conflicting name/);
 await x.run();await x.run();await x.certifyForTest();assert.equal(x.c.orders.length,2);
});
test("KEEP ALL hydration uses inspected header defaults; invalid ordinal leaves Workspace unchanged",async()=>{
 const W=require("./workflow-core.js"),model=W.parse(sample);model.subprocedures[0].columns=null;
 const x=setup();await x.importText(W.serialize(model));await x.run();await x.certifyForTest();
 const p=x.c.state(x.c.lookup(x.c.orders[0].workOrders[0].id)).items[0];assert.equal(p.chosen.length,16);assert.equal(p.edits[0],"H0");
 const y=setup({headerCount:15});await y.importText();await y.run();await y.certifyForTest();assert.equal(y.c.orders.length,0);assert.match(y.get("ds30-status").textContent,/KEEP does not match/);
});
test("multi-Work Order scripts populate all native orders in execution order but cannot auto-run sequence",async()=>{
 const doc=read("DS-WORKFLOW-LANGUAGE-REFERENCE.md"),program=[...doc.matchAll(/\x60\x60\x60dsworkflow\n([\s\S]*?)\x60\x60\x60/g)][1][1],x=setup({extraFiles:["A.csv","B.csv"]});
 await x.importText(program);await x.get("ds30-suitcase-action").onclick();await x.certifyForTest();
 assert.equal(x.c.orders.length,2);assert.equal(x.c.orders[0].workOrders.length,2);assert.equal(x.c.orders[1].workOrders.length,1);
 assert.equal(x.get("ds30-run").disabled,true);assert(!x.events.includes("materialize"));
 const first=x.c.state(x.c.lookup(x.c.orders[0].workOrders[0].id)).items[0];assert.equal(first.name,"A.csv");
});
test("View Workflow opens original read-only text immediately after import; copying is explicit and no source is inspected",async()=>{
 const x=setup({noSuitcase:true}),src=require("./read-active-ui.cjs")().bytes.toString("utf8");
 assert.match(src,/<dialog id="ds30-workflow-viewer"/);assert.match(src,/<pre id="ds30-preview" class="ds30-code-preview"/);assert.match(src,/<pre id="ds30-current-preview" hidden class="ds30-code-preview"/);
 assert.equal(x.get("ds30-view").disabled,true);
 const original=sample.replaceAll("\n","\r\n");
 await x.importText(original);assert.equal(x.get("ds30-view").disabled,false);
 x.get("ds30-view").onclick();
 assert.equal(x.get("ds30-workflow-viewer").open,true);assert.equal(x.get("ds30-preview").textContent,original);
 assert.equal(x.get("ds30-view-original").getAttribute("aria-pressed"),"true");assert.equal(x.get("ds30-view-current").disabled,true);
 assert.deepEqual(x.copies,[]);assert.deepEqual(x.events,[]);
 await x.get("ds30-viewer-copy").onclick();assert.deepEqual(x.copies,[original]);assert.match(x.get("ds30-viewer-copy-status").textContent,/Workflow copied/);
 x.get("ds30-viewer-close").onclick();assert.equal(x.get("ds30-workflow-viewer").open,false);
 assert.deepEqual(x.events,[]);x.get("ds30-unload").onclick();assert.equal(x.get("ds30-view").disabled,true);
});
test("viewer exposes the current edited GUI script while preserving the original; invalid drafts cannot be copied",async()=>{
 const x=setup(),W=require("./workflow-core.js");
 await x.importText();await x.run();await x.certifyForTest();
 const n=x.c.orders[0].workOrders[0],p=x.c.state(x.c.lookup(n.id)).items[0];p.edits[0]="Viewer alias";n.notes="Viewer edit";
 const before=x.events.slice();
 x.get("ds30-view").onclick();assert.equal(x.get("ds30-view-current").disabled,false);
 x.get("ds30-view-current").onclick();
 assert.equal(x.get("ds30-current-preview").hidden,false);assert.equal(x.get("ds30-preview").hidden,true);
 const current=x.get("ds30-current-preview").textContent;assert.equal(W.parse(current).jobs[0].columns[0].alias,"Viewer alias");assert.equal(W.parse(current).jobs[0].notes,"Viewer edit");
 await x.get("ds30-viewer-copy").onclick();assert.equal(x.copies.at(-1),current);
 x.get("ds30-view-original").onclick();assert.equal(x.get("ds30-preview").textContent,sample);
 await x.get("ds30-viewer-copy").onclick();assert.equal(x.copies.at(-1),sample);
 p.chosen=[];x.get("ds30-view-current").onclick();assert.equal(x.get("ds30-viewer-copy").disabled,true);assert.match(x.get("ds30-viewer-error").textContent,/Current workflow not ready/);
 const copied=x.copies.length;await x.get("ds30-viewer-copy").onclick();assert.equal(x.copies.length,copied);assert.deepEqual(x.events,before);
});
test("clipboard unavailable or denied selects visible script for manual copying without false success",async()=>{
 for(const clipboard of ["unavailable","denied"]){
  const x=setup({clipboard,noSuitcase:true});await x.importText();x.get("ds30-view").onclick();await x.get("ds30-viewer-copy").onclick();
  assert.deepEqual(x.copies,[]);assert.equal(x.get("ds30-preview").selected,true);assert.equal(x.get("ds30-preview").focused,true);
  assert.match(x.get("ds30-viewer-copy-status").textContent,/Automatic copy unavailable/);
 }
});
test("GUI-only drafts can be inspected in current view before export",async()=>{
 const x=setup(),W=require("./workflow-core.js"),model=W.parse(sample),node={id:"man-child",name:"Manual Work Order",enabled:true,fxId:"select",notes:"GUI notes"},order={id:"man",name:"Manual master",workOrders:[node]};
 x.c.orders.push(order);x.c.state(x.c.lookup(node.id)).items=[{name:model.jobs[0].source,alias:"Manual store",ok:true,headers:["One"],chosen:[1],edits:{0:"One"}}];x.c.render();
 x.get("ds30-view").onclick();assert.equal(x.get("ds30-view-original").disabled,true);
 assert.equal(W.parse(x.get("ds30-current-preview").textContent).jobs[0].name,"Manual Work Order");
 assert.deepEqual(x.events,[]);
});

test("original and Work Order previews have the same safe token palette and preserve exact script",async()=>{
 const x=setup({noSuitcase:true});
 const text=sample.replaceAll("\n","\r\n").replace("REF_DATE","O''Brien & KEEP").replace("{","{SOURCE <img src=x> and escaped }} brace}\r\n{");
 await x.importText(text);x.get("ds30-view").onclick();
 const preview=x.get("ds30-preview");
 assert.equal(preview.textContent,text);
 for(const kind of ["structure","command","string","number","comment","punctuation"])assert(preview.children.some(n=>n.className==="ds30-token-"+kind),kind);
 assert(preview.children.some(n=>n.className==="ds30-token-structure"&&n.textContent==="MASTER"));
 assert(preview.children.some(n=>n.className==="ds30-token-string"&&n.textContent==="'O''Brien & KEEP'"));
 assert(preview.children.some(n=>n.className==="ds30-token-comment"&&n.textContent.includes("<img src=x>")));
 const job=x.get("ds30-outline").children[0].children[1].children[1],W=require("./workflow-core.js");
 assert.equal(job.textContent,W.stepText(W.parse(text).subprocedures[0]));assert.equal(job.className,"ds30-code-preview");
});
test("edited Current Workflow uses the same highlighter",async()=>{
 const x=setup();await x.importText();await x.run();await x.certifyForTest();
 x.get("ds30-view").onclick();x.get("ds30-view-current").onclick();
 assert(x.get("ds30-current-preview").children.some(n=>n.className==="ds30-token-command"&&n.textContent==="MATERIALIZE"));
});
test("manual DS-STEPS and readiness errors share the new display",()=>{
 const x=setup(),r={node:{enabled:true,fxId:"select",name:"Manual",notes:"Comment SOURCE"}};
 const state=x.c.state(r);
 state.items=[{ok:true,headers:["H"],chosen:[1],edits:{0:"O'Brien"},alias:"Manual Store",name:"Fixture.csv"}];
 x.get("content").innerHTML=x.c.selectEditor(r);x.c.bindSelect(r);
 const steps=x.get("ds30-steps");
 assert(steps.children.some(n=>n.className==="ds30-token-string"&&n.textContent==="'O''Brien'"));
 assert(steps.children.some(n=>n.className==="ds30-token-comment"));
 state.items=[];x.c.bindSelect(r);
 assert.equal(steps.children[0].className,"ds30-token-diagnostic");
 assert.match(steps.textContent,/DS-STEPS not ready/);
});
