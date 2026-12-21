#!/usr/bin/env python3
"""Re-pin exact Build 49 runtime composition for Build 50 governance extensions."""
from pathlib import Path
import hashlib,sys
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/"cp042-build49-datastory"
p=(baseline/'index.html').read_text()
for n in ["governance-core.js","governance-ui.js","patch-generated.js","datastory-core.js","datastory-ui.js"]:
 old=hashlib.sha256((baseline/n).read_bytes()).hexdigest()
 new=hashlib.sha256((here/n).read_bytes()).hexdigest()
 assert p.count(old)==1,n
 p=p.replace(old,new)
p=p.replace("Build 49 DS-DATASTORY candidate","Build 50 Project Governance candidate").replace("Build 49 candidate refused","Build 50 candidate refused").replace("Opening Build #49 candidate","Opening Build #50 candidate")
(here/'index.html').write_text(p)
