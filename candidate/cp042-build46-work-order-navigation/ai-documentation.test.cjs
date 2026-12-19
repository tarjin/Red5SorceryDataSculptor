// Documentation release gate: node --test ai-documentation.test.cjs
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const vm=require("node:vm");
const read=name=>fs.readFileSync(path.join(__dirname,name));
const source=read("DS-WORKFLOW-LANGUAGE-REFERENCE.md");
const html=read("ai/index.html");
const pdf=read("ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf");
const manifest=JSON.parse(read("ai/documentation-manifest.json"));
const hash=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
const payload=html.toString().match(/<script id="ai-documentation" type="application\/json">([\s\S]+?)<\/script>/);
test("canonical guide, embedded text, generated PDF and manifest agree",()=>{
  assert.equal(manifest.source,"DS-WORKFLOW-LANGUAGE-REFERENCE.md");
  assert.equal(hash(source),manifest.source_sha256);
  assert.equal(hash(html),manifest.page_sha256);
  assert.equal(hash(pdf),manifest.pdf_sha256);
  assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
  assert(payload);
  assert.equal(JSON.parse(payload[1]),source.toString());
  assert.equal(read("ai-page.template.html").toString().replace("__AI_DOCUMENTATION_JSON__",payload[1]),html.toString());
});
test("current LABS version, scope, privacy, navigation and capability limits",()=>{
  const md=source.toString(), page=html.toString();
  assert.match(md,/CP042 Build 46 Work Order Navigation LABS candidate/);
  assert.match(page,/Matches the CP042 Build 46 Work Order Navigation LABS candidate/);
  assert.match(md,/Build 46 navigation and human\/AI round trip/);
  assert.match(md,/Group-wise and sequential DS-CALC modes are planned, not supported by Build 46/);
  assert.match(md,/Multi-Work-Order sequences can parse but cannot execute yet/);
  assert.match(md,/not a DS-WORKFLOW or DS-STEPS executable operation/);
  assert.doesNotMatch(md,/Build 46 group-wise|Build 47 sequential|cp042-build33-build-csv\/|Build 45 DS-CALC development candidate/);
});
test("Copy AI Documentation and manual fallback use exactly the canonical Markdown",async()=>{
  const els={};
  for(const id of ["copy-doc","copy-status","manual-copy","manual-text","ai-documentation"]){
    els[id]={dataset:{},disabled:true,hidden:true,open:false,addEventListener(event,fn){this[event]=fn;},focus(){this.focused=true;},select(){this.selected=true;}};
  }
  els["ai-documentation"].textContent=payload[1];
  const js=html.toString().match(/<script>\s*([\s\S]+?)<\/script>/)[1];
  let copied="";
  const context={document:{getElementById:id=>els[id]},navigator:{clipboard:{writeText:async value=>{copied=value;}}}};
  vm.runInNewContext(js,context);
  assert.equal(els["copy-doc"].disabled,false);
  await els["copy-doc"].click();
  assert.equal(copied,source.toString());
  assert.equal(els["copy-status"].dataset.error,"false");
  context.navigator.clipboard.writeText=async()=>{throw Error("Denied");};
  await els["copy-doc"].click();
  assert.equal(els["manual-text"].value,source.toString());
  assert.equal(els["manual-copy"].hidden,false);
  assert.equal(els["manual-text"].selected,true);
  assert.equal(els["copy-status"].dataset.error,"true");
});
