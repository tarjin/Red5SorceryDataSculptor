#!/usr/bin/env python3
"""Compose Build 64 from the exact Build 63 launcher, updating only candidate identity and asset pins."""
from pathlib import Path
import hashlib,re,sys
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/'cp042-build63-clear-annotations'
raw=(base/'index.html').read_bytes()
assert hashlib.sha256(raw).hexdigest()=='7768daa7f58418bfd0ea76db64b8c5221414c402621c16ce1400ed0d909d9392'
s=raw.decode().replace('Build 63 Clear All Annotations','Build 64 More, Support and DS-Portable').replace('Build 63','Build 64').replace('63-candidate','64-candidate').replace('Opening Build #56 candidate','Opening Build #64 candidate')
for name in ['navigation-ui.js','datastory-core.js','governance-ui.js']:
 h=hashlib.sha256((here/name).read_bytes()).hexdigest()
 s,count=re.subn(r'(?<=\["'+re.escape(name)+r'"," )[0-9a-f]{64}'.replace(' ','') ,h,s);assert count==1,name
(here/'index.html').write_text(s)
