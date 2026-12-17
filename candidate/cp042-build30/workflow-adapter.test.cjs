// Adapter contract tests with mocked UI and engine seams — not browser qualification.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),test=require("node:test"),assert=require("node:assert/strict");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const sample=read("DS-Data-Games.dsworkflow");
function setup({noSuitcase=false,certified=true,permission="granted",receipt=true,headerCount=16,dirty=false,missingIndex=false,unavailable=false,changed=false,wrongCase=false,changedAfterInspection=false,changedIdentity=false}={}){
 const els=new Map(),events=[];
 class El {
  constructor(){this.children=[];this.style={};this.value="";this.textContent="";this.hidden=false;}
  setAttribute(){} addEventListener(){} append(...nodes){this.children.push(...nodes);} appendChild(n){this.append(n);return n;} replaceChildren(){this.children=[];} before(){} remove(){} click(){} close(){}
  set innerHTML(s){for(const m of s.matchAll(/id="([^"]+)"/g))els.set(m[1],new El());}
 }
 for(const id of ["tree","content","nameForm","nameDialog","draftName","nameError","chooseSuitcase"])els.set(id,new El());
 const get=id=>els.get(id);
 get("chooseSuitcase").click=()=>events.push("choose");
 let id=0;
 const source="Fixture_29M_Plus.csv";let scans=0;
 const fileHandle={
  getFile:async()=>({name:wrongCase?"fixture_29m_plus.csv":source,size:changed||changedAfterInspection&&scans>1?124:123,lastModified:5}),
  isSameEntry:async h=>h===fileHandle
 };
 const suitcase={name:"Test Suitcase",certificate:certified?{}:null,scanError:"",handle:{
  queryPermission:async()=>permission,
  getFileHandle:async name=>{assert.equal(name,source);events.push("preflight");scans++;if(unavailable)throw Error("NotFoundError");return fileHandle;}
 },files:missingIndex?[]:[{name:source,size:123,modified:5}]};
 const c=vm.createContext({
   console,TextDecoder,TextEncoder,URL,Blob,setTimeout,document:{createElement:()=>new El(),getElementById:get,querySelector:()=>new El(),querySelectorAll:()=>[],body:new El()},
   suitcase:noSuitcase?null:suitcase,orders:[],cp040Context:{},cp040Dirty:()=>dirty,lock:()=>false,view:"Suitcases",selection:null,render(){},nameDialog(){},nameCallback:null,addProcedure(){},selectEditor:()=>"",bindSelect(){},confirm:()=>true,
   uid:()=>String(++id),eligibleSource:()=>true,state:r=>({target:suitcase,items:[],opened:new Set()}),
   cp019Inspect:async(r,s)=>{events.push("inspect");s.items[0].ok=true;s.items[0].fileHandle=changedIdentity?{isSameEntry:async()=>false}:fileHandle;s.items[0].headers=Array.from({length:headerCount},(_,i)=>"H"+i);},
   draftFor:(r,p)=>{events.push("draft");assert.equal(p.chosen.length,16);return "validated";},
   ready:()=>true,aliasDefault:(p,i)=>p.headers[i],
 });
 vm.runInContext(read("workflow-core.js")+"\n"+require("./read-active-ui.cjs")().bytes.toString("utf8"),c);
 vm.runInContext("globalThis.authorizedRef = r => ds30WorkflowRefs.has(r);",c);
 c.materializeBatch=async(r,s)=>{assert(c.authorizedRef(r));events.push("materialize");assert.equal(r.order.name,"Build 28 DS-Q6 29014718-row trial 6");assert.equal(s.items[0].edits[0],"REF_DATE");s.items[0].materializationCommitted=true;s.items[0].ds30ReceiptRetained=receipt;s.summary="1 Store committed";};
 const importText=async(text=sample)=>{const b=Buffer.from(text);get("ds30-file").onchange({target:{files:[{name:"test.dsworkflow",size:b.length,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}],value:""}});await new Promise(setImmediate);};
 return {get,events,importText,run:()=>get("ds30-run").onclick(),view:()=>c.view};
}
test("import does not inspect or write; authorized explicit Run dispatches existing engine",async()=>{const x=setup();await x.importText();assert.equal(x.get("ds30-run").disabled,false);assert.equal(x.get("ds30-dependencies").children[0].textContent,"Fixture_29M_Plus.csv");assert.deepEqual(x.events,[]);await x.run();assert.deepEqual(x.events,["preflight","inspect","draft","preflight","materialize"]);assert.match(x.get("ds30-status").textContent,/Workflow completed/);});
test("uncertified, dirty context, and missing permission block execution",async()=>{for(const options of [{certified:false},{dirty:true},{permission:"denied"}]){const x=setup(options);await x.importText();await x.run();assert.deepEqual(x.events,[]);assert.match(x.get("ds30-status").textContent,/required|stopped/);}});
test("bad source ordinal refuses before governed materialization",async()=>{const x=setup({headerCount:15});await x.importText();await x.run();assert.deepEqual(x.events,["preflight","inspect"]);assert.match(x.get("ds30-status").textContent,/stopped/);});
test("missing Receipt cannot be reported complete",async()=>{const x=setup({receipt:false});await x.importText();await x.run();assert.match(x.get("ds30-status").textContent,/did not retain both Store and Receipt/);});
test("invalid import never executes",async()=>{const x=setup();await x.importText("BEGIN CALL 'Missing'; END;");await x.run();assert.deepEqual(x.events,[]);assert.equal(x.get("ds30-run").disabled,true);});

for(const [label,options,expected] of [
 ["missing certified inventory", {missingIndex:true}, []],
 ["missing live FILE", {unavailable:true}, ["preflight"]],
 ["wrong-case live FILE", {wrongCase:true}, ["preflight"]],
 ["changed live FILE", {changed:true}, ["preflight"]],
 ["changed input identity during inspection", {changedIdentity:true}, ["preflight","inspect"]],
 ["changed input snapshot before materialization", {changedAfterInspection:true}, ["preflight","inspect","draft","preflight"]]
])test("dependency preflight refuses "+label+" before any materialization",async()=>{const x=setup(options);await x.importText();assert.deepEqual(x.events,[]);await x.run();assert.deepEqual(x.events,expected);assert.match(x.get("ds30-status").textContent,/Workflow stopped: Required FILE/);});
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
 assert.match(x.get("ds30-status").textContent,/certified Suitcase is required/);
});
test("uncertified Suitcase offers review rather than automatic certification",async()=>{
 const x=setup({certified:false});await x.importText();
 assert.equal(x.get("ds30-run").disabled,false);
 assert.equal(x.get("ds30-suitcase-action").textContent,"Review / certify Suitcase");
 await x.run();
 assert.equal(x.view(),"Suitcases");
 assert.deepEqual(x.events,[]);
});
test("certified Suitcase hides setup action and explains required-file preflight",async()=>{
 const x=setup();await x.importText();
 assert.equal(x.get("ds30-run").disabled,false);
 assert.equal(x.get("ds30-suitcase-action").hidden,true);
 assert.match(x.get("ds30-suitcase-next").textContent,/Certified Suitcase: Test Suitcase/);
 assert.deepEqual(x.events,[]);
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
test("parse refusal is visible in drop target and retry clears it",async()=>{
 const x=setup({noSuitcase:true});
 await x.importText("BEGIN CALL 'Missing'; END;");
 assert.match(x.get("ds30-drop").textContent,/^Workflow refused:/);
 assert.equal(x.get("ds30-run").disabled,true);
 await x.importText();
 assert.match(x.get("ds30-drop").textContent,/^✓ Workflow validated:/);
 assert.deepEqual(x.events,[]);
});
