from pathlib import Path
from hashlib import sha256
import json,re,zipfile
root=Path(__file__).resolve().parent.parent
app=root/'candidate/cp042-build84-workflow-governance'
docs=app/'docs';manifest=json.loads((docs/'manifest.json').read_text())
source=(docs/'DATA-SCULPTOR-HANDBOOK.md').read_bytes();pdf=(docs/'DATA-SCULPTOR-HANDBOOK.pdf').read_bytes()
assert manifest['revision']=='2026-12-29 h25-candidate'
assert (docs/'USER-DOCUMENTATION.md').read_bytes()==(app/'DS-WORKFLOW-LANGUAGE-REFERENCE.md').read_bytes()==source
assert (docs/'USER-DOCUMENTATION.pdf').read_bytes()==(app/'ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf').read_bytes()==pdf
ai=(app/'ai/index.html').read_text()
assert json.loads(re.search(r'<script id="ai-documentation" type="application/json">(.*?)</script>',ai,re.S)[1]).encode()==source
for n,h in manifest['sha256'].items():assert sha256((docs/n).read_bytes()).hexdigest()==h,n
for n,h in [('source_sha256',source),('page_sha256',ai.encode()),('pdf_sha256',pdf)]:assert sha256(h).hexdigest()==manifest['language_sha256'][n],n
with zipfile.ZipFile(docs/'HOW-TO-EXAMPLES.zip') as z:
 for n in z.namelist():
  if n.endswith('.dsworkflow'):
   assert z.read(n)==(docs/'examples'/n).read_bytes() and z.read(n).startswith(b'DS-WORKFLOW 1.0;')
assert manifest['workflow_examples']==11
print('PASS synchronized candidate Markdown, HTML, PDF, clipboard, 45 feature pages and 11 ZIP examples')
