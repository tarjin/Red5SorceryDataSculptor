const test=require("node:test"),assert=require("node:assert/strict"),D=require("./datastory-core.js"),crypto=require("node:crypto"),fs=require("node:fs");
const uuid=i=>"12345678-1234-4234-8234-"+String(i).padStart(12,"0");
const name=(cls,stamp,i,ext)=>"__DS__"+cls+"__"+stamp+"__"+uuid(i)+"."+ext;
const c1=name("CERT","20261220T120000000Z",1,"html"),c2=name("CERT","20261220T120059999Z",2,"html"),c3=name("CERT","20261220T130000000Z",3,"html");
const r1=name("RCPT","20261220T120100000Z",4,"txt"),r2=name("RCPT","20261220T120159999Z",5,"txt"),r3=name("RCPT","20261220T120200000Z",6,"txt"),r4=name("RCPT","20261220T120140000Z",7,"txt");
const report=name("DSTR","20261220T140000000Z",8,"html"),rcpt=name("RCPT","20261220T140001000Z",9,"txt");
const sha="a".repeat(64),other="B".repeat(64);
const cert=(n,id)=>({...D.identity(n),certifierId:id,purpose:"Purpose <script>hostile</script>",environment:{build:"48-candidate"}});
const certs=[cert(c1,"Analyst001"),cert(c2,"analyst001"),cert(c3,"Analyst003")];
const active={certificateName:c1,certificateId:certs[0].id,certificateSha256:sha,certifierId:"Analyst001"};
function rawReceipt(n,c,extras={}){const base={RECEIPT_VERSION:"1",RECEIPT_FILENAME:n,RECEIPT_UTC:D.identity(n).iso,OPERATION:"MATERIALIZE",RESULT:"SUCCESS",SOURCE_FILENAME:"Data.csv",STAGE2_LOGICAL_ROW_COUNT:"42",...extras};if(c)Object.assign(base,{DS47_CERTIFICATE_ID:c.id,DS47_CERTIFICATE_FILENAME:c.name,DS47_CERTIFIER_ID:c.certifierId,DS47_CERTIFICATE_SHA256:sha});return Object.entries(base).map(([k,v])=>k+": "+(typeof v==="string"&&["RECEIPT_VERSION","RECEIPT_UTC","OPERATION","RESULT","STAGE2_LOGICAL_ROW_COUNT"].includes(k)?v:JSON.stringify(v))).join("\n")+"\n"}
function fixture(files,failRename=""){
 const m=new Map(),reads=[],writes=[];let modified=1;
 function put(n,raw){let bytes=Buffer.from(raw);const h={kind:"file",name:n,async isSameEntry(x){return x===h},async getFile(){const snapshot=Buffer.from(bytes);return {name:h.name,size:snapshot.length,lastModified:modified,arrayBuffer:async()=>{reads.push(h.name);return snapshot.buffer.slice(snapshot.byteOffset,snapshot.byteOffset+snapshot.byteLength)}}},async createWritable(){return {async write(b){bytes=Buffer.from(b);writes.push(h.name)},async close(){},async abort(){}}},async move(dest){if(dest===failRename)throw Error("Injected rename failure");if(m.has(dest))throw Error("Collision");m.delete(h.name);h.name=dest;m.set(dest,h)}};m.set(n,h);return h}
 Object.entries(files).forEach(([n,v])=>put(n,v));
 const d={kind:"directory",name:"Fixture",async *entries(){yield* m.entries()},async getFileHandle(n,{create=false}={}){if(!m.has(n)){if(create)return put(n,"");throw new DOMException("Missing","NotFoundError")}return m.get(n)},async removeEntry(n){m.delete(n)}};
 return {d,m,reads,writes,change(){modified++}};
}
test("strict UTC Gregorian minute precision and inclusive endpoint",()=>{assert.equal(D.minute("2026-12-20T12:01",true)-D.minute("2026-12-20T12:01"),59999);for(const v of ["2026-02-29T00:00","2026-12-20T24:00","2026-12-20T12:00Z","0000-01-01T00:00"])assert.throws(()=>D.minute(v));assert.throws(()=>D.scope({period:"custom",from:"2026-12-20T12:01",to:"2026-12-20T12:00"},active))});
test("canonical chronology, exact case and current active certificate, legacy and contradictory references",()=>{
 const map=new Map(certs.map(c=>[c.name,c]));const list=[D.resolve(D.receipt(r1,rawReceipt(r1,certs[0])),map),D.resolve(D.receipt(r2,rawReceipt(r2,certs[1])),map),D.resolve(D.receipt(r3,rawReceipt(r3,certs[2])),map),D.resolve(D.receipt(r4,rawReceipt(r4,null)),map)];
 let a=D.chooseRecords(certs,list,D.scope({period:"custom",from:"2026-12-20T12:01",to:"2026-12-20T12:01"},active));assert.deepEqual(a.included.map(x=>x.name),[r1,r4,r2]);assert.deepEqual(a.includedCerts.map(x=>x.name),[c1,c2]);
 a=D.chooseRecords(certs,list,D.scope({period:"session"},active));assert.deepEqual(a.included.map(x=>x.name),[r1]);
 a=D.chooseRecords(certs,list,D.scope({period:"all",certifiers:["Analyst001"],certificates:[certs[1].id]},active));assert.equal(a.included.length,0);
 const bad=rawReceipt(r1,certs[0]).replace(c1,c3);assert.match(D.resolve(D.receipt(r1,bad),map).link,/Unresolved/);
 assert.throws(()=>D.receipt(r1,rawReceipt(r1,certs[0]).replace(".000Z",".001Z")));
});
test("exact fingerprint rows, comma/quote/newline/Unicode, case and duplicate refusal",()=>{
 const inv=new Map(["A,é.csv",'b"c.csv',"line\nbin","Case.csv"].map(n=>[n,{}]));
 const result=D.fingerprints('Filename,SHA-256\r\n"A,é.csv",'+sha+'\r\n"b""c.csv",'+other+'\r\n"line\nbin",'+sha+'\r\ncase.csv,'+sha+'\r\nCase.csv,'+sha+'\r\nCase.csv,'+other+'\r\nbad,x\r\n',inv);
 assert.deepEqual(result.matched,[{filename:"A,é.csv",digest:sha},{filename:'b"c.csv',digest:other},{filename:"line\nbin",digest:sha}]);assert.equal(result.unmatched,1);assert.equal(result.ambiguous,2);assert.equal(result.malformed,1);
 assert.throws(()=>D.fingerprints('"Filename,SHA-256"\na,'+sha,inv));assert.throws(()=>D.fingerprints("Filename,SHA-256\n\"bad",inv));
});
test("retained evidence only, filtered scope, malformed and multiple manifest provenance, hostile text inert",async()=>{
 const f=fixture({[c1]:"cert",[c2]:"cert",[c3]:"cert",[r1]:rawReceipt(r1,certs[0]),[r2]:rawReceipt(r2,certs[1]),[r3]:rawReceipt(r3,certs[2]),"Data.csv":"CHANGED RAW SECRET","Unrelated.csv":"NEVER READ","Fingerprint.csv":"Filename,SHA-256\nData.csv,"+sha+"\nUnrelated.csv,"+sha+"\n","Fingerprint (1).csv":"Filename,SHA-256\nData.csv,"+other+"\n","Fingerprint-bad.csv":"bad","Thumb.png":"unselected"});
 const snap=await D.snapshot(f.d),cat=await D.catalogue(snap,n=>certs.find(c=>c.name===n));
 const opt={title:'<img src=x onerror="alert(1)">',suitcaseName:"Fixture",period:"session",sections:["overview","history","fingerprints","narrative"],manifests:["Fingerprint.csv","Fingerprint (1).csv","Fingerprint-bad.csv"],narrative:{Notes:"</script><script>alert(1)</script>"}};
 const a=await D.assemble(snap,cat,opt,active,{filename:report,utc:D.identity(report).iso});
 assert.equal(a.meta.counts.receipts,1);assert.match(a.html,/Conflicting recorded values across manifests/);assert.match(a.html,/outside report scope: 1/);assert.match(a.html,/not recomputed or verified/);assert(!a.html.includes("CHANGED RAW SECRET"));assert(!a.html.includes("Unrelated.csv"));assert(!a.html.includes(c2));assert(!a.html.includes('<img src=x'));assert(a.html.includes("&lt;script&gt;"));assert(!f.reads.includes("Data.csv"));assert(!f.reads.includes("Unrelated.csv"));assert.equal(f.writes.length,0);
 assert.match(a.html,/<\/script><script>/);const meta=JSON.parse(a.html.match(/id="report-metadata">([\s\S]*?)<\/script>/)[1]);assert.equal(meta.reportName,report);
 assert(!a.html.includes('id="certification"'));assert(a.html.includes("Fingerprint-bad.csv"));
 await snap.recheck();f.change();await assert.rejects(snap.recheck(),/changed/);
});
test("full 16,384 dictionary ordinals from retained snapshots including duplicates/blank",async()=>{
 const dname=name("DICT","20261220T120000100Z",11,"json"),hname=name("HINV","20261220T120000200Z",12,"csv"),dr=name("RCPT","20261220T120100010Z",13,"txt"),hr=name("RCPT","20261220T120100020Z",14,"txt");
 const src={name:"Data.csv",size:100,lastModified:1,headerSha256:sha,width:16384};const header="Ordinal,Excel Position,Header,Duplicate,Blank,Whitespace\r\n"+Array.from({length:16384},(_,i)=>[i+1,"X",i<2?"duplicate":i===2?"":"Header"+(i+1),i<2,i===2,false].join(",")).join("\r\n")+"\r\n";
 const raw=JSON.stringify({version:1,filename:dname,source:src,rows:[{ordinal:16384,definition:"Exact Definition",usageNotes:"Exact Notes"}]});
 const files={[c1]:"cert",[dname]:raw,[hname]:header,[dr]:rawReceipt(dr,certs[0],{OPERATION:"DICTIONARY IMPORT",OUTPUT_FILENAME:dname,SOURCE_SNAPSHOT:src}),[hr]:rawReceipt(hr,certs[0],{OPERATION:"HEADER INVENTORY EXPORT",OUTPUT_FILENAME:hname,SOURCE_SNAPSHOT:src}),"Data.csv":"raw must not read"};
 const f=fixture(files),snap=await D.snapshot(f.d),cat=await D.catalogue(snap,()=>certs[0]);const a=await D.assemble(snap,cat,{title:"Wide",suitcaseName:"Fixture",period:"all",sections:["overview","dictionary"]},active,{filename:report,utc:D.identity(report).iso});
 assert.match(a.html,/<td>16384<\/td><td>Header16384<\/td><td>Exact Definition<\/td><td>Exact Notes<\/td>/);assert.match(a.html,/<td>3<\/td><td><\/td>/);assert(!f.reads.includes("Data.csv"));
});
test("publication independently hashes only new report, stages and rolls back on receipt rename error",async()=>{
 const p={filename:report,receiptName:rcpt,bytes:Buffer.from("<html>Report</html>"),meta:{},active,verify:async()=>active,makeReceipt:(n,utc,d)=>d};
 const f=fixture({"Original.csv":"unchanged"});const res=await D.publish(f.d,p);assert.equal(res.sha,crypto.createHash("sha256").update(p.bytes).digest("hex"));assert.deepEqual([...f.m.keys()].sort(),["Original.csv",report,rcpt].sort());assert(!f.reads.includes("Original.csv"));
 const failure=fixture({"Original.csv":"unchanged"},rcpt);await assert.rejects(D.publish(failure.d,p),/Injected rename failure/);assert.deepEqual([...failure.m.keys()],["Original.csv"]);
 const ac=new AbortController();ac.abort();await assert.rejects(D.publish(f.d,{...p,signal:ac.signal}),/cancelled/i);
});
test("PNG rejects unsafe and truncated bytes",()=>{assert.throws(()=>D.png(Buffer.from("<svg onload=alert(1)>")));assert.throws(()=>D.png(Buffer.from([137,80,78,71,13,10,26,10])))});
test('Build 50 exact Project ID OR/AND filtering, legacy exclusion and report scope',async()=>{
 const cc=[{...certs[0],projectId:'Projet α'},{...certs[1],projectId:'Project β'},certs[2]],map=new Map(cc.map(c=>[c.name,c]));
 const list=[r1,r2,r3,r4].map((n,i)=>D.resolve(D.receipt(n,rawReceipt(n,cc[i])),map));
 const choose=o=>D.chooseRecords(cc,list,D.scope({period:'all',...o},active));
 assert.equal(choose({}).included.length,4);
 const selected=choose({projects:['Projet α','Project β']});assert.deepEqual(selected.included.map(r=>r.name),[r1,r2]);assert.equal(selected.projectExcluded,2);assert.equal(selected.projectUnspecified,1);assert.equal(selected.projectUnresolved,1);
 assert.equal(choose({projects:['projet α']}).included.length,0);assert.equal(choose({projects:['Projet α'],certifiers:['analyst001']}).included.length,0);
 assert.equal(choose({projects:['Projet α'],certificates:[cc[0].id]}).included.length,1);
 const f=fixture({[c1]:'cert',[c2]:'cert',[c3]:'cert',[r1]:rawReceipt(r1,cc[0]),[r2]:rawReceipt(r2,cc[1]),[r3]:rawReceipt(r3,cc[2]),[r4]:rawReceipt(r4,null)});
 const snap=await D.snapshot(f.d),cat=await D.catalogue(snap,n=>map.get(n));const a=await D.assemble(snap,cat,{title:'Project',suitcaseName:'Fixture',period:'all',projects:['Projet α'],sections:['overview','certification','history']},active,{filename:report,utc:D.identity(report).iso});
 assert.deepEqual(a.meta.scope.projects,['Projet α']);assert.equal(a.meta.counts.receipts,1);assert.match(a.html,/Projet α/);assert.match(a.html,/Project filter exclusions/);assert(!a.html.includes('Project β'));
});

