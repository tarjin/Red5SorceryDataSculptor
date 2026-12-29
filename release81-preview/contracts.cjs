"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),manifest=JSON.parse(read("candidate/cp042-build81-build-details/build-manifest.json"));
const helper=read(".build81-test/helper.js"),baseGov=read("app/build80/governance-ui.js"),newGov=read(".build81-test/governance-ui.js");
const raw=vm.createContext({console});vm.runInContext(helper,raw);
const D=raw.DS81BuildDetails;assert.equal(JSON.stringify(D.current),JSON.stringify(manifest));assert(Object.isFrozen(D.current));assert(Object.isFrozen(D.current.dependencies[0]));
const doc=D.html(D.current);assert(doc.includes("Data Sculptor Build Details"));assert(!/<script\b|<link\b|<img\b|https?:\/\//i.test(doc));assert(doc.includes(D.section(D.current,false)));
const decode=s=>s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
const fields=(certifierId,environment,projectId)=>({certifierId,environment,...(projectId===undefined?{}:{projectId})});
const identity={cls:"CER",ext:"html",iso:"2026-12-29T00:00:00.000Z",utc:"20261229T000000Z",uuid:"fixture"};
function setup(gov){
 const c=vm.createContext({console,DS81BuildDetails:D,D:{certificateFields:fields},escHtml:s=>String(s),cp026Identity:()=>identity,cp040CerHtml:(name,utc,uuid,ctx)=>JSON.stringify(ctx),cp040ParseCertificate:(name,text)=>JSON.parse(text),DOMParser:class{parseFromString(s){return {getElementById:id=>{const m=s.match(new RegExp('<pre id="'+id+'" hidden>([\\s\\S]*?)</pre>'));return m?{textContent:decode(m[1])}:null}}}}});
 const start=gov.indexOf("const oldCer="),end=gov.indexOf("const oldDirty=",start);assert(start>=0&&end>start);
 vm.runInContext(gov.slice(start,end)+"\nglobalThis.render=formattedCer;",c);return c;
}
const old=setup(baseGov),next=setup(newGov),name="__DS__CERT__fixture.html",ctx={purpose:"Research & validation",zip:null,certifierId:"Analyst001",environment:{build:"80-production"},suitcaseName:"Fixture"};
for(const format of [2,3]){const html=old.render(name,identity.utc,identity.uuid,ctx,format);assert.equal(next.render(name,identity.utc,identity.uuid,ctx,format),html);assert.equal(next.cp040ParseCertificate(name,html).certifierId,ctx.certifierId);}
const current={...ctx,environment:{build:"81-preview"}},html=next.cp040CerHtml(name,identity.utc,identity.uuid,current);
assert(html.includes(D.section(D.current)));assert.equal(JSON.stringify(next.cp040ParseCertificate(name,html).buildDetails),JSON.stringify(manifest));
assert.throws(()=>next.cp040ParseCertificate(name,html.replace("Data Sculptor Build Details","Tampered Build Details")));
assert.throws(()=>next.cp040ParseCertificate(name,html.replace('"format":4','"format":99')));
assert.throws(()=>next.render(name,identity.utc,identity.uuid,{...current,environment:{build:"80-production"},buildDetails:manifest},4));
const future={...manifest,build:82,sourceRevision:"b".repeat(40),dependencies:[{component:"<script>never execute</script>",version:"2.0",licence:"MIT"}]};
const futureHTML=next.render(name,identity.utc,identity.uuid,{...current,environment:{build:"82-preview"},buildDetails:future},4);
assert(!futureHTML.includes("<script>never execute</script>"));assert.equal(JSON.stringify(next.cp040ParseCertificate(name,futureHTML).buildDetails),JSON.stringify(future));
console.log("PASS exact format-2 and format-3 render compatibility, format-4 canonical roundtrip, mismatch/tamper rejection, historic manifest independence, HTML escaping");
async function compose(file){
 const html=read(file),scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);assert(scripts.length);
 let output="",status={setAttribute(){}};
 const context=vm.createContext({console,crypto:crypto.webcrypto,TextEncoder,TextDecoder,URL,location:{href:"https://example.test/"+file},document:{getElementById:()=>status,open(){},write(s){output=s},close(){}},fetch:async p=>{const f=path.join(root,new URL(String(p),"https://example.test").pathname);const bytes=fs.readFileSync(f);return {ok:true,text:async()=>bytes.toString("utf8"),arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}}});
 for(const s of scripts)await vm.runInContext(s,context,{timeout:30000});
 assert(output,"Composition failed: "+status.textContent);
 const nested=[...output.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);assert(nested.length);for(const s of nested)new vm.Script(s);
 return output;
}
(async()=>{
 const baseline=await compose("app/index.html"),candidate=await compose("candidate/cp042-build81-build-details/index.html");
 assert(baseline.length>1000000);assert(candidate.includes("DS81BuildDetails"));assert(candidate.includes("ds81-build-details-open"));
 console.log("PASS actual full outer composition with all frozen input SHA-256 pins, generated launcher syntax and Build 81 integration");
})().catch(e=>{console.error(e);process.exit(1)});
