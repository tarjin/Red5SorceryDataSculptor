from pathlib import Path
import hashlib,re,json
root=Path(__file__).resolve().parents[1];app=root/'app';out=root/'candidate/cp042-build77-retire-filter-text'
out.mkdir(parents=True,exist_ok=True)
def exact(s,a,b):
    assert s.count(a)==1,a[:150]
    return s.replace(a,b)
names=['workflow-ui.js','governance-ui.js','datastory-core.js']
for n in names:
    s=(app/'build76'/n).read_text().replace('76-production','77-preview')
    if n=='workflow-ui.js':
        s=exact(s,'filtertext:"filter-text",buildcsv:"build-csv",','buildcsv:"build-csv",')
        s=exact(s,'pending.size!==25','pending.size!==24')
    (out/n).write_text(s)
s=(app/'index.html').read_text().replace('Build #76','Build #77').replace('Build 76','Build 77')
s=exact(s,'["select","filtermask","combinemasks","filtertext","buildcsv"]','["select","filtermask","combinemasks","buildcsv"]')
# Remove the native feature registry record and both dispatch branches; this
# prevents the old library from resurfacing the omitted navigation entry.
record='{id:"filtertext",name:"Filter as Text",group:"Data shaping",icon:"▧",sub:"Create a text-based selection mask",status:"Available",desc:"Evaluate a text proposition for every permanent RID; preserve all rows."},'
s=exact(s,' const ds31Patches=[',' const ds31Patches=[\n '+json.dumps([record,''],ensure_ascii=False)+',')
s=exact(s,"if(node.fxId==='filtertext')return ds36LegacyEditor(r);","")
s=exact(s,"if(kind==='procedure'&&node.fxId==='filtertext')ds36LegacyBind(r);","")
s=exact(s,'"/app/build76/"+name','"/candidate/cp042-build77-retire-filter-text/"+name')
for n in names:
    h=hashlib.sha256((out/n).read_bytes()).hexdigest()
    s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',lambda m:m[1]+h+m[2],s)
    assert count==1,n
s=exact(s,'Data Sculptor Build 77 is still in development.','Data Sculptor Build 77 is a development candidate; Build 76 remains Production.')
(out/'index.html').write_text(s)
