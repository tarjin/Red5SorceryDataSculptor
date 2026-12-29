"""Promote the banked Build 80 binary and single-source h18 documentation."""
from pathlib import Path
import csv, hashlib, re, shutil, zipfile
root=Path(__file__).resolve().parents[1]; app=root/'app'; c=root/'candidate/cp042-build80-random-sampling'; docs=app/'docs'; release=root/'release80-production'
names=['workflow-ui.js','governance-ui.js','datastory-core.js','workflow-core.js','mask-ui.js','build-csv-ui.js']
def exact(s,a,b):
    assert s.count(a)==1,(a[:150],s.count(a));return s.replace(a,b)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def public(s):return s.replace('h18-candidate','h18').replace('https://red5sorcerydatasculptor.com/candidate/cp042-build80-random-sampling/','https://red5sorcerydatasculptor.com/app/')
(app/'build80').mkdir(exist_ok=True)
for n in names:
    (app/'build80'/n).write_text((c/n).read_text().replace('80-preview','80-production'))
s=(c/'index.html').read_text()
s=exact(s,'"/candidate/cp042-build80-random-sampling/"+name','"/app/build80/"+name')
s=exact(s,'Data Sculptor Build 80 is a development candidate; Build 79 remains Production.','Data Sculptor Build 80 is still in development.')
for n in names:
    s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',lambda m:m[1]+sha(app/'build80'/n)+m[2],s);assert count==1,n
(app/'index.html').write_text(s)
s=(app/'SHA256SUMS.txt').read_text()
s,count=re.subn(r'^[0-9a-f]{64}  index.html$',sha(app/'index.html')+'  index.html',s,flags=re.M);assert count==1
assert '  build80/' not in s
s+=''.join(sha(app/'build80'/n)+'  build80/'+n+'\n' for n in sorted(names));(app/'SHA256SUMS.txt').write_text(s)
# Human guide, AI clipboard, technical reference and examples derive from one source.
s=public((c/'docs/DATA-SCULPTOR-HANDBOOK.md').read_text())
edits={
 'Horizontal CSV merging and reproducible random sampling masks are planned, not executable in Build 79.':'Horizontal CSV merging remains planned. Random sampling masks are now supported in Build 80 and can be used like other compatible masks.',
 'CP042 Build 80 DS Web development candidate':'CP042 Build 80 DS Web production',
 'Build 80 is a development candidate; Build 79 remains Production until Build 80 passes acceptance and is explicitly promoted. Four direct Work Order editors were qualified in Build 79 and are carried into Build 80 acceptance:':'Build 80 is the current public release, still in development. Four direct Work Order editors are qualified:',
 'Create Filter Mask now includes a new Random sample method in the Build 80 candidate.':'Create Filter Mask now supports reproducible random row sampling without replacement.',
 '[Build 80 candidate](https://red5sorcerydatasculptor.com/app/) · [Production Build 79](https://red5sorcerydatasculptor.com/app/)':'[Open Data Sculptor Build 80](https://red5sorcerydatasculptor.com/app/)',
 '**Random sample — Build 80 candidate**':'**Random sample — qualified in Build 80**',
 'This feature is covered by Build 80 candidate acceptance; no performance benchmark or production qualification is claimed.':'This feature passed Build 80 automated browser acceptance and the independent 29,014,718-row / 1,000-selection kernel correctness check; no performance benchmark or native DS-Portable qualification is claimed.',
 '### Build 80 candidate executable contract':'### Build 80 executable contract',
 '### Create Filter Mask (reproducible random sample; Build 80 candidate)':'### Create Filter Mask (reproducible random sample; Build 80)',
 'Random sample is candidate-only until acceptance; do not offer it for Build 79.':'Random sample is qualified in Build 80; it is not available in Build 79 or earlier.',
 'For a dependent mask, ask for the exact Store, column alias, comparison, whitespace/case choices and desired output alias; declare the source-producing materialization first if the column is not yet available.':'For a condition mask, ask for the exact Store, column alias, comparison, whitespace/case choices and desired output alias; declare source-producing materialization first if the column is not yet available. For a random sample, ask for the Store, exact positive sample size within its available row count, exact nonblank case-sensitive seed (at most 256 UTF-8 bytes), and output alias. Use DS_SAMPLE_V1, no column, comparison or whitespace option, and verify that the same ordered Store population is available. Do not use passwords as seeds.',
 'Use the qualified Build 79 full-width syntax':'Use the qualified full-width syntax',
 'Build 80 is the review candidate and Production remains unchanged. Reproducible random row sampling is implemented in the Build 80 candidate; use the documented DS_SAMPLE_V1 syntax in Build 80 only.':'Reproducible random row sampling is implemented and qualified in Build 80 Production; use the documented DS_SAMPLE_V1 syntax.',
 'not executable commands in Build 79.':'not executable commands in Build 80.',
 'from the Build 79 DS Web production and Build 80 development candidate.':'from the Build 80 DS Web production.',
 'or qualification of Build 79.':'or qualification of Build 80.',
 'Research on Build 28 is not qualification of Build 79.':'Research on Build 28 is not qualification of Build 80.',
 'New Certificates, Data Stories and HELP identify 79-production.':'Build 79 Certificates, Data Stories and HELP identified 79-production.',
}
for a,b in edits.items():
    s=exact(s,a,b)