const C=require("./directory-core.js");
const s1=name("SDIR","20261220T120110000Z",20,"html"),s2=name("SDIR","20261220T120210000Z",21,"html"),s3=name("SDIR","20261220T120310000Z",22,"html"),sr1=name("RCPT","20261220T120111000Z",23,"txt"),sr2=name("RCPT","20261220T120211000Z",24,"txt"),sr3=name("RCPT","20261220T120311000Z",25,"txt");
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
const alpha={...certs[0],projectId:"Project Alpha"},beta={...certs[1],projectId:"Project Beta"};
const ann=(name,size,description,second="",modified=1)=>({name,size,modified,metadata:C.metadata({description1:description,description2:second,highlight:"#FFFF00",text:"#112233",tags:["handover","governance"]})});
const a1=[ann("Data.csv",4,"Old context"),ann("Deleted.csv",4,"Deleted context"),ann("Modified.csv",3,"Old modified"),ann("Hidden.csv",4,"Alpha private")];
const a2=[ann("Data.csv",4,"New context","<script>hostile annotation</script>"),ann("Modified.csv",4,"Modified historical"),ann("Added.csv",4,"Added context"),ann("Hidden.csv",4,"Beta private")];
function sdir(n,r,c,prior,files,certRaw="cert"){
 const m=C.record(files,new Map(files.map(x=>[x.name,x])),new Set(),prior,n,c.name,r);
 const content='<html><script type="application/json" id="ds51-directory-data">'+C.json(m)+'</script></html>';
 const rr=rawReceipt(r,c,{OPERATION:"EXPORT SUITCASE DIRECTORY",SOURCE_FILENAME:undefined,OUTPUT_FILENAME:n,OUTPUT_SHA256:hash(content),SDIR_SCHEMA_VERSION:"1",PRIOR_SDIR:prior}).replace(sha,hash(certRaw)).replace(/^SOURCE_FILENAME: undefined\n/m,"");
 return {[n]:content,[r]:rr};
}
const dataStoryOptions={title:"Directory evidence",suitcaseName:"Fixture",period:"all",sections:["overview","inventory","directory"]};
const generation={filename:report,utc:D.identity(report).iso};
async function directoryFixture(extras={},options={}){
 const f=fixture({[c1]:"cert",[c2]:"cert",[r1]:rawReceipt(r1,alpha),[r2]:rawReceipt(r2,beta),...sdir(s1,sr1,alpha,null,a1),...sdir(s2,sr2,beta,s1,a2),"Data.csv":"data","Modified.csv":"NEW-LONG","Added.csv":"data","Hidden.csv":"data","New.csv":"fresh",...extras});
 const snap=await D.snapshot(f.d),cat=await D.catalogue(snap,n=>n===c1?alpha:beta);
 const a=await D.assemble(snap,cat,{...dataStoryOptions,...options},active,generation);
 return {...a,f,snap};
}
const section=(a,id)=>a.html.split('<section id="'+id+'">')[1]?.split("</section>")[0]||"";
test("Build 53 validates SDIR/Certificate bytes, exposes all five metadata fields, reconciles current inventory and compares exact predecessor",async()=>{
 const a=await directoryFixture(),i=section(a,"inventory"),h=section(a,"directory");
 assert.deepEqual(a.meta.directory.validated,[s1,s2]);assert.equal(a.meta.directory.latestForAnnotations,s2);
 assert.match(i,/Description 1.*Description 2.*Highlight Colour.*Text Colour.*Tags/);
 assert.match(i,/Data\.csv<\/td>.*?Observed match<\/td><td>New context<\/td><td>&lt;script&gt;hostile annotation&lt;\/script&gt;<\/td><td>#FFFF00<\/td><td>#112233<\/td><td>handover, governance/);
 assert.match(i,/Modified\.csv<\/td>.*?Changed observation<\/td><td><\/td><td><\/td>/);assert(!i.includes("Modified historical"));assert(!i.includes("Deleted context"));assert(!i.includes("Old context"));assert.match(i,/New\.csv<\/td>.*?New \/ not recorded/);
 assert.match(h,/Added: 1; modified: 1; removed: 1; unchanged observations: 2/);assert(h.includes("Deleted context"));assert(h.includes("Old modified"));assert(h.includes("Project Alpha"));assert(h.includes("Project Beta"));assert(h.includes("Analyst001"));assert(h.includes(alpha.id));assert(h.includes(sr1));
 assert(!a.html.includes("<script>hostile annotation</script>"));assert(a.f.reads.every(n=>/^__DS__(CERT|RCPT|SDIR)__/.test(n)));assert.equal(a.f.writes.length,0);await a.snap.recheck();
});
test("Build 53 project and session filters never read other SDIR or expose its historical rows; live inventory opt-in does not opt in to annotations",async()=>{
 const a=await directoryFixture({}, {projects:["Project Alpha"],currentInventory:true});
 assert.deepEqual(a.meta.directory.validated,[s1]);assert(!a.f.reads.includes(s2));assert(!a.html.includes("Beta private"));assert(!a.html.includes("Alpha private"));assert(!a.html.includes("New context"));assert.match(section(a,"inventory"),/Data\.csv<\/td>.*?Old context/);assert.match(section(a,"inventory"),/Hidden\.csv<\/td>.*?Outside annotation scope/);
 const b=await directoryFixture({}, {projects:["Project Beta"]});assert.deepEqual(b.meta.directory.validated,[s2]);assert.match(section(b,"directory"),/outside report scope; no comparison inferred/);assert(!b.f.reads.includes(s1));assert(!b.html.includes("Old context"));
 const c=await directoryFixture({}, {period:"session"});assert.deepEqual(c.meta.directory.validated,[s1]);
 const zero=await directoryFixture({}, {projects:["NO MATCH"]});assert.deepEqual(zero.meta.directory.validated,[]);assert(!zero.f.reads.includes(s1));
});
test("Build 53 fails closed for altered SDIR, duplicate publication, or altered Certificate; missing predecessor is not reconstructed",async()=>{
 const bad=await directoryFixture({[s2]:"<html>tampered</html>"});assert.deepEqual(bad.meta.directory.validated,[s1]);assert(bad.issues.some(x=>/digest differs/.test(x)));assert(!bad.html.includes("New context"));
 const duplicate=await directoryFixture({[sr3]:rawReceipt(sr3,beta,{OPERATION:"EXPORT SUITCASE DIRECTORY",OUTPUT_FILENAME:s2})});assert.deepEqual(duplicate.meta.directory.validated,[s1]);assert(duplicate.issues.some(x=>/not unique/.test(x)));
 const certChange=await directoryFixture({[c2]:"changed cert"});assert.deepEqual(certChange.meta.directory.validated,[s1]);assert(certChange.issues.some(x=>/Certificate digest differs/.test(x)));
 const missing=await directoryFixture({[s1]:"broken"});assert.deepEqual(missing.meta.directory.validated,[s2]);assert.match(section(missing,"directory"),/no comparison inferred/);
});
test("Build 53 equal-time valid publication tie withholds current annotations; unlinked artifact not read; legacy without SDIR remains usable",async()=>{
 const tie=name("SDIR","20261220T120210000Z",29,"html");
 const a=await directoryFixture({...sdir(tie,sr3,beta,s1,a2),[s3]:"unlinked corrupt"});assert.equal(a.meta.directory.latestForAnnotations,null);assert.match(section(a,"inventory"),/ambiguous/);assert(!section(a,"inventory").includes("New context"));assert(!a.f.reads.includes(s3));assert.equal(a.meta.directory.unlinked,1);
 const f=fixture({[c1]:"cert",[r1]:rawReceipt(r1,alpha),"Data.csv":"data"}),snap=await D.snapshot(f.d),cat=await D.catalogue(snap,()=>alpha);const b=await D.assemble(snap,cat,dataStoryOptions,active,generation);assert.deepEqual(b.meta.directory.validated,[]);assert.match(section(b,"inventory"),/No eligible SDIR/);assert(!f.reads.includes("Data.csv"));
});
test("Build 53 exact-case rename is removed + added, and timestamp-only change is modified",()=>{
 const before=new Map([ann("old.csv",1,""),ann("same.csv",1,"", "",1)].map(x=>[x.name,x]));
 const after=new Map([ann("Old.csv",1,""),ann("same.csv",1,"","",2)].map(x=>[x.name,x]));
 assert.deepEqual(D.directoryDelta(before,after).counts,{added:1,modified:1,removed:1,unchanged:0});
});
test("Build 53 has no fixed SDIR-count limit: more than 32 publications, chronological chain, latest and custom Receipt UTC",async()=>{
 const extras={},names=[s1,s2];let prior=s2;
 for(let i=0;i<40;i++){
  const stamp="20261220T1204"+String(i).padStart(2,"0"),n=name("SDIR",stamp+"000Z",100+i,"html"),r=name("RCPT",stamp+"001Z",200+i,"txt");
  Object.assign(extras,sdir(n,r,alpha,prior,a1));names.push(n);prior=n;
 }
 const a=await directoryFixture(extras);assert.deepEqual(a.meta.directory.validated,names);assert.equal(a.meta.directory.candidates,42);assert.equal(a.meta.directory.resourceOmitted,0);assert.equal(a.meta.directory.latestForAnnotations,prior);
 assert.equal(a.f.reads.filter(n=>n.startsWith("__DS__SDIR__")).length,42);assert.match(section(a,"directory"),/Validated snapshots/i);assert.match(section(a,"directory"),/No fixed SDIR-count limit/);assert.match(section(a,"directory"),/Compared with exact validated prior SDIR/);assert(!a.f.reads.includes("Data.csv"));
 const date=await directoryFixture({}, {period:"custom",from:"2026-12-20T12:01",to:"2026-12-20T12:01"});
 assert.deepEqual(date.meta.directory.validated,[s1]);assert(!date.f.reads.includes(s2));
});
test("Directory observation resource budget preserves bounded history and discloses omissions without stale current annotations",async()=>{
 const before=D.LIMIT.rows;
 try{D.LIMIT.rows=6;
 const a=await directoryFixture();
 assert.deepEqual(a.meta.directory.validated,[s1]);assert.equal(a.meta.directory.candidates,2);assert.equal(a.meta.directory.observations,4);assert.equal(a.meta.directory.excluded,1);assert.equal(a.meta.directory.resourceOmitted,1);assert.equal(a.meta.directory.latestForAnnotations,null);
 assert.match(section(a,"directory"),/1 eligible publications omitted/);assert.match(section(a,"directory"),/Old context/);assert(!section(a,"inventory").includes("Old context"));assert(a.issues.some(x=>/observation budget/.test(x)));assert(!a.f.reads.includes("Data.csv"));
 }finally{D.LIMIT.rows=before}
});
test("Cumulative metadata byte budget preserves validated history, counts excluded SDIR and withholds latest annotations",async()=>{
 const first=sdir(s1,sr1,alpha,null,a1),second=sdir(s2,sr2,beta,s1,a2);
 const f=fixture({[c1]:"cert",[c2]:"cert",...first,...second,"Data.csv":"data"});
 const snap=await D.snapshot(f.d),cat=await D.catalogue(snap,n=>n===c1?alpha:beta),before=D.LIMIT.total;
 try{D.LIMIT.total=snap.bytesRead+Buffer.byteLength(first[s1]);
 const a=await D.assemble(snap,cat,dataStoryOptions,active,generation);
 assert.deepEqual(a.meta.directory.validated,[s1]);assert.equal(a.meta.directory.resourceOmitted,1);assert.equal(a.meta.directory.latestForAnnotations,null);
 assert.match(a.meta.directory.status,/resource budget reached/);assert(!f.reads.includes(s2));assert(!f.reads.includes("Data.csv"));
 }finally{D.LIMIT.total=before}
});
