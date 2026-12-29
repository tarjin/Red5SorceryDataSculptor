"use strict";
const fs=require("node:fs"),crypto=require("node:crypto"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process");
const candidate=fs.readFileSync("candidate/cp042-build81-build-details/index.html","utf8");
assert.equal(candidate.split("81-preview").length-1,3);
assert.equal(fs.readFileSync("app/index.html","utf8"),candidate.replaceAll("81-preview","81-production"));
assert.deepEqual(fs.readFileSync("app/build81/build-manifest.json"),fs.readFileSync("candidate/cp042-build81-build-details/build-manifest.json"));
const manifest=JSON.parse(fs.readFileSync("app/build81/build-manifest.json"));
assert.equal(manifest.build,81);assert.equal(manifest.sourceRevision,"6d75636c1858430867f288f74a9f3b6327063c1c");
const lines=fs.readFileSync("app/SHA256SUMS.txt","utf8").split("\n").filter(s=>/  (index\.html|build81\/build-manifest\.json)$/.test(s));assert.equal(lines.length,2);
for(const line of lines){const [h,p]=line.split("  ");assert.equal(crypto.createHash("sha256").update(fs.readFileSync("app/"+p)).digest("hex"),h);}
if(process.argv.includes("--remote")){
 const base="26d2d62b1a96abdd8a602c6c2eeda7538b8c3684";
 const changed=execFileSync("git",["diff","--name-only",base,"HEAD"],{encoding:"utf8"}).trim().split("\n");
 const fixed=new Set(["README.md","index.html","app/index.html","app/README.md","app/SHA256SUMS.txt","app/ai-page.template.html","app/DS-WORKFLOW-LANGUAGE-REFERENCE.md","app/build81/build-manifest.json","app/how-it-works/index.html",".github/workflows/build81-production.yml"]);
 assert.deepEqual(changed.filter(p=>!fixed.has(p)&&!p.startsWith("release81-production/")&&!p.startsWith("app/docs/")&&!p.startsWith("app/ai/")),[]);
 assert.equal(execFileSync("git",["diff","--name-only",base,"HEAD","--","app/docs/examples/*.dsworkflow","app/docs/examples/*.csv"],{encoding:"utf8"}).trim(),"");
}
console.log("PASS exact approved preview parity except three release identity strings; immutable manifest, unchanged engine assets and example definitions");
