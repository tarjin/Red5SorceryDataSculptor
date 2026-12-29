/* Build 84: intent snapshots are local, independent of certificate/transaction clocks. */
let ds84Run=null;
function ds84Intent(){
 const c=cp040Context;
 const active=globalThis.DS47UI?.draftIntent(suitcase);
 if(!active)throw Error("Certify a Suitcase before exporting a workflow.");
 return {purpose:c?.savedPurpose||"",certifierId:active.certifierId,projectId:active.projectId};
}
function ds84Draft(text){return ds30.flatText(text,ds84Intent());}
function ds84EndRun(){ds84Run=null;}
async function ds84StartRun(target,text){
 if(ds84Run)throw Error("Another workflow execution is active.");
 const dir=target.handle,record=await globalThis.DS47UI.verify(dir);
 const certificate=await(await dir.getFileHandle(record.certificateName)).getFile();
 const raw=new Uint8Array(await certificate.arrayBuffer()),D=globalThis.DS47;
 if(await D.sha256(raw)!==record.certificateSha256)throw Error("Certificate changed before workflow preservation.");
 const parsed=cp040ParseCertificate(record.certificateName,new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(raw));
 if(parsed.zip)await cp040CheckReference(dir,parsed.zip);
 const id=newUuidV4(),utc=new Date().toISOString(),stamp=utc.replace(/[-:.]/g,"");
 const filename=stamp+"__"+id+".dsworkflow";
 const evidence={runId:id,suitcaseName:parsed.suitcaseName||target.name,certificateId:record.certificateId,utc:cp026Identity(record.certificateName).iso,certificateName:record.certificateName,certificateSha256:record.certificateSha256,buildDetails:parsed.buildDetails,zip:parsed.zip};
 const body=ds30.flatText(text,{purpose:parsed.purpose,certifierId:record.certifierId,projectId:record.projectId},evidence);
 const bytes=new TextEncoder().encode(body),sha=await D.sha256(bytes);
 const scratch="__DS__SCRT__"+stamp+"__"+id+".dsworkflow";
 async function absent(name){try{await dir.getFileHandle(name);throw Error("Workflow preservation collision: "+name)}catch(e){if(e.name!=="NotFoundError")throw e}}
 await absent(filename);await absent(scratch);
 const h=await dir.getFileHandle(scratch,{create:true});let w,moved=false;
 try{
  if(typeof h.move!=="function")throw Error("Strict file rename unsupported.");
  w=await h.createWritable({keepExistingData:false});await w.write(bytes);await w.close();w=null;
  if(await D.sha256(new Uint8Array(await(await h.getFile()).arrayBuffer()))!==sha)throw Error("Workflow staging readback failed.");
  await absent(filename);
  const current=await globalThis.DS47UI.verify(dir);
  if(current.certificateSha256!==record.certificateSha256||target!==suitcase)throw Error("Active certification changed before workflow preservation.");
  await h.move(filename);moved=true;
  const saved=new Uint8Array(await(await(await dir.getFileHandle(filename)).getFile()).arrayBuffer());
  if(await D.sha256(saved)!==sha)throw Error("Workflow final readback failed.");
  ds84Run={id,filename,sha,position:1,jobs:ds30.parse(body).jobs,workEvidence:new Map(),certificateSha256:record.certificateSha256};
  appendLog("[DS-WORKFLOW] Preserved "+filename+" · SHA-256 "+sha);
  return ds84Run;
 }catch(e){
  if(w)try{await w.abort()}catch{}
  if(!moved)try{await dir.removeEntry(scratch)}catch{}
  throw Error("Execution blocked: workflow preservation failed: "+e.message);
 }
}
function ds84ReceiptFields(record){
 if(!ds84Run)return "";
 if(record.certificateSha256!==ds84Run.certificateSha256)throw Error("Workflow certificate changed before receipt.");
 return [["WORKFLOW_RUN_ID",ds84Run.id],["WORKFLOW_FILENAME",ds84Run.filename],["WORKFLOW_SHA256",ds84Run.sha],["WORK_ORDER_POSITION",ds84Run.position]].map(([k,v])=>k+": "+JSON.stringify(v)).join("\n")+"\n";
}
