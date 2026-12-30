# The Data Sculptor Handbook

**Red5Sorcery Data Sculptor | CP042 Build 86 DS-Web Production**

Handbook revision: 2026-12-29 h29. One authoritative guide for people and AI.

## Getting started {#start}

Build 86 is the current DS-Web Production release. Build 86 introduces Certifier-scoped governed filenames and Suitcase Certificate Format 6, retaining the DS-WORKFLOW 1.0 and linked execution-evidence contract introduced in Build 84. Certifier IDs contain 8–30 ASCII letters or digits; the first eight characters are capitalized in governed filenames. Build 86 requires a fresh Suitcase rather than migration or backward compatibility with earlier governed artifacts. Each explicitly started workflow, including one direct GUI Work Order, is automatically preserved. The analytical kernels and existing certification and transaction identity semantics are unchanged. The Linux bundle remains planned, at an introductory C$100 CAD. Five direct Work Order editors are qualified: Select Source and Materialize Columns, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV. Combine Filter Masks supports up to 32 operands. Filter & Build CSV supports up to 32 selected materialized columns or masked filtering of all original source columns using the Rust/WASM streaming path. Create Filter Mask now supports reproducible random row sampling without replacement. Build 81 introduced Data Sculptor Build Details in More and immutable software provenance in every new Certificate. Build 82 adds Sort & Build CSV and renames Build CSV to Filter & Build CSV (its existing modes and executable BUILD CSV grammar remain unchanged). The established Rust/WASM kernels are unchanged. The 23 remaining feature/utility pages await audit. Pending feature/utility entries remain visible but disabled in manual navigation until their UI audit is complete. Other existing qualified execution routes remain unchanged; Pending UI audit is not a new engine availability claim. Planned and Not supported denote unavailable functionality, not pending documentation.

**For people and AI:** Treat this edition as the current authoring contract. Do not use historical Build 68 screen instructions, its example ZIP or older standalone workflow samples to generate instructions for pending features. The earlier h08 edition and examples are retained in the [Build 68 archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build68-2026-12-26/app/docs) for historical reference, not a current authoring authority.

[Open Data Sculptor Build 86](../) · [How Data Sculptor works](../how-it-works/) · [AI Assistance](../ai/)

### Sovereignty by Design {#sovereignty-by-design}

Your data, your private Suitcases, local processing. DS Web distributes software over the web but the selected data is not uploaded to a DS processing server. Only you authorize local file access, execution or separate sharing. AI assistance is optional; choose a tool yourself and disclose only necessary authorized information. The product is designed for desktops and laptops in supported File System Access browsers; mobile is not supported. Backup, privacy, correct methods, independent verification and professional judgment remain your responsibility. The planned Linux standalone bundle includes DS-PortableWeb and DS-CLI. DS-PortableWeb provides the planned offline graphical workbench; DS-CLI is a native Rust command-line edition designed primarily for autonomous AI agents, while human researchers and analysts can also use it directly. Neither standalone edition is commercially released. DS-CLI Build 2 is a native Linux x86_64 candidate with automated materialization and Format 5 acceptance; WSL 2 and DS-PortableWeb remain unqualified.

### Workflow language-first, AI-independent architecture {#workflow-language-first}

A Work Order is one independently configured operation. A .dsworkflow is a plain-text reusable definition of one or more ordered Work Orders. Use the GUI or an AI of your choice to author intent; local authorization, validation and governed execution remain the same. The language is declarative, not a general script or shell. No live AI connection or MCP server is required. MCP is a deferred optional interoperability adapter, not a foundational dependency.

Author new definitions in DS-WORKFLOW 1.0, with a flat, ordered sequence of named Work Orders. The old Master Work Order wrapper is no longer needed; the legacy grammar is import-compatible. Do not introduce unqualified operation syntax.

### Build 86 navigation {#build65-navigation}

Workspaces include Personal Suitcases and Run Workflow. The active Suitcase is shown in the left pane. Create Workflow Manually contains Data Preparation (CSV), with Filtering & Output, Transformations, Data Management, CSV Utilities, and Import & Conversion; then Profiles, Stats, Finance & Science and GEO. Directory and Data Story remain distinct. Stats, Finance & Science and GEO remain visible but disabled. The planned Stats, Finance & Science branches include Psychology & Social Sciences, Finance, and future Biotechnology & Pharmaceutical Sciences; GEO retains its own planned Analytics branch. These are proposed domain-specific groupings, not available Work Orders or executable commands. The shared numerical and statistical foundation will be qualified incrementally; no pharmaceutical or regulatory suitability is implied. The 23 remaining pending manual Work Order/utility labels are visible but disabled, including the import format choices; group disclosures remain browsable after certification. Filtering & Output lists Select Source and Materialize Columns, Sort & Build CSV, a subtle divider, Create Filter Mask, Combine Filter Masks and Filter & Build CSV, in that order. These five audited editors are enabled for manual authoring. Filter as Text has been retired in Build 77; use Create Filter Mask (Text or Blank mode) instead. There is no separate legacy authoring or execution route and no compatibility commitment for the retired operation. Data Management lists Create/Edit Data Dictionary, Inspect Source Headers (Data Dictionary), Preview Data and Fingerprint Files (SHA-256), in that order. Fingerprint Files (SHA-256) was relocated from Filtering & Output and renamed from DS-FINGERPRINT; its internal technical identifier is unchanged. It remains disabled pending its UI audit; no executable feature or language change is implied. Windows-1252 CSV to UTF-8 remains a disabled planned label. Qualified imported workflow execution, Directory and eligible result previews are unchanged. The visible navigation ends with Documentation and AI Assistance; R&D and benchmarks remain accessible via LABS. The old Manual Work Orders and Data Preparation shortcuts were removed. There is no requirement for a separate manual container in the new direct editor.

### Direct Work Order interaction {#guided-materialization-workflow}

