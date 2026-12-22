#!/usr/bin/env python3
"""Compose Build 61 from exact accepted Build 60 r31/d30 launcher."""
from pathlib import Path
import hashlib,re,sys
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build60-hierarchy-import"
raw=(base/"index.html").read_bytes()
assert hashlib.sha256(raw).hexdigest()=="d0ecef20c4c313f38352e032da6d957cb832faf8d16e769953ec35f3e6aeeb76"
s=raw.decode().replace("Build 60","Build 61").replace("Build 61 DS-IMPORT candidate","Build 61 Vector Expansion candidate")
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
one("parquetHierarchyCore,importRuntime)","parquetHierarchyCore,importRuntime,vectorCore,vectorUI)")
one(r'+shapeCore+"\n"+shapeUI',r'+shapeCore+"\n"+vectorCore+"\n"+shapeUI+"\n"+vectorUI')
# Add new routed transformation to existing Work Order editor/binder; all others unchanged.
assert s.count("node.fxId==='calculatedcolumn'")==2
s=s.replace("node.fxId==='calculatedcolumn'","node.fxId==='calculatedcolumn'||node.fxId==='expandvector'")
one("const fx=[{id:'calculatedcolumn'","const fx=[{id:'expandvector',name:'Expand Vector into Columns',group:'Data shaping',icon:'▦',sub:'Declared UVE positional expansion',status:'Available',desc:'Expand selected positions of a declared vector into governed COLs without changing row cardinality.'},{id:'calculatedcolumn'")
for n in ["shape-ui.js","workflow-core.js","workflow-ui.js","navigation-ui.js","datastory-core.js","governance-ui.js","import-runtime.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(?<=\["'+re.escape(n)+r'",")[0-9a-f]{64}',h,s);assert count==1,n
one('["import-runtime.js","'+hashlib.sha256((here/"import-runtime.js").read_bytes()).hexdigest()+'"]\n  ].map','["import-runtime.js","'+hashlib.sha256((here/"import-runtime.js").read_bytes()).hexdigest()+'"],\n   ["vector-core.js","'+hashlib.sha256((here/"vector-core.js").read_bytes()).hexdigest()+'"],\n   ["vector-ui.js","'+hashlib.sha256((here/"vector-ui.js").read_bytes()).hexdigest()+'"]\n  ].map')
one('"parquet-hierarchy-core.js","import-runtime.js"].includes(name)','"parquet-hierarchy-core.js","import-runtime.js","shape-ui.js","workflow-core.js","workflow-ui.js","navigation-ui.js","vector-core.js","vector-ui.js"].includes(name)')
(here/"index.html").write_text(s)
