"""Promote the accepted Build 72 UI without rewriting the candidate or Build 71 assets."""
from pathlib import Path
from hashlib import sha256
import json,re
root=Path(__file__).resolve().parents[1]; app=root/'app'
candidate=root/'candidate/cp042-build72-filter-mask'
out=app/'build72';out.mkdir(exist_ok=True)
modules=('workflow-ui.js','governance-ui.js','datastory-core.js')
def digest(p):return sha256(p.read_bytes()).hexdigest()
for name in modules:
 s=(candidate/name).read_text()
 assert s.count('"72-preview"')==1,name
 (out/name).write_text(s.replace('"72-preview"','"72-production"'))
i=(candidate/'index.html').read_text()
assert i.count('/candidate/cp042-build72-filter-mask/')==1
i=i.replace('/candidate/cp042-build72-filter-mask/','/app/build72/')
for name in modules:
 i,n=re.subn(r'(\["'+re.escape(name)+r'",")[0-9a-f]{64}("])',lambda m:m[1]+digest(out/name)+m[2],i)
 assert n==1,name
(app/'index.html').write_text(i)
acceptance={"status":"Candidate PASS; production package separately gated","build":72,"candidate_commit":"137f1edcbc4f920b54200971b38c71c950b190aa","candidate_acceptance_run":52008337459,"candidate_scope":"Create Filter Mask direct editor, five modes, alias collision refusal/confirmation, source and mask preview, per-operation monitoring and aligned results for single and compound workflows; dependency reorder/refusal, failure/stop/cancel and 1440/1024 desktop browser checks. User accepted candidate.","documentation_revision":"2026-12-26 h10","remaining_pending_feature_pages":26,"production_changes":"Only production identity labels and pinned route/hash changes relative to accepted candidate. Frozen Build 66 Rust 1.101.0 kernels and prior Build 71 adapters retained.","rollback_commit":"137f1edcbc4f920b54200971b38c71c950b190aa","limitations":"Native Windows picker and full Edge/N100/DS-Portable qualification remain separate; full Statistics Canada dataset not bundled or rerun for this edition."}
(out/'candidate-acceptance.json').write_text(json.dumps(acceptance,indent=2)+'\n')
p=app/'SHA256SUMS.txt';lines=[l for l in p.read_text().splitlines() if '  build72/' not in l]
lines=[digest(app/'index.html')+'  index.html' if l.endswith('  index.html') else l for l in lines]
lines.extend(digest(out/n)+'  build72/'+n for n in sorted((*modules,'candidate-acceptance.json')))
p.write_text('\n'.join(lines)+'\n')
# Generate production versions of acceptance tests (candidate originals retained).
for n in ['verify-candidate.cjs','filter-mask-browser.cjs','materialization-browser.cjs','workflow-results-browser.cjs','return-style-check.cjs']:
 text=(root/'release72-preview'/n).read_text().replace('/candidate/cp042-build72-filter-mask/','/app/').replace('qa-results72-preview','qa-results72-production')
 if n=='verify-candidate.cjs':
  text=text.replace('candidate/cp042-build72-filter-mask/index.html','app/index.html').replace('assert(inner.includes("72-preview"));assert(!inner.includes("72-production"));','assert(inner.includes("72-production"));assert(!inner.includes(\'"72-preview"\'));')
 else:text=text.replace('/72-preview/','/72-production/')
 (root/'release72-production'/n).write_text(text)
p=root/'release72-production/frequency-browser.cjs';p.write_text((root/'release71-production/frequency-browser.cjs').read_text().replace('Build 71','Build 72'))
