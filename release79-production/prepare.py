"""Promote the accepted Build 79 preview to the public application, preserving previous assets."""
from pathlib import Path
import csv,hashlib,json,re,shutil,zipfile
root=Path(__file__).resolve().parents[1]; app=root/'app'; c=root/'candidate/cp042-build79-full-source-csv'; docs=app/'docs'; release=root/'release79-production'
names=['workflow-ui.js','governance-ui.js','datastory-core.js','workflow-core.js','mask-ui.js','build-csv-ui.js']
def exact(s,a,b):
    assert s.count(a)==1,(a[:100],s.count(a))
    return s.replace(a,b)
def public(s):
    return s.replace('h17-candidate','h17').replace('https://red5sorcerydatasculptor.com/candidate/cp042-build79-full-source-csv/','https://red5sorcerydatasculptor.com/app/')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
(app/'build79').mkdir(exist_ok=True)
for n in names:
    (app/'build79'/n).write_text((c/n).read_text().replace('79-preview','79-production'))
s=(c/'index.html').read_text()
s=exact(s,'"/candidate/cp042-build79-full-source-csv/"+name','"/app/build79/"+name')
s=exact(s,'Data Sculptor Build 79 is a development candidate; Build 77 remains Production.','Data Sculptor Build 79 is still in development.')
for n in names:
    s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',lambda m:m[1]+sha(app/'build79'/n)+m[2],s);assert count==1,n
(app/'index.html').write_text(s)
s=(app/'SHA256SUMS.txt').read_text()
s,count=re.subn(r'^[0-9a-f]{64}  index.html$',sha(app/'index.html')+'  index.html',s,flags=re.M);assert count==1
s+=''.join(sha(app/'build79'/n)+'  build79/'+n+'\n' for n in sorted(names));(app/'SHA256SUMS.txt').write_text(s)
# Synchronize the single Handbook source and its underlying metadata.
s=public((c/'docs/DATA-SCULPTOR-HANDBOOK.md').read_text())
s=exact(s,'CP042 Build 79 DS Web development candidate','CP042 Build 79 DS Web production')
s=exact(s,'Build 79 is a development candidate; Build 77 remains Production. Candidate features and examples are subject to acceptance testing. The direct Work Order interaction model already covers Select Source and Materialize Columns, Create Filter Mask and Combine Filter Masks. Build 78 qualified expanded mask composition and selected-column Build CSV in preview. Build 79 adds full-width original CSV filtering, pending qualification; 23 remaining feature/utility pages await audit.','Build 79 is the current public Data Sculptor application, still in development. Four direct Work Order editors are qualified: Select Source and Materialize Columns, Create Filter Mask, Combine Filter Masks and Build CSV. Combine Filter Masks supports up to 32 operands. Build CSV supports up to 32 selected materialized columns or masked filtering of all original source columns using the Rust/WASM streaming path. The 23 remaining feature/utility pages await audit.')
s=exact(s,'32-operand Build 79 candidate','32-operand limit qualified in Build 79')
s=exact(s,'Build 79 direct editor candidate; acceptance testing pending','Build 79 direct editor qualified')
s=exact(s,'Build 79 is a candidate, not a production availability claim.','This example was browser-qualified in Build 79.')
s=exact(s,'This alternative is a Build 79 candidate contract pending browser acceptance;','This alternative was browser-qualified in Build 79;')
s=exact(s,'The notes explain purpose, behaviour, boundaries and assumptions; comments preserve analyst context.','The notes explain purpose, behaviour, boundaries and assumptions; comments preserve analyst context. In all four qualified editors, Comments spans the available editor width, opens with four lines, resizes vertically only and retains its optional 10,000-character limit.')
oldfilter='Create a [Filter Mask](#feature-mask) for the condition. In [Build CSV](#feature-build-csv), select the required columns and Apply a filter mask; choose that MASK. Run and inspect counts, output and Receipt.'
newfilter='Create a [Filter Mask](#feature-mask) for the condition. In [Build CSV](#feature-build-csv), choose selected materialized columns and Apply a filter mask, or All original source columns (one mask required). Select that MASK; run and inspect counts, output and Receipt. For original-source filtering, confirm the source has not changed since materialization.'
oldexport='Open [Build CSV](#feature-build-csv) for a current Store. Choose 1–32 output columns in order and all rows or one compatible individual/combined MASK. Enter an ordinary CSV filename, review the workflow, run, and inspect the published CSV and Receipt.'
newexport='Open [Build CSV](#feature-build-csv) for a current Store. Choose 1–32 materialized columns in order with all rows or one compatible MASK, or All original source columns with one required individual/combined MASK. Enter an ordinary CSV filename, review the workflow, run, and inspect the published CSV and Receipt.'
s=exact(s,oldfilter,newfilter);s=exact(s,oldexport,newexport)
(docs/'DATA-SCULPTOR-HANDBOOK.md').write_text(s)
for n in ['features.tsv','how-to.tsv','how-to-recipes.json','page.template.html']:
    s=public((c/'docs'/n).read_text()).replace(oldfilter,newfilter).replace(oldexport,newexport).replace('Supported in Build 78 candidate; acceptance pending.','Supported and browser-qualified in Build 79.').replace('Build CSV uses Build CSV.','Use Build CSV to export the matching rows.')
    (docs/n).write_text(s)
