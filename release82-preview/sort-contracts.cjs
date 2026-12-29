"use strict";
const assert=require("node:assert/strict"),{Blob}=require("node:buffer"),S=require("./sort-core.js");
const B=s=>new Blob([s]),enc=s=>new TextEncoder().encode(s);
function handle(){let b;return {truncate(n){b=new Uint8Array(n)},write(a,{at}){b.set(a,at);return a.length},flush(){},getSize(){return b.length},text(){return new TextDecoder("utf-8",{ignoreBOM:true}).decode(b)}}}
async function run(source,cols,dirs,n,width){const h=handle();const result=await S.build({source:B(source),columns:cols.map(B),directions:dirs,n,width,handle:h});return {text:h.text(),result}}
(async()=>{
 assert.deepEqual(Array.from(S.rankKey(enc("\uFEFFkey\n10\n2\n\nA\na\n\"a,b\"\n\"a\"\"b\"\n\uE000\n𐀀\n"),9)),[1,2,0,3,4,6,5,7,8]);
 const s="\uFEFFID,Group,Notes\r\n1,b,\"comma, and\r\nnewline\"\r\n2,a,\"quoted \"\"x\"\"\"\n3,a,last\n4,b,final";
 const cols=["\uFEFFGroup\nb\na\na\nb\n","\uFEFFID\n1\n2\n3\n4\n"];
 let r=await run(s,cols,["ASC","DESC"],4,3);
 assert.equal(r.text,"\uFEFFID,Group,Notes\r\n3,a,last\n2,a,\"quoted \"\"x\"\"\"\n4,b,final\r\n1,b,\"comma, and\r\nnewline\"\r\n");
 assert.equal(r.result.insertedTerminator,2);
 r=await run(s,[cols[0]],["ASC"],4,3);assert.equal(r.text,"\uFEFFID,Group,Notes\r\n2,a,\"quoted \"\"x\"\"\"\n3,a,last\n1,b,\"comma, and\r\nnewline\"\r\n4,b,final");assert.equal(r.result.insertedTerminator,0);
 r=await run("H\n",["H\n"],["ASC"],0,1);assert.equal(r.text,"H\n");
 r=await run("H,K\n1,b\n2,a\n3,b\n4,a\n5,b\n",["K\nb\na\nb\na\nb\n","S\nz\nz\na\nz\na\n","T\nA\nA\nB\nA\nB\n"],["DESC","ASC","DESC"],5,2);assert.equal(r.text,"H,K\n3,b\n5,b\n1,b\n2,a\n4,a\n");
 await assert.rejects(run("H,K\n1,b\n2\n",["K\nb\na\n"],["ASC"],2,2),/width/);
 await assert.rejects(run("H,K\n1,b\n",["K\nb\na\n"],["ASC"],2,2),/row count/);
 await assert.rejects(run("H,K\n1,b\n",["K\nb\na\n"],["ASC"],1,2),/more rows/);
 await assert.rejects(run("H\n\"unclosed\n",["K\nb\n"],["ASC"],1,1),/Incomplete/);
 assert.throws(()=>S.rankKey(Uint8Array.of(72,10,255,10),1),/encoded data/);
 assert.throws(()=>S.keys([{column:"A",direction:"ASC"},{column:"a",direction:"DESC"}]),/distinct/);
 // Chunk-boundary and long-record handling; 500 columns, three keys only.
 const header=Array.from({length:500},(_,i)=>"H"+i).join(",")+"\n",make=(id,v)=>[id,v,...Array(498).fill("x")].join(",")+"\n";
 r=await run(header+make("1","B")+make("2","A")+make("3","B"),["K\nB\nA\nB\n"],["ASC"],3,500);assert.equal(r.text,header+make("2","A")+make("1","B")+make("3","B"));
 const long="x".repeat(8*1024*1024+3);r=await run("H,K\n1,\""+long+"\"\n2,a\n",["K\nz\na\n"],["ASC"],2,2);assert.equal(r.text,"H,K\n2,a\n1,\""+long+"\"\n");
 console.log("PASS sort text ranking, stable three-key order, mixed line endings, BOM, quoted and multiline fields, unterminated record, 500-column output, long records, strict UTF-8 and malformed inputs");
})().catch(e=>{console.error(e);process.exit(1)})
const workflow=require("../.build82-test/workflow-core.js"),m={name:"Sort report",store:"Store",columns:["Group","Normal Date","ID"],sortKeys:[{column:"Group",direction:"ASC"},{column:"Normal Date",direction:"DESC"},{column:"ID",direction:"ASC"}],notes:"Stable text order",buildCsv:true,fullSource:true,expression:null,output:"Sorted.csv"};
const model={main:["Master"],procedures:[{name:"Master",calls:[m.name]}],subprocedures:[m]},text=workflow.serialize(model),p=workflow.parse(text);
assert.deepEqual(p.jobs[0].sortKeys,m.sortKeys);assert.deepEqual(p.requiresStores,["Store"]);assert.deepEqual(p.requires,[]);
assert.equal(workflow.serialize(p),text);assert.throws(()=>workflow.parse(text.replace("COLUMN 'ID' ASC;","COLUMN 'Group' ASC;")),/duplicate/);
assert.throws(()=>workflow.parse(text.replace("COLUMN 'ID' ASC;","COLUMN 'ID' ASC;\n    COLUMN 'Extra' ASC;")),/one to three/);
assert.throws(()=>workflow.parse(text.replace("DS_SORT_TEXT_V1","DS_SORT_TEXT_V2")),/Unsupported sort policy/);
console.log("PASS workflow round-trip, stable ordered text keys, duplicate/fourth key and unsupported policy refusal");
assert.deepEqual(Array.from(S.rankKey(enc("Key\nliquid\ncostarring\nliquid\n"),3)),[1,0,1]);
const count=1048578,unique=Array.from({length:count},(_,i)=>String(count-i).padStart(8,"0")),ranks=S.rankKey(enc("Key\n"+unique.join("\n")+"\n"),count);for(let i=0;i<count;i++)assert.equal(ranks[i],count-1-i);console.log("PASS exact hash collision handling and high-cardinality fallback");
