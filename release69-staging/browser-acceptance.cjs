const {chromium}=require('playwright');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=process.cwd(),qa=path.join(root,'qa-results69-staging');fs.mkdirSync(qa,{recursive:true});
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');
  if(!fs.existsSync(p)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'text/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(p).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const viewport of [{width:1440,height:900},{width:1024,height:768}]){
   const context=await browser.newContext({viewport}),page=await context.newPage(),errors=[],requests=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
   const base='http://127.0.0.1:'+server.address().port;
   // The actual browser app must not automatically open a native directory picker.
   // Stub cancellation only, so no host files or real directory permissions are involved.
   await page.addInitScript(()=>{
    window.__ds68PickerCalls=0;
    window.showDirectoryPicker=async()=>{window.__ds68PickerCalls++;throw new DOMException('QA cancelled directory picker','AbortError');};
   });
   await page.goto(base+'/app/');
   const more=page.locator('#ds64-more-summary'),menu=page.locator('#ds64-menu'),credits=page.locator('#ds67-credits'),link=page.locator('#ds65-suitcase-help');
   await more.waitFor({timeout:45000});
   const startupWorkflow=page.locator('#ds30-workflow'),startupNav=page.locator('#ds65-workflow-nav'),
     startupPersonal=page.locator('#ds46-nav-scroll [data-view="Suitcases"]');
   await startupWorkflow.waitFor({timeout:30000});
   assert.equal(await startupNav.getAttribute('aria-current'),'true','Workflow selected without any user action');
   assert.equal(await page.evaluate(()=>window.scrollY),0,'No startup scroll');
   assert.equal(await page.evaluate(()=>document.activeElement===document.body),true,'No startup focus theft');
   assert.match(await startupNav.innerText(),/Run Workflow$/);
   const globalPanels=page.locator('#ds69-global-panels');
   assert.equal(await globalPanels.evaluate(e=>e.previousElementSibling.matches('.notice')&&e.nextElementSibling.matches('.layout')),true);
   assert.deepEqual(await globalPanels.evaluate(e=>Array.from(e.children).map(n=>n.id||n.querySelector('summary .eyebrow').textContent)),['cp040Context','Execution console','performanceConsole']);
   const consolePanels=globalPanels.locator('details.console:not([hidden])');
   assert.equal(await consolePanels.count(),2);
   const layoutRect=await page.locator('.layout').boundingBox();
   for(const p of await consolePanels.all()){
    const rect=await p.boundingBox();
    assert(Math.abs(rect.x-layoutRect.x)<2&&Math.abs(rect.width-layoutRect.width)<2,'application-wide console spans both columns');
    assert(rect.y+rect.height<=layoutRect.y+1,'console above both columns');
    await p.locator('summary').click();assert.equal(await p.evaluate(e=>e.open),true);
    await p.locator('summary').click();assert.equal(await p.evaluate(e=>e.open),false);
   }
   await page.evaluate(()=>window.scrollTo(0,0));await page.evaluate(()=>document.activeElement.blur());

   assert.equal(await startupPersonal.evaluate(el=>el.classList.contains('active')),false);
   assert.equal(await page.locator('.workspace').isVisible(),false,'Personal Suitcases content hidden at startup');
   assert.equal(await page.locator('#ds46-suitcase').innerText(),'No Suitcase selected');
   assert.equal(await page.locator('#ds46-master').innerText(),'No Master Work Order selected');
   assert(await page.locator('#ds30-open').isEnabled(),'Open Workflow enabled without a Suitcase');
   assert(await page.locator('#ds30-drop').isVisible());
   assert(await page.locator('#ds30-view').isDisabled(),'View Workflow disabled until a file is loaded');
   assert.equal(await page.evaluate(()=>window.__ds68PickerCalls),0,'No automatic folder picker');
   assert.equal(await page.evaluate(()=>window.scrollY),0,'No startup scroll or simulated navigation click');
   assert.equal(await page.evaluate(()=>document.activeElement===document.body),true,'No startup focus theft');
   await page.screenshot({path:path.join(qa,`startup-workflow-${viewport.width}.png`)});
   // Explicitly choosing a Suitcase still goes to the native Suitcases route.
   await page.locator('#chooseSuitcase').click();await link.waitFor();
   await page.waitForFunction(()=>window.__ds68PickerCalls===1);
   await page.waitForFunction(()=>!document.getElementById('chooseSuitcase').disabled);
   assert.equal(await startupNav.getAttribute('aria-current'),'false');
   assert.equal(await startupWorkflow.isVisible(),false);
   assert.equal(await page.locator('#ds46-suitcase').innerText(),'No Suitcase selected');
   assert.equal(await startupPersonal.evaluate(el=>el.classList.contains('active')),true);
   assert.match(await page.title(),/Build 69/);assert.match(await page.locator('#ds-build-label').innerText(),/Build 69/);assert.equal(await page.getByText('Build 69 candidate · Workflow execution monitor',{exact:true}).count(),1);
   assert.equal(await page.locator('.brand').getByText('Developed by Tarjin Rahman & Spock (ChatGPT)',{exact:true}).count(),0);
   assert.equal(await page.locator('#ds65-attribution-note').count(),0);
   assert.equal(await page.locator('#ds65-device-note').innerText(),'Designed for desktops and laptops.');
   assert.equal(await page.locator('#ds65-canada-note').innerText(),'Proudly Canadian');
   assert.equal(await page.locator('#ds65-canada-note svg').count(),1);
   assert.match(await page.locator('#ds65-privacy-tagline').innerText(),/^Sovereign by design/);
   assert.equal(await link.innerText(),'Suitcases');assert.equal(await link.getAttribute('href'),'./how-it-works/');
   assert.equal(await link.getAttribute('target'),'_blank');
   assert.equal(await link.evaluate(el=>getComputedStyle(el).color),'rgb(196, 160, 255)');
   assert.equal(await link.evaluate(el=>getComputedStyle(el).textDecorationLine),'underline');
   await page.screenshot({path:path.join(qa,`suitcases-${viewport.width}.png`)});
   assert.equal(await credits.isVisible(),false);
   await more.click();assert.equal(await menu.isVisible(),true);
   assert.deepEqual(await menu.locator('button').allTextContents(),['Credits','Donate via PayPal','DS-Portable'],'Credits must appear first in More');
   assert.equal(await menu.getByRole('button',{name:'Credits',exact:true}).count(),1);
   assert.equal(await menu.getByRole('button',{name:'Donate via PayPal',exact:true}).count(),1);
   assert.equal(await menu.getByRole('button',{name:'DS-Portable',exact:true}).count(),1);
   const reqBefore=requests.length;
   await menu.getByRole('button',{name:'Credits',exact:true}).click();await credits.waitFor();
   assert.equal(await menu.isVisible(),false);assert.equal(await credits.evaluate(el=>el.matches(':modal')),true);
   assert.equal(await page.getByRole('dialog',{name:'T & Spock',exact:true}).count(),1);
   for(const line of ['RED5SORCERY DATA SCULPTOR · CREDITS','Created by Tarjin Rahman — Red5Sorcery','Developed in collaboration with Spock — ChatGPT by OpenAI','Human-led. AI-assisted. Built through friendship, curiosity, rigor, and a commitment to analytical sovereignty.','Sovereign by design. Made with love.','© 2026 Tarjin Rahman. All rights reserved.','Third-party software retains its respective copyrights and licenses.'])assert.equal(await credits.getByText(line,{exact:true}).count(),1,line);
   const close=credits.getByRole('button',{name:'Close ×',exact:true});
   assert.equal(await close.evaluate(el=>document.activeElement===el),true);
   const rect=await credits.boundingBox();assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=viewport.width+1&&rect.y+rect.height<=viewport.height+1,'Credits dialog fits viewport');
   assert.equal(await credits.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'No horizontal overflow');
   await page.screenshot({path:path.join(qa,`credits-${viewport.width}.png`)});
   await close.click();await credits.waitFor({state:'hidden'});await page.waitForFunction(()=>document.activeElement.id==='ds64-more-summary');
   await more.press('Enter');await menu.getByRole('button',{name:'Credits',exact:true}).press('Enter');await credits.waitFor();
   await page.keyboard.press('Escape');await credits.waitFor({state:'hidden'});await page.waitForFunction(()=>document.activeElement.id==='ds64-more-summary');
   await more.click();await menu.getByRole('button',{name:'Credits',exact:true}).click();await credits.waitFor();await page.mouse.click(2,2);await credits.waitFor({state:'hidden'});
   assert.equal(requests.length,reqBefore,'Credits interactions perform no network requests');
   await more.click();await menu.getByRole('button',{name:'DS-Portable',exact:true}).click();await page.locator('#ds64-portable').waitFor();assert.equal(await page.getByRole('dialog',{name:'DS-Portable — Coming Soon',exact:true}).count(),1);assert.equal(await page.locator('#ds64-portable').getByText('Not yet available. For inquiries:',{exact:true}).count(),1);await page.keyboard.press('Escape');
   await more.click();await menu.getByRole('button',{name:'Donate via PayPal',exact:true}).click();await page.locator('#ds64-donate').waitFor();await page.keyboard.press('Escape');
   const [popup]=await Promise.all([page.waitForEvent('popup'),link.click()]);await popup.waitForLoadState('domcontentloaded');
   assert.equal(new URL(popup.url()).pathname,'/app/how-it-works/');assert.equal(await popup.locator('body').innerText().then(t=>t.trim().length>200),true,'Real help page loaded');await popup.close();
   // Build 69: exact order, keyboard traversal, and retained view routing with no Suitcase selected.
   const nav=page.locator('#ds46-nav-scroll'),workflowNav=nav.locator('#ds65-workflow-nav'),
     personal=nav.locator('[data-view="Suitcases"]'),prep=nav.locator('#ds65-feature-explorer'),
     profiles=nav.locator('#ds65-analysis-explorer'),stats=nav.locator('#ds65-stats-nav'),geo=nav.locator('#ds65-geo-nav');
   assert.equal(await workflowNav.count(),1);assert.equal(await personal.count(),1);
   const manualHeading=nav.locator('#ds69-manual-heading');
   assert.equal(await manualHeading.innerText(),'EDIT WORKFLOW MANUALLY');
   assert.equal(await manualHeading.getAttribute('role'),'heading');
   assert.equal(await manualHeading.evaluate(e=>e.tabIndex),-1);
   assert.equal(await manualHeading.evaluate(e=>e.nextElementSibling.id),'ds65-feature-explorer');
   assert((await personal.boundingBox()).y<(await manualHeading.boundingBox()).y);

   assert.deepEqual(await nav.evaluate(el=>Array.from(el.children).filter(x=>x.matches('#ds65-workflow-nav,[data-view="Suitcases"],#ds65-feature-explorer,#ds65-analysis-explorer,#ds65-stats-nav,#ds65-geo-nav')).map(x=>x.id||x.dataset.view)),['ds65-workflow-nav','Suitcases','ds65-feature-explorer','ds65-analysis-explorer','ds65-stats-nav','ds65-geo-nav']);
   const wy=(await workflowNav.boundingBox()).y,sy=(await personal.boundingBox()).y;
   assert(wy<sy,'Workflow is visibly above Personal Suitcases');
   assert(await stats.isDisabled());assert(await geo.isDisabled());
   assert.equal(await page.locator('#ds46-suitcase').innerText(),'No Suitcase selected');
   await workflowNav.focus();await page.keyboard.press('Tab');
   assert.equal(await personal.evaluate(el=>document.activeElement===el),true,'Keyboard order follows visual order');
   await workflowNav.click();await page.locator('#ds30-workflow').waitFor();
   assert.equal(await workflowNav.getAttribute('aria-current'),'true');
   assert.equal(await page.locator('#ds46-suitcase').innerText(),'No Suitcase selected');
   await page.screenshot({path:path.join(qa,`workflow-first-${viewport.width}.png`)});
   await personal.click();await link.waitFor();await page.locator('#ds30-workflow').waitFor({state:'hidden'});
   assert.equal(await workflowNav.getAttribute('aria-current'),'false');
   assert.equal(await page.locator('#ds46-suitcase').innerText(),'No Suitcase selected');
   await page.screenshot({path:path.join(qa,`personal-suitcases-${viewport.width}.png`)});
   assert.equal(await prep.getAttribute('open'),null);assert.equal(await profiles.getAttribute('open'),null);
   await page.locator('#ds65-features-nav').click();await page.locator('#ds46-catalogue').waitFor();
   await page.locator('#ds65-analysis-nav').click();await page.locator('#ds65-analysis-catalogue').waitFor();
   // A page reload starts an entirely new session in Workflow, regardless of last explicit selection.
   await personal.click();await link.waitFor();
   await page.reload();await startupWorkflow.waitFor({timeout:30000});
   assert.equal(await startupNav.getAttribute('aria-current'),'true');
   assert.equal(await page.locator('#ds46-suitcase').innerText(),'No Suitcase selected');
   assert.equal(await page.evaluate(()=>window.__ds68PickerCalls),0);
   assert.deepEqual(errors,[]);await context.close();
   console.log(`PASS Build 69 browser acceptance at ${viewport.width}×${viewport.height}: header, Credits content/modal layout, close/Escape/backdrop, focus, no requests, sibling More options, purple Suitcases link, Workflow default on fresh startup and reload, no automatic picker/focus/scroll, explicit Choose Suitcase cancellation, Workflow-first visual and keyboard order, both workspace routes, Data Preparation and Profiles, STATS/GEO disabled; full-width global consoles and manual-edit heading`);
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
