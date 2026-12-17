// Static artifact and clipboard contract tests. These are not native-browser tests.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const read=name=>fs.readFileSync(path.join(__dirname,name));
const source=read("DS-WORKFLOW-LANGUAGE-REFERENCE.md");
const page=read("ai/index.html");
const pdf=read("ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf");
const manifest=JSON.parse(read("ai/documentation-manifest.json"));
const html=page.toString("utf8");
const payload=html.match(/<script id="ai-documentation" type="application\/json">([\s\S]*?)<\/script>/)[1];
const program=html.match(/<script>\s*("use strict";[\s\S]*?)<\/script>/)[1];
const digest=b=>crypto.createHash("sha256").update(b).digest("hex");

test("Workflow assistance is a safe separate-tab link, not an AI integration",()=>{
 const adapter=require("./read-active-ui.cjs")().bytes.toString("utf8");
 assert.match(adapter, /id="ds30-ai-assistance" href="ai\/" target="_blank" rel="noopener noreferrer"/);
 assert.match(adapter, /DS-WORKFLOW<\/h2>\s*<a id="ds30-ai-assistance"/);
 assert(adapter.indexOf("ds30-ai-assistance")<adapter.indexOf("ds30-open"));
 assert(adapter.indexOf("ds30-ai-assistance")<adapter.indexOf("ds30-drop"));
 assert.match(adapter, /layout\.before\(panel\)/);
});
test("clipboard payload is byte-for-byte canonical Markdown and generated files match manifest",()=>{
 assert.deepEqual(Buffer.from(JSON.parse(payload),"utf8"),source);
 assert.equal(manifest.source,"DS-WORKFLOW-LANGUAGE-REFERENCE.md");
 assert.equal(manifest.source_sha256,digest(source));
 assert.equal(manifest.page_sha256,digest(page));
 assert.equal(manifest.pdf_sha256,digest(pdf));
 assert.match(pdf.toString("latin1",0,8),/^%PDF-/);
 assert.match(html,/href="DS-WORKFLOW-LANGUAGE-REFERENCE\.pdf" download="DS-WORKFLOW-LANGUAGE-REFERENCE\.pdf"/);
 assert.match(html,/href="\.\.\/DS-WORKFLOW-LANGUAGE-REFERENCE\.md"/);
 assert.match(html,/Copy AI Documentation/);
 assert.match(html,/Download PDF/);
 assert.match(html,/does not copy any source records/);
 assert(!/<(?:script|link)[^>]+(?:src|href)="https?:/i.test(html),"No external script or stylesheet");
});
function harness(clipboard){
 const els=new Map(),copies=[];
 for(const id of ["copy-doc","copy-status","manual-copy","manual-text","ai-documentation"]){
   els.set(id,{disabled:true,hidden:true,open:false,value:"",textContent:"",dataset:{},focus(){this.focused=true},select(){this.selected=true},addEventListener(ev,cb){assert.equal(ev,"click");this.click=cb;}});
 }
 els.get("ai-documentation").textContent=payload;
 const context=vm.createContext({document:{getElementById:id=>els.get(id)},navigator:clipboard===undefined?{}:{clipboard:{writeText:async t=>{copies.push(t);return clipboard(t)}}}});
 vm.runInContext(program,context);
 return {get:id=>els.get(id),copies,click:()=>els.get("copy-doc").click()};
}
test("copy is explicitly user-triggered, copies only the static reference and reports success after write",async()=>{
 const x=harness(async()=>{});
 assert.deepEqual(x.copies,[]);
 assert.equal(x.get("copy-doc").disabled,false);
 await x.click();
 assert.deepEqual(x.copies,[source.toString("utf8")]);
 assert.match(x.get("copy-status").textContent,/documentation copied/);
 assert.equal(x.get("copy-status").dataset.error,"false");
 assert.equal(x.get("manual-copy").hidden,true);
 assert.equal(x.get("copy-doc").disabled,false);
});
test("clipboard rejection or absence exposes exact text for manual selection without false success",async()=>{
 for(const clipboard of [async()=>{throw Error("denied")},undefined]){
  const x=harness(clipboard);await x.click();
  assert.equal(x.get("manual-copy").hidden,false);
  assert.equal(x.get("manual-copy").open,true);
  assert.equal(x.get("manual-text").value,source.toString("utf8"));
  assert.equal(x.get("manual-text").selected,true);
  assert.equal(x.get("copy-status").dataset.error,"true");
  assert.match(x.get("copy-status").textContent,/Automatic copy unavailable/);
  assert.equal(x.get("copy-doc").disabled,false);
 }
});
