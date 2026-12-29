const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),ex=path.join(root,'candidate/cp042-build84-workflow-governance/docs/examples');
const vm=require('node:vm'),{createHash}=require('node:crypto'),ctx={TextEncoder,TextDecoder,console};vm.createContext(ctx);for(const n of [5,6,7,0])vm.runInContext(fs.readFileSync(path.join(root,'.build84-test','component-'+n+'.js'),'utf8'),ctx);const core=vm.runInContext('ds30Core()',ctx);
vm.runInContext(fs.readFileSync(path.join(root,"release84-preview/format-codec.js"),"utf8"),ctx);
const names=['01-Materialize-A.dsworkflow','02-Materialize-B.dsworkflow','03-Compound-Materialization.dsworkflow','04-Create-Filter-Mask.dsworkflow','05-Compound-Materialize-and-Mask.dsworkflow','06-Flag-Blank-Names.dsworkflow','07-Compound-Combine-Five-Masks.dsworkflow','08-Compound-Masks-and-Build-CSV.dsworkflow','09-Compound-Materialize-and-Random-Sample.dsworkflow'];
for(const n of [...names,'Materialize-Statistics-Canada.dsworkflow']){
 const t=fs.readFileSync(path.join(ex,n),'utf8'),m=core.parse(t);assert.deepEqual(core.parse(core.serialize(m)).jobs,m.jobs,n);
}
(async()=>{const server=http.createServer((req,res)=>{let p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript; charset=utf-8':p.endsWith('.css')?'text/css; charset=utf-8':p.endsWith('.wasm')?'application/wasm':'application/octet-stream');fs.createReadStream(p).pipe(res);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
const url='http://127.0.0.1:'+server.address().port;
try{
 b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const docs=await b.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});const doc=await docs.newPage();
 await doc.goto(url+'/candidate/cp042-build84-workflow-governance/docs/');assert.match(await doc.locator('body').innerText(),/Build 84/);assert.equal(await doc.locator('#feature-filter-text').count(),0);assert.match(await doc.locator('body').innerText(),/Filter as Text has been retired/);
 await doc.goto(url+'/candidate/cp042-build84-workflow-governance/docs/features/mask.html');assert.equal(await doc.locator('h1').innerText(),'Create Filter Mask');assert.equal(await doc.locator('.status').innerText(),'Supported');assert.match(await doc.locator('article').innerText(),/Preview Result/);assert.match(await doc.locator('article').innerText(),/536,870,911 population rows/);assert.match(await doc.locator('article').innerText(),/replaces the retired Filter as Text editor/);
 await doc.goto(url+'/candidate/cp042-build84-workflow-governance/docs/features/combine-masks.html');assert.equal(await doc.locator('.status').innerText(),'Supported');assert.match(await doc.locator('article').innerText(),/2–32 current MASK/);assert.match(await doc.locator('article').innerText(),/07-Compound-Combine-Five-Masks/);
 await doc.goto(url+'/candidate/cp042-build84-workflow-governance/docs/features/fingerprint.html');assert.equal(await doc.locator('h1').innerText(),'Fingerprint Files (SHA-256)');assert.equal(await doc.locator('.status').innerText(),'Pending UI audit');assert.match(await doc.locator('article').innerText(),/Data Management.*Fingerprint Files/);assert.match(await doc.locator('article').innerText(),/DS-FINGERPRINT/);
 const retired=await doc.request.get(url+'/candidate/cp042-build84-workflow-governance/docs/features/filter-text.html');assert.equal(retired.status(),404);
 await doc.goto(url+'/candidate/cp042-build84-workflow-governance/docs/features/personal-certification.html');assert.match(await doc.locator('article').innerText(),/Data Sculptor Build Details/);
 await doc.goto(url+'/candidate/cp042-build84-workflow-governance/docs/features/sort.html');assert.equal(await doc.locator('h1').innerText(),'Sort & Build CSV');assert.equal(await doc.locator('.status').innerText(),'Supported');assert.match(await doc.locator('article').innerText(),/DS_SORT_TEXT_V1/);
 await doc.goto(url+'/candidate/cp042-build84-workflow-governance/ai/');assert.match(await doc.locator('.subtle').innerText(),/h26-candidate · Build 84 candidate/);
 await doc.locator('#copy-doc').click();await doc.waitForFunction(()=>document.getElementById('copy-status').textContent.length>0);
 assert.equal(await doc.evaluate(()=>navigator.clipboard.readText()),fs.readFileSync(path.join(root,'candidate/cp042-build84-workflow-governance/docs/DATA-SCULPTOR-HANDBOOK.md'),'utf8'));
 await docs.close();console.log('PASS: Handbook, qualified feature page, AI clipboard h26-candidate exact source');
 for(const [label,runs,cols,receipts,matches] of [
  ['single',[[names[0]]],2,1,[]],
  ['multiple files',[names.slice(0,2)],4,2,[]],
  ['compound file',[[names[2]]],4,2,[]],
  ['materialization then standalone mask and blank',[[names[0]],[names[3]],[names[5]]],2,3,[1,0]],
  ['dependent pair',[[names[0],names[3]]],2,2,[1]],
  ['dependent compound',[[names[4]]],2,2,[1]],
  ['five-mask compound',[[names[6]]],2,7,[1,1,1,1,0,1]],
  ['compound CSV export',[[names[7]]],2,8,[1,1,1,1,0,1]],
  ['compound random sample',[[names[8]]],2,2,[1]],
  ['compound sort',[['10-Compound-Materialize-and-Sort.dsworkflow']],1,2,[]]
 ]){
 const c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 try{
 await p.addInitScript(()=>{let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle('Handbook example test',{create:true});if(!folder.queryPermission)Object.defineProperty(folder,'queryPermission',{value:async()=> 'granted'});if(!folder.requestPermission)Object.defineProperty(folder,'requestPermission',{value:async()=> 'granted'});}return folder;};window.showDirectoryPicker=get;window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close();};window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};window.qaRead=async n=>(await(await get()).getFileHandle(n)).getFile().then(f=>f.text());});
 await p.goto(url+'/candidate/cp042-build84-workflow-governance/');await p.locator('#ds65-workflow-nav').waitFor({timeout:60000});
 for(const n of ['Example_A.csv','Example_B.csv'])await p.evaluate(([n,s])=>qaPut(n,s),[n,fs.readFileSync(path.join(ex,n),'utf8')]);
 await p.locator('#chooseSuitcase').click();await p.locator('#cp040Purpose').fill('Build 84 Handbook example qualification');await p.locator('#ds47Certifier').fill('Analyst001');await p.locator('#cp040Certify').click();await p.waitForFunction(()=>!document.getElementById('ds65-workflow-nav').disabled,{},{timeout:60000});await p.locator('#ds65-workflow-nav').click();
 for(const files of runs){
  await p.locator('#ds30-file').setInputFiles(files.map(n=>path.join(ex,n)));await p.waitForFunction(()=>!document.getElementById('ds30-run').hidden&&!document.getElementById('ds30-run').disabled,{},{timeout:90000});await p.locator('#ds30-run').click();
  await p.waitForFunction(()=>['completed','failed','stopped','cancelled'].includes(document.getElementById('ds69-monitor').dataset.state)&&!document.getElementById('ds30-unload').disabled,{},{timeout:120000});assert.equal(await p.locator('#ds69-monitor').getAttribute('data-state'),'completed',await p.locator('#ds69-monitor-error').textContent());
  const count=label==='compound sort'?2:files.reduce((n,f)=>n+core.parse(fs.readFileSync(path.join(ex,f),'utf8')).jobs.length,0);
  assert.equal(await p.locator('#ds72-results-table tbody tr').count(),count);assert.equal(await p.locator('#ds69-monitor-count').innerText(),count+' of '+count);
  await p.locator('#ds30-unload').click();
 }
 const list=await p.evaluate(()=>qaFiles());assert.equal(list.filter(n=>n.startsWith('__DS__RCPT__')).length,receipts);assert.equal(list.filter(n=>n.startsWith('__DS__COLM__')).length,cols);assert.equal(list.filter(n=>n.startsWith('__DS__MASK__')).length,matches.length);
 const rawRcpts=await p.evaluate(ns=>Promise.all(ns.map(qaRead)),list.filter(n=>n.startsWith('__DS__RCPT__')));
 const rcpts=rawRcpts.map(t=>{assert.match(t,/^DS-RECEIPT 2\.0;/);return ctx.ds84ReceiptLegacy(t)});
 const snapshots=list.filter(n=>/^\d{8}T\d{9}Z__[0-9a-f-]{36}\.dsworkflow$/.test(n));assert.equal(snapshots.length,runs.length);
 for(const n of snapshots){const text=await p.evaluate(n=>qaRead(n),n),model=core.parse(text),hash=createHash('sha256').update(text).digest('hex');const group=rcpts.filter(t=>t.includes('WORKFLOW_FILENAME: '+JSON.stringify(n)));assert.equal(group.length,model.jobs.length);for(const r of group){assert(r.includes('WORKFLOW_RUN_ID: '+JSON.stringify(model.runId)));assert(r.includes('WORKFLOW_SHA256: '+JSON.stringify(hash)));
 const wn=JSON.parse(/^WORK_ORDER_FILENAME: (.+)$/m.exec(r)[1]),w=await p.evaluate(n=>qaRead(n),wn),pos=Number(/^WORK_ORDER_POSITION: (\d+)$/m.exec(r)[1]);
 assert.match(w,/^DS-WORK-ORDER 1\.0;/);assert(w.includes("WORKFLOW RUN ID '"+model.runId+"';"));assert(w.includes("WORK ORDER POSITION "+pos+";"));assert.equal(JSON.parse(/^WORK_ORDER_SHA256: (.+)$/m.exec(r)[1]),createHash('sha256').update(w).digest('hex'));}assert.deepEqual(group.map(t=>Number(t.match(/WORK_ORDER_POSITION: (\d+)/)[1])).sort((a,b)=>a-b),Array.from({length:group.length},(_,i)=>i+1));}
 const found=rcpts.flatMap(t=>[...t.matchAll(/^MATCHED_ROWS: (\d+)\s*$/gm)].map(m=>Number(m[1]))).sort((a,b)=>a-b);assert.deepEqual(found,[...matches].sort((a,b)=>a-b));
 if(label==='five-mask compound'){const combined=rcpts.find(t=>t.includes('ORDERED_LEFT_FOLD_V1'));assert(combined);assert.match(combined,/INPUT_COUNT: 5/);assert.match(combined,/MATCHED_ROWS: 1/);const output=JSON.parse(/^PUBLISHED_MSK_FILENAME: (.+)$/m.exec(combined)[1]);assert.equal(await p.evaluate(n=>qaRead(n),output),'MSK\n1\n0\n');}
 if(label==='compound sort')assert.equal(await p.evaluate(()=>qaRead('Sorted_Example.csv')),'Name,ID\nBeta,2\nAlpha,1\n');
 if(label==='compound CSV export')assert.equal(await p.evaluate(()=>qaRead('Selected.csv')),'ID,Name\n1,Alpha\n');
 for(const n of ['Example_A.csv','Example_B.csv'])assert.equal(await p.evaluate(n=>qaRead(n),n),fs.readFileSync(path.join(ex,n),'utf8'));assert.deepEqual(errors,[]);console.log('PASS',label,receipts+' Receipts, '+matches.length+' masks, exact match counts and original bytes preserved');
 }finally{await c.close()}}
 }finally{await b?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
