#!/usr/bin/env python3
"""Generate the static AI Assistance page and PDF from the canonical Markdown.

Requires Python 3, ReportLab, pandoc and DejaVu TrueType fonts. Set
DS_DOCS_FONT_DIR if they are installed outside the common Linux path.
No AI API, private user data or remote assets are used.
"""
from pathlib import Path
import hashlib
import json
import os
import subprocess
from html import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Preformatted, LongTable, TableStyle,
    ListFlowable, ListItem, Spacer, KeepTogether,
)

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "DS-WORKFLOW-LANGUAGE-REFERENCE.md"
TEMPLATE = ROOT / "ai-page.template.html"
DEST = ROOT / "ai"
FONT_DIR = Path(os.environ.get("DS_DOCS_FONT_DIR", "/usr/share/fonts/truetype/dejavu"))

for name, file in {
    "DS": "DejaVuSans.ttf",
    "DS-Bold": "DejaVuSans-Bold.ttf",
    "DS-Italic": "DejaVuSans-Oblique.ttf",
    "DS-BoldItalic": "DejaVuSans-BoldOblique.ttf",
    "DS-Mono": "DejaVuSansMono.ttf",
}.items():
    pdfmetrics.registerFont(TTFont(name, str(FONT_DIR / file)))
pdfmetrics.registerFontFamily("DS", normal="DS", bold="DS-Bold", italic="DS-Italic", boldItalic="DS-BoldItalic")

PURPLE = colors.HexColor("#532b86")
INK = colors.HexColor("#211b2a")
MUTED = colors.HexColor("#574d64")
LINE = colors.HexColor("#d7cde3")
PALE = colors.HexColor("#f5f1fa")
WIDTH = letter[0] - 2 * 50 - 12

styles = {
    "body": ParagraphStyle("body", fontName="DS", fontSize=9.6, leading=14, textColor=INK, spaceAfter=7),
    "title": ParagraphStyle("title", fontName="DS-Bold", fontSize=23, leading=28, textColor=PURPLE, spaceAfter=12, keepWithNext=True),
    "h2": ParagraphStyle("h2", fontName="DS-Bold", fontSize=15.5, leading=20, textColor=PURPLE, spaceBefore=14, spaceAfter=7, keepWithNext=True),
    "h3": ParagraphStyle("h3", fontName="DS-Bold", fontSize=11.7, leading=16, textColor=INK, spaceBefore=10, spaceAfter=6, keepWithNext=True),
    "cell": ParagraphStyle("cell", fontName="DS", fontSize=8.3, leading=11.5, textColor=INK, splitLongWords=True),
    "cellhead": ParagraphStyle("cellhead", fontName="DS-Bold", fontSize=8.3, leading=11.5, textColor=PURPLE, splitLongWords=True),
    "code": ParagraphStyle("code", fontName="DS-Mono", fontSize=8.2, leading=11, textColor=INK, backColor=PALE, borderPadding=7, leftIndent=8, rightIndent=8, spaceBefore=4, spaceAfter=9),
    "quote": ParagraphStyle("quote", fontName="DS", fontSize=9.4, leading=14, textColor=INK, leftIndent=14, rightIndent=12, backColor=PALE, borderPadding=7, spaceAfter=9),
}

# All currently used Markdown node types are explicitly rendered. Fail rather
# than silently omit new source content when the language reference evolves.
def inlines(nodes):
    result = []
    for node in nodes:
        t, c = node["t"], node.get("c")
        if t == "Str":
            result.append(escape(c))
        elif t in ("Space", "SoftBreak"):
            result.append(" ")
        elif t == "LineBreak":
            result.append("<br/>")
        elif t == "Code":
            result.append('<font name="DS-Mono" color="#532b86">' + escape(c[1]) + "</font>")
        elif t in ("Strong", "Emph"):
            tag = "b" if t == "Strong" else "i"
            result.append(f"<{tag}>" + inlines(c) + f"</{tag}>")
        elif t == "Link":
            label, target = inlines(c[1]), c[2][0]
            if target.startswith(("https://", "http://")):
                result.append(f'<a href="{escape(target, quote=True)}" color="#532b86">{label}</a>')
            else:
                result.append(f'<font color="#532b86">{label}</font> ({escape(target)})')
        else:
            raise ValueError(f"Unsupported inline Markdown node: {t}")
    return "".join(result)


def table_rows(rows, style):
    rendered = []
    for row in rows:
        cells = []
        for cell in row[1]:
            assert cell[2:4] == [1, 1], "Spanning cells require explicit renderer support"
            content = cell[4]
            if any(b["t"] not in ("Plain", "Para") for b in content):
                raise ValueError("Unexpected block in table cell")
            cells.append(Paragraph("<br/>".join(inlines(b["c"]) for b in content), styles[style]))
        rendered.append(cells)
    return rendered


