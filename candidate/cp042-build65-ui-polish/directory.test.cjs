const C=require("./directory-core.js"),D=require("./datastory-core.js"),{test}=require("node:test"),assert=require("node:assert/strict");
test("five optional fields and strict HEX/RGB normalization",()=>{
 assert.equal(C.columns.length,5);assert.deepEqual(C.metadata(),C.blank());assert.equal(C.colour("a0b1c2"),"#A0B1C2");assert.equal(C.colour("rgb(1, 2, 255)"),"#0102FF");assert.equal(C.colour("0,0,0"),"#000000");
 for(const x of ["#abcd","256,0,0","1,2,3)","rgb(1,2,3","red",";background:url(x)"])assert.throws(()=>C.colour(x));
 assert.deepEqual(C.metadata({tags:"a, b, a,,c"}).tags,["a","b","c"]);assert.throws(()=>C.metadata({description1:"x".repeat(4097)}));
});
test("metadata restore binds exact file observations, not name; hidden fields remain searchable",()=>{
 const f={name:"sample.csv",size:3,modified:4},m=C.metadata({description1:"label",tags:"project X",text:"010203"}),map=new Map([[f.name,{...C.observed(f),metadata:m}]]);assert.deepEqual(C.get(map,f),m);assert.deepEqual(C.get(map,{...f,size:4}),C.blank());assert(C.search(m,"project x"));
 const r=C.record([f],map,new Set(["description1"]),null,"identity","certificate","receipt");assert.equal(r.files.length,1);const restored=C.parse('<script type="application/json" id="ds51-directory-data">'+C.json(r)+'</script>',"identity");assert.deepEqual(C.get(restored.map,f),m);assert.deepEqual([...restored.visible],["description1"]);
 assert.throws(()=>C.parse('<script type="application/json" id="ds51-directory-data">'+C.json(r)+'</script>',"different"));
});
test("hostile metadata is inert markup and embedded JSON preserves exact values",()=>{
 const value='</script><img src=x onerror=alert(1)>&"',f={name:"file.csv",size:1,modified:1},map=new Map([[f.name,{...f,metadata:C.metadata({description1:value})}]]);
 const r=C.record([f],map,new Set(),null,"s","c","r"),json=C.json(r);assert(!json.includes("<"));assert(!C.escape(value).includes("<"));assert.equal(C.parse('<script type="application/json" id="ds51-directory-data">'+json+'</script>',"s").map.get(f.name).metadata.description1,value);
});
const sid=(stamp,uuid)=>"__DS__SDIR__"+stamp+"__00000000-0000-4000-8000-"+String(uuid).padStart(12,"0")+".html";
test("automatic latest selection orders canonical UTC, skips invalid, reports fallback, ignores legacy and invalid identity",async()=>{
 const old=sid("20261220T100000000Z",1),newer=sid("20261221T100000000Z",2),latest=sid("20261221T110000000Z",3);
 const list=[{name:old,modified:999999},{name:"legacy_DIR.html"},{name:latest,modified:0},{name:newer,modified:7}],seen=[];
 const r=await C.latest(list,D.identity,async(n,charge)=>{seen.push(n);charge(12);if(n===latest)throw Error("digest mismatch");return {n}});
 assert.equal(r.kind,"loaded");assert.equal(r.filename,newer);assert.deepEqual(seen,[latest,newer]);assert.deepEqual(r.rejected,[{filename:latest,reason:"digest mismatch"}]);
});
test("automatic recovery refuses ambiguous ties or incomplete bounded search; no valid candidates means blank",async()=>{
 const a=sid("20261221T100000000Z",1),b=sid("20261221T100000000Z",2),files=[{name:a},{name:b}];
 assert.equal((await C.latest(files,D.identity,async(n,charge)=>{charge(1);return {n}})).kind,"ambiguous");
 assert.equal((await C.latest(files,D.identity,async()=>({}),{maxAttempts:1})).kind,"limit");
 assert.equal((await C.latest(files,D.identity,async(n,charge)=>{charge(10);return {}},{maxBytes:9})).kind,"limit");
 assert.equal((await C.latest(files,D.identity,async()=>{throw Error("invalid")})).kind,"none");
 assert.equal((await C.latest([],D.identity,async()=>{throw Error("unexpected read")})).kind,"none");
});
test("resume reconciliation preserves hidden visibility and counts changed/absent annotations and new files",()=>{
 const f={name:"unchanged.csv",size:2,modified:1},g={name:"changed.csv",size:3,modified:1},h={name:"absent.csv",size:5,modified:1},m=C.metadata({description1:"retained",highlight:"FFFF00",tags:"review"});
 const parsed={map:new Map([f,g,h].map(x=>[x.name,{...x,metadata:m}])),visible:new Set(["tags"])};
 const r=C.reconcile(parsed,[f,{...g,size:4},{name:"new.csv",size:1,modified:2}]);assert.equal(r.map.size,1);assert.equal(r.skipped,2);assert.equal(r.newFiles,1);assert.deepEqual([...r.visible],["tags"]);assert.equal(C.get(r.map,f).highlight,"#FFFF00");assert.equal(C.get(r.map,g).description1,"");
});

