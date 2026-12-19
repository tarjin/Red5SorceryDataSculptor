#!/usr/bin/env python3
"""Render the Build 46 task and feature catalogue from tab-separated source.
No browser access, telemetry, or remote assets. PDF generation uses the same
ReportLab/Pandoc/font prerequisites as generate-ai-docs.py.
"""
from pathlib import Path
import csv
import base64
import zipfile
import hashlib
import html
import json
import subprocess
import sys

BASE = Path(__file__).resolve().parent
DOCS = BASE / "docs"
REVISION = "2026-12-19 d02"
STATUSES = {"Supported", "Partial", "Planned", "Not supported"}

def read(name):
    with (DOCS / name).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))

def esc(v):
    return html.escape(v, quote=True)

def link_feature(f):
    return f'<a href="#feature-{esc(f["id"])}">{esc(f["name"])}</a>'

def badge(s):
    return f'<span class="status {s.lower().replace(" ", "-")}">{esc(s)}</span>'

def group(items, key):
    return list(dict.fromkeys(item[key] for item in items))

def render(features, tasks, recipes):
    fidx = {x["id"]:x for x in features}
    reverse = {f["id"]:[t for t in tasks if f["id"] in t["features"].split(",")] for f in features}
    for items in (features,tasks):
        assert len({x["id"] for x in items}) == len(items)
        for x in items:
            assert x["status"] in STATUSES and all(v for k,v in x.items() if k!="example"), x
    chunks=[]
    for g in group(tasks, "group"):
        chunks.append(f'<section class="topic-group" data-group="{esc(g)}"><h3>{esc(g)}</h3>')
        for t in [x for x in tasks if x["group"]==g]:
            refids=t["features"].split(",")
            assert all(i in fidx for i in refids),t
            assert t["status"]=="Supported" or "TBD" in t["detail"],t["id"]
            comparable=f'<div class="equivalent"><strong>Familiar equivalents (orientation only)</strong><p>Power Query: {esc(t["powerquery"])}<br>R / tidyverse: {esc(t["tidyverse"])}</p></div>'
            refs=", ".join(link_feature(fidx[i]) for i in refids)
            r=recipes[t["id"]]
            items=[]
            for n,st in enumerate(r["steps"],1):
                example=""
                if st.get("dssteps"):
                    b64=base64.b64encode(st["workflow"].encode()).decode()
                    program=f'<p class="example-label">DS-CALC source</p><pre class="code"><code>{esc(st["program"])}</code></pre>' if st.get("program") else ""
                    example=f'<div class="work-example"><p class="example-label">DS-STEPS for step {n}</p>{program}<pre class="code"><code>{esc(st["dssteps"].rstrip())}</code></pre><a class="download" download="{esc(st["filename"])}" href="data:text/plain;charset=utf-8;base64,{b64}">Download step {n} DS-WORKFLOW example</a></div>'
                items.append(f'<li><p>{esc(st["text"])}</p>{example}</li>')
            note=f'<p class="note"><strong>Scope:</strong> {esc(r["note"])}</p>' if r["note"] else ""
            procedure='<h4>GUI instructions</h4><ol class="procedure">'+"".join(items)+'</ol>'
            chunks.append(f'<article class="entry" data-status="{esc(t["status"])}" id="task-{esc(t["id"])}"><details><summary><span>{esc(t["task"])}</span>{badge(t["status"])}</summary><div class="entrybody">{procedure}<h4>Expected result</h4><p>{esc(r["outcome"])}</p>{note}<h4>Considerations</h4><p class="note">{esc(t["detail"])}</p><p><strong>Feature dictionary:</strong> {refs}</p>{comparable}</div></details></article>')
        chunks.append("</section>")
    howto="\n".join(chunks)
    chunks=[]
    for g in group(features,"group"):
        chunks.append(f'<section class="topic-group" data-group="{esc(g)}"><h3>{esc(g)}</h3>')
        for f in [x for x in features if x["group"]==g]:
            assert not f["example"] or (BASE / f["example"]).is_file(),f["example"]
            links=", ".join(f'<a href="#task-{esc(t["id"])}">{esc(t["task"])}</a>' for t in reverse[f["id"]])
            example=f'<p><strong>Workflow example:</strong> <a href="../{esc(f["example"])}">{esc(f["example"])}</a> (adapt actual aliases and declared files before use).</p>' if f["example"] else '<p><strong>Detailed example:</strong> TBD, or use the linked How-To and language reference for currently supported operations.</p>'
            if f["status"]=="Planned":
                assert all(f[k]=="TBD" for k in ("inputs","procedure","output"))
                example='<p><strong>Workflow example:</strong> TBD — no runnable command in Build 46.</p>'
            else:
                example+='<p><a href="../DS-WORKFLOW-LANGUAGE-REFERENCE.md">Canonical language reference</a> for complete syntax and constraints, where applicable.</p>'
            chunks.append(f'<article class="entry" data-status="{esc(f["status"])}" id="feature-{esc(f["id"])}"><details><summary><span>{esc(f["name"])}</span>{badge(f["status"])}</summary><div class="entrybody"><p class="note">{esc(f["kind"])} · Introduced / proposed: {esc(f["build"])}</p><dl><dt>Inputs</dt><dd>{esc(f["inputs"])}</dd><dt>How to use</dt><dd>{esc(f["procedure"])}</dd><dt>Outputs and governance</dt><dd>{esc(f["output"])}</dd><dt>Limits and missing details</dt><dd>{esc(f["limits"])}</dd></dl>{example}<p><strong>Related How-To:</strong> {links or "TBD"}</p></div></details></article>')
        chunks.append("</section>")
    dictionary="\n".join(chunks)
    template=(DOCS/"page.template.html").read_text(encoding="utf-8")
    return (template.replace("__REVISION__",REVISION).replace("__HOWTO__",howto).replace("__DICTIONARY__",dictionary))

