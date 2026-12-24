"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const r=n=>fs.readFileSync(path.join(__dirname,n));
const source=r("docs/DATA-SCULPTOR-HANDBOOK.md"),pdf=r("docs/DATA-SCULPTOR-HANDBOOK.pdf"),page=r("docs/index.html").toString(),ai=r("ai/index.html").toString();
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
const manifest=JSON.parse(r("docs/manifest.json"));
test("one versioned source: aliases, clipboard, HTML and PDF manifest",()=>{
 assert.equal(manifest.revision,"2026-12-24 h03-candidate");
 assert.deepEqual(source,r("docs/USER-DOCUMENTATION.md"));assert.deepEqual(source,r("DS-WORKFLOW-LANGUAGE-REFERENCE.md"));
 assert.deepEqual(pdf,r("docs/USER-DOCUMENTATION.pdf"));assert.deepEqual(pdf,r("ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"));
 const payload=ai.match(/<script id="ai-documentation" type="application\/json">([\s\S]+?)<\/script>/);
 assert.equal(JSON.parse(payload[1]),source.toString());
 for(const [n,h] of Object.entries(manifest.sha256))assert.equal(hash(r("docs/"+n)),h,n);
 assert.equal(hash(source),manifest.language_sha256.source_sha256);
 assert.equal(hash(pdf),manifest.language_sha256.pdf_sha256);
 assert.equal(hash(r("ai/index.html")),manifest.language_sha256.page_sha256);
 assert.match(page,/<h1>The Data Sculptor Handbook<\/h1>/);
});
test("AI Assistance is a focused collaboration page, not a second manual",()=>{
 const visible=ai.split('<script id="ai-documentation"')[0];
 for(const phrase of ["Read the Handbook","Copy Handbook for AI","Download PDF","Download Markdown","Work with your preferred AI","Your data stays yours"])assert(visible.includes(phrase),phrase);
 assert(visible.indexOf("Copy Handbook for AI")<visible.indexOf("Work with your preferred AI"));
 assert(!visible.includes("Build 65 — workspace navigation and visual identity"));
 assert(!visible.includes("DS-DIRECTORY — why annotate a Suitcase?"));
 assert.match(visible,/href="\.\.\/docs\/DATA-SCULPTOR-HANDBOOK\.md"/);
 assert.match(visible,/href="\.\.\/docs\/DATA-SCULPTOR-HANDBOOK\.pdf"/);
});
test("all legacy task and feature anchors, example downloads and planned DS-DASH naming",()=>{
 const expected=JSON.parse(r("docs/how-to-recipes.json"));
 assert.equal(Object.keys(expected).length,75);assert.equal(manifest.feature_count,44);assert.equal(manifest.workflow_examples,63);
 for(const id of Object.keys(expected))assert(page.includes('id="task-'+id+'"'),id);
 for(const l of r("docs/features.tsv").toString().trim().split("\n").slice(1)){const id=l.split("\t")[0];assert(page.includes('id="feature-'+id+'"'),id);}
 for(const rec of Object.values(expected))for(const s of rec.steps.filter(s=>s.workflow)){
  assert(page.includes('download="'+s.filename+'"'),s.filename);
  assert(page.includes(Buffer.from(s.workflow).toString("base64")),s.filename);
 }
 const md=source.toString();
 assert(!md.includes("DS-DASHBOARD"));assert(md.includes("Maximum 6 × 6, 36 positions per grid"));
 for(const phrase of ["Reporting period","Data as-of date","Publication timestamp","Historical dashboard versioning","45 chart panels","STATS and GEO remain disabled","not implemented in Build 65"])assert(md.includes(phrase),phrase);
});

test("guided materialization and exclusive Workflow workspace documented consistently",()=>{
 const md=source.toString();
 for(const phrase of ["Personal Suitcases; Workflow; Data Preparation; Profiles","neither Personal Suitcases nor any feature or Work Order editor displays a Workflow drop zone","Select Source and Materialize Columns shortcut","live read-only DS-STEPS preview","Nothing is created or executed merely by browsing","fresh explicit certification","multi-Work-Order execution support"])assert(md.includes(phrase),phrase);
 assert(!md.includes("located below the Suitcases workspace on the main page"));
 assert(!md.includes("Workflow below the main Suitcases workspace"));
 assert(ai.split('<script id="ai-documentation"')[0].includes("select Workflow in the left navigation"));
});

test("compact attribution line and separate Canadian line agree with current UI",()=>{
 const md=source.toString();
 assert(md.includes("Designed for desktops and laptops. is followed on the same line by Developed by Tarjin Rahman & Spock (ChatGPT)"));
 assert(md.includes("the Canadian flag and purple Proudly developed in Canada text remain on their own final line"));
 assert(!md.includes("credit on its own line"));
});
