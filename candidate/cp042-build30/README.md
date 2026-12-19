# CP042 · Build 30 — DS-WORKFLOW initial candidate

**Status:** development candidate, isolated from production and the frozen Build 28 benchmark baseline. Not yet qualified on native Microsoft Edge / Windows or the 29,014,718-row fixture.

## Authoring documentation

[DS-WORKFLOW Language Reference](DS-WORKFLOW-LANGUAGE-REFERENCE.md) is the canonical Build 30 candidate authoring guide for humans and external AI systems. It documents the supported grammar, dependencies, instructions, exact tested DS-Q1 example, parser-only multi-procedure example, governance, errors and AI authoring contract. Its examples are covered by the test suite.

## AI Assistance (Build 30 candidate)

The **AI Assistance** link in the DS-WORKFLOW panel opens the dedicated [AI Assistance page](ai/index.html) in a separate tab, preserving the current workspace. The page has two primary actions:

- **Copy AI Documentation** copies the complete canonical Markdown reference to the clipboard as plain text. If clipboard access is unavailable or denied, the exact text is offered for manual copying.
- **Download PDF** downloads the full, searchable [language reference PDF](ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf), suitable for attaching to an AI conversation.

The page does not access the selected Suitcase, inspect a schema, transmit records, contact AI services, store credentials or initiate execution. The only clipboard content is the static language document. Users pick their own AI or none. No production route is changed.

Both deliverables are generated from the existing Markdown language reference. After any documentation change, run:

```sh
python candidate/cp042-build30/generate-ai-docs.py
node --test candidate/cp042-build30/*.test.cjs
```

The generator requires Pandoc (Markdown AST), Python 3 with ReportLab, and DejaVu fonts (set DS_DOCS_FONT_DIR when needed). The generated files and source/page/PDF SHA-256 manifest are committed together. The tests verify the byte-exact clipboard payload, download asset, manifest, and clipboard success/unavailability/denial behavior. Browser-based clipboard and download qualification remains pending.

## What this candidate adds

- A prominent DS-WORKFLOW surface above the existing Workspace: open/drop a UTF-8 .dsworkflow or .txt file, validate, inspect its original read-only program, then populate native editable Work Orders after successful certification and source verification, explicitly run, close, and export. No AI vendor, model, API key, MCP service, or network data transfer is needed by this feature.
- Mandatory REQUIRES manifest before the main program. Declare each external SOURCE CSV once with FILE, using its exact Suitcase filename. The parser refuses missing, duplicated, ambiguous, unused, path-like or governed dependencies. The imported program shows its dependency list above the read-only program; GUI export derives the list in first-use order. Programs written before this change need a manifest added.
- Main program, MASTER WORK ORDER and WORK ORDER declarations, and EXECUTE statements. Early prototype PROCEDURE, SUBPROCEDURE and CALL remain importable; new generated scripts use GUI terminology. Names are single-quoted; names are globally unique within the Workspace, case-insensitively after Unicode normalization.
- Existing manual GUI drafts are preserved; imported Work Orders are appended to the native Workspace for the certified Suitcase in execution order. Name conflicts receive unique numbered suffixes (without replacing existing drafts). Successful single-source GUI materializations now expose a read-only, exportable workflow snapshot of the actual authorized operation (after Store and Receipt retention), independent of later edits or unrelated drafts. Multi-source batches do not generate an executable snapshot; the UI explicitly explains this limit. The snapshot is session-local, tied to its Suitcase, and is cleared by the next GUI materialization attempt. Names are validated on creation/rename, and repeated default Work Order names receive numbered suffixes. The materialization editor exposes its generated DS-STEPS read-only while preserving existing configuration notes. Export serializes configured manual drafts or the current populated imported group as .dsworkflow; before import population it exports the original text. there is no additional workflow-name field.
- The Build 28 engine remains in place: original launcher reconstructs the qualified Build 19 fingerprint and checks the frozen CP036 base fingerprint. New assets are SHA-256 pinned. The adapter creates native Workspace draft references and delegates guarded header inspection, Work Order authorization, UTF-8 validation, materialization and Receipt publication to existing engine functions. It does not write its own Store, Receipt, certificate, or raw data files.
- Explicit Run requires a certified Suitcase with no pending context edits and read/write permission. Import does not inspect data or create governed files; invalid imports fail closed. Explicit Run first checks every declared dependency against the certified inventory and live file handles, before header inspection or governed writes, and rechecks identity and snapshots just before invoking the engine. Execution is only reported complete when both Store and Receipt are retained. Existing replacement/authorization dialogues remain operative.

## Workflow-first onboarding

