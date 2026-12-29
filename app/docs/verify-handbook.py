"""Validate the synchronized Build 83 Handbook publication. Run from any directory."""
from pathlib import Path
from hashlib import sha256
import csv, json, re, subprocess, zipfile
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

app=Path(__file__).resolve().parents[1]
docs=app/'docs'
manifest=json.loads((docs/'manifest.json').read_text())
source=(docs/'DATA-SCULPTOR-HANDBOOK.md').read_bytes()
pdf=(docs/'DATA-SCULPTOR-HANDBOOK.pdf').read_bytes()
assert manifest['revision']=='2026-12-29 h24'
assert b'h18-candidate' not in source and b'Build 80 candidate' not in source and b'Build 79 remains Production' not in source
assert b'Data Sculptor Build Details' in source and b'format 4' in source and b'83-production' in source
assert b'Data Sculptor Build Details' in (docs/'features/personal-certification.html').read_bytes()
assert b'536,870,911 population rows' in source and b'1,073,741,823' in source and b'not an executable capacity claim' in source
assert b'DS_SAMPLE_V1' in source and b'Random sample' in (docs/'features.tsv').read_bytes()
assert b'09-Compound-Materialize-and-Random-Sample.dsworkflow' in source
assert (docs/'USER-DOCUMENTATION.md').read_bytes()==(app/'DS-WORKFLOW-LANGUAGE-REFERENCE.md').read_bytes()==source
assert (docs/'USER-DOCUMENTATION.pdf').read_bytes()==(app/'ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf').read_bytes()==pdf
ai=(app/'ai/index.html').read_text()
assert json.loads(re.search(r'<script id="ai-documentation" type="application/json">(.*?)</script>',ai,re.S)[1]).encode()==source
for n,h in manifest['sha256'].items():
    assert sha256((docs/n).read_bytes()).hexdigest()==h,n
for n,h in [('source_sha256',source),('page_sha256',ai.encode()),('pdf_sha256',pdf)]:
    assert sha256(h).hexdigest()==manifest['language_sha256'][n],n
features=list(csv.DictReader((docs/'features.tsv').open(),delimiter='\t'))
tasks=list(csv.DictReader((docs/'how-to.tsv').open(),delimiter='\t'))
assert [r['name'] for r in features if r['group']=='Data Management']==['Create/Edit Data Dictionary','Inspect Source Headers (Data Dictionary)','Preview Data','Fingerprint Files (SHA-256)']
assert next(r for r in features if r['id']=='fingerprint')['status']=='Pending UI audit'
assert 'DS-FINGERPRINT' in (docs/'features/fingerprint.html').read_text()
assert [r['name'] for r in features if r['group']=='Filtering & Output']==['Select Source and Materialize Columns','Sort & Build CSV','Create Filter Mask','Combine Filter Masks','Filter & Build CSV']
assert b'DS_SORT_TEXT_V1' in source and b'29,014,718-row N100' in source
assert next(r for r in features if r['id']=='sort')['status']=='Supported'
assert next(r for r in tasks if r['id']=='sort-rows')['status']=='Supported'
assert not (docs/'features/filter-text.html').exists()
assert b'designed primarily for autonomous AI agents' in source and b'Humans can also use DS-CLI directly' in source
assert b'Introductory price' in source and b'introductory price' in source
assert b'Filter as Text has been retired' in source
assert b'do not author or execute the former FILTER AS TEXT operation' in source
assert b'feature-filter-text' not in source
pending=[r for r in features if r['status']=='Pending UI audit']
assert len(features)==manifest['feature_count']==45
assert len(tasks)==manifest['task_count']==75
assert len(pending)==manifest['pending_feature_pages']==23
pages=subprocess.check_output(['pdftotext','-layout',str(docs/'DATA-SCULPTOR-HANDBOOK.pdf'),'-'],text=True).split('\f')
assert any('536,870,911 population rows' in ' '.join(page.split()) for page in pages)
assert '536,870,911 population rows' in (docs/'features/mask.html').read_text()
assert '536,870,911 population rows' in ai
class HTML(HTMLParser):
    def __init__(self,p):
        super().__init__();self.ids=set();self.hrefs=[];self.feed(p.read_text())
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.add(a['id'])
        if tag=='a' and 'href' in a: self.hrefs.append(a['href'])
main=HTML(docs/'index.html')
assert all('feature-'+r['id'] in main.ids for r in features)
dedicated=set()
for r in features:
    p=docs/'features'/f"{r['id']}.html"
    assert p.exists(),p
    if r not in pending:continue
    html=p.read_text()
    assert 'Pending UI audit' in html and 'Do not infer configuration parameters' in html and 'No example is published' in html,p
    assert '<pre' not in html,p
    title=r['name']+' — Pending UI audit'
    matches=[i for i,page in enumerate(pages) if re.search(r'(?m)^ *'+r'\s+'.join(map(re.escape,title.split()))+r'\s*$',page) and 'To be finalized' in page and 'AI authoring guidance' in page]
    assert len(matches)==1,(title,matches)
    dedicated.add(matches[0])
assert len(dedicated)==23
with zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip') as z:
    assert z.testzip() is None
    for n in z.namelist():
        assert z.read(n)==(docs/'examples'/Path(n).name).read_bytes(),n
    assert len([n for n in z.namelist() if n.endswith('.dsworkflow')])==11
    assert len(z.namelist())==14
print('PASS: 45 feature pages, 23 distinct dedicated PDF pages, 75 task entries, identical Markdown/PDF aliases, exact clipboard payload, manifest hashes, fourteen example-pack files.')
