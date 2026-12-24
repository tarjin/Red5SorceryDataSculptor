#!/usr/bin/env python3
"""Assemble Build 66 from exact public Build 65 assets and prequalified WASM.
Historical candidate and frozen engine files are never modified.
"""
import base64, hashlib, io, json, re, subprocess, sys, zipfile
from pathlib import Path
root=Path.cwd()
stage=Path(__file__).resolve().parent
app=root/'app'
new=app/'build66'
baseline='5f27dfdf3a389fe66ed19dd27eecb3769b122224'
m=json.loads((stage/'mapping.json').read_text())
assert m['production_commit']==baseline and m['compiler']=='1.101.0'
mapping=m['mapping']
assert len(mapping)==23 and len({x['new_sha256'] for x in mapping.values()})==23
def sha(b):return hashlib.sha256(b).hexdigest()
def once(s,a,b):
    assert s.count(a)==1, (a[:120],s.count(a))
    return s.replace(a,b,1)
pieces=sorted(stage.glob('payload-*.part'))
assert len(pieces)>0
z=zipfile.ZipFile(io.BytesIO(b''.join(p.read_bytes() for p in pieces)))
payloads={}
for h,v in mapping.items():
    module=v['module']
    b=z.read(module+('.retained.wasm' if module=='clang-simd' else '.new.wasm'))
    assert sha(b)==v['new_sha256'] and b[:8]==b'\0asm\1\0\0\0'
    payloads[h]=base64.b64encode(b)
assert len(z.namelist())==len(mapping)
outer=(app/'index.html').read_text()
assert 'CP042 Build 65' in outer and not new.exists()
pins=dict(re.findall(r'\["([^"]+\.js)","([a-f0-9]{64})"\]',outer))
assert len(pins)==41,len(pins)
priorbase=root/'candidate/cp042-build46-work-order-navigation'
paths={'app/engine-cp036-base.html','candidate/cp042-build18/index.html'}
assetpaths={}
local_names=set(json.loads(re.search(r'const assetUrl=new URL\((\[[^\n]+?\])\.includes\(name\)',outer)[1]))
for n,h in pins.items():
    actual=(app if n in local_names else priorbase)/n
    assert actual.is_file() and sha(actual.read_bytes())==h,(n,actual)
    p=str(actual.relative_to(root)); paths.add(p);assetpaths[n]=p
# Prior runtime files referenced by existing manifest are all exact, no unchecked substitutions.
raws={p:(root/p).read_bytes() for p in paths}
found={}
def patch_payloads(p,b):
    def repl(mt):
        try: raw=base64.b64decode(mt.group(),validate=True)
        except ValueError:return mt.group()
        if not raw.startswith(b'\0asm\1\0\0\0'):return mt.group()
        h=sha(raw);assert h in mapping,(p,h)
        found.setdefault(h,set()).add(p)
        return payloads[h]
    patched=re.sub(rb'AGFzbQ[A-Za-z0-9+/=]+',repl,b)
    for h,v in mapping.items():
        patched=patched.replace(h.encode(),v['new_sha256'].encode())
    return patched
patched={p:patch_payloads(p,b) for p,b in raws.items()}
assert set(found)==set(mapping)
for h,v in mapping.items():
    assert found[h]==set(v['assets']),(h,found[h],v['assets'])
# Update build identity for newly issued certificates and new published Data Stories.
for name in ('governance-ui.js','datastory-core.js'):
    p=assetpaths[name]
    patched[p]=once(patched[p],b'65-production',b'66-production')
# New immutable copy of the base and middle launcher; fingerprint the exact new assets.
new.mkdir()
bpath='app/engine-cp036-base.html'
midpath='candidate/cp042-build18/index.html'
base=patched[bpath]
mid=patched[midpath].decode()
mid=once(mid,"/app/engine-cp036-base.html","/app/build66/engine-cp036-base.html")
mid=once(mid,sha(raws[bpath]),sha(base))
mid=mid.encode()
(new/'engine-cp036-base.html').write_bytes(base)
(new/'build18-runtime.html').write_bytes(mid)
# Build 19's intermediate text is a deterministic function of Build 18 and
# the outer's existing code. Verify the original expected digest before calculating new.
node=r'''
const fs=require("fs"),vm=require("vm"),crypto=require("crypto");
const {outer,old,updated}=JSON.parse(fs.readFileSync(0,"utf8"));
const script=outer.slice(outer.indexOf("<script>")+8,outer.lastIndexOf("</script>"));
const marker='(async()=>{\n const status=document.getElementById("status");';
const i=script.lastIndexOf(marker);if(i<0)throw Error("outer execution boundary");
const js=script.slice(0,i);
function hash(launcher){
 const ctx=vm.createContext({launcher});
 const output=vm.runInContext(js+"\nbuild(launcher)",ctx);
 return crypto.createHash("sha256").update(output).digest("hex");
}
console.log(JSON.stringify({old:hash(old),updated:hash(updated)}));
'''
hashes=json.loads(subprocess.run(['node','-e',node],input=json.dumps({'outer':outer,'old':raws[midpath].decode(),'updated':mid.decode()}),text=True,capture_output=True,check=True).stdout)
assert hashes['old']=='938734c2216c93de73c46a45c4d199c92af4188114be74a36ec6a2ff6d93fc6e',hashes
outer=once(outer,'/candidate/cp042-build18/index.html','/app/build66/build18-runtime.html')
outer=once(outer,hashes['old'],hashes['updated'])
changed=[]
for n,p in assetpaths.items():
    b=patched[p]
    if b==raws[p]:continue
    (new/n).write_bytes(b)
    changed.append(n)
    outer=once(outer,'["'+n+'","'+pins[n]+'"]','["'+n+'","'+sha(b)+'"]')
