const {test}=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const c=require("./calc-core"),wf=require("./workflow-core");
const q=x=>!x||/[,"\n\r]/.test(x)?'"'+x.replaceAll('"','""')+'"':x;
const col=(alias,values)=>{const header=new TextEncoder().encode("\uFEFF"+q(alias)+"\n");return {alias,header,file:new Blob([header,values.map(x=>q(x)+"\n").join("")])}};
const settings=(program,extra={})=>({...c.defaults(),program,...extra});
const model=(program,extra={})=>c.model({outputs:["Result"],settings:settings(program,extra)});
async function run(program,entries,n,extra={},options={}){const chunks=[],m=model(program,extra),r=await c.run(m,entries,{expected:n,write:async(i,b)=>chunks.push(Buffer.from(b)),...options});return {...r,value:Buffer.concat(chunks).toString()}}
test("nested control, local variables, typed assignment, exclusive RANGE, list iteration and RETURN",async()=>{
 const p="LET total: NUMBER=NUMBER(COL('ID')); FOR x IN RANGE(1,4) { IF x>1 { total=total+x; } ELSE { total=total*2; } } FOR y IN [1,2] { total=total+y; } CASE WHEN total>=14 { RETURN total; } WHEN total>=12 { RETURN 12; } ELSE { RETURN 0; }";
 assert.equal((await run(p,[col("ID",["1","2","3","4"])],4)).value,"0\n12\n14\n16\n");
});
test("exact binding, row number and constant program including empty store",async()=>{
 const p="RETURN NUMBER(COL('A'))+NUMBER(COL('Derived'))+ROW_NUMBER();";
 assert.deepEqual(c.references(p),["A","Derived"]);assert.equal((await run(p,[col("A",["1","2"]),col("Derived",["3","4"])],2)).value,"4\n7\n");
 assert.equal((await run("RETURN ROW_NUMBER();",[],4)).value,"0\n1\n2\n3\n");assert.equal((await run("RETURN 1;",[],0)).value,"");
 assert.throws(()=>c.model({columns:["Other"],outputs:["Result"],settings:settings(p)}),/list must match/);
});
test("comments, strict missing/blank policy, whitespace and counted row errors",async()=>{
 const p="/* Multi\nline */ LET v=COL('A'); // line\nIF IS_MISSING(v) { RETURN MISSING; } RETURN NUMBER(v);";
 const r=await run(p,[col("A",["  1 ","NA","","junk","2"])],5,{whitespace:"both",missingMarkers:["NA"],errorPolicy:"blank",outputType:"NUMBER"});
 assert.equal(r.value,'1\n""\n""\n""\n2\n');assert.equal(r.missing,2);assert.equal(r.errors,1);assert.equal(r.empty,3);
 await assert.rejects(()=>run(p,[col("A",["NA"])],1,{missingMarkers:["NA"],missingPolicy:"abort"}),/missing result refused/);
 await assert.rejects(()=>run(p,[col("A",["junk"])],1),/Row 0:.*NUMBER/);
 assert.equal((await run("RETURN IS_MISSING(COL('A'));",[col("A",[""])],1,{blankIsMissing:false})).value,"FALSE\n");
});
test("Unicode, multiline, escaping, functions and strict dates",async()=>{
 const p="RETURN CONCAT(UPPER(COL('A')), '\\n', TEXT(LEN(COL('A'))), ',', TEXT(DATE_ADD_DAYS(DATE(2024,2,28),1)));";
 const r=await run(p,[col("A",['a"é🍁\n'])],1);assert.equal(r.value,q('A"É🍁\n\n5,2024.02.29.00.00.00.000')+"\n");
 assert.equal((await run("LET x=0; FOR t IN SPLIT('1;2;3',';') { x=x+NUMBER(t); } RETURN x;",[],1)).value,"6\n");
 assert.equal((await run("RETURN DATE_DIFF_DAYS(DATE(2024,3,1),DATE(2024,2,28));",[],1)).value,"2\n");
 await assert.rejects(()=>run("RETURN DATE(2023,2,29);",[],1),/Invalid Gregorian/);
});
test("short circuit, explicit types and forbidden functions",async()=>{
 for(const p of ["RETURN network('x');","RETURN A;","RETURN COL(1);","LET a=2;","RETURN 1; }","RETURN f(1);","RETURN ("+"(".repeat(40)+"1"+")".repeat(40)+");"])assert.throws(()=>c.references(p),/Line/);
 assert.equal((await run("IF FALSE AND (1/0==1) { RETURN 0; } ELSE IF TRUE OR (1/0==1) { RETURN 7; } ELSE { RETURN 1; }",[],1)).value,"7\n");
 await assert.rejects(()=>run("RETURN '2'+1;",[],1),/Expected NUMBER/);
 await assert.rejects(()=>run("RETURN '2';",[],1,{outputType:"NUMBER"}),/RETURN type/);
 assert.throws(()=>c.config({...c.defaults(),mode:"group"}),/row mode/);
});
test("resource quota always refuses, even with blank error policy",async()=>{
 await assert.rejects(()=>run("LET x=0; FOR i IN RANGE(0,1000){ FOR j IN RANGE(0,1000){ x=x+1; } } RETURN x;",[],1,{errorPolicy:"blank"}),/Resource limit/);
 await assert.rejects(()=>run("RETURN RANGE(0,1001);",[],1,{errorPolicy:"blank"}),/Resource limit/);
});
test("strict streaming alignment, malformed/corrupt input, independent cancellation and preview",async()=>{
 const good=col("A",["x","y"]),p="RETURN COL('A');";const bad={...good,file:new Blob([good.header,"x,y\n"])};
 await assert.rejects(()=>run(p,[bad],1),/Invalid canonical CSV/);
 await assert.rejects(()=>run(p,[good],3),/Short COL/);await assert.rejects(()=>run(p,[good],1),/Extra COL row/);
 const r=await run(p,[good],2,{}, {limit:1});assert.equal(r.value,"x\n");
 let checks=0;await assert.rejects(()=>run("RETURN ROW_NUMBER();",[],10000,{}, {guard(){if(++checks>2)throw Error("Cancelled")}}),/Cancelled/);
});
test("fully embedded workflow and DS-STEPS program, quotes, comments and policy round trip",()=>{
 const p="// comment ' }\nLET x=NUMBER(COL(\"A\"));\nRETURN x+1;",sub={shape:"calc",name:"Calc",store:"Store",...model(p,{outputType:"NUMBER",errorPolicy:"blank",missingMarkers:["N/A","🍁"]}),notes:"comment } '"};
 const text=wf.serialize({main:["Master"],procedures:[{name:"Master",calls:[sub.name]}],subprocedures:[sub]});
 assert.match(text,/CALCULATE COLUMN CONFIGURATION/);const j=wf.parse(text).jobs[0];assert.equal(j.shape,"calc");assert.deepEqual(j.settings,sub.settings);assert.deepEqual(j.columns,["A"]);assert.equal(j.notes,sub.notes);assert.match(wf.stepText(sub),/CALCULATE COLUMN CONFIGURATION/);
});