p=docs/'features.tsv'
rows=list(csv.DictReader(p.open(),delimiter='\t'))
for r in rows:
    if r['id']=='combine-masks':r['build']='32; editor 75; 32-operand limit qualified in 79'
    if r['id']=='build-csv':
        r.update(build='33; direct editor and original-source filtering qualified in 79',inputs='Certified Suitcase, current Store, either 1–32 ordered materialized columns or all original source columns with one required compatible MASK; output filename and optional comments.',procedure='Direct editor; select/reorder columns with all rows or one mask, or all original source columns with one mask; view/export; explicitly execute and review result.',limits='Selected mode 1–32 columns. Full-source mode up to 16,384 original columns, unchanged source is analyst responsibility; no mandatory SHA-256 binding or unfiltered copy. No overwrite, source modifications or compound expressions.')
with p.open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=rows[0].keys(),delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(rows)
s=public((c/'ai-page.template.html').read_text())
s=exact(s,'are documented in this candidate; Build 77 remains Production;','are qualified and documented in Build 79 Production;')
(app/'ai-page.template.html').write_text(s)
for p in (c/'docs/examples').iterdir():shutil.copyfile(p,docs/'examples'/p.name)
p=docs/'examples/README.txt';s=p.read_text()
s=exact(s,'Build 78 candidate / Handbook h16-candidate — audited materialization, mask creation and mask composition examples','Build 79 Production / Handbook h17 — qualified materialization, mask creation, mask composition and CSV output examples')
s=exact(s,'for the Build 78 candidate','in Build 79')
s=exact(s,'eight Receipts; acceptance pending.','eight Receipts; browser-qualified in Build 79.')
s+='Build CSV also supports All original source columns with one required existing MASK (see Handbook); the original source must remain unchanged.\n'
p.write_text(s)
with zipfile.ZipFile(c/'docs/HOW-TO-EXAMPLES.zip') as src,zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip','w') as z:
    for info in src.infolist():z.writestr(info,(docs/'examples'/Path(info.filename).name).read_bytes())
s=(root/'release79-preview/generate-handbook.py').read_text().replace('SOURCE_DIR.parent/"candidate/','SOURCE_DIR.parent.parent/"candidate/').replace('default=SOURCE_DIR.parent.parent/"candidate/cp042-build79-full-source-csv"','default=SOURCE_DIR.parent')
(docs/'generate-handbook.py').write_text(s)
s=(root/'release79-preview/verify-handbook.py').read_text().replace("app=Path(__file__).resolve().parents[1]/'candidate/cp042-build79-full-source-csv'","app=Path(__file__).resolve().parents[1]").replace('h17-candidate','h17')
s=s.replace("assert manifest['revision']=='2026-12-28 h17'","assert manifest['revision']=='2026-12-28 h17'\nassert b'h17-candidate' not in source and b'Build 77 remains Production' not in source\nassert b'Comments spans the available editor width' in source and b'no fingerprint is required or computed' in source\nassert b'16,384 original columns' in (docs/'features.tsv').read_bytes()")
(docs/'verify-handbook.py').write_text(s)
# Keep tests in a standalone release directory; they exercise the production route.
for p in (root/'release79-preview').glob('*.cjs'):
    s=p.read_text().replace('candidate/cp042-build79-full-source-csv/docs/examples','app/docs/examples').replace('candidate/cp042-build79-full-source-csv/docs/','app/docs/').replace('candidate/cp042-build79-full-source-csv/ai/','app/ai/').replace('candidate/cp042-build79-full-source-csv/index.html','app/index.html').replace('candidate/cp042-build79-full-source-csv/workflow-core.js','app/build79/workflow-core.js').replace('candidate/cp042-build79-full-source-csv/build-csv-ui.js','app/build79/build-csv-ui.js').replace("path.resolve('candidate/cp042-build79-full-source-csv')","path.resolve('app/build79')").replace('candidate/cp042-build79-full-source-csv/','app/').replace('qa-results79-preview','qa-results79-production').replace('79-preview','79-production').replace('h17-candidate','h17').replace('Data Sculptor Build 79 is a development candidate; Build 77 remains Production.','Data Sculptor Build 79 is still in development.')
    s=s.replace("dir+'/docs/examples/","path.resolve('app')+'/docs/examples/")
    (release/p.name).write_text(s)
