'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const base='263253d84a820f679acd2d81a680c2dd0cdc0e60',dir='candidate/cp042-build83-linux-bundle/';
const text=p=>fs.readFileSync(p,'utf8'),cand=text(dir+'index.html'),prod=text('app/index.html');
assert.equal(cand.split('83-preview').length,4);
assert.equal(prod,cand.replaceAll('83-preview','83-production'));
assert.deepEqual(fs.readFileSync('app/build83/build-manifest.json'),fs.readFileSync(dir+'build-manifest.json'));
const m=JSON.parse(text('app/build83/build-manifest.json')),old=JSON.parse(text('app/build82/build-manifest.json'));
assert.equal(m.build,83);assert.equal(m.sourceRevision,'cd4e7d8fe8093e1b775e3d10c98fba91bf2a2e99');
assert.deepEqual(m.dependencies,old.dependencies);assert.deepEqual(m.retainedKernel,old.retainedKernel);assert.equal(m.rust,old.rust);
const pins=x=>[...x.matchAll(/\["([^"]+)","([a-f0-9]{64})"\]/g)].map(m=>m[0]);assert.deepEqual(pins(prod),pins(execFileSync('git',['show',base+':app/index.html'],{encoding:'utf8'})));
new vm.Script(prod.match(/<script>([\s\S]*)<\/script>/)[1]);
for(const n of fs.readdirSync('app/docs/examples').filter(n=>/\.(csv|dsworkflow)$/.test(n)))assert.deepEqual(fs.readFileSync('app/docs/examples/'+n),fs.readFileSync(dir+'docs/examples/'+n));
const lines=text('app/SHA256SUMS.txt').split('\n').filter(s=>/  (index\.html|how-it-works\/index\.html|build83\/build-manifest\.json)$/.test(s));assert.equal(lines.length,3);
for(const line of lines){const [h,p]=line.split('  ');assert.equal(crypto.createHash('sha256').update(fs.readFileSync('app/'+p)).digest('hex'),h);}
const d=text('app/docs/DATA-SCULPTOR-HANDBOOK.md');assert(d.includes('Handbook revision: 2026-12-29 h23.')&&d.includes('designed primarily for autonomous AI agents')&&d.includes('Humans can also use DS-CLI directly')&&!d.includes('h23-candidate'));
for(const p of ['index.html','investors/index.html']){const h=text(p);assert(h.includes('DS-PortableWeb')&&h.includes('DS-CLI')&&!h.includes('per installation')&&!h.includes('Windows-only perpetual'));}
if(process.argv.includes('--remote')){
 const changed=execFileSync('git',['diff','--name-only',base,'HEAD'],{encoding:'utf8'}).trim().split('\n');
 const fixed=new Set(['README.md','index.html','investors/index.html','app/index.html','app/README.md','app/SHA256SUMS.txt','app/ai-page.template.html','app/DS-WORKFLOW-LANGUAGE-REFERENCE.md','app/build83/build-manifest.json','app/how-it-works/index.html','.github/workflows/build83-production.yml']);
 assert.deepEqual(changed.filter(p=>!fixed.has(p)&&!p.startsWith('release83-production/')&&!p.startsWith('app/docs/')&&!p.startsWith('app/ai/')),[]);
 assert.equal(execFileSync('git',['diff','--name-only',base,'HEAD','--','app/docs/examples/*.dsworkflow','app/docs/examples/*.csv'],{encoding:'utf8'}).trim(),'');
}
console.log('PASS accepted app parity except three production identity strings; build manifest, frozen asset pins, examples and synchronized h23 Production offer');
