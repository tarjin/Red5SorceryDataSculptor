'use strict';
const fs=require('node:fs'),path=require('node:path');
function observe(dir,n){try{const r=require('./monitor_acceptance_v04.cjs').assess(dir,n);return {...r,originalStatus:r.status,policy:'OBSERVE-1',status:r.status==='PASS'?'COMPLETE':'ANOMALIES_RECORDED'};}catch(e){return {policy:'OBSERVE-1',status:'UNAVAILABLE_OR_PARTIAL',error:e.message,utc:new Date().toISOString()};}}
if(require.main===module){const dir=process.argv[2],r=observe(dir,Number(process.argv[3]));fs.writeFileSync(path.join(dir,'monitor_acceptance.json'),JSON.stringify(r,null,2)+'\n',{flag:'wx'});console.log('Monitoring observation: '+r.status);}
module.exports={observe};
