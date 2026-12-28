const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),qa=path.join(root,'qa-results76-preview');fs.mkdirSync(qa,{recursive:true});
const route='/candidate/cp042-build76-fingerprint-navigation/';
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
    await page.addInitScript(()=>{let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle('Build72 disposable',{create:true});if(!folder.queryPermission)Object.defineProperty(folder,'queryPermission',{value:async()=> 'granted'});if(!folder.requestPermission)Object.defineProperty(folder,'requestPermission',{value:async()=> 'granted'});}return folder;};window.showDirectoryPicker=get;window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close();};window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text()});
    await page.goto('http://127.0.0.1:'+server.address().port+route);
    await page.locator('#ds65-workflow-nav').waitFor({timeout:60000});
    assert.match(await page.title(),/Build 76/);assert.equal(await page.locator('#ds-build-label').textContent(),'CP042 · Build 76');
    const nav=page.locator('[data-ds46-feature="filtermask"]');
    assert(await nav.isDisabled(),'Certification remains mandatory');
    const csv='GEO,VALUE,DATE,NOTE\nHalifax,10,2023.01.01.00.00.00.000,UNK\nDartmouth,20,2023.01.02.00.00.00.000,\nHALIFAX,30,2023.01.03.00.00.00.000,TXT\nBedford,40,2023.01.04.00.00.00.000,Other\n';
    await page.evaluate(s=>qaPut('CrimeFixture.csv',s),csv);
    // Register the larger test input before certification so the governed
    // Suitcase inventory sees it without any new certification or refresh.
    if(width===1440)await page.evaluate(()=>qaPut('LargeFixture.csv','GEO\n'+('Halifax'+'x'.repeat(120)+'\n').repeat(220000)));
    await page.locator('#chooseSuitcase').click();await page.locator('#cp040Purpose').fill('Build 76 disposable governed mask acceptance');await page.locator('#ds47Certifier').fill('Analyst001');await page.locator('#cp040Certify').click();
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
    const before=await page.evaluate(()=>qaFiles());
    await nav.click();assert.equal(await id('name').inputValue(),'Create Filter Mask');await id('store').selectOption({label:'CrimeFixture.csv'});const col=label=>id('column').selectOption({label});
    await col('GEO');assert.equal(await id('alias').inputValue(),'GEO_Mask');assert.equal(await id('mode').inputValue(),'TEXT');assert.equal(await id('operator').inputValue(),'EQUALS');assert.equal(await id('whitespace').inputValue(),'preserve');assert(!await id('case').isChecked());
    await id('name').fill('Halifax selection');await id('comments').fill('Reusable row selection');await id('a').fill('Halifax');
    await page.waitForFunction(()=>document.getElementById('ds72-configuration').textContent==='Configuration valid',{},{timeout:30000});
    await id('view').click();const shown=await id('workflow-text').textContent();assert.match(shown,/Halifax selection/);assert.match(shown,/FILTER TEXT COLUMN 'GEO' EQUALS 'Halifax' CASE INSENSITIVE AS 'GEO_Mask' WHITESPACE PRESERVE/);assert(await id('workflow-text').locator('.ds30-token-string').count());await id('copy').click();await page.waitForFunction(()=>document.getElementById('ds72-copy-status').textContent==='Workflow copied.');assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),shown);await id('close-viewer').click();
    const getExport=async()=>{const dl=page.waitForEvent('download');await id('export').click();return fs.readFileSync(await(await dl).path(),'utf8')};
    assert.equal(await getExport(),shown);assert(!shown.includes('Filter masks identify rows'));assert.deepEqual(await page.evaluate(()=>qaFiles()),before);
    // Mode-specific controls and Rust literal/range validation, without execution.
    await col('VALUE');assert.equal(await id('alias').inputValue(),'VALUE_Mask');await id('mode').selectOption('NUMERIC');assert.equal(await id('case').count(),0);await id('operator').selectOption('BETWEEN');await id('a').fill('not numeric');await id('b').fill('30');assert(await id('export').isDisabled());await id('a').fill('40');assert(await id('export').isDisabled());await id('a').fill('10');assert(await id('export').isEnabled());assert.match(await getExport(),/FILTER NUMERIC COLUMN 'VALUE' BETWEEN '10' AND '30'/);
    await col('DATE');await id('mode').selectOption('DATETIME');await id('a-date').fill('2023-01-02');assert.equal(await id('operator').inputValue(),'BETWEEN');assert.equal(await id('a').inputValue(),'2023.01.02.00.00.00.000');assert.equal(await id('b').inputValue(),'2023.01.02.23.59.59.999');assert(await id('export').isEnabled());
    await col('NOTE');await id('mode').selectOption('BLANK');assert.equal(await id('a').count(),0);assert(await id('export').isEnabled());await id('mode').selectOption('EXCEPTION');assert.equal(await id('a').count(),0);await id('code-UNK').uncheck();assert(await id('export').isDisabled());await id('code-TXT').check();assert(await id('export').isEnabled());assert.match(await getExport(),/FILTER EXCEPTION COLUMN 'NOTE' IS_CODE 'TXT'/);
    assert.deepEqual(await page.evaluate(()=>qaFiles()),before);
    await col('GEO');await id('mode').selectOption('TEXT');await id('a').fill('Halifax');await id('alias').fill('GEO');assert(await id('run').isDisabled());assert(await id('alias-notice').isVisible());await id('alias').fill('GEO_Mask');assert(await id('run').isEnabled());assert(!await id('alias-notice').isVisible());
    await page.screenshot({path:path.join(qa,'editor-'+width+'.png'),fullPage:true});
    await page.evaluate(()=>{window.qaProgress=[];const watch=()=>{const m=document.getElementById('ds72-direct-monitor'),b=document.getElementById('ds72-direct-bar');if(m&&b){const x={state:m.dataset.state,phase:document.getElementById('ds72-direct-stage').textContent,measured:b.hasAttribute('value'),done:b.value,total:b.max,hidden:b.hidden};if(JSON.stringify(x)!==JSON.stringify(qaProgress.at(-1)))qaProgress.push(x)}};new MutationObserver(watch).observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});});
    await id('run').click();
    await page.waitForFunction(()=>document.getElementById('ds72-execution')?.textContent.startsWith('Executed; Receipt:'),{},{timeout:120000});
    assert.equal(await id('direct-monitor').getAttribute('data-state'),'completed');assert(!await id('direct-bar').isVisible());assert.match(await id('direct-time').innerText(),/Elapsed time: \d\d:\d\d:\d\d/);assert((await page.evaluate(()=>qaProgress)).some(x=>x.state==='running'&&!x.measured&&!x.hidden),'Indeterminate progress during preflight');assert((await page.evaluate(()=>qaProgress)).some(x=>x.phase.includes('Retaining execution Receipt')),'Receipt publication is distinct');
    const first=await page.evaluate(()=>qaFiles()),newFiles=first.filter(n=>!before.includes(n)),receipt=newFiles.find(n=>n.startsWith('__DS__RCPT__'));assert(receipt);assert.equal(newFiles.filter(n=>n.startsWith('__DS__MASK__')).length,1);assert.equal(newFiles.filter(n=>n.startsWith('__DS__SRID__')||n.startsWith('__DS__COLM__')).length,0);assert(before.every(n=>first.includes(n)));assert.equal(await page.evaluate(()=>qaRead('CrimeFixture.csv')),csv);
    const receiptText=await page.evaluate(n=>qaRead(n),receipt);assert.match(receiptText,/RESULT: SUCCESS/);assert.match(receiptText,/ROWS_PROCESSED: 4/);assert.match(receiptText,/MATCHED_ROWS: 2/);assert.match(receiptText,/NONMATCHED_ROWS: 2/);
    // Preview Result opens the native read-only workspace and runs the first
    // page automatically. Check exact row identities AND both matching and
    // nonmatching original values; no governed files are written.
    let checkedReturnStyle=false;await watchReturnDisabled(page);
    const checkPreview=async(expected,files,name,comments,receiptName,sourceDraft)=>{
      assert(await id('preview-result').isEnabled());await id('preview-result').click();
      await page.locator('#ds34Grid').waitFor({timeout:120000});
      await page.waitForFunction(()=>!document.getElementById('ds72-return-work-order')?.disabled&&!!document.getElementById('ds72-return-work-order'),{},{timeout:60000});
      assert.equal(await page.locator('#heading').innerText(),'Preview Data');
      assert.equal(await page.locator('#ds34Map option:checked').textContent(),'CrimeFixture.csv');
      assert.equal(await page.locator('#ds34Expr').inputValue(),'','No filter: show matching and nonmatching rows');
      assert.deepEqual((await page.locator('#ds34Grid th').allTextContents()).map(x=>x.trim()),['Row Number','GEO','GEO_Mask (mask)']);
      const rows=await page.locator('#ds34Grid tbody tr').evaluateAll(rs=>rs.map(r=>Array.from(r.querySelectorAll('td')).map(c=>c.textContent.trim())));
      assert.deepEqual(rows,expected);
      assert.equal(await page.locator('[data-ds34-col]:checked').count(),2);
      assert.deepEqual(await page.evaluate(()=>qaFiles()),files,'Result preview writes no files or Receipts');
      if(!checkedReturnStyle){
        await assertReturnStyle(page,'ds72-return-work-order','Return to Work Order');
        await page.screenshot({path:path.join(qa,'return-work-order-teal-'+width+'.png')});
        await page.keyboard.press('Enter');checkedReturnStyle=true;
      }else await id('return-work-order').click();
      
      assert.equal(await page.locator('#heading').innerText(),'Create Filter Mask');
      assert.equal(await id('name').inputValue(),name);assert.equal(await id('comments').inputValue(),comments);
      assert.equal(await id('column option:checked').textContent(),sourceDraft||'GEO');
      assert.match(await id('execution').innerText(),new RegExp(receiptName));
      assert.deepEqual(await page.evaluate(()=>qaFiles()),files);
      assert(await id('preview-result').isVisible());
    };
    const insensitive=[['0','Halifax','1'],['1','Dartmouth','0'],['2','HALIFAX','1'],['3','Bedford','0']];
    const sensitive=[['0','Halifax','1'],['1','Dartmouth','0'],['2','HALIFAX','0'],['3','Bedford','0']];
    await checkPreview(insensitive,first,'Halifax selection','Reusable row selection',receipt);
    assert.equal(await id('a').inputValue(),'Halifax');assert.equal(await id('alias').inputValue(),'GEO_Mask');assert(!await id('case').isChecked());
    // A different unexecuted column must not replace the executed input.
    await col('VALUE');await id('comments').fill('Draft change after successful execution');
    await checkPreview(insensitive,first,'Halifax selection','Draft change after successful execution',receipt,'VALUE');
    assert.match(await id('execution').innerText(),/Previous configuration executed/);
    await col('GEO');await id('comments').fill('Reusable row selection');
    assert.match(await id('alias-notice').innerText(),/already exists.*previous version will remain in history/);
    await id('name').fill('Halifax case-sensitive selection');await id('case').check();assert.match(await id('execution').innerText(),/Previous configuration executed/);
    await id('run').click();await page.waitForFunction(()=>document.getElementById('ds32Status')?.textContent.includes('MASK update cancelled'),{},{timeout:120000});assert.deepEqual(await page.evaluate(()=>qaFiles()),first);assert(confirms.some(t=>t.includes('Update the existing MASK alias')));
    await checkPreview(insensitive,first,'Halifax case-sensitive selection','Reusable row selection',receipt);assert(await id('case').isChecked(),'Returning preserves the unexecuted change');
    acceptExisting=true;await id('run').click();await page.waitForFunction(()=>document.getElementById('ds72-execution')?.textContent.startsWith('Executed; Receipt:'),{},{timeout:120000});const next=await page.evaluate(()=>qaFiles());assert(first.every(n=>next.includes(n)));const second=next.filter(n=>!first.includes(n)),receipt2=second.find(n=>n.startsWith('__DS__RCPT__'));assert(receipt2);assert.equal(second.filter(n=>n.startsWith('__DS__MASK__')).length,1);const text2=await page.evaluate(n=>qaRead(n),receipt2);assert.match(text2,/MATCHED_ROWS: 1/);assert.match(text2,/SUPERSEDES_MASK: "__DS__MASK__/);
    await checkPreview(sensitive,next,'Halifax case-sensitive selection','Reusable row selection',receipt2);
    const management=page.locator('#ds65-management-group');if(!await management.evaluate(x=>x.open))await management.locator(':scope > summary').click();
    assert(await page.locator('#ds34Nav').isDisabled(),'Independent manual Preview Data awaits UI audit');assert.equal(await id('return-work-order').count(),0,'Returning from result preview clears its contextual shortcut');await nav.click();
    // Same canonical configuration can be imported as an idle workflow and executed.
    await id('alias').fill('Halifax_Imported');await id('name').fill('Imported mask parity');const exported=await getExport();assert.deepEqual(await page.evaluate(()=>qaFiles()),next);
    await page.locator('#ds65-workflow-nav').click();await page.locator('#ds30-file').setInputFiles({name:'Mask.dsworkflow',mimeType:'text/plain',buffer:Buffer.from(exported)});
    await page.waitForFunction(()=>document.getElementById('ds30-drop').textContent.includes('Workflow syntax valid'),{},{timeout:60000});
    await nav.click();assert.equal(await id('alias').inputValue(),'Halifax_Imported');assert.equal(await id('name').inputValue(),'Imported mask parity');assert(await id('run').isEnabled());assert.deepEqual(await page.evaluate(()=>qaFiles()),next);
    await page.locator('#ds65-workflow-nav').click();await page.locator('#ds30-run').click();await page.waitForFunction(()=>document.getElementById('ds69-monitor')?.dataset.state==='completed',{},{timeout:120000});
    const final=await page.evaluate(()=>qaFiles());const finalReceipt=final.filter(n=>!next.includes(n)).find(n=>n.startsWith('__DS__RCPT__'));assert(finalReceipt);assert.match(await page.evaluate(n=>qaRead(n),finalReceipt),/MATCHED_ROWS: 1/);
    const singleTable=page.locator('#ds72-results-table');assert(await singleTable.isVisible());assert.deepEqual(await singleTable.locator('thead th').allTextContents(),['Work Order','Status','Elapsed time','Consoles','Preview Result']);assert.equal(await singleTable.locator('tbody .ds72-results-name').innerText(),'Imported mask parity');assert.equal(await singleTable.locator('tbody .ds72-results-state').innerText(),'Completed');assert.match(await singleTable.locator('tbody .ds72-results-elapsed').innerText(),/^\d\d:\d\d:\d\d$/);assert(await singleTable.getByRole('button',{name:'Consoles for Imported mask parity',exact:true}).isVisible());
    await page.locator('#ds72-single-preview').click();await page.locator('#ds34Grid').waitFor({timeout:120000});await page.waitForFunction(()=>{const b=document.getElementById('ds72-return-workflow-results');return b&&!b.disabled},{},{timeout:60000});
    assert.deepEqual((await page.locator('#ds34Grid th').allTextContents()).map(x=>x.trim()),['Row Number','GEO','Halifax_Imported (mask)']);assert.deepEqual(await page.locator('#ds34Grid tbody tr').evaluateAll(rs=>rs.map(r=>Array.from(r.querySelectorAll('td')).map(c=>c.textContent.trim()))),sensitive);
    assert.deepEqual(await page.evaluate(()=>qaFiles()),final);
    await assertReturnStyle(page,'ds72-return-workflow-results','Return to Workflow Results');
    await page.screenshot({path:path.join(qa,'return-workflow-results-teal-'+width+'.png')});
    await page.keyboard.press('Enter');assert.equal(await page.locator('#ds69-monitor').getAttribute('data-state'),'completed');assert.deepEqual(await page.evaluate(()=>qaFiles()),final);

    await nav.click();assert(await id('preview-result').isEnabled(),'Unrelated Store successor preserves the executed mask');
    await id('name').fill('Imported supersession');await id('alias').fill('GEO_Mask');await id('case').uncheck();const replace=await getExport();
    await page.locator('#ds65-workflow-nav').click();await page.locator('#ds30-unload').click();await page.locator('#ds30-file').setInputFiles({name:'Supersede.dsworkflow',mimeType:'text/plain',buffer:Buffer.from(replace)});
    await page.waitForFunction(()=>document.getElementById('ds30-drop').textContent.includes('Workflow syntax valid'),{},{timeout:60000});await page.locator('#ds30-run').click();await page.waitForFunction(()=>document.getElementById('ds69-monitor')?.dataset.state==='completed'&&!document.getElementById('ds30-unload').disabled,{},{timeout:120000});
    await nav.click();assert(await id('preview-result').isVisible());assert(await id('preview-result').isDisabled());assert.match(await id('preview-note').innerText(),/no longer current.*No newer version will be substituted/);
    if(width===1440){
      await page.locator('#ds65-workflow-nav').click();await page.locator('#ds30-unload').click();
      await page.locator('[data-ds46-feature="select"]').click();await mat('source').selectOption('LargeFixture.csv');await mat('name').fill('Large fixture materialization');await page.waitForFunction(()=>document.getElementById('ds71-all')&&!document.getElementById('ds71-all').disabled,{},{timeout:60000});await mat('all').click();await mat('run').click();await page.waitForFunction(()=>document.getElementById('ds71-execution')?.textContent.startsWith('Executed; Receipt:'),{},{timeout:120000});
      assert(await page.locator('#ds72-materialization-preview').isEnabled());await page.locator('#ds72-materialization-preview').click();await page.locator('#ds34Grid').waitFor({timeout:120000});await page.waitForFunction(()=>{const b=document.getElementById('ds72-return-work-order');return b&&!b.disabled},{},{timeout:60000});assert.deepEqual((await page.locator('#ds34Grid th').allTextContents()).map(x=>x.trim()),['Row Number','GEO']);await page.locator('#ds72-return-work-order').click();
      await nav.click();await id('store').selectOption({label:'LargeFixture.csv'});await col('GEO');await id('name').fill('Large fixture mask');await id('mode').selectOption('TEXT');await id('operator').selectOption('STARTS_WITH');await id('a').fill('Halifax');await id('alias').fill('Large_Mask');
      await page.evaluate(()=>{qaProgress.length=0;const orig=Blob.prototype.arrayBuffer;Blob.prototype.arrayBuffer=async function(){if(this.size>=1024*1024)await new Promise(r=>setTimeout(r,150));return orig.call(this)}});
      await id('run').click();await page.waitForFunction(()=>document.getElementById('ds72-execution')?.textContent.startsWith('Executed; Receipt:'),{},{timeout:180000});
      const track=await page.evaluate(()=>qaProgress);assert(track.some(x=>x.phase==='Processing rows'&&x.measured&&x.total===220000&&x.done>0&&x.done<=x.total),'Real bounded engine row counts reached the progress bar: '+JSON.stringify(track));assert(track.some(x=>x.phase==='Publishing verified output'));assert(track.some(x=>x.phase==='Retaining execution Receipt'));assert.equal(await id('direct-monitor').getAttribute('data-state'),'completed');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS '+width+': direct certified editor, themed read-only guidance, five comparison modes, Rust validation, name/comments, default and collision warning, no writes during authoring, copy/export parity, retained source and row identities, successful mask receipts, cancel/confirm supersession, imported workflow parity, exact read-only result preview, return with draft and Receipt preserved, and stale result refusal.');
   }catch(e){await page.screenshot({path:path.join(qa,'failure-'+width+'.png'),fullPage:true}).catch(()=>{});console.error('Failure at width',width,await page.locator('#ds72-configuration').textContent().catch(()=>''),await page.locator('#ds32Status').textContent().catch(()=>''));throw e}finally{await context.close()}
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
