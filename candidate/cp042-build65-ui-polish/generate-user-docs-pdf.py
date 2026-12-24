#!/usr/bin/env python3
"""Create printable user documentation from generated canonical Markdown."""
from pathlib import Path
from html import escape
import importlib.util
import json
import os
import subprocess
from urllib.parse import urljoin
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, PageBreak, KeepTogether
from reportlab.platypus.tableofcontents import TableOfContents

BASE=Path(__file__).resolve().parent
DOCS=BASE/"docs"
PUBLIC="https://red5sorcerydatasculptor.com/candidate/cp042-build65-ui-polish/docs/"
spec=importlib.util.spec_from_file_location("ds_ai_pdf_renderer",BASE/"generate-ai-docs.py")
renderer=importlib.util.module_from_spec(spec);spec.loader.exec_module(renderer)
styles=renderer.styles
styles["body"].fontSize=10.1;styles["body"].leading=14.4
styles["body"].spaceAfter=6
styles["h3"].fontSize=12.1;styles["h3"].leading=15.8
styles["group"]=ParagraphStyle("group",parent=styles["h3"],fontSize=13.4,leading=17,textColor=renderer.PURPLE,spaceBefore=12)
styles["entry"]=ParagraphStyle("entry",parent=styles["h3"],spaceBefore=10,spaceAfter=4)
styles["toc"]=ParagraphStyle("toc",parent=styles["body"],fontSize=9.8,leading=13.2,spaceAfter=1.5)
styles["tocsub"]=ParagraphStyle("tocsub",parent=styles["toc"],leftIndent=14,textColor=renderer.MUTED)
styles["small"]=ParagraphStyle("small",parent=styles["body"],fontSize=9.2,leading=13,textColor=renderer.MUTED)
class Doc(SimpleDocTemplate):
    def afterFlowable(self,f):
        if getattr(f,"section_key",None):
            self.canv.bookmarkPage(f.section_key)
            self.canv.addOutlineEntry(f.getPlainText(),f.section_key,level=f.section_level,closed=False)
            self.notify("TOCEntry",(f.section_level,f.getPlainText(),self.page,f.section_key))

def page(c,_):
    c.saveState()
    c.setFont("DS",8.5);c.setFillColor(renderer.MUTED)
    c.drawString(50,letter[1]-31,"Red5Sorcery Data Sculptor")
    c.drawRightString(letter[0]-50,letter[1]-31,"Build 65 LABS | d44h")
    c.setStrokeColor(renderer.LINE);c.line(50,letter[1]-38,letter[0]-50,letter[1]-38);c.line(50,38,letter[0]-50,38)
    c.drawString(50,25,"How-To Guide and Feature Dictionary")
    c.drawRightString(letter[0]-50,25,str(c.getPageNumber()));c.restoreState()

def absolutize(node):
    if isinstance(node,dict):
        if node.get("t")=="Link":
            node["c"][2][0]=urljoin(PUBLIC,node["c"][2][0])
        for v in node.values():absolutize(v)
    elif isinstance(node,list):
        for v in node:absolutize(v)

def generate():
    os.environ.setdefault("SOURCE_DATE_EPOCH","1797724800")
    source=(DOCS/"USER-DOCUMENTATION.md").read_bytes()
    ast=json.loads(subprocess.check_output(["pandoc","--from=markdown-smart","--to=json"],input=source,cwd=BASE))
    absolutize(ast)
    story=[];entry=[];pending=[];section=0
    toc=TableOfContents();toc.levelStyles=[styles["toc"],styles["tocsub"]]
    def flush():
        if entry:
            # Keep a numbered executable step, its DS-CALC source (if any),
            # DS-STEPS block and exact example filename together on one page.
            grouped=[];i=0;has_example=False
            while i<len(entry):
                f=entry[i]
                if isinstance(f,Paragraph) and f.getPlainText().startswith("DS-STEPS for step "):
                    has_example=True
                    start=[grouped.pop()] if grouped and isinstance(grouped[-1],Paragraph) and grouped[-1].getPlainText().split(".",1)[0].isdigit() else []
                    block=start+[f];i+=1
                    while i<len(entry):
                        g=entry[i];block.append(g);i+=1
                        if isinstance(g,Paragraph) and g.getPlainText().startswith("Example file:"):break
                    assert isinstance(block[-1],Paragraph) and block[-1].getPlainText().startswith("Example file:")
                    grouped.append(KeepTogether(block))
                else:
                    grouped.append(f);i+=1
            if len(entry)<=12 and not has_example:
                story.append(KeepTogether(grouped))
            else:
                story.extend(grouped)
            entry.clear()
    for node in ast["blocks"]:
        if node["t"]=="Header":
            flush();lvl,_,inline=node["c"]
            title=renderer.inlines(inline)
            if lvl==1:
                story.append(Paragraph(title,styles["title"]))
            elif lvl in (2,3):
                if lvl==2:
                    if section==0:
                        story.extend([Spacer(1,12),Paragraph("Contents",styles["h2"]),toc,PageBreak()])
                    elif title in ("How-To Guide","Feature Dictionary"):
                        story.append(PageBreak())
                p=Paragraph(title,styles["h2" if lvl==2 else "group"])
                section+=1;p.section_key=f"section-{section}";p.section_level=lvl-2
                if lvl==3:pending.append(p)
                else:story.append(p)
            else:
                if pending:entry.extend(pending);pending.clear()
                entry.append(Paragraph(title,styles["entry"]))
        else:
            converted=renderer.blocks([node])
            # Avoid detached code labels; renderer wraps code in KeepTogether,
            # so unwrap it and let the label's keepWithNext glue the pair.
            if node["t"]=="CodeBlock":
                converted=[renderer.Preformatted(node["c"][1],styles["code"])]
            elif node["t"] in ("Plain","Para"):
                for f in converted:
                    if isinstance(f,Paragraph):
                        label=f.getPlainText()
                        if label in ("GUI instructions","DS-CALC source:") or label.startswith(("DS-STEPS for step ","Procedure A:","Procedure B:")):
                            f.keepWithNext=True
            if entry:entry.extend(converted)
            else:story.extend(converted)
    flush()
    story.append(Paragraph(f'<a href="{PUBLIC}" color="#532b86">Official searchable web documentation</a> | Revision d44h. The AI language reference is r45k.',styles["small"]))
    doc=Doc(str(DOCS/"USER-DOCUMENTATION.pdf"),pagesize=letter,leftMargin=50,rightMargin=50,topMargin=52,bottomMargin=51,title="Data Sculptor User Documentation — Build 65 d44h",author="Red5Sorcery Data Sculptor",invariant=1,pageCompression=1)
    doc.multiBuild(story,onFirstPage=page,onLaterPages=page)

if __name__ == "__main__":
    # Legacy entry point. All current formats derive from the single Handbook.
    import runpy
    runpy.run_path(str(Path(__file__).resolve().parent / "generate-handbook.py"), run_name="__main__")