a='[Historical Build 68 archive]'
s=exact(s,a,'Build 80 [candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52423927717) passed all five suites against the banked Rust 1.101.0/WASM sampler, including exact repeatable duplicate-free masks, nested samples, full sample, invalid input rejection, versioned Work Order confirmation and Receipts, result preview, combined MASK and full-source CSV interoperability, and the ten Handbook workflow examples. The 29,014,718-row population / 1,000-selection automated kernel test was a correctness check, not a benchmark. The Build 79 public package is preserved in the [rollback archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build79-2026-12-28). New Build 80 Certificates, Data Stories and HELP identify 80-production.\n\n'+a)
assert 'h18-candidate' not in s and 'Build 80 candidate' not in s and 'Build 79 remains Production' not in s
(docs/'DATA-SCULPTOR-HANDBOOK.md').write_text(s)
for n in ['features.tsv','how-to.tsv','how-to-recipes.json','page.template.html']:
    (docs/n).write_text(public((c/'docs'/n).read_text()))
p=docs/'features.tsv'
rows=list(csv.DictReader(p.open(),delimiter='\t'))
for r in rows:
    if r['id']=='mask':
        r.update(build='32; direct editor qualified 72; random sample qualified 80',inputs='Certified Personal Suitcase; registered Store; Mask Method: Column condition (materialized source column and comparison settings), or Random sample (exact positive integer size within available rows and nonblank case-sensitive seed of at most 256 UTF-8 bytes); editable name, mask alias and optional comments.',procedure='Choose method, configure, view/export without execution; explicitly Create Filter Mask; review progress, Receipt and exact Preview Result; Return to Work Order.',limits='Column condition: single source column. Random sample: DS_SAMPLE_V1 exact distinct row positions, no column dependency, temporary population vector bounded by WASM capacity and browser memory; unchanged ordered Store required. No shuffled SRID, source binding, row deletion, new CSV or multi-column combination. Exact output identity; existing mask alias versioned with confirmation.',example=r['example']+'; 09-Compound-Materialize-and-Random-Sample.dsworkflow')
with p.open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=rows[0].keys(),delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(rows)
s=public((c/'ai-page.template.html').read_text())
s=exact(s,'are documented in Build 80 candidate; Random sample awaits acceptance;','are qualified and documented in Build 80 Production, including reproducible Random sample;')
(app/'ai-page.template.html').write_text(s)
for p in (c/'docs/examples').iterdir():
    shutil.copyfile(p,docs/'examples'/p.name)
p=docs/'examples/README.txt';s=p.read_text()
s=exact(s,'Build 80 candidate Production / Handbook h17 — qualified materialization, mask creation, mask composition and CSV output examples','Build 80 Production / Handbook h18 — qualified materialization, condition and random sample masks, mask composition and CSV output examples')
s=s.replace('Build 80 candidate','Build 80 Production').replace('Build 80 only; acceptance pending.','Qualified in Build 80 Production; exactly one selected original row, two Receipts. Repeat the same seed and unchanged ordered Store to reproduce the mask.')
p.write_text(s)
with zipfile.ZipFile(c/'docs/HOW-TO-EXAMPLES.zip') as src,zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip','w') as z:
    for info in src.infolist():z.writestr(info,(docs/'examples'/Path(info.filename).name).read_bytes())
