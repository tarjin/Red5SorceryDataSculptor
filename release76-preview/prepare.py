from pathlib import Path
import hashlib,re
root=Path(__file__).resolve().parents[1]
app=root/'app'
output=root/'candidate/cp042-build76-fingerprint-navigation'
output.mkdir(parents=True,exist_ok=True)
# Three adapters change only the documented build identity. The mask parser and
# mask runner are pinned to the already qualified Build 75 assets, byte for byte.
names=['workflow-ui.js','governance-ui.js','datastory-core.js']
for n in names:
    text=(app/'build75'/n).read_text().replace('75-production','76-preview')
    (output/n).write_text(text)
s=(app/'index.html').read_text()
# Preserve historical build references and pinned asset paths.
s=s.replace('Build #75','Build #76').replace('Build 75','Build 76')
old='management.querySelector("summary").after(headers);find("#ds69-filtering-group").append(fingerprint);headers.textContent="Create/Edit Data Dictionary";'
new='management.querySelector("summary").after(headers);management.append(fingerprint);headers.textContent="Create/Edit Data Dictionary";fingerprint.textContent="Fingerprint Files (SHA-256)";'
assert s.count(old)==1
s=s.replace(old,new)
old='const assetUrl=new URL(['
assert s.count(old)==1
s=s.replace(old,'const assetUrl=new URL(["workflow-ui.js","governance-ui.js","datastory-core.js"].includes(name)?"/candidate/cp042-build76-fingerprint-navigation/"+name:[')
for n in names:
    h=hashlib.sha256((output/n).read_bytes()).hexdigest()
    s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',lambda m:m[1]+h+m[2],s)
    assert count==1,n
s=s.replace('Data Sculptor Build 76 is still in development.','Data Sculptor Build 76 is a development candidate; Build 75 remains Production.')
(output/'index.html').write_text(s)
