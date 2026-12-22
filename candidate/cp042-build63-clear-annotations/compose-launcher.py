#!/usr/bin/env python3
"""Compose Build 63 from the exact qualified Build 62 launcher."""
from pathlib import Path
import hashlib,re,sys
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/'cp042-build62-letter-case'
raw=(base/'index.html').read_bytes()
assert hashlib.sha256(raw).hexdigest()=='f1cdee75f398780ea36ef0a02b62d6f2540d03cd7065a4405e112745213b87df'
s=raw.decode().replace('Build 62 Change Letter Case','Build 63 Clear All Annotations').replace('Build 62','Build 63').replace('62-candidate','63-candidate')
for name in ['directory-core.js','directory-ui.js','datastory-core.js','governance-ui.js']:
 h=hashlib.sha256((here/name).read_bytes()).hexdigest()
 s,count=re.subn(r'(?<=\["'+re.escape(name)+r'",")[0-9a-f]{64}',h,s);assert count==1,name
(here/'index.html').write_text(s)