s=(root/'release80-preview/generate-handbook.py').read_text().replace('SOURCE_DIR.parent/"candidate/','SOURCE_DIR.parent.parent/"candidate/').replace('default=SOURCE_DIR.parent.parent/"candidate/cp042-build80-random-sampling"','default=SOURCE_DIR.parent')
(docs/'generate-handbook.py').write_text(s)
s=(root/'release80-preview/verify-handbook.py').read_text().replace("app=Path(__file__).resolve().parents[1]/'candidate/cp042-build80-random-sampling'","app=Path(__file__).resolve().parents[1]").replace('h18-candidate','h18')
s=s.replace("assert manifest['revision']=='2026-12-28 h18'","assert manifest['revision']=='2026-12-28 h18'\nassert b'h18-candidate' not in source and b'Build 80 candidate' not in source and b'Build 79 remains Production' not in source\nassert b'DS_SAMPLE_V1' in source and b'Random sample' in (docs/'features.tsv').read_bytes()\nassert b'09-Compound-Materialize-and-Random-Sample.dsworkflow' in source")
(docs/'verify-handbook.py').write_text(s)
# Production-route clones of the already qualified candidate tests.
for p in (root/'release80-preview').glob('*.cjs'):
    s=p.read_text().replace('candidate/cp042-build80-random-sampling/docs/examples','app/docs/examples').replace('candidate/cp042-build80-random-sampling/docs/','app/docs/').replace('candidate/cp042-build80-random-sampling/ai/','app/ai/').replace('candidate/cp042-build80-random-sampling/index.html','app/index.html').replace('candidate/cp042-build80-random-sampling/workflow-core.js','app/build80/workflow-core.js').replace('candidate/cp042-build80-random-sampling/build-csv-ui.js','app/build80/build-csv-ui.js').replace("path.resolve('candidate/cp042-build80-random-sampling')","path.resolve('app/build80')").replace("const c='candidate/cp042-build80-random-sampling'","const c='app/build80'").replace('candidate/cp042-build80-random-sampling/','app/').replace('qa-results80-preview','qa-results80-production').replace('80-preview','80-production').replace('h18-candidate','h18').replace('Data Sculptor Build 80 is a development candidate; Build 79 remains Production.','Data Sculptor Build 80 is still in development.')
    s=s.replace("dir+'/docs/examples/","path.resolve('app')+'/docs/examples/").replace("c+'/docs/examples/","'app/docs/examples/")
    (release/p.name).write_text(s)
s=(release/'handbook-examples-browser.cjs').read_text().replace("require('../app/build66/","require('../build66/").replace("require('../app/build80/","require('../build80/").replace("require('../candidate/cp042-build46","require('../../candidate/cp042-build46")
(docs/'handbook-examples-browser.cjs').write_text(s)
s=(root/'release79-production/frequency-browser.cjs').read_text().replace('Build 79','Build 80');(release/'frequency-browser.cjs').write_text(s)
# Public landing page and README release identities, without revising historical benchmark facts.
p=root/'index.html';s=p.read_text().replace('Build 79','Build 80').replace('h17','h18')
s=exact(s,'Create and preview a reusable, row-aligned 1/0 mask from a materialized source column and explicit comparison rules, without deleting rows.','Create and preview a reusable, row-aligned 1/0 mask using a column condition or an exact reproducible random sample without replacement. No source rows are deleted.')
s=exact(s,'the four qualified direct Work Orders; pending manual feature entries','the four qualified direct Work Orders; Create Filter Mask now supports reproducible random row sampling. Pending manual feature entries')
p.write_text(s)
note="""# CP042 Build 80 — reproducible random row sampling

Build 80 is the current public release. Create Filter Mask supports column condition or exact reproducible Random sample without replacement, using a case-sensitive user-provided seed, exact sample size and the banked Rust 1.101.0/WASM DS_SAMPLE_V1 partial Fisher–Yates kernel. The row-aligned MASK uses existing Store/SRID governance; no shuffled SRID or source fingerprint is retained. Work Order and Receipt record seed, size and algorithm version. Combine Filter Masks and Build CSV consume the sample like any compatible MASK. The four audited manual Work Orders and 23 disabled pending entries are unchanged. Handbook and AI Assistance h18 synchronize 45 feature pages, 75 tasks, 23 pending pages and ten workflow examples. [Accepted preview](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52423927717) passed all five suites including exact kernel correctness for 29,014,718 rows with 1,000 selected, two browser widths, and exact CSV record interoperability. No sampling performance benchmark was conducted. [Build 79 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build79-2026-12-28). Horizontal CSV merging remains planned; native and DS-Portable qualification are separate.

"""
for p in [root/'README.md',app/'README.md']:
    s=p.read_text()
    s=s.replace('# CP042 Build 79 —','# Historical CP042 Build 79 —',1).replace('Build 79 is the current public release.','Build 79 was the previous public release.',1).replace('Build 80 reproducible random sampling and horizontal CSV merging remain planned.','At that release, reproducible random sampling and horizontal CSV merging were planned.',1)
    s=s.replace('Current Build 79 interaction model','Current Build 80 interaction model').replace('Build 79 is the current public production release','Build 80 is the current public production release').replace('(h17). [AI Assistance]','(h18). [AI Assistance]').replace('Current Handbook revision: 2026-12-28 h17 (synchronized with Build 79 production)','Current Handbook revision: 2026-12-28 h18 (synchronized with Build 80 production)').replace('Handbook and AI Assistance h17 explain','Handbook and AI Assistance h18 explain')
    p.write_text(note+s)
