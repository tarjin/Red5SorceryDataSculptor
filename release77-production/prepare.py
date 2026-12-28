"""Prepare Build 77 production from the approved, immutable candidate."""
from pathlib import Path
import hashlib, re, shutil, zipfile
root=Path(__file__).resolve().parents[1];app=root/'app';c=root/'candidate/cp042-build77-retire-filter-text';docs=app/'docs'
def exact(s,a,b):
    assert s.count(a)==1,(a[:100],s.count(a))
    return s.replace(a,b)
def release(s):
    return s.replace('h15-candidate','h15').replace('https://red5sorcerydatasculptor.com/candidate/cp042-build77-retire-filter-text/','https://red5sorcerydatasculptor.com/app/')
names=['workflow-ui.js','governance-ui.js','datastory-core.js']
for n in names:
    (app/'build77'/n).write_text((c/n).read_text().replace('77-preview','77-production'))
s=(c/'index.html').read_text()
s=exact(s,'"/candidate/cp042-build77-retire-filter-text/"+name','"/app/build77/"+name')
s=exact(s,'Data Sculptor Build 77 is a development candidate; Build 76 remains Production.','Data Sculptor Build 77 is still in development.')
for n in names:
    h=hashlib.sha256((app/'build77'/n).read_bytes()).hexdigest()
    s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',lambda m:m[1]+h+m[2],s);assert count==1,n
(app/'index.html').write_text(s)
s=(app/'SHA256SUMS.txt').read_text()
s,count=re.subn(r'^[0-9a-f]{64}  index.html$',hashlib.sha256((app/'index.html').read_bytes()).hexdigest()+'  index.html',s,flags=re.M);assert count==1
s+=''.join(hashlib.sha256((app/'build77'/n).read_bytes()).hexdigest()+'  build77/'+n+'\n' for n in sorted(names));(app/'SHA256SUMS.txt').write_text(s)
s=release((c/'docs/DATA-SCULPTOR-HANDBOOK.md').read_text())
s=exact(s,'CP042 Build 77 DS Web development candidate','CP042 Build 77 DS Web production')
s=exact(s,'Build 77 is a development candidate for review; Build 76 remains Production.','Build 77 is the current public Data Sculptor application, still in development.')
(docs/'DATA-SCULPTOR-HANDBOOK.md').write_text(s)
for n in ['features.tsv','how-to.tsv','how-to-recipes.json','page.template.html']:
    (docs/n).write_text(release((c/'docs'/n).read_text()))
(docs/'features/filter-text.html').unlink()
ai=release((c/'ai-page.template.html').read_text())
ai=exact(ai,'Build 76 remains Production. ','')
(app/'ai-page.template.html').write_text(ai)
(docs/'examples/README.txt').write_text(release((c/'docs/examples/README.txt').read_text()))
with zipfile.ZipFile(c/'docs/HOW-TO-EXAMPLES.zip') as src,zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip','w') as z:
    for info in src.infolist():
        z.writestr(info,(docs/'examples'/Path(info.filename).name).read_bytes())
s=(docs/'generate-handbook.py').read_text().replace('len(features)==46','len(features)==45').replace('len(pending)==25','len(pending)==24')
(docs/'generate-handbook.py').write_text(s)
s=(root/'release77-preview/verify-handbook.py').read_text().replace("app=Path(__file__).resolve().parents[1]/'candidate/cp042-build77-retire-filter-text'","app=Path(__file__).resolve().parents[1]").replace('h15-candidate','h15')
(docs/'verify-handbook.py').write_text(s)
s=(root/'release77-preview/handbook-examples-browser.cjs').read_text().replace('h15-candidate','h15').replace('candidate/cp042-build77-retire-filter-text/','app/').replace("require('../app/build66/","require('../build66/").replace("require('../app/build75/","require('../build75/")
(docs/'handbook-examples-browser.cjs').write_text(s)
s=(root/'index.html').read_text().replace('Build 76','Build 77').replace('h14','h15').replace('25 pending feature','24 pending feature')
s=exact(s,'Fingerprint Files (SHA-256) is now under Data Management, still pending UI audit.','Filter as Text is retired; use Create Filter Mask for text and blank comparisons. Fingerprint Files (SHA-256) remains under Data Management, pending UI audit.')
(root/'index.html').write_text(s)
note="""# CP042 Build 77 — Retire Filter as Text

Build 77 removes Filter as Text from the navigation, native feature registry and manual editor dispatch. Create Filter Mask (Text or Blank mode) replaces it; no backward compatibility commitment or automatic migration. Other qualified Work Orders, the pinned Rust/WASM kernels, modern workflow grammar, and local evidence-reading paths remain unchanged. There are 24 pending manual feature/utility entries and three qualified direct Work Orders. Fingerprint Files (SHA-256) remains disabled under Data Management. Handbook and AI Assistance h15 synchronize 45 feature pages, 75 task entries, 24 full-page audit placeholders and eight unchanged executable examples. [Accepted preview tests](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52403579551) passed at both desktop widths, including obsolete syntax refusal, regression and documentation checks. Build 76 rollback baseline: [archive/production-build76-2026-12-28](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build76-2026-12-28) (commit `095c8f4d0c68e5c5f0a3c65e4fbf6f60ac902415`). Native Windows/Edge/N100 and DS-Portable qualification remain separate. Build 28 research benchmarks remain frozen.

"""
for p in [root/'README.md',app/'README.md']:
    s=p.read_text()
    s=exact(s,'# CP042 Build 76 — Fingerprint Files (SHA-256) navigation refinement','## Historical CP042 Build 76 — Fingerprint Files (SHA-256) navigation refinement')
    s=s.replace('Current Build 76 interaction model','Current Build 77 interaction model').replace('The 25 other pending','The 24 other pending').replace('existing legacy execution routes are retained within documented contracts','other existing execution routes are retained within documented contracts; Filter as Text is retired').replace('Handbook and AI Assistance h14 explain','Handbook and AI Assistance h15 explain').replace('Build 76 is the current public production release','Build 77 is the current public production release').replace('(h14). [AI Assistance]','(h15). [AI Assistance]').replace('Current Handbook revision: 2026-12-28 h14 (synchronized with Build 76 production)','Current Handbook revision: 2026-12-28 h15 (synchronized with Build 77 production)')
    p.write_text(note+s)
