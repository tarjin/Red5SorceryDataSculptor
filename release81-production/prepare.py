"""Promote the exact qualified Build 81 candidate; regenerate synchronized h20 docs."""
from pathlib import Path
import csv, hashlib, json, re, shutil, zipfile
root=Path(__file__).resolve().parents[1]; app=root/'app'; docs=app/'docs'; candidate=root/'candidate/cp042-build81-build-details'
def exact(s,a,b):
    assert s.count(a)==1,(a[:100],s.count(a))
    return s.replace(a,b)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def edit(p,func):p.write_text(func(p.read_text()),encoding='utf-8')
def tsv(p,fn):
    rows=list(csv.DictReader(p.open(encoding='utf-8'),delimiter='\t'))
    for r in rows:fn(r)
    with p.open('w',newline='',encoding='utf-8') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(rows)
s=(candidate/'index.html').read_text()
assert s.count('81-preview')==3 and '81-production' not in s
(app/'index.html').write_text(s.replace('81-preview','81-production'))
(app/'build81').mkdir(exist_ok=True)
shutil.copyfile(candidate/'build-manifest.json',app/'build81/build-manifest.json')
p=app/'SHA256SUMS.txt';s=p.read_text()
s,n=re.subn(r'^[0-9a-f]{64}  index.html$',digest(app/'index.html')+'  index.html',s,flags=re.M);assert n==1
assert '  build81/' not in s
p.write_text(s+digest(app/'build81/build-manifest.json')+'  build81/build-manifest.json\n')
p=docs/'DATA-SCULPTOR-HANDBOOK.md';s=p.read_text()
current,history=s.split('## Verification and documentation version {#verification}',1)
current=current.replace('2026-12-28 h19','2026-12-29 h20').replace('h19','h20').replace('Build 80','Build 81')
current=current.replace('Random sample — qualified in Build 81','Random sample — qualified in Build 80; unchanged in Build 81').replace('exact banked Build 81 WASM','exact banked Build 80 WASM').replace('passed Build 81 automated browser acceptance','passed Build 80 automated browser acceptance').replace('Random sample is qualified in Build 81; it is not available in Build 79 or earlier.','Random sample was qualified in Build 80 and remains unchanged in Build 81; it is not available in Build 79 or earlier.').replace('Reproducible random row sampling is implemented and qualified in Build 81 Production','Reproducible random row sampling was qualified in Build 80 and remains available in Build 81 Production')
current=exact(current,'The 23 remaining feature/utility pages await audit.','Build 81 adds Data Sculptor Build Details in More and embeds an immutable software-provenance snapshot in each newly issued Certificate. Analytical kernels and the four qualified Work Orders are unchanged. The 23 remaining feature/utility pages await audit.')
current=exact(current,'### Evidence and review {#receipt-evidence-guide}',"""### Data Sculptor Build Details {#build-details}

In More, choose Data Sculptor Build Details (immediately after Credits). The branded HTML report is available before certification. Select Download HTML to save a standalone, script-free copy to a location of your choice. Viewing and downloading this report make no additional network requests and do not write any files into the Suitcase automatically.

The build-generated snapshot records the build number, UTC build timestamp, immutable source revision, Rust / WebAssembly / JavaScript architecture, retained Rust compiler version and compilation target, bundled third-party component versions and licences, and retained non-Rust kernel provenance. Build 81 retains Rust 1.101.0, wasm32-unknown-unknown, fzstd 0.1.1, hyparquet 1.35.3 and hyparquet-compressors 1.1.5 (the three bundled dependencies are MIT-licensed). The retained Clang SIMD kernel is identified by its SHA-256; its historical compiler version was not recorded and is not guessed. This is build metadata, not evidence that every listed component was used in a particular operation.

Every newly issued Build 81 session Certificate embeds the identical snapshot in a visible Data Sculptor Build Details section and canonical certificate metadata (format 4). It is part of the existing Certificate, not a second Suitcase file. Historical Certificates are retained and verified against their original formats; a format-4 Certificate is reconstructed from its own recorded snapshot rather than the current build. Older Certificates do not gain new details retroactively. A differing or noncanonical Certificate is rejected by normal verification; a Certificate is not a cryptographic signature or proof of scientific correctness. Record and retain the exact Certificate linked to each Receipt for institutional handover. The More report, current build, and historical session Certificate may legitimately differ after upgrades.

Build Details is GUI-only, not a Work Order, a .dsworkflow command, or an analytical Receipt. Do not request private Certifier IDs, datasets or environment observations merely to inspect public build details. No additional analytical algorithms, stores, SRIDs, or workflow grammar are introduced.

### Evidence and review {#receipt-evidence-guide}""")
cert_old='Use the current [Data governance](#governance) and [Run Workflow](#workflow-language-first) chapters for the applicable review, authorization and retained evidence. Related feature pages: [Personal Suitcase certification](#feature-personal-certification).'
cert_new='Select and certify the intended local Personal Suitcase using the current [Data governance](#governance) instructions. Open the newly retained Certificate HTML and inspect its Data Sculptor Build Details section; the same current build snapshot is available from More → Data Sculptor Build Details → Download HTML. Preserve the original Certificate and linked Receipts. Related feature pages: [Personal Suitcase certification](#feature-personal-certification) and [Data Sculptor Build Details](#build-details).'
current=exact(current,cert_old,cert_new)
current=exact(current,'Identity is self-declared, not authentication.\n\n#### Certificate-linked Receipt evidence','Identity is self-declared, not authentication. Build 81 Certificates use canonical format 4 and retain the same immutable build details as the downloadable More report. Historical formats remain verifiable; never replace an old Certificate with the current report. See [Data Sculptor Build Details](#build-details).\n\n#### Certificate-linked Receipt evidence')
current=exact(current,'Credits is first and opens the T & Spock attribution dialog without network access.','Credits is first and opens the T & Spock attribution dialog without network access. Data Sculptor Build Details is second; it opens a branded local HTML report with Download HTML. Show Suitcase follows. See [Data Sculptor Build Details](#build-details).')
current=exact(current,'More is GUI-only; neither action is an analytical operation, executable command, Work Order, Receipt or new usage event.','More is GUI-only; Build Details and the support/licensing actions are not analytical operations, executable commands, Work Orders, Receipts or new usage events.')
current=exact(current,'A draft workflow is a proposal, never a proof.','For software provenance, ask the analyst to consult the Certificate linked to the session, or the current More → Data Sculptor Build Details report when only the current release is relevant. Never infer historical dependency versions from a current report, and do not fabricate a workflow command for this GUI-only report. A draft workflow is a proposal, never a proof.')
current=exact(current,'Horizontal CSV merging (planned side-by-side stitching','Sort & Build CSV is planned for Build 82, not shipped in Build 81: sort on up to three materialized text columns and build one full-width new source CSV, retaining one canonical SRID per Store. Do not use or invent sort commands yet. Horizontal CSV merging (planned side-by-side stitching')
history=exact(history,'Revision h19 is a documentation-only clarification','Revision h19 was a documentation-only clarification')
history=exact(history,'New Build 80 Certificates, Data Stories and HELP identify 80-production.','Build 80 Certificates, Data Stories and HELP identify 80-production.\n\nBuild 81 [candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52447382844) passed exact composition and canonical certificate compatibility, More menu order, standalone HTML download, no remote report requests, new format-4 certificate readback and preservation of older certificate bytes. The approved preview manifest is retained unchanged in Production. New Build 81 Certificates, Data Stories and HELP identify 81-production. The retained Clang compiler version is explicitly unrecorded. Build 80 is preserved in the [rollback archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build80-2026-12-29). No engine rebuild, workflow grammar change, maximum-size execution claim or new benchmark is implied.')
p.write_text(current+'## Verification and documentation version {#verification}'+history,encoding='utf-8')
def feature(r):
    if r['id']=='personal-certification':
        r.update(build='50; immutable build details 81',inputs='Explicitly authorized local writable Suitcase, purpose, self-declared Certifier ID and optional Project ID/signature where applicable.',procedure='Certify the Suitcase; inspect retained Certificate HTML and its Data Sculptor Build Details section. More → Data Sculptor Build Details → Download HTML exports the current build snapshot.',output='Format-4 canonical session Certificate with immutable build snapshot; optional standalone HTML report downloaded separately.',limits='Identity self-declared, not authentication; historical Certificates retain their own formats and snapshots. Build Details is GUI-only and does not create a Work Order, analytical Receipt, or automatic Suitcase sidecar.')
