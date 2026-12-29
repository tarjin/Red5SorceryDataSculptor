const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'.build84-test');
const ctx={TextEncoder,TextDecoder,console};vm.createContext(ctx);
for(let i of [5,6,7,0])vm.runInContext(fs.readFileSync(path.join(dir,'component-'+i+'.js'),'utf8'),ctx);
const core=vm.runInContext('ds30Core()',ctx);
const intent={purpose:"Example analysis\nwith a second line and analyst's note.",certifierId:'Example Analyst',projectId:'EXAMPLE'};
const id='12345678-1234-4567-89ab-0123456789ab';
const evidence={runId:id,suitcaseName:'Test Suitcase',certificateId:'20261229T160000000Z__'+id,utc:'2026-12-29T16:00:00.000Z',certificateName:'__DS__CERT__20261229T160000000Z__'+id+'.html',certificateSha256:'a'.repeat(64),buildDetails:JSON.parse(fs.readFileSync(path.join(root,'candidate/cp042-build84-workflow-governance/build-manifest.json'),'utf8')),zip:{name:'__DS__PURP__20261229T160000000Z__'+id+'.zip',size:100,sha:'b'.repeat(64)}};
const examples=path.join(root,'app/docs/examples');
let count=0;
for(const file of fs.readdirSync(examples).filter(n=>n.endsWith('.dsworkflow'))){
 const legacy=fs.readFileSync(path.join(examples,file),'utf8'),old=core.parse(legacy),draft=core.flatText(legacy,intent),m=core.parse(draft);
 assert.equal(m.jobs.length,old.jobs.length);
 assert.equal(m.certification.purpose,intent.purpose);
 assert.equal(m.runId,null);assert(!draft.includes('MASTER WORK ORDER'));
 const saved=core.flatText(draft,intent,evidence),run=core.parse(saved);
 assert.equal(run.runId,id);assert.equal(run.certification.zip.sha,'b'.repeat(64));assert.equal(run.certification.buildDetails.build,84);
 assert.deepEqual(JSON.parse(JSON.stringify(run.certification.buildDetails)),evidence.buildDetails);
 const historic=saved.replace(/    BUILD DETAILS;\n    BEGIN\n[\s\S]*?    END;\n(?=    SUPPORTING ZIP FILE)/,"    BUILD DETAILS '"+JSON.stringify(evidence.buildDetails).replaceAll("'","''")+"';\n");
 assert.deepEqual(JSON.parse(JSON.stringify(core.parse(historic).certification.buildDetails)),evidence.buildDetails);
 assert.equal(core.flatText(saved,intent),draft);
 const bad=draft.replace('DS-WORKFLOW 1.0;','DS-WORKFLOW 2.0;');assert.throws(()=>core.parse(bad),/Unsupported/);
 assert.throws(()=>core.parse(draft+'WORK ORDER \'unexpected\';'));
 count++;
}
console.log('PASS legacy, draft, execution snapshot, fresh replay, multiline purpose, ZIP reference and version rejection for '+count+' examples.');
