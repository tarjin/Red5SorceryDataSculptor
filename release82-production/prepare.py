"""Promote the accepted candidate and synchronize all authoring formats."""
from pathlib import Path
import csv, hashlib, json, re, shutil, zipfile
root=Path(__file__).resolve().parents[1];app=root/'app';docs=app/'docs';cand=root/'candidate/cp042-build82-sort-build-csv'
def edit(p,fn):p.write_text(fn(p.read_text()),encoding='utf-8')
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def tsv(p,fn):
    with p.open(encoding='utf-8') as f:rows=list(csv.DictReader(f,delimiter='\t'))
    rows=fn(rows)
    with p.open('w',newline='',encoding='utf-8') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(rows)
s=(cand/'index.html').read_text()
# The fourth occurrence is the ds82-preview result button, not a release identity.
assert len(re.findall(r'(?<!ds)82-preview',s))==3 and s.count('ds82-preview')==1
(app/'index.html').write_text(re.sub(r'(?<!ds)82-preview','82-production',s))
(app/'build82').mkdir(exist_ok=True)
shutil.copyfile(cand/'build-manifest.json',app/'build82/build-manifest.json')
example='10-Compound-Materialize-and-Sort.dsworkflow'
task='Materialize only the required sort keys. Open [Sort & Build CSV](#feature-sort), choose the current Store, select one to three distinct materialized columns in priority order, assign ASC or DESC to each, name the output CSV and execute. Every original column and row is written; inspect the Receipt and Preview Result. Materialize the newly sorted CSV as a new Store to continue in sorted order. [Runnable example]('+ 'examples/'+example+').'
sort_feature=f"""#### Sort & Build CSV — Supported {{#feature-sort}}

**Supported — Build 82 direct editor qualified**

**Purpose:** Sort every logical source row by one to three distinct materialized text keys, and build a new full-width CSV. Materialize only the keys; all original source columns are included, even when not materialized. Derived materialized columns may be keys but do not replace original source field values.

**Inputs and configuration:** Certified Personal Suitcase, current Store with unchanged original UTF-8 CSV, one to three distinct materialized column aliases in priority order, ascending or descending for each, ordinary output CSV filename, editable Work Order Name and optional Comments.

**Manual procedure**

1. Open Select Source and Materialize Columns and materialize the necessary keys (or use an existing Store).
2. Open Data Preparation (CSV) → Filtering & Output → Sort & Build CSV. Choose the Store, primary key and direction. Optionally select a secondary and tertiary key and direction, in priority order.
3. Enter the new CSV filename; inspect View Workflow or Export Workflow independently of execution. Select Sort & Build CSV to execute.
4. Review the actual published filename, row and column counts and Receipt; inspect Preview Result (bounded read-only text). Materialize the new CSV as a new Store if you need to continue in sorted order.

**Text ordering — DS_SORT_TEXT_V1:** Compare decoded field UTF-8 bytes lexicographically, case-sensitive, preserving whitespace, with no locale collation, numeric coercion, natural sort or normalization. Empty text precedes nonempty ASC; DESC reverses that key's comparison. Full ties retain original SRID ascending. Thus 10 sorts before 2 ascending; comparable fixed-width normalized date/time strings sort chronologically as text. No specialized date/time engine.

**Outputs and provenance:** Exactly one full-width new CSV (all original fields and records, original header and field bytes). When an unterminated final record moves earlier, insert a line separator to keep records separate. Original Store, CSV, masks, COLs and canonical SRID remain unchanged. No alternate SRID or permanent sorting artifact. Temporary ranking and offset structures and disk-backed CSV staging are cleaned up before publication. Existing filenames are versioned rather than overwritten. Retain ordinary Work Order registry evidence, Work Order and Receipt. Analyst must ensure the original source is unchanged; the operation does not fingerprint it.

**Limits and qualification:** Application guardrails are 50 million rows and 1 GiB per sort-key COL file; adequate RAM, storage quota and space for temporary full-width CSV staging are also required. These are not validated maximum capacities. The accepted six-record, 500-column browser fixture materialized three keys, sorted in mixed directions and verified full-width records, unchanged source/Store/SRID, evidence, temporary cleanup and workflow replay. Core tests cover Unicode, quoting, multiline and unterminated records, exact hash collisions and high-cardinality fallback. The 29,014,718-row N100 sorting workload remains unvalidated; no scale or performance claim.

**Workflow:** [Technical Reference](#language); [{example}](examples/{example}). Use the exact logical Store and materialized aliases. Full-width output is mandatory; no mask, row subset, projection, numeric/date sort, persistent sort index or extra SRID is supported by this operation.

"""
p=docs/'DATA-SCULPTOR-HANDBOOK.md';s=p.read_text();cur,hist=s.split('## Verification and documentation version {#verification}',1)
cur=cur.replace('h20','h21').replace('Build 81','Build 82')
cur=cur.replace('Four direct Work Order editors are qualified: Select Source and Materialize Columns, Create Filter Mask, Combine Filter Masks and Build CSV.','Five direct Work Order editors are qualified: Select Source and Materialize Columns, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV.')
cur=cur.replace('Build 82 adds Data Sculptor Build Details in More and embeds an immutable software-provenance snapshot in each newly issued Certificate. Analytical kernels and the four qualified Work Orders are unchanged.','Build 81 introduced Data Sculptor Build Details in More and immutable software provenance in every new Certificate. Build 82 adds Sort & Build CSV and renames Build CSV to Filter & Build CSV (its existing modes and executable BUILD CSV grammar remain unchanged). The established Rust/WASM kernels are unchanged.')
cur=cur.replace('Only Select Source and Materialize Columns, Create Filter Mask, Combine Filter Masks and Build CSV are enabled for manual authoring. Filtering & Output lists these four direct editors.','Filtering & Output lists Select Source and Materialize Columns, Sort & Build CSV, a subtle divider, Create Filter Mask, Combine Filter Masks and Filter & Build CSV, in that order. These five audited editors are enabled for manual authoring.')
cur=cur.replace('all four qualified editors','all five qualified editors').replace('The four documented direct feature pages','The five documented direct feature pages')
cur=cur.replace('[Create Filter Mask](#feature-mask) [Combine Filter Masks](#feature-combine-masks) and [Build CSV](#feature-build-csv)','[Sort & Build CSV](#feature-sort), [Create Filter Mask](#feature-mask), [Combine Filter Masks](#feature-combine-masks) and [Filter & Build CSV](#feature-build-csv)')
cur=cur.replace('[Build CSV](#feature-build-csv)','[Filter & Build CSV](#feature-build-csv)').replace('#### Build CSV — Supported','#### Filter & Build CSV — Supported')
cur=cur.replace('→ Filtering & Output → Build CSV','→ Filtering & Output → Filter & Build CSV').replace('Select Build CSV to execute','Select Filter & Build CSV to execute')
cur=cur.replace('Build CSV opens a bounded','Sort & Build CSV and Filter & Build CSV open a bounded')
cur=cur.replace('#### Sort rows — Planned {#task-sort-rows}\n\nThis task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Sort Rows](#feature-sort).','#### Sort rows — Supported {#task-sort-rows}\n\n'+task)
cur,n=re.subn(r'#### Sort Rows — Planned \{#feature-sort\}\n.*?(?=#### Remove Duplicate Rows)', '',cur,flags=re.S);assert n==1
cur=cur.replace('#### Create Filter Mask — Supported {#feature-mask}',sort_feature+'#### Create Filter Mask — Supported {#feature-mask}')
cur=cur.replace('materialization, Create Filter Mask, Combine Filter Masks and Build CSV','materialization, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV')
cur=cur.replace('Select Source and Materialize Columns, Create Filter Mask, Combine Filter Masks and Build CSV','Select Source and Materialize Columns, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV')
cur=cur.replace('### Build CSV (governed projection or full-width original-source filtering)','### Filter & Build CSV (governed projection or full-width original-source filtering)\n\nThe GUI label changed in Build 82; the executable BUILD CSV grammar and output modes are unchanged.')
cur=cur.replace('### AI authoring contract',f"""### Sort & Build CSV (universal text ordering)

Use the standard wrapper and REQUIRES STORE for an existing Store, or earlier materialization of the same Store in a compound workflow. Specify USE STORE, SORT TEXT, one to three distinct COLUMN aliases with explicit ASC or DESC in priority order, USING 'DS_SORT_TEXT_V1', OUTPUT and BUILD CSV. The sort operation uses no KEEP or APPLY MASKS. Output is always all original columns and all rows. In this compound example only Name is materialized from the two-column source fixture; output retains ID and puts Beta before Alpha.

```text
WORK ORDER 'Sort example A';
BEGIN
    USE STORE 'Example_A.csv';
    SORT TEXT;
    COLUMN 'Name' DESC;
    USING 'DS_SORT_TEXT_V1';
    OUTPUT 'Sorted_Example.csv';
    BUILD CSV;
END;
```

Download [{example}](examples/{example}) and run it alone in a fresh disposable Suitcase with Example_A.csv. Expect Name,ID header, Beta,2 then Alpha,1; two successful Receipts. For a standalone sort use REQUIRES STORE 'Example_A.csv'; and the standard ordered wrapper. Check actual output and Receipt.

### AI authoring contract""")
cur=cur.replace('For Build CSV, obtain','For Sort & Build CSV, obtain the current Store, one to three distinct materialized logical aliases and their priority/directions, exact output filename and confirmation that the original source is unchanged. Treat every key as text; use DS_SORT_TEXT_V1 with no specialized numerical or date/time mode, and no KEEP or APPLY MASKS. All original columns and records must be output. Check documented guardrails, but do not claim large-scale capacity or performance. For Filter & Build CSV, obtain')
cur=cur.replace('Sort & Build CSV is planned for Build 82, not shipped in Build 82: sort on up to three materialized text columns and build one full-width new source CSV, retaining one canonical SRID per Store. Do not use or invent sort commands yet.','Sort & Build CSV is qualified in Build 82: one universal text engine, up to three materialized keys, mandatory full-width CSV, one canonical SRID per Store. It will inform future ordered DS-TABLE summaries; DS-TABLE itself remains planned.')
cur=cur.replace('one compound five-mask workflow and a compound Build CSV export described below','one compound five-mask workflow, compound Filter & Build CSV export, random sample and compound Sort & Build CSV examples described below')
cur=cur.replace('Build 82 retains Rust','Build 82 retains Rust')
cur=cur.replace('In Build 82 the unchanged','In Build 82 the unchanged')
# Preserve exact historic qualification labels and previous report provenance.
cur=cur.replace('Build 82 introduced Data Sculptor Build Details','Build 81 introduced Data Sculptor Build Details')
hist=hist.replace('Build 81 is the current','Build 82 is the current') # only if found
hist=hist.replace('[Historical Build 68 archive]',"""Build 82 [candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52454138878) passed core and Chromium qualification of the universal DS_SORT_TEXT_V1 engine, including the 500-column fixture with three materialized sort keys, exact full-width output, unchanged original Store/SRID, temporary cleanup and workflow replay with versioned output. Build 81 is preserved in the [rollback archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build81-2026-12-29). New Certificates, Data Stories and HELP identify 82-production; the exact approved candidate manifest is retained. The 29,014,718-row N100 sort remains unvalidated; no performance or maximum-size execution claim is made. The Handbook and AI Assistance h21 synchronize 45 feature pages, 75 tasks, 23 pending feature pages and eleven workflow examples.

[Historical Build 68 archive]""")
assert '#### Sort & Build CSV — Supported {#feature-sort}' in cur and '### Sort & Build CSV (universal text ordering)' in cur and 'not shipped in Build 82' not in cur
p.write_text(cur+'## Verification and documentation version {#verification}'+hist)
def feature_rows(rows):
    row=next(r for r in rows if r['id']=='sort');rows.remove(row)
    row.update(group='Filtering & Output',name='Sort & Build CSV',build='82',status='Supported',kind='Work Order',inputs='Certified Suitcase; current Store; 1–3 distinct materialized text columns in priority order, ASC/DESC; output CSV filename; optional comments.',procedure='Select Store and keys; View or Export Workflow; explicitly execute and inspect Receipt and Preview Result.',output='New full-width CSV, all original columns and rows, ordinary Work Order and Receipt; original Store/SRID unchanged.',limits='DS_SORT_TEXT_V1 UTF-8 text; stable original SRID ties. 50M rows, 1 GiB per key COL guardrails; RAM/disk quota required; N100 29M-row sort unvalidated. No masks, projection or extra SRID.',example=example)
    rows.insert(1,row)
    for r in rows:
        if r['id']=='build-csv':r['name']='Filter & Build CSV'
        if r['id']!='sort':
            for k,v in r.items():r[k]=v.replace('[Build CSV](#feature-build-csv)','[Filter & Build CSV](#feature-build-csv)')
    return rows
