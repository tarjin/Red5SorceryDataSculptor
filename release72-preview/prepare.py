from pathlib import Path
import hashlib,re
from compose_result_monitor import compose
root=Path(__file__).resolve().parents[1]
out=root/'candidate/cp042-build72-filter-mask'
src=root/'app'
script=(root/'release72-preview/direct-filter-mask.js').read_text()
for n in ['workflow-ui.js','governance-ui.js','datastory-core.js']:
    s=(src/'build71'/n).read_text().replace('71-production','72-preview')
    if n=='workflow-ui.js':
        s=s.replace('let ds71FinalizeMaterialization=()=>{};', 'let ds71FinalizeMaterialization=()=>{},ds72FinalizeFilterMask=()=>{};',1)
        marker='// Build 71: a read-only physical file navigator'
        assert s.count(marker)==1
        s=s.replace(marker,script+'\n'+marker)
        s=s.replace('Build 71 uses temporary Build 70 workflow grammar.', 'Build 72 uses temporary Build 70 workflow grammar.')
        s=compose(s,(root/'release72-preview/result-monitor.js').read_text())
    (out/n).write_text(s)
i=(src/'index.html').read_text()
i=i.replace('Build #71','Build #72').replace('Build 71','Build 72')
i=i.replace('ds71FinalizeMaterialization();ds71FinalizeSuitcaseFiles();','ds71FinalizeMaterialization();ds72FinalizeFilterMask();ds71FinalizeSuitcaseFiles();')
# Only candidate-specific changed adapters are loaded from candidate directory.
needle='(["governance-ui.js","datastory-core.js","workflow-ui.js"].includes(name)?"/app/build71/":"/app/build71/")'
assert i.count(needle)==1
i=i.replace(needle,'(["governance-ui.js","datastory-core.js","workflow-ui.js"].includes(name)?"/candidate/cp042-build72-filter-mask/":"/app/build71/")')
for n in ['workflow-ui.js','governance-ui.js','datastory-core.js']:
    h=hashlib.sha256((out/n).read_bytes()).hexdigest()
    i,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("])',lambda m:m[1]+h+m[2],i)
    assert count==1,n
# Point to current h09 documentation until individually accepted.
# Candidate lives under /candidate/...; the launcher-generated links are relative.
i=i.replace('ds71FinalizeSuitcaseFiles();}', 'ds71FinalizeSuitcaseFiles();}')
(out/'index.html').write_text(i)
