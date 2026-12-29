const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
global.ds32MaskCore=()=>require('../app/build66/mask-core.js');global.ds33BuildCore=()=>require('../candidate/cp042-build46-work-order-navigation/build-csv-core.js');
const core=require('../candidate/cp042-build79-full-source-csv/workflow-core.js'),root=process.cwd(),qa=path.join(root,'qa-results79-preview');fs.mkdirSync(qa,{recursive:true});
const route='/candidate/cp042-build79-full-source-csv/';
const names=Array.from({length:33},(_,i)=>'C'+String(i+1).padStart(2,'0'));
const values=[names.map((_,i)=>i===0?'Alpha':i===1?'x,y':i===2?'line\nvalue':String(i)),names.map((_,i)=>i===0?'Beta':i===1?'a"b':String(i+40))];
const quote=v=>/[",\n\r]/.test(v)?'"'+v.replaceAll('"','""')+'"':v;
const csv=names.join(',')+'\n'+values.map(r=>r.map(quote).join(',')).join('\n')+'\n';
const prep={name:'First 32',source:'Fixture.csv',store:'Fixture',columns:names.slice(0,32).map((alias,i)=>({ordinal:i+1,alias}))};
const extra={...prep,name:'Last column',columns:[{ordinal:33,alias:names[32]}]};
const pred=(name,a)=>({name:'Select '+name,mask:true,mode:'TEXT',store:'Fixture',column:'C01',output:name,op:'EQUALS',a,b:'',sensitive:false,whitespace:'preserve',codes:[]});
const comb={name:'Combine selections',mask:true,mode:'COMBINE',store:'Fixture',column:'Alpha_Filter',other:'Missing_Filter',output:'Combined_Filter',op:'OR',a:'',b:'',sensitive:false,codes:[]};
const jobs=[prep,extra,pred('Alpha_Filter','Alpha'),pred('Missing_Filter','Missing'),comb];
const make=(name,jobs)=>core.serialize({main:[name],procedures:[{name,calls:jobs.map(j=>j.name)}],subprocedures:jobs});
const expected=(columns,indices)=>columns.join(',')+'\n'+indices.map(i=>columns.map(c=>quote(values[i][names.indexOf(c)])).join(',')+'\n').join('');
(async()=>{
 const server=http.createServer((req,res)=>{let p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){res.writeHead(404).end();return}res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [1440,1024]){
  const context=await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write']}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});page.on('dialog',d=>d.accept());
  try{
   await page.addInitScript(()=>{let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle('Build78 disposable',{create:true});if(!folder.queryPermission)Object.defineProperty(folder,'queryPermission',{value:async()=> 'granted'});if(!folder.requestPermission)Object.defineProperty(folder,'requestPermission',{value:async()=> 'granted'})}return folder};window.showDirectoryPicker=get;window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close()};window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text();window.qaBytes=async n=>Array.from(new Uint8Array(await(await(await get()).getFileHandle(n)).getFile().then(f=>f.arrayBuffer())));});
   await page.goto('http://127.0.0.1:'+server.address().port+route);await page.locator('#ds65-workflow-nav').waitFor({timeout:60000});
   const nav=page.locator('[data-ds46-feature="buildcsv"]'),id=n=>page.locator('#ds78-'+n);assert(await nav.isDisabled());
   await page.evaluate(s=>qaPut('Fixture.csv',s),csv);await page.locator('#chooseSuitcase').click();await page.locator('#cp040Purpose').fill('Build 79 governed CSV acceptance');await page.locator('#ds47Certifier').fill('Analyst001');await page.locator('#cp040Certify').click();await page.waitForFunction(()=>!document.querySelector('[data-ds46-feature="buildcsv"]').disabled,{},{timeout:60000});
   await page.locator('#ds65-workflow-nav').click();await page.locator('#ds30-file').setInputFiles({name:'Fixture.dsworkflow',mimeType:'text/plain',buffer:Buffer.from(make('Prepare fixture',jobs))});
   await page.waitForFunction(()=>!document.getElementById('ds30-run').hidden&&!document.getElementById('ds30-run').disabled,{},{timeout:90000});await page.locator('#ds30-run').click();
   await page.waitForFunction(()=>['completed','failed','stopped','cancelled'].includes(document.getElementById('ds69-monitor').dataset.state)&&!document.getElementById('ds30-unload').disabled,{},{timeout:180000});assert.equal(await page.locator('#ds69-monitor').getAttribute('data-state'),'completed');await page.locator('#ds30-unload').click();
   const original=await page.evaluate(()=>qaFiles());const snapshot=await page.evaluate(async ns=>Object.fromEntries(await Promise.all(ns.map(async n=>[n,await qaRead(n)]))),original);
   if(!await page.locator('#ds65-feature-explorer').evaluate(x=>x.open))await page.locator('#ds65-features-nav').click();if(!await page.locator('#ds69-filtering-group').evaluate(x=>x.open))await page.locator('#ds69-filtering-group > summary').click();await nav.click();await page.locator('#ds78-editor').waitFor({timeout:30000});
   assert.equal(await page.locator('#heading').textContent(),'Build CSV');assert(await id('run').isDisabled());await id('store').selectOption({label:'Fixture'});
   assert.equal(await id('list').locator('input').count(),33);assert(await id('all').isDisabled());assert.match(await id('limit').textContent(),/exceed 32/);
   for(let i=0;i<32;i++)await id('list').locator('input').nth(i).check();
   assert.equal(await id('count').textContent(),'32 / 32 selected');assert(await id('list').locator('input').nth(32).isDisabled());
   await id('output').fill('Wide32.csv');await id('view').click();const wide=core.parse(await id('text').textContent()).jobs[0];assert.equal(wide.columns.length,32);assert.equal(wide.expression,null);await id('close').click();
   const run=async(name,columns,indices)=>{
    const before=await page.evaluate(()=>qaFiles());await id('name').fill(name);await id('run').click();
    await page.waitForFunction(()=>['completed','cancelled','stopped'].includes(document.getElementById('ds72-direct-monitor')?.dataset.state),{},{timeout:180000});assert.equal(await page.locator('#ds72-direct-monitor').getAttribute('data-state'),'completed',await page.locator('#ds33Status').textContent());await page.waitForFunction(()=>!document.getElementById('ds78-preview').disabled,{},{timeout:60000});
    const list=await page.evaluate(()=>qaFiles()),added=list.filter(n=>!before.includes(n)),published=added.find(n=>n.endsWith('.csv')&&!n.startsWith('__DS__')),receipt=added.find(n=>n.startsWith('__DS__RCPT__'));assert(published&&receipt);assert.equal(await page.evaluate(n=>qaRead(n),published),expected(columns,indices));assert.match(await page.evaluate(n=>qaRead(n),receipt),/RESULT: SUCCESS/);assert.match(await id('summary').textContent(),new RegExp(indices.length+' exported'));assert.match(await id('summary').textContent(),new RegExp(columns.length+' columns'));
    await id('preview').click();await id('result').waitFor({state:'visible'});assert.equal(await id('result-text').textContent(),expected(columns,indices));await id('result-close').click();return published;
   };
   const wideFile=await run('Wide projection',names.slice(0,32),[0,1]);assert.equal(wideFile,'Wide32.csv');
   await id('clear').click();await id('search').fill('C01');await id('all').click();await id('search').fill('C02');await id('all').click();await id('search').fill('C03');await id('all').click();await id('order').locator('[data-ds78-move="1:-1"]').click();
   const selected=['C02','C01','C03'];await id('mode').selectOption('mask');assert(await id('run').isDisabled());await id('mask').selectOption({label:'Alpha_Filter'});await id('output').fill('Filtered.csv');
   const beforeDraft=await page.evaluate(()=>qaFiles());await id('view').click();const draft=await id('text').textContent(),model=core.parse(draft).jobs[0];assert.deepEqual(model.columns,selected);assert.deepEqual(model.expression,['MASK','Alpha_Filter']);await id('close').click();const dl=page.waitForEvent('download');await id('export').click();assert.equal(fs.readFileSync(await(await dl).path(),'utf8'),draft);assert.deepEqual(await page.evaluate(()=>qaFiles()),beforeDraft); // draft export does not execute
   assert.equal(await run('Individual mask',selected,[0]),'Filtered.csv');
   await id('mask').selectOption({label:'Combined_Filter'});const version=await run('Combined mask',selected,[0]);assert.notEqual(version,'Filtered.csv');assert.equal(await page.evaluate(()=>qaRead('Filtered.csv')),expected(selected,[0]));
   await id('mask').selectOption({label:'Missing_Filter'});await id('output').fill('Empty.csv');assert.equal(await run('Zero matches',selected,[]),'Empty.csv');
   await id('output').fill('CON.csv');assert(await id('run').isDisabled());await id('output').fill('Valid.csv');await id('mode').selectOption('all');assert(await id('mask').isDisabled());
   await page.locator('[name=ds79-output-columns][value=source]').check();
   assert(await id('mode').isHidden());assert(await id('list').isHidden());assert(await id('run').isDisabled());
   await id('mask').selectOption({label:'Alpha_Filter'});await id('output').fill('Original.csv');
   await id('view').click();const full=core.parse(await id('text').textContent()).jobs[0];assert(full.fullSource);assert.deepEqual(full.columns,[]);await id('close').click();
   assert.equal(await run('Original source filter',names,[0]),'Original.csv');
   await id('mask').selectOption({label:'Combined_Filter'});await id('output').fill('OriginalCombined.csv');assert.equal(await run('Original source combined',names,[0]),'OriginalCombined.csv');
   await id('mask').selectOption({label:'Missing_Filter'});await id('output').fill('OriginalEmpty.csv');assert.equal(await run('Original source empty',names,[]),'OriginalEmpty.csv');
   const fullReceipt=(await page.evaluate(()=>qaFiles())).filter(n=>n.startsWith('__DS__RCPT__'));assert((await Promise.all(fullReceipt.map(n=>page.evaluate(n=>qaRead(n),n)))).some(t=>t.includes('OUTPUT_COLUMN_MODE: ALL_ORIGINAL_SOURCE_COLUMNS')&&t.includes('SOURCE_INTEGRITY_POLICY: ANALYST_RESPONSIBILITY_NO_FINGERPRINT')));
   for(const [n,s] of Object.entries(snapshot))assert.equal(await page.evaluate(n=>qaRead(n),n),s,n+' unchanged');assert.deepEqual(errors,[]);
   await page.screenshot({path:path.join(qa,'build-csv-'+width+'.png'),fullPage:true});console.log('PASS '+width+': wide Store cap, 32 exact columns, individual and combined masks, quoting/newlines, header-only, collision preservation, preview and Receipt');
  }catch(e){await page.screenshot({path:path.join(qa,'build-csv-failure-'+width+'.png'),fullPage:true}).catch(()=>{});console.error((await page.locator('body').innerText()).slice(-4500));throw e}finally{await context.close()}
 }
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
