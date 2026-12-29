const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),qa=path.join(root,'qa-results80-preview');fs.mkdirSync(qa,{recursive:true});
const route='/candidate/cp042-build80-random-sampling/';
const {watchReturnDisabled,assertReturnStyle}=require('../release74-production/return-style-check.cjs');
(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const width of [1440,1024]){
   const context=await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write']}),page=await context.newPage(),errors=[],confirms=[];
   let acceptExisting=false;
   page.on('pageerror',e=>{errors.push(e.message);console.error('page error',e.message)});
   page.on('dialog',async d=>{confirms.push(d.message());if(d.type()==='confirm'&&!acceptExisting)await d.dismiss();else await d.accept()});
   try{
    await page.addInitScript(()=>{let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle('Build80 sample disposable',{create:true});if(!folder.queryPermission)Object.defineProperty(folder,'queryPermission',{value:async()=> 'granted'});if(!folder.requestPermission)Object.defineProperty(folder,'requestPermission',{value:async()=> 'granted'});}return folder;};window.showDirectoryPicker=get;window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close();};window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text()});
    await page.goto('http://127.0.0.1:'+server.address().port+route);
    await page.locator('#ds65-workflow-nav').waitFor({timeout:60000});
    assert.match(await page.title(),/Build 80/);assert.equal(await page.locator('#ds-build-label').textContent(),'CP042 · Build 80');
    const nav=page.locator('[data-ds46-feature="filtermask"]');
    assert(await nav.isDisabled(),'Certification remains mandatory');
    const csv='GEO,VALUE,DATE,NOTE\nHalifax,10,2023.01.01.00.00.00.000,UNK\nDartmouth,20,2023.01.02.00.00.00.000,\nHALIFAX,30,2023.01.03.00.00.00.000,TXT\nBedford,40,2023.01.04.00.00.00.000,Other\n';
    await page.evaluate(s=>qaPut('CrimeFixture.csv',s),csv);
    // Register the larger test input before certification so the governed
    // Suitcase inventory sees it without any new certification or refresh.

    await page.locator('#chooseSuitcase').click();await page.locator('#cp040Purpose').fill('Build 80 disposable governed mask acceptance');await page.locator('#ds47Certifier').fill('Analyst001');await page.locator('#cp040Certify').click();
    await page.waitForFunction(()=>!document.querySelector('[data-ds46-feature="select"]').disabled,{},{timeout:60000});
    if(!await page.locator('#ds65-feature-explorer').evaluate(x=>x.open))await page.locator('#ds65-features-nav').click();
    if(!await page.locator('#ds69-filtering-group').evaluate(x=>x.open))await page.locator('#ds69-filtering-group > summary').click();
    await nav.click();const id=n=>page.locator('#ds72-'+n);const mat=n=>page.locator('#ds71-'+n);
    assert.equal(await id('name').inputValue(),'Create Filter Mask');assert(await id('run').isDisabled());assert(await id('view').isDisabled());assert(await id('export').isDisabled());assert(!await id('preview-result').isVisible(),'No result shortcut before execution');
    const usage=id('usage-notes');assert(await usage.isVisible());assert.equal(await usage.locator('h3').textContent(),'Usage Notes');assert.equal(await usage.locator('input,textarea,select,button,[contenteditable]').count(),0);
    assert.match(await usage.innerText(),/does not delete rows, change column values or modify the original source/);assert(await usage.evaluate(n=>n.compareDocumentPosition(document.getElementById('ds72-comments'))&Node.DOCUMENT_POSITION_FOLLOWING));assert(await usage.evaluate(n=>n.scrollWidth<=n.clientWidth+1&&getComputedStyle(n.querySelector('h3')).color===getComputedStyle(n).getPropertyValue('--purple').trim()||n.scrollWidth<=n.clientWidth+1));
    assert(!await page.locator('#ds46-master').isVisible());assert(!await page.locator('#viewstatus').isVisible());assert.equal(await page.locator('#ds32Steps').count(),0);assert.equal(await page.locator('.workhead #dsWorkspaceExport').count(),0);
    await page.locator('[data-ds46-feature="select"]').click();await mat('source').selectOption('CrimeFixture.csv');await page.waitForFunction(()=>document.getElementById('ds71-all')&&!document.getElementById('ds71-all').disabled,{},{timeout:60000});
    await mat('all').click();await mat('run').click();await page.waitForFunction(()=>document.getElementById('ds71-execution')?.textContent.includes('Receipt:'),{},{timeout:120000});

    await nav.click();await id('store').selectOption({label:'CrimeFixture.csv'});
    assert(await id('method-condition').isChecked());await id('method-sample').check();
    await page.waitForFunction(()=>document.getElementById('ds72-population')?.textContent==='4',{},{timeout:30000});
    for(const key of ['column','mode','operator','whitespace','a','case'])assert.equal(await id(key).count(),0,key);
    assert.equal(await id('alias').inputValue(),'Random_Sample_Mask');
    assert(await id('run').isDisabled());await id('seed').fill("  T’ést's seed  ");
    for(const bad of ['0','5','1.5','-1','01','']){await id('sample-size').fill(bad);assert(await id('run').isDisabled(),bad);}
    await id('sample-size').fill('3');await id('seed').fill('   ');assert(await id('run').isDisabled());await id('seed').fill("  T’ést's seed  ");
    assert(!await id('run').isDisabled());
    await id('view').click();const script=await id('workflow-text').textContent();
    assert.match(script,/SAMPLE ROWS 3 SEED '  T’ést''s seed  ' USING 'DS_SAMPLE_V1' AS 'Random_Sample_Mask';/);await id('close-viewer').click();
    const original=await page.evaluate(()=>qaRead('CrimeFixture.csv'));const before=await page.evaluate(()=>qaFiles());
    let previousReceipt=null;
    async function execute(alias,size){
      await id('alias').fill(alias);await id('sample-size').fill(String(size));await id('run').click();
      // Changing an already retained Work Order requires an explicit choice.
      // Keep the name fixed to exercise the governed versioning boundary.
      if(previousReceipt){
        const confirmation=page.getByRole('dialog',{name:'Update existing Work Order?'});
        await confirmation.waitFor({timeout:15000});
        await confirmation.getByRole('button',{name:'Save and Run',exact:true}).click();
      }
      await page.waitForFunction(()=>document.getElementById('ds72-execution')?.textContent.includes('Executed; Receipt:')&&!document.getElementById('ds72-run').disabled,{},{timeout:120000});
      const receiptName=(await id('execution').textContent()).split('Receipt: ')[1];assert.notEqual(receiptName,previousReceipt);previousReceipt=receiptName;
      const receipt=await page.evaluate(n=>qaRead(n),receiptName);
      assert.match(receipt,/MASK_POLICY: DS_SAMPLE_V1/);assert.match(receipt,new RegExp('SAMPLE_SIZE: '+size+'(?:\n|$)'));assert.match(receipt,new RegExp('MATCHED_ROWS: '+size+'(?:\n|$)'));assert.match(receipt,/ORIGINAL_SOURCE_BYTES_READ: 0/);
      const fn=JSON.parse(/^PUBLISHED_MSK_FILENAME: (.+)$/m.exec(receipt)[1]);const content=(await page.evaluate(n=>qaRead(n),fn)).replace(/^\uFEFF/,'');
      const bits=content.trim().split('\n').slice(1).map(Number);assert.equal(bits.length,4);assert.equal(bits.reduce((a,b)=>a+b,0),size);assert(bits.every(x=>x===0||x===1));return bits;
    }
    const a=await execute('Random_Sample_Mask',3),b=await execute('Repeat',3),one=await execute('One',1),all=await execute('All',4);
    assert.deepEqual(a,b);assert(one.every((bit,i)=>!bit||a[i]));assert.deepEqual(all,[1,1,1,1]);
    assert(await id('preview-result').isEnabled());await id('preview-result').click();
    await page.locator('#ds34Grid').waitFor({timeout:30000});
    assert.deepEqual((await page.locator('#ds34Grid th').allTextContents()).map(v=>v.trim()),['Row Number','All (mask)']);
    assert.deepEqual(await page.locator('#ds34Grid tbody tr').evaluateAll(rs=>rs.map(r=>Array.from(r.querySelectorAll('td')).map(c=>c.textContent.trim()))),[['0','1'],['1','1'],['2','1'],['3','1']]);
    await page.waitForFunction(()=>document.getElementById('ds72-return-work-order')&&!document.getElementById('ds72-return-work-order').disabled,{},{timeout:30000});
    await page.locator('#ds72-return-work-order').click();await id('method-condition').check();assert(await id('column').isVisible());assert(await id('mode').isVisible());
    const after=await page.evaluate(()=>qaFiles());assert.equal(after.filter(n=>n.startsWith('__DS__SRID__')).length,before.filter(n=>n.startsWith('__DS__SRID__')).length);assert.equal(after.filter(n=>n.startsWith('__DS__COLM__')).length,before.filter(n=>n.startsWith('__DS__COLM__')).length);assert.equal(await page.evaluate(()=>qaRead('CrimeFixture.csv')),original);assert.deepEqual(errors,[]);
    console.log('PASS: '+width+'px random method, valid seed/size, exact duplicate-free masks, repeated seed, nested/full sample, Work Order update confirmation, distinct Receipts, exact preview, original artifacts unchanged, column condition restored');
    // A random MASK is a normal Store mask. Consume two sampled masks in
    // Combine Filter Masks and export the exact selected original records.
    const compose=`REQUIRES
    STORE 'CrimeFixture.csv';
BEGIN
    EXECUTE 'Sample compatibility';
END;
MASTER WORK ORDER 'Sample compatibility';
BEGIN
    EXECUTE 'Combine sample masks';
    EXECUTE 'Export sample rows';
END;
WORK ORDER 'Combine sample masks';
BEGIN
    USE STORE 'CrimeFixture.csv';
    COMBINE MASKS ('Random_Sample_Mask' AND 'All') AS 'Combined_Sample';
END;
WORK ORDER 'Export sample rows';
BEGIN
    USE STORE 'CrimeFixture.csv';
    KEEP ALL SOURCE COLUMNS;
    APPLY MASKS 'Combined_Sample';
    OUTPUT 'Sampled.csv';
    BUILD CSV;
END;
`;
    await page.locator('#ds65-workflow-nav').click();
    await page.locator('#ds30-file').setInputFiles({name:'Sample_Compatibility.dsworkflow',mimeType:'text/plain',buffer:Buffer.from(compose)});
    await page.waitForFunction(()=>!document.getElementById('ds30-run').hidden&&!document.getElementById('ds30-run').disabled,{},{timeout:60000});await page.locator('#ds30-run').click();
    await page.waitForFunction(()=>['completed','failed','stopped','cancelled'].includes(document.getElementById('ds69-monitor').dataset.state)&&!document.getElementById('ds30-unload').disabled,{},{timeout:120000});
    assert.equal(await page.locator('#ds69-monitor').getAttribute('data-state'),'completed');
    const sourceRows=original.trimEnd().split('\n'),expected=[sourceRows[0],...sourceRows.slice(1).filter((_,i)=>a[i])].join('\n')+'\n';
    assert.equal(await page.evaluate(()=>qaRead('Sampled.csv')),expected);assert.equal(await page.evaluate(()=>qaRead('CrimeFixture.csv')),original);assert.deepEqual(errors,[]);
    console.log('PASS: '+width+'px sampled masks consumed by Combine Filter Masks and full-source Build CSV; exact source records in original order');
   }finally{await context.close();}
  }
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
