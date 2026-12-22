#!/usr/bin/env python3
"""Compose Build 60 from the exact Build 59 launcher."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build59-parquet-import"
raw=(base/"index.html").read_bytes()
assert hashlib.sha256(raw).hexdigest()=="d9d3a3eb9df5009093da9956f0502d9a9ed13e397cf4a3a81eeb2479a95096e8"
s=raw.decode().replace("Build 59","Build 60")
s=s.replace("parquetImportCore,importRuntime)","parquetImportCore,hierarchyCore,parquetHierarchyCore,importRuntime)")
s=s.replace(r'+parquetImportCore+"\n"+importRuntime',r'+parquetImportCore+"\n"+hierarchyCore+"\n"+parquetHierarchyCore+"\n"+importRuntime')
for n in ["datastory-core.js","governance-ui.js","json-import-core.js","parquet-vendor.js","parquet-import-core.js","import-runtime.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
for n in ["hierarchy-import-core.js","parquet-hierarchy-core.js"]:
 s=s.replace('["import-runtime.js",','["'+n+'","'+hashlib.sha256((here/n).read_bytes()).hexdigest()+'"],\n   ["import-runtime.js",')
s=s.replace('"parquet-import-core.js","import-runtime.js"].includes(name)','"parquet-import-core.js","hierarchy-import-core.js","parquet-hierarchy-core.js","import-runtime.js"].includes(name)')
assert r'parquetImportCore+"\n"+hierarchyCore+"\n"+parquetHierarchyCore+"\n"+importRuntime' in s
(here/"index.html").write_text(s)