test("Build 55 local file navigation uses a single encoded observed basename and allowlisted extension",()=>{
 const names=["Project #50 % β.txt","data & analysis.csv","Researcher's notes.PDF","work.dsworkflow","score.dscalc","__DS__SDIR__20261221T100000001Z__x.html","report.xlsx","résumé.docx","A.B.C.json"];
 for(const n of names){const h=C.localFileHref(n);assert.equal(h,"./"+encodeURIComponent(n));assert.equal(decodeURIComponent(h.slice(2)),n);const u=new URL(h,"file:///C:/Suitcase/catalogue.html");assert.equal(u.protocol,"file:");assert.equal(u.hostname,"");assert.equal(decodeURIComponent(u.pathname),"/C:/Suitcase/"+n);assert.equal(u.search,"");assert.equal(u.hash,"");}
 assert.equal(C.localFileHref("%2e%2e%2fremote.txt"),"./%252e%252e%252fremote.txt");
});
test("Build 55 denies executable, shortcut, unknown, traversal, scheme, UNC, ADS, device and malformed file targets",()=>{
 for(const n of ["tool.exe","script.ps1","run.bat","run.cmd","launch.lnk","remote.url","test.hta","plugin.dll","script.js","macro.docm","sheet.xlsm","image.svg","other.bin","folder","..","../outside.txt","..\\outside.txt","/abs.txt","\\\\server\\share\\report.txt","C:\\report.txt","https://example.com/x.txt","file:///x.txt","javascript:alert(1).txt","data:text/plain,hello.txt","file.txt:stream.txt","NUL.txt","CON .txt","COM¹.txt","abc?.txt","a\u0000.txt","a\u202e.txt","file.txt.","file.txt ","a\ud800.txt",null])assert.equal(C.localFileHref(n),null,String(n));
});

test("Build 64 reset creates a dirty blank draft, including stale and hidden annotations, preserving prior and view",()=>{
 const files=[{name:"a.csv",size:3,modified:1},{name:"b.csv",size:4,modified:2}],old={name:"missing.txt",size:8,modified:4};
 const metadata=C.metadata({description1:"first",description2:"second",highlight:"FFFF00",text:"000000",tags:["hidden","review"]});
 const map=new Map([...files,old].map(f=>[f.name,{...f,metadata}]));
 const state={map,visible:new Set(["tags"]),prior:"previous SDIR",dirty:false,sort:"description1",descending:true};
 const cleared=C.clearAnnotations(state);
 assert.equal(cleared.map.size,0);assert.equal(cleared.dirty,true);assert.equal(cleared.prior,state.prior);assert.equal(cleared.visible,state.visible);assert.equal(cleared.sort,state.sort);assert.equal(cleared.descending,true);
 assert.equal(state.map.size,3);assert.equal(state.dirty,false);assert.deepEqual(C.get(state.map,files[0]),metadata);
 const record=C.record(files,cleared.map,cleared.visible,cleared.prior,"new","cert","receipt");
 assert.equal(record.prior,state.prior);assert.deepEqual(record.files.map(f=>f.name),files.map(f=>f.name));for(const f of record.files)assert.deepEqual(f.metadata,C.blank());
 const restored=C.reconcile(C.parse('<script type="application/json" id="ds51-directory-data">'+C.json(record)+'</script>',"new"),files);
 assert.equal(restored.map.size,0);assert.deepEqual([...restored.visible],["tags"]);
 // A clear is also an explicit dirty reset when no annotations are currently visible.
 assert(C.clearAnnotations({...state,map:new Map()}).dirty);
});
