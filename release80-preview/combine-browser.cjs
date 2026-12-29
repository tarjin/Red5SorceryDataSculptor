const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
global.ds32MaskCore=()=>require('../app/build66/mask-core.js');
const core=require('../candidate/cp042-build80-random-sampling/workflow-core.js');
const root=process.cwd(),qa=path.join(root,'qa-results80-preview');fs.mkdirSync(qa,{recursive:true});
const route='/candidate/cp042-build80-random-sampling/';
const cols=['A','B','C','D','E'],aliases=cols.map(x=>x+'_Mask');
const rows=Array.from({length:32},(_,i)=>cols.map((_,j)=>(i>>(4-j))&1));
const csv=cols.join(',')+'\n'+rows.map(x=>x.join(',')).join('\n')+'\n';
const result=rows.map(([a,b,c,d,e])=>Number(((a&b)|c)&(1-d))^e);
const maskText=bits=>'MSK\n'+bits.join('\n')+'\n'; // File.text strips the UTF-8 BOM.
const make=(master,jobs)=>core.serialize({main:[master],procedures:[{name:master,calls:jobs.map(j=>j.name)}],subprocedures:jobs});
const newjob=(name,output,chain)=>({name,mask:true,mode:'COMBINE',column:chain.masks[0],other:chain.masks[1],op:chain.operators[0],store:'Fixture.csv',output,a:'',b:'',sensitive:false,codes:[],chain,notes:'Ordered test'});
const chain={masks:aliases,operators:['AND','OR','AND_NOT','XOR']};
(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [1440,1024]){
  const context=await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write']}),page=await context.newPage(),errors=[],dialogs=[];
  let acceptUpdates=false;page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});page.on('dialog',d=>{dialogs.push(d.message());return d.type()==='confirm'&&!acceptUpdates?d.dismiss():d.accept()});
  try{
   await page.addInitScript(()=>{let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle('Build75 disposable',{create:true});if(!folder.queryPermission)Object.defineProperty(folder,'queryPermission',{value:async()=> 'granted'});if(!folder.requestPermission)Object.defineProperty(folder,'requestPermission',{value:async()=> 'granted'});}return folder;};window.showDirectoryPicker=get;window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close();};window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text();window.qaBytes=async n=>Array.from(new Uint8Array(await(await(await(await get()).getFileHandle(n)).getFile()).arrayBuffer()));});
   await page.goto('http://127.0.0.1:'+server.address().port+route);await page.locator('#ds65-workflow-nav').waitFor({timeout:60000});
   assert.match(await page.title(),/Build 80/);
   const filter=page.locator('[data-ds46-feature="filtermask"]'),combine=page.locator('[data-ds46-feature="combinemasks"]'),matnav=page.locator('[data-ds46-feature="select"]'),id=n=>page.locator('#ds72-'+n),mat=n=>page.locator('#ds71-'+n);
   console.log('START '+width);
   assert(await combine.isDisabled());
   await page.evaluate(s=>qaPut('Fixture.csv',s),csv);
   await page.locator('#chooseSuitcase').click();await page.locator('#cp040Purpose').fill('Build 80 disposable governed mask acceptance');await page.locator('#ds47Certifier').fill('Analyst001');await page.locator('#cp040Certify').click();
   await page.waitForFunction(()=>!document.querySelector('[data-ds46-feature="select"]').disabled,{},{timeout:60000});
   assert.equal(await page.locator('[data-ds73-pending]').count(),23);assert(await combine.isEnabled());
   if(!await page.locator('#ds65-feature-explorer').evaluate(x=>x.open))await page.locator('#ds65-features-nav').click();
   if(!await page.locator('#ds69-filtering-group').evaluate(x=>x.open))await page.locator('#ds69-filtering-group > summary').click();
   await matnav.click();await mat('source').selectOption('Fixture.csv');await page.waitForFunction(()=>document.getElementById('ds71-all')&&!document.getElementById('ds71-all').disabled,{},{timeout:60000});await mat('all').click();await mat('run').click();await page.waitForFunction(()=>document.getElementById('ds71-execution')?.textContent.includes('Receipt:'),{},{timeout:120000});
   console.log('Materialized '+width);
   // Create five exact masks using the existing qualified direct editor.
   await filter.click();await id('store').selectOption({label:'Fixture.csv'});
   for(const c of cols){
    await id('column').selectOption({label:c});await id('name').fill('Create '+c);await id('alias').fill(c+'_Mask');await id('a').fill('1');
    await id('run').click();await page.waitForFunction(()=>document.getElementById('ds72-direct-monitor')?.dataset.state==='completed',{},{timeout:120000});
   }
   const initial=await page.evaluate(()=>qaFiles());assert.equal(initial.filter(n=>n.startsWith('__DS__MASK__')).length,5);
   const originals=await page.evaluate(async files=>Object.fromEntries(await Promise.all(files.map(async n=>[n,await qaRead(n)]))),initial.filter(n=>/^(?:__DS__(?:MASK|SMAP|SRID|COLM)__|Fixture.csv)/.test(n)));
   console.log('Five source masks '+width);
   await combine.click();assert.equal(await page.locator('#heading').innerText(),'Combine Filter Masks');assert.equal(await id('name').inputValue(),'Combine Filter Masks');assert(await id('run').isDisabled());
   await id('store').selectOption({label:'Fixture.csv'});await id('mask-0').selectOption({label:aliases[0]});await id('mask-1').selectOption({label:aliases[1]});
   for(let i=2;i<5;i++){await id('add-mask').click();await id('mask-'+i).selectOption({label:aliases[i]});}
   assert(await id('add-mask').isEnabled());assert.equal(await page.locator('#ds75-operands select[id^="ds72-mask-"]').count(),5);
   for(let i=1;i<5;i++)await id('operator-'+i).selectOption(chain.operators[i-1]);
   await id('name').fill('Five-mask ordered selection');await id('alias').fill('Ordered_Result');await id('comments').fill('Left fold with four Boolean operators');
   const expr="(((('A_Mask' AND 'B_Mask') OR 'C_Mask') AND NOT 'D_Mask') XOR 'E_Mask')";
   assert.equal(await id('expression').innerText(),expr);
   await id('up-4').click();assert.match(await id('expression').innerText(),/AND NOT 'E_Mask'\) XOR 'D_Mask'/);await id('down-3').click();assert.equal(await id('expression').innerText(),expr);
   await id('remove-4').click();assert(await id('add-mask').isEnabled());await id('add-mask').click();await id('mask-4').selectOption({label:'E_Mask'});await id('operator-4').selectOption('XOR');assert.equal(await id('expression').innerText(),expr);
   assert.equal(await id('alias').inputValue(),'Ordered_Result');
   await id('composition').selectOption('unary');assert.equal(await page.locator('#ds75-operands select[id^="ds72-mask-"]').count(),1);assert.match(await id('expression').innerText(),/^\(NOT 'A_Mask'\)$/);
   await id('composition').selectOption('binary');assert.equal(await id('expression').innerText(),expr);
   await id('view').click();const shown=await id('workflow-text').textContent();assert.match(shown,/COMBINE MASKS \(\(\(\('A_Mask' AND 'B_Mask'\) OR 'C_Mask'\) AND_NOT 'D_Mask'\) XOR 'E_Mask'\) AS 'Ordered_Result'/);
   await id('copy').click();await page.waitForFunction(()=>document.getElementById('ds72-copy-status').textContent==='Workflow copied.');assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),shown);await id('close-viewer').click();
   const dl=page.waitForEvent('download');await id('export').click();assert.equal(fs.readFileSync(await(await dl).path(),'utf8'),shown);assert.deepEqual(await page.evaluate(()=>qaFiles()),initial);
   assert(await page.locator('#ds72-editor').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'editor fits viewport');
   await page.screenshot({path:path.join(qa,'editor-'+width+'.png'),fullPage:true});
   const checkRun=async(before,bits,expectedInputs)=>{
    const after=await page.evaluate(()=>qaFiles()),added=after.filter(n=>!before.includes(n)),mask=added.find(n=>n.startsWith('__DS__MASK__')),receipt=added.find(n=>n.startsWith('__DS__RCPT__'));
    assert(mask&&receipt);assert.equal(added.filter(n=>n.startsWith('__DS__MASK__')).length,1);assert.equal(added.filter(n=>n.startsWith('__DS__SMAP__')).length,2,'one registry SMAP and one Store successor SMAP');assert(!added.some(n=>/^__DS__(?:SRID|COLM|SCRT)__/.test(n)));
    const actual=await page.evaluate(n=>qaBytes(n),mask);assert.deepEqual(actual,[239,187,191,...Buffer.from(maskText(bits))]);
    const text=await page.evaluate(n=>qaRead(n),receipt);assert.match(text,/RESULT: SUCCESS/);assert.match(text,new RegExp('INPUT_COUNT: '+expectedInputs));assert.match(text,new RegExp('ROWS_PROCESSED: '+bits.length));assert.match(text,new RegExp('MATCHED_ROWS: '+bits.reduce((a,b)=>a+b,0)));assert.match(text,new RegExp('NONMATCHED_ROWS: '+bits.filter(x=>!x).length));
    if(expectedInputs>2){assert.match(text,/ORDERED_LEFT_FOLD_V1/);assert.match(text,/"operators":\["AND","OR","AND_NOT","XOR"\]/);const work=JSON.parse(/^WORK_ORDER_FILENAME: (.+)$/m.exec(text)[1]);const wt=await page.evaluate(n=>qaRead(n),work);const physical=JSON.parse(/^PREDICATE (.+)$/m.exec(wt)[1]).chain;assert.equal(physical.masks.length,5);assert.deepEqual(physical.operators,chain.operators);for(let i=0;i<5;i++)assert.equal(JSON.parse(new RegExp('^INPUT_'+(i+1)+': (.+)$','m').exec(text)[1]),physical.masks[i]);}
    for(const [n,c] of Object.entries(originals))assert.equal(await page.evaluate(n=>qaRead(n),n),c,'original artifact unchanged '+n);
    return {after,receipt};
   };
   await id('run').click();await page.waitForFunction(()=>document.getElementById('ds72-direct-monitor')?.dataset.state==='completed',{},{timeout:120000});
   const success=await checkRun(initial,result,5);console.log('Five-mask data/receipt '+width);
   await page.waitForFunction(()=>{const b=document.getElementById('ds72-preview-result');return b&&!b.hidden&&!b.disabled},{},{timeout:60000});{await id('preview-result').click();await page.locator('#ds34Grid').waitFor({timeout:120000});await page.waitForFunction(()=>{const b=document.getElementById('ds72-return-work-order');return b&&!b.disabled},{},{timeout:60000});assert.deepEqual((await page.locator('#ds34Grid th').allTextContents()).map(x=>x.trim()),['Row Number',...aliases.map(a=>a+' (mask)'),'Ordered_Result (mask)']);const displayed=await page.locator('#ds34Grid tbody tr').evaluateAll(rs=>rs.map(r=>Array.from(r.querySelectorAll('td')).map(c=>c.textContent.trim())));assert.deepEqual(displayed,rows.map((r,i)=>[String(i),...r.map(String),String(result[i])]));await page.locator('#ds72-return-work-order').click();assert.equal(await id('expression').innerText(),expr);}
   // existing alias warning + refusal, no write.
   assert(await id('alias-notice').isVisible());await id('run').click();await page.waitForFunction(()=>document.getElementById('ds32Status')?.textContent.includes('MASK update cancelled'),{},{timeout:120000});assert.deepEqual(await page.evaluate(()=>qaFiles()),success.after);assert(dialogs.some(t=>t.includes('Update the existing MASK alias')));
   // Unary complement is still exactly one input, with the legacy syntax.
   await id('composition').selectOption('unary');await id('alias').fill('Not_A');await id('name').fill('Complement A');await id('run').click();await page.waitForFunction(()=>document.getElementById('ds72-direct-monitor')?.dataset.state==='completed',{},{timeout:120000});
   const unary=await checkRun(success.after,rows.map(r=>1-r[0]),1);
   // Imported five-mask workflow, same semantics, new output.
   await page.locator('#ds65-workflow-nav').click();const imported=shown.replace("AS 'Ordered_Result'","AS 'Imported_Result'");
   await page.locator('#ds30-file').setInputFiles({name:'Combine five.dsworkflow',mimeType:'text/plain',buffer:Buffer.from(imported)});
   await page.waitForFunction(()=>document.getElementById('ds30-drop').textContent.includes('Workflow syntax valid'),{},{timeout:60000});await page.locator('#ds30-run').click();
   await page.waitForFunction(()=>document.getElementById('ds69-monitor')?.dataset.state==='completed',{},{timeout:120000});const importedRun=await checkRun(unary.after,result,5);
   await page.locator('#ds30-unload').click();await combine.click();await id('composition').selectOption('binary');
   // Begin from the original five positions; extend to maximum progressive input count.
   await id('store').selectOption({label:'Fixture.csv'});
   // Change store through blank to reset the previous draft deterministically.
   await id('store').selectOption('');await id('store').selectOption({label:'Fixture.csv'});
   await id('mask-0').selectOption({label:aliases[0]});await id('mask-1').selectOption({label:aliases[1]});
   for(let i=2;i<32;i++){await id('add-mask').click();await id('mask-'+i).selectOption({label:aliases[i%5]});}
   assert(await id('add-mask').isDisabled());assert.equal(await page.locator('#ds75-operands select[id^="ds72-mask-"]').count(),32);
   await id('alias').fill('Maximum_Chain');await id('name').fill('Combine 32 operands');await id('view').click();
   const maximum=core.parse(await id('workflow-text').textContent()).jobs[0];assert.equal(maximum.chain.masks.length,32);assert.equal(maximum.chain.operators.length,31);await id('close-viewer').click();
   await id('run').click();await page.waitForFunction(()=>document.getElementById('ds72-direct-monitor')?.dataset.state==='completed',{},{timeout:120000});
   const after=await page.evaluate(()=>qaFiles()),added=after.filter(n=>!importedRun.after.includes(n)),mask=added.find(n=>n.startsWith('__DS__MASK__')),receipt=added.find(n=>n.startsWith('__DS__RCPT__'));
   assert(mask&&receipt);assert.equal(added.filter(n=>n.startsWith('__DS__MASK__')).length,1);assert.match(await page.evaluate(n=>qaRead(n),receipt),/INPUT_COUNT: 32/);assert.equal(await page.evaluate(n=>qaRead(n),mask),maskText(rows.map(r=>Number(r.every(Boolean)))));
   for(const [n,c] of Object.entries(originals))assert.equal(await page.evaluate(n=>qaRead(n),n),c);
   assert.deepEqual(errors,[]);console.log('PASS '+width+': direct and imported five-mask composition, unary, full 32-slot composition and cap, receipts, preview, refusal, byte preservation');
  }catch(e){await page.screenshot({path:path.join(qa,'failure-'+width+'.png'),fullPage:true}).catch(()=>{});console.error((await page.locator('body').innerText()).slice(-6500));throw e;}finally{await context.close()}
 }
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exit(1)});