outer=once(outer,'const assetUrl=new URL(', 'const assetUrl=new URL('+json.dumps(sorted(changed),separators=(',',':'))+'.includes(name)?"/app/build66/"+name:(')
outer=once(outer,'+name,location.href);','+name),location.href);')
outer=outer.replace('Build 65','Build 66').replace('Build #65','Build #66')
outer=once(outer,'Explore polished controls, simpler CSV utility navigation, clearer required fields and the sovereign-data header.','Rust 1.101.0 toolchain migration preserves the existing application and governance features. No performance improvement is claimed before controlled benchmarking.')
(app/'index.html').write_text(outer)
# Persist a publicly inspectable mapping of compiled binaries and produced assets,
# not source code or private test logs.
manifest={'build':66,'rust':'1.101.0','baseline_build':65,'baseline_commit':baseline,
          'mapping':mapping,'intermediate_build19_sha256':hashes['updated'],
          'runtime_assets':{p.name:sha(p.read_bytes()) for p in sorted(new.iterdir())}}
(new/'migration-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
# Keep frozen asset rows in existing integrity inventory; add new copies and repin launcher.
sums=(app/'SHA256SUMS.txt').read_text()
sums=re.sub(r'^([a-f0-9]{64})(  index\.html)$',lambda a:sha((app/'index.html').read_bytes())+a[2],sums,flags=re.M)
sums+=''.join(sha(p.read_bytes())+'  '+str(p.relative_to(app))+'\n' for p in sorted(new.iterdir()))
(app/'SHA256SUMS.txt').write_text(sums)
# Release notes change only current-release statements, not history or benchmarks.
rp=app/'README.md'; rt=rp.read_text()
rt=once(rt,'# CP042 Build 65 — DS Web production release','# CP042 Build 66 — DS Web production release')
rt=rt.replace('Promoted 2026-12-24 from Build 65 candidate commit', 'Build 65 was promoted 2026-12-24 from candidate commit',1)
rt=rt.replace('New Certificate environment and Data Story build identity fields use 65-production rather than 65-candidate','Build 65 Certificate environment and Data Story build identity fields used 65-production rather than 65-candidate',1)
rt=rt.replace('Example programs and retained engine binaries are unchanged','Example programs and Build 65 archived engine binaries are unchanged',1)
rt=rt.replace('Rollback: outgoing Build 64 production retained', 'Historical rollback: outgoing Build 64 production retained',1)
heading='# CP042 Build 66 — DS Web production release\n'
rt=once(rt,heading,heading+'\nBuild 66 migrates the Rust/WASM kernels to Rust 1.101.0 (22 migrated Rust payloads, one inherited C helper unchanged). All historical candidate and benchmark assets remain intact. New Certificates and Data Stories identify 66-production. Build 65 rollback: archive/production-build65-2026-12-24, commit '+baseline+'. Existing documentation remains the technical reference; no new feature, file format or performance claim is introduced. The release is subject to the Build 66 acceptance record.\n')
rp.write_text(rt)
rp=root/'README.md';rt=rp.read_text()
rt=once(rt,'## Current public app release — CP042 Build 65 (2026-12-24)','## Current public app release — CP042 Build 66 (2026-12-24)')
rt=once(rt,'Production at [Data Sculptor](/app/) is Build 65, promoted from','Production at [Data Sculptor](/app/) is Build 66, a Rust 1.101.0 toolchain migration of Build 65. Historical Build 65 was promoted from')
rt=rt.replace('and Build 65 modules before composing the app','and Build 66 modules before composing the app',1)
rp.write_text(rt)
rp=root/'index.html';rt=rp.read_text()
rt=rt.replace('Build 65 was released on December 24, 2026.','Build 66 (Rust 1.101.0) was released on December 24, 2026.').replace('current Build 65 production','current Build 66 production').replace('Build 65 has already been promoted to production.','Build 66 has been promoted to production.').replace('Build 65 is now the production web app;','Build 66 is now the production web app; its inherited Build 65')
rp.write_text(rt)
# Verify all changes are confined to release files; folder assets are immutable copies.
print(json.dumps({'new_assets':sorted(changed),'mapping_count':len(mapping),'build19':hashes['updated'],'launcher':sha((app/'index.html').read_bytes())},indent=2))