Open or drop a workflow before selecting any Suitcase. The Open, View and Export Workflow actions are grouped immediately after AI Assistance, near the heading; they wrap naturally on narrow screens. A second Export Workflow action appears alongside View Suitcase Directory after success, exporting the immutable executed workflow snapshot rather than subsequent edits (not output data). After parsing, the panel lists the required source filenames and offers a Choose Suitcase or Review / certify Suitcase action using the existing controls. Run Workflow appears centred directly beneath the validated drop target after importing an executable workflow. Every run requires a fresh explicit certification, even when a Suitcase was already certified. The adapter awaits the existing folder chooser, reports cancellation/permission errors, then opens and scrolls to the existing purpose/certification panel. For the pending workflow only, Build 30 enables explicit recertification of unchanged context while preserving all purpose, permission, ZIP and retained-CERT readback guards; the normal context-edit-only certification rule remains unchanged elsewhere. A new successful CERT triggers read-only required-file verification and bounded header inspection, restores source selection, actual column ordinals and aliases, Store alias, and configuration notes into native editable Workspace drafts, then opens the first Work Order automatically. View Workflow opens a spacious read-only dialog immediately after import (no Suitcase required). Original Workflow shows the unchanged decoded imported program; Current Workflow becomes available after Workspace population and reflects live edits. Copy Workflow copies the selected script only on explicit user action, with manual selection on clipboard denial or unavailability. The viewer also supports configured GUI-only drafts. Export Workflow reflects live edits. Closing the workflow retains all drafts. A subsequent certification reuses the populated group, not the original program, without duplicating or overwriting edits. Only successful validation enables the central Execute Workflow button. The explicit Execute Workflow click is the final execution authorization (no redundant generic browser confirmation). Approval is single-use, bound to the imported workflow, context, active Suitcase, new CERT and verified input snapshots. Both native and central buttons execute the current single imported Work Order under that guard; changing a source requires recertification/verification. Multi-Work Order programs populate all drafts for individual manual execution; sequence execution remains blocked. The adapter rechecks live dependency identity before governed execution and preserves all existing engine replacement/authorization dialogues. No automatic execution occurs. A completed run displays a prominent result card with the committed Store alias, source, verified materialized row/column count, Suitcase, actual engine summary and retained Receipt filename; it links to the existing Suitcase Directory. The card appears only after both the Store and Receipt are retained, and is cleared before another run or import. The required Suitcase Purpose field is highlighted amber until its existing CP041 validation succeeds, then teal; accessible required/invalid states follow the same validator. Optional supporting ZIP remains neutral. A validated workflow is not a certified Suitcase; dependency preflight remains part of Run and no governed files are created on import.

## Initial execution scope

Exactly one materialization Work Order (one Master Work Order, one Work Order, one local source CSV). The parser/serializer can express multiple Master Work Orders and Work Orders, but the candidate refuses to run a larger program until sequence execution and its preflight/stop policy are qualified. No transformations other than source selection, explicit column projection/aliases, and materialization are executable. Unknown statements, duplicate names/ordinals/aliases, undefined, repeated or unreachable calls, and path-like source names are refused. KEEP ALL uses the engine's default column aliases; the Data Games sample uses explicit ordinal aliases. Maximum 32 selected columns, 1 MiB workflow, 120-character Work Order names and 10,000-character notes.

The file is ordinary user-owned UTF-8 text, not a governed __DS__ object. The source refers to a CSV in the selected Suitcase; STORE AS is a logical Store alias, not a filesystem path. Comments immediately after a declaration are preserved as configuration notes (double a literal closing brace as }}); use two single quotes for a literal apostrophe in quoted strings. Comments elsewhere are non-executable. UTF-8 BOM and CRLF input are accepted. Original imported files remain unchanged. Users may edit the populated native Workspace configuration and export a revised workflow.

The first program is [DS-Data-Games.dsworkflow](DS-Data-Games.dsworkflow), matching the approved 16-column 29M fixture. [DS-Q1.dsworkflow](DS-Q1.dsworkflow) is the 500-row smoke-test program, with an explicit REQUIRES manifest. Build 28 designations in that sample deliberately identify the frozen benchmark trial being reproduced.

## Syntax-highlighted read-only previews

Original Workflow, Current Workflow, executed GUI workflow, imported Work Order DS-STEPS and generated manual DS-STEPS now share a dependency-free syntax palette. Structural keywords (including MASTER WORK ORDER and WORK ORDER), commands, modifiers, quoted values, column ordinals, comments and punctuation use distinct colours. Validations, read-only behaviour, source text, copy/export and execution safeguards are preserved. Highlighting uses text nodes, not interpreted HTML. Invalid manual drafts retain the existing readiness message in a diagnostic colour.

