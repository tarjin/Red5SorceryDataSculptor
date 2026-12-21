#!/usr/bin/env python3
"""Add one pinned runtime asset to the frozen Build 47 launcher."""
from pathlib import Path
import hashlib,sys
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1])
p=(baseline/'index.html').read_text()
def one(a,b):
 global p
 assert p.count(a)==1,a
 p=p.replace(a,b)
one('governanceUI,governancePatch){','governanceUI,governancePatch,fingerprintRuntime){')
one('+governanceUI+"\\n"+runtime.slice(end)', '+governanceUI+"\\n"+fingerprintRuntime+"\\n"+runtime.slice(end)')
old='["governance-ui.js","'+hashlib.sha256((baseline/'governance-ui.js').read_bytes()).hexdigest()+'"]'
new='["governance-ui.js","'+hashlib.sha256((here/'governance-ui.js').read_bytes()).hexdigest()+'"]'
one(old,new)
old='["patch-generated.js","'+hashlib.sha256((baseline/'patch-generated.js').read_bytes()).hexdigest()+'"]'
new='["fingerprint-runtime.js","'+hashlib.sha256((here/'fingerprint-runtime.js').read_bytes()).hexdigest()+'"]'
one(old,old+',\n   '+new)
one('"governance-ui.js","patch-generated.js"].includes(name)','"governance-ui.js","patch-generated.js","fingerprint-runtime.js"].includes(name)')
p=p.replace('Build 47 Personal Governance candidate','Build 48 DS-FINGERPRINT candidate').replace('Build 47 candidate refused','Build 48 candidate refused').replace('Opening Build #46 candidate','Opening Build #48 candidate')
(here/'index.html').write_text(p)
