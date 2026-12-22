#!/usr/bin/env python3
"""Compose Build 59 from the exact Build 58 launcher."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build58-json-import"
raw=(base/"index.html").read_bytes()
assert hashlib.sha256(raw).hexdigest()=="27a9a299bbdca71a0289eb6d72d1b85d99086d6e07de2166efc86ef2c15739a2"
s=raw.decode().replace("Build 58","Build 59")
s=s.replace("jsonImportCore,importRuntime)","jsonImportCore,parquetVendor,parquetImportCore,importRuntime)")
s=s.replace(r'+jsonImportCore+"\n"+importRuntime',r'+jsonImportCore+"\n"+parquetVendor+"\n"+parquetImportCore+"\n"+importRuntime')
for n in ["datastory-core.js","governance-ui.js","import-runtime.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
for n in ["parquet-vendor.js","parquet-import-core.js"]:
 s=s.replace('["import-runtime.js",','["'+n+'","'+hashlib.sha256((here/n).read_bytes()).hexdigest()+'"],\n   ["import-runtime.js",')
s=s.replace('"json-import-core.js","import-runtime.js"].includes(name)','"json-import-core.js","parquet-vendor.js","parquet-import-core.js","import-runtime.js"].includes(name)')
s=s.replace('line.replace(literal,()=>JSON.stringify(runtime).replace(/</g,"\\\\u003c"))','line.replace(literal,()=>JSON.stringify(runtime).replace(/</g,"\\\\u003c")).replace("html=html.replace(cp042Anchor,","html=html.replace(cp042Anchor,()=>")')
assert 'replace("html=html.replace(cp042Anchor,","html=html.replace(cp042Anchor,()=>")' in s
assert r'jsonImportCore+"\n"+parquetVendor+"\n"+parquetImportCore+"\n"+importRuntime' in s
(here/"index.html").write_text(s)
