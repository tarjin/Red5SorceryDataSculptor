const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const core=require('../app/workflow-core.js'),root=process.cwd(),qa=path.join(root,'qa-results71-preview');fs.mkdirSync(qa,{recursive:true});
(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const width of [1440,1024]){
   const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error('page error',e.message)});page.on('dialog',d=>d.accept());
   try{
    await page.addInitScript(()=>{let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle('Build71 disposable',{create:true});if(!folder.queryPermission)Object.defineProperty(folder,'queryPermission',{value:async()=> 'granted'});if(!folder.requestPermission)Object.defineProperty(folder,'requestPermission',{value:async()=> 'granted'});}return folder;};window.showDirectoryPicker=get;window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close();};window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text();});
    await page.goto('http://127.0.0.1:'+server.address().port+'/candidate/cp042-build71-direct-work-orders/');
    await page.locator('#ds65-workflow-nav').waitFor({timeout:60000});
    await page.evaluate(async()=>{const h=Array.from({length:1248},(_,i)=>i%50===0?'VALUE_'+i:'HEADER_'+i);await qaPut('Wide.csv',h.join(',')+'\n'+h.map((_,i)=>String(i)).join(',')+'\n')});
    await page.locator('#chooseSuitcase').click();await page.locator('#cp040Purpose').fill('Build 71 disposable governed reference screen acceptance');await page.locator('#ds47Certifier').fill('Analyst001');await page.locator('#cp040Certify').click();
    await page.waitForFunction(()=>!document.querySelector('[data-ds46-feature="select"]').disabled,{},{timeout:60000});
    await page.evaluate(()=>{document.getElementById('ds65-feature-explorer').open=true;document.getElementById('ds69-filtering-group').open=true});
    const nav=page.locator('[data-ds46-feature="select"]');await nav.click();const id=n=>page.locator('#ds71-'+n);
    assert.equal(await id('name').inputValue(),'Select Source and Materialize Columns');assert.equal(await page.locator('#ds46-new').count(),0);assert(await id('run').isDisabled());
    const before=await page.evaluate(()=>qaFiles());await id('name').fill('Review wide CSV');await id('comments').fill('Reusable column selection');
    await id('source').selectOption('Wide.csv');await page.waitForFunction(()=>document.getElementById('ds71-filter')&&!document.getElementById('ds71-filter').disabled&&!document.getElementById('ds71-selectors').hidden,{},{timeout:60000});
    await id('ranges').fill('2-3');await id('filter').fill('vAlUe');assert.match(await id('matches').innerText(),/^25 matching headers/);await id('select-matches').click();assert.match(await id('total').innerText(),/^27 of 1,248/);
    await id('next').click();assert.match(await id('page').innerText(),/^21–25 of 25/);assert.equal(await page.locator('#ds71-list input:checked').count(),5);
    await id('deselect-matches').click();assert.equal(await id('ranges').inputValue(),'2-3');await id('filter').fill('no_such_header');assert(await id('select-matches').isDisabled());assert.match(await id('total').innerText(),/^2 of 1,248/);
    await id('filter').fill('');await id('ranges').fill('1-33');assert(await id('run').isDisabled());await id('ranges').fill('2-3, 51');await id('view').click();assert.match(await id('workflow-text').innerText(),/Review wide CSV/);await id('close-viewer').click();
    const download=page.waitForEvent('download');await id('export').click();const exported=fs.readFileSync(await(await download).path(),'utf8'),job=core.parse(exported).jobs[0];assert.equal(job.name,'Review wide CSV');assert.equal(job.notes,'Reusable column selection');assert.deepEqual(job.columns.map(c=>c.ordinal),[2,3,51]);assert.deepEqual(job.columns.map(c=>c.alias),['HEADER_1','HEADER_2','VALUE_50']);assert.deepEqual(await page.evaluate(()=>qaFiles()),before,'Authoring, viewing and exporting must not publish governed files');
    // An idle loaded file must not disable a new direct manual editor.
    await page.locator('#ds65-workflow-nav').click();await page.locator('#ds30-file').setInputFiles({name:'Review.dsworkflow',mimeType:'text/plain',buffer:Buffer.from(exported)});await page.waitForFunction(()=>document.getElementById('ds30-drop').textContent.includes('Workflow syntax valid'),{},{timeout:60000});await nav.click();assert.equal(await id('name').inputValue(),'Review wide CSV');assert(!await id('run').isDisabled());
    await page.screenshot({path:path.join(qa,'reference-'+width+'.png'),fullPage:true});await id('run').click();
    await page.waitForFunction(()=>document.getElementById('ds71-execution')?.textContent.includes('Receipt:'),{},{timeout:120000});const names=await page.evaluate(()=>qaFiles());assert(names.some(n=>n.startsWith('__DS__RCPT__')));const work=names.find(n=>n.startsWith('__DS__WORK__'));assert(work,'Physical WORK artifact retained');const workText=await page.evaluate(n=>qaRead(n),work);assert.match(workText,/Review wide CSV/);assert.match(workText,/Reusable column selection/);console.log('Governed artifact classes:',names.map(n=>n.split('__')[1]||'source').join(', '));assert.equal(names.filter(n=>n.startsWith('__DS__COL__')).length,3);assert(before.every(n=>names.includes(n)));assert.deepEqual(errors,[]);
    console.log('PASS '+width+': direct editor, wide filter/bulk/ranges, authoring without publication, idle loaded plan, governed materialization with Receipt');
   }catch(e){await page.screenshot({path:path.join(qa,'failure-'+width+'.png'),fullPage:true}).catch(()=>{});throw e}finally{await context.close()}
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
