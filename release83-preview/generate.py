"""Generate an isolated CP042 Build 83 menu-only candidate from Build 82 Production."""
from pathlib import Path
import hashlib, json, re, shutil, subprocess, sys, zipfile, os
root=Path(__file__).resolve().parents[1]
app=root/'app'
slug='cp042-build83-linux-bundle'
candidate=root/'candidate'/slug
base='100504a87fd6d8a24e07acb25f8c752ad6f896f0'
def exact(s,a,b):
    assert s.count(a)==1, (a[:100],s.count(a))
    return s.replace(a,b)
def load(p): return p.read_text(encoding='utf-8')
def write(p,s): p.write_text(s,encoding='utf-8')
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
rev=sys.argv[1]
utc=sys.argv[2]
assert re.fullmatch('[a-f0-9]{40}',rev) and re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z',utc)
assert not subprocess.check_output(['git','diff','--name-only',base,'--','app','index.html'],cwd=root).strip()
old=json.loads(load(app/'build82/build-manifest.json'))
new={**old,'build':83,'sourceRevision':rev,'generatedUtc':utc}
s=load(app/'index.html')
# Same frozen inherited assets, including navigation-ui.js; after its digest check,
# compose only the approved UI wording and wrapping rule, leaving behavior unchanged.
nav=load(app/'navigation-ui.js')
patches=[
 ('id="ds64-portable-open">DS-Portable</button>','id="ds64-portable-open">Linux Bundle — AI Agents &amp; PortableWeb</button>'),
 ('Donations are voluntary and do not grant access to DS-Portable.','Donations are voluntary and do not grant access to the Linux bundle.'),
 ('modal("ds64-portable","DS-Portable — Coming Soon",','modal("ds64-portable","Linux Bundle — Coming Soon",'),
 ('<p>Data Sculptor for Windows. Work offline with your own copy, independent of the hosted service.</p>',
  '<p>Work offline with your own copy of Data Sculptor, independent of the hosted service.</p>\' +\n    \'<p><strong>DS-PortableWeb</strong> — Offline graphical workbench.</p>\' +\n    \'<p><strong>DS-CLI</strong> — Autonomous AI agent-ready analytical execution.</p>\' +\n    \'<p>For native Linux, with planned support for Windows 11 via WSL 2.</p>'),
 ('per installation · Perpetual licence','Both editions · Perpetual licence')
]
# Keep other buttons untouched; wrap the longer option and prevent viewport clipping.
for a,b in patches: nav=exact(nav,a,b)
style_anchor='#ds64-menu button{text-align:left;width:100%;white-space:nowrap}'
assert nav.count(style_anchor)==1
style_patch=style_anchor+'\n    #ds64-menu{max-width:calc(100vw - 32px)}\n    #ds64-menu #ds64-portable-open{white-space:normal;overflow-wrap:anywhere;min-width:0}'
patches.append((style_anchor,style_patch))
# Use JSON serialization and preserve the exact existing frozen asset validation.
patch_json=json.dumps(patches,ensure_ascii=True).replace('<',r'\u003c')
anchor='   return source;\n  }));'
insertion='   if(name==="navigation-ui.js"){\n    for(const [a,b] of '+patch_json+') {if(source.split(a).length!==2)throw Error("Build 83 Linux bundle menu anchor unavailable");source=source.replace(a,()=>b);}\n   }\n'
s=exact(s,anchor,insertion+anchor)
def escaped_manifest(obj):
    # Match the original compact JSON nested inside a JS string.
    return json.dumps(json.dumps(obj,separators=(',',':'),ensure_ascii=False),ensure_ascii=False)[1:-1]
s=exact(s,escaped_manifest(old),escaped_manifest(new))
assert s.count('82-production')==3
s=s.replace('82-production','83-preview')
for a,b in [('CP042 Build 82','CP042 Build 83'),('CP042 · Build 82','CP042 · Build 83'),('Build #82','Build #83'),('Build 82 · In development','Build 83 · In development'),('Data Sculptor Build 82 is','Data Sculptor Build 83 is'),('Build 82 refused to start','Build 83 refused to start'),('Build 82 uses the temporary','Build 83 uses the temporary')]:
    assert a in s,a
    s=s.replace(a,b)
