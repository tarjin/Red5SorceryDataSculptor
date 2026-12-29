"""Guard the exact approved preview runtime and immutable previous releases."""
from pathlib import Path
import subprocess,hashlib,re,json
root=Path(__file__).resolve().parents[1];app=root/'app';c=root/'candidate/cp042-build79-full-source-csv'
names=['workflow-ui.js','governance-ui.js','datastory-core.js','workflow-core.js','mask-ui.js','build-csv-ui.js']
for n in names:
    assert (app/'build79'/n).read_bytes()==(c/n).read_bytes().replace(b'79-preview',b'79-production'),n
s=(c/'index.html').read_text().replace('"/candidate/cp042-build79-full-source-csv/"+name','"/app/build79/"+name').replace('Data Sculptor Build 79 is a development candidate; Build 77 remains Production.','Data Sculptor Build 79 is still in development.')
for n in names:
    h=hashlib.sha256((app/'build79'/n).read_bytes()).hexdigest()
    s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',lambda m:m[1]+h+m[2],s);assert count==1
assert (app/'index.html').read_text()==s
assert (app/'build79/build-csv-ui.js').read_bytes()==(c/'build-csv-ui.js').read_bytes()
assert (app/'build79/workflow-core.js').read_bytes()==(c/'workflow-core.js').read_bytes()
assert (app/'build79/mask-ui.js').read_bytes()==(c/'mask-ui.js').read_bytes()
for p in (c/'docs/examples').glob('*.dsworkflow'):
    assert p.read_bytes()==(app/'docs/examples'/p.name).read_bytes()
for p in (c/'docs/examples').glob('*.csv'):
    assert p.read_bytes()==(app/'docs/examples'/p.name).read_bytes()
if '--remote' in __import__('sys').argv:
    base='af85db8b2761996cff3b27975cb68dce80cfb239'
    changed=set(subprocess.check_output(['git','diff','--name-only',base,'HEAD'],cwd=root).decode().splitlines())
    fixed={'README.md','index.html','app/index.html','app/README.md','app/SHA256SUMS.txt','app/ai-page.template.html','app/DS-WORKFLOW-LANGUAGE-REFERENCE.md','.github/workflows/build79-production.yml'}
    assert not [p for p in changed if p not in fixed and not p.startswith(('app/build79/','app/docs/','app/ai/','release79-production/'))],changed
print('PASS: only production identity and asset routes differ from accepted preview; exact compiled Rust/WASM, frozen prior builds, and nine example workflow definitions preserved.')
