#!/usr/bin/env python3
"""Generate Build 51 composition from exact Build 50 candidate launcher."""
from pathlib import Path
import sys,hashlib,re
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build50-project-governance"
s=(baseline/"index.html").read_text()
s=s.replace("storyCore,storyUI){","storyCore,storyUI,directoryCore,directoryUI){").replace('storyUI+"\\n"+runtime.slice(end)','storyUI+"\\n"+directoryCore+"\\n"+directoryUI+"\\n"+runtime.slice(end)')
for n in ["governance-ui.js","datastory-core.js","datastory-ui.js"]:
 h=hashlib.sha256((here/n).read_bytes()).hexdigest()
 s,count=re.subn(r'(\["'+re.escape(n)+r'",")[0-9a-f]{64}("\])',r'\g<1>'+h+r'\2',s);assert count==1,n
extra="".join(',\n   ["'+n+'","'+hashlib.sha256((here/n).read_bytes()).hexdigest()+'"]' for n in ["directory-core.js","directory-ui.js"])
s,count=re.subn(r'(\["datastory-ui.js","[a-f0-9]{64}"\])',lambda m:m[0]+extra,s);assert count==1
s=s.replace('"datastory-core.js","datastory-ui.js"].includes','"datastory-core.js","datastory-ui.js","directory-core.js","directory-ui.js"].includes')
s=s.replace('Build 50 Project Governance candidate','Build 51 DS-DIRECTORY candidate').replace('Build 50 candidate','Build 51 candidate').replace('Build #50 candidate','Build #51 candidate')
(here/"index.html").write_text(s)
