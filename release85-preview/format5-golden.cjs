'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const D=require('../app/build85/format5-core.js'),root=path.join(__dirname,'frozen-format5'),m=JSON.parse(fs.readFileSync(path.join(root,'fixture-manifest.json')));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{let positives=0,refusals=0;for(const c of m.cases){
 const p=path.join(root,c.certificate),b=fs.readFileSync(p),meta=fs.readFileSync(path.join(root,c.metadata));assert.equal(sha(b),c.htmlSha256);assert.equal(sha(meta),c.metadataSha256);
 const r=await D.verify(path.basename(p),b,c.linkedCertificateSha256,async n=>{const z=path.join(path.dirname(p),n);return fs.existsSync(z)?fs.readFileSync(z):null});
 assert.equal(r.status,c.expected,c.id);
 if(r.status==='VALID'){assert.equal(D.jcs(r.metadata),meta.toString('utf8'));assert.deepEqual(Buffer.from(D.render(r.metadata)),b);assert.equal(r.linkedDigestChecked,true);positives++}else refusals++;
 assert.equal(r.authorizesExecution,false);console.log('PASS',c.id,r.status);
}
assert.deepEqual([positives,refusals],[5,19]);
for(const t of ['{"x":1,"x":2}','{"a":{"x":1,"x":2}}','"\\ud800"','9007199254740992','NaN','1e99'])assert.throws(()=>D.strict(t));
assert.equal(D.jcs(D.strict('{"\\ue000":1,"\\ud83d\\ude00":2,"a":3}')),'{"a":3,"😀":2,"":1}');
console.log('PASS 24/24 frozen cases (5 exact renders, 19 refusals), strict duplicate, surrogate, numeric and UTF-16 order checks');
})().catch(e=>{console.error(e);process.exitCode=1});
