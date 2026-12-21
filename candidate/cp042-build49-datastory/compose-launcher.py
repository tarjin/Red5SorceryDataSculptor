#!/usr/bin/env python3
"""Append a pinned Data Story runtime to the frozen Build 48 launcher."""
from pathlib import Path
import hashlib,sys
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1])
p=(baseline/'index.html').read_text()
def one(a,b):
 global p
 assert p.count(a)==1,a
 p=p.replace(a,b)
one('governancePatch,fingerprintRuntime){','governancePatch,fingerprintRuntime,storyCore,storyUI){')
one('+fingerprintRuntime+"\\n"+runtime.slice(end)', '+fingerprintRuntime+"\\n"+storyCore+"\\n"+storyUI+"\\n"+runtime.slice(end)')
def pin(name,root):return '["'+name+'","'+hashlib.sha256((root/name).read_bytes()).hexdigest()+'"]'
one(pin('governance-ui.js',baseline),pin('governance-ui.js',here))
old=pin('fingerprint-runtime.js',baseline)
one(old,old+',\n   '+pin('datastory-core.js',here)+',\n   '+pin('datastory-ui.js',here))
one('"patch-generated.js","fingerprint-runtime.js"].includes(name)','"patch-generated.js","fingerprint-runtime.js","datastory-core.js","datastory-ui.js"].includes(name)')
p=p.replace('Build 48 DS-FINGERPRINT candidate','Build 49 DS-DATASTORY candidate').replace('Build 48 candidate refused','Build 49 candidate refused').replace('Opening Build #48 candidate','Opening Build #49 candidate')
(here/'index.html').write_text(p)
