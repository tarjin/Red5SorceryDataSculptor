function ds85PatchHtml(html,core,adapter,manifest){
 const exact=(a,b)=>{if(html.split(a).length!==2)throw Error("Build 85 patch anchor mismatch: "+a.slice(0,90));html=html.replace(a,()=>b)};
 const span=(a,b,v)=>{const i=html.indexOf(a),j=html.indexOf(b,i+a.length);if(i<0||j<0||html.indexOf(a,i+1)>=0)throw Error("Build 85 patch span mismatch: "+a);html=html.slice(0,i)+v+"\n"+html.slice(j)};
 exact("const $=id=>document.getElementById(id);",core+"\nconst DS85_MANIFEST="+JSON.stringify(manifest)+";\n"+adapter+"\nconst $=id=>document.getElementById(id);");
 exact('const source=html(snapshot),frame=', 'const source=ds85BuildDetailsHtml(DS85_BUILD),frame=');
 exact('snapshot.build+"_Details.html"','DS85_BUILD.build+"_Details.html"');
 exact('current:snapshot,validate,section,html,attach','current:DS85_BUILD,validate,section,html,attach');
 exact('cp040CerHtml=function(name,utc,uuid,ctx){return ctx?.certifierId&&ctx.suitcaseName!==undefined?formattedCer(name,utc,uuid,{...ctx,buildDetails:DS81BuildDetails.current},4):legacyCer(name,utc,uuid,ctx);};','cp040CerHtml=function(name,utc,uuid,ctx){return DS85.render(ds85Metadata(name,utc,uuid,ctx));};');
 // Original parser's canonical readback must call the retained renderer, not the new issuer.
 exact("function cp040ParseCertificate(name,text){","const ds85HistoricalRenderer=cp040CerHtml;\nfunction cp040ParseCertificate(name,text){");
 exact("if(text!==cp040CerHtml(name,id.utc,id.uuid,ctx))","if(text!==ds85HistoricalRenderer(name,id.utc,id.uuid,ctx))");
 exact("cp040ParseCertificate=function(name,text){","cp040ParseCertificate=function(name,text){\n const format5=ds85Dispatch(name,text);if(format5)return format5;");
 // Apply the Format 5 validation profile at contemporary form gates; leave historical reader rules unchanged.
 exact("const validId=s=>{try{D.certifierId(s);return true}catch{return false}};","const validId=s=>{try{DS85.certifierId(s.trim());return true}catch{return false}};");
 exact("const validProject=s=>{try{D.projectId(s);return true}catch{return false}};","const validProject=s=>{try{DS85.projectId(s);return true}catch{return false}};");
 exact("function snapshotJson(snapshot) {","function snapshotJson(snapshot) {\n if(snapshot?.version===2){DS85.validateEnvironment(snapshot,snapshot.observationSource===\"NATIVE_OS\"?\"DS-CLI\":\"DS-Web\");return DS85.jcs(snapshot)}");
 exact("function certificateFields(id,snapshot,project) {","function certificateFields(id,snapshot,project) {\n if(snapshot?.version===2)return {certifierId:DS85.certifierId(id),environment:JSON.parse(snapshotJson(snapshot)),projectId:DS85.projectId(project)};");
 span('async function observe(id,project=""){','function markup(fields)', 'async function observe(id,project=""){return D.certificateFields(id.trim(),await ds85Observe([CP022_WASM_SHA256,CP025_WASM_SHA256,CP031_WASM_SHA256,CP032_WASM_SHA256]),project)}');
 exact("c.purpose.trim()!==c.savedPurpose.trim()","c.purpose.replace(/\\r\\n?/g,\"\\n\")!==c.savedPurpose");
 exact("const purpose=c.purpose.trim();let zip=null,info=null;","const purpose=c.purpose.replace(/\\r\\n?/g,\"\\n\");await ds85Probe(c.dir);let zip=null,info=null;");
 exact("try{await w.write(new Blob([cp040CerHtml(name,utc,uuid,ctx)],{type:'text/html;charset=utf-8'}));await w.close()}","const expected=new TextEncoder().encode(cp040CerHtml(name,utc,uuid,ctx));const expectedDigest=await DS85.sha256(expected);\n   try{await w.write(expected);await w.close();const saved=new Uint8Array(await(await f.getFile()).arrayBuffer());await ds85Verify(dir,name,saved,expectedDigest)}");
 exact("return name;\n  }\n  throw Error('Could not allocate a unique CER name');","return {name,expectedDigest};\n  }\n  throw Error('Could not allocate a unique CER name');");
 exact('cerName=await allocateAndWriteCER(c.dir,{purpose,zip,...ds47Fields,suitcaseName:c.dir.name});','const issued=await allocateAndWriteCER(c.dir,{purpose,zip,...ds47Fields,suitcaseName:c.dir.name});cerName=issued.name;');
 exact("const verified=cp040ParseCertificate(cerName,await f.text());if(verified.purpose!==purpose||JSON.stringify(verified.zip)!==JSON.stringify(zip))","const bytes=new Uint8Array(await f.arrayBuffer()), checked=await ds85Verify(c.dir,cerName,bytes,issued.expectedDigest); const verified=cp040ParseCertificate(cerName,ds85Decode(bytes));if(verified.purpose!==purpose||DS85.jcs(verified.zip)!==DS85.jcs(ds85Zip(zip)))");
 exact('JSON.stringify(verified.environment)!==JSON.stringify(ds47Fields.environment)','DS85.jcs(verified.environment)!==DS85.jcs(ds47Fields.environment)');
 exact('await DS47.sha256(new Uint8Array(await f.arrayBuffer())),verified','checked.sha256,verified');
 exact('c.savedZip=zip;c.mode=','c.savedZip=ds85Zip(zip);c.mode=');
 exact('try{return await D.verifiedSession(captured.record,guardedCache,cacheKey,read,cp040ParseCertificate)}','try{const record=await D.verifiedSession(captured.record,guardedCache,cacheKey,read,cp040ParseCertificate);await ds85Verify(dir,record.certificateName,await read(record.certificateName),record.certificateSha256);return record}');
 for(const [a,b] of [['cp040ParseCertificate(target.certificate,await file.text())','cp040ParseCertificate(target.certificate,await ds85ReadCertificateText(file))'],['cp040ParseCertificate(x.name,await f.text())','cp040ParseCertificate(x.name,await ds85ReadCertificateText(f))'],['cp040ParseCertificate(active.certificateName,await certified.text())','cp040ParseCertificate(active.certificateName,await ds85ReadCertificateText(certified))']])exact(a,b);
 exact("const text=await f.text();cp040ParseCertificate(target.certificate,text);$('cerFrame').replaceChildren(document.importNode(new DOMParser().parseFromString(text,'text/html').querySelector('main'),true));","const text=await ds85ReadCertificateText(f);const parsed=cp040ParseCertificate(target.certificate,text);ds85Preview($('cerFrame'),text,parsed);");
 exact('function ds84EnvironmentRows(env,format=4){','function ds84EnvironmentRows(env,format=4){\n if(env?.version===2)return DS85.environmentRows(env);');
 exact('if(Object.hasOwn(env,"engineVariants")){engines=ds84Tree("engineVariants",env.engineVariants);delete env.engineVariants;}','if(env.version===2){body+=ds84EnvironmentSummary(env);observations=ds84Tree(label(k),env);continue;}\n    if(Object.hasOwn(env,"engineVariants")){engines=ds84Tree("engineVariants",env.engineVariants);delete env.engineVariants;}');
 exact('const parse=(n,raw)=>{if(/<','const parse=(n,raw)=>{const f5=ds85Dispatch(n,raw);if(f5)return f5;if(/<');
 // Format 5 has the same metadata ID as the already supported Format 4.
 html=html.replaceAll("84-production","85-preview").replaceAll("CP042 · Build 84","CP042 · Build 85 (Preview)").replaceAll("CP042 Build 84","CP042 Build 85 (Preview)");
 return html;
}