candidate.mkdir(parents=True,exist_ok=True)
write(candidate/'index.html',s);write(candidate/'build-manifest.json',json.dumps(new,indent=2)+'\n')
# Re-use the canonical source and its renderer; no changes to production.
docs=candidate/'docs'
for folder in ['docs','ai','how-it-works']:
    shutil.copytree(app/folder,candidate/folder,dirs_exist_ok=True)
shutil.copyfile(app/'ai-page.template.html',candidate/'ai-page.template.html')
p=docs/'DATA-SCULPTOR-HANDBOOK.md'
s=load(p); cur,hist=s.split('## Verification and documentation version {#verification}',1)
cur=cur.replace('CP042 Build 82 DS Web production','CP042 Build 83 DS Web candidate').replace('h21','h22-candidate')
cur=exact(cur,'Build 82 is the current public release, still in development.','Build 83 is a menu-only development candidate; Build 82 remains Production until a separate acceptance and release decision. The analytical runtime, Work Orders, governance and executable workflow grammar are unchanged.')
cur=cur.replace('Open Data Sculptor Build 82','Open Data Sculptor Build 83 candidate')
cur=cur.replace('https://red5sorcerydatasculptor.com/app/','https://red5sorcerydatasculptor.com/candidate/'+slug+'/')
cur=cur.replace('Build 82 still uses','Build 83 still uses').replace('### Build 82 navigation','### Build 83 navigation').replace('For an execution failure, Build 82','For an execution failure, Build 83').replace('Build 82 retains Rust','Build 83 retains Rust').replace('newly issued Build 82 session Certificate','newly issued Build 83 session Certificate').replace('Build 82 Certificates use','Build 83 Certificates use').replace('### Build 82 executable contract','### Build 83 executable contract').replace('by the Build 82 grammar','by the unchanged Build 83 grammar').replace('The Build 82 configuration validator','The unchanged Build 83 configuration validator').replace('For Build 82, the entire population','For Build 83, the entire population').replace('Build 82 executes one or more','Build 83 executes one or more').replace('h22-candidate for Build 82','h22-candidate for Build 83').replace('remains available in Build 82 Production','remains available in Build 82 Production and the Build 83 candidate')
cur=cur.replace('DS-Portable is planned, not yet offline-qualified.','The planned Linux standalone bundle includes DS-PortableWeb and DS-CLI; neither edition is released or independently qualified for native Linux or Windows 11 WSL 2.')
cur=cur.replace('no performance benchmark or native DS-Portable qualification is claimed.','no performance benchmark or standalone Linux/WSL 2 qualification is claimed.')
cur=cur.replace('N100/Web/Portable loading','N100/Web/DS-PortableWeb loading').replace('and DS Portable are roadmap capabilities','and the Linux standalone bundle are roadmap capabilities')
cur=exact(cur,'The planned DS-Portable edition extends this with a retained, qualified, version-matched Windows installation for offline operation and institutional continuity.','The planned Linux bundle extends this with DS-PortableWeb, a retained version-matched offline graphical workbench, and DS-CLI, a native Rust governed analytical execution target intended for autonomous AI agents. Native Linux and Windows 11 via WSL 2 are planned compatibility targets requiring separate qualification.')
start=cur.index('The More → DS-Portable dialog')
end=cur.index('\n\n',cur.index('More is GUI-only;',start))
cur=cur[:start]+'''The More → Linux Bundle — AI Agents & PortableWeb dialog provides a direct, voluntary founder-led LinkedIn inquiry channel, not purchase or download. The planned bundle includes both Linux editions for C$100 CAD, perpetual honour-system licensing, free updates for life and no subscription. The licence unit and installation rights remain undecided. Do not send research data or confidential information to LinkedIn or an AI assistant.

### More: voluntary support and Linux Bundle {#more}

In the workspace header, choose More. Credits opens the T & Spock attribution dialog without network access. Data Sculptor Build Details opens a branded local HTML report with Download HTML; see [Data Sculptor Build Details](#build-details). Show Suitcase, Inquiries and Press & Media Kit retain their existing behavior. Donate via PayPal opens the existing purple-and-black voluntary support dialog; the external PayPal.Me link identifies the shared `@SymphonyCSVStudio` account. Donations do not grant access to the Linux bundle.

Choose **Linux Bundle — AI Agents & PortableWeb** to open **Linux Bundle — Coming Soon**. The dialog states:

- Work offline with your own copy of Data Sculptor, independent of the hosted service.
- DS-PortableWeb — Offline graphical workbench.
- DS-CLI — Autonomous AI agent-ready analytical execution.
- For native Linux, with planned support for Windows 11 via WSL 2.
- C$100 CAD · Both editions · Perpetual licence.
- Free updates for life. Honour-system licensing. No subscription.
- Not yet available. For inquiries: Contact Tarjin Rahman.

Contact Tarjin Rahman opens the existing personal LinkedIn profile in a separate tab only on explicit selection; no message is sent automatically. No checkout, preorder, download, transaction ID, payment attestation, entitlement or donation requirement exists. DS Web remains free for everyone including commercial users, with all released capabilities available without subscriptions, trials, session limits, unlock codes or paid gates. Certification is a governance requirement, not a licence meter.

The Linux bundle is planned; DS-PortableWeb and DS-CLI are not available. Windows 11 compatibility through WSL 2 and autonomous agent readiness require qualification; a native Windows executable/installer is not planned. The licence unit, deployment rights and support terms remain to be defined. The planned bundle includes qualified future releases and major upgrades without an additional update fee, and retained version-matched documentation. Personal technical support, training and consulting are separate. Retained versions are intended to support independently authorized offline operation without mandatory network activation or licensing server; future OS/browser compatibility and future release availability cannot be guaranteed. No new telemetry, licensing mechanism, packaging, standalone product, autonomous certification or executable workflow format is introduced in Build 83.

More is GUI-only; the support and bundle actions are not Work Orders, Receipts, analytical commands or usage events. No dataset is sent and local analytical execution is unaffected.''' +cur[end:]
# Ensure no old active licence or native-Windows offer remains.
assert 'per installation' not in cur and 'Windows-only offline edition' not in cur
hist=hist+'\n\nBuild 83 is a menu-only candidate derived from Build 82 Production. Its provisional h22-candidate Handbook and AI Assistance use the same 45 feature pages, 75 tasks, 23 pending pages and eleven unchanged executable examples. Build 82 remains Production; neither the standalone bundle nor a new workflow/certification format is implemented.\n'
write(p,cur+'## Verification and documentation version {#verification}'+hist)
p=candidate/'ai-page.template.html'
s=load(p).replace('Build 82. All formats','Build 83 candidate. All formats').replace('in Build 82 Production,','in the unchanged Build 83 candidate,').replace('DS-Portable is planned, not yet offline-qualified.','The Linux bundle (DS-PortableWeb and DS-CLI) is planned, not released or qualified for native Linux or Windows 11 WSL 2.')
write(p,s)
p=docs/'page.template.html';write(p,load(p).replace('Build 82','Build 83 candidate'))
p=candidate/'how-it-works/index.html';write(p,load(p).replace('Build 82 Certificates','Build 83 candidate Certificates'))
p=docs/'examples/README.txt';write(p,load(p).replace('Build 82 Production / Handbook h21','Build 83 candidate / Handbook h22-candidate'))
with zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted((docs/'examples').iterdir()):
        info=zipfile.ZipInfo(f.name,(2026,12,29,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,f.read_bytes())
# Source generator emits HTML, PDF, Markdown, clipboard, aliases, feature pages and manifests.
subprocess.run([sys.executable,str(app/'docs/generate-handbook.py'),'--target',str(candidate)],check=True,cwd=root)
p=docs/'verify-handbook.py';s=load(p).replace('2026-12-29 h21','2026-12-29 h22-candidate').replace("b'82-production'","b'82-production'") # previous release evidence preserved
write(p,s)
subprocess.run([sys.executable,str(p)],check=True,cwd=root)
for f in (docs/'examples').glob('*'):
    if f.suffix in ('.dsworkflow','.csv'): assert f.read_bytes()==(app/'docs/examples'/f.name).read_bytes()
assert json.loads(load(candidate/'build-manifest.json'))['dependencies']==old['dependencies']
# Prevent new artifact paths or edits from spilling into Production.
assert not subprocess.check_output(['git','diff','--name-only',base,'--','app','index.html'],cwd=root).strip()
print('PASS: isolated Build 83 candidate and h22-candidate documentation; frozen Production and examples unchanged.')