tsv(docs/'features.tsv',feature)
def task(r):
    if r['id']=='certify-personal':assert r['instructions']==cert_old;r['instructions']=cert_new
tsv(docs/'how-to.tsv',task)
p=docs/'how-to-recipes.json';data=json.loads(p.read_text());assert data['certify-personal']['steps'][0]['text']==cert_old;data['certify-personal']['steps'][0]['text']=cert_new;p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
edit(docs/'page.template.html',lambda s:s.replace('Build 80','Build 81'))
edit(app/'ai-page.template.html',lambda s:s.replace('Build 80','Build 81').replace('All formats contain the same Handbook.','All formats contain the same Handbook. Build Details is a GUI-only local HTML report; new session Certificates retain the exact software build snapshot.'))
edit(docs/'examples/README.txt',lambda s:s.replace('Build 80 Production / Handbook h19','Build 81 Production / Handbook h20').replace('documented in Build 80 Production','documented in Build 81 Production').replace('In Build 80 the theoretical','In Build 81 the unchanged theoretical'))
p=docs/'HOW-TO-EXAMPLES.zip';tmp=p.with_suffix('.tmp')
with zipfile.ZipFile(p) as src,zipfile.ZipFile(tmp,'w') as dst:
    for info in src.infolist():
        raw=src.read(info)
        dst.writestr(info,(docs/'examples'/Path(info.filename).name).read_bytes() if Path(info.filename).name=='README.txt' else raw)