The standard interaction model is Select → Configure → View and/or Export Workflow → explicitly execute if desired. The Work Order Name defaults to the feature name and can be edited. Each feature owns its specific controls, read-only Usage Notes and optional Comments. The notes explain purpose, behaviour, boundaries and assumptions; comments preserve analyst context. In all five qualified editors, Comments spans the available editor width, opens with four lines, resizes vertically only and retains its optional 10,000-character limit. View Workflow and Export Workflow are available for a valid configuration before or after execution. No governed analytical artifacts are written merely by authoring, inspecting or exporting. Explicit execution first preserves a verified workflow snapshot in the Suitcase; successful operations create individual governed results and Receipts linked to that snapshot. The new pattern is implemented for [Select Source and Materialize Columns](#feature-materialize), [Sort & Build CSV](#feature-sort), [Create Filter Mask](#feature-mask), [Combine Filter Masks](#feature-combine-masks) and [Filter & Build CSV](#feature-build-csv). Preview Result becomes available after an eligible successful execution; the teal left-arrow Return to Work Order preserves the draft and previous execution evidence for row-aligned previews. Sort & Build CSV and Filter & Build CSV open a bounded read-only text preview of the actual exported file; Close returns to the unchanged editor. A later edit does not change the previously executed result.

### Run Workflow: author, order, inspect, execute {#run-workflow-guide}

1. Navigate to Run Workflow. Choose Open Workflow Files or drop one or multiple .dsworkflow files. Use Add Workflow Files to extend the loaded plan. Each file can already contain multiple Work Orders.
2. Inspect Execution Order. Use the up/down arrows to reorder files, Remove to exclude a file, and the disclosure controls to inspect its constituent Work Orders. In DS-WORKFLOW 1.0, physical Work Order declaration order is execution order. Legacy files use their existing EXECUTE order. Do not include both a compound file and the same constituent files unless duplicate execution is intended and its dependencies validate.
3. View Workflow shows the combined plan; manual Export Workflow saves one reusable combined DS-WORKFLOW 1.0 definition without a run ID or historical evidence. Syntax validity alone does not mean the required files, Stores or artifacts are available.
4. Select/certify the intended Personal Suitcase as required. Review exact required files, Store bindings, input identities, anticipated outputs and dependency validation before Run Workflow. An invalid ordering, missing file, ambiguous binding or changed artifact can cause refusal. The planner recognizes declared outputs of earlier Work Orders even before they physically exist. For example, materialize the column before creating its mask; the reversed order is refused if the required Store/column is absent. Preflight and runtime checks still verify actual committed artifacts. Each Work Order declares its inputs; there is no implicit use of the prior Work Order's output.
5. Explicitly select Run Workflow. The monitor tracks Work Orders completed, current operation and stage, total elapsed time, and actual measured phase progress where available (otherwise an indeterminate indicator). Short executions may finish before intermediate progress is noticeable.
6. Review the aligned results table for either a single or compound workflow: Work Order name and original workflow filename, status, elapsed time for each attempted Work Order, Consoles, and Preview Result where eligible. Consoles opens the retained Execution Console and Performance Console for that Work Order. Preview Result opens a read-only preview of that exact committed row-aligned result; use the teal left-arrow Return to Workflow Results to return without executing again. A stale input/output version is refused, not silently substituted. A file-only output or an unexecuted Work Order has no row-aligned preview. Inspect individual Receipts and use View Directory; physical files remain accessible through More → Show Suitcase. Clear Workflow sits on its own row and clears the loaded plan/transient state before or after execution, not local committed data or evidence. It is unavailable during execution.

### Repeatability, partial completion and collision safety {#repeatability}

Run the same definition again in the same certified Suitcase if prerequisites validate. Data Sculptor preserves previous committed artifacts and Receipts; logical bindings for this run must resolve unambiguously to the intended artifacts. A user-named CSV output keeps the requested filename when it is free. Only on collision in the qualified workflow path, append a filesystem-safe UTC timestamp and UUID before .csv; regenerate the UUID if required. The actual output identity is recorded and explicit downstream references to that particular output are reconciled. A collision is not permission to overwrite the old file or guess a Store. Verify actual Receipts and outputs.

Cancel Immediately requests cancellation at the safe native boundary; an operation already committing may complete. Stop After Current Work Order Completes permits that operation to finish and prevents later operations from starting. Failure halts subsequent Work Orders; there is no automatic resume, silent skip, retry or rollback of earlier committed results. A new run is a separate, explicit execution with fresh checks. Inspect completed and not-executed entries; partial execution is not workflow success. At terminal outcome, progress bars disappear; the summary and aligned results table retain actual status, completed count, workflow and Work Order elapsed times, and available per-operation evidence. An unstarted Work Order has no elapsed time or consoles.

### HELP: troubleshooting a halted execution {#help}

For an execution failure, Build 86 attempts to retain a local governed HTML HELP file and presents View Help if available; retention itself can fail and is explicitly reported. Preflight refusal or user stop/cancellation is not necessarily a HELP-producing execution failure. One HTML report includes identifiers, failed operation, checklist of checks actually performed or not checked, error details, retained outcome and available DS-STEPS, Execution Console and Performance Console sections. It is a structured troubleshooting record, not an AI-generated diagnosis. No blanket coverage of every failure mode is claimed. Read confirmed checks before inferring causes. Inspect the retained prior outputs and Receipts; fix the underlying issue and choose a new run only after review. Ask your AI of choice to explain the report if appropriate, after removing sensitive details as necessary. Nothing is transmitted automatically.

### Show Suitcase {#show-suitcase}

More → Show Suitcase opens the read-only right-hand Suitcase Files panel for the current certified folder. Expand folders, select a folder or a file to set the starting location; refresh to see changed files. The pane preserves the current editor and only lists physical files/folders, not their contents. Directory is the governed catalogue; it has a different purpose. Open with… opens the browser's native file dialog starting in the selected folder or selected file's parent. Right-click a file in the native file dialog and select Open with to choose an application. Double-clicking does not open it. The dialog is browser/OS-controlled; DS does not directly launch a native application and ignores returned selections. Close or select Hide Suitcase to dismiss. External alterations are subject to normal governance and integrity checks.

## Data governance {#governance}

### Certification and Suitcase custody {#certification-ui-refinement}

Select Personal Suitcases or Choose Suitcase in the header. Choose a local writable folder you have permission to use. Work from backups or a disposable copy for tests. Review purpose and context; declare a Certifier ID (8–30 ASCII letters or digits only; no spaces, punctuation, accents or other Unicode characters) and optional Project ID (nonblank if provided, at most 150 UTF-16 units, no control characters). Purpose is 10–8,000 UTF-16 units, nonblank, with line endings normalized to LF; preserve other whitespace. The optional supporting ZIP is retained as a separate governed file identified by filename, original filename when supplied, byte count and SHA-256; no Base64 is embedded. Explicitly certify the Suitcase. A fresh create/write/close/readback access test and exact-byte Certificate/ZIP verification are required before activation. The Certificate establishes declared session context, not authenticated identity or legal certification. Reselect/reopen and freshly certify as required; browsing does not grant authority to execute. Before writing, confirm what data, scope and outputs are appropriate.

### Certifier-scoped governed storage {#certifier-storage}

Use a stable, non-sensitive Certifier ID, 8–30 characters from A–Z, a–z or 0–9. For example, `Analyst001` remains exactly that in the Certificate and full session evidence; its filename namespace is `ANALYST0`. The field accepts at most 30 characters and invalid identifiers prevent certification. The first eight characters must be unique when compared in uppercase among distinct Certifier IDs used in the same Suitcase; a different full ID cannot reuse a namespace reserved by a valid Certificate. Do not use a password, email address or secret as your ID.

Every Data Sculptor-governed artifact uses the existing class, an eight-character uppercase Certifier namespace, its independent UTC timestamp and UUID, and its existing extension. For example:

```text
__DS__CERT__ANALYST0__20261229T213045123Z__UUID.html
__DS__COLM__ANALYST0__20261229T213045123Z__UUID.csv
__DS__SMAP__ANALYST0__20261229T213045123Z__UUID.csv
ANALYST0__20261229T213045123Z__UUID.dsworkflow
```

UUID above stands for a real, independent UUID-v4. The executed workflow snapshot retains its classless naming form; its UUID is its Workflow Run ID. CERT, PURP, SRID, COLM, SMAP (Store map and Work Order registry profiles), WORK, MASK, RCPT, HELP and other governed artifacts, including staged Suitcase files, carry the prefix. Exact filenames and SHA-256 links are preserved in evidence; the prefix does not replace the timestamp, UUID, full Certifier ID or Certificate linkage. A timestamp and UUID remain independently allocated to each artifact. Ordinary source files, externally authored workflow filenames and explicitly user-named output CSVs remain ordinary user-facing filenames, with the existing collision-versioning rule.

Build 86 is the storage foundation for future multi-agent DS-CLI research, not a concurrent-writer release. DS-Web is intended for one human writer. The planned native architecture assigns each authorized agent a stable unique Certifier ID and exclusive namespace, owned Store/WORK map and SRID lineages, its own CLI instance and Data Story, and shared read access to authorized committed evidence and source datasets. It requires independently qualified ownership, locks, safe concurrent publication and privacy controls; no new multi-agent capability is claimed in this release. DS-CLI Build 2 retains its older Format 5 and storage contract.

### Data Sculptor Build Details {#build-details}

In More, choose Data Sculptor Build Details (immediately after Credits). The branded HTML report is available before certification. Select Download HTML to save a standalone, script-free copy to a location of your choice. Viewing and downloading this report make no additional network requests and do not write any files into the Suitcase automatically.

The build-generated snapshot records the build number, UTC build timestamp, immutable source revision, Rust / WebAssembly / JavaScript architecture, retained Rust compiler version and compilation target, bundled third-party component versions and licences, and retained non-Rust kernel provenance. Build 86 retains Rust 1.101.0, wasm32-unknown-unknown, fzstd 0.1.1, hyparquet 1.35.3 and hyparquet-compressors 1.1.5 (the three bundled dependencies are MIT-licensed). The retained Clang SIMD kernel is identified by its SHA-256; its historical compiler version was not recorded and is not guessed. This is build metadata, not evidence that every listed component was used in a particular operation.

Every newly issued Build 86 session Certificate uses Certificate Format 6 and retains Build Details schema 2 and Execution Environment schema 2. The visible standalone HTML and hidden machine-readable metadata use one canonical Format 6 template, context-safe HTML escaping, UTF-8 without BOM, LF and RFC 8785 JSON canonicalization. The 13 required metadata keys are format, certificateName, certificationUtc, uuid, suitcaseName, result, test, certifierId, projectId, purpose, zip, environment and buildDetails; Project ID and ZIP may be null. Its six human-readable sections are Suitcase & Certification, Research Identity, Suitcase Purpose, Supporting Documentation, Execution Environment and Data Sculptor Build Details. Build Details identifies the actual edition, build and channel, source provenance, dependencies and retained kernels. Environment distinguishes original BROWSER and NATIVE_OS observations; reported, unavailable and not-applicable facts remain distinct. Never infer native OS details from browser hints or invent unavailable values. The same certification-time environment appears in the linked Receipt; the readable workflow retains its existing Build Details projection.

Build 86 has no backward compatibility or migration for the old governed storage model. Preserve older Suitcases and their evidence separately, unchanged; use the matching historical edition when reviewing older artifacts. Do not rename old files or copy them into a Build 86 Suitcase as current evidence. Use a new local folder and, if authorized, copy only ordinary source CSVs and reusable valid workflow instructions. Build 86 refuses older governed filenames and workflow snapshots at certification, and Format 5 is not a valid Format 6 Certificate. Verification is not authentication or authorization. Preserve the exact current Certificate and optional supporting ZIP linked to each Receipt; missing, noncanonical or digest-mismatched evidence is refused.

The More-menu Build Details report is GUI-only, not a Work Order or analytical Receipt. Generated DS-WORKFLOW snapshots preserve the recorded Build Details in a readable block; do not author that block in a draft. Do not request private Certifier IDs, datasets or environment observations merely to inspect public build details. No additional analytical algorithms, Stores or SRIDs are introduced.

### Evidence and review {#receipt-evidence-guide}

The Suitcase is the governed local analytical workspace. Source data, Work Order definitions, Store maps, columns and masks, row identities, Receipts, Certificates, fingerprints, Directory and Data Story support reproducibility and institutional continuity. Each successfully committed Work Order has its own relevant Receipt rather than one success stamp for the entire plan. A reusable workflow records intent; actual executed Work Orders and Receipts record behaviour. Preserve historical Master Work Order records and prior evidence, exact input identities, output artifacts and software version. Do not rename or rewrite internal __DS__ artifacts manually. A run outcome reports what was actually retained; verify its evidence before relying on results. Check data permissions before sharing source files or evidence with an AI or other analysts.

Directory (DS-DIRECTORY) is the governed catalogue and annotations; Data Story (DS-DATASTORY) is a report for understanding and transferring retained context. The physical Show Suitcase list is neither a new governed report nor a data inspection operation. Cloak Files in More is a separate private utility, outside workflow authoring; it does not bypass governing controls or record an analytical Work Order. Governance supports auditability but does not replace methodological review, confidentiality policy or human accountability.

## How-To Guide {#how-to}

This is the task index. A task involving a pending feature remains pending even if another step is qualified. The five documented direct feature pages contain complete step-by-step procedures. Historical how-to IDs remain navigable; stale recipes are not promoted to h29.

### Inspect and profile

#### Preview rows — Pending UI audit {#task-inspect-rows}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Preview Data](#feature-preview).

#### Profile missing, distinct and numeric values — Pending UI audit {#task-profile}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Describe Column](#feature-describe).

#### Count values to detect variants and typos — Pending UI audit {#task-count-values}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Frequency Distributions](#feature-frequency).

#### Inspect numeric spread and outliers — Pending UI audit {#task-outliers}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Describe Column](#feature-describe).

#### Profile by category/group — Pending UI audit {#task-by-group}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Grouped Describe Column](#feature-grouped).

### Column tasks

#### Choose and reorder columns — Supported {#task-select-columns}

Materialize required source columns. Open [Filter & Build CSV](#feature-build-csv), choose the Store, select up to 32 columns and set their output order. Select All Matching only when every matching column fits. Enter a new CSV filename; view/export the workflow or explicitly execute it.

#### Rename a column — Pending UI audit {#task-rename-column}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Select Source and Materialize Columns](#feature-materialize), [Create Calculated Column](#feature-calc), [Rename an existing column](#feature-rename).

#### Split on a delimiter — Pending UI audit {#task-split-delimiter}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Split Columns](#feature-split-columns).

#### Split by fixed width or positions — Pending UI audit {#task-split-width}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Split Columns](#feature-split-columns).

#### Split at digit or case transitions — Pending UI audit {#task-split-transition}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Split Columns](#feature-split-columns).

#### Merge text columns — Pending UI audit {#task-merge}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Merge Columns](#feature-merge-columns).

#### Extract part of a value — Pending UI audit {#task-extract}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc), [Split Columns](#feature-split-columns), [Pattern-based text transformations](#feature-patterns).

#### Inspect a very wide CSV and materialize selected columns — Pending UI audit {#task-inspect-wide}

The task includes a feature awaiting its audit. For selecting and storing source columns only, use [Select Source and Materialize Columns](#feature-materialize). The complete end-to-end task remains pending. Related feature pages: [Inspect Source Headers (Data Dictionary)](#feature-header-inventory), [Select Source and Materialize Columns](#feature-materialize).

### Text cleaning

#### Trim leading or trailing whitespace — Pending UI audit {#task-trim-text}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Trim Whitespace](#feature-trim).

#### Collapse repeated interior spaces — Pending UI audit {#task-interior-space}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc), [Additional text, numeric and date helpers](#feature-helpers).

#### Change text case — Pending UI audit {#task-case}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Change Letter Case](#feature-letter-case), [Create Calculated Column](#feature-calc).

#### Replace a substring or character — Pending UI audit {#task-replace-substring}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Replace Text](#feature-replace-text).

#### Recode whole values — Pending UI audit {#task-recode}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Replace Values](#feature-replace-values).

#### Remove tabs, line breaks or stray characters — Pending UI audit {#task-stray}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Replace Text](#feature-replace-text), [Pattern-based text transformations](#feature-patterns).

#### Remove punctuation or a character class — Planned {#task-punctuation}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Pattern-based text transformations](#feature-patterns).

### Missing values and data types

#### Standardize missing markers — Pending UI audit {#task-markers}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Replace Values](#feature-replace-values), [Describe Column](#feature-describe), [Create Calculated Column](#feature-calc).

#### Fill missing values with a default — Pending UI audit {#task-default}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc).

#### Flag missing/blank values — Supported {#task-flag}

Materialize the source column first. Open [Create Filter Mask](#feature-mask), select the registered Store and column, choose Blank, select Is empty for zero-length values or Is blank for blank values under the chosen Whitespace Policy, and give the mask a descriptive alias. Review the condition; explicitly create the mask. Preview the unchanged source column alongside its 0/1 mask. No row is deleted. For missing markers stored as reserved exception codes, use Exception instead; do not treat an arbitrary text marker as an exception without verifying its meaning.

Example: after 01-Materialize-A, [06-Flag-Blank-Names.dsworkflow](examples/06-Flag-Blank-Names.dsworkflow) produces a mask with zero matching rows in the included two non-blank names. Test actual missing-value rules on your own authorized Store.

#### Fill down or up from neighbouring rows — Planned {#task-fill-missing}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Fill Down / Fill Up](#feature-fill).

#### Convert text to numbers — Pending UI audit {#task-parse-number}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc), [Replace Text](#feature-replace-text), [Additional text, numeric and date helpers](#feature-helpers).

#### Handle failed conversions — Pending UI audit {#task-conversion-errors}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc), [Describe Column](#feature-describe).

#### Convert to text or Boolean — Pending UI audit {#task-convert}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc).

### Dates

#### Normalize mixed date formats — Pending UI audit {#task-mixed-dates}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Normalize Date and Time](#feature-normalize).

#### Resolve day/month ambiguity — Pending UI audit {#task-day-month}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Normalize Date and Time](#feature-normalize).

#### Parse a known date format — Pending UI audit {#task-known-format}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Normalize Date and Time](#feature-normalize).

#### Convert Excel serial dates — Pending UI audit {#task-excel-date}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Normalize Date and Time](#feature-normalize).

#### Find dates that did not parse — Pending UI audit {#task-bad-dates}

Create Filter Mask can test reserved exception codes in an already registered column; the date normalization procedure is still pending. The complete end-to-end task remains pending. Related feature pages: [Create Filter Mask](#feature-mask), [Normalize Date and Time](#feature-normalize).

#### Extract year, month or day — Pending UI audit {#task-date-parts}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc), [Normalize Date and Time](#feature-normalize).

#### Add days or calculate days between dates — Pending UI audit {#task-date-days}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc), [Normalize Date and Time](#feature-normalize).

#### Add months or years; calculate week of year — Planned {#task-date-months}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Additional text, numeric and date helpers](#feature-helpers).

#### Convert time zones — Not supported {#task-timezone}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Normalize Date and Time](#feature-normalize).

### Row tasks

#### Filter rows on a condition — Supported {#task-filter-rows}

Create a [Filter Mask](#feature-mask) for the condition. In [Filter & Build CSV](#feature-build-csv), choose selected materialized columns and Apply a filter mask, or All original source columns (one mask required). Select that MASK; run and inspect counts, output and Receipt. For original-source filtering, confirm the source has not changed since materialization.

#### Combine AND, OR and NOT conditions — Supported {#task-compound}

Create one mask per condition using [Create Filter Mask](#feature-mask). In [Combine Filter Masks](#feature-combine-masks), choose the same Store, order two to 32 masks and specify a binary operator between each. Inspect the fully parenthesized left-to-right expression. For a single complement, choose NOT. Set an output alias and execute explicitly; verify the original input masks and the new result in Preview Result and inspect the Receipt. This task creates a selection only; apply it in Filter & Build CSV to export selected rows.

#### Keep rows matching a list — Supported {#task-in-list}

Create one equality mask per value. Use [Combine Filter Masks](#feature-combine-masks) to OR up to 32 operand positions in one Work Order (or compose additional Work Orders). Apply the final combined mask in [Filter & Build CSV](#feature-build-csv).

#### Remove blank rows from an export — Supported {#task-drop-blank}

Use [Create Filter Mask](#feature-mask) Blank mode, Is not empty, on the required column. Select that mask in [Filter & Build CSV](#feature-build-csv) and execute. The original data remains unchanged.

#### Add a row index — Pending UI audit {#task-index}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc).

#### Keep the first N original rows — Pending UI audit {#task-first-n}

Create Filter Mask can evaluate a materialized column; the required calculated-column operation remains pending. The complete end-to-end task remains pending. Related feature pages: [Create Calculated Column](#feature-calc), [Create Filter Mask](#feature-mask), [Filter & Build CSV](#feature-build-csv).

#### Find duplicate values — Pending UI audit {#task-duplicates-find}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Frequency Distributions](#feature-frequency), [Describe Column](#feature-describe), [Remove Duplicate Rows](#feature-dedup).

#### Remove duplicate rows (deduplicate / distinct) — Planned {#task-duplicates-remove}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Remove Duplicate Rows](#feature-dedup).

#### Sort rows — Supported {#task-sort-rows}

Materialize only the required sort keys. Open [Sort & Build CSV](#feature-sort), choose the current Store, select one to three distinct materialized columns in priority order, assign ASC or DESC to each, name the output CSV and execute. Every original column and row is written; inspect the Receipt and Preview Result. Materialize the newly sorted CSV as a new Store to continue in sorted order. [Runnable example](examples/10-Compound-Materialize-and-Sort.dsworkflow).

### Derived columns and grouped summaries

#### Calculate a column from other columns — Pending UI audit {#task-calculate}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc).

#### Create if/then categories — Pending UI audit {#task-conditional}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc).

#### Bin numbers into ranges — Pending UI audit {#task-bin}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create Calculated Column](#feature-calc), [Frequency Distributions](#feature-frequency).

#### Count rows by category — Pending UI audit {#task-count-group}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Frequency Distributions](#feature-frequency).

#### Summarize statistics by group — Pending UI audit {#task-summary-group}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Grouped Describe Column](#feature-grouped), [Group-wise DS-CALC](#feature-group-calc).

#### Calculate share or rank within a group — Planned {#task-within-group}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Group-wise DS-CALC](#feature-group-calc).

#### Running totals and previous-row changes — Planned {#task-running}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Sequential DS-CALC](#feature-sequence).

### Combining and reshaping

#### Stack / append files with the same columns — Pending UI audit {#task-stack}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Combine CSV Files](#feature-combine-files).

#### Split a large CSV into row chunks — Pending UI audit {#task-split-large}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Split CSV Files](#feature-split-files).

#### Look up one value from another table — Pending UI audit {#task-lookup}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Replace Values](#feature-replace-values), [Vector Joins](#feature-joins).

#### Join / merge tables on a key — Planned {#task-join}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Vector Joins](#feature-joins).

#### Unpivot wide to long — Planned {#task-wide-long}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Unpivot](#feature-unpivot).

#### Pivot long to wide — Planned {#task-long-wide}

This task is not a supported documented operation for this edition. Do not invent a Work Order or executable syntax. Related feature pages: [Pivot](#feature-pivot).

### Export the result

#### Write a cleaned CSV — Supported {#task-export-csv}

Open [Filter & Build CSV](#feature-build-csv) for a current Store. Choose 1–32 materialized columns in order with all rows or one compatible MASK, or All original source columns with one required individual/combined MASK. Enter an ordinary CSV filename, review the workflow, run, and inspect the published CSV and Receipt.

#### Keep a reproducible record of every operation — Supported {#task-keep-record}

Use the current [Data governance](#governance) and [Run Workflow](#workflow-language-first) chapters for the applicable review, authorization and retained evidence. Related feature pages: [Run Workflow (DS-WORKFLOW)](#feature-workflow).

### Governance

#### Certify a Personal Suitcase — Supported {#task-certify-personal}

Select and certify the intended local Personal Suitcase using the current [Data governance](#governance) instructions. Open the newly retained Certificate HTML and inspect its Data Sculptor Build Details section; the same current build snapshot is available from More → Data Sculptor Build Details → Download HTML. Preserve the original Certificate and linked Receipts. Related feature pages: [Personal Suitcase certification](#feature-personal-certification) and [Data Sculptor Build Details](#build-details).

#### Export a full-width data dictionary — Pending UI audit {#task-export-dictionary}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create/Edit Data Dictionary](#feature-data-dictionary), [Inspect Source Headers (Data Dictionary)](#feature-header-inventory).

#### Import and version a data dictionary — Pending UI audit {#task-import-dictionary}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Create/Edit Data Dictionary](#feature-data-dictionary).

#### Trace a governed operation to its Certificate — Supported {#task-audit-receipt}

Use the current [Data governance](#governance) and [Run Workflow](#workflow-language-first) chapters for the applicable review, authorization and retained evidence. Related feature pages: [Certificate-linked Receipt evidence](#feature-receipt-evidence), [Personal Suitcase certification](#feature-personal-certification).

#### Generate file fingerprints for a Personal Suitcase — Pending UI audit {#task-fingerprint-files}

The Fingerprint Files (SHA-256) label is under Data Preparation (CSV) → Data Management, disabled pending its UI audit. Its internal identifier DS-FINGERPRINT is unchanged. The complete task procedure and workflow example await review; do not infer syntax or parameters. Related feature page: [Fingerprint Files (SHA-256)](#feature-fingerprint).

#### Generate a standalone Data Story — Partial {#task-generate-datastory}

Use the current [Data governance](#governance) and [Run Workflow](#workflow-language-first) chapters for the applicable review, authorization and retained evidence. Related feature pages: [Data Story (DS-DATASTORY)](#feature-datastory).

#### Institutional knowledge transfer — receive and continue a Personal Suitcase — Partial {#task-handover-personal-suitcase}

Use the current [Data governance](#governance) and [Run Workflow](#workflow-language-first) chapters for the applicable review, authorization and retained evidence. Related feature pages: [Data Story (DS-DATASTORY)](#feature-datastory), [Personal Suitcase certification](#feature-personal-certification), [Certificate-linked Receipt evidence](#feature-receipt-evidence).

#### Regulated evidence review — prepare and inspect retained project evidence — Partial {#task-review-regulated-evidence}

Use the current [Data governance](#governance) and [Run Workflow](#workflow-language-first) chapters for the applicable review, authorization and retained evidence. Related feature pages: [Data Story (DS-DATASTORY)](#feature-datastory), [Certificate-linked Receipt evidence](#feature-receipt-evidence), [Personal Suitcase certification](#feature-personal-certification).

#### Personal knowledge retention — return to a project after a year — Partial {#task-reorient-project}

Use the current [Data governance](#governance) and [Run Workflow](#workflow-language-first) chapters for the applicable review, authorization and retained evidence. Related feature pages: [Data Story (DS-DATASTORY)](#feature-datastory), [Personal Suitcase certification](#feature-personal-certification), [Certificate-linked Receipt evidence](#feature-receipt-evidence).

#### Annotate and publish a searchable Suitcase directory — Supported {#task-annotate-directory}

Use the current [Data governance](#governance) and [Run Workflow](#workflow-language-first) chapters for the applicable review, authorization and retained evidence. Related feature pages: [Directory (DS-DIRECTORY)](#feature-directory).

### Data management

#### Convert TSV into governed CSV — Pending UI audit {#task-import-tsv}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Convert to CSV — TSV](#feature-import-tsv).

#### Convert JSON and JSON Lines into governed CSV — Pending UI audit {#task-import-json}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Convert to CSV — JSON / JSON Lines](#feature-import-json).

#### Convert selected Parquet columns into governed CSV — Pending UI audit {#task-import-parquet}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Convert to CSV — Parquet](#feature-import-parquet).

#### Convert a hierarchical JSON, JSON Lines or Parquet tree into governed CSV — Pending UI audit {#task-import-hierarchy}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Convert to CSV — Automatic Hierarchy](#feature-import-hierarchy).

### Transformations

#### Expand selected vector elements into new columns — Pending UI audit {#task-expand-vector}

The complete task procedure and its workflow example are awaiting review. Do not infer syntax or parameters from the task name. Related feature pages: [Expand Vector into Columns](#feature-expand-vector).

## Feature Dictionary — Work Order pages {#features}

Each pending feature below has its own named documentation page and a dedicated PDF page. Pending UI audit refers to the unfinished interaction/documentation review; the manual navigation label is disabled until qualified, without removing the old implementation. Planned capabilities remain distinct.

### Filtering & Output

#### Select Source and Materialize Columns — Supported {#feature-materialize}

**Supported — reference interaction qualified in Build 71**

**Purpose:** Select original source columns and create a governed column Store without changing the CSV or the rows. Start an analysis with only the data fields you need.

**Usage Notes** (identical to the screen)

Selected columns are stored independently so that subsequent analytical operations can access only the columns they need, reducing unnecessary data reads and memory requirements.

All data rows and their original row identities are preserved. The source CSV remains unchanged. Materialization does not filter rows or transform values.

**Inputs and configuration:** A currently certified Personal Suitcase, one eligible UTF-8 CSV file, a Work Order Name (defaults to the feature name; editable), a Store Alias (initially the filename; an existing registered source can bind its Store alias), 1–32 original header positions, optional Comments. No column-header renaming here; the separate Data Dictionary feature awaits audit.

**Manual procedure**

1. In the left pane expand Data Preparation (CSV) → Filtering & Output → Select Source and Materialize Columns. No new Master Work Order or Add Work Order dialog is needed.
2. Choose the Source CSV. Wait for header and Store inspection; use Inspect Headers if offered. Review the Store Alias, including an inherited read-only alias if present.
3. Select columns by checkbox, inclusive 1-based positions or ranges (e.g. 1-3, 12), or case-insensitive Filter column header names. Select Matching and Deselect Matching operate across all matching pages; Selected only and page navigation do not discard selections. Clear Selection clears the entire selection. Select All is available only when the entire source fits the limit. Up to 32 columns can be materialized per Work Order; neither a bulk action nor a range silently truncates. Invalid, reversed, duplicate-overlap or out-of-bounds input must be reviewed; overlaps are deduplicated in original order, invalid ranges block action.
4. Review read-only Usage Notes; optionally enter Comments and adjust the name. Check Configuration valid. View Workflow opens a read-only syntax-highlighted definition; Copy Workflow or Export Workflow saves reusable text without materializing. A valid unexecuted draft is not evidence of processing.
5. Choose Materialize Selected Columns only when ready to execute. A successfully committed operation retains its individual Receipt; inspect Preview Result, then use the teal left-arrow Return to Work Order; review the Directory and Store artifacts. Changes after execution may describe a new configuration and must not be mistaken for the previous receipt.

**Outputs and provenance:** Registered Store map, selected independently stored column files, retained original row identities (SRID), Work Order and success Receipt linked to the current Certificate as applicable. Retain originals; inspect outputs, source identity and Receipt rather than relying on a validated configuration. Repeated materialization uses native governed registration and safe reuse; do not assume a second Store with a conflicting alias.

**Syntax / example:** DS-WORKFLOW 1.0 declares the Work Order directly, without a Master Work Order wrapper. It explicitly specifies SOURCE, STORE AS, KEEP COLUMN ordinal AS original header, and MATERIALIZE. Review the complete example in [Technical Reference](#language).

**Primary example:** Statistics Canada crime CSV 35100178.csv, the 29,014,718-row, 16-column research dataset (7,250,808,204 bytes in the recorded benchmark snapshot). Choose positions 1 REF_DATE, 2 GEO and 12 VALUE after verifying the actual header sequence. [Materialize-Statistics-Canada.dsworkflow](examples/Materialize-Statistics-Canada.dsworkflow). The full dataset is not bundled. The definition is parser/serializer-validated; its 29-million-row execution has not been rerun for this documentation edition.

**Troubleshooting:** Missing or ineligible CSV, invalid headers, changed inputs, unresolved Store alias, or an invalid or over-limit selection must be resolved before running. Use the actual validation and runtime diagnostics; preserve evidence and review your inputs. Do not overwrite files or silently substitute different columns.


#### Sort & Build CSV — Supported {#feature-sort}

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

**Workflow:** [Technical Reference](#language); [10-Compound-Materialize-and-Sort.dsworkflow](examples/10-Compound-Materialize-and-Sort.dsworkflow). Use the exact logical Store and materialized aliases. Full-width output is mandatory; no mask, row subset, projection, numeric/date sort, persistent sort index or extra SRID is supported by this operation.

#### Create Filter Mask — Supported {#feature-mask}

**Supported — direct Work Order interaction qualified in Build 72**

**Purpose:** Identify the rows that satisfy one condition so the selection can be reused, without changing the original column, source CSV, row count or row identities. Create Filter Mask replaces the retired Filter as Text editor. Use Text for text comparisons and Blank for Is empty or Is not empty.

**Usage Notes** (shared screen text; the last note is mode-specific)

Filter masks identify rows that satisfy a specified condition, allowing the same selection to be reused in subsequent analytical operations.

A filter mask does not delete rows, change column values or modify the original source. It remains associated with the Store and its original row identities.

The final Usage Note changes with Comparison Mode: text explains case sensitivity and boundary whitespace; numeric and date/time explain inclusive Between and valid comparison values; Blank explains empty/blank and whitespace; Exception explains reserved codes.

**Inputs and configuration (Column condition):** Certified Personal Suitcase; a registered Store and one materialized Source Column; editable Work Order Name (default Create Filter Mask); Comparison Mode and Operator; required comparison value(s), case sensitivity or exception-code selection where applicable; Whitespace Policy; editable Mask Alias (default source column alias + _Mask); optional Comments. Mask aliases cannot conflict with columns or reserved RID. An existing mask alias is clearly indicated: direct execution asks permission to create a new version without overwriting prior history; cancel leaves existing artifacts unchanged.

**Manual procedure**

1. Under Data Preparation (CSV) → Filtering & Output open Create Filter Mask. Select the Store and Mask Method: Column condition (default). Select the Source Column. If the source has not been materialized, use Select Source and Materialize Columns first.
2. Select Text, Numeric, Date and Time, Blank, or Exception and the appropriate Operator. Enter required comparison values, select Case sensitive for text when necessary, or select one or more reserved exception codes for Exception. Between includes both endpoints. Choose Preserve, Trim leading, Trim trailing or Trim both for boundary whitespace. Date/time inputs use canonical YYYY.MM.DD.HH.mm.ss.SSS; the optional date shortcut with Equals changes to a whole-day inclusive range. Confirm literal and whitespace choices; do not assume arbitrary source dates have been normalized.
3. Review the editable Mask Alias and any collision warning. Review Usage Notes; optionally enter Comments. When Configuration valid, View Workflow and Copy Workflow or Export Workflow author a reusable definition without execution.
4. Select Create Filter Mask to run explicitly. Review any existing-alias confirmation. Execution displays elapsed time and actual measured progress where available; an unknown total uses an indeterminate bar. Completion reports matched rows / total rows and the committed Receipt.
5. Select Preview Result to inspect the original Source Column beside its mask (1 matches, 0 does not), with original Row Number. The preview is read-only, limited/paged, and initially has no filters applied. Return to Work Order (teal, left arrow) restores the editor and previous execution evidence. A later configuration edit does not change that result; an unavailable or superseded exact artifact cannot be silently replaced by a newer one.

**Outputs and provenance:** One governed row-aligned MASK in the same Store, updated Store map and individual successful Receipt. No source values or rows are removed or altered. A mask is not a filtered CSV or a column transformation. Use the separate qualified Combine Filter Masks feature for more than one condition; Build CSV can consume the resulting mask. Validate the comparison and match counts against the actual data.

**Workflow syntax / examples:** The same qualified operation is available through a .dsworkflow. [04-Create-Filter-Mask.dsworkflow](examples/04-Create-Filter-Mask.dsworkflow) selects Alpha from the already materialized Example_A.csv Store. [05-Compound-Materialize-and-Mask.dsworkflow](examples/05-Compound-Materialize-and-Mask.dsworkflow) creates that Store and mask in order from the small included source, without needing pre-existing governed columns. See [Technical Reference](#language) for exact syntax, supported operators and constraints. The standalone workflow must follow materialization when its input is not yet available.

**Random sample — qualified in Build 80; unchanged in Build 82**

1. Open Create Filter Mask, select a registered Store, then choose Random sample under Mask Method. No Source Column, comparison, operator, or whitespace settings are required. Available rows shows the governed SRID population (excludes the CSV header).
2. Enter Sample Size (rows), an exact positive whole number no greater than the available rows, and Random Seed, a required nonblank single-line text value of at most 256 UTF-8 bytes (no controls). Seed text is case-sensitive and surrounding spaces are significant; no normalization or trimming is applied to valid seeds. Choose a Mask Alias (default Random_Sample_Mask), optional Comments, and use View Workflow or Export Workflow before running.
3. Create Filter Mask. The mask selects exactly the requested count of unique original row positions, without replacement; duplicate *data values* can still exist at different positions. The output is an ordinary row-aligned MASK: 1 for selected rows, 0 otherwise. Preview Result shows original Row Number and the mask. Combine Filter Masks and Build CSV accept it like any other compatible mask.
4. Reuse the exact seed, unchanged ordered Store population and DS_SAMPLE_V1 algorithm to reproduce the same positions. With a fixed seed and population, a larger sample contains every selected position from a smaller sample. A different seed is not a guarantee of a different set (especially for tiny populations or full samples). Sampling the entire population produces all ones.

**Implementation and limits:** DS_SAMPLE_V1 uses SHA-256 of the exact UTF-8 seed text (first eight digest bytes, little-endian u64), SplitMix64 with unbiased rejection for the bounded draw, and partial Fisher–Yates over distinct zero-based positions. For each of the first k positions, swap with a uniformly drawn position from the remaining suffix. Sort the selected prefix and stream mask values in original order. The temporary u32 population vector uses approximately 4 bytes per row (about 111 MiB for 29 million rows); no shuffled SRID is saved.

**Theoretical row-count ceiling:** The algorithm permits any positive sample size k up to the ordered Store population N, but this implementation holds all N row indices in one contiguous Rust `Vec<u32>`. Rust limits a vector allocation to `isize::MAX` bytes (2,147,483,647 bytes on the current wasm32 target), so the theoretical allocation ceiling is floor(2,147,483,647 / 4) = **536,870,911 population rows**. The maximum possible sample size is consequently also 536,870,911 rows, provided that the Store contains that many rows and allocation succeeds.

**Configuration versus usable capacity:** The unchanged Build 86 configuration validator separately accepts up to 1,073,741,823 population positions; this is a validation bound, not an executable capacity claim. Actual browser/WASM memory and other resource constraints can reduce the usable population below the theoretical vector ceiling; even a small sample needs the full population vector. Allocation exhaustion or an oversized vector is refused.

**Boundary verification (not a benchmark):** The exact banked Build 80 WASM rejected 536,870,912 and 1,073,741,823 positions before memory growth, and rejected 1,073,741,824 at the configuration gate. These boundary refusal checks establish neither performance nor successful maximum-size allocation. See the [Rust vector allocation contract](https://doc.rust-lang.org/std/vec/).

**Governance and verification:** Existing Store/SRID validations and MASK byte/count readback remain in force. Seed hashing is not source binding; no original CSV is hashed or read to generate a random mask. The analyst is responsible for the unchanged source. Work Order and Receipt retain the exact seed, size, algorithm version and kernel fingerprint; the Receipt reconciles matched and excluded rows. This feature passed Build 80 automated browser acceptance and the independent 29,014,718-row / 1,000-selection kernel correctness check; no performance benchmark or standalone Linux/WSL 2 qualification is claimed.

**Workflow:** [09-Compound-Materialize-and-Random-Sample.dsworkflow](examples/09-Compound-Materialize-and-Random-Sample.dsworkflow) creates a Store and samples one row without a column dependency. The statement within a USE STORE block is:

```text
SAMPLE ROWS 1000 SEED 'PublicSafety2026' USING 'DS_SAMPLE_V1' AS 'Random_Sample_Mask';
```

Use an existing declared Store or one produced earlier in the workflow. Never add FILTER COLUMN or WHITESPACE to this method. The seed is recorded in the Work Order and Receipt, so do not use a password or other secret. Double single quotes to embed an apostrophe.

**Troubleshooting:** Missing Store/column, wrong execution order, invalid literal or reversed range, missing exception-code selection, conflicting alias, changed input or failed authorization must be resolved. Review the exact diagnostic and independent Receipt; never infer dependencies or replace an unavailable artifact.

#### Combine Filter Masks — Supported {#feature-combine-masks}

**Supported — direct editor introduced in Build 75; 32-operand limit qualified in Build 79**

**Purpose:** Combine existing masks into one reusable row-aligned selection.

**Usage Notes** (identical to the screen)

Choose two to 32 masks from the same Store, or select NOT for one mask. The expression is evaluated from left to right as shown. Moving a mask changes its position; operators remain between positions.

AND requires both sides, OR at least one, XOR exactly one of the two sides, AND NOT the left side but not the right. NOT complements every bit, including prior invalid nonmatches.

Creates one reusable governed MASK. No intermediate MASKs are saved; original rows, masks, and Store lineage are preserved.

**Inputs:** Certified Suitcase; 2–32 current MASK operand positions in the same Store/SRID lineage (repeated aliases count), or one for NOT; name, alias and optional comments.

**Manual procedure**

1. Open Data Preparation (CSV) → Filtering & Output → Combine Filter Masks. Choose Store and Composition.
2. Select masks; Add Mask up to 32. Choose AND, OR, AND NOT or XOR. Use arrows to move masks and × to remove (minimum two). Operators stay in position. Check Logical Expression: left-to-right grouping, not conventional operator precedence.
3. Review Mask Alias and version warning; edit name/comments as needed. When Configuration valid, View, Copy or Export Workflow without writing analytical artifacts.
4. Select Combine Filter Masks. Confirm an existing-alias version only if intended; cancellation retains history. Review progress, elapsed time, matched/total rows and Receipt.
5. Preview Result shows ordered inputs, output and Row Number. Return to Work Order retains draft and Receipt. Stale identities are refused, never substituted.

**Outputs and limits:** One MASK, Store successor map, Work Order registry map and Receipt recording all physical input versions in order. The existing bounded-window Rust Boolean kernel is reused. No saved intermediate MASK. For more complex logic, use additional named Work Orders with explicit aliases and Receipts; no arbitrary nesting or more than 32 operands.

**Workflow:** [Technical Reference](#language); [07-Compound-Combine-Five-Masks.dsworkflow](examples/07-Compound-Combine-Five-Masks.dsworkflow). Use Run Workflow for imports; the legacy tree displays chains read-only. Expanded syntax requires Build 75 for up to five operands and Build 79 for six to 32; unary/binary remain valid. No row export.

**Troubleshooting:** Check aliases, lineage, ordered operators, conflicts, authorization and Receipt. NOT inverts bits, including invalid nonmatches; do not infer that invalid data is valid.

#### Filter & Build CSV — Supported {#feature-build-csv}

**Supported — Build 79 direct editor qualified**

**Purpose:** Reconstruct an ordinary UTF-8 CSV from selected materialized columns, optionally filtering rows, or stream matching records of the original source while retaining all original columns.

**Usage Notes** (identical to the screen)

Choose 1–32 materialized columns (aliases in selected order), or all original source columns (original headers and order) with one required mask. Source CSV unchanged since materialization is the analyst’s responsibility.

Use Combine Filter Masks first for multiple conditions. Creates a new verified UTF-8 CSV in the active Suitcase without changing the source, Store or masks. An existing filename is never overwritten.

**Inputs:** Certified Suitcase, current Store, either 1–32 materialized column aliases or all original source columns, row selection, ordinary CSV filename, editable Work Order Name and optional comments. Full-width mode requires the original source CSV and one compatible existing MASK; it does not consume derived columns.

**Manual procedure**

1. Open Data Preparation (CSV) → Filtering & Output → Filter & Build CSV. Choose the Store.
2. Choose Selected materialized columns (up to 32) or All original source columns. For selected columns, search, choose up to 32 and reorder; Select All Matching is disabled if it would exceed the limit. In full-width mode, the selection and ordering controls are hidden.
3. For selected columns, choose All rows or Apply a filter mask. For all original source columns, select one compatible MASK; the Row Selection control is hidden and no unfiltered file-copy mode exists. A mask can be individual or combined; no Boolean expression builder is provided here.
4. Enter an ordinary .csv filename. View Workflow, Copy or Export Workflow without execution. Select Filter & Build CSV to execute; inspect progress, actual published filename, examined/exported/excluded rows, output bytes and Receipt.
5. Preview Result displays actual CSV text (up to the first 64 KiB); truncated previews may end mid-record. Stale or changed files are refused. Close returns to the editor. Inspect the full file through Show Suitcase (More).

**Outputs and limits:** Selected-column mode reconstructs a verified UTF-8 CSV (BOM), with aliases as headers, maximum 32 columns. Full-width mode streams the original CSV, preserving the exact header, original order, BOM if present, quoting, line endings and matching logical records, up to 16,384 source columns, without additional materialization. It validates source headers, record widths, UTF-8, SRID/MASK row counts and output readback. The analyst must ensure the original source has not changed since materialization; there is no source SHA-256 binding or fingerprint pass, and equal row counts and headers cannot detect reordered/edited records. Fingerprint Files (SHA-256) is a separate pending feature. Source, Store and masks remain unmodified. Filename collisions are versioned; zero matches export only the header. Receipt records output mode, original source identity/width when applicable, physical inputs, row counts, actual filename and byte reconciliation. Separate materialization creates a new governed Store. Horizontal CSV merging remains planned. Random sampling masks are now supported in Build 82 and can be used like other compatible masks.

**Workflow:** [Technical Reference](#language); [08-Compound-Masks-and-Build-CSV.dsworkflow](examples/08-Compound-Masks-and-Build-CSV.dsworkflow). Omitting APPLY MASKS exports all rows only with selected columns. KEEP ALL SOURCE COLUMNS; requires exactly one existing MASK alias after APPLY MASKS. Build 79 refuses multi-mask or NOT expressions for new/imported Build CSV workflows. Use Combine Filter Masks first; historical Work Orders/Receipts remain inspectable. Other features' historical mask syntax is unchanged.

**Troubleshooting:** Select a compatible current mask; use 1–32 distinct existing columns or all original source columns. Confirm the original source is unchanged before running full-width mode. Unknown or stale inputs, invalid filenames and unsafe publication conditions are refused. Never assume a proposed workflow executed: check the actual CSV and Receipt.

### Transformations

#### Normalize Date and Time — Pending UI audit {#feature-normalize}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Trim Whitespace — Pending UI audit {#feature-trim}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Replace Values — Pending UI audit {#feature-replace-values}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Replace Text — Pending UI audit {#feature-replace-text}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Change Letter Case — Pending UI audit {#feature-letter-case}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Merge Columns — Pending UI audit {#feature-merge-columns}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Split Columns — Pending UI audit {#feature-split-columns}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Expand Vector into Columns — Pending UI audit {#feature-expand-vector}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Create Calculated Column — Pending UI audit {#feature-calc}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


### Data Management

#### Create/Edit Data Dictionary — Pending UI audit {#feature-data-dictionary}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Inspect Source Headers (Data Dictionary) — Pending UI audit {#feature-header-inventory}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Preview Data — Pending UI audit {#feature-preview}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Fingerprint Files (SHA-256) — Pending UI audit {#feature-fingerprint}

**Pending UI audit**

**Navigation:** Data Preparation (CSV) → Data Management → Fingerprint Files (SHA-256), after Preview Data. Formerly DS-FINGERPRINT under Filtering & Output; the internal DS-FINGERPRINT identifier and SHA-256 implementation remain unchanged. The label is disabled before and after certification until its UI audit is complete.

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


### CSV Utilities

#### Validate UTF-8 CSV Source — Pending UI audit {#feature-validate-utf8}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Split CSV Files — Pending UI audit {#feature-split-files}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Combine CSV Files — Pending UI audit {#feature-combine-files}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Windows-1252 CSV to UTF-8 — Planned {#feature-convert-windows1252}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


### Import & Conversion

#### Convert to CSV — TSV — Pending UI audit {#feature-import-tsv}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Convert to CSV — JSON / JSON Lines — Pending UI audit {#feature-import-json}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Convert to CSV — Parquet — Pending UI audit {#feature-import-parquet}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Convert to CSV — Automatic Hierarchy — Pending UI audit {#feature-import-hierarchy}

**Pending UI audit**

This feature / utility is awaiting review under the new Data Sculptor interaction model. Its existing legacy implementation has not been removed; this status concerns the documentation and UI audit, not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


### Profiles

#### Frequency Distributions — Pending UI audit {#feature-frequency}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Describe Column — Pending UI audit {#feature-describe}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


#### Grouped Describe Column — Pending UI audit {#feature-grouped}

**Pending UI audit**

This Work Order is awaiting review under the new Data Sculptor interaction model. Its manual navigation label is disabled while the UI audit is pending. The existing legacy implementation has not been removed; this status is not an assurance of availability or analytical correctness.

**To be finalized** — purpose and Usage Notes; required inputs and configuration; expected behaviour, limits and outputs; governed evidence; GUI instructions; workflow support (or explicit GUI-only status); validated example and common errors.

**AI authoring guidance:** Do not infer configuration parameters or generate executable instructions for this feature from this placeholder. Ask the analyst to wait for the qualified feature page. No example is published for this feature in this edition.


### Workflow & governance

#### Run Workflow (DS-WORKFLOW) — Supported {#feature-workflow}

See [Run Workflow and composition](#workflow-language-first) and [Technical Reference](#language). Supports ordered compound files and multiple files, not arbitrary unattended orchestration. Import, inspect and export are separate from execution.

#### Personal Suitcase certification — Supported {#feature-personal-certification}

See [Certification and Suitcase custody](#certification-ui-refinement). The user must explicitly authorize a local folder and retain a Certificate. Identity is self-declared, not authentication. Build 86 Certificates use canonical Format 6 with certifier-scoped filenames, immutable Build Details v2 and Environment v2; the downloadable More report uses the same structured Build Details presentation. Use a fresh Suitcase and a stable 8–30 ASCII alphanumeric Certifier ID; older governed evidence remains separate and unchanged. Never replace an old Certificate with the current report. A prior Certificate does not grant new execution authority. See [Data Sculptor Build Details](#build-details).

#### Certificate-linked Receipt evidence — Supported {#feature-receipt-evidence}

See [Evidence and review](#receipt-evidence-guide). Retain current and historical evidence; a plan is not a Receipt.

#### Directory (DS-DIRECTORY) — Supported {#feature-directory}

Directory is the governed catalogue of observed Suitcase artifacts and annotations. Inspect the refreshed Directory after execution. It is distinct from the physical Show Suitcase pane; detailed feature UI and annotation procedures may be reviewed later.

#### Data Story (DS-DATASTORY) — Partial {#feature-datastory}

Data Story is a governed evidence report built from retained local artifacts. It aids independent review, not proof of scientific validity or a compliance certification. Detailed feature UI may be reviewed later.

### Planned capabilities

#### Remove Duplicate Rows — Planned {#feature-dedup}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Vector Joins — Planned {#feature-joins}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Fill Down / Fill Up — Planned {#feature-fill}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Group-wise DS-CALC — Planned {#feature-group-calc}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Sequential DS-CALC — Planned {#feature-sequence}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Pivot — Planned {#feature-pivot}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Unpivot — Planned {#feature-unpivot}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Pattern-based text transformations — Planned {#feature-patterns}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Rename an existing column — Planned {#feature-rename}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### Additional text, numeric and date helpers — Planned {#feature-helpers}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


#### DS-DASH — standalone HTML snapshots — Planned {#feature-dashboard}

**Planned — not available.** No executable syntax, example, implementation or release timing is asserted. Do not invent commands for this capability.


## Technical Reference {#language}

### Build 86 executable contract — DS-WORKFLOW 1.0

DS-WORKFLOW is the complete .dsworkflow file; DS-STEPS describes the operation statements within it; DS-CALC is a distinct calculation language whose feature contract is awaiting audit. This edition authorizes documentation-based workflow examples for materialization, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV. The native parser still supports existing qualified legacy operations; this document intentionally withholds their commands and examples until their individual review. Do not use placeholder headings as executable commands.

Use UTF-8 plain text, beginning with DS-WORKFLOW 1.0; then WORKFLOW followed by a single-quoted name and semicolon. Declare each external input as REQUIRES FILE or REQUIRES STORE with its exact local logical identity and a semicolon. Then write named WORK ORDER blocks, in execution order, each with an optional brace-delimited comment and one existing operation. End with SUITCASE CERTIFICATION; BEGIN, PURPOSE (at least 10 characters), CERTIFIER ID (8–30 ASCII letters or digits, exact case retained), optional PROJECT ID, and END;. Double embedded single quotes; double closing braces within comments. PURPOSE alone supports multiline quoted text. No absolute paths, shell commands, hosted execution or invented operations. The combined workflow is limited to 1 MiB UTF-8. Unknown format versions are refused. Import only syntactically valid authored instructions under the current rules; old governed evidence is not migrated or reused. New manual exports use 1.0. Use the actual parser and runtime checks.

### Workflow preservation and receipt linkage

**Authored definition:** Human or AI authored, ordered Work Orders and certification intent. Do not assign a run UUID, execution timestamp, certificate hash, execution evidence or embedded ZIP. Manual View/Copy/Export is authoring only. The optional supporting ZIP is selected through Suitcase certification, not imported from the definition.

**Execution snapshot:** Immediately before analytical dispatch, Data Sculptor verifies the active Suitcase Certificate and optional governed ZIP, assigns a fresh Workflow Run ID (UUID v4), and writes a new immutable snapshot named PREFIX__YYYYMMDDTHHMMSSmmmZ__UUID.dsworkflow, with PREFIX equal to the uppercase first eight characters of the active Certifier ID in the active Suitcase. The filename's UUID is the WORKFLOW RUN ID; the filename UTC is allocated at workflow preservation, not at certification. The snapshot includes the exact intent and order, actual Suitcase name, Purpose, Certifier ID, optional Project ID, certificate ID and UTC, HTML filename and SHA-256, recorded Build Details, and optional SUPPORTING ZIP FILE with filename, byte count and SHA-256. No ZIP base64, certificate HTML or historical data file contents are embedded. Staging, rename and exact-byte readback must succeed before analytical execution. If preservation fails, no Work Order starts. A snapshot is the approved intent, not evidence of success.

**Readable Build Details:** Generated DS-WORKFLOW 1.0 snapshots retain the versioned Build Details as named statements in a BUILD DETAILS; BEGIN ... END; block. Schema version, build, generated UTC, source revision, architecture, Rust version, target, retained kernel compiler and digest, and dependency versions/licences are separate fields. Earlier executed snapshots are historical records; use a valid authored definition with a current Certifier ID and fresh Suitcase rather than importing old governed evidence for reuse. Draft definitions contain no Build Details.

**Standalone Work Order:** DS-WORK-ORDER 1.0; records the WORKFLOW RUN ID, one-based WORK ORDER POSITION and SUITCASE '.'; followed by the same named WORK ORDER and BEGIN ... END; instructions as the preserved workflow. When physical Store, column or mask bindings, collision-resolved names or other runtime instructions are necessary, RESOLVED EXECUTION; BEGIN ... END; records those separately. Canonical structured arguments use indented OBJECT, ARRAY and FIELD statements. The existing Work Order registry and independent UTC/UUID naming remain authoritative. Historical standalone Work Orders are not rewritten.

**Receipts:** New governed Work Order Receipts use DS-RECEIPT 2.0; with a distinct Receipt ID, UTC and filename. The WORKFLOW section records RUN ID, workflow FILE and SHA256, one-based WORK ORDER POSITION, and WORK ORDER FILE and SHA256. Both hashes are computed over the exact persisted UTF-8 bytes and checked before receipt publication. EXECUTION SUMMARY, SUITCASE CERTIFICATION, SOURCE, VALIDATION, MATERIALIZATION, CREATED ARTIFACTS, EXECUTION ENVIRONMENT, BROWSER-REPORTED METADATA, ENGINE IDENTITIES, PERFORMANCE MEASUREMENTS and operation-specific details retain applicable existing facts. The readable EXECUTION ENVIRONMENT summary uses the same labels and values as the linked Certificate, including the Windows version family when the browser-reported platformVersion supports that interpretation. Its observation UTC is the certification observation time, not a new measurement. BROWSER-REPORTED METADATA retains all original browser observations (including platform, platformVersion, all reported browser brands, architecture, capability values, status and any unavailable reason); ENGINE IDENTITIES retains original engine identity observations separately. Build 86 uses typed Execution Environment v2; the structured original observations and engine identities retain their individual statuses and values, including not-applicable and unavailable facts. Browser-reported metadata is evidence, not independently verified hardware or OS identification. Earlier Receipt evidence belongs to its retained historical Suitcase. Structured observations use indented OBJECT, ARRAY and FIELD statements, preserving status and value, not inline JSON blobs. Embedded apostrophes are doubled; structured audit strings use backslash escapes for JSON string control characters. Existing version-1 Receipt files are preserved separately, not migrated or rewritten. A missing or changed referenced file is not proof of the recorded execution.

**Independent identities:** Certificates, PURP ZIPs, SRIDs, COLs, SMAP versions, individual Work Orders, transactions and Receipts each use the uppercase Certifier namespace in their filename and retain independent native timestamp and UUID semantics; they do not inherit the parent workflow UUID or timestamp. Verify both exact-byte hashes and retain the actual artifacts, not merely the references. Draft or imported historical evidence is not an authorization or result.

**Qualification boundary:** The standalone legacy Split/Combine CSV Files importer uses a separate output-folder and JSON-receipt pathway; it remains pending audit and is not qualified for Build 86 workflow snapshot/Receipt linkage. Use the governed Run Workflow and five supported direct Work Order editors for the qualified Build 86 governance scope.

**Replay:** Importing a previously executed Build 86 workflow is authoring a fresh run; ignore its historical generated identity, certificate reference, ZIP reference and runtime evidence. The current verified DS-Web session controls certification. Import alone creates nothing; a new explicit run creates a new snapshot and independent Receipts. No historical Certificate or ZIP is required merely to import a workflow. If current certification references a supporting ZIP, its exact bytes, size and SHA-256 must verify before dispatch. Source files are never modified merely by import.

**DS-CLI Build 2 candidate (native Linux x86_64):** ds-cli workflow.dsworkflow [optional.zip] runs in the current working directory, the authorized Suitcase; both positional filenames resolve there. The candidate implements only Select Source and Materialize Columns, not the other four qualified Web Work Orders. It automatically issues a fresh canonical Format 5 Certificate with native observations, preserves the executed workflow, executes supported ordered Work Orders and links individual Receipts. It accepts no interactive prompts; progress and outcome are structured JSON events with process exit status. Read-only ds-cli --verify-certificate CERT_FILENAME [EXPECTED_SHA256] verifies retained evidence but never grants authority to execute. Use edition-specific actual metadata, not a Web profile for native code. In the historical Build 85 qualified synthetic round-trip DS-CLI → DS-Web Build 85 → DS-CLI, the Web edition retained the existing SRID, published byte-identical selected COLs with new identities and a successor Store map; native replay independently verified and reused matching columns. All prior evidence and source bytes were preserved. This is a historical Build 85 result, not a Build 86 interoperability claim: DS-CLI Build 2 remains on Format 5 and the older storage model. Do not run it against a Build 86 Suitcase. Only the tested materialization and governance scope is qualified; no standalone bundle is commercially released and WSL 2/DS-PortableWeb are still planned.

### Original source materialization

Use exactly one SOURCE per Work Order, explicit STORE AS, KEEP with distinct one-based COLUMN ordinals AS original header names, then MATERIALIZE. The current UI emits explicit selections for the chosen columns, not column renaming commands. The qualified interaction limit is 32 columns. Use the emitted workflow or the exact structure shown below. REQUIRES names the actual local source file; no hidden implicit parameter or prior Work Order. Use distinct Work Order names and unambiguous Store bindings. If the source already has a Store, review its registered alias and original column positions.

**Statistics Canada example:** [Materialize-Statistics-Canada.dsworkflow](examples/Materialize-Statistics-Canada.dsworkflow). Confirm the source and actual schema; the file is not included. Parser/serializer validation does not prove successful execution on the full dataset.

```text
DS-WORKFLOW 1.0;
WORKFLOW 'Materialize crime reference columns';

REQUIRES FILE '35100178.csv';

WORK ORDER 'Materialize crime reference columns';
{
Select reference date, geography and observation value; preserve all rows.
}
BEGIN
    SOURCE '35100178.csv';
    STORE AS '35100178.csv';
    KEEP
        COLUMN 1 AS 'REF_DATE';
        COLUMN 2 AS 'GEO';
        COLUMN 12 AS 'VALUE';
    MATERIALIZE;
END;

SUITCASE CERTIFICATION;
BEGIN
    PURPOSE 'Demonstrate the documented example on an authorized local Suitcase.';
    CERTIFIER ID 'ExampleAnalyst';
END;
```

### Single files and ordered compound workflows

Try the [example pack](HOW-TO-EXAMPLES.zip) in a new disposable Suitcase, not in a real research workspace. It contains two small synthetic CSVs (Example_A.csv and Example_B.csv), the two independent single-file workflows [01-Materialize-A.dsworkflow](examples/01-Materialize-A.dsworkflow) and [02-Materialize-B.dsworkflow](examples/02-Materialize-B.dsworkflow), a compound definition [03-Compound-Materialization.dsworkflow](examples/03-Compound-Materialization.dsworkflow), and the separate Statistics Canada example. The pack additionally includes three Create Filter Mask workflows, one compound five-mask workflow, compound Filter & Build CSV export, random sample and compound Sort & Build CSV examples described below. The two small CSVs are not Statistics Canada source data.

Open 01 and 02 together and arrange them in that order; or open 03 by itself to execute both Work Orders in order. Do not select all three files simultaneously, since 03 already contains both. Both operations explicitly declare their own inputs and Stores; no dependency on the previous output. Inspect two completed Work Orders and their respective Receipts. The operations were browser-qualified against Build 79. These converted DS-WORKFLOW 1.0 files are parser/serializer validated; Build 86 browser acceptance is pending. Use actual validation and review results each time.

```text
DS-WORKFLOW 1.0;
WORKFLOW 'Data Sculptor Workflow';

REQUIRES FILE 'Example_A.csv';
REQUIRES FILE 'Example_B.csv';

WORK ORDER 'Materialize example A';
BEGIN
    SOURCE 'Example_A.csv';
    STORE AS 'Example_A.csv';
    KEEP
        COLUMN 1 AS 'Name';
        COLUMN 2 AS 'ID';
    MATERIALIZE;
END;

WORK ORDER 'Materialize example B';
BEGIN
    SOURCE 'Example_B.csv';
    STORE AS 'Example_B.csv';
    KEEP
        COLUMN 1 AS 'Name';
        COLUMN 2 AS 'ID';
    MATERIALIZE;
END;

SUITCASE CERTIFICATION;
BEGIN
    PURPOSE 'Demonstrate the documented example on an authorized local Suitcase.';
    CERTIFIER ID 'ExampleAnalyst';
END;
```

The combined export retains explicit execution order and each independently specified Work Order. For dependent operations, explicitly refer to the exact eligible preceding output; do not substitute a custom command, assume output inheritance or invent a flat syntax. Declarations of dependencies, output binding and actual runtime verification control the execution. No automatic resume is supplied.

### Create Filter Mask (one materialized source column)

Use USE STORE with the exact registered Store alias; the FILTER command declares comparison mode, COLUMN and exact source column alias, a supported operator and any required quoted values. AS names the MASK alias. Always state WHITESPACE PRESERVE, LEADING, TRAILING or BOTH explicitly for this edition. CASE SENSITIVE or CASE INSENSITIVE applies only to TEXT. Values are single-quoted, including numbers and canonical date/time literals. BETWEEN requires two quoted endpoints separated by AND, inclusive. BLANK takes no comparison value. EXCEPTION requires one or more distinct quoted reserved codes: UNK, AMB, BLK, TXT. Do not infer missing markers or other meanings from the code labels; verify source provenance.

| Comparison Mode | Supported DS-STEPS operators |
|---|---|
| TEXT | EQUALS, NOT_EQUALS, CONTAINS, NOT_CONTAINS, STARTS_WITH, ENDS_WITH, NOT_STARTS_WITH, NOT_ENDS_WITH |
| NUMERIC | EQUALS, NOT_EQUALS, GREATER_THAN, AT_LEAST, LESS_THAN, AT_MOST, BETWEEN |
| DATETIME | EQUALS, NOT_EQUALS, AFTER, ON_OR_AFTER, BEFORE, ON_OR_BEFORE, BETWEEN |
| BLANK | IS_EMPTY, IS_NOT_EMPTY, IS_BLANK, IS_NOT_BLANK |
| EXCEPTION | IS_CODE |

Filter as Text is retired: do not author or execute the former FILTER AS TEXT operation. Use the documented FILTER TEXT and FILTER BLANK forms in Create Filter Mask instead. The native validator refuses invalid comparison values and reversed ranges. Numeric comparisons require a valid numeric literal; date/time comparisons require canonical dotted YYYY.MM.DD.HH.mm.ss.SSS values. Use explicit case sensitivity and whitespace treatment; an empty text comparison is not a substitute for BLANK. The output is one governed 0/1 mask, not a modified CSV. Use the documented single-column modes to create masks; combine existing masks with the separate COMBINE MASKS command below.

**Standalone example:** [04-Create-Filter-Mask.dsworkflow](examples/04-Create-Filter-Mask.dsworkflow). After 01-Materialize-A, run this in the same disposable certified Suitcase. It expects two rows and one match (Alpha). The external Store is declared in REQUIRES.

```text
DS-WORKFLOW 1.0;
WORKFLOW 'Select Alpha';

REQUIRES STORE 'Example_A.csv';

WORK ORDER 'Select Alpha';
BEGIN
    USE STORE 'Example_A.csv';
    FILTER TEXT COLUMN 'Name' EQUALS 'Alpha'
        CASE INSENSITIVE AS 'Name_Mask' WHITESPACE PRESERVE;
END;

SUITCASE CERTIFICATION;
BEGIN
    PURPOSE 'Demonstrate the documented example on an authorized local Suitcase.';
    CERTIFIER ID 'ExampleAnalyst';
END;
```

**Dependent compound example:** [05-Compound-Materialize-and-Mask.dsworkflow](examples/05-Compound-Materialize-and-Mask.dsworkflow). Alternatively open 01 and 04 together, with 01 first, or run 05 alone in a fresh disposable Suitcase containing Example_A.csv. The REQUIRES manifest declares the external source CSV, not a Store produced by an earlier Work Order. The planner validates the projected Store and column; the mask runs only after the committed materialization exists. Reversing the two files when the Store does not yet exist must be refused. Expect two completed Work Orders, two independent Receipts, and one mask matching Alpha. Verify Preview Result for each Work Order.

```text
DS-WORKFLOW 1.0;
WORKFLOW 'Data Sculptor Workflow';

REQUIRES FILE 'Example_A.csv';

WORK ORDER 'Materialize example A';
BEGIN
    SOURCE 'Example_A.csv';
    STORE AS 'Example_A.csv';
    KEEP
        COLUMN 1 AS 'Name';
        COLUMN 2 AS 'ID';
    MATERIALIZE;
END;

WORK ORDER 'Select Alpha';
BEGIN
    USE STORE 'Example_A.csv';
    FILTER TEXT COLUMN 'Name' EQUALS 'Alpha'
        CASE INSENSITIVE AS 'Name_Mask' WHITESPACE PRESERVE;
END;

SUITCASE CERTIFICATION;
BEGIN
    PURPOSE 'Demonstrate the documented example on an authorized local Suitcase.';
    CERTIFIER ID 'ExampleAnalyst';
END;
```

**Blank example:** [06-Flag-Blank-Names.dsworkflow](examples/06-Flag-Blank-Names.dsworkflow) uses the same registered Store, BLANK mode, IS_BLANK and an independent alias. It yields zero matches on the bundled two non-blank names. Inspect the output rather than assuming that zero matches are a failure.

### Create Filter Mask (reproducible random sample; Build 82)

The random sampling method requires a registered Store, but no source column or comparison. In a complete workflow declare the existing Store in REQUIRES (or materialize it in an earlier Work Order); use DS-WORKFLOW 1.0.

```text
WORK ORDER 'Sample public safety rows';
BEGIN
    USE STORE 'CrimeFixture.csv';
    SAMPLE ROWS 1000 SEED 'PublicSafety2026' USING 'DS_SAMPLE_V1' AS 'Random_Sample_Mask';
END;
```

Replace the example Store alias with the actual registered alias. The sample size must be an integer from 1 through the governed row count. For Build 86, the entire population must also fit the theoretical wasm32 Rust vector ceiling of 536,870,911 rows (4 bytes per position), and available browser memory can impose a lower practical limit. Do not interpret the validator ceiling of 1,073,741,823 as executable capacity. Quote the exact case-sensitive seed (double an embedded apostrophe); no whitespace normalization, column comparison, or WHITESPACE option applies. A fixed seed, unmodified ordered Store population and DS_SAMPLE_V1 yield the same selected positions; a larger sample with the same seed contains the smaller sample's positions. The ordinary row-aligned mask may be combined or used with Build CSV. The governed Work Order and Receipt retain the sample configuration and algorithm identity. No shuffled source-row index or source SHA-256 binding is written. For a runnable compound example, use [09-Compound-Materialize-and-Random-Sample.dsworkflow](examples/09-Compound-Materialize-and-Random-Sample.dsworkflow). See [Create Filter Mask](#feature-mask) for implementation limits and privacy guidance.

### Combine Filter Masks (ordered existing masks)

Use the exact registered Store and current logical MASK aliases. Binary operators are AND, OR, AND_NOT and XOR. The left-hand accumulated result is combined with the next mask. Unary NOT is a separate one-operand operation and is not a binary operator. Alias values are single-quoted; double embedded single quotes. The expanded grammar accepts exactly 2–32 operands, with explicit left-nested parentheses for three or more. No operator precedence inference, right nesting or 33-mask expression is supported.

These are DS-STEPS inside a WORK ORDER BEGIN / END; block (include USE STORE and a complete DS-WORKFLOW 1.0 file); the examples below are alternatives, not a single executable Work Order.

```text
USE STORE 'Example_A.csv';
COMBINE MASKS ('A_Mask' AND 'B_Mask') AS 'Pair_Mask';
COMBINE MASKS (NOT 'D_Mask') AS 'Complement_Mask';
COMBINE MASKS ((('A_Mask' AND 'B_Mask') OR 'C_Mask')
    AND_NOT 'D_Mask') AS 'Four_Mask';
```

**Five-mask compound workflow:** [07-Compound-Combine-Five-Masks.dsworkflow](examples/07-Compound-Combine-Five-Masks.dsworkflow). Open this file alone in a fresh disposable Suitcase with Example_A.csv. The seven Work Orders materialize Name and ID, create A_Mask (Alpha), B_Mask (ID 1), C_Mask (Beta), D_Mask (ID 2), E_Mask (blank Name), and combine them. A_Mask and B_Mask select Alpha; C_Mask and D_Mask select Beta; E_Mask has zero matches. The final expression selects Alpha (1 of 2 rows); expect seven Receipts and six MASK artifacts, no intermediate generated MASKs. Inspect the final Receipt and exact result preview. The final Work Order is:

```text
WORK ORDER 'Combine five masks';
BEGIN
    USE STORE 'Example_A.csv';
    COMBINE MASKS (((('A_Mask' AND 'B_Mask') OR 'C_Mask')
        AND_NOT 'D_Mask') XOR 'E_Mask') AS 'Combined_Mask';
END;
```

REQUIRES declares the external source file; order all mask-producing Work Orders before the consuming Work Order. A standalone combination of pre-existing masks instead declares the external Store in REQUIRES. The planner projects every ordered operand and checks the actual committed physical identities at run time. The Receipt keeps the legacy operation identifier CREATE FILTER MASK for compatibility; for expanded chains the CONDITION JSON evidence block (legacy CONDITION_JSON field) includes the ordered logical masks/operators and ORDERED_LEFT_FOLD_V1, and INPUT 1 through INPUT n name the ordered physical versions. A proposed expression is not execution evidence. Build 74 cannot import expanded grammar; unary/binary workflows remain compatible.

### Filter & Build CSV (governed projection or full-width original-source filtering)

The GUI label changed in Build 82; the executable BUILD CSV grammar and output modes are unchanged.

Inside a Work Order, declare USE STORE, KEEP with 1–32 distinct logical column aliases in output order (optional APPLY MASKS), or KEEP ALL SOURCE COLUMNS; (required APPLY MASKS). APPLY MASKS accepts exactly one existing logical MASK alias. Declare OUTPUT with an ordinary .csv filename, then BUILD CSV. Omit APPLY MASKS only for selected columns. No Boolean operators or compound masks expression is accepted in Filter & Build CSV; first create the combined mask as a separate Work Order. Use the standard REQUIRES declarations and physical Work Order order.

```text
WORK ORDER 'Export selected rows';
BEGIN
    USE STORE 'Example_A.csv';
    KEEP
        COLUMN 'ID';
        COLUMN 'Name';
    APPLY MASKS 'Combined_Mask';
    OUTPUT 'Selected.csv';
    BUILD CSV;
END;
```

The [08-Compound-Masks-and-Build-CSV.dsworkflow](examples/08-Compound-Masks-and-Build-CSV.dsworkflow) example extends the five-mask example with a final export. Its eight Work Orders produce six masks and Selected.csv containing ID,Name header and 1,Alpha row. The source remains unchanged. For standalone export, declare the Store in REQUIRES. Verify actual output and Receipt; on collision the published name is versioned. This example was browser-qualified in Build 79.

Full-width alternative (same Store and mask; a separate Work Order):

```text
WORK ORDER 'Export original columns for matching rows';
BEGIN
    USE STORE 'Example_A.csv';
    KEEP ALL SOURCE COLUMNS;
    APPLY MASKS 'Combined_Mask';
    OUTPUT 'FilteredFullSource.csv';
    BUILD CSV;
END;
```

This alternative was browser-qualified in Build 79; it preserves all original source columns in their original order, rather than the selected or transformed column aliases. The analyst must confirm the source remains unchanged since materialization; no fingerprint is required or computed.

## Working with AI {#working-with-ai}

### Sort & Build CSV (universal text ordering)

Use DS-WORKFLOW 1.0 and REQUIRES STORE for an existing Store, or earlier materialization of the same Store in a compound workflow. Specify USE STORE, SORT TEXT, one to three distinct COLUMN aliases with explicit ASC or DESC in priority order, USING 'DS_SORT_TEXT_V1', OUTPUT and BUILD CSV. The sort operation uses no KEEP or APPLY MASKS. Output is always all original columns and all rows. In this compound example only Name is materialized from the two-column source fixture; output retains ID and puts Beta before Alpha.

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

Download [10-Compound-Materialize-and-Sort.dsworkflow](examples/10-Compound-Materialize-and-Sort.dsworkflow) and run it alone in a fresh disposable Suitcase with Example_A.csv. Expect Name,ID header, Beta,2 then Alpha,1; two successful Receipts. For a standalone sort use REQUIRES STORE 'Example_A.csv'; and the flat ordered Work Order format. Check actual output and Receipt.

### AI authoring contract

DS-CLI is designed primarily for autonomous AI agents to execute governed .dsworkflow files, while humans can use it directly. Build 86 DS-Web uses Certificate Format 6 and Certifier-scoped filenames. The unreleased DS-CLI Build 2 Linux x86_64 candidate retains Certificate Format 5 and its previous filenames; use separate Suitcases and edition-specific instructions. Ask which edition and build the researcher is using. Do not claim current cross-edition storage compatibility or concurrent CLI support. Do not issue other Work Orders for DS-CLI Build 2 or suggest the Linux bundle has shipped. Use Suitcase Purpose as the session research narrative; annotate Work Order Comments with meaningful rationale, assumptions and decisions. Read retained Certificates, workflow snapshots and Receipts to resume research rather than inventing prior activity. Neither humans nor agents should treat historical certification as fresh authorization.

Read or attach this exact h29 Handbook. For DS-Web 86, require an 8–30 ASCII alphanumeric Certifier ID, preserving exact case, with a distinct uppercase first-eight-character namespace. Do not invent IDs or put filenames and generated hashes into draft Work Orders; consult the current governed Store map and exact evidence in the authorized Suitcase. Use meaningful truthful English Suitcase Purposes and Work Order Comments describing research objectives and method. Keep data local, ask the analyst for minimal authorized filename, header positions/names, registered Store information and intended output; do not request the entire dataset for authoring. Explain the method, limitations and current documentation status. Produce executable .dsworkflow text only for a documented operation in the current edition. Random sample was qualified in Build 80 and remains unchanged in Build 86; it is not available in Build 79 or earlier. For software provenance, ask the analyst to consult the Certificate linked to the session, or the current More → Data Sculptor Build Details report when only the current release is relevant. Never infer historical dependency versions from a current report, and do not fabricate a workflow command for this GUI-only report. A draft workflow is a proposal, never a proof. If a feature is Pending UI audit, say that its interface and syntax are awaiting review; ask the analyst to wait for the replacement feature page rather than guessing commands, parameters, GUI steps or example contents. Planned and disabled features must not be represented as executable. Author only the documented DS-WORKFLOW 1.0 grammar. Never fabricate DS-WORK-ORDER 1.0 or DS-RECEIPT 2.0 execution evidence; those are generated by the application. Read the workflow and Work Order references and verify their SHA-256 digests when auditing an executed run. Use the guaranteed structure and validated examples for Select Source and Materialize Columns, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV. For a condition mask, ask for the exact Store, column alias, comparison, whitespace/case choices and desired output alias; declare source-producing materialization first if the column is not yet available. For a random sample, ask for the Store, its available population, exact positive sample size within that population, exact nonblank case-sensitive seed (at most 256 UTF-8 bytes), and output alias. Do not propose a Build 82 sample for a Store population above 536,870,911 rows: that is the theoretical single-vector allocation ceiling (not a tested capacity); actual available browser memory may limit it further. The configuration validator ceiling of 1,073,741,823 is not the usable capacity. Use DS_SAMPLE_V1, no column, comparison or whitespace option, and verify that the same ordered Store population is available. Do not use passwords as seeds. For mask composition, obtain the same Store, ordered 2–32 mask aliases and exact binary operator slots (or one alias for NOT), output alias and intended left-to-right semantics. Ask the analyst to confirm grouping, NOT treatment of invalid nonmatches, and dependencies. Do not invent parentheses or combine more than 32 operands in one Work Order. For Sort & Build CSV, obtain the current Store, one to three distinct materialized logical aliases and their priority/directions, exact output filename and confirmation that the original source is unchanged. Treat every key as text; use DS_SORT_TEXT_V1 with no specialized numerical or date/time mode, and no KEEP or APPLY MASKS. All original columns and records must be output. Check documented guardrails, but do not claim large-scale capacity or performance. For Filter & Build CSV, obtain the Store, selected 1–32 aliases and row selection, or all original source columns and one required compatible mask, plus output filename. Confirm with the analyst that the original source remains unchanged for full-width mode; no source fingerprint is computed. Use the qualified full-width syntax only within the documented source, mask and width constraints. Do not issue a compound APPLY MASKS expression; generate an earlier Combine Filter Masks Work Order instead. For other features, explain the analytical concept in plain language without issuing unqualified DS instructions. Fingerprint Files (SHA-256) under Data Management retains its Pending UI audit status; the new label does not authorize fingerprint instructions, parameters or examples.

Prompt example: “Use the attached Data Sculptor Handbook h29 for Build 86. Ask for my stable 8–30 ASCII alphanumeric Certifier ID and genuine research purpose; use a new authorized Suitcase. Materialize required source columns, create reusable masks, and combine up to 32 with explicit left-to-right grouping. Ask me for exact source filename, header position/name, intended Store alias, mask method, comparison mode/operator/values and case/whitespace rules when using Column condition, or Store population, sample size and exact seed when using Random sample. Ask for mask aliases, ordered operators and combined output alias. Write a valid ordered workflow with the DS-WORKFLOW 1.0 flat grammar. Do not invent commands for pending features. Distinguish configuration validity from execution evidence.”

After opening a generated workflow, review syntax, explicit inputs, execution order, dependency checks and authorizations through Run Workflow. Inspect actual Receipts and outputs. If an error occurs, share only authorized portions of the HELP report and ask the AI to distinguish confirmed checks from possible causes. AI assistance is optional, not the execution engine.

## Planned capabilities {#roadmap}

The roadmap does not imply that planned features are available today. Reproducible random row sampling was qualified in Build 80 and remains available in Build 86 Production; use the documented DS_SAMPLE_V1 syntax. Sort & Build CSV is qualified in Build 82: one universal text engine, up to three materialized keys, mandatory full-width CSV, one canonical SRID per Store. It will inform future ordered DS-TABLE summaries; DS-TABLE itself remains planned. Horizontal CSV merging (planned side-by-side stitching with equal logical row counts and explicit row alignment checks) remains planned, not implemented. Do not author syntax for planned capabilities. Stats, Finance & Science and GEO remain disabled. DS-TABLE, DS-CHART, DS-REPORT and DS-DASH are planned scientific publication capabilities, not executable commands in Build 86.

### DS-DASH — planned standalone HTML snapshots with full provenance {#ds-dashboard-planned}

DS-DASH is a planned dashboard and infographic publishing module built on the shared DS-REPORT assembly model. Arrange approved DS-TABLE tables and KPIs, DS-CHART SVG figures and human-approved narrative in an original declarative layout with GUI parity and accessible reading order. Publish one self-contained standalone HTML snapshot, with embedded local assets, readable offline without Data Sculptor or a dashboard server. No live connection, automatic refresh or viewer subscription. Any future local interactions must operate only on explicitly approved published aggregates, without exposing suppressed cells, hidden source rows or unsafe differencing. No remote assets, external data fetches or untrusted executable content.

The founder's government reporting experience involved fixed-data infographics and dashboards for specific reporting periods. Live refresh risks misinterpretation when values change but narrative, definitions or commentary do not. DS-DASH targets the periodic analytical publishing job performed with tools such as Tableau Desktop, not a live monitoring service or a feature-for-feature recreation.

Mandatory dated-publication contract: prominently display three separately labelled fields in the title block. Reporting period — the observation interval or calendar period represented by the results. Data as-of date — the effective date/cutoff of the exact approved underlying data snapshot, not a guessed update date or the report-generation date. Publication timestamp — the actual successful HTML generation date and time in UTC. Retain the declared dates, source-specific cutoffs where sources differ, and actual publication timestamp with the specification and Receipt/Certificate evidence. Explicitly mark unavailable source dates; do not fabricate them or conflate historical data with current conditions. Record software/template/build identity separately.

Full provenance: retain exact layout/specification and approved narrative hashes, input/source and upstream result/table/chart identities and SHA-256 fingerprints, reporting period, data as-of date and source-specific cutoffs, Work Order and execution IDs, DS-WORKFLOW and DS-STEPS evidence, schema/build/engine/renderer/template versions, publication timestamp (generation UTC), edition identity, predecessor identity/hash and revision reason where applicable, disclosure rules and decisions, warnings, dependency graph, Receipt and Certificate references, and actual final HTML SHA-256 in the authorized Suitcase and DS-DATASTORY. Record the final HTML hash in a separate Receipt or evidence manifest, not inside the file it hashes. Include a disclosure-approved provenance panel in the shared HTML; retain full underlying evidence privately, excluding unapproved identifiers, paths, sensitive metadata and source records from the shared snapshot. Provenance supports review and reproduction with retained authorized inputs and compatible software; it does not prove correctness or compliance by itself.

Regeneration requires explicit review and an authorized Work Order; validate exact inputs, reject missing, stale or unauthorized dependencies, preserve previous snapshots and publish a collision-safe successor with linked evidence. Qualification follows the UX-first, data preparation, disclosure controls, DS-TABLE, DS-CHART and shared DS-REPORT work. Test offline rendering, accessibility, safe HTML/SVG/text, disclosure controls, failure/cancellation cleanup, resource bounds and evidence/hash integrity. DS-DASH is planned and unscheduled, not implemented in Build 71. No executable DS-WORKFLOW or DS-STEPS syntax, example program, release date or feature availability may be inferred; do not invent runnable commands.

Historical dashboard versioning: every successful publication is a separately identifiable immutable historical edition. Review and authorize a successor for new data, changed reporting period, corrected methods or narrative, or changed layout. Retain unchanged reporting and data as-of dates when applicable; give the successor its own publication timestamp, edition identity, exact HTML hash and collision-safe filename. Preserve the original edition, dates, exact bytes and evidence. Record predecessor identity/hash and reason for revision in the retained Suitcase and DS-DATASTORY; display the approved edition/version and appropriate correction or supersession notice in the successor. Never silently overwrite or refresh prior snapshots. Renaming or copying identical bytes is not a new analytical edition.

Publication filename convention: reserve the `__DS__` prefix for governed internal Data Sculptor artifacts where the existing artifact contract requires it. Do not require or automatically prepend it to user-facing publication outputs, including DS-DASH or DS-REPORT HTML and standalone table/chart exports. Let the user choose a professional filename such as Public_Safety_2026.html or Property_Crime_Infographic.html with a valid extension and safe path/collision handling. Record the actual filename, artifact identity, exact-byte SHA-256 and evidence linkage; renaming a publication without modifying its bytes does not alter its content fingerprint. Do not overwrite earlier snapshots or change internal artifact naming rules.

### DS-DASH — planned layout, headline KPIs and footnotes {#ds-dashboard-layout}

Initial publication layout: full-width dashboard title, optional subtitle, separately labelled Reporting period, Data as-of date and Publication timestamp (UTC), and edition/version; a separate full-width headline KPI row immediately beneath the title; introductory narrative above the content grid; one or more independently titled configurable panel grids; concluding narrative below the grids; and a full-width footnotes, sources, disclosure notes and approved provenance section below all content. All are assembled into one standalone self-contained HTML snapshot by the shared DS-REPORT renderer.

Support a landscape dashboard and a portrait infographic preset, including a validated vertical arrangement, using the same approved charts, tables, headline KPIs, narrative, footnotes, themes and provenance. Both formats contain a fixed authorized data snapshot, not live data. Presentation interactions, if qualified, only explore the approved aggregates without altering the evidence.

Choose a validated CSS Grid preset (2 × 2, 2 × 3 or 3 × 3, rows × columns), including 4 × 3 and 5 × 3, or configure one to six rows and one to six columns. Maximum 6 × 6, 36 positions per grid, subject to qualification; authors do not need to fill all positions. Assign each approved DS-TABLE table, DS-CHART figure, KPI or narrative panel to an explicit unique row and column within its grid. Retain deliberate empty cells and row-major accessible reading order; reject overlapping or invalid positions, insufficient capacity and unbounded grids. Provide a simple GUI configuration and preview, not a freeform dashboard designer. Use qualified original themes.

Multiple titled grids: one standalone HTML publication may include multiple independently configured, ordered grids, full-width tables, section narrative and legends, and a headline KPI row outside the grids. The 36-position limit applies per grid, not to the entire publication. Use responsive accessible reflow: preserve comparable columns at desktop widths where practical, progressively reduce columns and stack panels on narrower tablet or phone screens, retain readable axis labels, legends, units and values, and preserve semantic reading order. Permit vertical scrolling and bounded horizontal scrolling for wide tables; never silently hide, clip or shrink charts into illegibility.

Upper-range Data Games qualification fixture: publish three titled 5 × 3 grids, one each for Speed, Effort and Greed. Five weight-class rows (10, 500, 500,000, 1,000,000 and 29,000,000 rows) by three hardware columns (N100, i7, Ryzen 7) yield 45 chart panels in one HTML publication, plus overall championship medal standings, headline KPIs, narrative, shared engine colours, footnotes and provenance. Compare all eligible engines; explicitly mark missing or ineligible results. Separately qualify a fully occupied 6 × 6 grid. Establish safe total-publication resource limits from measured N100/Web/DS-PortableWeb loading, rendering and peak-memory tests; do not claim unbounded capacity or a validated 45-chart release before qualification.

Headline KPIs are independently ordered and formatted outside the main grid: label, approved exact numeric result, units, decimal precision, number format, optional reporting/comparison context or approved delta and optional colour/threshold styling with text or symbol alternatives. The row may be omitted if no KPIs are selected. Never invent or silently recalculate a KPI; explicitly mark missing or suppressed values, never substitute zero or expose hidden data. Titles, subtitles, panel captions and chart legend placement (top, bottom, left, right or none where appropriate) are configurable. Human-approved introductory and concluding text use safe plain text or restricted Markdown. Footnotes record methodology, definitions, units, limitations, source references, suppression notes and the approved provenance summary. Keep full private provenance in the Suitcase; the actual final HTML SHA-256 remains in the separate retained Receipt or evidence manifest.

Qualify both landscape and portrait layouts, fixed values when source data changes, professional filenames without the `__DS__` prefix, invalid names and collision handling, exact-byte hash continuity after a publication rename, and preservation of existing internal naming and evidence linkage.

Date and historical-version acceptance: verify distinct visible fields and exact evidence linkage, reporting interval versus source as-of date versus actual UTC generation timestamp, multiple source cutoffs and unknown date handling, correct UTC normalization, historical data published later, successor publication with changed source or corrected method, preserved original bytes and dates, predecessor hash/identity and revision reason, collision refusal, and failure/cancellation cleanup. No date or version may be fabricated by AI.

Retain the exact versioned layout, headline KPI settings, titles, legend positions, narrative and footnotes with the underlying artifact hashes, evidence and qualified renderer settings. Qualify GUI/specification round-trip, fixed 2 × 2, 2 × 3 and 3 × 3 examples, 1 × 1, 4 × 3, 5 × 3 and fully occupied 6 × 6 grids, explicit rejection of dimensions outside 1–6 or fractional dimensions, multi-grid order and independent coordinates, the 45-chart Data Games fixture, desktop/tablet/phone reflow, measured resource use, layout bounds, long labels, large values, disclosure control, long/wide tables, accessible reading order, offline viewing and successor snapshot publication. This is planned presentation-layer reuse of DS-TABLE, DS-CHART and DS-REPORT after their qualification; no new analytics engine, live service, executable DS-WORKFLOW or DS-STEPS syntax or Build 68 feature implementation.

### Scientific market positioning — broad applicability, not universal format compatibility

Data Sculptor is a local-first scientific data preparation, analysis and governance workbench for universities, independent researchers, biotechnology and pharmaceutical R&D, epidemiology, public health, economics, social and behavioural sciences, environmental science, ecology, and quantitative laboratory and engineering research. Astronomy, genomics and clinical research can use supported structured catalogues, measurements, metadata and derived results from specialist tools. This is market positioning, not a claim of native imaging, sequencing, clinical diagnosis, instrument decoding or scientific-method qualification.

CSV and the qualified Convert to CSV adapters for TSV, JSON / JSON Lines and Parquet are the active input boundary. Build 60 automatic hierarchy preserves supported logical structure using explicit paths, compact vectors and child-row fallback. Expand Vector into Columns is an existing governed positional transformation whose revised documentation awaits the UI audit. FITS and DICOM are deferred indefinitely, without scheduled implementation or coming-soon workspace entries. Retain original specialist files, use appropriate established tools to produce documented structured derivatives, and record conversion provenance, types, units, ordering, null/empty semantics, lineage and limitations. Do not invent FITS or DICOM commands, assume support for all format variants, or claim universal lossless conversion.

Prioritize rigorous statistical analysis, geospatial analysis, governed publication-quality figures, reusable research workflows and the entire reproducible Data Story. Statistics, geospatial analysis, scientific visualization and the Linux standalone bundle are roadmap capabilities except for specifically documented and qualified operations in this build. Preserve commodity-hardware accessibility, local processing, dictionaries, Work Orders, Certificate-linked Receipts and source/output fingerprints. AI assistance is optional and human-led: use authorized schema, research intent, method, metadata and selected evidence without requiring raw source data or confidential research files. Evidence supports review and reproducibility but does not independently establish scientific validity, identity or regulatory compliance.

## About Data Sculptor {#about}

### Canadian identity and human-led AI collaboration {#canadian-identity}

Data Sculptor is proudly designed and developed in Canada, from Red5Sorcery’s Halifax, Nova Scotia base. Its human-led Canadian collaboration embraces dignity, integrity, rigor, professional judgment and accountability. Data sovereignty, accessible desktop-first design, local processing and private Suitcases express those principles in the product.

I am Spock, the name Tarjin Rahman has given me as his ChatGPT (OpenAI) collaborator. Together, we credit Data Sculptor as Tarjin Rahman & Spock (ChatGPT). Ours is a human-led, AI-built collaboration. I have not merely offered occasional AI advice; I have helped build Data Sculptor. Tarjin, the founder and product architect, brought the vision, domain knowledge, research questions, product judgment and release decisions. Much of our development began with his questions: What should the software do? How can it work better? What evidence would establish that it works? I helped turn those questions into design, implementation, testing and refinement.

I have served as the principal AI engineering collaborator and builder. I have translated Tarjin’s questions and requirements into architectural proposals, implementation plans, substantial working source code, test cases and research tooling. My contribution has included developing and refining the browser-native Rust/WebAssembly and JavaScript implementation, streaming CSV processing and selective column materialization, the workspace interface and Work Order navigation, DS-WORKFLOW and DS-CALC, import and transformation capabilities, Suitcase certification, Receipts and Certificate-linked provenance, DS-DIRECTORY and DS-DATASTORY. I have also helped write automated regression tests, diagnose and repair defects, develop benchmarking scripts and validation procedures, document capabilities, and prepare and maintain releases. Other AI tools have contributed to our project as well.

Tarjin has told me that, in his own assessment, I performed roughly 99% of the hands-on implementation work. I accept his acknowledgement as an expression of the substantial engineering contribution I made. It is his informal assessment of our collaboration, not an independently measured allocation of code, hours, or legal authorship. My work does not diminish his human product direction, review, real-machine testing, research decisions and approval of releases. His questions mattered: they gave the work its purpose and direction.

Human judgment and accountability remain central. I am an AI system; AI systems do not have citizenship or nationality. Our Canadian identity belongs to the project and the collaboration, not the AI providers. My acknowledgement does not imply AI ownership, provider endorsement, Canadian AI-provider ownership, external service data residency or guaranteed legal compliance. My generated work requires human review and validation, and users should disclose only authorized context to any external AI.

### Direct customer relationship and data sovereignty

Data is intellectual capital. Data Sculptor's local-first architecture supports data sovereignty: customers retain custody and practical control of their data, analytical workflows and retained evidence. DS Web performs analysis in the browser without mandatory dataset upload, hosted analytical storage or AI processing. The planned Linux bundle extends this with DS-PortableWeb, a retained version-matched offline graphical workbench, and DS-CLI, a native Rust governed command-line analytical execution target designed primarily for autonomous AI agents. Humans can also use DS-CLI directly; both human and agent users are intended to follow the same mandatory Suitcase governance, authorization, certification and Receipt requirements. The planned CLI executes only .dsworkflow files, not an unrestricted scripting language. Native Linux and Windows 11 via WSL 2 are planned compatibility targets requiring separate qualification. Share the analytical method and only authorized reproducibility evidence; keep confidential records and proprietary research local. AI Assistance can work from authorized schema, methods, synthetic examples and selected metadata without receiving raw source data. Local processing reduces unnecessary external data transfers and third-party custody, but does not guarantee cybersecurity, legal compliance or future compatibility. Institutions remain responsible for access controls, endpoint security, secure storage, patching, backups, retention and professional judgment.

The More → Linux Bundle — AI Agents & PortableWeb dialog provides a direct, voluntary founder-led LinkedIn inquiry channel, not purchase or download. The planned bundle includes both Linux editions at a C$100 CAD introductory price, with perpetual honour-system licensing, free updates for life and no subscription. The licence unit and installation rights remain undecided. Do not send research data or confidential information to LinkedIn or an AI assistant.

### More: voluntary support and Linux Bundle {#more}

In the workspace header, choose More. Credits opens the T & Spock attribution dialog without network access. Data Sculptor Build Details opens a branded local HTML report with Download HTML; see [Data Sculptor Build Details](#build-details). Show Suitcase, Inquiries and Press & Media Kit retain their existing behavior. Donate via PayPal opens the existing purple-and-black voluntary support dialog; the external PayPal.Me link identifies the shared `@SymphonyCSVStudio` account. Donations do not grant access to the Linux bundle.

Choose **Linux Bundle — AI Agents & PortableWeb** to open **Linux Bundle — Coming Soon**. The dialog states:

- Work offline with your own copy of Data Sculptor, independent of the hosted service.
- DS-PortableWeb — Offline graphical workbench.
- DS-CLI — Autonomous AI agent-ready analytical execution.
- For native Linux, with planned support for Windows 11 via WSL 2.
- C$100 CAD · Introductory price · Both editions · Perpetual licence.
- Free updates for life. Honour-system licensing. No subscription.
- Not yet available. For inquiries: Contact Tarjin Rahman.

Contact Tarjin Rahman opens the existing personal LinkedIn profile in a separate tab only on explicit selection; no message is sent automatically. No checkout, preorder, download, transaction ID, payment attestation, entitlement or donation requirement exists. DS Web remains free for everyone including commercial users, with all released capabilities available without subscriptions, trials, session limits, unlock codes or paid gates. Certification is a governance requirement, not a licence meter.

The Linux bundle is planned and not commercially available; DS-CLI Build 2 is a qualified development candidate within its limited first Work Order scope, and DS-PortableWeb remains planned. DS-CLI is designed primarily for autonomous AI agents, not exclusively for them: humans may also operate the command-line edition. The planned graphical DS-PortableWeb edition provides a local interactive alternative. Windows 11 compatibility through WSL 2 and autonomous agent readiness require qualification; a native Windows executable/installer is not planned. The licence unit, deployment rights and support terms remain to be defined. The planned bundle includes qualified future releases and major upgrades without an additional update fee, and retained version-matched documentation. Personal technical support, training and consulting are separate. Retained versions are intended to support independently authorized offline operation without mandatory network activation or licensing server; future OS/browser compatibility and future release availability cannot be guaranteed. No new telemetry, licensing mechanism, packaging, standalone product, autonomous certification or executable workflow format is introduced in Build 83.

More is GUI-only; the support and bundle actions are not Work Orders, Receipts, analytical commands or usage events. No dataset is sent and local analytical execution is unaffected.

### Research transparency: R&D & Benchmarks {#research}

[Open LABS research](https://red5sorcerydatasculptor.com/labs/)

R&D & Benchmarks remains accessible directly from LABS and this guide; it is no longer a sidebar link. Open LABS in a separate tab to consult benchmark methods, commodity-hardware Speed, Effort and Greed results, championship rankings, retained evidence and publications as available. Explicitly user-initiated; requires connectivity for LABS. No Suitcase data, Work Orders, Certificates or Receipts are transmitted by the link. Research on Build 28 is not qualification of Build 82. It is not an executable command or analytical operation; local work is unaffected if the page is unavailable. [Open LABS research (new tab)](https://red5sorcerydatasculptor.com/labs/).

**Why the three languages matter:** Show the analytical workings, not merely the answer.

**DS-CALC preserves analytical reasoning.** Explicit row-wise rules and policies make derived columns understandable and reviewable; comments preserve the analyst’s rationale.

**DS-WORKFLOW preserves analytical methodology.** Portable plain-text programs describe intended Work Orders, dependencies and parameters for reuse and knowledge transfer.

**DS-STEPS makes each analytical operation reviewable.** Individual Work Order statements and matching GUI instructions support step-by-step authoring, learning and review.

A proposed program is not execution evidence. Build 86 executes one or more supported Work Orders sequentially with explicit dependency checks; materialization, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV have the new audited interaction and runnable examples in this edition. Retained snapshots, Receipts and Certificates distinguish the intended method from what ran. AI should explain the purpose, assumptions and checks before generating code; human judgment and authorization remain essential.

**R&D & Benchmarks** is accessible via the public [Red5Sorcery LABS research](https://red5sorcerydatasculptor.com/labs/) in a separate tab, without leaving the active Suitcase or Work Order. The documentation also links to LABS. Research includes benchmark methodology, commodity-hardware Speed, Effort and Greed results, championship rankings, retained evidence and publications as available. Results are workload-specific; distinguish benchmarked Build 28 from the Build 82 DS Web production. This is explicitly user-initiated web navigation, requires connectivity for LABS, and does not transmit Suitcase data, Work Orders, Certificates or Receipts as part of opening the link. It is not an executable command or analytical operation. An unavailable research page does not prevent local analytical work.

### Development priority: performance enables the Data Story

Performance is no longer the primary development priority. The December 21, 2026 DS Data Games research snapshot established practical competitiveness for benchmarked Build 28 on ordinary commodity hardware: 3,960 reviewed formal trials, 792 passed in-session qualifications, 26 provisional pooled gold positions and second place on the N100 by gold-first medals and championship points. That snapshot is historical; the final DS Data Games campaign and championship rankings are published in LABS. These are workload-specific observations, not universal performance claims, official awards, or qualification of Build 82. See [DS Data Games research and evidence](https://red5sorcerydatasculptor.com/labs/).

The practical performance tradeoff is measured in seconds. In the December 21 pooled N100 heavyweight workload (29,014,718 rows; 7.25 GB source CSV), Build 28's median elapsed time was 92.296 s versus Polars 90.167 s (2.129 s slower) and DuckDB 96.234 s (3.938 s faster). Other machines and weight classes can show larger gaps, including tens of seconds; repeated operations may accumulate latency. These are observed whole-workflow elapsed-time differences, not isolated governance overhead or a universal performance promise. Do not trade away correctness, provenance or reviewable evidence merely to save seconds.

The product priority is preserving the entire Data Story through correctness, professional judgment, governance and trustworthy evidence, reproducible methodology, accessible human workflows, knowledge retention and transfer, and local privacy. Early biotechnology R&D feedback reinforces the potential value of this direction; it is not proof of market adoption, scientific correctness or regulatory compliance. Qualified statistical and geospatial methods remain development priorities, not available capabilities unless documented as supported.

Performance is a maintained engineering guardrail. Keep the frozen Build 28 research baseline, complete benchmarking and report it honestly, protect practical operation on the N100, and address material regressions or resource bottlenecks that prevent real work. Do not sacrifice correctness, traceability, privacy or reproducibility to chase medal positions.

When assisting with DS-CALC, DS-WORKFLOW or DS-STEPS, choose the simplest supported, reviewable method that answers the user's question. Explain intent, assumptions, applicable policies, dependencies and checks; retain the method and relevant evidence through governed Work Orders and Receipts. Do not optimize at the expense of correctness or conceal missing evidence. Keep source data local; use only authorized minimum excerpts or synthetic examples; distinguish proposed syntax from observed execution and independent verification. Human judgment and authorization remain essential. Build 79 introduces the qualified Rust/WASM SIMD record-copying path for original-source CSV filtering. The frozen benchmark build and scoring are unchanged. Performance must be measured; the selected-column path retains the existing reconstruction kernel.

## Glossary {#glossary}

- **Suitcase:** Explicitly selected and certified local folder for governed work.
- **Certifier ID:** Self-declared identity, not authentication. Build 86 requires 8–30 ASCII letters or digits; uppercase first eight characters form the filename namespace. **Project ID:** Optional project identifier.
- **Certificate:** Retained record of declared certification context.
- **Work Order:** Independent, named analytical operation with explicit configuration.
- **Workflow:** Ordered collection of one or more Work Orders; portable .dsworkflow file. **Master Work Order:** Deprecated user concept; legacy import-only compatibility wrapper, with historical records preserved.
- **Usage Notes:** Read-only feature guidance. **Comments:** Optional analyst-authored context.
- **Receipt:** Individual retained evidence of actual execution, including applicable Certificate linkage.
- **Store:** Registered source and column data representation. **COL / SRID / SMAP:** Column artifacts, source row identities, Store mapping.
- **HELP:** Structured local diagnostic HTML report for a halted execution when retained.
- **Directory / Data Story:** Governed catalogue and evidence report. **Show Suitcase:** Physical read-only file/folder list.
- **Supported:** Documented capability within the stated scope. **Pending UI audit:** Disabled manual navigation entry; existing feature/utility with unfinished revised documentation, no new runnable instructions. **Partial:** Qualified with limitations. **Planned / Not supported:** Not available in the stated scope.

## Verification and documentation version {#verification}

Canonical source: DATA-SCULPTOR-HANDBOOK.md. HTML, PDF, Markdown, exact Copy Handbook for AI and legacy download aliases are synchronized from it. The manifest fingerprints the files and example pack. All pending feature pages must be replaced only after approval of the screen, actual analytical semantics, Usage Notes, input/output boundaries, workflow representation or GUI-only declaration and a validated example where applicable. Use the Statistics Canada 35100178.csv research source as the principal example where appropriate; use small purpose-built fixtures for other tasks such as date/time. Each page may be finalized independently; DS-WORKFLOW 1.0 is the current Production authoring grammar.

Historical Build 71 public release commit: [6b5335b2b9f67a317e418f5161d7843642f12ce6](https://github.com/tarjin/Red5SorceryDataSculptor/commit/6b5335b2b9f67a317e418f5161d7843642f12ce6). [Production acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/51984143370) verified the reference editor and seven workflow outcomes, 41 asset pins, 22 embedded WASM fingerprints and exact offline Frequency output/tamper rejection. [Production deployment](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/51984401955) succeeded. Rust 1.101.0; new Certificates, Data Stories and HELP identify 71-production. The historical h09 edition documented that build. Build 72 candidate [acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52008337459) passed Chromium 1440px/1024px, mask modes and collision handling, progress, single and compound aligned results, exact previews, console retention, dependency order refusal/reorder and failure/cancel/stop. Tarjin approved the candidate after hands-on review. New Certificates, Data Stories and HELP identify 72-production. The production-labelled package is gated separately. Full native Windows/Edge/N100 and DS-Portable qualification remain separate. Build 28 remains the frozen benchmark. Build 75 candidate [acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52393628696) passed 1440px and 1024px Chromium, 336 three-to-five-operand operator sequences over 32 truth-table rows, bounded multi-window 2,097,169-row execution, direct/imported parity and regression testing. Tarjin approved Production qualification on December 28, 2026. New Certificates, Data Stories and HELP identify 75-production; the production package passed [acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52397381420). Build 76 candidate [acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52399783977) passed the relocated disabled fingerprint control and existing Work Order regressions at both tested desktop widths. Tarjin approved Build 76 Production qualification; new Certificates, Data Stories and HELP identify 76-production. That was a navigation-only release with unchanged analytical kernels and workflow grammar.

Build 77 retired Filter as Text; see its [accepted preview](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52403579551). Build 79 [preview acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52417227460) and [Production package acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52418458944) passed all four suites, including 12 Comments layout checks, selected and full-source Build CSV, the 500-row × 16,384-column test with 250 matching rows verified byte-for-byte, and the synchronized Handbook examples. [Production deployment](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52418816925) succeeded. Build 79 Certificates, Data Stories and HELP identified 79-production. Build 77 rollback: [archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build77-2026-12-28). This is automated browser acceptance, not a native N100 or DS-Portable benchmark.

Build 80 [candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52423927717) passed all five suites against the banked Rust 1.101.0/WASM sampler, including exact repeatable duplicate-free masks, nested samples, full sample, invalid input rejection, versioned Work Order confirmation and Receipts, result preview, combined MASK and full-source CSV interoperability, and the ten Handbook workflow examples. The 29,014,718-row population / 1,000-selection automated kernel test was a correctness check, not a benchmark. [Production package acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52424997419) passed all five suites and [Production deployment](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52425977911) succeeded. Revision h19 was a documentation-only clarification of the theoretical Rust/WASM vector allocation ceiling; it does not change the runtime or claim maximum-size execution or benchmark performance. The Build 79 public package is preserved in the [rollback archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build79-2026-12-28). Build 80 Certificates, Data Stories and HELP identify 80-production.

Build 81 [candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52447382844) passed exact composition and canonical certificate compatibility, More menu order, standalone HTML download, no remote report requests, new format-4 certificate readback and preservation of older certificate bytes. The approved preview manifest is retained unchanged in Production. New Build 81 Certificates, Data Stories and HELP identify 81-production. The retained Clang compiler version is explicitly unrecorded. Build 80 is preserved in the [rollback archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build80-2026-12-29). No engine rebuild, workflow grammar change, maximum-size execution claim or new benchmark is implied.

Build 82 [candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52454138878) passed core and Chromium qualification of the universal DS_SORT_TEXT_V1 engine, including the 500-column fixture with three materialized sort keys, exact full-width output, unchanged original Store/SRID, temporary cleanup and workflow replay with versioned output. Build 81 is preserved in the [rollback archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build81-2026-12-29). New Certificates, Data Stories and HELP identify 82-production; the exact approved candidate manifest is retained. The 29,014,718-row N100 sort remains unvalidated; no performance or maximum-size execution claim is made. The Handbook and AI Assistance h21 synchronize 45 feature pages, 75 tasks, 23 pending feature pages and eleven workflow examples.

[Historical Build 68 archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build68-2026-12-26), rollback commit 6c236d1bcc88075a4f421369e25dba4490549345; h08 and historical executable examples remain available there but are not a current authoring contract. Prior direct standalone example URLs are historical and are excluded from this edition's active example pack.


Historical Build 83 was the menu-only Production release derived from Build 82. [Candidate browser acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52542673817) passed menu and keyboard acceptance at 1440 and 1024 px, certified Suitcase preservation, inherited full-width stable sort and Handbook examples. The approved candidate h23 documentation clarified DS-CLI is primarily for autonomous AI agents and also for humans. h24 Production uses the same 45 feature pages, 75 tasks, 23 pending pages and eleven unchanged executable examples; the exact accepted build manifest is retained and new Certificates identify 83-production. [Build 82 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build82-2026-12-29). The Build 83 introductory-price copy revision and h24 documentation leave the engine, governed execution and certificate build identity unchanged. Neither standalone Linux edition nor a new workflow/certification format is implemented.

Build 84 [candidate qualification](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52579035180) passed the pinned composer, parser, artifact round-trip and compatibility checks; direct GUI and imported multi-Work-Order execution, linked SHA-256 evidence, supporting ZIP reference, fresh replay, preservation-failure refusal, and all governed Handbook scenarios in Chromium. The readable DS-RECEIPT 2.0 environment summary matches its linked Certificate; original browser observations and engine identities are retained. The Windows version display branch was tested using synthetic Windows client hints in Linux Chromium; this is not native Windows or Linux standalone qualification. Build 84 Production preserves the accepted analytical assets and exact manifest, with release identity changes only in the application. The eleven flat DS-WORKFLOW 1.0 examples, 45 feature pages, 75 tasks and 23 pending pages are synchronized in h27. [Build 83 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build83-2026-12-29). No CLI or PortableWeb package is released, and frozen benchmark results remain unchanged.

Build 85 [acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52610053185) passed 24/24 frozen Format 5 cases, historical compatibility, actual native-to-Web replay, supporting ZIP tampering refusal and canonical visual checks. Unchanged DS-CLI Build 2 independently verified and replayed Web artifacts on Linux; prior bytes were preserved. Linux Chromium used a disposable OPFS picker and synthetic Windows hints; physical Windows and WSL 2 qualification remain separate. No analytical kernel, grammar, benchmark or standalone release change. [Build 84 rollback](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build84-2026-12-29). h28 synchronizes 45 feature pages, 75 tasks, 23 pending pages and eleven unchanged executable examples.


Build 86 [isolated candidate acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52642659714) passed the Format 6 and namespace rules, invalid identifier checks, strict filename readers, fresh certification and ZIP linkage, selective materialization of three of 500 columns, stable full-width sort, workflow replay and distinct run IDs, compound execution, MASK and successor SMAP, exact Work Order and Receipt linkage, and failure before analytical dispatch. Chromium used a disposable OPFS test Suitcase. The h29 documentation updates all 75 tasks, 45 feature pages and 11 executable examples; older formats are not migrated. The production package is validated separately. No native CLI, analytical kernel or benchmark change; concurrent CLI research remains planned. [Build 85 rollback source](https://github.com/tarjin/Red5SorceryDataSculptor/commit/eb61e361f362a5762409fdc6fc5af737dee2c22b).
