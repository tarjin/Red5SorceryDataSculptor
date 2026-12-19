const {test}=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const core=require("./replace-core.js"),workflow=require("./workflow-core.js");
const B=s=>new Blob([s]),header="Original Value,Replacement Value\n";
const config=(whitespace="preserve",sensitive=true)=>({whitespace,sensitive});
const q=s=>s===""||/[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
async function run(dict,values,settings=config()){
 const d=await core.dictionary(B(dict),settings),out=[];
 const result=await core.transform(d.k,B(values.map(v=>q(v)+"\n").join("")),0,{write:async b=>out.push(Buffer.from(b))});
 return {...result,text:Buffer.concat(out).toString(),entries:d.entries,unique:d.unique,sha:d.sha256};
}
test("simultaneous swaps, no recursive reassignment, empty and self matches",async()=>{
 const dict="\uFEFF"+header+"A,B\nB,C\nC,A\n,missing\nNULL,\nself,self\nA,B";
 const o=await run(dict,["A","B","C","","NULL","self","D"," A "]);
 assert.equal(o.text,'B\nC\nA\nmissing\n""\nself\nD\n A \n');
 assert.deepEqual([o.rows,o.matched,o.unmatched,o.changed,o.entries,o.unique],[8,6,2,5,7,6]);
 assert.equal(o.sha,crypto.createHash("sha256").update(dict).digest("hex"));
});
test("all four whitespace policies & original unmatched text retained",async()=>{
 for(const [p,expected] of [["preserve",["  A  ","  A","A  ","R","x " ]],["leading",["  A  ","R","A  ","R","x "]],["trailing",["  A  ","  A","R","R","x "]],["both",["R","R","R","R","x "]]]){
 const o=await run(header+"A,R",["  A  ","  A","A  ","A","x "],config(p));assert.equal(o.text,expected.map(x=>q(x)+"\n").join(""));
 }
});
test("case normalization and Unicode",async()=>{
 const o=await run(header+"É, Exact Value \n,A",["é","É","\u00a0","é"],config("both",false));assert.equal(o.text," Exact Value \n Exact Value \nA\né\n");
});
test("quotes, BOM, CRLF, trailing blank field, embedded newline and Unicode",async()=>{
 const o=await run("Original Value,Replacement Value\r\n\"a,b\",\"quote \"\" and\nline\"\r\nZ,",["a,b","Z","x\nY"],config());
 assert.equal(o.text,'"quote "" and\nline"\n""\n"x\nY"\n');
});
test("malformed records and conflicts fail before source processing",async()=>{
 for(const bad of ["x","a,b,c","a,\"unterminated","a\"b,c","a,\"b\"x","\n","a,b\ra,c","a,b\na,c","a,b\n A ,d"]){
  await assert.rejects(core.dictionary(B(header+bad),config("both",false)),/Dictionary/);
 }
 await assert.rejects(core.dictionary(B("Original Value,Wrong\na,b"),config()),/headers/);
 await assert.rejects(core.dictionary(new Blob([header,Uint8Array.of(255),",x"]),config()),/UTF-8/);
});
test("header-only dictionary no-op; empty source",async()=>{
 const o=await run(header,["","  ","x"]);assert.equal(o.text,'""\n  \nx\n');assert.deepEqual([o.rows,o.matched,o.unmatched,o.changed],[3,0,3,0]);const z=await run(header,[]);assert.equal(z.rows,0);
});
test("dictionary crosses 4 MiB input boundary and output drains",async()=>{
 const dict=header+Array.from({length:180000},(_,i)=>"key"+i+",replacement-value"+i+"\n").join("");
 const d=await core.dictionary(B(dict),config());assert.equal(d.unique,180000);
 const source=new Blob(["key179999\n".repeat(320000)]);let bytes=0,hash=crypto.createHash("sha256");
 const result=await core.transform(d.k,source,0,{write:async b=>{bytes+=b.length;hash.update(b)}});
 assert.equal(result.matched,320000);assert.equal(bytes,("replacement-value179999\n").length*320000);
 assert.equal(hash.digest("hex"),crypto.createHash("sha256").update("replacement-value179999\n".repeat(320000)).digest("hex"));
});
test("dictionary and record limits fail safely",async()=>{
 await assert.rejects(core.dictionary({size:core.maxBytes+1},config()),/32 MiB/);
 await assert.rejects(core.dictionary(B(header+"x".repeat(1048577)+",y\n"),config()),/1 MiB/);
});
test("workflow requires Store and dictionary dependency; round-trips SHA and settings",()=>{
 const sub={name:"Replace",replace:true,store:"Store",column:"Col",dictionary:"map.csv",output:"New",settings:config("both",false),notes:"a } comment",fingerprint:"a".repeat(64)};
 const text=workflow.serialize({main:["Main"],procedures:[{name:"Main",calls:[sub.name]}],subprocedures:[sub]});
 const model=workflow.parse(text);assert.deepEqual(model.requires,["map.csv"]);assert.deepEqual(model.requiresStores,["Store"]);assert.deepEqual(model.jobs[0].settings,sub.settings);assert.equal(model.jobs[0].fingerprint,sub.fingerprint);assert.equal(model.jobs[0].notes,sub.notes);
 assert.throws(()=>workflow.parse(text.replace("    FILE 'map.csv';\n","")),/not declared/);
 assert.throws(()=>workflow.parse(text.replace("WHITESPACE BOTH","WHITESPACE UNKNOWN")),/Invalid Replace/);
});
