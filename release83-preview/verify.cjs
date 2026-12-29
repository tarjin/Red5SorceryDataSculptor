const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const base='100504a87fd6d8a24e07acb25f8c752ad6f896f0',dir='candidate/cp042-build83-linux-bundle/';
const text=p=>fs.readFileSync(p,'utf8');
const s=text(dir+'index.html'),prior=text('app/index.html'),m=JSON.parse(text(dir+'build-manifest.json')),old=JSON.parse(text('app/build82/build-manifest.json'));
assert.equal(m.build,83);assert.deepEqual(m.dependencies,old.dependencies);assert.deepEqual(m.retainedKernel,old.retainedKernel);assert.equal(m.rust,old.rust);
assert.equal(execFileSync('git',['diff','--name-only',base,'--','app','index.html'],{encoding:'utf8'}).trim(),'');
const pins=x=>[...x.matchAll(/\["([^"]+)","([a-f0-9]{64})"\]/g)].map(m=>m[0]);assert.deepEqual(pins(s),pins(prior));
const script=s.match(/<script>([\s\S]*)<\/script>/)[1];new vm.Script(script);
let source=text('app/navigation-ui.js');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'249e7074ac8e640e19f03aca679b3fdcbdc02c9ceb507fda63fc64772e053c16');
const block=script.match(/if\(name==="navigation-ui.js"\)\{\n    for\(const \[a,b\] of ([\s\S]*?)\) \{if\(source.split/)[1];
for(const [a,b] of JSON.parse(block)){assert.equal(source.split(a).length,2,a);source=source.replace(a,()=>b)}
new vm.Script(source);assert(source.includes('Linux Bundle — AI Agents &amp; PortableWeb'));assert(source.includes('Linux Bundle — Coming Soon'));assert(source.includes('For native Linux, with planned support for Windows 11 via WSL 2.'));
for(const n of fs.readdirSync('app/docs/examples').filter(n=>/\.(csv|dsworkflow)$/.test(n)))assert.deepEqual(fs.readFileSync(dir+'docs/examples/'+n),fs.readFileSync('app/docs/examples/'+n));
console.log('PASS exact unchanged Production and asset pins, syntax and menu anchors, immutable build dependencies, byte-identical workflow examples.');