**Preview update verification (18 December 2026, Dartmouth local date):** 80 automated tests passed; the active immutable UI asset fingerprint and launcher/runtime syntax checks passed. Visual and full real-engine smoke qualification of this revision remain pending.

## Execution and Performance Console presentation and HTML reports

Both existing consoles now use a shared, dependency-free semantic highlighter for UTC timestamps, event and metric labels, statuses, report sections, and measured quantities. Colours are lexical cues, not a new validation or result-classification system. The original retained text, chronological ordering, clipboard actions, and execution/performance report generation are unchanged. Highlighting is deferred to an animation frame while a console is expanded; hidden consoles incur no token rendering. Open-console repainting is a UI cost and has not been benchmarked.

**Export as HTML** sits beside each existing Copy Report action. It downloads a user-triggered, standalone UTF-8 HTML snapshot of the full currently retained console text, with the same palette, CP042 Build 30, and a UTC export timestamp. It has no script or external resources, escapes all log content, and writes no governed Suitcase files. The Performance Console's export action is disabled until a completed report exists, just like its Copy Report action. Reports may contain user-local filenames, Store names or diagnostics; review before sharing.

**Console update verification (18 December 2026, Dartmouth local date):** 85 Node tests passed, including exact token reconstruction, real report shape, safe offline HTML, unchanged copy behavior, deferred repaint and download availability. The launcher/runtime syntax and active immutable UI asset fingerprint passed. Full real-engine and benchmark requalification remain pending.

## Immutable preview UI asset

The launcher fetches the active immutable `workflow-ui-<first 16 SHA-256 hex digits>.js` source and checks its complete SHA-256 fingerprint. When changing the UI, create a new content-addressed copy and update the launcher pin together; never overwrite earlier versioned assets or the legacy `workflow-ui.js` compatibility asset. Tests resolve the active source from the launcher pin and verify its full fingerprint. This avoids mixing cached launcher/UI revisions during deployment.

## Verification

From the repository root:

```sh
node --test candidate/cp042-build30/*.test.cjs
node candidate/cp042-build30/verify-composition.cjs
```

77 passing automated tests (language, mocked adapter, reference examples and AI Assistance artifact/clipboard contracts). Complete composed HTML reconstruction passes both original fingerprints, new asset fingerprints, and generated runtime syntax. The headless browser smoke could not run in the development environment: Chromium's wrapper was installed but its executable was missing. Mocked tests and static composition are not substitutes for end-to-end browser validation.

**DS-Q1 real-engine smoke — PASS (16 December 2026, Dartmouth local date).** See [smoke-q1-results.md](smoke-q1-results.md). The full composed Build 30 JS/WASM and its worker programs ran on the exact frozen 500-row fixture through a Node-hosted compatibility harness with simulated browser APIs and real disk writes. All 16 frozen column fingerprints matched. The revised REQUIRES candidate also passed the smoke test, including missing dependencies and a source removed after certification; no governed files were created on either refusal. The 17 December revisions repeated the real DS-Q1 smoke with canonical vocabulary, native editable import population, a Workspace edit preserved in the governed WKO, successful Receipt, immutable executed-workflow capture, and reimport with no governed writes. This is functional evidence, not native-browser qualification or a performance benchmark. Reproduce with `node candidate/cp042-build30/smoke-q1.cjs /path/to/Fixture_500.csv`.

## Next qualification (before production consideration)

1. Serve the branch root via localhost or a TLS staging site; visit /candidate/cp042-build30/. The production route must remain unchanged.
2. In native Edge, import the sample and inspect hierarchy, notes, code and plan; test drag-and-drop, the read-only Original/Current workflow viewer, clipboard success/denial and keyboard dismissal, export, editable import population and non-destructive duplicate-name suffixes. Confirm nothing is written on import, Run guides the user to Suitcase setup when certification is missing, and no execution can start until certification and explicit confirmation. Open AI Assistance from the panel, confirm the Workspace remains open in the original tab, copy the full Markdown (including a clipboard-denial fallback), and download and open the complete PDF.
3. Use a disposable certified Suitcase containing a small fixture with the same 16 headers. Run with explicit user authorization; compare COL bytes, record order, RID/SRID and MAP against the Build 28 baseline, verify governance artifacts and retained SUCCESS Receipt. Test denied permission, missing CSV, mismatch, cancellation and replacement.
4. Repeat on the frozen 29M fixture and compare all sixteen outputs and Receipts. Only consider promotion after the full qualification succeeds.

To serve locally from a checkout: `python -m http.server 8000`, then open `http://localhost:8000/candidate/cp042-build30/`. The frozen engine assets are already in the repository. Do not modify or overwrite production.
