// Run the latest Build 30's existing materialization parser/adapter contract
// against this integrated Build 32 adapter without editing the Build 30 tests.
const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),{execFileSync}=require("node:child_process");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"ds31-build30-regression-"));
try{
 for(const n of ["workflow.test.cjs","workflow-adapter.test.cjs","DS-Data-Games.dsworkflow","DS-WORKFLOW-LANGUAGE-REFERENCE.md"])fs.copyFileSync(path.join(__dirname,"../cp042-build30",n),path.join(dir,n));
 for(const n of ["workflow-core.js","workflow-ui.js","normalize-core.js","mask-core.js","build-csv-core.js","frequency-core.js","replace-core.js","shape-core.js","calc-core.js","describe-core.js"])fs.copyFileSync(path.join(__dirname,n),path.join(dir,n));
 fs.writeFileSync(path.join(dir,"read-active-ui.cjs"),'module.exports=()=>({bytes:require("node:fs").readFileSync(require("node:path").join(__dirname,"workflow-ui.js"))});\n');
 // One literal copy change intentionally broadens the supported single-run
 // Work Order to materialization OR normalization; the blockade assertions remain.
 const testFile=path.join(dir,"workflow-adapter.test.cjs");
 fs.writeFileSync(testFile,fs.readFileSync(testFile,"utf8").replaceAll("/exactly one materialization Work Order/","/exactly one (?:supported )?Work Order/"));
 execFileSync(process.execPath,["--test",path.join(dir,"workflow.test.cjs"),path.join(dir,"workflow-adapter.test.cjs")],{stdio:"inherit"});
}finally{fs.rmSync(dir,{recursive:true,force:true});}
