#!/usr/bin/env python3
"""Generate Build 55 launcher from the exact qualified Build 54 candidate."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build54-searchable-directory"
s=(baseline/"index.html").read_text()
for n in ["directory-ui.js","directory-core.js","governance-ui.js","datastory-core.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'",")[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
s=s.replace('Build 54 Searchable SDIR candidate','Build 55 Navigable SDIR candidate').replace('Build 54 candidate','Build 55 candidate').replace('Build #54 candidate','Build #55 candidate').replace('54-candidate','55-candidate')
(here/"index.html").write_text(s)
