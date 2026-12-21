#!/usr/bin/env python3
"""Generate isolated Build 52 composition from exact Build 51 candidate launcher."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build51-directory"
s=(baseline/"index.html").read_text()
for n in ["governance-ui.js","directory-core.js","directory-ui.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'",")[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
s=s.replace('Build 51 DS-DIRECTORY candidate','Build 52 DS-DIRECTORY Resume candidate').replace('Build 51 candidate','Build 52 candidate').replace('Build #51 candidate','Build #52 candidate')
(here/"index.html").write_text(s)
