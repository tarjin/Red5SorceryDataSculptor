"use strict";
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{createHash,randomUUID}=require('node:crypto'),{performance}=require('node:perf_hooks'),{spawn,spawnSync}=require('node:child_process'),readline=require('node:readline');
const {plan,hash,fileHash,read,id,scheduleHash,seed,verifyPrefix,validateGate,readCheckpointPrefix}=require('./session-plan.cjs');
const config=JSON.parse(process.env.DSWEB_SESSION_CONFIG||'null');
if(!config)throw Error('Start with Start-DSWeb.ps1');
const {sourceRoot,acceptUnquantifiedMonitorOverhead}=config;
if(acceptUnquantifiedMonitorOverhead!==true)throw Error('Explicit monitor protocol acceptance required');
let phase='Qualification';
const expectedLogical=4,expectedWriters=4;
if(process.platform!=='win32'||os.cpus().length!==4||!os.cpus()[0].model.includes('N100'))throw Error('N100 Windows Session 4 only');
const monitored=true,timeout=120000;let positions=plan(phase),plannedTrials=positions.length;
const packageHash=fileHash(path.join(__dirname,'SHA256SUMS.txt'));
const manifestBytes=fs.readFileSync(path.join(__dirname,'fixtures.json'));
if(hash(manifestBytes)!=='57bd50e139faf51e9c5c62e8410a00787d5cfca70d32a49958ac81c324cd35cf')throw Error('Manifest fingerprint mismatch');
const cases=JSON.parse(manifestBytes);
let dataset,selected,fixtureName,expectedRows,fixture,position;
function select(i){position=positions[i-1];dataset='DS-'+position.fixtureId;selected=cases[dataset];fixtureName=selected.fixture;expectedRows=selected.rows;fixture=path.resolve(sourceRoot,fixtureName);}
const root='C:\\DSBenchmark\\DataSculptor\\Experiment4\\DSWebE1Session4V05';
const stamp=()=>new Date().toISOString().replace(/[^0-9TZ]/g,'')+'-'+randomUUID().slice(0,8);
let period=path.join(root,'QUAL_E1_S04_'+stamp()),sessionId=path.basename(period),statePath=path.join(period,'session.json'),lock=path.join(period,'RUNNING.lock');
const qualificationPeriod=period,profile=path.join(period,'EdgeProfile');
let approval=null;
let suitcase,secret,dbName,locked=false,sessionCreated=false,globalLocked=false;
const globalLock=path.join(root,'ACTIVE_SESSION.lock');
const marker='DSWEB_SESSION_ID.txt';
let activeTrial,evidence,stage;
let completed=[];
let checkpointDir=path.join(period,'Checkpoints');
function immutable(f,data){fs.writeFileSync(f,JSON.stringify(data,null,2)+'\n',{flag:'wx'});}
function sessionRecord(){return {sessionId,phase,experiment:'E1',session:4,machine:'Intel N100',hostname:os.hostname(),sourceRoot:path.resolve(sourceRoot),scheduleHash,packageHash,seed,positions,suitcase,profile,qualificationPeriod,secret,dbName,monitorDecision:"OBSERVE-1; paired overhead unquantified; explicit launch acceptance",createdUtc:new Date().toISOString()};}
function assertReceipt(run,final,folder){return assertArchiveReceipt(run+(final?'.final.zip':'.zip'),folder);}
function assertArchiveReceipt(archive,folder){const list=fs.readdirSync(folder).filter(n=>n.endsWith('.backup.json')).map(n=>read(path.join(folder,n))).filter(r=>r.source.toLowerCase()===archive.toLowerCase());if(list.length!==1)throw Error('Missing/ambiguous backup receipt: '+archive);const r=list[0],sha=fileHash(archive),campaign=path.basename(folder).startsWith('FORMAL_')?'Formal':'Qualification',remote='Red5Sorcery Research Laboratory/Data Sculptor/Experiment 4/DS Web E1/'+campaign+'/Intel N100/Session '+(['1','2','3','4'].find(n=>path.basename(folder).includes('_S0'+n+'_'))||'INVALID')+'/'+path.basename(archive);if(r.status!=='REMOTE_VERIFIED'||r.lastRemoteExitCode!==0||r.sha256!==sha||r.remoteSha256!==sha||r.bytes!==fs.statSync(archive).size||r.remotePath!==remote)throw Error('Backup receipt or archive mismatch');return sha;}
function readCheckpoints(folder,expected,session){return readCheckpointPrefix({folder,expected,session,packageHash,safeDir,assertReceipt});}
const url='https://red5sorcerydatasculptor.com/app/',candidateBlob='23fbf700931dda7d02bc83dbf07ad4947127a63c',candidateCommit='542154fc367830ce293876cd7f4b1edd6596ca94';
const helper=path.join(__dirname,'Verify-DSWeb.ps1'),monitorScript=path.join(__dirname,'DS28_MonitorBridge_v04.ps1');
let context,page,monitor,baselineMonitor,playwrightVersion;
const put=(name,v)=>fs.writeFileSync(path.join(evidence,name),typeof v==='string'?v:JSON.stringify(v,null,2));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ps(file,args=[]){const p=spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',file,...args],{stdio:'inherit',windowsHide:true});if(p.error||p.status!==0)throw Error('PowerShell helper failed: '+(p.error||p.status));}
function gitBlob(b){return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');}
function safeDir(p){const s=fs.lstatSync(p);if(!s.isDirectory()||s.isSymbolicLink()||fs.realpathSync(p).toLowerCase()!==path.resolve(p).toLowerCase())throw Error('Unsafe directory: '+p);}
function findPlaywright(){const dirs=[process.env.LABS_PLAYWRIGHT_ROOT,__dirname,'C:\\DSBenchmark\\DataSculptor\\Experiment4\\Automation','C:\\DSBenchmark\\DataSculptor\\Experiment4','C:\\DSBenchmark',process.cwd()].filter(Boolean);const npm=spawnSync('cmd.exe',['/d','/c','npm root -g'],{encoding:'utf8',windowsHide:true,timeout:15000});if(npm.status===0)dirs.push(path.dirname(npm.stdout.trim()));for(const d of dirs){try{const f=require.resolve('playwright',{paths:[d]});playwrightVersion=require(require.resolve('playwright/package.json',{paths:[d]})).version;return require(f);}catch{}}throw Error('Existing Playwright not located. Set LABS_PLAYWRIGHT_ROOT; no installation attempted.');}
function focus(){const p=spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',path.join(__dirname,'Get-Foreground_v01.ps1')],{encoding:'utf8',windowsHide:true});if(p.error||p.status!==0)throw Error('Foreground check failed: '+(p.stderr||p.error||p.status));return JSON.parse(p.stdout.trim());}
function validateFocus(f){if(f.Process.toLowerCase()!=='msedge')throw Error('Edge must be foreground. Observed '+f.Process);}
async function checkForeground(){const f=focus();validateFocus(f);const state=await page.evaluate(()=>({visible:document.visibilityState,focused:document.hasFocus()}));if(state.visible!=='visible'||!state.focused)throw Error('Benchmark page not visible and focused: '+JSON.stringify(state));return {...f,...state};}
class MonitorBridge {
 constructor(dir){this.pending=null;this.queue=[];this.child=spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',monitorScript,'-Evidence',dir,'-ExpectedLogical',String(expectedLogical)],{stdio:['pipe','pipe','inherit'],windowsHide:true});this.closed=false;this.failure=null;readline.createInterface({input:this.child.stdout}).on('line',line=>{if(!line.startsWith('DSMON:')){console.log(line);return;}const msg=JSON.parse(line.slice(6));if(this.pending){const p=this.pending;this.pending=null;clearTimeout(p.timer);p.resolve(msg);}else this.queue.push(msg);});this.child.on('error',e=>this.fail(e));this.child.on('exit',(c)=>{this.closed=true;if(this.pending)this.fail(Error('Monitor exited: '+c));});}
 fail(e){this.failure=e;if(this.pending){const p=this.pending;this.pending=null;clearTimeout(p.timer);p.reject(e);}}
 next(expected){if(this.failure)return Promise.reject(this.failure);if(this.closed&&!this.queue.length)return Promise.reject(Error('Monitor closed'));const wait=this.queue.length?Promise.resolve(this.queue.shift()):new Promise((resolve,reject)=>{const timer=setTimeout(()=>{this.pending=null;reject(Error('Monitor acknowledgement timeout: '+expected));},90000);this.pending={resolve,reject,timer};});return wait.then(m=>{if(m.state!==expected)throw Error('Unexpected monitor state: '+JSON.stringify(m));return m;});}
 async start(){const p=this.next('STARTED');this.child.stdin.write('START\n');return p;}
 async stop(){const p=this.next('STOPPED');this.child.stdin.write('STOP\n');const m=await p;this.child.stdin.end();return m;}
 close(){if(!this.closed){this.child.stdin.end();this.child.kill();}}
}

async function operatorPause(message){
 console.log('[PAUSED] '+message+' Press Enter to recheck; Ctrl+C to stop and preserve evidence.');
 const rl=readline.createInterface({input:process.stdin,output:process.stdout});
 try{await new Promise((resolve,reject)=>{rl.once('close',()=>reject(Error('Operator input closed')));rl.question('',()=>resolve());});}finally{rl.close();}
}
function recoveryEvent(kind,details){immutable(path.join(period,'pause_after_'+stamp()+'.json'),{kind,trial:position,utc:new Date().toISOString(),...details});}
function pdhTransient(e){return /PDH preflight reported invalid instances/i.test(String(e))&&/0xC0000BBA/i.test(String(e));}
async function disposeBridge(b){if(!b)return;b.close();for(let i=0;i<100&&!b.closed;i++)await sleep(100);if(!b.closed)throw Error('Monitor process did not exit; cannot safely recover');}
async function monitorWindow(dir,ms){fs.mkdirSync(dir);let b=new MonitorBridge(dir);try{await b.next('READY');await b.start();await sleep(ms);const m=await b.stop();return m;}finally{await disposeBridge(b);}}
async function recoverPreflight(){
 const delays=[5000,10000,15000,30000,60000];let n=0;
 for(;;){if(n<delays.length)await sleep(delays[n++]);else await operatorPause('PDH still invalid. Restore monitoring before continuing.');
 const dir=path.join(evidence,'PDH_probe_'+stamp());
 try{const m=await monitorWindow(dir,11000);if(m.Issues===0&&m.SkippedTicks===0&&m.Samples>=12){recoveryEvent('PDH_RECOVERED',{probe:dir,metadata:m});return;}recoveryEvent('PDH_PROBE_INVALID',{probe:dir,metadata:m});}
 catch(e){if(!pdhTransient(e))throw e;recoveryEvent('PDH_PREFLIGHT_RECHECK_FAILED',{error:String(e),probe:dir});}
 }
}
async function readyMonitoring(beforeStart){
 for(;;){await page.bringToFront();put('foreground_before_baseline.json',await checkForeground());
 const dir=path.join(evidence,'Baseline');
 try{await monitorWindow(dir,30000);await beforeStart();monitor=new MonitorBridge(evidence);await monitor.next('READY');await monitor.start();return;}
 catch(e){if(monitor){await disposeBridge(monitor);monitor=null;}if(!pdhTransient(e))throw e;
 if(fs.existsSync(dir))fs.renameSync(dir,path.join(evidence,'Baseline_interrupted_'+stamp()));
 recoveryEvent('PDH_PREFLIGHT_FAILURE',{error:String(e)});await recoverPreflight();}
 }
}
async function materialize(trial){
  console.log('Isolated Suitcase identified. Certifying...');
  await page.locator('#cp040Purpose').fill('CP042 Build 28 DS Web E1 '+phase+' Session 4.');
  await page.locator('#cp040Certify').click({timeout});
  await page.waitForFunction(name=>document.getElementById('suitcaseBadge')?.textContent?.includes('Suitcase certified · '+name),path.basename(suitcase),{timeout});
  console.log('Suitcase certified. Preparing Work Order and columns...');
  await page.locator('#newOrder').click({timeout});
  await page.locator('#draftName').fill('Build 28 '+dataset+' '+expectedRows+'-row trial '+trial);
  await page.locator('#nameForm button[type=submit]').click({timeout});
  await page.locator('#addChild').click({timeout});
  await page.locator('[data-fx="select"]').click({timeout});
  const source = page.locator('label.checkrow').filter({has:page.getByText(fixtureName,{exact:true})}).locator('[data-cp042-file]');
  await source.check({timeout});
  await page.locator('#cp019-inspect').click({timeout});
  const firstColumn = page.locator('[data-cp042-col]').first();
  await firstColumn.waitFor({state:'attached',timeout});
  if (!(await firstColumn.isVisible())) {
   const collapsedPanel = page.getByText(/0 selected\s*\/\s*16 available/);
   await collapsedPanel.click({timeout});
  }
  await firstColumn.waitFor({state:'visible',timeout});
  const columns = await page.locator('[data-cp042-col]').count();
  if (columns !== 16) throw Error('Expected 16 source columns; got '+columns);
  await page.locator('[data-cp042-all="0"]').click({timeout});
  if (await page.locator('[data-cp042-col]:checked').count() !== 16) throw Error('Select all did not select all 16 columns');
  if (!await page.locator('#cp042-materialize').isEnabled()) throw Error('Materialize is not enabled');

  console.log('Ready. Keep Edge foreground; 30-second baseline, then automatic materialization.');
  await page.bringToFront();
  // A native folder selection should leave Edge foreground. Do not force other windows closed.
  put('foreground_before_baseline.json',await checkForeground());
  
  const beforeStart=async()=>{
  // Observe only the completion log DOM. No periodic page polling during materialization.
  await page.evaluate(()=>{
    const log=document.getElementById('log');if(!log||log.textContent.includes('[CP042 MATERIALIZE SUMMARY]'))throw Error('Stale/missing log');
    window.__dsWebTiming?.controller?.abort();window.__dsWebTiming?.observer?.disconnect();const state={visibility:[],focus:[],controller:new AbortController()};window.__dsWebTiming=state;
    document.addEventListener('visibilitychange',()=>state.visibility.push({utc:new Date().toISOString(),state:document.visibilityState}),{signal:state.controller.signal});
    window.addEventListener('blur',()=>state.focus.push({utc:new Date().toISOString(),state:'blur'}),{signal:state.controller.signal});
    window.addEventListener('focus',()=>state.focus.push({utc:new Date().toISOString(),state:'focus'}),{signal:state.controller.signal});
    state.done=new Promise(resolve=>{const observer=new MutationObserver(()=>{if(log.textContent.includes('[CP042 MATERIALIZE SUMMARY]')){observer.disconnect();state.completedUtc=new Date().toISOString();resolve(state.completedUtc);}});state.observer=observer;observer.observe(log,{subtree:true,childList:true,characterData:true});});
  });
  put('foreground_before.json',await checkForeground());
  };
  if(monitored)await readyMonitoring(beforeStart);else{await sleep(30000);await beforeStart();}
  const startUtc=new Date().toISOString(),start=performance.now();let wallSeconds,endUtc,pageCompleteUtc;
  try{
    await page.locator('#cp042-materialize').click({timeout});
    // A single outstanding promise; no repeated requests to the browser.
    let timer;try{pageCompleteUtc=await Promise.race([page.evaluate(()=>window.__dsWebTiming.done),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Completion not observed within 30 minutes')),1800000);})]);}finally{clearTimeout(timer);}
    wallSeconds=(performance.now()-start)/1000;endUtc=new Date().toISOString();
  } finally {if(monitor){try{await monitor.stop();}catch(e){put('monitor_stop_error.txt',String(e));monitor.close();}monitor=null;}}
  const after=focus();put('foreground_after.json',after);
  const state=await page.evaluate(()=>({visibility:window.__dsWebTiming.visibility,focus:window.__dsWebTiming.focus,visible:document.visibilityState,focused:document.hasFocus()}));put('browser_visibility.json',state);
  const log=await page.locator('#log').textContent();put('execution_console.txt',log);
  const summary=log.split('\n').find(l=>l.includes('[CP042 MATERIALIZE SUMMARY]'))||'';
  if(!/1 Store committed · 1 Receipt retained · [\d.]+ s/.test(summary))throw Error('Commit not confirmed: '+summary);
  await page.waitForFunction(()=>{const t=document.getElementById('perfLog')?.textContent||'';return /Operation wall time:/.test(t)&&/Stores? committed:\s*1\b/.test(t)&&/Receipts? retained:\s*1\b/.test(t);},null,{timeout}); // after timed workload only
  const perf=await page.locator('#perfLog').textContent();put('performance_console.txt',perf);
  const workers={};for(const [key,label,expected] of [['reported','Reported logical processors',4],['planned','Planned writing workers',4],['observed','Observed writing workers',4],['readerParser','Observed reader/parser workers',1]]){const line=perf.split(/\r?\n/).find(l=>l.startsWith(label+':'));const n=line?Number(line.slice(label.length+1).trim()):NaN;if(n!==expected)throw Error('Worker geometry mismatch: '+label+' '+n);workers[key]=n;}
  put('worker_geometry.json',{status:'PASS',...workers});
  const mat=log.split('\n').find(l=>l.includes('[CP042 MATERIALIZE]')&&l.includes('Store committed'))||'';const rows=mat.match(/([\d,]+) rows/);if(!rows||Number(rows[1].replaceAll(',',''))!==expectedRows)throw Error('Row count mismatch');
  const receipt=log.split('\n').find(l=>l.includes('[CP042 RCPT]')&&l.includes('SUCCESS'))||'';const name=receipt.match(/(__DS__RCPT__[^\s]+\.txt)/);if(!name||!fs.existsSync(path.join(suitcase,name[1])))throw Error('Physical receipt not found');
  put('output_inventory.json',fs.readdirSync(suitcase,{withFileTypes:true}).map(e=>({name:e.name,bytes:e.isFile()?fs.statSync(path.join(suitcase,e.name)).size:null,type:e.isFile()?'file':'other'})));
  const dsSeconds=Number(summary.match(/retained · ([\d.]+) s/)[1]),operationSeconds=Number(perf.match(/Operation wall time:\s*([\d.]+) s/)[1]);
  put('timing.json',{status:'PASS_AUTOMATION_SMOKE_TEST',startUtc,endUtc,pageCompleteUtc,wallSeconds,dsSeconds,operationSeconds,rows:expectedRows,columns,summary,receipt,externalTiming:'Node monotonic click initiation to single DOM mutation notification; no polling during workload',foregroundValid:after.Process.toLowerCase()==='msedge'&&state.visible==='visible'&&state.focused&&!state.visibility.some(x=>x.state!=='visible')&&!state.focus.some(x=>x.state==='blur')});
  console.log('Operation '+operationSeconds+' s; external '+wallSeconds.toFixed(3)+' s');
  if(after.Process.toLowerCase()!=='msedge'||state.visible!=='visible'||!state.focused||state.visibility.some(x=>x.state!=='visible')||state.focus.some(x=>x.state==='blur'))console.warn('Foreground deviation recorded; do not use as qualified performance evidence.');
}

async function loadProduction(reload){
 const response=reload?await page.reload({waitUntil:'domcontentloaded',timeout}):await page.goto(url,{waitUntil:'domcontentloaded',timeout});
 if(!response||!response.ok()||gitBlob(await response.body())!==candidateBlob||page.url()!==url)throw Error('Loaded production launcher fingerprint mismatch');
 await page.locator('#chooseSuitcase').waitFor({state:'attached',timeout});
 if(!/CP042 Build 28\b/.test(await page.title()))throw Error('Unexpected production title');
 put('browser_identity.json',{title:await page.title(),url:page.url(),userAgent:await page.evaluate(()=>navigator.userAgent),version:context.browser()?.version()??null});
}
function prepareTrial(i){
 activeTrial=path.join(period,dataset+'_'+stamp());evidence=path.join(activeTrial,'Evidence');stage=path.join(activeTrial,'Suitcase_'+path.basename(activeTrial));
 immutable(path.join(checkpointDir,id(i)+'.started.json'),{sessionId,position,attempt:1,runDir:activeTrial,utc:new Date().toISOString()});
 fs.mkdirSync(activeTrial);fs.mkdirSync(evidence);fs.mkdirSync(stage);
 const f=fs.lstatSync(fixture);if(!f.isFile()||f.isSymbolicLink()||f.size!==selected.bytes)throw Error('Fixture missing or wrong size: '+fixture);
 ps(helper,['-Dataset','DS-Q6','-ExpectedLogical','4','-PreflightOnly']);
 safeDir(suitcase);
 if(fs.readdirSync(suitcase).length!==1||fs.readFileSync(path.join(suitcase,marker),'utf8')!==secret)throw Error('Shared Suitcase not at clean baseline');
 console.log('[TRIAL '+i+'/'+plannedTrials+'] Staging '+fixtureName+' into the authorized session Suitcase...');
 fs.copyFileSync(fixture,path.join(suitcase,fixtureName),fs.constants.COPYFILE_EXCL);
 for(const name of [selected.reference,'fixtures.json','run.cjs','Verify-DSWeb.ps1','DS28_MonitorBridge_v04.ps1','Get-Foreground_v01.ps1','monitor_acceptance_v04.cjs','observe-monitor.cjs','Cleanup-DSWeb.ps1','DS-ResearchEvidenceBackup-v02-pilot.ps1','Start-DSWeb.ps1','Get-EdgeProfileProcesses.ps1','session-plan.cjs','E1_schedule.json','SHA256SUMS.txt','v08_freeze_record.txt','Archive-Session.ps1'])fs.copyFileSync(path.join(__dirname,name),path.join(evidence,name));
 if(phase==='Formal')put('formal_approval.json',approval);
 put('scheduled_position.json',{phase,sessionId,position,attempt:1,scheduleHash,seed});
 put('protocol.json',{build:28,candidateCommit,candidateBlob,productionUrl:url,qualificationOnly:phase==='Qualification',formalCollectionAllowed:phase==='Formal',phase,sessionId,experiment:'E1',session:4,scheduleHash,packageHash,seed,position,attempt:1,monitored,expectedLogical,expectedWriters,fixture,fixtureBytes:selected.bytes,rows:expectedRows,sourceSHA256:selected.sourceSHA256,referenceSHA256:selected.referenceSHA256,hostname:os.hostname(),osRelease:os.release(),nodeVersion:process.version,playwrightVersion,bootEstimateUtc:new Date(Date.now()-os.uptime()*1000).toISOString(),trial:i,plannedTrials,chromiumSandboxRequested:true,browser:'one dedicated Edge profile; one initial native folder grant; full browser process shutdown and same-profile relaunch before every subsequent trial; native read/write permission renewal if prompted; explicit human decision; foreground; event-driven completion',baselineSeconds:30,recoverySeconds:0,outputRetention:'move generated files to unique trial stage; verified remote archive before scoped cleanup'});
}
async function authorizeOnce(){
 const clip=spawnSync('powershell.exe',['-NoProfile','-Command',"Set-Clipboard -Value '"+suitcase.replaceAll("'","''")+"'"],{windowsHide:true});if(clip.status!==0)throw Error('Clipboard preparation failed');
 console.log('Choose this session Suitcase ONCE (path on clipboard): '+suitcase);console.log('Paste path, select folder and allow access. Keep Edge foreground.');
 await page.bringToFront();await page.locator('#chooseSuitcase').click({timeout:60000});
 await page.waitForFunction(()=>!!window.__dsWebPicker,null,{timeout:300000});
 const picker=await page.evaluate(async ({name,marker,secret,dbName})=>{
  const c=window.__dsWebPicker;if(c.error)throw Error(c.error);const h=c.handle;
  if(!h||h.kind!=='directory'||h.name!==name)throw Error('Wrong Suitcase');
  const read=await h.queryPermission({mode:'read'}),readwrite=await h.queryPermission({mode:'readwrite'});
  if(read!=='granted'||readwrite!=='granted')throw Error('Permission not granted');
  if((await (await (await h.getFileHandle(marker)).getFile()).text())!==secret)throw Error('Wrong physical Suitcase');
  const db=await new Promise((res,rej)=>{const r=indexedDB.open(dbName,1);r.onupgradeneeded=()=>r.result.createObjectStore('handles');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
  try{await new Promise((res,rej)=>{const t=db.transaction('handles','readwrite');t.objectStore('handles').put(h,'suitcase');t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});}finally{db.close();}
  return {name:h.name,read,readwrite,markerVerified:true,method:'native user folder grant; saved by qualification adapter'};
 },{name:path.basename(suitcase),marker,secret,dbName});
 put('permission.json',picker);
 fs.writeFileSync(path.join(period,'initial_permission.json'),JSON.stringify(picker,null,2),{flag:'wx'});
}
// Request only the original handle's native browser permission; never grant it by automation.
async function renewPermission(args){
 console.log('[ACTION] Edge will request renewed access to the SAME session Suitcase. Choose Allow if the folder and origin are correct.');
 await page.bringToFront();
 await checkForeground();
 await page.evaluate(({name})=>{
  const h=window.__dsWebSavedHandle;
  if(location.origin!=='https://red5sorcerydatasculptor.com'||!h||h.kind!=='directory'||h.name!==name||typeof h.requestPermission!=='function')throw Error('Saved directory handle not eligible for renewal');
  if(document.getElementById('dsweb-renew-permission'))throw Error('Unexpected existing renewal control');
  const button=document.createElement('button');button.id='dsweb-renew-permission';button.type='button';button.textContent='Request access to '+name;
  button.style.cssText='position:fixed;top:12px;left:12px;right:12px;z-index:2147483647;padding:12px;background:#34204a;color:white;border:2px solid white;font:16px Segoe UI,sans-serif;cursor:pointer';
  window.__dsWebRenewal={status:'ready'};
  button.addEventListener('click',async event=>{
   if(window.__dsWebRenewal.status==='pending'||window.__dsWebRenewal.status==='resolved'||window.__dsWebRenewal.status==='error')return;
   if(!event.isTrusted||!navigator.userActivation.isActive){window.__dsWebRenewal={status:'needsGesture'};return;}
   window.__dsWebRenewal={status:'pending',requestedUtc:new Date().toISOString()};button.disabled=true;
   try{const decision=await h.requestPermission({mode:'readwrite'});window.__dsWebRenewal={...window.__dsWebRenewal,status:'resolved',decision,resolvedUtc:new Date().toISOString()};}
   catch(e){window.__dsWebRenewal={...window.__dsWebRenewal,status:'error',error:String(e)};}
  });
  document.body.appendChild(button);
 },args);
 try{
  await page.locator('#dsweb-renew-permission').click({timeout:15000,noWaitAfter:true});
  const initial=await page.evaluate(()=>window.__dsWebRenewal);
  if(initial.status==='needsGesture'||initial.status==='ready')console.log('[ACTION] Edge requires a physical gesture. Click the temporary Request access button, then respond to the native prompt.');
  await page.waitForFunction(()=>['resolved','error'].includes(window.__dsWebRenewal?.status),null,{timeout:300000,polling:250});
  const decision=await page.evaluate(()=>window.__dsWebRenewal);put('permission_renewal.json',decision);
  if(decision.status!=='resolved'||decision.decision!=='granted')throw Error('Native permission renewal not granted: '+JSON.stringify(decision));
  const post=await page.evaluate(async ({name,marker,secret})=>{
   const h=window.__dsWebSavedHandle;
   if(!h||h.kind!=='directory'||h.name!==name)throw Error('Restored handle changed');
   const read=await h.queryPermission({mode:'read'}),readwrite=await h.queryPermission({mode:'readwrite'});
   const markerVerified=read==='granted'&&readwrite==='granted'&&(await (await (await h.getFileHandle(marker)).getFile()).text())===secret;
   return {read,readwrite,markerVerified};
  },args);
  put('permission_after_renewal.json',post);
  if(post.read!=='granted'||post.readwrite!=='granted'||!post.markerVerified)throw Error('Renewed permission or physical marker verification failed');
  console.log('[PASS] Native permission renewed; exact physical Suitcase verified.');return post;
 }finally{
  await page.evaluate(()=>{document.getElementById('dsweb-renew-permission')?.remove();}).catch(()=>{});
 }
}
async function reconnect(trial){
 const args={name:path.basename(suitcase),marker,secret,dbName};
 const result=await page.evaluate(async ({name,marker,secret,dbName})=>{
  const db=await new Promise((res,rej)=>{const r=indexedDB.open(dbName,1);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});let h;
  try{h=await new Promise((res,rej)=>{const r=db.transaction('handles').objectStore('handles').get('suitcase');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}finally{db.close();}
  if(!h)return {handleRestored:false};
  const read=await h.queryPermission({mode:'read'}),readwrite=await h.queryPermission({mode:'readwrite'});
  const markerVerified=h.kind==='directory'&&h.name===name&&read==='granted'&&(await (await (await h.getFileHandle(marker)).getFile()).text())===secret;
  window.__dsWebSavedHandle=h;
  return {handleRestored:true,name:h.name,read,readwrite,markerVerified};
 },args);
 // Observe native reconnection first; the observation interval is outside measurement.
 await sleep(3000);result.nativeBadge=(await page.locator('#suitcaseBadge').textContent()).trim();
 result.nativeReconnect=result.nativeBadge==='Awaiting certification · '+args.name||result.nativeBadge==='Suitcase certified · '+args.name;
 put('reconnect.json',result);
 console.log('Restart permission: '+JSON.stringify(result));
 if(!result.handleRestored||result.name!==args.name)throw Error('Original directory handle not restored; refusing new folder selection');
 result.permissionBeforeRenewal={read:result.read,readwrite:result.readwrite,markerVerified:result.markerVerified};
 result.trial=trial;
 result.grantSurvivedRestart=result.read==='granted'&&result.readwrite==='granted'&&result.markerVerified;
 put('reconnect.json',result);
 console.log(result.grantSurvivedRestart?'[PASS] Original grant survived full browser restart; no renewal needed.':'[OBSERVATION] Original grant did not survive restart; native permission renewal required if prompt.');
 if(result.read==='denied'||result.readwrite==='denied')throw Error('Original permission denied; stopping without retry');
 if(result.read==='prompt'||result.readwrite==='prompt'){
  if(phase==='Formal')throw Error('Persistent permission lost during formal phase; stop without requesting renewal or retry');
  Object.assign(result,await renewPermission(args));result.renewed=true;put('reconnect.json',result);
 }
 if(result.read!=='granted'||result.readwrite!=='granted'||!result.markerVerified)throw Error('Original grant or marker not verified');
 if(!result.nativeReconnect){
  console.log('Browser retained permission; testing assisted reconnection using ONLY the original authorized handle.');
  await page.evaluate(async ({name,marker,secret})=>{
   const h=window.__dsWebSavedHandle, original=window.showDirectoryPicker;
   if(!h||h.name!==name||await h.queryPermission({mode:'readwrite'})!=='granted'||(await (await (await h.getFileHandle(marker)).getFile()).text())!==secret)throw Error('Original grant not usable');
   window.__dsWebReconnectCalls=0;window.showDirectoryPicker=async function(){
    window.__dsWebReconnectCalls++;if(window.__dsWebReconnectCalls!==1||await h.queryPermission({mode:'readwrite'})!=='granted'||(await (await (await h.getFileHandle(marker)).getFile()).text())!==secret)throw Error('Original grant no longer usable');return h;
   };window.__dsWebRestorePicker=()=>{window.showDirectoryPicker=original;};
  },args);
  try{await page.locator('#chooseSuitcase').click({timeout:15000});await page.waitForFunction(name=>window.__dsWebReconnectCalls===1&&(document.getElementById('suitcaseBadge')?.textContent?.trim()==='Awaiting certification · '+name||document.getElementById('suitcaseBadge')?.textContent?.trim()==='Suitcase certified · '+name),args.name,{timeout:15000});result.assistedReconnect=true;}
  finally{await page.evaluate(()=>window.__dsWebRestorePicker?.());put('reconnect.json',result);}
 }
 result.status=result.nativeReconnect?'PASS_NATIVE_RECONNECT':'PASS_ASSISTED_RECONNECT';put('reconnect.json',result);put('permission.json',{name:result.name,read:result.read,readwrite:result.readwrite,markerVerified:true,method:result.status});
 console.log('[PASS] '+result.status+(result.renewed?'; native permission renewed; no additional folder picker.':'; no additional folder picker or permission request.'));
}
function moveTrialToStage(){
 safeDir(suitcase);safeDir(stage);if(fs.readdirSync(stage).length!==0)throw Error('Trial stage not empty');
 if(fs.readFileSync(path.join(suitcase,marker),'utf8')!==secret)throw Error('Session marker changed');
 const all=fs.readdirSync(suitcase).filter(n=>n!==marker);
 const isCol=n=>/^__DS__COLM?__[A-Za-z0-9_-]+\.csv$/.test(n),isRid=n=>/^__DS__SRID__[A-Za-z0-9_-]+\.csv$/.test(n),isGov=n=>/^__DS__(CERT|RCPT|SMAP|WORK)__[A-Za-z0-9_-]+\.(html|txt|csv)$/.test(n);
 if(all.filter(isCol).length!==16||all.filter(isRid).length!==1||!all.includes(fixtureName))throw Error('Unexpected generated output inventory');
 const inventory=all.map(n=>{const f=path.join(suitcase,n),st=fs.lstatSync(f);if(!st.isFile()||st.isSymbolicLink()||fs.realpathSync(f).toLowerCase()!==f.toLowerCase()||!(n===fixtureName||isCol(n)||isRid(n)||isGov(n))||(isGov(n)&&st.size>4*1024*1024))throw Error('Unexpected output: '+n);return {name:n,bytes:st.size};});
 put('move_plan.json',inventory);console.log('Moving this trial’s outputs to its isolated evidence stage (no deletion)...');
 for(const n of all)fs.renameSync(path.join(suitcase,n),path.join(stage,n));
 if(fs.readdirSync(suitcase).length!==1||fs.readFileSync(path.join(suitcase,marker),'utf8')!==secret)throw Error('Session Suitcase did not reset to baseline');
 put('move_result.json',{status:'PASS',moved:inventory,sessionMarkerRetained:true});
}
function verifyBackupCleanup(){
 ps(helper,['-Dataset',dataset,'-ExpectedLogical','4','-RunDir',activeTrial]);
 console.log('[PASS] Independent verification complete. All staged files retained.');
 const backup=archive=>ps(path.join(__dirname,'DS-ResearchEvidenceBackup-v02-pilot.ps1'),['-DriveRoot','G:\\My Drive','-ArchivePath',archive,'-RcloneRemote','DSResearchRO:','-TimeoutSeconds','180','-LocalRoot',period]);
 backup(activeTrial+'.zip');console.log('[PASS] Trial evidence backed up: '+activeTrial+'.zip');
 const timing=read(path.join(evidence,'timing.json')),accept=read(path.join(evidence,'monitor_acceptance.json'));
 if(timing.foregroundValid!==true||accept.criticalMeasurementsComplete!==true||accept.aggregateSummaryEligible!==true)throw Error('Foreground or monitor acceptance failed; preserve outputs, no cleanup or continuation');
 ps(path.join(__dirname,'Cleanup-DSWeb.ps1'),['-Dataset',dataset,'-RunDir',activeTrial]);
 backup(activeTrial+'.final.zip');console.log('[PASS] Final cleanup evidence backed up and verified.');
 return {preSHA256:assertReceipt(activeTrial,false,period),finalSHA256:assertReceipt(activeTrial,true,period),timing,monitor:accept.status,monitorAcceptance:accept};
}

function edgeProcesses(){
 const p=spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',path.join(__dirname,'Get-EdgeProfileProcesses.ps1'),'-Profile',profile],{encoding:'utf8',windowsHide:true,timeout:30000});
 if(p.error||p.status!==0)throw Error('Edge process inventory failed: '+(p.stderr||p.error||p.status));
 const records=JSON.parse(p.stdout.trim());if(!Array.isArray(records))throw Error('Unexpected Edge process inventory');return records;
}
function profileTree(all){
 const ids=new Set(all.filter(p=>p.profileMatch).map(p=>p.pid));
 let changed;do{changed=false;for(const p of all)if(ids.has(p.parentPid)&&!ids.has(p.pid)){ids.add(p.pid);changed=true;}}while(changed);
 return all.filter(p=>ids.has(p.pid));
}
function processIdentity(p){return p.pid+'@'+p.createdUtc;}
function singleRoot(tree){const roots=tree.filter(p=>p.profileMatch&&p.isRoot);if(roots.length!==1)throw Error('Expected exactly one dedicated Edge browser root; got '+roots.length);return roots[0];}
async function launchBrowser(chromium){
 if(profileTree(edgeProcesses()).length)throw Error('Dedicated profile already has live Edge processes; refusing launch');
 context=await chromium.launchPersistentContext(profile,{channel:'msedge',headless:false,viewport:null,chromiumSandbox:true});
 await context.addInitScript(()=>{if(location.origin!=='https://red5sorcerydatasculptor.com')return;const original=window.showDirectoryPicker;if(typeof original!=='function')return;window.showDirectoryPicker=async function(...args){try{const h=await Reflect.apply(original,this,args);window.__dsWebPicker={handle:h};return h;}catch(e){window.__dsWebPicker={error:String(e)};throw e;}};});
 page=context.pages()[0]||await context.newPage();await loadProduction(false);
 const tree=profileTree(edgeProcesses()),rootProcess=singleRoot(tree);put('browser_process_start.json',{root:rootProcess,tree,observedUtc:new Date().toISOString()});
 return rootProcess;
}
async function shutdownBrowser(nextTrial){
 const oldTree=profileTree(edgeProcesses()),oldRoot=singleRoot(oldTree),oldIds=new Set(oldTree.map(processIdentity));
 console.log('Closing only the dedicated Edge session; verifying process exit...');
 await context.close();context=null;page=null;
 let deadline=Date.now()+120000;let remaining;
 for(;;){const all=edgeProcesses();remaining=all.filter(p=>p.profileMatch||oldIds.has(processIdentity(p)));if(!remaining.length){console.log('[PASS] Dedicated Edge process tree exited.');return {status:'PASS',oldRoot,oldTree,remaining,observedUtc:new Date().toISOString()};}
 if(Date.now()>=deadline){recoveryEvent('EDGE_SHUTDOWN_PAUSED',{nextTrial,oldRoot,remaining});await operatorPause('Dedicated Edge processes remain. Close only the benchmark browser if necessary.');deadline=Date.now()+120000;}await sleep(1000);}

}

(async()=>{
 fs.mkdirSync(root,{recursive:true});safeDir(root);fs.mkdirSync(globalLock);globalLocked=true;
 if(fs.readdirSync(root).some(n=>/^(QUAL|FORMAL)_E1_S04_/.test(n)))throw Error('Existing Session 4 campaign; preserve it and review checkpoints. No automatic restart.');
 const priorSessions=[];
 for(const prior of [
  {number:1,rootName:'DSWebE1Session1V02',packageHash:'5261f0cf5736b9a3359a0d2dd34bae366c403c5fb9519cdc3cce7b7f8a27abc0'},
  {number:2,rootName:'DSWebE1Session2V02',packageHash:'13d133f559a9d3a8cd9710dec7e4708a5def73c9ba4ce4f3f5c48ee011dcde85'},
  {number:3,rootName:'DSWebE1Session3V03',packageHash:'f1bc3e6326ed1c19534c15b43803d3b3151ec7fe458c148aaac599438d05f657'}
 ]){
  const priorRoot=path.join(path.dirname(root),prior.rootName);safeDir(priorRoot);
  for(const r of new Set([priorRoot,priorRoot.replace(/V02$/,'V01')]))if(fs.existsSync(path.join(r,'ACTIVE_SESSION.lock')))throw Error('Previous Session '+prior.number+' has an active lock; review required');
  const prefix='FORMAL_E1_S0'+prior.number+'_';
  const priorNames=fs.readdirSync(priorRoot).filter(n=>n.startsWith(prefix)&&/^[0-9TZ]+-[a-f0-9]{8}$/.test(n.slice(prefix.length)));
  if(priorNames.length!==1)throw Error('Expected one completed Session '+prior.number+' formal campaign; review required');
  const priorId=priorNames[0],priorDir=path.join(priorRoot,priorId);safeDir(priorDir);
  if(fs.existsSync(path.join(priorDir,'RUNNING.lock'))||fs.existsSync(path.join(priorDir,'session_failure.json')))throw Error('Previous session has unresolved state; review required');
  const priorPackageHash=prior.packageHash,priorCompletePath=path.join(priorDir,'session_complete.json'),priorComplete=read(priorCompletePath);
  const priorRecords=readCheckpointPrefix({folder:priorDir,expected:plan('Formal',prior.number),session:priorId,packageHash:priorPackageHash,safeDir,assertReceipt});
  if(priorRecords.length!==30||priorComplete.status!=='COMPLETE'||priorComplete.phase!=='Formal'||priorComplete.sessionId!==priorId||priorComplete.scheduleHash!==scheduleHash||priorComplete.packageHash!==priorPackageHash||priorComplete.seed!==seed||JSON.stringify(priorComplete.records)!==JSON.stringify(priorRecords))throw Error('Previous Session '+prior.number+' completion/checkpoint mismatch');
  priorSessions.push({sessionId:priorId,completed:30,packageHash:priorPackageHash,scheduleHash,completeSHA256:fileHash(priorCompletePath),summarySHA256:assertArchiveReceipt(path.join(priorDir,priorId+'.summary.zip'),priorDir)});
  console.log('[PASS] Previous Session '+prior.number+': 30/30 checkpoints and archive receipts verified; preserved unchanged.');
 }
 const priorSession=priorSessions.at(-1);
 safeDir(path.resolve(sourceRoot));
 // Preflight every pinned source before any trial. This reads the source files and can warm filesystem cache; no cache purge.
 const preflight=[];for(const [key,c] of Object.entries(cases)){const f=path.resolve(sourceRoot,c.fixture),st=fs.lstatSync(f);if(!st.isFile()||st.isSymbolicLink()||st.size!==c.bytes)throw Error('Fixture missing or wrong size: '+f);console.log('[PREFLIGHT] SHA-256 '+c.fixture);const h=createHash('sha256');for await(const chunk of fs.createReadStream(f))h.update(chunk);if(h.digest('hex')!==c.sourceSHA256)throw Error('Source fingerprint mismatch: '+f);preflight.push({key,fixture:f,bytes:c.bytes,sha256:c.sourceSHA256});}
 ps(helper,['-Dataset','DS-Q6','-ExpectedLogical','4','-PreflightOnly']);
 const {chromium}=findPlaywright();console.log('Checking live production launcher...');
 const resp=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(60000)});if(!resp.ok||gitBlob(Buffer.from(await resp.arrayBuffer()))!==candidateBlob)throw Error('Live production launcher fingerprint mismatch; no trial started.');
 fs.mkdirSync(root,{recursive:true});safeDir(root);
 fs.mkdirSync(period);sessionCreated=true;fs.mkdirSync(lock);locked=true;fs.mkdirSync(checkpointDir);
 suitcase=path.join(period,'SessionSuitcase_'+stamp());secret=randomUUID();dbName='dsweb-e1-s04-v05-'+secret;fs.mkdirSync(suitcase);fs.mkdirSync(profile);fs.writeFileSync(path.join(suitcase,marker),secret,{flag:'wx'});
 immutable(statePath,sessionRecord());fs.copyFileSync(path.join(__dirname,'E1_schedule.json'),path.join(period,'E1_schedule.json'),fs.constants.COPYFILE_EXCL);
 immutable(path.join(period,'preflight_'+stamp()+'.json'),{utc:new Date().toISOString(),preflight,priorSession,priorSessions,sourceHashReadsBeforeBaseline:true});
 let previousShutdown;
 for(const nextPhase of ['Qualification','Formal']){
 if(nextPhase==='Formal'){
  // Re-read persisted checkpoints and receipts from disk; do not trust in-memory successes alone.
  const records=readCheckpoints(period,positions,sessionId);
  const lastReconnect=read(path.join(records.at(-1).runDir,'Evidence','reconnect.json'));
  approval=validateGate({records,session:sessionId,packageHash,summarySHA256:assertArchiveReceipt(path.join(period,sessionId+'.summary.zip'),period),completeSHA256:fileHash(path.join(period,'session_complete.json')),permissionRetained:lastReconnect.grantSurvivedRestart===true,cleanSuitcase:fs.readdirSync(suitcase).length===1&&fs.readFileSync(path.join(suitcase,marker),'utf8')===secret,profileExited:profileTree(edgeProcesses()).length===0,acceptUnquantifiedMonitorOverhead});
  if(fs.existsSync(path.join(period,'session_failure.json')))throw Error('Qualification failure record exists');
  immutable(path.join(period,'automatic_gate.json'),approval);
  // Retain the qualified physical Suitcase and Edge profile; switch only the evidence scope.
  const initialPermission=path.join(period,'initial_permission.json');
  fs.rmdirSync(lock);locked=false;sessionCreated=false;activeTrial=evidence=stage=undefined;
  phase='Formal';positions=plan(phase);plannedTrials=positions.length;completed=[];
  period=path.join(root,'FORMAL_E1_S04_'+stamp());sessionId=path.basename(period);statePath=path.join(period,'session.json');lock=path.join(period,'RUNNING.lock');checkpointDir=path.join(period,'Checkpoints');
  fs.mkdirSync(period);sessionCreated=true;fs.mkdirSync(lock);locked=true;fs.mkdirSync(checkpointDir);immutable(statePath,sessionRecord());
  fs.copyFileSync(path.join(__dirname,'E1_schedule.json'),path.join(period,'E1_schedule.json'),fs.constants.COPYFILE_EXCL);fs.copyFileSync(initialPermission,path.join(period,'initial_permission.json'),fs.constants.COPYFILE_EXCL);immutable(path.join(period,'formal_approval.json'),approval);
  immutable(path.join(period,'preflight_'+stamp()+'.json'),{utc:new Date().toISOString(),preflight,priorSession,priorSessions,sourceHashReadsBeforeBaseline:true,qualificationPeriod,reusedAuthorizedProfile:true});
  console.log('[PASS] AUTOMATIC QUALIFICATION GATE: 6/6 verified. FORMAL SESSION 4 starts now, same authorized profile and Suitcase.');
 }
 console.log('[SESSION] '+phase+' E1 / N100 / S04 | 0/'+plannedTrials+' complete | '+sessionId);
 for(let i=1;i<=plannedTrials;i++){
  select(i);prepareTrial(i);
  if(previousShutdown)put('restart_shutdown.json',previousShutdown);
  console.log('Launching fresh Edge for trial '+i+'...');
  const nextRoot=await launchBrowser(chromium);
  if(phase==='Qualification'&&i===1)await authorizeOnce();
  else{if(!previousShutdown||previousShutdown.status!=='PASS')throw Error('Missing previous shutdown proof');const restart={status:'PASS',trial:i,previousRoot:previousShutdown.oldRoot,nextRoot,oldRootExited:true,newProcessIdentity:processIdentity(previousShutdown.oldRoot)!==processIdentity(nextRoot)};put('restart_process_identity.json',restart);if(!restart.newProcessIdentity)throw Error('Fresh browser process identity not established');console.log('[PASS] Fresh browser process verified; checking original grant'+(phase==='Formal'?'; no renewal allowed during formal collection.':'; request native permission if needed...'));await reconnect(i);}
  console.log('[CAMPAIGN] '+(phase==='Formal'?6+i:i)+'/36 | '+phase);
  console.log('[RUN] '+phase+' Trial '+i+'/'+plannedTrials+' | Block '+position.block+' | '+position.fixtureId+' | '+expectedRows.toLocaleString('en-US')+' rows');
  await materialize(i);moveTrialToStage();const result=verifyBackupCleanup();
  const shutdown=await shutdownBrowser(i+1);previousShutdown=shutdown;
  const record={status:'COMPLETE',sessionId,phase,position,attempt:1,runDir:activeTrial,packageHash,scheduleHash,preSHA256:result.preSHA256,finalSHA256:result.finalSHA256,timing:result.timing,monitor:result.monitor,monitorAcceptance:result.monitorAcceptance,shutdown,utc:new Date().toISOString()};
  immutable(path.join(checkpointDir,id(i)+'.complete.json'),record);completed.push(record);verifyPrefix(completed,positions,sessionId,packageHash);console.log('[PASS] '+i+'/'+plannedTrials+' complete | '+position.fixtureId+' | '+result.timing.operationSeconds+' s internal | '+result.timing.wallSeconds.toFixed(3)+' s external');
 }
 if(readCheckpoints(period,positions,sessionId).length!==plannedTrials)throw Error('Incomplete persisted checkpoint prefix');
 if(completed.length===plannedTrials){
  immutable(path.join(period,'session_complete.json'),{status:'COMPLETE',phase,sessionId,packageHash,scheduleHash,seed,records:completed,utc:new Date().toISOString()});
  const summaryDir=path.join(period,'SessionSummary');fs.mkdirSync(summaryDir);const names=['session_complete.json','E1_schedule.json','initial_permission.json',...(phase==='Formal'?['formal_approval.json']:[]),...fs.readdirSync(period).filter(n=>/^(preflight_|pause_after_).*\.json$/.test(n)||n.endsWith('.backup.json'))];
  for(const n of names)fs.copyFileSync(path.join(period,n),path.join(summaryDir,n),fs.constants.COPYFILE_EXCL);
  fs.cpSync(checkpointDir,path.join(summaryDir,'Checkpoints'),{recursive:true,errorOnExist:true,force:false});
  const archive=path.join(period,sessionId+'.summary.zip');
  ps(path.join(__dirname,'Archive-Session.ps1'),['-SessionDir',period]);
  ps(path.join(__dirname,'DS-ResearchEvidenceBackup-v02-pilot.ps1'),['-DriveRoot','G:\\My Drive','-ArchivePath',archive,'-RcloneRemote','DSResearchRO:','-TimeoutSeconds','180','-LocalRoot',period]);
  console.log('[PASS] '+phase+' session complete. Summary SHA-256: '+assertArchiveReceipt(archive,period));console.log('Session completion SHA-256: '+fileHash(path.join(period,'session_complete.json')));activeTrial=evidence=stage=undefined;
 }
 else throw Error('Incomplete phase; no automatic continuation');
 }
 console.log('[PASS] Combined campaign complete: 6 qualification + 30 formal trials.');
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;if(evidence&&fs.existsSync(evidence))try{put('failure.txt',String(e.stack||e));}catch{}if(sessionCreated)try{immutable(path.join(period,'session_failure.json'),{error:String(e.stack||e),utc:new Date().toISOString(),completed:completed.length});}catch{}}).finally(async()=>{if(monitor)monitor.close();if(baselineMonitor)baselineMonitor.close();if(context)await context.close().catch(()=>{});if(locked)try{fs.rmdirSync(lock);}catch(e){console.error('Session lock retained: '+e.message);process.exitCode=1;}if(globalLocked)try{fs.rmdirSync(globalLock);}catch(e){console.error('Global lock retained: '+e.message);process.exitCode=1;}console.log('Session folder: '+period);console.log('Completed trials: '+completed.length+'/'+plannedTrials+'. No automatic retry.');if(phase==='Qualification')console.log('Formal phase not entered. Preserve evidence for review.');});