tmp.replace(p)
edit(docs/'verify-handbook.py',lambda s:s.replace('Build 80 Handbook publication','Build 81 Handbook publication').replace("manifest['revision']=='2026-12-28 h19'","manifest['revision']=='2026-12-29 h20'").replace("assert b'536,870,911 population rows'","assert b'Data Sculptor Build Details' in source and b'format 4' in source and b'81-production' in source\nassert b'Data Sculptor Build Details' in (docs/'features/personal-certification.html').read_bytes()\nassert b'536,870,911 population rows'"))
edit(docs/'handbook-examples-browser.cjs',lambda s:s.replace('Build 80','Build 81').replace('h19','h20').replace("await doc.goto(url+'/app/ai/');","await doc.goto(url+'/app/docs/features/personal-certification.html');assert.match(await doc.locator('article').innerText(),/Data Sculptor Build Details/);\n await doc.goto(url+'/app/ai/');"))
edit(root/'index.html',lambda s:s.replace('Build 80','Build 81').replace('AI Assistance (h18)','AI Assistance (h20)').replace('Create Filter Mask now supports reproducible random row sampling.','Create Filter Mask supports reproducible random row sampling. New in Build 81: Data Sculptor Build Details and immutable software provenance in session Certificates.'))
note="""# CP042 Build 81 — Data Sculptor Build Details

Build 81 is the current public release. More → Data Sculptor Build Details opens a branded, script-free local HTML report with Download HTML. Each new session Certificate retains the identical immutable build manifest in canonical format 4; historical formats remain verifiable. Manifest versions and licence metadata are generated from verified retained build inputs; retained Clang compiler version is unrecorded. Rust 1.101.0 and existing analytical kernels and workflow grammar remain unchanged. [Accepted preview](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52447382844). Handbook and AI Assistance h20 synchronize 45 feature pages, 75 task entries, 23 pending pages and ten unchanged workflow definitions. [Build 80 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build80-2026-12-29). Sort & Build CSV is planned for Build 82; it is not shipped. Native Windows/Edge/N100 and DS-Portable qualification remain separate.

"""
for p in [root/'README.md',app/'README.md']:
    s=p.read_text().replace('# CP042 Build 80 —','# Historical CP042 Build 80 —',1).replace('Build 80 is the current public release.','Build 80 was the previous public release.',1)
    s=s.replace('Current Build 80 interaction model','Current Build 81 interaction model').replace('Build 80 is the current public production release','Build 81 is the current public production release').replace('Handbook and AI Assistance h19 explain','Handbook and AI Assistance h20 explain').replace('(h19). [AI Assistance]','(h20). [AI Assistance]').replace('Current Handbook revision: 2026-12-28 h19 (synchronized with Build 80 production)','Current Handbook revision: 2026-12-29 h20 (synchronized with Build 81 production)')
    p.write_text(note+s)

# Synchronize the linked orientation guide with current certificate provenance.
p=app/"how-it-works/index.html"
edit(p,lambda s:exact(s,'<dt>Certificates</dt><dd>Local records of your declared session identity, purpose, time and optional project information.</dd>','<dt>Certificates</dt><dd>Local records of your declared session identity, purpose, time and optional project information. Build 81 Certificates also retain the immutable Data Sculptor Build Details snapshot. The current build report is available via More → Data Sculptor Build Details → Download HTML; old Certificates preserve their own recorded context.</dd>'))
p=app/"SHA256SUMS.txt";s=p.read_text();s,n=re.subn(r"^[0-9a-f]{64}  how-it-works/index.html$",digest(app/"how-it-works/index.html")+"  how-it-works/index.html",s,flags=re.M);assert n==1;p.write_text(s)
