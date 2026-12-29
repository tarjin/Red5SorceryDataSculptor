"""Promote the accepted Build 84 candidate with release identity and synchronized docs."""
from pathlib import Path
import hashlib, json, re, shutil, subprocess, sys, zipfile
root=Path(__file__).resolve().parent.parent
cand=root/'candidate/cp042-build84-workflow-governance';app=root/'app';docs=app/'docs'
def exact(s,a,b,n=1):
    assert s.count(a)==n,(a,s.count(a),n)
    return s.replace(a,b)
def read(p):return p.read_text(encoding='utf8')
def write(p,s):p.write_text(s,encoding='utf8')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def runtime(s):
    s=exact(s,'84-preview','84-production',3)
    s=exact(s,'Build 84 Preview','Build 84',4)
    s=exact(s,'Opening Build #83…','Opening Build #84…')
    s=exact(s,'Data Sculptor Build 84 is a candidate, not Production.','Data Sculptor Build 84 introduces governed workflow preservation.')
    return s
write(app/'index.html',runtime(read(cand/'index.html')))
(app/'build84').mkdir(exist_ok=True);shutil.copyfile(cand/'build-manifest.json',app/'build84/build-manifest.json')
s=read(cand/'docs/DATA-SCULPTOR-HANDBOOK.md')
s=s.replace('CP042 Build 84 DS-Web candidate — not Production','CP042 Build 84 DS-Web Production').replace('h27-candidate','h27')
s=exact(s,'Build 84 is an isolated DS-Web candidate; Build 83/h24 remains Production.','Build 84 is the current DS-Web Production release.')
s=s.replace('Open Data Sculptor Build 84 candidate','Open Data Sculptor Build 84').replace('for the candidate acceptance scope','for the qualified Build 84 governance scope').replace('current candidate authoring grammar','current Production authoring grammar')
s=s.replace('Build 83 retains Rust','Build 84 retains Rust').replace('unchanged Build 83 configuration validator','unchanged Build 84 configuration validator').replace('For Build 83, the entire population','For Build 84, the entire population').replace('remains available in Build 83 Production','remains available in Build 84 Production').replace('Build 83 is the current menu-only Production release','Historical Build 83 was the menu-only Production release')
s=s.replace('remains unchanged in Build 82;','remains unchanged in Build 84;').replace('not executable commands in Build 82.','not executable commands in Build 84.')
s=s.rstrip()+'\n\nBuild 84 [candidate qualification](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52579035180) passed the pinned composer, parser, artifact round-trip and compatibility checks; direct GUI and imported multi-Work-Order execution, linked SHA-256 evidence, supporting ZIP reference, fresh replay, preservation-failure refusal, and all governed Handbook scenarios in Chromium. The readable DS-RECEIPT 2.0 environment summary matches its linked Certificate; original browser observations and engine identities are retained. The Windows version display branch was tested using synthetic Windows client hints in Linux Chromium; this is not native Windows or Linux standalone qualification. Build 84 Production preserves the accepted analytical assets and exact manifest, with release identity changes only in the application. The eleven flat DS-WORKFLOW 1.0 examples, 45 feature pages, 75 tasks and 23 pending pages are synchronized in h27. [Build 83 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build83-2026-12-29). No CLI or PortableWeb package is released, and frozen benchmark results remain unchanged.\n'
write(docs/'DATA-SCULPTOR-HANDBOOK.md',s)
s=read(cand/'ai-page.template.html').replace('Build 84 candidate · not Production','Build 84 Production')
s=exact(s,'Build 84 candidate uses DS-WORKFLOW 1.0. Build 83 Production remains on its legacy grammar until promotion.','Build 84 uses DS-WORKFLOW 1.0; compatible legacy workflows can be imported and run as fresh plans.')
write(app/'ai-page.template.html',s)
write(docs/'page.template.html',read(cand/'docs/page.template.html').replace('Build 84 candidate','Build 84'))
shutil.copyfile(cand/'how-it-works/index.html',app/'how-it-works/index.html')
for f in (cand/'docs/examples').iterdir():
    if f.suffix in ('.dsworkflow','.csv'):shutil.copyfile(f,docs/'examples'/f.name)
