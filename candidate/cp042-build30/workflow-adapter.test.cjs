// Adapter contract tests with mocked UI and engine seams — not browser qualification.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),test=require("node:test"),assert=require("node:assert/strict");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const sample=read("DS-Data-Games.dsworkflow");
function setup({certified=true,permission="granted",receipt=true,headerCount=16,dirty=false}={}){
 const els=new Map(),events=[];
 class El {
  constructor(){this.children=[];this.style={};this.value="";this.textContent="";this.hidden=false;}
  setAttribute(){} addEventListener(){} append(...nodes){this.children.push(...nodes);} appendChild(n){this.append(n);return n;} replaceChildren(){this.children=[];} before(){} remove(){} click(){} close(){}
  set innerHTML(s){for(const m of s.matchAll(/id="([^"]+)"/g))els.set(m[1],new El());}
 }
 for(const id of ["tree","content","nameForm","nameDialog","draftName","nameError"])els.set(id,new El());
 const get=id=>els.get(id);
 let id=0;
 const suitcase={name:"Test Suitcase",certificate:certified?{}:null,scanError:"",handle:{queryPermission:async()=>permission},files:[{name:"Fixture_29M_Plus.csv",size:123,modified:5}]};
 const c=vm.createContext({
   console,TextDecoder,TextEncoder,URL,Blob,setTimeout,document:{createElement:()=>new El(),getElementById:get,querySelector:()=>new El(),querySelectorAll:()=>[],body:new El()},
   suitcase,orders:[],cp040Context:{},cp040Dirty:()=>dirty,lock:()=>false,view:"Suitcases",selection:null,render(){},nameDialog(){},nameCallback:null,addProcedure(){},selectEditor:()=>"",bindSelect(){},confirm:()=>true,
   uid:()=>String(++id),eligibleSource:()=>true,state:r=>({target:suitcase,items:[],opened:new Set()}),
   cp019Inspect:async(r,s)=>{events.push("inspect");s.items[0].ok=true;s.items[0].headers=Array.from({length:headerCount},(_,i)=>"H"+i);},
   draftFor:(r,p)=>{events.push("draft");assert.equal(p.chosen.length,16);return "validated";},
   ready:()=>true,aliasDefault:(p,i)=>p.headers[i],
 });
 vm.runInContext(read("workflow-core.js")+"\n"+read("workflow-ui.js"),c);
 vm.runInContext("globalThis.authorizedRef = r => ds30WorkflowRefs.has(r);",c);
 c.materializeBatch=async(r,s)=>{assert(c.authorizedRef(r));events.push("materialize");assert.equal(r.order.name,"Build 28 DS-Q6 29014718-row trial 6");assert.equal(s.items[0].edits[0],"REF_DATE");s.items[0].materializationCommitted=true;s.items[0].ds30ReceiptRetained=receipt;s.summary="1 Store committed";};
 const importText=async(text=sample)=>{const b=Buffer.from(text);get("ds30-file").onchange({target:{files:[{name:"test.dsworkflow",size:b.length,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}],value:""}});await new Promise(setImmediate);};
 return {get,events,importText,run:()=>get("ds30-run").onclick()};
}
test("import does not inspect or write; authorized explicit Run dispatches existing engine",async()=>{const x=setup();await x.importText();assert.equal(x.get("ds30-run").disabled,false);assert.deepEqual(x.events,[]);await x.run();assert.deepEqual(x.events,["inspect","draft","materialize"]);assert.match(x.get("ds30-status").textContent,/Workflow completed/);});
test("uncertified, dirty context, and missing permission block execution",async()=>{for(const options of [{certified:false},{dirty:true},{permission:"denied"}]){const x=setup(options);await x.importText();await x.run();assert.deepEqual(x.events,[]);assert.match(x.get("ds30-status").textContent,/required|stopped/);}});
test("bad source ordinal refuses before governed materialization",async()=>{const x=setup({headerCount:15});await x.importText();await x.run();assert.deepEqual(x.events,["inspect"]);assert.match(x.get("ds30-status").textContent,/stopped/);});
test("missing Receipt cannot be reported complete",async()=>{const x=setup({receipt:false});await x.importText();await x.run();assert.match(x.get("ds30-status").textContent,/did not retain both Store and Receipt/);});
test("invalid import never executes",async()=>{const x=setup();await x.importText("BEGIN CALL 'Missing'; END;");await x.run();assert.deepEqual(x.events,[]);assert.equal(x.get("ds30-run").disabled,true);});
