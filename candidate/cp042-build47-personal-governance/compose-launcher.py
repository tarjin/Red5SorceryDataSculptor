from pathlib import Path
import hashlib,sys
here=Path(__file__).resolve().parent
baseline=Path(sys.argv[1])
p=(baseline/'index.html').read_text()
def one(a,b):
 global p
 assert p.count(a)==1,a
 p=p.replace(a,b)
one('calcUI,navigationUI){','calcUI,navigationUI,governanceCore,governanceUI,governancePatch){')
one('+navigationUI+"\\n"+runtime.slice(end)', '+navigationUI+"\\n"+governanceCore+"\\n"+governanceUI+"\\n"+runtime.slice(end)')
one('+ds30RecertCode+ds31PatchCode+write)', '+ds30RecertCode+ds31PatchCode+"html=("+governancePatch.trim()+")(html);\\n"+write)')
last='["navigation-ui.js","994e04e9dc3ab3abf5041fbfccda759b50b0ed0ec582a0fa6ed99990006e2d7c"]'
assets=',\n   '.join(f'["{n}","{hashlib.sha256((here/n).read_bytes()).hexdigest()}"]' for n in ['governance-core.js','governance-ui.js','patch-generated.js'])
one(last,last+',\n   '+assets)
one('new URL(name,location.href)','new URL(["governance-core.js","governance-ui.js","patch-generated.js"].includes(name)?name:"../cp042-build46-work-order-navigation/"+name,location.href)')
p=p.replace('Build 46 Work Order Navigation candidate','Build 47 Personal Governance candidate').replace('Build 46 candidate refused','Build 47 candidate refused')
(here/'index.html').write_text(p)
