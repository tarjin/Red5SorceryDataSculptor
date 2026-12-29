"use strict";
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const c='candidate/cp042-build84-workflow-governance/',a='app/',read=p=>fs.readFileSync(p,'utf8');
const candidate=read(c+'index.html'),production=read(a+'index.html');
assert.equal(production,candidate.replaceAll('84-preview','84-production').replaceAll('Build 84 Preview','Build 84').replace('Opening Build #83…','Opening Build #84…').replace('Data Sculptor Build 84 is a candidate, not Production.','Data Sculptor Build 84 introduces governed workflow preservation.'));
assert.deepEqual(fs.readFileSync(a+'build84/build-manifest.json'),fs.readFileSync(c+'build-manifest.json'));
const m=JSON.parse(read(a+'build84/build-manifest.json')),old=JSON.parse(read(a+'build83/build-manifest.json'));assert.equal(m.build,84);for(const k of ['sourceRevision','dependencies','retainedKernel','rust','target','architecture'])assert.deepEqual(m[k],old[k]);
new vm.Script(production.match(/<script>([\s\S]*)<\/script>/)[1]);
for(const f of fs.readdirSync(c+'docs/examples').filter(n=>/\.(csv|dsworkflow)$/.test(n)))assert.deepEqual(fs.readFileSync(a+'docs/examples/'+f),fs.readFileSync(c+'docs/examples/'+f));
for(const line of read(a+'SHA256SUMS.txt').split('\n').filter(s=>/  (index\.html|how-it-works\/index\.html|build84\/build-manifest\.json)$/.test(s))){const [h,p]=line.split('  ');assert.equal(crypto.createHash('sha256').update(fs.readFileSync(a+p)).digest('hex'),h);}
assert.match(read(a+'docs/DATA-SCULPTOR-HANDBOOK.md'),/CP042 Build 84 DS-Web Production/);
assert.match(read('index.html'),/Build 84 is the current release/);assert.match(read('index.html'),/AI Assistance \(h27\) match Build 84/);
console.log('PASS exact qualified candidate parity except release identity, immutable manifest, unchanged analytical provenance and example bytes');
