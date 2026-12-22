#!/usr/bin/env python3
"""Compose Build 62 from the banked Build 61 launcher without touching inherited builds."""
from pathlib import Path
import hashlib,re,sys
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/'cp042-build61-expand-vector'
raw=(base/'index.html').read_bytes()
assert hashlib.sha256(raw).hexdigest()=='41f444e5ca801b680a51b319c41f7bf58c67c673729e05c023f39f566a2ed58f'
s=raw.decode().replace('Build 61 Vector Expansion','Build 62 Change Letter Case').replace('Build 61','Build 62').replace('61-candidate','62-candidate')
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
one('importRuntime,vectorCore,vectorUI)','importRuntime,vectorCore,vectorUI,letterCaseUI)')
one(r'+calcUI+"\n"+describeCore',r'+calcUI+"\n"+letterCaseUI+"\n"+describeCore')
assert s.count("node.fxId==='expandvector'")==2
s=s.replace("node.fxId==='expandvector'","node.fxId==='expandvector'||node.fxId==='changelettercase'")
one("const fx=[{id:'expandvector'","const fx=[{id:'changelettercase',name:'Change Letter Case',group:'Data shaping',icon:'Aa',sub:'Uppercase, lowercase, sentence or title case',status:'Available',desc:'Create a governed text column using one of four case conversions.'},{id:'expandvector'")
for name in ['shape-ui.js','workflow-core.js','workflow-ui.js','navigation-ui.js','calc-core.js','governance-core.js','governance-ui.js','patch-generated.js','fingerprint-runtime.js','datastory-core.js','datastory-ui.js','directory-core.js','directory-ui.js','json-import-core.js','parquet-vendor.js','parquet-import-core.js','hierarchy-import-core.js','parquet-hierarchy-core.js','import-runtime.js','vector-core.js','vector-ui.js']:
 h=hashlib.sha256((here/name).read_bytes()).hexdigest()
 s,count=re.subn(r'(?<=\["'+re.escape(name)+r'",")[0-9a-f]{64}',h,s);assert count==1,name
vhash=hashlib.sha256((here/'vector-ui.js').read_bytes()).hexdigest()
one('["vector-ui.js","'+vhash+'"]\n  ].map','["vector-ui.js","'+vhash+'"],\n   ["letter-case-ui.js","'+hashlib.sha256((here/'letter-case-ui.js').read_bytes()).hexdigest()+'"]\n  ].map')
one('"vector-core.js","vector-ui.js"].includes(name)','"vector-core.js","vector-ui.js","calc-core.js","letter-case-ui.js"].includes(name)')
(here/'index.html').write_text(s)
