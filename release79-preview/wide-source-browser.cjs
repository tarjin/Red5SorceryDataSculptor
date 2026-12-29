const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
global.ds32MaskCore=()=>require('../app/build66/mask-core.js');global.ds33BuildCore=()=>require('../candidate/cp042-build46-work-order-navigation/build-csv-core.js');
const core=require('../candidate/cp042-build79-full-source-csv/workflow-core.js'),root=process.cwd(),qa=path.join(root,'qa-results79-preview');fs.mkdirSync(qa,{recursive:true});
const route='/candidate/cp042-build79-full-source-csv/';
const prep={name:'Materialize one of sixteen thousand columns',source:'VeryWide.csv',store:'Wide',columns:[{ordinal:1,alias:'Flag'}]};
const pred={name:'Select even rows',mask:true,mode:'TEXT',store:'Wide',column:'Flag',output:'Even',op:'EQUALS',a:'even',b:'',sensitive:false,whitespace:'preserve',codes:[]};
const build={name:'Filter all source columns',buildCsv:true,fullSource:true,store:'Wide',columns:[],expression:['MASK','Even'],output:'WideFiltered.csv',notes:'Analyst verifies source unchanged.'};
const make=(jobs)=>core.serialize({main:['Wide qualification'],procedures:[{name:'Wide qualification',calls:jobs.map(j=>j.name)}],subprocedures:jobs});
(async()=>{
 const server=http.createServer((req,res)=>{let p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){res.writeHead(404).end();return}res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});page.on('dialog',d=>d.accept());
 await page.addInitScript(()=>{
 let folder;const get=async()=>{if(!folder){folder=await(await navigator.storage.getDirectory()).getDirectoryHandle('Build79 wide disposable',{create:true});if(!folder.queryPermission)Object.defineProperty(folder,'queryPermission',{value:async()=> 'granted'});if(!folder.requestPermission)Object.defineProperty(folder,'requestPermission',{value:async()=> 'granted'})}return folder};
 window.showDirectoryPicker=get;
 window.qaPut=async(n,s)=>{const h=await(await get()).getFileHandle(n,{create:true}),w=await h.createWritable();await w.write(s);await w.close()};
 window.qaFiles=async()=>{const a=[];for await(const n of(await get()).keys())a.push(n);return a.sort()};
 window.qaRead=async n=>(await(await(await get()).getFileHandle(n)).getFile()).text();
 window.qaHash=async n=>{const b=await(await(await get()).getFileHandle(n)).getFile().then(f=>f.arrayBuffer());return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')};
 window.qaFixture=async()=>{
  const head='\uFEFFFlag,'+Array.from({length:16383},(_,i)=>'C'+(i+2)).join(',')+'\r\n';
  const rows=Array.from({length:500},(_,i)=>(i%2?'odd':'even')+','+'v,'.repeat(16381)+(i===2?'"quoted,\nvalue"':'x')+','+'"record ""'+i+'"""'+(i===499?'':'\r\n'));
  const source=head+rows.join(''),expected=head+rows.filter((_,i)=>i%2===0).join('');
  await qaPut('VeryWide.csv',source);
  const enc=new TextEncoder(),hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
  return {sourceBytes:enc.encode(source).length,expectedBytes:enc.encode(expected).length,sourceHash:await hash(source),expectedHash:await hash(expected)};
 };
 });
 try{
 await page.goto('http://127.0.0.1:'+server.address().port+route);await page.locator('#ds65-workflow-nav').waitFor({timeout:60000});
 const fixture=await page.evaluate(()=>qaFixture());await page.locator('#chooseSuitcase').click();await page.locator('#cp040Purpose').fill('Build 79 wide CSV acceptance');await page.locator('#ds47Certifier').fill('Analyst001');await page.locator('#cp040Certify').click();await page.waitForFunction(()=>!document.querySelector('[data-ds46-feature="buildcsv"]').disabled,{},{timeout:60000});
 await page.locator('#ds65-workflow-nav').click();await page.locator('#ds30-file').setInputFiles({name:'Wide.dsworkflow',mimeType:'text/plain',buffer:Buffer.from(make([prep,pred,build]))});
 await page.waitForFunction(()=>!document.getElementById('ds30-run').hidden&&!document.getElementById('ds30-run').disabled,{},{timeout:120000});
 const start=Date.now();await page.locator('#ds30-run').click();
 await page.waitForFunction(()=>['completed','failed','stopped','cancelled'].includes(document.getElementById('ds69-monitor').dataset.state)&&!document.getElementById('ds30-unload').disabled,{},{timeout:240000});
 assert.equal(await page.locator('#ds69-monitor').getAttribute('data-state'),'completed',await page.locator('body').innerText());
 const files=await page.evaluate(()=>qaFiles());assert(files.includes('WideFiltered.csv'));assert.equal(await page.evaluate(()=>qaHash('WideFiltered.csv')),fixture.expectedHash);assert.equal(await page.evaluate(()=>qaHash('VeryWide.csv')),fixture.sourceHash);
 assert.equal(files.filter(n=>n.startsWith('__DS__COLM__')).length,1);
 const receipts=await Promise.all(files.filter(n=>n.startsWith('__DS__RCPT__')).map(n=>page.evaluate(n=>qaRead(n),n)));const rc=receipts.find(t=>t.includes('OUTPUT_COLUMN_MODE: ALL_ORIGINAL_SOURCE_COLUMNS'));assert(rc);assert.match(rc,/RESULT: SUCCESS/);assert.match(rc,/ORIGINAL_SOURCE_WIDTH: 16384/);assert.match(rc,/ORIGINAL_SOURCE_BYTES_READ: \d+/);assert(rc.includes('SOURCE_INTEGRITY_POLICY: ANALYST_RESPONSIBILITY_NO_FINGERPRINT'));assert.deepEqual(errors,[]);
 await page.screenshot({path:path.join(qa,'wide-source.png'),fullPage:true});console.log('PASS 500 x 16384 logical rows/columns, 8,192,000 data cells, 250 output rows, one materialized COL, exact SHA-256 test-oracle output/source bytes, '+JSON.stringify(fixture)+', elapsed whole workflow ms '+(Date.now()-start));
 }catch(e){await page.screenshot({path:path.join(qa,'wide-source-failure.png'),fullPage:true}).catch(()=>{});console.error((await page.locator('body').innerText()).slice(-6000));throw e}
 finally{await context.close()}
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
