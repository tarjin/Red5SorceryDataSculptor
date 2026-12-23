"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const patch=read("patch-generated.js"),start=patch.indexOf(" // Build 65 presentation only."),end=patch.indexOf(" return html;",start);
assert(start>=0&&end>start);
const apply=new Function("html",'const exact=(a,b)=>{if(html.split(a).length!==2)throw Error("anchor mismatch: "+a);html=html.replace(a,()=>b)};'+patch.slice(start,end)+" return html;");
const fixture='<!doctype html><html><head><style>:root{color-scheme:dark;--text:#eee8f4;--line:#352942;--raised:#1b1524;--purple:#c4a0ff}input[type=text]{background:#0d0a13;color:var(--text);border:1px solid var(--line)}</style></head><body><aside><div class="wo-procedures-title eyebrow">Procedures</div></aside><div id="cp040Context"><label class="field"><span>Purpose of this Suitcase · required</span><textarea id="cp040Purpose" maxlength="8000"></textarea><span id="cp041PurposeCount"></span></label><label class="field">Certifier ID (required)<input id="ds47Certifier" type="text" required><small id="ds47Current">8–150 characters</small></label><label class="field">Project ID (optional)<input id="ds50Project" type="text"></label><input id="file" type="file"><input id="radio" type="radio"><input id="check" type="checkbox"><input id="num" type="number"><input id="submit" type="submit"><button id="disabled" disabled>Disabled</button><button id="certify">Certify</button></div></body></html>';
test("UI patch changes only presentation; required fields and workspace labels",()=>{
 const html=apply(fixture);
 assert.match(html,/class="wo-procedures-title eyebrow">Work Orders<\/div>/);
 assert.match(html,/id="cp040Purpose" required aria-describedby="cp041PurposeCount"/);
 assert.match(html,/id="ds47Certifier" aria-describedby="ds47Current" type="text" required/);
 assert.match(html,/id="ds50Project" type="text"/);
 assert.equal((html.match(/id="ds65-theme"/g)||[]).length,1);
 assert.throws(()=>apply(fixture.replace('id="cp040Purpose"','id="missing"')),/anchor mismatch/);
});
test("launcher pins changed modules and engine base remains inherited",()=>{
 const launch=read("index.html");new vm.Script(launch.slice(launch.indexOf("<script>")+8,launch.lastIndexOf("</script>")));
 for(const n of ["patch-generated.js","governance-ui.js","datastory-core.js","navigation-ui.js"]){
  const h=crypto.createHash("sha256").update(read(n)).digest("hex");
  assert.ok(launch.includes('["'+n+'","'+h+'"]'),n);
 }
 assert.ok(launch.includes('assetUrl.searchParams.set("sha256",expected)'));
 assert.ok(launch.includes('fetch(assetUrl,{cache:"no-store"})'));
 assert.ok(launch.includes("938734c2216c93de73c46a45c4d199c92af4188114be74a36ec6a2ff6d93fc6e"));
});
test("actual Chromium computes shared required style and controls remain native and keyboard operable", async t=>{
 const {chromium}=require("playwright");
 const executablePath=process.env.DS_CHROMIUM||chromium.executablePath();
 if(!fs.existsSync(executablePath)){t.skip("Chromium executable not installed; run in browser qualification environment");return;}
 const browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768}});await page.setContent(apply(fixture));
  const style=await page.evaluate(()=>{let e=id=>document.getElementById(id),css=(id,p)=>getComputedStyle(e(id))[p];return {purpose:css("cp040Purpose","backgroundColor"),certifier:css("ds47Certifier","backgroundColor"),project:css("ds50Project","backgroundColor"),purposeBorder:css("cp040Purpose","borderTopColor"),certBorder:css("ds47Certifier","borderTopColor"),number:css("num","backgroundColor"),file:css("file","backgroundColor"),radio:css("radio","accentColor"),fileButton:getComputedStyle(e("file"),"::file-selector-button").backgroundColor,required:[e("cp040Purpose").required,e("ds47Certifier").required,e("ds50Project").required],disabled:e("disabled").disabled}});
  assert.equal(style.purpose,style.certifier);assert.equal(style.purposeBorder,style.certBorder);assert.notEqual(style.purpose,style.project);assert.deepEqual(style.required,[true,true,false]);assert.equal(style.radio,"rgb(196, 160, 255)");assert.equal(style.fileButton,"rgb(27, 21, 36)");assert.equal(style.disabled,true);
  await page.locator("#cp040Purpose").focus();await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.id),"ds47Certifier");
  await page.keyboard.type("Researcher 001");assert.equal(await page.locator("#ds47Certifier").inputValue(),"Researcher 001");
  await page.setViewportSize({width:375,height:812});assert.equal(await page.locator("#ds47Certifier").isVisible(),true);
 }finally{await browser.close();}
});
