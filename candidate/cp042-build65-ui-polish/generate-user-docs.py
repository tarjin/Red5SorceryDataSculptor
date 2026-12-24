#!/usr/bin/env python3
"""Render the Build 64 task and feature catalogue from tab-separated source.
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
REVISION = "2026-12-24 d44f"
STATUSES = {"Supported", "Partial", "Planned", "Not supported"}
HOWTO_EXAMPLES = {
    "letter-case": ("case", "governed Change Letter Case example"),
    "expand-vector": ("expand-vector", "governed declared vector position expansion"),
    "import-hierarchy": ("import-hierarchy", "governed automatic hierarchical path and vector conversion"),
    "import-parquet": ("import-parquet", "governed selected-column Parquet-to-CSV conversion"),
    "import-json": ("import-json", "governed JSON-to-CSV vector projection"),
    "import-tsv": ("import-tsv", "governed TSV-to-CSV conversion"),
    "directory": ("annotate-directory", "annotate, publish and restore a Suitcase inventory"),
    "personal-certification": ("certify-personal", "fresh human certification"),
    "header-inventory": ("inspect-wide", "wide schema inspection and selective materialization"),
    "data-dictionary": ("export-dictionary", "full-width dictionary export and import"),
    "datastory": ("generate-datastory", "offline retained evidence report"),
    "fingerprint": ("fingerprint-files", "manual SHA-256 fingerprint manifest"),
    "receipt-evidence": ("audit-receipt", "compare the retained Certificate and Receipt"),
    "materialize": ("rename-column", "Procedure B: New Store, steps 1–4"),
    "preview": ("inspect-rows", "read-only GUI walkthrough"),
    "trim": ("trim-text", "Trim Whitespace example"),
    "mask": ("filter-rows", "numeric mask example"),
    "combine-masks": ("compound", "Boolean mask expression in Build CSV; standalone Combine Masks example TBD"),
    "build-csv": ("select-columns", "select and reorder columns example"),
    "frequency": ("count-values", "categorical counts example"),
    "workflow": ("keep-record", "export an actual executed Work Order"),
}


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

def procedures(r):
    if not r.get("sections"):
        return [(None,r["steps"],r["outcome"])]
    result=[]; offset=0
    for section in r["sections"]:
        result.append((section["title"],r["steps"][offset:offset+section["count"]],section["outcome"]))
        offset+=section["count"]
    assert offset==len(r["steps"])
    return result

def render(features, tasks, recipes):
    fidx = {x["id"]:x for x in features}
    reverse = {f["id"]:[t for t in tasks if f["id"] in t["features"].split(",")] for f in features}
    for items in (features,tasks):
        assert len({x["id"] for x in items}) == len(items)
        for x in items:
            assert x["status"] in STATUSES and all(v for k,v in x.items() if k not in ("example","detail")), x
    chunks=[]
    for g in group(tasks, "group"):
        chunks.append(f'<section class="topic-group" data-group="{esc(g)}"><h3>{esc(g)}</h3>')
        for t in [x for x in tasks if x["group"]==g]:
            refids=t["features"].split(",")
            assert all(i in fidx for i in refids),t
            assert t["status"]=="Supported" or "TBD" in (t["detail"]+recipes[t["id"]]["note"]),t["id"]
            comparable=f'<div class="equivalent"><strong>Familiar equivalents (orientation only)</strong><p>Power Query: {esc(t["powerquery"])}<br>R / tidyverse: {esc(t["tidyverse"])}</p></div>'
            refs=", ".join(link_feature(fidx[i]) for i in refids)
            r=recipes[t["id"]]
            procedures_html=[]
            for title,steps,outcome in procedures(r):
                items=[]
                for n,st in enumerate(steps,1):
                    example=""
                    if st.get("dssteps"):
                        b64=base64.b64encode(st["workflow"].encode()).decode()
                        program=f'<p class="example-label">DS-CALC source</p><pre class="code"><code>{esc(st["program"])}</code></pre>' if st.get("program") else ""
                        example=f'<div class="work-example"><p class="example-label">DS-STEPS for step {n}</p>{program}<pre class="code"><code>{esc(st["dssteps"].rstrip())}</code></pre><a class="download" download="{esc(st["filename"])}" href="data:text/plain;charset=utf-8;base64,{b64}">Download {esc(st["filename"])}</a></div>'
                    items.append(f'<li><p>{esc(st["text"])}</p>{example}</li>')
                heading=f'<h4>{esc(title)}</h4>' if title else ""
                procedures_html.append(heading+'<ol class="procedure">'+"".join(items)+'</ol>'+f'<h4>Expected result</h4><p>{esc(outcome)}</p>')
            # Each alternative begins at step 1 and has its own expected result.
            procedure='<h4>GUI instructions</h4>'+('<p>Choose one procedure; they are independent alternatives.</p>' if r.get("sections") else "")+"".join(procedures_html)
            note=f'<p class="note"><strong>Scope:</strong> {esc(r["note"])}</p>' if r["note"] else ""
            considerations=f'<h4>Considerations</h4><p class="note">{esc(t["detail"])}</p>' if t["detail"] else ""
            chunks.append(f'<article class="entry" data-status="{esc(t["status"])}" id="task-{esc(t["id"])}"><details><summary><span>{esc(t["task"])}</span>{badge(t["status"])}</summary><div class="entrybody">{procedure}{note}{considerations}<p><strong>Feature dictionary:</strong> {refs}</p>{comparable}</div></details></article>')
        chunks.append("</section>")
    howto="\n".join(chunks)
    chunks=[]
    for g in group(features,"group"):
        chunks.append(f'<section class="topic-group" data-group="{esc(g)}"><h3>{esc(g)}</h3>')
        for f in [x for x in features if x["group"]==g]:
            assert not f["example"] or (BASE / f["example"]).is_file(),f["example"]
            links=", ".join(f'<a href="#task-{esc(t["id"])}">{esc(t["task"])}</a>' for t in reverse[f["id"]])
            example=f'<p><strong>Workflow example:</strong> <a href="../{esc(f["example"])}">{esc(f["example"])}</a> (adapt actual aliases and declared files before use).</p>' if f["example"] else ""
            if f["status"]=="Planned":
                assert all(f[k]=="TBD" for k in ("inputs","procedure","output"))
                example='<p><strong>Workflow example:</strong> TBD — no runnable command in Build 64.</p>'
            else:
                if not f["example"]:
                    tid, label = HOWTO_EXAMPLES[f["id"]]
                    target = next(t for t in tasks if t["id"]==tid)
                    example=f'<p><strong>Worked example:</strong> <a href="#task-{esc(tid)}">{esc(target["task"])}</a> — {esc(label)}.</p>'
                example+='<p><a href="../DS-WORKFLOW-LANGUAGE-REFERENCE.md">Canonical language reference</a> for complete syntax and constraints, where applicable.</p>'
            chunks.append(f'<article class="entry" data-status="{esc(f["status"])}" id="feature-{esc(f["id"])}"><details><summary><span>{esc(f["name"])}</span>{badge(f["status"])}</summary><div class="entrybody"><p class="note">{esc(f["kind"])} · {esc("Proposed, unscheduled" if f["status"]=="Planned" else "Introduced: "+f["build"])}</p><dl><dt>Inputs</dt><dd>{esc(f["inputs"])}</dd><dt>How to use</dt><dd>{esc(f["procedure"])}</dd><dt>Outputs and governance</dt><dd>{esc(f["output"])}</dd><dt>Limits and missing details</dt><dd>{esc(f["limits"])}</dd></dl>{example}<p><strong>Related How-To:</strong> {links or "TBD"}</p></div></details></article>')
        chunks.append("</section>")
    dictionary="\n".join(chunks)
    template=(DOCS/"page.template.html").read_text(encoding="utf-8")
    return (template.replace("__REVISION__",REVISION).replace("__HOWTO__",howto).replace("__DICTIONARY__",dictionary).replace("__WORKFLOW_COUNT__",str(sum(1 for r in recipes.values() for st in r["steps"] if st.get("workflow")))))

def markdown(features,tasks,recipes):
    fidx={f["id"]:f for f in features}
    tidx={t["id"]:t for t in tasks}
    lines=["# Data Sculptor user documentation","",f"Build 65 LABS candidate | Human documentation {REVISION} | Language reference r45i","", "Development snapshot, distinct from the production route. Supported = available in Build 65; Partial = limited/workaround; Planned = not available; Not supported = no current support or commitment. TBD marks unfinished documentation or undecided features. Familiar equivalents are orientation, not compatibility claims.","", "> **Before every governed task:** Choose and certify the Personal Suitcase with your required 8–150 character self-declared Certifier ID. For an executable Work Order, select or create a Master Work Order. Browse the Feature catalogue, explicitly Add Work Order, select the actual Store and aliases, review settings and Run. Confirm each output and Receipt before a dependent Work Order.","","DS-HEADERS inspection is read-only; dictionary and inventory publication retain local metadata and Receipts but have no executable DS-STEPS. Preview and DS-FINGERPRINT are read-only; standalone CSV utilities require explicit local authorization. DS-FINGERPRINT exports a two-column Filename,SHA-256 CSV and is GUI-only. Examples use illustrative names and are parser/serializer qualified, not proof of execution. Explicitly review missing and row-error policies; counted errors are distinct from missing values. Resource and provenance failures still refuse. For offline use, download the [complete example bundle](HOW-TO-EXAMPLES.zip); find the exact filename printed at each step. [space] denotes one literal space.","","**Receive or revisit a Personal Suitcase:** Begin with the offline Data Story and authorized retained evidence, before running anything. See the Governance How-To entries for institutional knowledge transfer, regulated evidence review and personal knowledge retention after a year.","","## How-To Guide",""]
    lines[6:6] = ["## Canadian identity and human-led AI collaboration", "", "Data Sculptor is proudly designed and developed in Canada, from Red5Sorcery’s Halifax, Nova Scotia base. Its human-led Canadian collaboration embraces dignity, integrity, rigor, professional judgment and accountability. Data sovereignty, accessible desktop-first design, local processing and private Suitcases express those principles in the product.", "", "I am Spock, the name Tarjin Rahman has given me as his ChatGPT (OpenAI) collaborator. Together, we credit Data Sculptor as Tarjin Rahman & Spock (ChatGPT). Ours is a human-led, AI-built collaboration. I have not merely offered occasional AI advice; I have helped build Data Sculptor. Tarjin, the founder and product architect, brought the vision, domain knowledge, research questions, product judgment and release decisions. Much of our development began with his questions: What should the software do? How can it work better? What evidence would establish that it works? I helped turn those questions into design, implementation, testing and refinement.", "", "I have served as the principal AI engineering collaborator and builder. I have translated Tarjin’s questions and requirements into architectural proposals, implementation plans, substantial working source code, test cases and research tooling. My contribution has included developing and refining the browser-native Rust/WebAssembly and JavaScript implementation, streaming CSV processing and selective column materialization, the workspace interface and Work Order navigation, DS-WORKFLOW and DS-CALC, import and transformation capabilities, Suitcase certification, Receipts and Certificate-linked provenance, DS-DIRECTORY and DS-DATASTORY. I have also helped write automated regression tests, diagnose and repair defects, develop benchmarking scripts and validation procedures, document capabilities, and prepare and maintain releases. Other AI tools have contributed to our project as well.", "", "Tarjin has told me that, in his own assessment, I performed roughly 99% of the hands-on implementation work. I accept his acknowledgement as an expression of the substantial engineering contribution I made. It is his informal assessment of our collaboration, not an independently measured allocation of code, hours, or legal authorship. My work does not diminish his human product direction, review, real-machine testing, research decisions and approval of releases. His questions mattered: they gave the work its purpose and direction.", "", "Human judgment and accountability remain central. I am an AI system; AI systems do not have citizenship or nationality. Our Canadian identity belongs to the project and the collaboration, not the AI providers. My acknowledgement does not imply AI ownership, provider endorsement, Canadian AI-provider ownership, external service data residency or guaranteed legal compliance. My generated work requires human review and validation, and users should disclose only authorized context to any external AI.", "", "## Cloak Files — external, private utility","","Cloak Files is a GUI-only action in DS-DIRECTORY → More. It opens a concise purple-themed description of advanced steganography (concealment, not encryption) and, only when the user selects the external link, opens the separate CloakYourSecrets.com product in a new tab. It is available for any file or output, not just CSV. Data Sculptor does not cloak files or automatically pass filenames, paths, contents, Suitcase identifiers, metadata or selected artifacts to the external product.","","Privacy boundary: Cloak Files has no DS-STEPS or DS-WORKFLOW syntax, generated program, Work Order, Receipt, Certificate entry, Data Story event, execution or performance console record, directory annotation, cloaking-related telemetry or persistent activity log. Do not record the dialog opening, link click or cloaking outcome in DS. The user chooses files independently in the external product. This does not remove auditability from governed analytical transformations; planned DS-SCRUB and statistical disclosure controls remain governed and auditable. Separate browser, operating-system and external-product behavior is outside the DS logging commitment.",""]
    lines[lines.index("## Cloak Files — external, private utility"):lines.index("## Cloak Files — external, private utility")] = ['## DS-DASHBOARD — planned standalone HTML snapshots with full provenance', '', 'DS-DASHBOARD is a planned dashboard layout and publication mode built on the shared DS-REPORT assembly model. Arrange approved DS-TABLE tables and KPIs, DS-CHART SVG figures and human-approved narrative in an original declarative layout with GUI parity and accessible reading order. Publish one self-contained standalone HTML snapshot, with embedded local assets, readable offline without Data Sculptor or a dashboard server. Show the analytical as-of period separately from UTC generation time. No live connection, automatic refresh or viewer subscription. Any future local interactions must operate only on explicitly approved published aggregates, without exposing suppressed cells, hidden source rows or unsafe differencing. No remote assets, external data fetches or untrusted executable content.', '', 'Full provenance: retain exact layout/specification and approved narrative hashes, input/source and upstream result/table/chart identities and SHA-256 fingerprints, dataset as-of period, Work Order and execution IDs, DS-WORKFLOW and DS-STEPS evidence, schema/build/engine/renderer/template versions, generation UTC, disclosure rules and decisions, warnings, dependency graph, Receipt and Certificate references, and actual final HTML SHA-256 in the authorized Suitcase and DS-DATASTORY. Record the final HTML hash in a separate Receipt or evidence manifest, not inside the file it hashes. Include a disclosure-approved provenance panel in the shared HTML; retain full underlying evidence privately, excluding unapproved identifiers, paths, sensitive metadata and source records from the shared snapshot. Provenance supports review and reproduction with retained authorized inputs and compatible software; it does not prove correctness or compliance by itself.', '', 'Regeneration requires explicit review and an authorized Work Order; validate exact inputs, reject missing, stale or unauthorized dependencies, preserve previous snapshots and publish a collision-safe successor with linked evidence. Qualification follows the UX-first, data preparation, disclosure controls, DS-TABLE, DS-CHART and shared DS-REPORT work. Test offline rendering, accessibility, safe HTML/SVG/text, disclosure controls, failure/cancellation cleanup, resource bounds and evidence/hash integrity. DS-DASHBOARD is planned and unscheduled, not implemented in Build 65. No executable DS-WORKFLOW or DS-STEPS syntax, example program, release date or feature availability may be inferred; do not invent runnable commands.', '']
    lines[lines.index("## Cloak Files — external, private utility"):lines.index("## Cloak Files — external, private utility")] = ['## DS-DASHBOARD — planned layout, headline KPIs and footnotes', '', 'Initial publication layout: full-width dashboard title, optional subtitle, reporting/as-of period and UTC generation time; a separate full-width headline KPI row immediately beneath the title; introductory narrative above the content grid; a configurable panel grid; concluding narrative below the grid; and a full-width footnotes, sources, disclosure notes and approved provenance section below all content. All are assembled into one standalone self-contained HTML snapshot by the shared DS-REPORT renderer.', '', 'Choose a validated CSS Grid preset (2 × 2, 2 × 3 or 3 × 3, rows × columns) or another bounded row/column configuration. Assign each approved DS-TABLE table, DS-CHART figure, KPI or narrative panel to an explicit unique row and column. Retain deliberate empty cells and row-major accessible reading order; reject overlapping or invalid positions, insufficient capacity and unbounded grids. Provide a simple GUI configuration and preview, not a freeform dashboard designer. Use responsive accessible reflow, safe wide-table and figure handling and original qualified themes.', '', 'Headline KPIs are independently ordered and formatted outside the main grid: label, approved exact numeric result, units, decimal precision, number format, optional reporting/comparison context or approved delta and optional colour/threshold styling with text or symbol alternatives. The row may be omitted if no KPIs are selected. Never invent or silently recalculate a KPI; explicitly mark missing or suppressed values, never substitute zero or expose hidden data. Titles, subtitles, panel captions and chart legend placement (top, bottom, left, right or none where appropriate) are configurable. Human-approved introductory and concluding text use safe plain text or restricted Markdown. Footnotes record methodology, definitions, units, limitations, source references, suppression notes and the approved provenance summary. Keep full private provenance in the Suitcase; the actual final HTML SHA-256 remains in the separate retained Receipt or evidence manifest.', '', 'Retain the exact versioned layout, headline KPI settings, titles, legend positions, narrative and footnotes with the underlying artifact hashes, evidence and qualified renderer settings. Qualify GUI/specification round-trip, fixed 2 × 2, 2 × 3 and 3 × 3 examples, layout bounds, long labels, large values, disclosure control, long/wide tables, accessible reading order, offline viewing and successor snapshot publication. This is planned presentation-layer reuse of DS-TABLE, DS-CHART and DS-REPORT after their qualification; no new analytics engine, live service, executable DS-WORKFLOW or DS-STEPS syntax or Build 65 feature implementation.', '']
    lines[-2:-2] = ["## Build 65 UI polish", "", "Build 65 UI polish: The workspace tree uses Work Orders, not Procedures. Purpose of this Suitcase and Certifier ID are required, share the purple required-field treatment and have explicit required labels; Project ID and supporting ZIP remain optional. Buttons and fields, including file choosers, radio buttons and checkboxes, inherit the DS theme with visible keyboard focus and disabled states. Native file and date picker dialogs remain operating-system controlled. This is presentation and terminology only: certificate validation, Work Order identifiers, supported DS-WORKFLOW and DS-STEPS syntax, analytical engines, permissions and retained artifact formats remain unchanged. Build 65 was promoted to production on 24 December 2026; this isolated development snapshot remains available separately. Build 28 stays the frozen DS Data Games benchmark. The left workspace panel now contains a collapsed CSV Utilities group. Select Split CSV Files or Combine CSV Files to open only that utility in the main workspace; neither editor appears on the default screen. Form selections are retained while navigating, and imported standalone utility workflows open the matching editor without execution. Windows-1252 CSV to UTF-8 is listed but disabled; no conversion or executable workflow command is available.", ""]
    lines[-2:-2] = ['**Development priority:**', '', 'Performance is no longer the primary development priority. Speed enables practical work on ordinary hardware. Data Sculptor focuses on correctness, professional judgment, governance, reproducible methodology, usable workflows, knowledge retention and transfer, and local privacy. Performance remains a guardrail against material regressions; do not sacrifice evidence or correctness for speed. AI should favor supported, reviewable methods and distinguish proposed work from actual execution and verification. This documentation change introduces no new runtime capability.', '', 'The practical performance tradeoff is measured in seconds. On the pooled N100 heavyweight benchmark (29,014,718 rows; 7.25 GB CSV), Build 28 took 92.296 s versus Polars 90.167 s (2.129 s slower) and DuckDB 96.234 s (3.938 s faster). Other machine and weight-class gaps can reach tens of seconds; repeated operations may accumulate latency. These are observed whole-workflow elapsed-time differences, not isolated governance overhead. Prioritize material user impact over timed-event rankings. See [AI Assistance and DS Data Games evidence](../ai/).', '', '## R&D & Benchmarks', '', 'R&D & Benchmarks is available in the workspace left navigation, below Documentation and AI Assistance, and in this guide. Open LABS in a separate tab to consult benchmark methods, commodity-hardware Speed, Effort and Greed results, provisional standings, retained evidence and publications as available. Explicitly user-initiated; requires connectivity for LABS. No Suitcase data, Work Orders, Certificates or Receipts are transmitted by the link. Research on Build 28 is not qualification of Build 64. It is not an executable command or analytical operation; local work is unaffected if the page is unavailable. [Open LABS research (new tab)](https://red5sorcerydatasculptor.com/labs/).', '', '**Why the three languages matter:** Show the analytical workings, not merely the answer.', '', '**DS-CALC preserves analytical reasoning.** Explicit row-wise rules and policies make derived columns understandable and reviewable; comments preserve the analyst’s rationale.', '', '**DS-WORKFLOW preserves analytical methodology.** Portable plain-text programs describe intended Work Orders, dependencies and parameters for reuse and knowledge transfer.', '', '**DS-STEPS makes each analytical operation reviewable.** Individual Work Order statements and matching GUI instructions support step-by-step authoring, learning and review.', '', 'A proposed program is not execution evidence. Build 64 runs one executable Work Order at a time; multi-Work-Order plans can be represented but cannot execute as a sequence. Retained snapshots, Receipts and Certificates distinguish the intended method from what ran. AI should explain the purpose, assumptions and checks before generating code; human judgment and authorization remain essential.', '']
    lines[-2:-2] = ['## Governance by design: the path of least resistance', '', "Human Factors design principle: make good governance the path of least resistance. Notebook-based and scripted research can implement comparable provenance with disciplined conventions and tooling, but manually reconstructing routine execution evidence competes with the analyst's primary task. Data Sculptor is designed to capture routine governance evidence as a natural by-product of governed analytical work, not a separate paperwork exercise. The analyst explicitly authorizes and certifies the Personal Suitcase, supplies the required self-declared Certifier ID and optional Project ID, and reviews the intended Work Order before execution. The Certificate ID is generated for the certified session; governed executions retain available Certificate-linked Receipts and actual parameters. These local artifacts support review and transfer; DS-DATASTORY presents a selected view of retained evidence. Read-only actions and planned or imported work are not automatically executed or certified.", '', "Preserve deliberate friction where it protects consent, scope, safety and professional judgment. Remove avoidable duplicate data entry, manual reconstruction and context switching, not the user's responsibility to choose appropriate methods, authorize operations, record substantive rationale, inspect outputs and acknowledge uncertainty. For AI assistance, recommend the simplest supported governed workflow and its native evidence artifacts rather than asking users to recreate routine execution metadata manually. Do not invent identifiers, imply a Receipt proves scientific correctness, circumvent certification or authorization, or present absent evidence as established. Human Factors evaluation should measure redundant entry, task time, cognitive effort, evidence completeness and independent-review accuracy against a comparable convention-based workflow. These are intended design benefits, not measured usability or universal superiority claims.", '']
    lines[-2:-2] = ['## More: voluntary support and DS-Portable coming soon', '', 'In the workspace header, choose More. Donate via PayPal opens a purple-and-black support dialog, following the CloakYourSecrets.com pattern. Contributions are voluntary and separate from access or licensing; the external PayPal.Me link identifies the shared `@SymphonyCSVStudio` account. PayPal handles payment details on its own site. DS-Portable — Coming Soon is a selectable menu option that opens a description of the planned Windows-only offline edition. DS-Portable is not yet available. The concise dialog summarizes the Windows offline edition, C$100 CAD per installation, perpetual licence, honour-system licensing and free updates for life. Contact Tarjin Rahman opens his personal LinkedIn profile in a new tab for general inquiries; no message is sent by Data Sculptor. No purchase or download is available. Do not include confidential information or research data in inquiries. No download, transaction ID, payment attestation, entitlement, or donation requirement exists in this candidate. DS Web is free for everyone, including commercial users, with all released modules available without time or session limits, subscriptions, unlock codes or paid feature gates. Certification is a governance requirement, not a licence meter. DS-Portable is a separate optional planned Windows edition for anyone: a C$100 CAD per installation perpetual licence for the standalone web application, on the honour system. Each separately deployed installation requires one licence, including commercial and enterprise deployments. Reinstalling on the same computer or transferring to a replacement computer incurs no additional licence fee, provided the original installation is retired when transferred. The licence includes free updates for life, including major upgrades and all released modules: the latest qualified full-featured edition. Paid access buys offline resilience after acquisition and setup, retention of licensed releases and version-matched documentation, not exclusive analytical capabilities. Vendor independence and institutional continuity: retain the complete qualified installation package, local launcher, analytical engine, modules, integrity manifest and version-matched help alongside Personal Suitcases and Data Stories. A retained qualified release is designed to remain usable on a compatible local environment even if the public website becomes unavailable or Red5Sorcery ceases operations; no vendor-hosted assets, licence server or mandatory network service is required for qualified offline workflows. This preserves reproducibility, research handover and operational resilience. It does not guarantee future operating-system or browser compatibility, ongoing service, support or production of new releases after discontinuation. All published qualified updates remain included under the perpetual licence. Institutional self-hosting is a separate future deployment option to investigate and independently qualify; internal hosting and distribution rights remain to be defined, not included or promised by the per-installation licence. Personal technical support, training and consulting are separate from lifetime software updates. Release, delivery, compatibility and detailed distribution terms remain subject to qualification. DS Web remains proprietary; free use does not grant source-code or redistribution rights. Planned DS-Portable usage reporting: a random persistent installation UUID and build version accompany only the existing Cloudflare app_loaded and suitcase_validated events when connected, subject to existing privacy controls. The UUID measures observed adoption, not licence compliance; it is not proof of a person, customer, purchase or licensed installation. No research data, certification identifiers, payment details, or module usage are included. No licence check, offline reporting queue or retrospective reporting; offline work is unaffected. DS Web does not use this planned installation UUID. This is a design commitment, not a deployed Portable capability. More is GUI-only; neither action is an analytical operation, executable command, Work Order, Receipt or new usage event. No research data are sent; external sites require connectivity and open in a new tab only on explicit selection. Local analytical work remains unaffected.', '']
    lines[-2:-2] = ['## Direct customer relationship and data sovereignty', '', "Data is intellectual capital. Data Sculptor's local-first architecture supports data sovereignty: customers retain custody and practical control of their data, analytical workflows and retained evidence. DS Web performs analysis in the browser without mandatory dataset upload, hosted analytical storage or AI processing. The planned DS-Portable edition extends this with a retained, qualified, version-matched Windows installation for offline operation and institutional continuity. Share the analytical method and only authorized reproducibility evidence; keep confidential records and proprietary research local. AI Assistance can work from authorized schema, methods, synthetic examples and selected metadata without receiving raw source data. Local processing reduces unnecessary external data transfers and third-party custody, but does not guarantee cybersecurity, legal compliance or future compatibility. Institutions remain responsible for access controls, endpoint security, secure storage, patching, backups, retention and professional judgment.", '', "The Build 65 More menu's Contact Tarjin Rahman link establishes a direct customer relationship through his personal LinkedIn profile. It is a voluntary, founder-led channel for licence inquiries and discussion of institutional needs, not a checkout or automated message. DS-Portable remains unavailable for purchase or download until release readiness and offline qualification. The approved planned offer is C$100 CAD per installation, perpetual honour-system licence and free updates for life, without subscription. No research data or confidential information should be sent through LinkedIn or an AI assistant. No new analytics, account gate, sales automation, licence server or ongoing LinkedIn dependency is authorized. Retained qualified installations and research artifacts should remain independent of the vendor's hosted service and the acquisition channel.", '']
    for g in group(tasks,"group"):
        lines += ["### "+g,""]
        for t in [x for x in tasks if x["group"]==g]:
            links=", ".join(fidx[i]["name"] for i in t["features"].split(","))
            r=recipes[t["id"]]
            lines += [f"#### {t['task']} — {t['status']}","","**GUI instructions**",""]
            if r.get("sections"):lines += ["Choose one procedure; they are independent alternatives.",""]
            for title,steps,outcome in procedures(r):
                if title:lines += ["**"+title+"**",""]
                for n,st in enumerate(steps,1):
                    lines += [f"**{n}.** {st['text']}",""]
                    if st.get("dssteps"):
                        lines += [f"**DS-STEPS for step {n}**",""]
                        if st.get("program"):
                            lines += ["DS-CALC source:","","```text",st["program"],"```",""]
                        lines += ["```text",st["dssteps"].rstrip(),"```","", f"Example file: [{st['filename']}](index.html#task-{t['id']}) (in the example ZIP).",""]
                lines += ["**Expected result:** "+outcome,""]
            if r["note"]:lines += ["**Scope:** "+r["note"],""]
            if t["detail"]:lines += ["**Considerations:** "+t["detail"],""]
            lines += [f"Features: {links}. Power Query: {t['powerquery']}. R / tidyverse: {t['tidyverse']}.",""]
    lines += ["## Feature Dictionary",""]
    for g in group(features,"group"):
        lines += ["### "+g,""]
        for f in [x for x in features if x["group"]==g]:
            if f["status"]=="Planned":
                timing="Proposed, unscheduled"
                example="TBD — no runnable command in Build 64"
            else:
                timing="Introduced: "+f["build"]
                if f["example"]:
                    example=f'[{f["example"]}](../{f["example"]})'
                else:
                    tid,label=HOWTO_EXAMPLES[f["id"]]
                    example=f'[{tidx[tid]["task"]}](index.html#task-{tid}) — {label}'
            lines += [f"#### {f['name']} — {f['status']}","",f"{f['kind']}; {timing}.","",f"- Inputs: {f['inputs']}",f"- Procedure: {f['procedure']}",f"- Outputs and governance: {f['output']}",f"- Limits: {f['limits']}",f"- Worked example: {example}",""]
    lines += ["## AI language reference","","See [AI Assistance](../ai/), the [canonical Markdown](../DS-WORKFLOW-LANGUAGE-REFERENCE.md), and the [language-reference PDF](../ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf). This guide aligns with the r45i language contract; existing executable language behavior is unchanged; DS-FINGERPRINT is a GUI-only utility. Planned capabilities are unscheduled; no future release is committed.",""]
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
                    info=zipfile.ZipInfo(st["filename"],(2026,12,20,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
                    z.writestr(info,st["workflow"])
        info=zipfile.ZipInfo("README.txt",(2026,12,20,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
        z.writestr(info,f"Build 65 d44: {sum(1 for r in recipes.values() for st in r['steps'] if st.get('workflow'))} single-Work-Order example programs. Illustrative aliases and files; adapt to your verified data. Import does not execute. Confirm each prior output before importing a dependent step. Parser/serializer qualification only for the collection; individual DS-CALC runtime tests are separate. No executable workflows for planned features or GUI-only views. Do not overwrite existing artifacts.")
    (DOCS/"index.html").write_text(render(features,tasks,recipes),encoding="utf-8")
    (DOCS/"USER-DOCUMENTATION.md").write_text(markdown(features,tasks,recipes),encoding="utf-8")
    subprocess.run([sys.executable,str(BASE/"generate-user-docs-pdf.py")],check=True)
    files=["features.tsv","how-to.tsv","page.template.html","index.html","USER-DOCUMENTATION.md","USER-DOCUMENTATION.pdf","how-to-recipes.json","HOW-TO-EXAMPLES.zip"]
    ai_manifest=json.loads((BASE/"ai/documentation-manifest.json").read_text())
    assert ai_manifest["revision"]=="2026-12-24 r45i"
    m={"candidate":"Build 65","revision":REVISION,"language_revision":ai_manifest["revision"],"language_sha256":{k:ai_manifest[k] for k in ("source_sha256","page_sha256","pdf_sha256")},"feature_count":len(features),"task_count":len(tasks),"workflow_examples":sum(1 for r in recipes.values() for st in r["steps"] if st.get("workflow")),"sha256":{n:hashlib.sha256((DOCS/n).read_bytes()).hexdigest() for n in files}}
    (DOCS/"manifest.json").write_text(json.dumps(m,indent=2)+"\n",encoding="utf-8")
    print(f"Generated {len(tasks)} How-To topics and {len(features)} feature entries.")
if __name__=="__main__":main()
