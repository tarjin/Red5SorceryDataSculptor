"""Promote the exact accepted Build 83 application and h23-candidate docs."""
from pathlib import Path
import json, re, shutil, hashlib, subprocess, sys, zipfile
root=Path(__file__).resolve().parents[1]; app=root/'app'; cand=root/'candidate/cp042-build83-linux-bundle'; docs=app/'docs'
base='263253d84a820f679acd2d81a680c2dd0cdc0e60'
def exact(s,a,b):
    assert s.count(a)==1,(a[:130],s.count(a))
    return s.replace(a,b)
def read(p):return p.read_text(encoding='utf-8')
def write(p,s):p.write_text(s,encoding='utf-8')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
# Exactly three production identity strings; no other change to the accepted runtime.
s=read(cand/'index.html');assert s.count('83-preview')==3
write(app/'index.html',s.replace('83-preview','83-production'))
(app/'build83').mkdir(exist_ok=True)
shutil.copyfile(cand/'build-manifest.json',app/'build83/build-manifest.json')
# Promote the approved h23 candidate text, preserving historical records and all example bytes.
src=read(cand/'docs/DATA-SCULPTOR-HANDBOOK.md')
src=src.replace('CP042 Build 83 DS Web candidate','CP042 Build 83 DS Web production').replace('h23-candidate','h23')
src=exact(src,'Build 83 is a menu-only development candidate; Build 82 remains Production until a separate acceptance and release decision.','Build 83 is the current menu-only Production release, still in development.')
src=src.replace('Open Data Sculptor Build 83 candidate','Open Data Sculptor Build 83').replace('https://red5sorcerydatasculptor.com/candidate/cp042-build83-linux-bundle/','https://red5sorcerydatasculptor.com/app/')
src=exact(src,'remains available in Build 82 Production and the Build 83 candidate','remains available in Build 83 Production')
src=exact(src,'Build 83 is a menu-only candidate derived from Build 82 Production. Its provisional h23 Handbook and AI Assistance use the same 45 feature pages, 75 tasks, 23 pending pages and eleven unchanged executable examples. Build 82 remains Production; neither the standalone bundle nor a new workflow/certification format is implemented.','Build 83 is a menu-only Production release derived from Build 82. [Candidate browser acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52542673817) passed menu and keyboard acceptance at 1440 and 1024 px, certified Suitcase preservation, inherited full-width stable sort and Handbook examples. The approved candidate h23 documentation clarifies DS-CLI is primarily for autonomous AI agents and also for humans. h23 Production uses the same 45 feature pages, 75 tasks, 23 pending pages and eleven unchanged executable examples; the exact accepted build manifest is retained and new Certificates identify 83-production. [Build 82 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build82-2026-12-29). Neither standalone Linux edition nor a new workflow/certification format is implemented.')
write(docs/'DATA-SCULPTOR-HANDBOOK.md',src)
p=app/'ai-page.template.html';s=read(cand/'ai-page.template.html').replace('Build 83 candidate','Build 83 Production').replace('Build 82 uses temporary Build 70 grammar','Build 83 uses temporary Build 70 grammar');write(p,s)
p=docs/'page.template.html';write(p,read(cand/'docs/page.template.html').replace('Build 83 candidate','Build 83'))
p=app/'how-it-works/index.html';write(p,read(cand/'how-it-works/index.html').replace('Build 83 candidate Certificates','Build 83 Certificates'))
p=docs/'examples/README.txt';write(p,read(cand/'docs/examples/README.txt').replace('Build 83 candidate / Handbook h23-candidate','Build 83 Production / Handbook h23'))
for f in (cand/'docs/examples').glob('*'):
    if f.suffix in ('.dsworkflow','.csv'):assert f.read_bytes()==(docs/'examples'/f.name).read_bytes(),f.name
with zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted((docs/'examples').iterdir()):
        info=zipfile.ZipInfo(f.name,(2026,12,29,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,f.read_bytes())
p=docs/'verify-handbook.py';s=read(cand/'docs/verify-handbook.py').replace('Validate the synchronized Build 82','Validate the synchronized Build 83').replace('2026-12-29 h23-candidate','2026-12-29 h23').replace("b'82-production' in source","b'83-production' in source");s=s.replace("assert b'Filter as Text has been retired' in source","assert b'designed primarily for autonomous AI agents' in source and b'Humans can also use DS-CLI directly' in source\nassert b'Filter as Text has been retired' in source");write(p,s)
p=docs/'handbook-examples-browser.cjs';s=read(p).replace('Build 82','Build 83').replace('h21','h23').replace('/h23 · Build 83/','/h23 · Build 83 Production/');write(p,s)
subprocess.run([sys.executable,str(docs/'generate-handbook.py')],check=True,cwd=root)
subprocess.run([sys.executable,str(docs/'verify-handbook.py')],check=True,cwd=root)
p=app/'SHA256SUMS.txt';s=read(p)
for f in ['index.html','how-it-works/index.html']:
    s,n=re.subn(r'^[a-f0-9]{64}  '+re.escape(f)+r'$',sha(app/f)+'  '+f,s,flags=re.M);assert n==1
assert '  build83/' not in s
write(p,s+sha(app/'build83/build-manifest.json')+'  build83/build-manifest.json\n')
# Keep the current public landing page and licensing statement consistent with the approved menu.
p=root/'index.html';s=read(p).replace('Build 82','Build 83').replace('(h21)','(h23)')
s=exact(s,'Our immediate focus is improving the interaction model, auditing Work Order screens, and keeping human and AI documentation aligned.','Build 83 introduces the planned Linux bundle in the More menu; current analytical capabilities are unchanged. Our immediate focus remains auditing Work Order screens and keeping human and AI documentation aligned.')
s=exact(s,'The planned DS-Portable edition is designed to extend the same philosophy to a retained, qualified offline Windows installation.','The planned Linux bundle extends this approach through DS-PortableWeb for offline graphical work and DS-CLI for governed command-line execution designed primarily for autonomous AI agents, also usable by humans.')
s=exact(s,'Web and Portable licensing','Web and Linux bundle licensing')
s=exact(s,'Free Web. Optional Portable.','Free Web. Optional Linux bundle.')
s=exact(s,'Both editions are intended to deliver the same released capabilities; the planned Portable edition adds offline independence, not exclusive analytical features.','The planned Linux bundle adds offline independence and a native command-line execution option; DS Web remains free with all released features.')
s=exact(s,'<h3>DS-Portable · Coming soon</h3><p class="price">C$100 CAD <small>per installation</small></p><p>Planned standalone Windows edition for independent offline operation after acquisition and setup. Perpetual licence on the honour system, free software updates for life, including major updates and released modules. No subscription.</p>','<h3>Linux Bundle · Coming soon</h3><p class="price">C$100 CAD <small>both editions</small></p><p><strong>DS-PortableWeb</strong> — planned offline graphical workbench. <strong>DS-CLI</strong> — planned native Rust governed command-line execution, designed primarily for autonomous AI agents and also usable by humans. For native Linux, with planned support for Windows 11 via WSL 2, subject to separate qualification. Perpetual honour-system licence, free software updates for life, including major updates and released modules. No subscription.</p>')
s=exact(s,'Each separately deployed Portable installation requires one licence, including commercial and enterprise deployments. Reinstalling on the same computer or transferring to a replacement computer incurs no additional licence fee, provided the original installation is retired when transferred.','The precise Linux bundle licence unit, deployment and installation rights remain to be defined before acquisition. No unlimited deployment rights are implied.')
s=s.replace('Retained, qualified Portable releases','Retained, qualified Linux bundle releases')
s=exact(s,'The planned Portable edition would use a local random installation UUID and build version solely with those existing events when connected. No core dataset, certification identifiers, payment details or module usage are reported. The UUID is pseudonymous adoption reporting, not proof of licence compliance, a unique person or a purchase. No offline reporting queue or retrospective reporting is planned. DS Web does not use this UUID and Portable reporting has not been deployed.','No new telemetry is authorized for the planned Linux bundle. No core dataset, certification identifiers, payment details or module usage are reported by the existing DS Web usage reporting. The standalone editions are intended to work offline without mandatory network or activation.')
write(p,s)
p=root/'investors/index.html';s=read(p)
s=exact(s,'<h3>DS-Portable</h3><div class="price">C$100 CAD <small>per installation</small></div><p>Windows-only perpetual honour-system licence with free software updates for life, including major upgrades and released modules. Planned for independent offline operation after acquisition and setup. Personalized support, training and consulting are separate. No package is available for purchase or download yet.</p>','<h3>Linux Bundle</h3><div class="price">C$100 CAD <small>both editions</small></div><p>Planned DS-PortableWeb offline graphical workbench and DS-CLI native Rust governed command-line edition, designed primarily for autonomous AI agents and also usable by humans. Native Linux plus planned Windows 11 WSL 2 support, subject to qualification. Perpetual honour-system licence with free software updates for life, including major upgrades and released modules; no subscription. Licence unit and deployment rights remain to be defined. Personalized support, training and consulting are separate. Neither edition is available for purchase or download yet.</p>')
s=exact(s,'The Portable licence is not recurring subscription revenue.','The planned Linux bundle licence is not recurring subscription revenue.');write(p,s)
lead='''# CP042 Build 83 — Linux Bundle menu and documentation

Build 83 promotes the approved menu-only change: More → Linux Bundle — AI Agents & PortableWeb, with the coming-soon C$100 CAD Linux bundle covering DS-PortableWeb and DS-CLI. DS-CLI is designed primarily for autonomous AI agents and also usable by human researchers; native Linux and Windows 11 WSL 2 remain planned qualification targets. The application is the exact accepted candidate except its three production identity strings; all analytical runtime assets, Work Orders, workflow grammar and existing governance remain unchanged. [Candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52542673817). Handbook and AI Assistance h23 synchronize 45 feature pages, 75 tasks, 23 pending pages and eleven unchanged workflow definitions. [Build 82 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build82-2026-12-29). Native Windows/Edge/N100, standalone Linux and WSL 2 qualification remain separate; no standalone release or new workflow format.

'''
for p in [root/'README.md',app/'README.md']:
    s=read(p).replace('# CP042 Build 82 — Sort & Build CSV','# Historical CP042 Build 82 — Sort & Build CSV',1).replace('Build 82 promotes the qualified','Build 82 promoted the qualified',1).replace('Current Build 82 interaction model','Current Build 83 interaction model').replace('Build 82 is the current public production release','Build 83 is the current public production release').replace('The synchronized Data Sculptor Handbook and AI Assistance h20 explain','The synchronized Data Sculptor Handbook and AI Assistance h23 explain').replace('(h21). [AI Assistance]','(h23). [AI Assistance]')
    if p==root/'README.md':
        a=s.index('DS Web is free for everyone, including commercial users, with all released modules and no time/session quotas or paid feature gates. DS-Portable is a planned optional Windows standalone edition:');b=s.index('\n\n',a)
        s=s[:a]+'''DS Web is free for everyone, including commercial users, with all released modules and no time/session quotas or paid feature gates. The planned C$100 CAD Linux bundle includes DS-PortableWeb for offline graphical use and DS-CLI, a native Rust command-line edition designed primarily for autonomous AI agents and also usable by humans. Native Linux and Windows 11 via WSL 2 require separate qualification. Perpetual honour-system licence, free lifetime software updates including major upgrades, no subscription. The licence unit and deployment rights remain undecided; no checkout, preorder or download is available. Personalized support is separate. Retained qualified releases are designed for local operation on compatible systems without mandatory online activation. No new telemetry is authorized. Institutional self-hosting remains a separate future option. Donations do not affect access; free use does not grant source-code or redistribution rights. See the [public licensing policy](https://red5sorcerydatasculptor.com/#licensing).'''+s[b:]
    write(p,lead+s)
print('PASS promotion prepared, exact candidate runtime except identity, h23 production regenerated.')