def markdown(features,tasks,recipes):
    fidx={f["id"]:f for f in features}
    lines=["# Data Sculptor user documentation","",f"Build 46 LABS candidate | Human documentation {REVISION} | Language reference r04","", "Not production Build 28. Supported = available in Build 46; Partial = limited/workaround; Planned = not available; Not supported = no current support or commitment. TBD marks unfinished documentation or undecided features. Familiar equivalents are orientation, not compatibility claims.","", "Before a governed task, choose/certify the Suitcase, select or create a Master Work Order, browse the Feature catalogue, explicitly Add Work Order, configure the actual Store/aliases and explicitly Run. Confirm each operation before creating a dependent one. Preview is read-only and file utilities use explicit local authorization. A proposed workflow is not execution evidence. Example values and aliases are illustrative; adapt to verified inputs. Each downloadable DS-WORKFLOW is independently parser/serializer qualified, not proof of a run in your Suitcase. Run one Work Order at a time; confirm each dependency. Read-only and setup actions have no DS-STEPS command. Download the [complete example bundle](HOW-TO-EXAMPLES.zip).","","## How-To Guide",""]
    for g in group(tasks,"group"):
        lines += ["### "+g,""]
        for t in [x for x in tasks if x["group"]==g]:
            links=", ".join(fidx[i]["name"] for i in t["features"].split(","))
            r=recipes[t["id"]]
            lines += [f"#### {t['task']} — {t['status']}","","**GUI instructions**",""]
            for n,st in enumerate(r["steps"],1):
                lines += [f"**{n}.** {st['text']}",""]
                if st.get("dssteps"):
                    lines += [f"**DS-STEPS for step {n}**",""]
                    if st.get("program"):
                        lines += ["DS-CALC source:","","```text",st["program"],"```",""]
                    lines += ["```text",st["dssteps"].rstrip(),"```","", f"[Download step {n} DS-WORKFLOW example from the web article](index.html#task-{t['id']}).",""]
            lines += ["**Expected result:** "+r["outcome"],""]
            if r["note"]:lines += ["**Scope:** "+r["note"],""]
            lines += ["**Considerations:** "+t["detail"],"",f"Features: {links}. Power Query: {t['powerquery']}. R / tidyverse: {t['tidyverse']}.",""]
    lines += ["## Feature Dictionary",""]
    for g in group(features,"group"):
        lines += ["### "+g,""]
        for f in [x for x in features if x["group"]==g]:
            lines += [f"#### {f['name']} — {f['status']}","",f"{f['kind']}; introduced/proposed: {f['build']}.","",f"- Inputs: {f['inputs']}",f"- Procedure: {f['procedure']}",f"- Outputs and governance: {f['output']}",f"- Limits: {f['limits']}",f"- Detailed example: {f['example'] or 'TBD'}",""]
    lines += ["## AI language reference","","See [AI Assistance](../ai/), the [canonical Markdown](../DS-WORKFLOW-LANGUAGE-REFERENCE.md), and the [22-page PDF](../ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf). This guide does not change the r04 language contract. The provisional roadmap is not a release commitment.",""]
    return "\n".join(lines)

def main():
    features,tasks=read("features.tsv"),read("how-to.tsv")
    subprocess.run(["node",str(BASE/"generate-how-to-recipes.cjs")],check=True)
    recipes=json.loads((DOCS/"how-to-recipes.json").read_text(encoding="utf-8"))
    assert set(recipes)=={t["id"] for t in tasks}
    with zipfile.ZipFile(DOCS/"HOW-TO-EXAMPLES.zip","w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for r in recipes.values():
            for st in r["steps"]:
                if st.get("workflow"):
                    info=zipfile.ZipInfo(st["filename"],(2026,12,19,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
                    z.writestr(info,st["workflow"])
        info=zipfile.ZipInfo("README.txt",(2026,12,19,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
        z.writestr(info,"Build 46 d02: 60 single-Work-Order example programs. Illustrative aliases and files; adapt to your verified data. Import does not execute. Confirm each prior output before importing a dependent step. Parser/serializer qualification only for the collection; individual DS-CALC runtime tests are separate. No executable workflows for planned features or GUI-only views. Do not overwrite existing artifacts.")
    (DOCS/"index.html").write_text(render(features,tasks,recipes),encoding="utf-8")
    (DOCS/"USER-DOCUMENTATION.md").write_text(markdown(features,tasks,recipes),encoding="utf-8")
    subprocess.run([sys.executable,str(BASE/"generate-user-docs-pdf.py")],check=True)
    files=["features.tsv","how-to.tsv","page.template.html","index.html","USER-DOCUMENTATION.md","USER-DOCUMENTATION.pdf","how-to-recipes.json","HOW-TO-EXAMPLES.zip"]
    m={"candidate":"Build 46","revision":REVISION,"language_revision":"2026-12-19 r04","feature_count":len(features),"task_count":len(tasks),"workflow_examples":sum(1 for r in recipes.values() for st in r["steps"] if st.get("workflow")),"sha256":{n:hashlib.sha256((DOCS/n).read_bytes()).hexdigest() for n in files}}
    (DOCS/"manifest.json").write_text(json.dumps(m,indent=2)+"\n",encoding="utf-8")
    print(f"Generated {len(tasks)} How-To topics and {len(features)} feature entries.")
if __name__=="__main__":main()
