#!/usr/bin/env python3
"""Generate Build 54 launcher from the exact banked Build 53 candidate."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build53-datastory-directory"
s=(baseline/"index.html").read_text()
for n in ["directory-ui.js","governance-ui.js","datastory-core.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'",")[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
s=s.replace('Build 53 DS-DATASTORY Directory History candidate','Build 54 Searchable SDIR candidate').replace('Build 53 candidate','Build 54 candidate').replace('Build #53 candidate','Build #54 candidate').replace('53-candidate','54-candidate')
(here/"index.html").write_text(s)
