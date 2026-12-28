#!/usr/bin/env python3
"""Generate the Handbook HTML, PDF, AI clipboard payload and legacy aliases.
The only authoritative document is docs/DATA-SCULPTOR-HANDBOOK.md.
The task/feature catalog and active example ZIP provide IDs and qualified examples.
Run from the repository with python app/docs/generate-handbook.py.
"""
from pathlib import Path
import argparse,base64,csv,hashlib,html,importlib.util,json,os,re,shutil,subprocess,zipfile
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.pagesizes import letter
SOURCE_DIR=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("ds_pdf_renderer",SOURCE_DIR.parent.parent/"candidate/cp042-build65-ui-polish/generate-ai-docs.py")
renderer=importlib.util.module_from_spec(spec);spec.loader.exec_module(renderer)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def rows(p):return list(csv.DictReader(p.open(encoding="utf-8"),delimiter="\t"))
def main(target):
    root=target.resolve();docs=root/"docs";ai=root/"ai"
    source=docs/"DATA-SCULPTOR-HANDBOOK.md";raw=source.read_bytes();md=raw.decode("utf-8")
    revision=re.search(r"Handbook revision: (\d{4}-\d{2}-\d{2} h[0-9]+(?:-candidate)?)\.",md)[1]
    build=re.search(r"CP042 Build (\d+)\b",md)[1]
    # All three renderers use the exact source bytes, without smart-quote conversion.
    fragment=subprocess.check_output(["pandoc","--from=markdown-smart","--to=html5","--section-divs","--no-highlight","--wrap=none"],input=raw).decode()
    tasks=rows(docs/"how-to.tsv");features=rows(docs/"features.tsv")
    assert len(tasks)==75 and len(features)==46
    pending={r["id"] for r in features if r["status"]=="Pending UI audit"}
    assert len(pending)==25
    feature_fragments={}
    entries={**{"task-"+r["id"]:(r["task"],r["status"]) for r in tasks},**{"feature-"+r["id"]:(r["name"],r["status"]) for r in features}}
    seen=set()
    def wrap(m):
        key,title,body=m.groups();label,status=entries[key];seen.add(key)
        assert status in title,(key,title)
        if key.startswith("feature-"):
            fid=key.removeprefix("feature-")
            feature_fragments[fid]=(title,body,status,label)
            body='<a class="feature-page-link" href="features/'+fid+'.html">Open full feature page</a>'+body
        if key.startswith("task-"):
            def procedure(m):
                content=m[0]
                content=re.sub(r'<p><strong>\d+\.</strong> (.*?)</p>',r'</li><li><p>\1</p>',content,flags=re.S)
                return '<ol class="procedure">'+content.removeprefix('</li>')+'</li></ol>\n'
            body=re.sub(r'<p><strong>1\.</strong> .*?(?=<p><strong>Expected result:</strong>)',procedure,body,flags=re.S)
            body=body.replace('<p><strong>Considerations:</strong> ','<h4>Considerations</h4><p>')
        return '<article class="entry" data-status="'+html.escape(status)+'" id="'+key+'"><details><summary><span>'+html.escape(label)+'</span><span class="status '+status.lower().replace(" ","-")+'">'+status+'</span></summary><div class="entrybody">'+body+'</div></details></article>'
    fragment=re.sub(r'<section id="((?:task|feature)-[^"]+)" class="level4">\s*<h4>(.*?)</h4>(.*?)</section>',wrap,fragment,flags=re.S)
    assert seen==set(entries),(set(entries)-seen)
    # Use the existing verified ZIP, so individual downloads are identical to the bulk examples.
    with zipfile.ZipFile(docs/"HOW-TO-EXAMPLES.zip") as z:
        files={Path(n).name:z.read(n) for n in z.namelist() if n.endswith(".dsworkflow")}
    assert len(files)==8
    used=set()
    def download(m):
        name=m[1];used.add(name);assert (docs/'examples'/name).read_bytes()==files[name]
        return '<a class="download" download="'+name+'" href="examples/'+name+'">Download '+name+'</a>'
    fragment=re.sub(r'<a href="examples/([^"]+\.dsworkflow)">[^<]+</a>',download,fragment)
    assert used==set(files),(set(files)-used)
    fragment=fragment.replace("&#39;","&#x27;")
    route="https://red5sorcerydatasculptor.com/"+("app/" if root.name=="app" else "candidate/cp042-build65-ui-polish/")
    fragment=fragment.replace('href="'+route+'docs/#','href="#').replace('href="'+route+'docs/HOW-TO-EXAMPLES.zip"','href="HOW-TO-EXAMPLES.zip"').replace('href="'+route+'how-it-works/"','href="../how-it-works/"').replace('href="'+route+'ai/"','href="../ai/"').replace('href="'+route+'"','href="../"')
    fragment=fragment.replace('href="https://red5sorcerydatasculptor.com/labs/"','href="https://red5sorcerydatasculptor.com/labs/" target="_blank" rel="noopener noreferrer"')
    page=(docs/"page.template.html").read_text().replace("__HANDBOOK_CONTENT__",fragment).replace("__REVISION__",revision)
    (docs/"index.html").write_text(page)
    feature_dir=docs/"features";feature_dir.mkdir(exist_ok=True)
    css="""*{box-sizing:border-box}html{color-scheme:dark}body{margin:0;background:#0b0910;color:#eee8f4;font:17px/1.65 system-ui,sans-serif}main{max-width:900px;margin:auto;padding:32px 24px 80px}header{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid #3b2e49;color:#b6a9c5;font-size:14px}a{color:#c4a0ff}a:focus-visible{outline:2px solid #c4a0ff;outline-offset:3px}h1{font-size:clamp(29px,5vw,40px);line-height:1.2;margin:32px 0 14px}article{padding:22px 24px;border:1px solid #3b2e49;border-radius:12px;background:#141019;min-height:55vh;overflow-wrap:anywhere}article strong{color:#c4a0ff}p{margin:0 0 15px}li{margin:0 0 8px}.status{display:inline-block;color:#f0cf92;border:1px solid #77613d;padding:3px 9px;border-radius:5px;font-size:13px;margin-bottom:18px}footer{margin-top:22px;color:#b6a9c5;font-size:13px}@media(max-width:560px){main{padding:20px 16px}article{padding:16px}}@media print{html{color-scheme:light}body,article{background:white;color:#211b2a}article strong,a{color:#532b86}article{border:0;min-height:0}header{display:none}}"""
    (feature_dir/"feature-page.css").write_text(css)
    for fid,(title,body,status,label) in feature_fragments.items():
        body=re.sub(r'href="#([^"]+)"',r'href="../#\1"',body)
        body=re.sub(r'href="examples/([^"]+)"',r'href="../examples/\1" download',body)
        body=body.replace('href="HOW-TO-EXAMPLES.zip"','href="../HOW-TO-EXAMPLES.zip" download')
        page_feature='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html.escape(label)+' | Data Sculptor Handbook</title><link rel="stylesheet" href="feature-page.css"></head><body><main><header><a href="../#feature-'+fid+'">Back to Handbook</a><span>Build '+build+' · '+revision+'</span><a href="../../ai/">AI Assistance</a></header><h1>'+html.escape(label)+'</h1><span class="status">'+html.escape(status)+'</span><article>'+body+'</article><footer>Red5Sorcery Data Sculptor · One authoritative guide for people and AI.</footer></main></body></html>'
        (feature_dir/(fid+".html")).write_text(page_feature)

    payload=json.dumps(md,ensure_ascii=True).replace("<",r"\u003c").replace(">",r"\u003e").replace("&",r"\u0026")
    ai_page=(root/"ai-page.template.html").read_text().replace("__AI_DOCUMENTATION_JSON__",payload).replace("__REVISION__",revision)
    (ai/"index.html").write_text(ai_page)
    ast=json.loads(subprocess.check_output(["pandoc","--from=markdown-smart","--to=json"],input=raw))
    def absolutize(n):
        if isinstance(n,dict):
            if n.get("t")=="Link":
                target=n["c"][2][0]
                if target.startswith("#") or target.startswith("examples/") or target=="HOW-TO-EXAMPLES.zip":
                    n["c"][2][0]="https://red5sorcerydatasculptor.com/app/docs/"+target
            for v in n.values():absolutize(v)
        elif isinstance(n,list):
            for v in n:absolutize(v)
    absolutize(ast)
    styles=renderer.styles
    styles["toc"]=ParagraphStyle("toc",parent=styles["body"],fontSize=9.3,leading=12)
    styles["tocsub"]=ParagraphStyle("tocsub",parent=styles["toc"],leftIndent=14,textColor=renderer.MUTED)
    styles["tocfeature"]=ParagraphStyle("tocfeature",parent=styles["tocsub"],leftIndent=28,fontSize=8.8)
    toc=TableOfContents();toc.levelStyles=[styles["toc"],styles["tocsub"],styles["tocfeature"]]
    class Guide(SimpleDocTemplate):
        def afterFlowable(self,f):
            if getattr(f,"section_key",None):
                self.canv.bookmarkPage(f.section_key)
                self.canv.addOutlineEntry(f.getPlainText(),f.section_key,f.section_level,closed=True)
                self.notify("TOCEntry",(f.section_level,f.getPlainText(),self.page,f.section_key))
    def draw_page(c,_):
        c.saveState();c.setFont("DS",8.5);c.setFillColor(renderer.MUTED)
        c.drawString(50,letter[1]-31,"The Data Sculptor Handbook");c.drawRightString(letter[0]-50,letter[1]-31,revision)
        c.setStrokeColor(renderer.LINE);c.line(50,letter[1]-38,letter[0]-50,letter[1]-38);c.line(50,38,letter[0]-50,38)
        c.drawString(50,25,f"Red5Sorcery Data Sculptor | Build {build}");c.drawRightString(letter[0]-50,25,str(c.getPageNumber()));c.restoreState()
    story=[];first=True;section_no=0;in_features=False;first_feature=False
    nodes=ast["blocks"];i=0
    while i<len(nodes):
        node=nodes[i];i+=1
        if node["t"] in ("Para","Plain") and renderer.inlines(node["c"]).startswith("<b>DS-STEPS for step "):
            group=renderer.blocks([node])
            while i<len(nodes):
                n=nodes[i];i+=1
                group.extend(renderer.blocks([n]) if n["t"]!="CodeBlock" else [renderer.Preformatted(n["c"][1],styles["code"])])
                if n["t"] in ("Para","Plain") and renderer.inlines(n["c"]).startswith("Example file:"):break
            story.append(KeepTogether(group));continue
        if node["t"]=="Header":
            level,attr,inline=node["c"]
            if level==2:
                in_features=attr[0]=="features"
                if first:
                    story.extend([Spacer(1,10),Paragraph("Contents",styles["h2"]),toc]);first=False
                story.append(PageBreak())
            if level==3 and attr[0]=="combine-filter-masks-ordered-existing-masks":story.append(PageBreak())
            if in_features and level==3:
                story.append(PageBreak());first_feature=True
            if level==4 and attr[0].startswith("feature-"):
                if not first_feature:story.append(PageBreak())
                first_feature=False
            p=Paragraph(renderer.inlines(inline),styles["title" if level==1 else "h2" if level==2 or (level==4 and attr[0].startswith("feature-")) else "h3"])
            if level in (2,3) or (level==4 and attr[0].startswith("feature-")):
                section_no+=1;p.section_key="heading-"+str(section_no);p.section_level=level-2
            story.append(p)
        else:
            converted=renderer.blocks([node])
            # Keep code labels with code and keep exact code lines.
            if node["t"] in ("Plain","Para"):
                for f in converted:
                    if isinstance(f,Paragraph) and (f.getPlainText().startswith(("DS-STEPS for step ","DS-CALC source","Procedure A:","Procedure B:","GUI instructions"))):f.keepWithNext=True
            story.extend(converted)
    pdf=docs/"DATA-SCULPTOR-HANDBOOK.pdf"
    os.environ.setdefault("SOURCE_DATE_EPOCH","1797724800")
    doc=Guide(str(pdf),pagesize=letter,leftMargin=50,rightMargin=50,topMargin=52,bottomMargin=51,title="The Data Sculptor Handbook — "+revision,author="Red5Sorcery Data Sculptor",invariant=1,pageCompression=1)
    doc.multiBuild(story,onFirstPage=draw_page,onLaterPages=draw_page)
    # Keep old public download URLs working; all aliases are byte-identical.
    for dest in [docs/"USER-DOCUMENTATION.md",root/"DS-WORKFLOW-LANGUAGE-REFERENCE.md"]:shutil.copyfile(source,dest)
    for dest in [docs/"USER-DOCUMENTATION.pdf",ai/"DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"]:shutil.copyfile(pdf,dest)
    ach={"source":source.name,"revision":revision,"source_sha256":digest(source),"page_sha256":digest(ai/"index.html"),"pdf_sha256":digest(pdf)}
    (ai/"documentation-manifest.json").write_text(json.dumps(ach,indent=2)+"\n")
    manifest={"title":"The Data Sculptor Handbook","revision":revision,"source":source.name,"feature_count":len(features),"task_count":len(tasks),"workflow_examples":len(files),"pending_feature_pages":len(pending),"full_feature_pages":len(feature_fragments),"language_revision":revision,"language_sha256":{k:ach[k] for k in ("source_sha256","page_sha256","pdf_sha256")},"sha256":{n:digest(docs/n) for n in ["DATA-SCULPTOR-HANDBOOK.md","DATA-SCULPTOR-HANDBOOK.pdf","USER-DOCUMENTATION.md","USER-DOCUMENTATION.pdf","index.html","page.template.html","features.tsv","how-to.tsv","how-to-recipes.json","HOW-TO-EXAMPLES.zip"]},"publication":"Single Handbook source; HTML, individual feature pages, PDF, Markdown and AI clipboard; byte-identical legacy aliases."}
    manifest["sha256"].update({str(p.relative_to(docs)):digest(p) for folder in (docs/"features",docs/"examples") for p in folder.iterdir() if p.is_file()})
    (docs/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
    # Release integrity: no lost topics, no divergent source or PDF.
    assert json.loads(payload)==md
    assert all(digest(p)==digest(source) for p in [docs/"USER-DOCUMENTATION.md",root/"DS-WORKFLOW-LANGUAGE-REFERENCE.md"])
    print(root.name,revision,len(tasks),"topics",len(features),"features",len(files),"workflow examples")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--target",type=Path,default=SOURCE_DIR.parent);main(p.parse_args().target)
