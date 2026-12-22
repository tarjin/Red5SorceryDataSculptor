#!/usr/bin/env python3
"""Compose Build 57 from the exact Build 56 launcher, preserving prior engine assets."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build56-research-navigation"
raw=(base/"index.html").read_bytes()
assert hashlib.sha256(raw).hexdigest()=="bbb0de8183807ae92a346098eaf229977ebcfe65e8506b730d36c4ed02f11153","Frozen Build 56 launcher mismatch"
s=raw.decode("utf-8")
s=s.replace("Build 56 Research Navigation candidate","Build 57 DS-IMPORT candidate").replace("Build 56 candidate","Build 57 candidate")
s=s.replace("directoryCore,directoryUI){","directoryCore,directoryUI,importRuntime){")
s=s.replace(r'+directoryUI+"\n"+runtime.slice(end)', r'+directoryUI+"\n"+importRuntime+"\n"+runtime.slice(end)')
for n in ["fingerprint-runtime.js","datastory-core.js","governance-ui.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
anchor='["directory-ui.js","4b4d1df276495aa6978469c21648d17cd868cbb1c12589fbb5136630fbf942d6"]'
assert s.count(anchor)==1
s=s.replace(anchor,anchor+',\n   ["import-runtime.js","'+hashlib.sha256((here/"import-runtime.js").read_bytes()).hexdigest()+'"]')
s=s.replace('"directory-core.js","directory-ui.js"].includes(name)','"directory-core.js","directory-ui.js","import-runtime.js"].includes(name)')
assert r'directoryUI+"\n"+importRuntime' in s
(here/"index.html").write_text(s)
