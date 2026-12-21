#!/usr/bin/env python3
"""Generate isolated Build 53 composition from exact Build 52 candidate launcher."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build52-directory-resume"
s=(baseline/"index.html").read_text()
for n in ["governance-ui.js","datastory-core.js","datastory-ui.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'",")[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
s=s.replace('Build 52 DS-DIRECTORY Resume candidate','Build 53 DS-DATASTORY Directory History candidate').replace('Build 52 candidate','Build 53 candidate').replace('Build #52 candidate','Build #53 candidate')
(here/"index.html").write_text(s)
