#!/usr/bin/env python3
"""Generate Build 56 launcher from the exact qualified Build 55 r25/d24 candidate."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build55-directory-navigation"
raw=(baseline/"index.html").read_bytes()
assert hashlib.sha256(raw).hexdigest()=="c05132d2d3d193d42c26a1ca31066233b7d8037e98bc6644e93d7185fe01edd5", "Frozen Build 55 launcher fingerprint mismatch"
s=raw.decode("utf-8")
for n in ["patch-generated.js","governance-ui.js","datastory-core.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
s=s.replace('Build 55 Navigable SDIR candidate','Build 56 Research Navigation candidate').replace('Build 55 candidate','Build 56 candidate').replace('Build #55 candidate','Build #56 candidate')
(here/"index.html").write_text(s)
