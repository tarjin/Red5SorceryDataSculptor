#!/usr/bin/env python3
"""Compose Build 58 from the exact Build 57 launcher."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build57-ds-import"
raw=(base/"index.html").read_bytes()
assert hashlib.sha256(raw).hexdigest()=="ccf4c752382f25c63ddfdca282e903029c06d94de40c1745b15fe7a51ce4fb77"
s=raw.decode().replace("Build 57","Build 58")
s=s.replace("directoryCore,directoryUI,importRuntime)","directoryCore,directoryUI,jsonImportCore,importRuntime)")
s=s.replace(r'+directoryUI+"\n"+importRuntime',r'+directoryUI+"\n"+jsonImportCore+"\n"+importRuntime')
for n in ["datastory-core.js","governance-ui.js","import-runtime.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
s=s.replace('["import-runtime.js",','["json-import-core.js","'+hashlib.sha256((here/"json-import-core.js").read_bytes()).hexdigest()+'"],\n   ["import-runtime.js",')
s=s.replace('"directory-ui.js","import-runtime.js"].includes(name)','"directory-ui.js","json-import-core.js","import-runtime.js"].includes(name)')
assert r'directoryUI+"\n"+jsonImportCore+"\n"+importRuntime' in s
(here/"index.html").write_text(s)
