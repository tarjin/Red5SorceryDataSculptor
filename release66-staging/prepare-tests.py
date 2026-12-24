#!/usr/bin/env python3
import json,re,shutil
from pathlib import Path
root=Path.cwd();stage=Path(__file__).resolve().parent
src=root/'candidate/cp042-build65-ui-polish';qa=root/'candidate/.build66-qa'
shutil.copytree(src,qa)
app=root/'app';new=app/'build66'
m=json.loads((new/'migration-manifest.json').read_text())
hashes={h:v['new_sha256'] for h,v in m['mapping'].items()}
# Copy the exact production verifier and test host modules. Preserve unchanged test oracles.
shutil.copyfile(stage/'verify-production.cjs',qa/'verify-composition.cjs')
for p in app.glob('*.js'):
    if (qa/p.name).exists():shutil.copyfile(new/p.name if (new/p.name).exists() else p,qa/p.name)
for p in new.glob('*.js'):
    shutil.copyfile(p,qa/p.name)
for name in ['browser-smoke.cjs','import-browser-smoke.cjs','json-import-browser-smoke.cjs','parquet-import-browser-smoke.cjs','hierarchy-import-browser-smoke.cjs']:
    p=qa/name;s=p.read_text()
    s,n=re.subn(r'(await page\.goto\("http://127\.0\.0\.1:"\+server\.address\(\)\.port\+)"[^"]+"\);',r'\1"/app/");',s)
    assert n==1,(name,n)
    if name=='browser-smoke.cjs':
        assert s.count('/64-candidate/')==1
        s=s.replace('/64-candidate/','/66-production/')
    for h,v in hashes.items():s=s.replace(h,v)
    p.write_text(s)
for name in ['engine-smoke.cjs','metadata-smoke.cjs']:
    p=qa/name;s=p.read_text()
    # Node-side reference helpers should inspect the same freshly embedded
    # kernel hashes, not the old Build 46 archived host.
    for q in new.glob('*.js'):
        s=s.replace('/candidate/cp042-build46-work-order-navigation/./'+q.stem,'/app/build66/'+q.stem)
    for h,v in hashes.items():s=s.replace(h,v)
    p.write_text(s)
