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
