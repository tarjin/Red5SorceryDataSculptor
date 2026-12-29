"use strict";
const fs=require("node:fs"),crypto=require("node:crypto"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process");
const candidate=fs.readFileSync("candidate/cp042-build82-sort-build-csv/index.html","utf8");
assert.equal([...candidate.matchAll(/(?<!ds)82-preview/g)].length,3);
assert.equal(fs.readFileSync("app/index.html","utf8"),candidate.replace(/(?<!ds)82-preview/g,"82-production"));
assert.deepEqual(fs.readFileSync("app/build82/build-manifest.json"),fs.readFileSync("candidate/cp042-build82-sort-build-csv/build-manifest.json"));
const manifest=JSON.parse(fs.readFileSync("app/build82/build-manifest.json"));
assert.equal(manifest.build,82);assert.equal(manifest.sourceRevision,"2d86fa3af4e02a9157419c93423fab15ebbb7b0d");
const lines=fs.readFileSync("app/SHA256SUMS.txt","utf8").split("\n").filter(s=>/  (index\.html|how-it-works\/index\.html|build82\/build-manifest\.json)$/.test(s));assert.equal(lines.length,3);
for(const line of lines){const [h,p]=line.split("  ");assert.equal(crypto.createHash("sha256").update(fs.readFileSync("app/"+p)).digest("hex"),h);}
if(process.argv.includes("--remote")){
 const base="9d55d230e32e3a68d9b3af6f3fb4895e09a247c0";
 const changed=execFileSync("git",["diff","--name-only",base,"HEAD"],{encoding:"utf8"}).trim().split("\n");
 const fixed=new Set(["README.md","index.html","app/index.html","app/README.md","app/SHA256SUMS.txt","app/ai-page.template.html","app/DS-WORKFLOW-LANGUAGE-REFERENCE.md","app/build82/build-manifest.json","app/how-it-works/index.html",".github/workflows/build82-production.yml"]);
 assert.deepEqual(changed.filter(p=>!fixed.has(p)&&!p.startsWith("release82-production/")&&!p.startsWith("app/docs/")&&!p.startsWith("app/ai/")),[]);
 assert.equal(execFileSync("git",["diff","--name-only",base,"HEAD","--","app/docs/examples/*.dsworkflow","app/docs/examples/*.csv"],{encoding:"utf8"}).trim(),"app/docs/examples/10-Compound-Materialize-and-Sort.dsworkflow");
}
console.log("PASS exact approved preview parity except three release identity strings; immutable manifest, unchanged engine assets and example definitions");