def blocks(nodes, style="body"):
    result = []
    for node in nodes:
        t, c = node["t"], node.get("c")
        if t == "Header":
            result.append(Paragraph(inlines(c[2]), styles["title" if c[0] == 1 else "h2" if c[0] == 2 else "h3"]))
        elif t in ("Plain", "Para"):
            result.append(Paragraph(inlines(c), styles[style]))
        elif t == "CodeBlock":
            # Preserve every code line and indent. Refuse future lines too wide
            # to fit instead of silently clipping them in an AI-readable PDF.
            code = c[1]
            if any(pdfmetrics.stringWidth(line, "DS-Mono", 8.2) > WIDTH - 24 for line in code.splitlines()):
                raise ValueError("Code line exceeds PDF content width")
            example = Preformatted(code, styles["code"])
            # Keep an immediately preceding heading with its code sample.
            # A nested KeepTogether otherwise can orphan the caption.
            if result and isinstance(result[-1], Paragraph) and result[-1].style.name in ("h2", "h3"):
                result.append(KeepTogether([result.pop(), example]))
            else:
                result.append(KeepTogether([example]))
        elif t in ("BulletList", "OrderedList"):
            ordered = t == "OrderedList"
            items = c[1] if ordered else c
            result.append(ListFlowable(
                [ListItem(blocks(item), leftIndent=12) for item in items],
                bulletType="1" if ordered else "bullet", start=str(c[0][0]) if ordered else "•",
                bulletFontName="DS", bulletFontSize=9, bulletColor=PURPLE,
                leftIndent=18, spaceAfter=6))
        elif t == "BlockQuote":
            result.extend(blocks(c, "quote"))
        elif t == "Table":
            if c[1][1] or c[5][1]:
                raise ValueError("Table captions or footers require explicit renderer support")
            rows = table_rows(c[3][1], "cellhead")
            header_count = len(rows)
            count = len(c[2])
            for body in c[4]:
                rows.extend(table_rows(body[2] + body[3], "cell"))
            assert rows and all(len(row) == count for row in rows)
            weights = [0.43, 0.57] if count == 2 else [0.23, 0.39, 0.38] if count == 3 else [1/count]*count
            tbl = LongTable(rows, colWidths=[WIDTH*w for w in weights], repeatRows=header_count,
                            hAlign="LEFT", splitByRow=True)
            tbl.setStyle(TableStyle([
                ("VALIGN", (0,0), (-1,-1), "TOP"),
                ("BACKGROUND", (0,0), (-1,header_count-1), PALE),
                ("ROWBACKGROUNDS", (0,header_count), (-1,-1), [colors.white, colors.HexColor("#faf8fc")]),
                ("LINEBELOW", (0,header_count-1), (-1,header_count-1), 0.8, PURPLE),
                ("LINEBELOW", (0,header_count), (-1,-1), 0.35, LINE),
                ("TOPPADDING", (0,0), (-1,-1), 6), ("BOTTOMPADDING", (0,0), (-1,-1), 6),
                ("LEFTPADDING", (0,0), (-1,-1), 7), ("RIGHTPADDING", (0,0), (-1,-1), 7),
            ]))
            result.extend([tbl, Spacer(1, 8)])
        else:
            raise ValueError(f"Unsupported block Markdown node: {t}")
    return result


def page(canvas, _doc):
    canvas.saveState()
    canvas.setFont("DS", 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(50, letter[1]-31, "Red5Sorcery Data Sculptor")
    canvas.drawRightString(letter[0]-50, letter[1]-31, "CP042 Build 65 UI polish | r45k")
    canvas.setStrokeColor(LINE)
    canvas.line(50, letter[1]-38, letter[0]-50, letter[1]-38)
    canvas.line(50, 38, letter[0]-50, 38)
    canvas.drawString(50, 25, "DS-WORKFLOW and DS-STEPS Language Reference")
    canvas.drawRightString(letter[0]-50, 25, str(canvas.getPageNumber()))
    canvas.restoreState()


def main():
    source_bytes = SOURCE.read_bytes()
    markdown = source_bytes.decode("utf-8")
    payload = json.dumps(markdown, ensure_ascii=True).replace("<", r"\u003c").replace(">", r"\u003e").replace("&", r"\u0026")
    template = TEMPLATE.read_text(encoding="utf-8")
    assert template.count("__AI_DOCUMENTATION_JSON__") == 1
    html = template.replace("__AI_DOCUMENTATION_JSON__", payload)
    DEST.mkdir(exist_ok=True)
    pdf = DEST / "DS-WORKFLOW-LANGUAGE-REFERENCE.pdf"
    # Turn off smart typography so code strings and exact terminology are retained.
    ast = json.loads(subprocess.check_output(
        ["pandoc", "--from=markdown-smart", "--to=json"], input=source_bytes, cwd=ROOT))
    # A stable PDF creation date for this frozen candidate reference; callers may override.
    os.environ.setdefault("SOURCE_DATE_EPOCH", "1797724800")
    doc = SimpleDocTemplate(str(pdf), pagesize=letter, leftMargin=50, rightMargin=50,
                            topMargin=52, bottomMargin=51, title="DS-WORKFLOW and DS-STEPS Language Reference — Build 65 r45k",
                            author="Red5Sorcery Data Sculptor", invariant=1, pageCompression=1)
    doc.build(blocks(ast["blocks"]), onFirstPage=page, onLaterPages=page)
    (DEST / "index.html").write_text(html, encoding="utf-8")
    manifest = {
        "source": SOURCE.name,
        "revision": "2026-12-24 r45k",
        "source_sha256": hashlib.sha256(source_bytes).hexdigest(),
        "page_sha256": hashlib.sha256((DEST / "index.html").read_bytes()).hexdigest(),
        "pdf_sha256": hashlib.sha256(pdf.read_bytes()).hexdigest(),
    }
    (DEST / "documentation-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print("Generated AI Assistance page, PDF and source-fingerprint manifest.")


if __name__ == "__main__":
    # Legacy entry point. All current formats derive from the single Handbook.
    import runpy
    runpy.run_path(str(Path(__file__).resolve().parent / "generate-handbook.py"), run_name="__main__")
