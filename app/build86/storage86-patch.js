function ds86PatchHtml(html){
 const edits=[
  [
    "const name=`__DS__CERT__${utc}__${uuid}.html`;",
    "const name=ds86Name(\"CERT\",utc,uuid,\"html\",ctx.certifierId);",
    1
  ],
  [
    "async function cp040WritePurp(dir,file,info){",
    "async function cp040WritePurp(dir,file,info,certifierId){",
    1
  ],
  [
    "const name='__DS__PURP__'+utcStamp(new Date())+'__'+newUuidV4()+'.zip';",
    "const name=ds86Name(\"PURP\",utcStamp(new Date()),newUuidV4(),\"zip\",certifierId);",
    1
  ],
  [
    "cp040WritePurp(c.dir,c.selected,info)",
    "cp040WritePurp(c.dir,c.selected,info,c.ds47Certifier)",
    1
  ],
  [
    "await ds85Probe(c.dir);",
    "await ds85Probe(c.dir,c.ds47Certifier);",
    1
  ],
  [
    "^__DS__CERT__\\d{8}T",
    "^__DS__CERT__[A-Z0-9]{8}__\\d{8}T",
    2
  ],
  [
    "^__DS__([A-Z]{3,4})__(\\d{8}T",
    "^__DS__([A-Z]{3,4})__[A-Z0-9]{8}__(\\d{8}T",
    2
  ],
  [
    "^__DS__SDIR__\\d{8}T",
    "^__DS__SDIR__[A-Z0-9]{8}__\\d{8}T",
    1
  ],
  [
    "^__DS__RCPT__\\d{8}T",
    "^__DS__RCPT__[A-Z0-9]{8}__\\d{8}T",
    1
  ],
  [
    "const final='__DS__'+cp037PhysicalClass(cls)+'__'+stamp+'__'+token+'.'+ext",
    "const final=ds86Name(cp037PhysicalClass(cls),stamp,token,ext)",
    1
  ],
  [
    "stage:'__DS__SCRT__'+utc+'__'+id+'.csv',final:'__DS__'+cp037PhysicalClass(cls)+'__'+utc+'__'+id+'.csv'",
    "stage:ds86Name(\"SCRT\",utc,id,\"csv\"),final:ds86Name(cp037PhysicalClass(cls),utc,id,\"csv\")",
    2
  ],
  [
    "final='__DS__RCPT__'+stamp+'__'+uuid()+'.txt'",
    "final=ds86Name(\"RCPT\",stamp,uuid(),\"txt\")",
    1
  ],
  [
    "const filename=\"__DS__\"+cp037PhysicalClass(\"HLP\")+\"__\"+new Date().toISOString().replace(/[-:.]/g,\"\")+\"__\"+newUuidV4()+\".html\"",
    "const filename=ds86Name(cp037PhysicalClass(\"HLP\"),new Date().toISOString().replace(/[-:.]/g,\"\"),newUuidV4(),\"html\")",
    1
  ],
  [
    "name=\"__DS__FDS__\"+stamp+\"__\"+token+\".\"+ext",
    "name=ds86Name(\"FDS\",stamp,token,ext)",
    1
  ],
  [
    "name=\"__DS__DSC__\"+stamp+\"__\"+token+(kind?\"__\"+kind.toUpperCase():\"\")+\".\"+ext;stage=\"__DS__SCR__\"+stamp+\"__\"+token+\".\"+ext",
    "name=ds86Name(\"DSC\",stamp,token,ext,undefined,kind);stage=ds86Name(\"SCR\",stamp,token,ext)",
    1
  ],
  [
    "return \"__DS__\"+cls+\"__\"+new Date().toISOString().replace(/[-:.]/g,\"\")+\"__\"+newUuidV4()+\".\"+ext",
    "return ds86Name(cls,new Date().toISOString().replace(/[-:.]/g,\"\"),newUuidV4(),ext)",
    1
  ],
  [
    "return \"__DS__\"+cls+\"__\"+utc.toISOString().replace(/[-:.]/g,\"\")+\"__\"+newUuidV4()+\".\"+ext",
    "return ds86Name(cls,utc.toISOString().replace(/[-:.]/g,\"\"),newUuidV4(),ext)",
    1
  ],
  [
    "const name=(cls,ext)=>\"__DS__\"+cls+\"__\"+new Date().toISOString().replace(/[-:.]/g,\"\")+\"__\"+newUuidV4()+\".\"+ext",
    "const name=(cls,ext)=>ds86Name(cls,new Date().toISOString().replace(/[-:.]/g,\"\"),newUuidV4(),ext)",
    1
  ],
  [
    "const name=cls=>\"__DS__\"+cls+\"__\"+new Date().toISOString().replace(/[-:.]/g,\"\")+\"__\"+newUuidV4()+\".txt\"",
    "const name=cls=>ds86Name(cls,new Date().toISOString().replace(/[-:.]/g,\"\"),newUuidV4(),\"txt\")",
    4
  ],
  [
    "const filename=stamp+\"__\"+id+\".dsworkflow\";",
    "const filename=DS85.certifierPrefix(record.certifierId)+\"__\"+stamp+\"__\"+id+\".dsworkflow\";",
    1
  ],
  [
    "const scratch=\"__DS__SCRT__\"+stamp+\"__\"+id+\".dsworkflow\";",
    "const scratch=ds86Name(\"SCRT\",stamp,id,\"dsworkflow\",record.certifierId);",
    1
  ],
  [
    "certificateId:certificateName.slice(12,-5)",
    "certificateId:certificateName.slice(22,-5)",
    1
  ],
  [
    "return {cls:cp037LogicalClass(m[1]),utc:t,uuid:m[3],ext:m[4],ms,iso};",
    "return {cls:cp037LogicalClass(m[1]),certifierPrefix:name.split(\"__\")[3],utc:t,uuid:m[3],ext:m[4],ms,iso};",
    1
  ],
  [
    "return {name,cls,iso,ms,id:t+\"__\"+m[3],ext:m[5]};",
    "return {name,cls,certifierPrefix:name.split(\"__\")[3],iso,ms,id:t+\"__\"+m[3],ext:m[5]};",
    1
  ],
  [
    "placeholder=\"Enter your name or user ID\" autocomplete=\"off\" spellcheck=\"false\" required",
    "placeholder=\"Enter your Certifier ID\" autocomplete=\"off\" spellcheck=\"false\" minlength=\"8\" maxlength=\"30\" pattern=\"[A-Za-z0-9]{8,30}\" required",
    1
  ],
  [
    "8–150 characters. Use a name, user ID or other identifier meaningful to you or your organization.",
    "8–30 ASCII letters or digits only. The first eight characters appear in governed filenames in uppercase.",
    2
  ],
  [
    "Certifier ID must contain 8–150 valid characters",
    "Certifier ID must contain 8–30 ASCII letters or digits",
    1
  ],
  [
    "DS85.certifierId(s.trim())",
    "DS85.certifierId(s)",
    1
  ],
  [
    "D.certificateFields(id.trim(),await ds85Observe",
    "D.certificateFields(id,await ds85Observe",
    1
  ],
  [
    "function certifierId(value){return identifier(value,\"Certifier ID\",8)}",
    "function certifierId(value){return DS85.certifierId(value)}",
    1
  ],
  [
    "x=>{if(x.trim().length<8||x.length>150||/[\\u0000-\\u001f\\u007f]/u.test(x))fail(\"Invalid Certifier ID\");return x;}",
    "x=>DS85.certifierId(x)",
    1
  ],
  [
    "!cert.certifierId.trim())throw Error(\"Workflow requires Suitcase purpose and Certifier ID\");",
    "!cert.certifierId.trim())throw Error(\"Workflow requires Suitcase purpose and Certifier ID\");DS85.certifierId(cert.certifierId);",
    1
  ],
  [
    "if(!/^[a-f0-9]{64}$/.test(hash))fail(\"Invalid certificate digest\");",
    "if(certificateName.split(\"__\")[3]!==DS85.certifierPrefix(fields.certifierId))fail(\"Certificate namespace mismatch\");\n    if(!/^[a-f0-9]{64}$/.test(hash))fail(\"Invalid certificate digest\");",
    1
  ],
  [
    "CP042 · Build 85",
    "CP042 · Build 86",
    1
  ],
  [
    "CP042 Build 85",
    "CP042 Build 86",
    1
  ],
  [
    "Build 84 · Workflow governance",
    "Build 86 · Certifier-scoped storage",
    1
  ],
  [
    "Data Sculptor Build 84 introduces governed workflow preservation.",
    "Data Sculptor Build 86 introduces Certifier ID prefixes in governed filenames. This LABS release requires a new Suitcase.",
    1
  ],
  [
    "const $=id=>document.getElementById(id);",
    "function ds86Name(cls,stamp,uuid,ext,certifierId,kind=\"\"){\n const id=certifierId===undefined?globalThis.DS47UI?.draftIntent(suitcase)?.certifierId:certifierId;\n const prefix=DS85.certifierPrefix(id);\n if(!/^[A-Z]{3,4}$/.test(cls)||!/^\\d{8}T\\d{9}Z$/.test(stamp)||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(uuid)||!/^[a-z]+$/.test(ext)||kind&&!/^(HISTOGRAM|BOXPLOT)$/i.test(kind))throw Error(\"Invalid governed filename components\");\n return \"__DS__\"+cls+\"__\"+prefix+\"__\"+stamp+\"__\"+uuid+(kind?\"__\"+kind.toUpperCase():\"\")+\".\"+ext;\n}\nconst $=id=>document.getElementById(id);",
    1
  ]
];
 for(const [before,after,count] of edits){if(html.split(before).length!==count+1)throw Error("Build 86 storage patch anchor mismatch: "+before.slice(0,100));html=html.split(before).join(after)}
 return html.replaceAll("85-production","86-production");
}
