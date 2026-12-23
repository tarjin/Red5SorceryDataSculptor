/* Build 65 browser acceptance. Chromium with an in-memory File System Access
   test folder, not native Windows permission qualification. */
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=process.env.DS_BASELINE_ROOT||path.resolve(__dirname,"../..");
(async()=>{
 let standaloneReport=null;
 const server=http.createServer((req,res)=>{
   if(req.url==="/__qa_sd55.html"&&standaloneReport){res.setHeader("Content-Type","text/html; charset=utf-8");res.end(standaloneReport);return;}
   const u=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
   let p=u.startsWith("/candidate/cp042-build65-ui-polish/")?path.resolve(__dirname,u.slice("/candidate/cp042-build65-ui-polish/".length)):path.resolve(root,"."+u);
   if(!p.startsWith(root+path.sep)&&p!==__dirname&&!p.startsWith(__dirname+path.sep)){res.writeHead(403).end();return;}
   if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,"index.html");
   if(!fs.existsSync(p)){res.writeHead(404).end();return;}
   res.setHeader("Content-Type",p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"text/javascript; charset=utf-8":"application/octet-stream");
   fs.createReadStream(p).pipe(res);
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
  let expectedDialog=null;page.on("pageerror",e=>errors.push(e.message));page.on("dialog",async d=>{
   if(expectedDialog){const choice=expectedDialog;expectedDialog=null;if(!d.message().includes("Clear all descriptions, tags and row colours"))errors.push("Wrong confirmation: "+d.message());if(choice==="accept")await d.accept();else await d.dismiss();return;}
   errors.push("Unexpected dialog: "+d.message());await d.dismiss();
  });
  await page.addInitScript(()=>{
   const files=new Map(),slowReads=new Map();let writes=0;
   function missing(){return new DOMException("Missing","NotFoundError");}
   const dir={name:"Navigation QA",kind:"directory",async queryPermission(){return "granted"},async requestPermission(){return "granted"},
    async isSameEntry(o){return o===dir},async resolve(h){return files.get(h.name)===h?[h.name]:null},
    async getFileHandle(name,{create=false}={}){
      if(!files.has(name)){if(!create)throw missing();let blob=new Blob;const h={kind:"file",name,async isSameEntry(o){return o===h},async getFile(){const f=new File([blob],h.name,{lastModified:1});const delay=slowReads.get(h.name);if(delay){const slice=f.slice.bind(f);f.slice=(...args)=>{const b=slice(...args),read=b.arrayBuffer.bind(b);b.arrayBuffer=async()=>{await new Promise(r=>setTimeout(r,delay));return read()};return b}}return f},async move(newName){if(files.has(newName))throw new DOMException("Target exists","InvalidModificationError");files.delete(h.name);h.name=newName;files.set(newName,h)},async createWritable(){const chunks=[];return {async write(b){chunks.push(typeof b==="string"?b:b instanceof Blob?b:new Uint8Array(b).slice())},async close(){writes++;blob=new Blob(chunks)},async abort(){}}}};files.set(name,h)}
      return files.get(name);
    },async *entries(){yield* files.entries()},async *keys(){yield* files.keys()},async *values(){yield* files.values()},
    async removeEntry(n){if(!files.delete(n))throw missing();}
   };
   window.showDirectoryPicker=async()=>dir;
   window.qaFileCount=()=>files.size;window.qaWriteCount=()=>writes;window.qaDelayRead=(name,ms)=>slowReads.set(name,ms);
   window.qaFiles=()=>[...files.keys()];
   window.qaRead=async n=>(await(await dir.getFileHandle(n)).getFile()).text();
   window.qaPut=async(name,s)=>{const h=await dir.getFileHandle(name,{create:true});const w=await h.createWritable();await w.write(s);await w.close()};

  });
  let researchRequests=0,researchRequest;
  await page.context().route("https://red5sorcerydatasculptor.com/labs/",async route=>{researchRequests++;researchRequest=route.request();await route.fulfill({status:200,contentType:"text/html",body:"<!doctype html><title>LABS research test</title><h1>LABS research test</h1>"});});
  await page.goto("http://127.0.0.1:"+server.address().port+"/candidate/cp042-build65-ui-polish/");
  const cat=page.locator("#ds46-catalogue"),heading=page.locator("#heading"),tree=page.locator("#tree");
  await cat.waitFor({timeout:30000});assert.equal(await cat.locator("details").count(),4);
  const tagline=page.locator(".shell > header .brand h1 + #ds65-privacy-tagline");
  assert.equal(await tagline.count(),1);assert.equal(await tagline.innerText(),"Sovereign by design. Your data. Your private Suitcases. Local processing, no cloud uploads.");
  assert(await tagline.isVisible());assert.equal(await tagline.evaluate(el=>getComputedStyle(el).fontSize),"12px");
  await page.setViewportSize({width:390,height:844});
  const tagBox=await tagline.boundingBox();assert(tagBox.x>=0&&tagBox.x+tagBox.width<=391&&await tagline.isVisible());
  await page.setViewportSize({width:1440,height:900});
  const resources=page.locator("#ds56-resources"),researchLink=resources.getByRole("link",{name:"R&D & Benchmarks (opens in new tab)"});
  assert.equal(await resources.locator("a").count(),3);
  assert.deepEqual(await resources.locator("a").evaluateAll(a=>a.map(x=>[x.getAttribute("href"),x.target,x.rel])),[["docs/","_blank","noopener noreferrer"],["ai/","_blank","noopener noreferrer"],["https://red5sorcerydatasculptor.com/labs/","_blank","noopener noreferrer"]]);
  assert.equal(await researchLink.isVisible(),true);assert.equal(researchRequests,0);
  // The More disclosure and both dialogs are optional, isolated from the analysis.
  const more=page.locator("#ds64-more"),summary=more.locator("summary");
  const donate=page.locator("#ds64-donate"),portable=page.locator("#ds64-portable");
  const destinations=["https://paypal.me/SymphonyCSVStudio","https://www.linkedin.com/in/red5sorcery/"];
  const external=[];for(const url of destinations)await page.context().route(url,async route=>{external.push({url:route.request().url(),headers:route.request().headers()});await route.fulfill({status:200,contentType:"text/html",body:"<title>QA intercepted external destination</title>"});});
  assert.equal(await more.getAttribute("open"),null);
  assert.equal(await donate.isVisible(),false);assert.equal(await portable.isVisible(),false);
  await summary.focus();await page.keyboard.press("Enter");assert.equal(await more.getByRole("button",{name:"Donate via PayPal"}).isVisible(),true);
  await page.keyboard.press("Escape");assert.equal(await more.getAttribute("open"),null);
  await summary.click();await more.getByRole("button",{name:"Donate via PayPal"}).click();assert.equal(await donate.isVisible(),true);
  assert.match(await donate.innerText(),/voluntary contribution/);assert.match(await donate.innerText(),/@SymphonyCSVStudio/);assert.match(await donate.innerText(),/free for everyone, including commercial users/);assert.match(await donate.innerText(),/without a subscription, trial, session limit/);
  assert.equal(await donate.locator(".ds64-link").getAttribute("href"),destinations[0]);
  assert.equal(await donate.locator(".ds64-link").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(196, 160, 255)");
  assert.equal(external.length,0);
  await donate.getByRole("button",{name:"Close"}).click();assert.equal(await donate.isVisible(),false);
  await summary.click();await more.getByRole("button",{name:"DS-Portable — Coming Soon"}).click();
  assert.equal(await portable.isVisible(),true);const portableCopy=await portable.innerText();
  for(const phrase of ["C$100 CAD","per installation","Perpetual licence","Free updates for life","Honour-system licensing","Not yet available","Work offline","Contact Tarjin Rahman"])assert(portableCopy.includes(phrase),phrase);
  assert(portableCopy.trim().split(/\s+/).length<=65,"Portable dialog must remain concise");
  const contact=portable.getByRole("link",{name:"Contact Tarjin Rahman",exact:true});assert.equal(await contact.getAttribute("href"),destinations[1]);assert.equal(await contact.getAttribute("target"),"_blank");assert.equal(await contact.getAttribute("rel"),"noopener noreferrer");assert.equal(await portable.locator("a[href]").count(),1);assert.equal(await page.locator("#ds64-portable input,#ds64-portable form").count(),0);assert.equal(external.length,0);
  await page.keyboard.press("Escape");assert.equal(await portable.isVisible(),false);await page.waitForFunction(()=>document.activeElement?.id==="ds64-more-summary");
  await summary.click();await heading.click();assert.equal(await more.getAttribute("open"),null);
  await page.setViewportSize({width:390,height:844});
  await summary.click();const menuBox=await more.locator("#ds64-menu").boundingBox();assert(menuBox.x>=0&&menuBox.x+menuBox.width<=391);
  await more.getByRole("button",{name:"Donate via PayPal"}).click();const mobileBox=await donate.boundingBox();assert(mobileBox.x>=0&&mobileBox.x+mobileBox.width<=391);await donate.getByRole("button",{name:"Close"}).click();
  await summary.click();await more.getByRole("button",{name:"DS-Portable — Coming Soon"}).click();const portableMobile=await portable.boundingBox();assert(portableMobile.x>=0&&portableMobile.x+portableMobile.width<=391&&portableMobile.y>=0&&portableMobile.y+portableMobile.height<=845);assert(await portable.locator("#ds64-portable-contact").isVisible());await portable.getByRole("button",{name:"Close"}).click();
  await page.setViewportSize({width:1440,height:900});
  const beforeMore=await page.evaluate(()=>({files:qaFiles(),writes:qaWriteCount(),url:location.href,heading:document.querySelector("#heading").textContent}));
  for(const [button,dialog,url] of [["Donate via PayPal",donate,destinations[0]],["DS-Portable — Coming Soon",portable,destinations[1]]]){
    await summary.click();await more.getByRole("button",{name:button}).click();
    const popupReady=page.waitForEvent("popup");await dialog.locator(".ds64-link").click();const popup=await popupReady;await popup.waitForLoadState("domcontentloaded");assert.equal(popup.url(),url);assert.equal(await popup.evaluate(()=>window.opener===null),true);await popup.close();await dialog.getByRole("button",{name:"Close"}).click();
  }
  assert.equal(external.length,2);assert.deepEqual(external.map(r=>r.url),destinations);assert(external.every(r=>r.headers.referer===undefined));
  assert.deepEqual(await page.evaluate(()=>({files:qaFiles(),writes:qaWriteCount(),url:location.href,heading:document.querySelector("#heading").textContent})),beforeMore);
  console.log("PASS: Build 64 More, purple donation dialog, coming-soon Portable, explicit LinkedIn inquiry, keyboard/mobile, explicit isolated external navigation and no local writes");

  const feature=id=>cat.locator('[data-ds46-feature="'+id+'"]');
  assert.equal(await feature("calculatedcolumn").count(),1);assert.equal(await feature("describe").count(),1);assert.equal(await feature("@grouped").count(),1);
  for(const id of ["select","normalizedatetime","trimwhitespace","replacevalues","replacetext","mergecolumns","splitcolumns","expandvector","changelettercase","calculatedcolumn","filtermask","combinemasks","filtertext","buildcsv","frequency","describe","@grouped"]){
   await feature(id).click();assert.equal(await feature(id).getAttribute("aria-current"),"true");assert.equal(await page.locator("#ds46-choose").count(),1);assert.equal(await page.evaluate(()=>qaFileCount()),0);
  }
  await page.locator("#ds46-choose").click();await page.locator("#cp040Purpose").fill("Build 46 navigation qualification test");
  assert.equal(await page.locator("#cp040Certify").isDisabled(),true);
  assert.equal(await page.locator("#ds47Certifier").getAttribute("placeholder"),"Enter your name or user ID");
  assert.equal(await page.locator("#ds50Project").getAttribute("placeholder"),"Enter a project name, code or ID");
  assert.equal(await page.locator("#ds50Project").inputValue(),"");
  await page.locator("#ds47Certifier").fill("Analyste Élodie");await page.locator("#ds50Project").fill("Projet α");
  assert.equal(await page.locator("#cp040Certify").isEnabled(),true);
  await page.locator("#cp040Certify").click();await tree.locator("#newOrder").waitFor();
  const cert=(await page.evaluate(()=>qaFiles())).find(x=>x.startsWith("__DS__CERT__"));
  const certificate=await page.evaluate(n=>qaRead(n),cert);assert.match(certificate,/Analyste Élodie/);assert.match(certificate,/Projet α/);assert.match(certificate,/EXECUTION ENVIRONMENT/);
  assert.match(await page.evaluate(()=>sessionStorage.getItem("red5sorcery.ds47.active-certificate.v1")),/Analyste Élodie/);
  const beforeResearch=await page.evaluate(()=>({files:qaFiles(),writes:qaWriteCount(),certificate:sessionStorage.getItem("red5sorcery.ds47.active-certificate.v1"),url:location.href,heading:document.querySelector("#heading").textContent}));
  const popupReady=page.waitForEvent("popup");await researchLink.click();const researchTab=await popupReady;await researchTab.waitForLoadState("domcontentloaded");
  assert.equal(researchTab.url(),"https://red5sorcerydatasculptor.com/labs/");assert.equal(await researchTab.evaluate(()=>window.opener===null),true);assert.equal(researchRequests,1);assert.equal(researchRequest.headers().referer,undefined);
  assert.deepEqual(await page.evaluate(()=>({files:qaFiles(),writes:qaWriteCount(),certificate:sessionStorage.getItem("red5sorcery.ds47.active-certificate.v1"),url:location.href,heading:document.querySelector("#heading").textContent})),beforeResearch);
  await researchTab.close();console.log("PASS: Build 64 explicit public research link, new tab, no referrer or opener, no Suitcase changes or automatic LABS request");
  await page.evaluate(()=>qaPut("wide.csv",Array.from({length:16384},(_,i)=>"C"+(i+1)).join(",")+"\n"));
  await page.evaluate(()=>sessionStorage.clear());
  // Refresh the directory through a fresh authorization for the synthetic fixture.
  await page.locator("#chooseSuitcase").click();assert.equal(await page.locator("#ds50Project").inputValue(),"");await page.locator("#ds47Certifier").fill("Analyst001");await page.locator("#ds50Project").fill("Project β");
  await page.locator("#cp040Certify").click();await tree.locator("#newOrder").waitFor();
  await page.locator('[data-view="DS-HEADERS"]').click();await page.locator("#ds47Source").selectOption("wide.csv");await page.locator("#ds47Inspect").click();
  await page.getByText("16,384 source columns",{exact:false}).waitFor();
  assert.equal(await page.locator("[data-cp042-col]").count(),50);
  assert.equal(await page.locator("[data-ds47-add]").isDisabled(),true);
  await page.locator("[data-ds47-query]").fill("C16384");await page.locator("[data-ds47-search]").click();assert.equal(await page.locator("[data-cp042-col]").count(),1);
  await page.locator("[data-cp042-col]").check();
  assert.match(await page.locator("[data-cp042-panel] summary").innerText(),/1\/32 selected/);
  await page.locator("[data-ds47-template]").click();
  await page.waitForFunction(()=>qaFiles().some(n=>n.startsWith("__DS__RCPT__"))).catch(e=>{throw Error(e.message+"; browser diagnostics: "+errors.join(" | "))});
  const rc=(await page.evaluate(()=>qaFiles())).find(n=>n.startsWith("__DS__RCPT__"));assert.match(await page.evaluate(n=>qaRead(n),rc),/DS47_CERTIFIER_ID: "Analyst001"/);

  const crypto=require("node:crypto");
  const sha=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
  assert.match(certificate, /64-candidate/);assert.match(certificate,/79018d9f950f7aaf64035a333b80e4252f98ec06064971bd4bfdec0493495b3c/);
  await page.evaluate(async()=>{await qaPut("empty.bin","");await qaPut("A,é.bin",Uint8Array.from({length:4*1024*1024+71},(_,i)=>i%251));await qaPut("unselected.txt","Do not hash");});
  const before=await page.evaluate(()=>({names:qaFiles().sort(),writes:qaWriteCount()}));
  await page.locator('[data-view="DS-FINGERPRINT"]').click();
  const fp=page.locator("#ds48-panel");
  await fp.getByRole("button",{name:"Refresh files",exact:true}).click();
  const a=fp.getByRole("checkbox",{name:"A,é.bin",exact:true}),empty=fp.getByRole("checkbox",{name:"empty.bin",exact:true});
  await a.waitFor();assert.equal(await fp.getByRole("button",{name:"Generate fingerprints"}).isDisabled(),true);
  await a.check();await empty.check();
  const downloaded=page.waitForEvent("download");
  await fp.getByRole("button",{name:"Generate fingerprints"}).click();
  const manifest=await downloaded;
  assert.equal(manifest.suggestedFilename(),"Fingerprint.csv");
  const actual=fs.readFileSync(await manifest.path(),"utf8"),binary=Buffer.from(Uint8Array.from({length:4*1024*1024+71},(_,i)=>i%251));
  assert.equal(actual,'Filename,SHA-256\n"A,é.bin",'+sha(binary)+'\n"empty.bin",'+sha("")+'\n');
  assert.deepEqual(await page.evaluate(()=>({names:qaFiles().sort(),writes:qaWriteCount()})),before);
  console.log("PASS: Build 48 actual browser selected file CSV exact independent SHA-256 oracle, binary multichunk and empty file; no Suitcase writes");
  await fp.getByRole("button",{name:"Clear selection"}).click();assert.equal(await fp.getByRole("button",{name:"Generate fingerprints"}).isDisabled(),true);
  await fp.getByRole("button",{name:"Select all"}).click();assert.equal(await fp.locator("input:checked").count(),before.names.length);
  await fp.getByRole("button",{name:"Clear selection"}).click();await a.check();await page.evaluate(()=>qaDelayRead("A,é.bin",800));
  let unexpectedDownloads=0;page.on("download",()=>unexpectedDownloads++);
  await fp.getByRole("button",{name:"Generate fingerprints"}).click();await fp.getByRole("button",{name:"Cancel",exact:true}).click();
  await fp.getByText("Cancelled. No CSV exported.",{exact:true}).waitFor();
  assert.equal(unexpectedDownloads,0);assert.deepEqual(await page.evaluate(()=>({names:qaFiles().sort(),writes:qaWriteCount()})),before);
  await fp.getByRole("button",{name:"Generate fingerprints"}).click();await page.locator('[data-view="DS-HEADERS"]').click();
  await page.waitForTimeout(1100);assert.equal(unexpectedDownloads,0);
  console.log("PASS: Build 48 all/none, explicit cancellation, navigation cancellation with no partial output or writes");

  // Build 52: create a real report from the existing certificate and metadata Receipt.
  await page.evaluate(async(text)=>{await qaPut("Fingerprint.csv",text);await qaPut("Current-only-secret.csv","RAW SECRET MUST NOT BE EMBEDDED");},'Filename,SHA-256\n"A,é.bin",'+sha(binary)+'\n"empty.bin",'+sha("")+'\n');
  await page.locator('[data-view="DS-DATASTORY"]').click();
  const story=page.locator("#ds49-panel");
  await story.getByRole("button",{name:"Inspect retained evidence"}).click({timeout:10000}).catch(async err=>{throw Error(err.message+" | "+errors.join(" | ")+" | "+(await page.locator("#content").innerText()).slice(0,800))});
  await story.getByRole("button",{name:"Preview report scope"}).waitFor();
  await page.waitForFunction(()=>document.querySelector("#ds49-status").textContent.includes("Select report scope"),{},{timeout:10000}).catch(async err=>{throw Error(err.message+" | "+errors.join(" | ")+" | "+await story.locator("#ds49-status").innerText())});
  await story.getByLabel("Report title").fill("Qualification Data Story");
  await story.getByRole("checkbox",{name:"Recorded File Fingerprints",exact:true}).check();
  await story.getByLabel("Research purpose and questions").fill("Hostile <img src=https://example.invalid onerror=alert(1)> inert test");
  await story.getByRole("button",{name:"Preview report scope"}).click();
  await page.waitForFunction(()=>document.querySelector("#ds49-status").textContent.includes("Preview ready"),{},{timeout:10000}).catch(async err=>{throw Error(err.message+" | "+errors.join(" | ")+" | "+await story.locator("#ds49-status").innerText())});
  const preview=JSON.parse(await story.locator("pre").innerText());assert.equal(preview.exactOutputBytes>1000,true);assert(preview.sections.includes("fingerprints"));assert(preview.counts.receipts>=1);
  const existingNames=await page.evaluate(()=>qaFiles());
  await story.getByRole("button",{name:"Generate and save Data Story"}).click();
  await page.waitForFunction(()=>document.querySelector("#ds49-status").textContent.startsWith("Saved __DS__DSTR__"),{},{timeout:10000}).catch(async err=>{throw Error(err.message+" | "+errors.join(" | ")+" | "+await story.locator("#ds49-status").innerText())});
  const afterNames=await page.evaluate(()=>qaFiles());const added=afterNames.filter(n=>!existingNames.includes(n));
  assert.equal(added.length,2);const report=added.find(n=>n.startsWith("__DS__DSTR__")),receipt=added.find(n=>n.startsWith("__DS__RCPT__"));assert(report&&receipt);
  const html=await page.evaluate(n=>qaRead(n),report),receiptText=await page.evaluate(n=>qaRead(n),receipt);
  assert.equal(Buffer.byteLength(html),preview.exactOutputBytes);assert(receiptText.includes("OUTPUT_SHA256: "+sha(html)));assert(receiptText.includes('DS47_CERTIFIER_ID: "Analyst001"'));
  assert(html.includes(sha(binary)));assert(html.includes("not recomputed or verified"));assert(!html.includes("RAW SECRET MUST NOT BE EMBEDDED"));assert(!html.includes("<img src=https://example.invalid"));
  const dl=page.waitForEvent("download");await story.getByRole("button",{name:"Download saved HTML"}).click();const result=await dl;assert.equal(result.suggestedFilename(),report);
  const offline=await browser.newContext({offline:true,viewport:{width:390,height:844}});const reportPage=await offline.newPage();let requests=[];reportPage.on("request",r=>requests.push(r.url()));await reportPage.setContent(html);assert.equal(await reportPage.getByRole("heading",{name:"Qualification Data Story"}).count(),1);
  await reportPage.getByRole("link",{name:"Recorded File Fingerprints",exact:true}).click();assert.equal(await reportPage.locator("#fingerprints").count(),1);assert(await reportPage.locator("#fingerprints").innerText().then(t=>t.includes(sha(binary))));await reportPage.locator("#search").fill("Qualification Data Story");assert.equal(await reportPage.locator("#search-status").innerText().then(t=>t.includes("sections visible")),true);
  assert(await reportPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.equal(requests.filter(u=>/^https?:/.test(u)).length,0);
  await reportPage.emulateMedia({media:"print"});await reportPage.pdf({format:"A4"});await offline.close();
  await story.getByRole("button",{name:"Inspect retained evidence"}).click();
  await page.waitForFunction(()=>document.querySelector("#ds49-status").textContent.includes("Select report scope"));
  await story.getByLabel("Project IDs (none selected = All)").selectOption("Project β");
  await story.getByRole("button",{name:"Preview report scope"}).click();
  await page.waitForFunction(()=>document.querySelector("#ds49-status").textContent.includes("Preview ready"));
  const filtered=JSON.parse(await story.locator("pre").innerText());assert.deepEqual(filtered.scope.projects,["Project β"]);
  assert(filtered.counts.receipts>=1);assert.equal(filtered.counts.certificates,1);
  const beforeFiltered=await page.evaluate(()=>qaFiles());
  await story.getByRole("button",{name:"Generate and save Data Story"}).click();
  await page.waitForFunction(()=>document.querySelector("#ds49-status").textContent.startsWith("Saved __DS__DSTR__"));
  const filteredFiles=(await page.evaluate(()=>qaFiles())).filter(n=>!beforeFiltered.includes(n));
  const filteredReceipt=await page.evaluate(n=>qaRead(n),filteredFiles.find(n=>n.startsWith("__DS__RCPT__")));
  assert(filteredReceipt.includes('"projects":["Project β"]'));
  assert.equal(await page.evaluate(n=>qaRead(n),cert),certificate);

  const noJS=await browser.newContext({javaScriptEnabled:false,offline:true});const reader=await noJS.newPage();await reader.setContent(html);await reader.getByRole("link",{name:"Recorded File Fingerprints",exact:true}).click();assert(await reader.locator("#fingerprints").innerText().then(t=>t.includes(sha(binary))));await noJS.close();
  console.log("PASS: Build 52 real Chromium preview and governed report/Receipt, independent report digest, retained fingerprint, offline JS/no-JS navigation and print");
  await page.locator('[data-view="Directory"]').click();
  await page.locator('#dirRows').waitFor();assert.equal(await heading.innerText(),"DS-DIRECTORY");
  const localName="Project #50 % β.txt",localBody="Offline sibling file fixture",blockedName="never-open.exe";
  await page.evaluate(async ({localName,localBody,blockedName})=>{await qaPut(localName,localBody);await qaPut(blockedName,"not an executable; fixture only")},{localName,localBody,blockedName});
  await page.locator("#refreshDir").click();await page.locator("#refreshDir").waitFor();await page.waitForFunction(()=>!document.querySelector("#refreshDir").disabled);
  await page.locator('#dirRows details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
  const add=page.locator('[data-ds51-edit="wide.csv"]').first();await add.click();
  const dlg=page.locator('dialog.ds51-dialog');await dlg.locator('textarea').nth(0).fill("Institutional review <script>not executable</script>");
  await dlg.locator('textarea').nth(1).fill("Project provenance");await dlg.locator('input[placeholder="HEX or RGB; blank = default"]').nth(0).fill("255,255,0");
  await dlg.locator('input[placeholder="HEX or RGB; blank = default"]').nth(1).fill("123456");
  await dlg.locator('input').last().fill("review, handover");await dlg.getByRole("button",{name:"Save metadata draft"}).click();
  const row=page.locator('#dirRows tr').filter({has:page.locator('[data-ds51-edit="wide.csv"]')}).first();
  assert.match(await row.innerText(),/Institutional review/);assert.match(await row.getAttribute("style"),/#FFFF00/);
  await page.locator('[data-ds51-toggle="description1"]').uncheck();assert.equal(await row.locator('[data-ds51-col="description1"]').getAttribute("hidden"),"");
  await page.locator('#dirSearch').fill("Institutional review");assert.equal(await row.count(),1);
  await page.locator('#exportDirectory').click();await page.waitForFunction(()=>/Published __DS__SDIR__|DS-DIRECTORY refused:/.test(document.querySelector("#ds51-status").textContent),{},{timeout:30000});assert.match(await page.locator("#ds51-status").innerText(),/Published __DS__SDIR__/);
  const sdir=(await page.evaluate(()=>qaFiles())).find(n=>n.startsWith("__DS__SDIR__"));const sdhtml=await page.evaluate(n=>qaRead(n),sdir);
  assert(sdhtml.includes("Project provenance"));assert(!sdhtml.includes("<script>not executable</script>"));assert(sdhtml.includes("ds51-directory-data"));
  const parsed=require("./directory-core.js").parse(sdhtml,sdir);const sr=await page.evaluate(n=>qaRead(n),parsed.manifest.receipt);assert(sr.includes(sha(sdhtml)));assert(sr.includes("EXPORT SUITCASE DIRECTORY"));
  const off=await browser.newContext({offline:true});const sdpage=await off.newPage();const sdRequests=[],sdErrors=[];sdpage.on("request",r=>sdRequests.push(r.url()));sdpage.on("pageerror",e=>sdErrors.push(e.message));await sdpage.setContent(sdhtml);
  const inventoryRows=sdpage.locator("table.inventory-table tbody tr").filter({has:sdpage.locator("td:not([colspan])")});
  const initial=await inventoryRows.evaluateAll(rs=>rs.map(r=>r.textContent));
  assert(initial.length>3);assert.equal(await sdpage.locator("#ds54-controls").getAttribute("hidden"),null);
  await sdpage.locator("#ds54-search").fill("INSTITUTIONAL REVIEW");assert.match(await sdpage.locator("#ds54-status").innerText(),/Filtered view: 1 of /);
  assert.equal(await sdpage.locator('tr:not([hidden]) td[data-ds51-col="description1"]').first().getAttribute("hidden"),"");
  await sdpage.locator('[data-ds51-toggle="description1"]').check();assert.equal(await sdpage.locator('td[data-ds51-col="description1"]').first().getAttribute("hidden"),null);
  await sdpage.getByText("Filter individual columns (combined)",{exact:true}).click();
  await sdpage.getByLabel("Filter Tags",{exact:true}).fill("handover");assert.match(await sdpage.locator("#ds54-status").innerText(),/Filtered view: 1 of /);
  await sdpage.getByLabel("Filter Filename",{exact:true}).fill("not-present");assert.match(await sdpage.locator("#ds54-status").innerText(),/0 of .*no matching rows/);
  await sdpage.getByLabel("Filter Filename",{exact:true}).fill("wide.csv");assert.match(await sdpage.locator("#ds54-status").innerText(),/Filtered view: 1 of /);
  await sdpage.locator("#ds54-reset").click();assert.deepEqual(await inventoryRows.evaluateAll(rs=>rs.map(r=>r.textContent)),initial);assert.match(await sdpage.locator("#ds54-status").innerText(),/All rows:/);
  const orders=()=>sdpage.locator("table.inventory-table").evaluateAll(ts=>ts.map(t=>{const keys=[...t.tHead.rows[0].cells].map(c=>c.textContent);const i=keys.indexOf("Size");return i<0?[]:[...t.tBodies[0].rows].map(r=>r.cells[i]?.textContent.match(/\(([0-9]+) B\)$/)?.[1]).filter(Boolean).map(Number)}));
  await sdpage.locator("#ds54-sort").selectOption("Size");for(const values of await orders())assert.deepEqual(values,[...values].sort((a,b)=>a-b));
  await sdpage.locator("#ds54-direction").selectOption("desc");for(const values of await orders())assert.deepEqual(values,[...values].sort((a,b)=>b-a));
  await sdpage.locator("#ds54-sort").selectOption("Filename");assert.match(await sdpage.locator("#ds54-status").innerText(),/Filename \(descending\)/);
  await sdpage.locator("#ds54-reset").click();assert.deepEqual(await inventoryRows.evaluateAll(rs=>rs.map(r=>r.textContent)),initial);
  await sdpage.locator("#collapse").click();await sdpage.locator("#ds54-search").fill("Project provenance");assert.match(await sdpage.locator("#ds54-status").innerText(),/Filtered view: 1 of /);assert(await sdpage.getByText("Project provenance",{exact:true}).isVisible());
  await sdpage.emulateMedia({media:"print"});assert(!(await sdpage.locator("#ds54-controls").isVisible()));assert(await sdpage.locator("#ds54-status").isVisible());await sdpage.pdf({format:"A4"});assert.deepEqual(sdRequests,[]);assert.deepEqual(sdErrors,[]);await off.close();
  const staticSDIR=await browser.newContext({offline:true,javaScriptEnabled:false});const staticPage=await staticSDIR.newPage();await staticPage.setContent(sdhtml);assert(!(await staticPage.locator("#ds54-controls").isVisible()));assert(await staticPage.getByText("Project provenance",{exact:true}).isVisible());await staticSDIR.close();
  assert.equal(await page.evaluate(n=>qaRead(n),sdir),sdhtml);
  console.log("PASS: Build 55 standalone SDIR offline global and combined column search, hidden metadata, numeric sort, reset, collapsed group disclosure, filtered print, static reading and immutable report");
  // Real local file:// report, not an HTTP imitation. Preserve the exact certified HTML bytes.
  const os=require("node:os"),{pathToFileURL}=require("node:url"),temp=fs.mkdtempSync(path.join(os.tmpdir(),"ds55-local-"));
  const firstFolder=path.join(temp,"Original suitcase"),movedFolder=path.join(temp,"Moved suitcase");
  fs.mkdirSync(firstFolder);fs.writeFileSync(path.join(firstFolder,sdir),sdhtml);fs.writeFileSync(path.join(firstFolder,localName),localBody);
  fs.writeFileSync(path.join(firstFolder,blockedName),"fixture only");
  const localContext=await browser.newContext({offline:true});
  try{
   const lp=await localContext.newPage(),requests=[],localErrors=[];lp.on("request",r=>requests.push(r.url()));lp.on("pageerror",e=>localErrors.push(e.message));
   await lp.goto(pathToFileURL(path.join(firstFolder,sdir)).href);await lp.waitForFunction(()=>document.querySelector("#ds55-link-status").textContent.includes("Double-click"));
   const label=lp.locator("[data-ds55-file]").filter({hasText:localName}),link=lp.getByRole("link",{name:"Open file: "+localName,exact:true});
   assert.equal(await link.getAttribute("href"),"./"+encodeURIComponent(localName));assert.equal(await link.getAttribute("target"),"_blank");assert.equal(await link.getAttribute("rel"),"noopener noreferrer");assert.equal(await lp.getByRole("link",{name:"Open file: "+blockedName,exact:true}).count(),0);
   assert.equal(localContext.pages().length,1);await label.click();assert.equal(localContext.pages().length,1);
   await lp.locator("#ds54-search").fill("Open file");assert.match(await lp.locator("#ds54-status").innerText(),/0 of .*no matching rows/);await lp.locator("#ds54-search").fill(localName);assert.match(await lp.locator("#ds54-status").innerText(),/Filtered view: 1 of /);
   const launch=async(action,folder)=>{const [tab]=await Promise.all([localContext.waitForEvent("page"),action()]);await tab.waitForLoadState("domcontentloaded");assert.equal(tab.url(),pathToFileURL(path.join(folder,localName)).href);assert.match(await tab.locator("body").innerText(),/Offline sibling file fixture/);assert.equal(await tab.evaluate(()=>window.opener===null),true);await tab.close()};
   await launch(()=>label.dblclick(),firstFolder);
   await launch(()=>link.click(),firstFolder);
   assert.deepEqual(localErrors,[]);assert(requests.every(u=>u.startsWith("file:")));assert.equal(sha(fs.readFileSync(path.join(firstFolder,sdir))),sha(sdhtml));
   await lp.close();fs.renameSync(firstFolder,movedFolder);
   const moved=await localContext.newPage();await moved.goto(pathToFileURL(path.join(movedFolder,sdir)).href);
   await launch(()=>moved.getByRole("link",{name:"Open file: "+localName,exact:true}).click(),movedFolder);
   assert.equal(sha(fs.readFileSync(path.join(movedFolder,sdir))),sha(sdhtml));assert.equal(fs.readFileSync(path.join(movedFolder,localName),"utf8"),localBody);await moved.close();
  }finally{await localContext.close();fs.rmSync(temp,{recursive:true,force:true});}
  standaloneReport=sdhtml;const hostedContext=await browser.newContext();const hosted=await hostedContext.newPage();await hosted.goto("http://127.0.0.1:"+server.address().port+"/__qa_sd55.html");assert.match(await hosted.locator("#ds55-link-status").innerText(),/local Suitcase folder/);assert.equal(await hosted.locator("a.ds55-open").count(),0);await hostedContext.close();
  assert.equal(await page.evaluate(n=>qaRead(n),sdir),sdhtml);
  console.log("PASS: Build 55 real file:// SDIR double-click and accessible link, encoded Unicode/space/percent/hash basename, moved Suitcase, blocked executable, no hosted navigation, no auto-opening, immutable report");
  await page.getByLabel("Retained SDIR snapshot").selectOption(sdir);await page.getByRole("button",{name:"Load metadata",exact:true}).click();await page.waitForFunction(()=>/Loaded 1 annotated files|DS-DIRECTORY refused:/.test(document.querySelector("#ds51-status").textContent));assert.match(await page.locator("#ds51-status").innerText(),/^Loaded 1 annotated files/);
  await page.locator("#dirSearch").fill("");await page.locator('#dirRows details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));assert.match(await page.locator('[data-ds51-edit="wide.csv"]').first().locator("..").locator("..").innerText(),/handover/);
  console.log("PASS: DS-DIRECTORY metadata, hidden-column search, immutable SDIR and Receipt, offline reveal and digest-checked restore");
  // Build 52: a second snapshot, a corrupt newer artifact, changed and new files, then an actual reopen and certification.
  await page.locator('[data-ds51-edit="wide.csv"]').first().click();await dlg.locator("textarea").nth(1).fill("Latest project context");await dlg.getByRole("button",{name:"Save metadata draft"}).click();
  await page.locator('#dirRows details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
  await page.locator('[data-ds51-edit="empty.bin"]').first().click();await dlg.locator("textarea").nth(0).fill("Old binary description");await dlg.getByRole("button",{name:"Save metadata draft"}).click();
  await page.locator('#exportDirectory').click();await page.waitForFunction(()=>/Published __DS__SDIR__|DS-DIRECTORY refused:/.test(document.querySelector("#ds51-status").textContent));assert.match(await page.locator("#ds51-status").innerText(),/Published __DS__SDIR__/);
  const later=(await page.evaluate(()=>qaFiles())).filter(n=>n.startsWith("__DS__SDIR__")&&n!==sdir);assert.equal(later.length,1);const latest= later[0];const latestHtml=await page.evaluate(n=>qaRead(n),latest);
  const bad="__DS__SDIR__20991231T235959999Z__00000000-0000-4000-8000-000000000001.html";
  await page.evaluate(async n=>{await qaPut(n,"<html>not a valid SDIR</html>");await qaPut("empty.bin","changed");await qaPut("new-resume.txt","new file")},bad);
  const oldEvidence=(await page.evaluate(()=>qaFiles())).filter(n=>/^__DS__(?:SDIR|RCPT)__/.test(n)).sort();
  // Reopening issues the normal fresh certificate, not another SDIR or Receipt.
  await page.locator("#chooseSuitcase").click();await page.locator("#ds47Certifier").fill("Analyst001");await page.locator("#ds50Project").fill("Project β");
  await page.locator("#cp040Certify").click();await page.waitForFunction(()=>!document.querySelector("#chooseSuitcase").disabled);
  await page.locator('[data-view="Directory"]').click();await page.locator('#dirRows').waitFor();const autoStatus=await page.locator("#ds51-status").innerText();assert.match(autoStatus,/Automatically loaded 1 annotated files/);assert(autoStatus.includes(latest));assert(autoStatus.includes("1 changed or missing files skipped"));assert(autoStatus.includes("1 invalid SDIR candidate"));assert(autoStatus.includes(bad));
  await page.locator('#dirRows details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));const resumed=page.locator('#dirRows tr').filter({has:page.locator('[data-ds51-edit="wide.csv"]')}).first();assert.match(await resumed.innerText(),/Latest project context/);assert.equal(await resumed.locator('[data-ds51-col="description1"]').getAttribute("hidden"),"");assert.match(await resumed.getAttribute("style"),/#FFFF00/);assert.match(await page.locator('[data-ds51-edit="empty.bin"]').first().innerText(),/Add metadata/);assert.match(await page.locator('[data-ds51-edit="new-resume.txt"]').first().innerText(),/Add metadata/);
  assert.deepEqual((await page.evaluate(()=>qaFiles())).filter(n=>/^__DS__(?:SDIR|RCPT)__/.test(n)).sort(),oldEvidence);assert.equal(await page.evaluate(n=>qaRead(n),latest),latestHtml);assert.equal(await page.evaluate(n=>qaRead(n),sdir),sdhtml);
  await page.getByLabel("Retained SDIR snapshot").selectOption(sdir);await page.getByRole("button",{name:"Load metadata",exact:true}).click();await page.waitForFunction(()=>document.querySelector("#ds51-status").textContent.startsWith("Loaded 1 annotated files"));assert.match(await resumed.innerText(),/Project provenance/);
  await page.locator("#refreshDir").click();await page.waitForFunction(()=>!document.querySelector("#refreshDir").disabled);assert.match(await resumed.innerText(),/Project provenance/);assert((await page.locator("#ds51-status").innerText()).includes(sdir));
  await page.getByRole("button",{name:"Load latest valid",exact:true}).click();await page.waitForFunction(n=>document.querySelector("#ds51-status").textContent.includes("Manual SDIR: "+n),latest);
  assert.match(await resumed.innerText(),/Latest project context/);
  console.log("PASS: Build 52 actual certified reopen, automatic latest valid SDIR fallback, old snapshot selection, hidden visibility, changed/new file handling, immutable evidence and refresh continuity");

  // Build 55: real SDIRs authored through the GUI become standalone Data Story evidence.
  await page.locator('[data-view="DS-DATASTORY"]').click();
  await story.getByRole("button",{name:"Inspect retained evidence"}).click();
  await page.waitForFunction(()=>document.querySelector("#ds49-status").textContent.includes("Select report scope"));
  await story.getByRole("checkbox",{name:"Directory History",exact:true}).check();
  await story.getByRole("checkbox",{name:"Suitcase Inventory",exact:true}).check();
  await story.getByRole("button",{name:"Preview report scope"}).click();
  await page.waitForFunction(()=>/Preview ready|Data Story refused/.test(document.querySelector("#ds49-status").textContent),{},{timeout:30000});
  assert.match(await story.locator("#ds49-status").innerText(),/Preview ready/);
  const dp=JSON.parse(await story.locator("pre").innerText());assert.deepEqual(dp.directory.validated,[sdir,latest]);assert.equal(dp.directory.latestForAnnotations,latest);assert.equal(dp.directory.unlinked,1);
  const beforeDirStory=await page.evaluate(()=>qaFiles());
  await story.getByRole("button",{name:"Generate and save Data Story"}).click();
  await page.waitForFunction(()=>/Saved __DS__DSTR__|Data Story refused/.test(document.querySelector("#ds49-status").textContent),{},{timeout:30000});
  assert.match(await story.locator("#ds49-status").innerText(),/Saved __DS__DSTR__/);
  const dirArtifacts=(await page.evaluate(()=>qaFiles())).filter(n=>!beforeDirStory.includes(n));assert.equal(dirArtifacts.length,2);
  const dHtml=await page.evaluate(n=>qaRead(n),dirArtifacts.find(n=>n.startsWith("__DS__DSTR__")));
  const dReceipt=await page.evaluate(n=>qaRead(n),dirArtifacts.find(n=>n.startsWith("__DS__RCPT__")));
  assert(dReceipt.includes("OUTPUT_SHA256: "+sha(dHtml)));assert(dReceipt.includes(latest));assert.equal(await page.evaluate(n=>qaRead(n),sdir),sdhtml);assert.equal(await page.evaluate(n=>qaRead(n),latest),latestHtml);
  const dh=await browser.newContext({offline:true});const dhp=await dh.newPage();await dhp.setContent(dHtml);
  await dhp.getByRole("link",{name:"Directory History",exact:true}).click();assert.match(await dhp.locator("#directory").textContent(),/Compared with exact validated prior SDIR/);
  assert.match(await dhp.locator("#directory").textContent(),/Old binary description/);
  const currentRow=dhp.locator("#inventory tr").filter({has:dhp.getByRole("cell",{name:"wide.csv",exact:true})});assert.match(await currentRow.innerText(),/Latest project context/);assert.match(await currentRow.innerText(),/#FFFF00/);
  const changedRow=dhp.locator("#inventory tr").filter({has:dhp.getByRole("cell",{name:"empty.bin",exact:true})});assert.match(await changedRow.innerText(),/Changed observation/);assert(!(await changedRow.innerText()).includes("Old binary description"));
  const addedRow=dhp.locator("#inventory tr").filter({has:dhp.getByRole("cell",{name:"new-resume.txt",exact:true})});assert.match(await addedRow.innerText(),/New \/ not recorded/);await dh.close();
  // Active session uses newly issued Certificate, not prior Directory publishers.
  await story.getByRole("button",{name:"Inspect retained evidence"}).click();await page.waitForFunction(()=>document.querySelector("#ds49-status").textContent.includes("Select report scope"));
  await story.getByLabel("Reporting period").selectOption("session");await story.getByRole("button",{name:"Preview report scope"}).click();
  await page.waitForFunction(()=>/Preview ready|Data Story refused/.test(document.querySelector("#ds49-status").textContent),{},{timeout:30000});assert.match(await story.locator("#ds49-status").innerText(),/Preview ready/);assert.deepEqual(JSON.parse(await story.locator("pre").innerText()).directory.validated,[]);
  console.log("PASS: Build 55 governed SDIR-aware Data Story, digest validation, exact historical predecessor, current observations, offline navigation and active-session isolation");
  // Build 64: confirmed whole-draft reset, Cancel, filtered and hidden values, retained publication and reopen.
  await page.locator('[data-view="Directory"]').click();
  await page.locator('#dirRows details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
  await page.locator('[data-ds51-edit="new-resume.txt"]').first().click();
  await dlg.locator("textarea").nth(0).fill("Hidden other file");
  await dlg.locator('input[placeholder="HEX or RGB; blank = default"]').nth(0).fill("ABCDEF");
  await dlg.locator('input').last().fill("other-tag");
  await dlg.getByRole("button",{name:"Save metadata draft"}).click();
  await page.locator("#dirSearch").fill("Latest project context");
  assert.equal(await page.locator('[data-ds51-edit="new-resume.txt"]').count(),0);
  const reset=page.getByRole("button",{name:"Clear All Annotations",exact:true});
  const priorToReset=await page.evaluate(()=>({names:qaFiles().sort(),writes:qaWriteCount()}));
  expectedDialog="dismiss";await reset.click();assert.equal(expectedDialog,null);assert.match(await resumed.innerText(),/Latest project context/);
  assert.deepEqual(await page.evaluate(()=>({names:qaFiles().sort(),writes:qaWriteCount()})),priorToReset);
  expectedDialog="accept";await reset.click();assert.equal(expectedDialog,null);
  assert.match(await page.locator("#ds51-status").innerText(),/All annotations cleared — draft only/);
  assert.deepEqual(await page.evaluate(()=>({names:qaFiles().sort(),writes:qaWriteCount()})),priorToReset);
  assert.equal(await page.locator("#dirSearch").inputValue(),"Latest project context");
  await page.locator("#dirSearch").fill("");await page.locator('#dirRows details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
  for(const file of ["wide.csv","new-resume.txt"]){
   const r=page.locator('#dirRows tr').filter({has:page.locator('[data-ds51-edit="'+file+'"]')}).first();
   assert.equal(await r.getAttribute("style"),null);
   assert.equal(await r.locator("[data-ds51-col]").count(),5);
   for(const cell of await r.locator("[data-ds51-col]").all())assert.equal(await cell.textContent(),"");
   assert.match(await r.getByRole("button").innerText(),/Add metadata/);
  }
  assert.equal(await resumed.locator('[data-ds51-col="description1"]').getAttribute("hidden"),"");
  await page.locator("#refreshDir").click();await page.waitForFunction(()=>!document.querySelector("#refreshDir").disabled);
  assert.match(await page.locator("#ds51-status").innerText(),/All annotations cleared/);
  const sourceBefore=await page.evaluate(()=>qaRead("wide.csv"));
  const priorReceipt=await page.evaluate(n=>qaRead(n),parsed.manifest.receipt);
  await page.locator("#exportDirectory").click();await page.waitForFunction(()=>/Published __DS__SDIR__|DS-DIRECTORY refused:/.test(document.querySelector("#ds51-status").textContent),{},{timeout:30000});
  assert.match(await page.locator("#ds51-status").innerText(),/^Published __DS__SDIR__/);
  const cleanNames=(await page.evaluate(()=>qaFiles())).filter(n=>!priorToReset.names.includes(n));assert.equal(cleanNames.length,2);
  const clean=cleanNames.find(n=>n.startsWith("__DS__SDIR__")),cleanHtml=await page.evaluate(n=>qaRead(n),clean);
  const C=require("./directory-core.js"),cleanParsed=C.parse(cleanHtml,clean);
  assert.equal(cleanParsed.manifest.prior,latest);assert(cleanParsed.manifest.files.every(f=>!C.has(f.metadata)));
  const cleanReceipt=await page.evaluate(n=>qaRead(n),cleanParsed.manifest.receipt);assert(cleanReceipt.includes(sha(cleanHtml)));assert(cleanReceipt.includes(latest));
  assert.equal(await page.evaluate(()=>qaRead("wide.csv")),sourceBefore);assert.equal(await page.evaluate(n=>qaRead(n),sdir),sdhtml);assert.equal(await page.evaluate(n=>qaRead(n),latest),latestHtml);assert.equal(await page.evaluate(n=>qaRead(n),parsed.manifest.receipt),priorReceipt);
  await page.locator("#chooseSuitcase").click();await page.locator("#ds47Certifier").fill("Analyst001");await page.locator("#ds50Project").fill("Project β");
  await page.locator("#cp040Certify").click();await page.waitForFunction(()=>!document.querySelector("#chooseSuitcase").disabled);
  await page.locator('[data-view="Directory"]').click();await page.locator("#ds51-status").waitFor();
  const cleanStatus=await page.locator("#ds51-status").innerText();assert.match(cleanStatus,/Automatically loaded 0 annotated files/);assert(cleanStatus.includes(clean));
  await page.getByLabel("Retained SDIR snapshot").selectOption(sdir);await page.getByRole("button",{name:"Load metadata",exact:true}).click();await page.waitForFunction(()=>document.querySelector("#ds51-status").textContent.startsWith("Loaded 1 annotated files"));
  await page.locator('#dirRows details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));assert.match(await resumed.innerText(),/Project provenance/);
  assert.equal(await page.evaluate(n=>qaRead(n),clean),cleanHtml);
  console.log("PASS: Build 64 confirmed whole-draft clear, Cancel, hidden and filtered annotations, no writes, refresh continuity, clean immutable SDIR and Receipt, automatic blank restore and historical recovery");
  await tree.locator("#newOrder").click();await page.locator("#draftName").fill("Master A");await page.locator("#nameForm button[type=submit]").click();
  assert.match(await page.locator("#ds46-master").innerText(),/Master A/);
  await feature("calculatedcolumn").click();assert.equal(await tree.locator(".wo-proc").count(),0);
  await page.locator("#ds46-add").click();await page.locator("#ds45Program").waitFor();
  await page.locator("#ds45Alias").fill("Test alias");await page.locator("#ds45Notes").fill("Draft survives navigation");
  assert.equal(await tree.locator(".wo-proc").count(),1);
  await feature("normalizedatetime").click();await page.locator("#ds46-add").click();await page.locator("#ds31Alias").waitFor();
  assert.equal(await tree.locator(".wo-proc").count(),2);
  await tree.getByRole("button",{name:"Create Calculated Column",exact:true}).click();
  assert.equal(await page.locator("#ds45Alias").inputValue(),"Test alias");assert.equal(await page.locator("#ds45Notes").inputValue(),"Draft survives navigation");
  await feature("expandvector").click();await page.locator("#ds46-add").click();await page.locator("#ds61-vector-config").waitFor();assert.match(await page.locator("#ds61-vector-config").innerText(),/Fixed delimiter/);assert.equal(await page.locator("#ds61Declared").isChecked(),false);assert(await page.locator("#ds38Run").isDisabled());await page.locator("#ds61Mode").selectOption("hierarchy");await page.locator("#ds61Col3").waitFor();assert(await page.locator("#ds38Run").isDisabled());
  await feature("@grouped").click();await page.locator("#ds46-add").click();await page.locator("#ds44GroupAdd").waitFor();
  assert.equal(await tree.locator(".wo-proc").count(),4);
  await feature("changelettercase").click();await page.locator("#ds46-add").click();await page.locator("#ds62-case-config").waitFor();
  assert.deepEqual(await page.locator("#ds62Mode option").evaluateAll(xs=>xs.map(x=>x.value)),["UPPER","LOWER","SENTENCE_CASE","TITLE_CASE"]);
  await page.locator("#ds62Mode").selectOption("TITLE_CASE");assert(await page.locator("#ds38Run").isDisabled());
  assert.equal(await tree.locator(".wo-proc").count(),5);
  await cat.locator("#ds34Nav").click();assert.equal(await heading.innerText(),"Preview Data");
  await page.locator('[data-ds46-shortcut="ds30-workflow"]').click();assert.equal(await page.locator("#ds30-workflow").count(),1);
  const csvNav=page.locator("#ds65-csv-nav"),splitPanel=page.locator("#ds42-file-utilities"),combinePanel=page.locator("#ds43-combine-utility");
  assert.equal(await splitPanel.isVisible(),false);assert.equal(await combinePanel.isVisible(),false);
  await csvNav.locator("summary").click();assert(await csvNav.locator("#ds65-encoding-nav").isDisabled());
  assert.equal(await csvNav.locator("#ds65-encoding-nav").innerText(),"Windows-1252 CSV to UTF-8");
  await csvNav.locator('[data-ds46-shortcut="ds42-file-utilities"]').click();
  assert(await splitPanel.isVisible());assert.equal(await combinePanel.isVisible(),false);assert.equal(await page.locator("#ds42-source").count(),1);
  await page.locator("#ds42-prefix").fill("preserved");
  await csvNav.locator('[data-ds46-shortcut="ds43-combine-utility"]').click();
  assert(await combinePanel.isVisible());assert.equal(await splitPanel.isVisible(),false);assert.equal(await page.locator("#ds43-files").count(),1);
  await csvNav.locator('[data-ds46-shortcut="ds42-file-utilities"]').click();assert.equal(await page.locator("#ds42-prefix").inputValue(),"preserved");
  await tree.getByRole("button",{name:"Master A",exact:true}).click();assert.equal(await heading.innerText(),"Master A");assert.equal(await splitPanel.isVisible(),false);assert.equal(await combinePanel.isVisible(),false);
  const groups=cat.locator("details");
  await groups.nth(1).locator("summary").click();assert.equal(await groups.nth(1).getAttribute("open"),null);
  await cat.locator("#ds34Nav").click();assert.equal(await groups.nth(1).getAttribute("open"),null);
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log("PASS: actual Chromium Personal Suitcase certification, 16,384 header inventory, search and selection, full dictionary export with linked receipt, and inherited navigation");
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