# Keep the public docs browser test in its conventional location (relative imports adjusted).
s=(release/'handbook-examples-browser.cjs').read_text().replace("require('../app/build66/","require('../build66/").replace("require('../app/build79/","require('../build79/").replace("require('../candidate/cp042-build46","require('../../candidate/cp042-build46")
(docs/'handbook-examples-browser.cjs').write_text(s)
s=(root/'release77-production/frequency-browser.cjs').read_text().replace('Build 77','Build 79')
(release/'frequency-browser.cjs').write_text(s)
# Public landing page, with frozen research comparisons explicitly distinguished.
s=(root/'index.html').read_text().replace('Build 77','Build 79').replace('h15','h17').replace('24 pending feature','23 pending feature')
s=exact(s,'Materialization, Create Filter Mask and Combine Filter Masks are the three qualified direct Work Orders; pending manual feature entries are visible but disabled.','Materialization, Create Filter Mask, Combine Filter Masks and Build CSV are the four qualified direct Work Orders; pending manual feature entries are visible but disabled.')
s=exact(s,'Three direct Work Orders','Four direct Work Orders')
s=exact(s,'Combine up to five compatible masks','Combine up to 32 compatible masks')
s=exact(s,'    <article class="feature"><h3>Run Workflow</h3>','    <article class="feature"><h3>Build CSV</h3><p>Export up to 32 selected materialized columns, or apply one existing mask to all original source columns with the streaming Rust/WASM path. Preserve the source and governed evidence.</p><p style="margin-top:10px"><a href="/app/docs/features/build-csv.html">Read the feature guide</a></p></article>\n    <article class="feature"><h3>Run Workflow</h3>')
s=exact(s,'25 existing feature and utility entries, including filtering and CSV output,','23 existing feature and utility entries, including')
(root/'index.html').write_text(s)
note="""# CP042 Build 79 — governed Build CSV, 32-mask composition and Work Order comments

Build 79 is the current public release. Combine Filter Masks supports 2–32 compatible ordered operands (unary NOT remains one). Build CSV supports 1–32 selected materialized columns, all rows or one compatible MASK, or filtering all original source columns (up to 16,384) with one required MASK via the pinned Rust 1.101.0/WASM SIMD streaming kernel. No mandatory SHA-256 source binding; the analyst is responsible for unchanged source. Full-width, four-line, vertically resizable optional Comments are shared across Work Order editors. The four audited manual editors are enabled; the other 23 pending entries remain disabled. Fingerprint Files (SHA-256) remains pending. Handbook/AI Assistance h17 synchronize 45 feature pages, 75 task entries, 23 pending pages and nine workflow examples. [Accepted preview](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52417227460) passed all four suites, including the 500 × 16,384 stress test and 12 layout checks. Build 77 rollback: [archive/production-build77-2026-12-28](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build77-2026-12-28). Build 80 reproducible random sampling and horizontal CSV merging remain planned. Native Windows/Edge/N100 and Portable qualification are separate. Build 28 research benchmark remains frozen.

"""
for p in [root/'README.md',app/'README.md']:
    s=p.read_text().replace('# CP042 Build 77 — Retire Filter as Text','## Historical CP042 Build 77 — Retire Filter as Text',1)
    s=s.replace('Current Build 77 interaction model','Current Build 79 interaction model').replace('the three qualified direct Work Orders (Select Source and Materialize Columns, Create Filter Mask and Combine Filter Masks)','the four qualified direct Work Orders (Select Source and Materialize Columns, Create Filter Mask, Combine Filter Masks and Build CSV)').replace('The 24 other pending','The 23 other pending').replace('Handbook and AI Assistance h15 explain','Handbook and AI Assistance h17 explain').replace('Build 77 is the current public production release','Build 79 is the current public production release').replace('(h15). [AI Assistance]','(h17). [AI Assistance]').replace('Current Handbook revision: 2026-12-28 h15 (synchronized with Build 77 production)','Current Handbook revision: 2026-12-28 h17 (synchronized with Build 79 production)')
    p.write_text(note+s)
