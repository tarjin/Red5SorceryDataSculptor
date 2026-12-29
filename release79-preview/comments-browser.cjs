const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),qa=path.join(root,'qa-results79-preview');fs.mkdirSync(qa,{recursive:true});
const route='/candidate/cp042-build79-full-source-csv/';
const editors=[
 ['select','ds71','Select Source and Materialize Columns'],
 ['filtermask','ds72','Create Filter Mask'],
 ['combinemasks','ds72','Combine Filter Masks'],
 ['buildcsv','ds78','Build CSV']
];
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');
  if(!fs.existsSync(p)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const width of [1920,1440,1024]){
   const ctx=await browser.newContext({viewport:{width,height:900}}),page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.addInitScript(()=>{let dir;window.showDirectoryPicker=async()=>{if(!dir){dir=await(await navigator.storage.getDirectory()).getDirectoryHandle('Comments disposable',{create:true});if(!dir.queryPermission)Object.defineProperty(dir,'queryPermission',{value:async()=> 'granted'});if(!dir.requestPermission)Object.defineProperty(dir,'requestPermission',{value:async()=> 'granted'});}return dir;}});
    await page.goto('http://127.0.0.1:'+server.address().port+route);
    await page.locator('#ds65-workflow-nav').waitFor({timeout:60000});
    await page.evaluate(async()=>{const d=await window.showDirectoryPicker(),h=await d.getFileHandle('Fixture.csv',{create:true}),w=await h.createWritable();await w.write('Name,Value\nHalifax,1\nDartmouth,2\n');await w.close()});
    await page.locator('#chooseSuitcase').click();
    await page.locator('#cp040Purpose').fill('Build 79 comments acceptance in disposable Suitcase');
    await page.locator('#ds47Certifier').fill('Analyst001');
    await page.locator('#cp040Certify').click();
    await page.waitForFunction(()=>!document.querySelector('[data-ds46-feature="select"]').disabled,{},{timeout:60000});
    if(!await page.locator('#ds65-feature-explorer').evaluate(x=>x.open))await page.locator('#ds65-features-nav').click();
    if(!await page.locator('#ds69-filtering-group').evaluate(x=>x.open))await page.locator('#ds69-filtering-group > summary').click();
    const draftText=feature=>'Comment for '+feature+'\nSecond line: “source preserved”.';
    for(const [feature,prefix,title] of editors){
     await page.locator('[data-ds46-feature="'+feature+'"]').click();
     assert.equal(await page.locator('#heading').textContent(),title);
     const box=page.locator('#'+prefix+'-comments');
     await box.waitFor({state:'visible'});
     const layout=await box.evaluate(e=>{
      const s=getComputedStyle(e),r=e.getBoundingClientRect(),usage=e.closest('.sectionbody').querySelector('.ds71-usage-notes'),u=usage.getBoundingClientRect(),parent=e.parentElement.getBoundingClientRect();
      const lines=(r.height-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom)-parseFloat(s.borderTopWidth)-parseFloat(s.borderBottomWidth))/parseFloat(s.lineHeight);
      return {width:r.width,height:r.height,left:r.left,right:r.right,usageLeft:u.left,usageRight:u.right,parentWidth:parent.width,lines,rows:e.rows,resize:s.resize,maxLength:e.maxLength,readOnly:e.readOnly,disabled:e.disabled};
     });
     assert.equal(layout.rows,4);assert(Math.abs(layout.lines-4)<0.1,JSON.stringify(layout));
     assert.equal(layout.resize,'vertical');assert.equal(layout.maxLength,10000);
     assert(!layout.readOnly&&!layout.disabled);
     assert(Math.abs(layout.left-layout.usageLeft)<=1&&Math.abs(layout.right-layout.usageRight)<=1,JSON.stringify(layout));
     assert(Math.abs(layout.width-layout.parentWidth)<=1,JSON.stringify(layout));assert(layout.width>300);
     await box.fill(draftText(feature));assert.equal(await box.inputValue(),draftText(feature));
     // The established native vertical resize control must remain available.
     // Validate width and height using the actual editor, not a mock.
     await box.scrollIntoViewIfNeeded();
     const before=await box.boundingBox();
     await page.mouse.move(before.x+before.width-4,before.y+before.height-4);await page.mouse.down();
     await page.mouse.move(before.x+before.width-4,before.y+before.height+36,{steps:8});await page.mouse.up();
     const after=await box.boundingBox();
     assert(Math.abs(after.width-before.width)<=1,'horizontal resizing forbidden');
     assert(after.height>=before.height+25,'vertical resize handle must enlarge textarea: '+JSON.stringify({before,after}));
     assert.equal(await box.inputValue(),draftText(feature));
     console.log('PASS '+width+' '+title+': '+layout.width+'px, '+layout.lines.toFixed(2)+' lines, resize vertical, optional 10000-character notes, value retained');
     await page.screenshot({path:path.join(qa,'comments-'+feature+'-'+width+'.png')});
    }
    // A new render must keep each draft and restore the default four-line size.
    for(const [feature,prefix] of editors){
     await page.locator('[data-ds46-feature="'+feature+'"]').click();
     const box=page.locator('#'+prefix+'-comments');assert.equal(await box.inputValue(),draftText(feature));
     assert.equal(await box.evaluate(e=>e.rows),4);
    }
    assert.deepEqual(errors,[]);
   }finally{await ctx.close()}
  }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
