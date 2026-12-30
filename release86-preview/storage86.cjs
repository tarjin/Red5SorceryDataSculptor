"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const D=require("../app/build86/format6-core.js");
const valid=["aBcD0123","Analyst001","ABCDEFGHIJKLMNOPQRSTUVWXYZ1234","00000000"];
for(const id of valid){assert.equal(D.certifierId(id),id);assert.equal(D.certifierPrefix(id),id.slice(0,8).toUpperCase());}
for(const id of ["","short77","1234567","a".repeat(31)," Analyst001","Analyst001 ","Analyst-001","Analyst_001","Analyst.001","Analysté01","Ａnalyst001","Analyst001\n","Analyst\t001",42,null]){
 assert.throws(()=>D.certifierId(id),/Certifier ID/);assert.throws(()=>D.certifierPrefix(id),/Certifier ID/);
}
const m=JSON.parse(fs.readFileSync(path.join(__dirname,"fixture-format5.json")));
const oldName=m.certificateName,oldBytes=new TextEncoder().encode(require("../app/build85/format5-core.js").render(m));
assert.equal(D.structure(oldName,oldBytes).status,"UNSUPPORTED_FORMAT");
m.format=6;m.certifierId="AnAlYsT001";m.certificateName=oldName.replace("__DS__CERT__","__DS__CERT__ANALYST0__");m.zip.name=m.zip.name.replace("__DS__PURP__","__DS__PURP__ANALYST0__");
m.buildDetails=JSON.parse(fs.readFileSync(path.join(__dirname,"../app/build86/build-manifest.json")));
const bytes=new TextEncoder().encode(D.render(m));
assert.equal(D.structure(m.certificateName,bytes).status,"VALID");
assert.equal(D.structure(m.certificateName.replace("ANALYST0","ANALYST1"),bytes).status,"IDENTITY_MISMATCH");
assert.equal(D.structure(oldName,bytes).status,"IDENTITY_MISMATCH");
assert.throws(()=>D.render({...m,certifierId:"Analyst 001"}),/Invalid Format 6 metadata/);
assert.throws(()=>D.render({...m,zip:{...m.zip,name:m.zip.name.replace("ANALYST0__","")}}),/Invalid Format 6 metadata/);
assert.equal(D.structure(m.certificateName,new TextEncoder().encode(D.render({...m,certifierId:"AnAlYsT101"}))).status,"IDENTITY_MISMATCH");
console.log("PASS Format 6 ID length, ASCII-only, case-preserving metadata, uppercase namespace, immutable Format 5 rejection, Certificate identity and PURP grammar");
// Exercise the actual composed runtime helper, identity readers and staging name producers.
const html=fs.readFileSync(process.argv[2],"utf8");
function fn(name){const start=html.indexOf("function "+name+"(");assert(start>=0,name);const next=html.indexOf("\n}",start);assert(next>=0,name);return html.slice(start,next+2);}
const ctx={DS85:D,globalThis:{DS47UI:{draftIntent:()=>({certifierId:"AnAlYsT001"})}},suitcase:{},cp037LogicalClass:c=>c,cp037PhysicalClass:c=>({RID:"SRID",COL:"COLM",MAP:"SMAP"})[c],console};
vm.createContext(ctx);for(const name of ["ds86Name","cp026Identity","identity","cp024Names","cp025Names"])vm.runInContext(fn(name),ctx);
const stamp="20261229T213045123Z",uuid="00000000-0000-4000-8000-000000000001";
for(const cls of ["CERT","PURP","SRID","COLM","SMAP","WORK","RCPT","MASK","HELP","SDIR","FDS","DSC","SCRT","CATL","CVRT","INVT","DIAG","RECV","BRND","LOCK"]){
 const n=ctx.ds86Name(cls,stamp,uuid,"csv");
 assert.equal(n,`__DS__${cls}__ANALYST0__${stamp}__${uuid}.csv`);
 for(const read of [ctx.cp026Identity,ctx.identity]){assert.equal(read(n).certifierPrefix,"ANALYST0");assert.equal(read(n.replace("ANALYST0__","")),null);assert.equal(read(n.replace("ANALYST0","analyst0")),null);}
}
assert.match(ctx.ds86Name("DSC",stamp,uuid,"png",undefined,"histogram"),/__ANALYST0__.*__HISTOGRAM\.png$/);
assert.match(ctx.ds86Name("CERT",stamp,uuid,"html","Another123"),/__ANOTHER1__/);
ctx.globalThis.DS47UI.draftIntent=()=>null;assert.throws(()=>ctx.ds86Name("WORK",stamp,uuid,"txt"),/Certifier ID/);ctx.globalThis.DS47UI.draftIntent=()=>({certifierId:"AnAlYsT001"});
let serial=0;const next=()=>`00000000-0000-4000-8000-${String(++serial).padStart(12,"0")}`;
const names=ctx.cp025Names(new Date("2026-12-29T21:30:45.123Z"),next,3);
assert.equal(names.COLS.length,3);
for(const {stage,final} of [names.RID,...names.COLS,names.MAP]){assert.match(stage,/^__DS__SCRT__ANALYST0__/);assert.match(final,/^__DS__(SRID|COLM|SMAP)__ANALYST0__/);assert.equal(stage.split("__").slice(3).join("__"),final.split("__").slice(3).join("__"));}
console.log("PASS actual runtime writer helper, strict readers, staged/published filename identity, selective materialization names, active certificate required");
