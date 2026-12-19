/* Real Chromium DOM and WASM; File System Access destination shim (native Edge folder permissions separately qualified). */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
(async()=>{
 const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){res.statusCode=404;res.end();return}res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'text/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  const files=new Map;function missing(){return new DOMException('Not found','NotFoundError')}
  const dir={name:'Test destination',async getFileHandle(name,{create=false}={}){if(!files.has(name)){if(!create)throw missing();let blob=new Blob;const h={name,async getFile(){return new File([blob],name)},async isSameEntry(o){return o===h},async createWritable(){const chunks=[];return {async write(b){chunks.push(new Uint8Array(b).slice())},async close(){blob=new Blob(chunks)},async abort(){}}}};files.set(name,h)}return files.get(name)},async removeEntry(name){if(!files.delete(name))throw missing()}};
  window.showDirectoryPicker=async()=>dir;
  window.readCsvTest=async name=>Array.from(new Uint8Array(await(await(await dir.getFileHandle(name)).getFile()).arrayBuffer()));
 });
 await page.goto('http://127.0.0.1:'+server.address().port+'/candidate/'+path.basename(__dirname)+'/',{waitUntil:'domcontentloaded'});
 await page.locator('#ds43-combine-utility').waitFor({timeout:30000});
 const raw=Buffer.from('\ufeffA,B\r\n"one\ntwo","é""x"\r\n,\r\nz,9');
 await page.locator('#ds42-source').setInputFiles({name:'a.csv',mimeType:'text/csv',buffer:raw});await page.locator('#ds42-rows').fill('2');await page.locator('#ds42-prefix').fill('part');await page.locator('#ds42-folder').click();await page.locator('#ds42-run').click();
 await page.waitForFunction(()=>document.getElementById('ds42-status').textContent.startsWith('Completed:'),{},{timeout:20000});
 const bytes=async n=>Buffer.from(await page.evaluate(n=>window.readCsvTest(n),n));
 const files=await Promise.all(['part_0002.csv','part_0001.csv'].map(async n=>({name:n,mimeType:'text/csv',buffer:await bytes(n)})));
 await page.locator('#ds43-files').setInputFiles(files);await page.locator('#ds43-manifest').setInputFiles({name:'part_split.manifest.json',mimeType:'application/json',buffer:await bytes('part_split.manifest.json')});
 await page.waitForFunction(()=>document.getElementById('ds43-manifest-status').textContent.includes('Manifest loaded'));await page.locator('#ds43-folder').click();await page.locator('#ds43-run').click();
 await page.waitForFunction(()=>document.getElementById('ds43-status').textContent.startsWith('Completed:'),{},{timeout:20000});assert.deepEqual(await bytes('combined.csv'),raw);
 const workflow=await page.locator('#ds43-script').textContent();assert.match(workflow,/COMBINE CSV FILES/);assert.match(workflow,/inputSha256/);
 await page.locator('#ds30-file').setInputFiles({name:'Combined.dsworkflow',mimeType:'text/plain',buffer:Buffer.from(workflow)});await page.waitForFunction(()=>document.getElementById('ds43-status').textContent.startsWith('Workflow loaded.'));
 assert.deepEqual(errors,[]);console.log('PASS: actual Chromium composed GUI, split/combine verified raw round trip, DS-WORKFLOW import, actual WASM; destination shim only');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