s=read(cand/'docs/examples/README.txt').replace('Build 83 Production / Handbook h24','Build 84 Production / Handbook h27').replace('documented in Build 82 Production','documented in Build 84 Production').replace('The combined mask uses a left-nested expression.','The combined mask uses an ordered left fold.')
s=s.replace('Unzip into a fresh disposable local folder and certify it.','Unzip into a fresh disposable local folder and certify it. The eleven .dsworkflow files use the versioned, flat DS-WORKFLOW 1.0 grammar; each explicit run creates new linked workflow, Work Order and Receipt evidence.')
write(docs/'examples/README.txt',s)
with zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted((docs/'examples').iterdir()):
        info=zipfile.ZipInfo(f.name,(2026,12,29,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,f.read_bytes())
# Keep the public verification entry points aligned with the accepted production suite.
write(docs/'verify-handbook.py','"""Verify the Build 84 Production Handbook."""\nfrom pathlib import Path\nimport runpy\nrunpy.run_path(str(Path(__file__).resolve().parents[2]/"release84-production/verify-docs.py"),run_name="__main__")\n')
write(docs/'handbook-examples-browser.cjs',"require('../../release84-production/handbook-browser.cjs');\n")
subprocess.run([sys.executable,str(docs/'generate-handbook.py')],check=True,cwd=root)
p=app/'SHA256SUMS.txt';s=read(p)
for f in ['index.html','how-it-works/index.html']:
    s,n=re.subn(r'^[a-f0-9]{64}  '+re.escape(f)+r'$',sha(app/f)+'  '+f,s,flags=re.M);assert n==1
s=re.sub(r'^.*  build84/build-manifest.json\n','',s,flags=re.M)
write(p,s+sha(app/'build84/build-manifest.json')+'  build84/build-manifest.json\n')
p=root/'index.html';s=read(p).replace('Build 83','Build 84').replace('(h24)','(h27)')
s=exact(s,'Build 84 introduces the planned Linux bundle in the More menu; current analytical capabilities are unchanged.','Build 84 introduces the versioned, portable DS-WORKFLOW 1.0 format and automatically preserves a governed, human-readable workflow, Work Order and Receipt for each supported execution. Current analytical capabilities are unchanged; the Linux bundle remains planned.')
write(p,s)
lead='''# CP042 Build 84 — portable workflows and governed execution evidence

Build 84 is the approved DS-Web release: DS-WORKFLOW 1.0 flat ordered Work Orders, automatic pre-execution workflow snapshots for imported and direct GUI runs, DS-WORK-ORDER 1.0 and SHA-256-linked DS-RECEIPT 2.0, human-readable Build Details and Certificate-aligned environment display with original browser metadata. Fresh executions use new workflow identities; certification and analytical transaction identities retain their existing independent semantics. Supporting ZIP references retain filename, byte size and SHA-256 only. [Candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52579035180) passed the versioned parser, artifact compatibility, Chromium browser and Handbook suites; simulated Windows client hints tested the OS display branch (not native Windows qualification). Synchronized Handbook and AI Assistance h27: 45 feature pages, 75 tasks, 23 pending features and eleven flat workflow examples. [Rollback Build 83](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build83-2026-12-29). No analytical kernel change, no standalone release, no new benchmark claim.

'''
for p in [root/'README.md',app/'README.md']:
    s=read(p).replace('# CP042 Build 83 —','# Historical CP042 Build 83 —',1).replace('Current Build 83 interaction model','Current Build 84 interaction model').replace('Build 83 is the current public production release','Build 84 is the current public production release').replace('(#canadian-identity) (h24)','(#canadian-identity) (h27)').replace('(/app/docs/#canadian-identity) (h24)','(/app/docs/#canadian-identity) (h27)')
    write(p,lead+s)
print('PASS production preparation: candidate runtime only release labelling, accepted example bytes and h27 documentation.')