tsv(docs/'features.tsv',feature_rows)
def task_rows(rows):
    for r in rows:
        if r['id']=='sort-rows':r.update(status='Supported',instructions=task,detail='DS_SORT_TEXT_V1; one to three materialized text keys; output all original columns and rows.')
        else:
            for k,v in r.items():r[k]=v.replace('[Build CSV](#feature-build-csv)','[Filter & Build CSV](#feature-build-csv)')
    return rows
tsv(docs/'how-to.tsv',task_rows)
p=docs/'how-to-recipes.json';s=p.read_text().replace('[Build CSV](#feature-build-csv)','[Filter & Build CSV](#feature-build-csv)');d=json.loads(s)
d['sort-rows']={'steps':[{'text':task}],'outcome':'New full-width CSV sorted by one to three text keys; original Store/SRID unchanged.','note':'Supported — Build 82; 29M-row N100 sorting unvalidated.'}
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
ex=docs/'examples'
(ex/example).write_text("""REQUIRES
    FILE 'Example_A.csv';

BEGIN
    EXECUTE 'Workflow definition';
END;

MASTER WORK ORDER 'Workflow definition';
BEGIN
    EXECUTE 'Materialize example A sort key';
    EXECUTE 'Sort example A';
END;

WORK ORDER 'Materialize example A sort key';
BEGIN
    SOURCE 'Example_A.csv';
    STORE AS 'Example_A.csv';
    KEEP
        COLUMN 1 AS 'Name';
    MATERIALIZE;
END;

WORK ORDER 'Sort example A';
BEGIN
    USE STORE 'Example_A.csv';
    SORT TEXT;
    COLUMN 'Name' DESC;
    USING 'DS_SORT_TEXT_V1';
    OUTPUT 'Sorted_Example.csv';
    BUILD CSV;
END;
""")
edit(ex/'README.txt',lambda s:s.replace('Build 81 Production / Handbook h20','Build 82 Production / Handbook h21').replace('Only materialization, Create Filter Mask, Combine Filter Masks and Build CSV are documented in Build 81 Production','Only materialization, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV are documented in Build 82 Production')+'\n'+example+': run alone in a fresh disposable Suitcase with Example_A.csv. Materializes Name only, sorts descending, retains both original columns. Expect Name,ID followed by Beta,2 then Alpha,1; two Receipts. DS_SORT_TEXT_V1; only the key is materialized. 29M-row N100 sorting remains unvalidated.\n')
with zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(ex.iterdir()):
        info=zipfile.ZipInfo(p.name,(2026,12,29,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,p.read_bytes())
edit(docs/'generate-handbook.py',lambda s:s.replace('assert len(files)==10','assert len(files)==11'))
edit(docs/'page.template.html',lambda s:s.replace('Build 81','Build 82'))
edit(app/'ai-page.template.html',lambda s:s.replace('Build 81','Build 82').replace('Select Source and Materialize Columns, Create Filter Mask, Combine Filter Masks and Build CSV','Select Source and Materialize Columns, Sort &amp; Build CSV, Create Filter Mask, Combine Filter Masks and Filter &amp; Build CSV'))
edit(docs/'verify-handbook.py',lambda s:s.replace('Build 81','Build 82').replace('h20','h21').replace("b'81-production'","b'82-production'").replace("'Select Source and Materialize Columns','Create Filter Mask','Combine Filter Masks','Build CSV'","'Select Source and Materialize Columns','Sort & Build CSV','Create Filter Mask','Combine Filter Masks','Filter & Build CSV'").replace('==10','==11').replace('==13','==14').replace('thirteen example-pack files','fourteen example-pack files').replace('assert not (docs/',"assert b'DS_SORT_TEXT_V1' in source and b'29,014,718-row N100' in source\nassert next(r for r in features if r['id']=='sort')['status']=='Supported'\nassert next(r for r in tasks if r['id']=='sort-rows')['status']=='Supported'\nassert not (docs/",1))
# Existing example suite validates older grammar through its original parser; new sort is tested through actual Build 82 parser and execution.
edit(docs/'handbook-examples-browser.cjs',lambda s:s.replace('Build 81','Build 82').replace('h20','h21').replace("await doc.goto(url+'/app/ai/');","await doc.goto(url+'/app/docs/features/sort.html');assert.equal(await doc.locator('h1').innerText(),'Sort & Build CSV');assert.equal(await doc.locator('.status').innerText(),'Supported');assert.match(await doc.locator('article').innerText(),/DS_SORT_TEXT_V1/);\n await doc.goto(url+'/app/ai/');").replace("['compound random sample',[[names[8]]],2,2,[1]]","['compound random sample',[[names[8]]],2,2,[1]],\n  ['compound sort',[[\'"+example+"\']],1,2,[]]").replace('const count=files.reduce','const count=label===\'compound sort\'?2:files.reduce').replace("if(label==='compound CSV export')","if(label==='compound sort')assert.equal(await p.evaluate(()=>qaRead('Sorted_Example.csv')),'Name,ID\\nBeta,2\\nAlpha,1\\n');\n if(label==='compound CSV export')"))
# Preserve prior release paragraphs as history.
lead="""# CP042 Build 82 — Sort & Build CSV

Build 82 promotes the qualified universal DS_SORT_TEXT_V1 text-sort engine: one to three distinct materialized keys, independent direction per key, stable original SRID ties, and mandatory new full-width CSV including every original record and column. No additional SRID or permanent sort index; ordinary Work Order and Receipt retained. Filtering & Output places Select Source and Materialize Columns first, Sort & Build CSV second, a subtle divider, then Create Filter Mask, Combine Filter Masks and Filter & Build CSV (existing BUILD CSV grammar and modes unchanged). [Accepted candidate](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52454138878). Guardrails: 50M rows, 1 GiB per key COL, adequate RAM and disk quota; 29,014,718-row N100 sorting remains unvalidated, no maximum-size or performance claim. Handbook and AI Assistance h21 synchronize 45 feature pages, 75 tasks, 23 pending pages and eleven workflow definitions. [Build 81 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build81-2026-12-29). Existing Rust/WASM kernels and historical Certificates retained; native Windows/Edge/N100 and Portable qualification remain separate.

"""
for p in [root/'README.md',app/'README.md']:
    s=p.read_text();s=s.replace('# CP042 Build 81','# Historical CP042 Build 81',1).replace('Build 81 is the current public release.','Build 81 was the previous public release.',1).replace('Sort & Build CSV is planned for Build 82; it is not shipped.','At that release, Sort & Build CSV was planned for Build 82.',1)
    s=s.replace('Current Build 81 interaction model: choose and certify a local Personal Suitcase, author the four qualified direct Work Orders (Select Source and Materialize Columns, Create Filter Mask, Combine Filter Masks and Build CSV)','Current Build 82 interaction model: choose and certify a local Personal Suitcase, author the five qualified direct Work Orders (Select Source and Materialize Columns, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV)').replace('Build 81 is the current public production release','Build 82 is the current public production release').replace('(h20). [AI Assistance]','(h21). [AI Assistance]')
    p.write_text(lead+s)
p=root/'index.html';s=p.read_text().replace('Build 81','Build 82').replace('(h20)','(h21)').replace('Four direct Work Orders','Five direct Work Orders')
s=s.replace('Materialization, Create Filter Mask, Combine Filter Masks and Build CSV are the four qualified direct Work Orders; Create Filter Mask supports reproducible random row sampling. New in Build 82: Data Sculptor Build Details and immutable software provenance in session Certificates.','Materialization, Sort &amp; Build CSV, Create Filter Mask, Combine Filter Masks and Filter &amp; Build CSV are the five qualified direct Work Orders. Sort using up to three materialized text keys and write every original column and record to a new CSV. Create Filter Mask supports reproducible random sampling. Session Certificates retain immutable software provenance.').replace('materialization and filter masks with qualified examples','materialization, full-width sorting and filter masks with qualified examples')
p.write_text(s)
p=app/'how-it-works/index.html';s=p.read_text().replace('Build 81 Certificates','Build 82 Certificates')
s=s.replace('</dd>\n<dt>Certificates','</dd>\n<dt>Sort &amp; Build CSV</dt><dd>Sort using one to three materialized text keys, then build a new full-width CSV. The original source, Store and canonical SRID remain unchanged. Re-materialize the new CSV to continue in sorted order. See the Handbook for limits and workflow syntax.</dd>\n<dt>Certificates')
p.write_text(s)
p=app/'SHA256SUMS.txt';s=p.read_text()
for f in ['index.html','how-it-works/index.html']:
    s,n=re.subn(r'^[0-9a-f]{64}  '+re.escape(f)+r'$',digest(app/f)+'  '+f,s,flags=re.M);assert n==1
assert '  build82/' not in s
p.write_text(s+digest(app/'build82/build-manifest.json')+'  build82/build-manifest.json\n')
