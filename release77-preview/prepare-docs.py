from pathlib import Path
import re, shutil, zipfile
root=Path(__file__).resolve().parents[1];app=root/'app';out=root/'candidate/cp042-build77-retire-filter-text';docs=out/'docs'
docs.mkdir(exist_ok=True);(out/'ai').mkdir(exist_ok=True);(out/'how-it-works').mkdir(exist_ok=True)
shutil.copyfile(root/'candidate/cp042-build76-fingerprint-navigation/how-it-works/index.html',out/'how-it-works/index.html')
def exact(s,a,b):
    assert s.count(a)==1,(a[:100],s.count(a))
    return s.replace(a,b)
def identity(s):
    return s.replace('Build 76','Build 77').replace('h14','h15-candidate').replace('25 remaining','24 remaining')
s=identity((app/'docs/DATA-SCULPTOR-HANDBOOK.md').read_text())
s=exact(s,'CP042 Build 77 DS Web production','CP042 Build 77 DS Web development candidate')
s=exact(s,'Build 77 is the current public Data Sculptor application, still in development.','Build 77 is a development candidate for review; Build 76 remains Production.')
s=exact(s,'Existing qualified legacy execution routes remain unchanged;','Other existing qualified execution routes remain unchanged;')
s=exact(s,'Only Select Source and Materialize Columns, Create Filter Mask and Combine Filter Masks are enabled for manual authoring.','Only Select Source and Materialize Columns, Create Filter Mask and Combine Filter Masks are enabled for manual authoring. Filtering & Output lists those three editors followed by the disabled Build CSV entry. Filter as Text has been retired in Build 77; use Create Filter Mask (Text or Blank mode) instead. There is no separate legacy authoring or execution route and no compatibility commitment for the retired operation.')
s=exact(s,'Existing imported workflow execution, Directory and eligible result previews are unchanged.','Qualified imported workflow execution, Directory and eligible result previews are unchanged.')
s,count=re.subn(r'#### Filter as Text — Pending UI audit \{#feature-filter-text\}\n.*?(?=#### Build CSV)', '',s,flags=re.S);assert count==1
s=exact(s,'**Purpose:** Identify the rows that satisfy one condition so the selection can be reused, without changing the original column, source CSV, row count or row identities.','**Purpose:** Identify the rows that satisfy one condition so the selection can be reused, without changing the original column, source CSV, row count or row identities. Create Filter Mask replaces the retired Filter as Text editor. Use Text for text comparisons and Blank for Is empty or Is not empty.')
s=exact(s,'The native validator refuses invalid comparison values and reversed ranges.','Filter as Text is retired: do not author or execute the former FILTER AS TEXT operation. Use the documented FILTER TEXT and FILTER BLANK forms in Create Filter Mask instead. The native validator refuses invalid comparison values and reversed ranges.')
s=s.replace('https://red5sorcerydatasculptor.com/app/','https://red5sorcerydatasculptor.com/candidate/cp042-build77-retire-filter-text/')
# Make the user-facing edition explicitly a preview rather than replacing Production.
(docs/'DATA-SCULPTOR-HANDBOOK.md').write_text(s)
for n in ['how-to.tsv','how-to-recipes.json']:
    shutil.copyfile(app/'docs'/n,docs/n)
rows=(app/'docs/features.tsv').read_text().splitlines(keepends=True)
assert sum(row.startswith('filter-text\t') for row in rows)==1
(docs/'features.tsv').write_text(''.join(row for row in rows if not row.startswith('filter-text\t')))
for n in ['page.template.html']:
    (docs/n).write_text(identity((app/'docs'/n).read_text()))
ai=identity((app/'ai-page.template.html').read_text())
ai=exact(ai,'Fingerprint Files (SHA-256) is now under Data Management and remains disabled pending its UI audit.','Filter as Text has been retired; use Create Filter Mask (Text or Blank mode) instead. Fingerprint Files (SHA-256) remains disabled under Data Management. Build 76 remains Production.')
ai=exact(ai,'It must not infer commands, parameters or examples for a Pending UI audit feature.','It must not infer commands, parameters or examples for a Pending UI audit feature or use the retired Filter as Text operation.')
(out/'ai-page.template.html').write_text(ai)
shutil.copytree(app/'docs/examples',docs/'examples',dirs_exist_ok=True)
readme=identity((docs/'examples/README.txt').read_text())
(docs/'examples/README.txt').write_text(readme+'Filter as Text is retired. Use Create Filter Mask with Text or Blank mode.\n')
with zipfile.ZipFile(app/'docs/HOW-TO-EXAMPLES.zip') as src,zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip','w') as z:
    for info in src.infolist():
        z.writestr(info,(docs/'examples'/Path(info.filename).name).read_bytes())
