# Build 64 — More, Support and DS-Portable (r35/d34)

Isolated from Build 63 commit 5b5d647ef0f49bb7afb6dc1f183c9caab63ec01b. In the workspace header, choose More. Donate via PayPal opens a purple-and-black support dialog, following the CloakYourSecrets.com pattern. Contributions are voluntary and separate from access or licensing; the external PayPal.Me link identifies the shared @SymphonyCSVStudio account. PayPal handles payment details on its own site. Request DS-Portable opens a separate explanation of the planned Windows-only offline edition and a link to contact Tarjin Rahman directly on LinkedIn (https://www.linkedin.com/in/red5sorcery/). Contact is user-initiated; no message is sent by Data Sculptor. Do not include confidential information or research data. No download, transaction ID, payment attestation, entitlement, or donation requirement exists in this candidate. DS-Portable is planned as a C$100 perpetual licence for the standalone Windows web application, separate from optional donations. The value is a one-time purchase rather than a subscription, retaining the licensed release, supported offline work, local data custody, and preserving version-matched analytical software and documentation alongside Personal Suitcases and Data Stories. Release availability, delivery, compatibility, detailed licence terms, future upgrade and support policy remain subject to qualification and separate decisions. More is GUI-only; neither action is an analytical operation, executable command, Work Order, Receipt or new usage event. No research data are sent; external sites require connectivity and open in a new tab only on explicit selection. Local analytical work remains unaffected. No analytical engine or artifact schema changes. Production Build 28 and benchmark baselines remain untouched. Native Windows/Edge/N100 and Portable qualification remain separate.

## Inherited Build 63 history

# Build 63 — Clear All Annotations (r34/d33)

Isolated from qualified Build 62 source 88a9f539086f589a7f0c9c265e1b68b6f13c00af (qualification 50991048256). In DS-DIRECTORY, Clear All Annotations confirms a Suitcase-wide reset of the working annotation draft (both descriptions, tags and both colours, including hidden, filtered, and stale entries). No disk writes, source-content reads or file deletion occur. Existing column visibility, search, sort, inventory and selected prior SDIR remain. Cancel changes nothing. The draft is marked unsaved; explicitly Publish SDIR snapshot to create an immutable blank metadata snapshot and its Certificate-linked Receipt. Reopening restores the latest uniquely valid snapshot; without publication, the earlier retained annotations may return. Manual historical Load metadata and Discard draft metadata remain distinct recovery actions. This is not redaction; earlier reports retain their values. GUI only; no new executable grammar, engine, schema, production or benchmark change. Native Windows/Edge/N100 qualification remains separate.

## Inherited Build 62 history

# Build 62 — Change Letter Case (r33/d32)

Forked from accepted Build 61 r32a/d31a, baseline/build61-qualified at 0c611c010211b88558fcf1e083dab30ff0dcca3a. Private Rust kernel qualification run 50989029642 completed successfully; WASM SHA-256 1b8e1c71d09151931625df5ffc87127a39c847c52120de399cbea08e21889863. Full candidate qualification remains separate.

Change Letter Case offers UPPERCASE, lowercase, Sentence case and Title Case in a dedicated Transformations Work Order. Choose the certified current Store, source or derived text COL, mode, unique new output alias, whitespace and missing/error policies; preview the first 10 rows and explicitly Run. Both the dedicated GUI and DS-CALC use the same Rust/WASM kernel. The GUI generates CALCULATE COLUMN CONFIGURATION and the Receipt records CALCULATE COLUMN with the exact function program, source and output SHA-256, original SRID, successor SMAP and Certificate linkage. Import of the generated logical workflow opens Create Calculated Column; no separate CHANGE LETTER CASE language syntax exists. Source and row order remain unchanged. A saved physical DS-CALC Work Order pinned to an earlier kernel remains inspectable but requires a new reviewed version to execute in Build 62.

UPPER(text) and LOWER(text) continue Unicode default case mapping. SENTENCE_CASE(text) lowercases the input and uppercases its first cased letter and the first cased letter after each . ! ? or Unicode line separator (CR, LF, U+2028, U+2029). TITLE_CASE(text) lowercases the input then uppercases the first cased letter of each whitespace- or hyphen/dash-separated token. Leading digits or punctuation are retained; an internal apostrophe does not start a word. These are deterministic locale-independent text operations, not linguistic sentence segmentation, proper-name recognition, abbreviation exceptions, or editorial title casing. Unicode mappings may expand length; punctuation and whitespace are retained unless the explicit input whitespace policy changes spacing. MISSING propagates, non-TEXT is a row error; the existing 1 MiB text and record bounds, row allocation and missing/error policies apply.

## Inherited Build 61 history

## AI-Assistance documentation revision r32a — scientific market positioning

Documentation-only alignment: broad scientific applicability, active qualified formats, FITS and DICOM deferred indefinitely, planned statistical/geospatial/visualization capabilities and human-led AI review. Canonical Markdown, visible web page, Copy for AI, downloadable PDF and manifest regenerated together. The companion user guide received a cross-reference-only revision to align the AI language revision and fingerprint; no feature or tutorial changes. No runtime, executable grammar or production changes. Original r32 remains the historical baseline.

# Build 61 — Expand Vector into Columns (r32/d31)

Extends the accepted Build 60 baseline e776e44aaccfd0c2d88e696687ef0e78cbc60756. One explicitly declared vector COL or four hierarchy companion COLs, read-only full length analysis and preview, 1–100 selected one-based positions, explicit container/short/long/non-vector policies. Dedicated native Work Order page and executable DS-WORKFLOW/DS-STEPS operation. Governed host-streaming kernel and inherited column transaction; original COLs/SRID unchanged. No vector joins, tree-child pivot, FITS/DICOM or production changes. Native Windows/N100/Portable acceptance pending.

## Build 60 navigation revision (r31/d30)

The collapsible human-facing workspace entry is **Convert to CSV**, with TSV, JSON / JSON Lines and Parquet only. DS-IMPORT remains the internal module and Receipt operation identifier. FITS and DICOM are deferred without a scheduled implementation. No change to converter cores, analytical engines, receipt semantics or production.

# Build 60 — Automatic hierarchical path and vector conversion

Isolated candidate extending Build 59, not production. DS-IMPORT Automatic hierarchy handles arbitrary JSON roots, JSON Lines roots and selected compatible nested Parquet columns. One dot path separator, explicit ordered parent/child relationships and typed keys/values; safe primitive arrays compact to |~| and unsafe arrays fall back to explicit nodes. Original source retained, same Certificate-linked publication transaction, no native vector analysis or reverse export. See language r30 and human guide d29 for representation and safety limits. Qualification includes independent typed PyArrow fixtures and browser tests; native Windows acceptance remains separate.

# Build 59 — selected-column Parquet ingestion candidate

Isolated from qualified Build 58 source commit 2da76dc5015bd10c42f2bd67ff95061130101925. Inspect bounded footer, choose supported flat columns before decoding, preserve source row order, publish ordinary CSV and Certificate-linked Receipt. Pinned MIT Hyparquet 1.35.3 (48775a88e4d652fdd44863cd1d366cfae468fa5e), gzip components from hyparquet-compressors 1.1.5 (525b6bb5556d39b5dbaf258797963f815f54d45d), fzstd 0.1.1 (4527daeb1fd8e5c3cff89262fc0d779593e5f2fd); unmodified upstream source and license files under vendor/; reproducible deterministic bundle via bundle-parquet-vendor.py with documented DS guards and exact-decimal conversion. UNCOMPRESSED, SNAPPY, GZIP, ZSTD; nested vector projection planned, not inferred. JavaScript decoder, unchanged Rust/WASM analytical engine and SHA-256. PyArrow independent reference workflow; native N100/Edge and Portable pending. AI Assistance r29 and user guide d28. Production Build 28 unchanged.

# Build 58 — JSON and JSON Lines vector-first import candidate

Isolated from qualified Build 57 source commit 4c68e96a555525d733fd1f949aa46fc2daea9e59. Adds bounded local browser JSON/JSONL/NDJSON decoding and explicit scalar/vector projection; one selected object per CSV row, fixed |~| vectors aligned by source array path. Explicit missing/null/empty policies, exact numeric lexemes, collision refusal and Certificate-linked representation metadata. No implicit expansion or new analytic vector kernel; Parquet and FITS remain planned. Banked Rust/WASM SHA-256, original source preserved. AI Assistance r28 and human guide d27. Native Windows/Edge/N100 and Portable acceptance pending; production Build 28 unchanged.

# Build 57 — DS-IMPORT workspace and TSV ingestion candidate

Isolated from qualified Build 56 commit 829637f711a5f8bd6dde38934b2bcc2c794c15c5. Adds DS-IMPORT left workspace, one working TSV adapter and planned JSON/JSONL, Parquet, FITS options. FITS will have its own HDU inspection/selection workflow when qualified; it is not executable now. Strict UTF-8 streaming browser host conversion and banked Rust/WASM SHA-256, source retention, checked staged CSV, Certificate-linked Receipt, no overwrite, cancellation before commit and attributable cleanup. No executable import grammar or alternate analytical engine. AI Assistance r27 and guide d26. Native Windows/Edge/N100 and Portable qualification pending. Production Build 28 and benchmark baseline unchanged.

# Build 56 — Research and documentation navigation

Build 56 adds three keyboard-accessible links to the workspace sidebar: Documentation, AI Assistance, and R&D & Benchmarks. The public LABS link opens a new tab only on user action, with noopener/noreferrer; no Suitcase data or credentials are appended, no automatic research fetch and no new usage analytics. The analytical workspace remains active. The guide links LABS and records the purpose, evidence scope, provisional rankings, connectivity dependency and no new command. AI Assistance r26 and user guide d25, including their downloadable formats. Candidate provenance labels updated; existing analytical engines, executable examples, grammar and artifact schemas remain unchanged. Isolated from qualified Build 55 r25/d24 source eb797c1dff3509731a6298c3b552001288da4af8 (run 50931018841). Production Build 28 and benchmark baselines untouched. Native Windows/N100 acceptance remains pending.

## Build 55 documentation-only revision r25/d24

Clarifies the measured seconds-scale tradeoff using the reviewed December 21 pooled N100 heavyweight medians: Build 28 92.296 s, Polars 90.167 s, DuckDB 96.234 s. The comparative field remains incomplete; whole-workflow differences are not isolated governance costs, and other arenas or repeated operations may have larger practical gaps. The AI Assistance web/Markdown/PDF and human guides align. No runtime, examples, grammar, production or benchmark scoring changes. Prior r24/d23 is preserved at source commit `d1383683ef3a89f7d892e43a75eff4cdd771175f` (qualification run 50929623048).

## Build 55 documentation-only revision r24/d23

Records the 21 December 2026 strategic development priority: performance is a maintained engineering guardrail, not the primary development driver. The focus is trustworthy analytical methodology, correctness, governance, usability, privacy, personal and institutional memory, and independent review. The canonical AI reference, web copy, PDF and matching human guide convey this direction. No changes to executable DS-WORKFLOW, DS-STEPS, DS-CALC, analytical engines, runtime, qualification boundaries, benchmark scoring or production Build 28. The previous r23/d22 documentation and qualified runtime remain historical evidence.

## Build 55 documentation-only revision r23/d22

Clarifies the **30,000 observed root files per SDIR snapshot** and **64 MiB serialized HTML per SDIR** publication/restore boundaries, not Suitcase storage or source dataset size limits. The Data Story inventory has its own independent 30,000-file bound; automatic recovery and Directory History budgets are separate. Runtime, executable languages, analytical engines, production, and benchmarking baselines are byte-for-byte unchanged from qualified r22/d21 source commit `96ed478f32fe684c399a1cb32f8f80a39b3a0b44`. No new unlimited-capacity claim; large-inventory Windows/N100 qualification remains pending.

# Build 55 — Navigable standalone SDIR candidate

Isolated from qualified Build 54 r21/d20 (f3bc77e8a9a54e241d6ed108a459151ad86e793f; run 50919283629). A newly published standalone SDIR opened as a hostless local file beside the Suitcase files supports double-click on linked filenames and keyboard-accessible Open file links. Only observed supported document/data/report/image filenames get safely encoded relative basename links; no absolute drive paths, traversal, executables, scripts, shortcuts, macro-enabled or unknown file types. Hosted/embedded reports and JavaScript-disabled viewing do not enable navigation. New tabs use noopener/noreferrer; the browser decides preview or download. No native Windows app launcher, installation, or guarantee of target existence/identity or access control. Open trusted files only. Search/sort cache original values; action labels are not metadata. Original SDIR/Receipt bytes and historical snapshots unchanged. Build 54 search/filter/group-local sorting and governance retained.

Why: reviewers, colleagues and future analysts can move from contextual discovery directly to retained evidence without copying long filenames or running Data Sculptor. Portable institutional/personal memory. AI Assistance r22 and user documentation d21; no new executable command, analytical engine or production/benchmark change. Native Windows/Edge/N100 qualification remains pending.

# Build 54 — Searchable standalone SDIR candidate

Isolated from banked Build 53 r20/d19 (`e5fe8698e7afbb5d8383ae0bed7471902cd05be4`). Production Build 28, analytical engines and benchmark baselines are unchanged. New SDIR HTML reports allow offline global search across all table columns (hidden metadata included), combined per-column filters, ascending/descending group-local sorting, result row count, and reset to published order. Sizes sort by exact bytes, source column ordinals numerically, and text naturally; empty values last, stable ties. Existing grouping, historical context, reveal and print controls remain. Filtered printing identifies the active view; no original report, manifest, Receipt or source data is edited. Older SDIRs do not acquire new controls. JavaScript-disabled readers retain static content. Filters are not redaction.

**Why:** accessible, context-aware institutional and personal memory for reviewers and recipients who do not have Data Sculptor. AI Assistance r21 and human guide d20 describe scope, use and limitations; no new executable command. Browser acceptance uses Linux Chromium and simulated filesystem permission APIs; native Windows/Edge/N100 remains pending.

# Build 53 — DS-DATASTORY Directory History candidate

Isolated from banked Build 52 runtime plus its qualified documentation-only r18/d17 update. Build 53 adds Directory History and scope-aware current annotation restoration to DS-DATASTORY. All five metadata fields are displayed, each eligible SDIR and linked Certificate's exact bytes are checked against its unique successful publication Receipt, and changes are compared only against a validated in-scope recorded predecessor. Filtered rows require selected evidence references; complete current inventory opt-in does not broaden annotation scope. No source file bytes are scanned or historical artifacts modified. No fixed SDIR-count limit: all scoped eligible publications are processed incrementally within the actual 200,000 retained-observation and 64 MiB metadata/output budgets. Resource omissions are counted, bounded validated history is retained, and current annotations withheld if latest cannot be established. Explicit limits and ambiguity handling; no executable language, analytical engines or production changes. AI Assistance r20 / human documentation d19. Native Windows/Edge/N100 acceptance pending.

## Why: institutional and personal memory

An analyst can understand what the current files mean and how a Suitcase evolved, without conflating historic metadata with live observations. Modified or new files are not assigned stale annotations; deleted items remain visible in historical snapshots. Directory observations are not file-content verification. Reviewers can follow the exact publication certificate and predecessor rather than assuming chronological adjacency or inferring a rename.

# Build 52 — DS-DIRECTORY session continuity candidate

Build 52 extends the isolated Build 51 SDIR baseline without changes to the analytical engines, executable language, production Build 28 or benchmarking baselines. Newly opened and certified Personal Suitcases automatically restore the latest uniquely valid SDIR by canonical UTC filename timestamp, verify the exact report bytes against the retained successful Receipt and recorded Certificate reference, and reconcile metadata by exact observed filename, size and last-modified time. Invalid newer candidates are reported and skipped. Equal-time competing valid snapshots or exhausted search bounds require explicit selection. The automatic operation is read-only, runs once per newly opened certified Suitcase, and does not replace drafts or historical selection on refresh or in-place recertification. Publication remains explicit and immutable. AI Assistance r17 / human documentation d16. Native Windows permission and rename qualification remains pending.

## Banked Build 52 and evolving-Suitcase documentation
Qualified release r17/d16 is preserved at `baseline/build52-qualified` (7ad564a97e788610ea9683a41ade880714035a3b). Qualification run 50907359750 passed 296 automated tests and Linux Chromium simulated filesystem acceptance. Documentation-only r18/d17 explicitly explains current-filesystem authority, exact observation matching, new/modified/deleted/renamed files, skipped annotated entry counts, immutable historic snapshots, and why same-size/same-time replacements cannot be independently detected by observation matching. No runtime changes or production promotion. Native Windows/Edge and N100 acceptance remain pending.


## Inherited Build 51 — DS-DIRECTORY candidate

New isolated candidate based on the banked Build 50 governance baseline and r15/d14 documentation. Production Build 28 and benchmark baselines remain unchanged. DS-DIRECTORY preserves existing groupings and artifacts while adding five optional visible-by-default metadata columns (two descriptions, row highlight colour, text colour and tags), search including hidden columns, group-local sorting and Add/Edit Metadata. User-authored drafts are retained by explicit SDIR publication with a linked RCPT. Load an explicitly selected prior SDIR with the matching report digest and exact observed file name/size/mtime; no source integrity or authentication claim. No executable language changes. All AI Assistance formats and human guide explain personal/institutional context, handover and independent review (r16/d15). Native Windows permission and strict rename qualification remain pending.

Specification: https://docs.google.com/document/d/1zEg-7qC_InoEiqy0P9JGZ5ctD8p0ubsEEswVMJpVcVU/edit

# Inherited Build 50 — Project governance candidate

Isolated from frozen Build 49 (r10/d09); production Build 28 remains unchanged. Required Certifier ID and optional Project ID accept Unicode identifiers. Project context is recorded in newly issued Certificates only; historical records are not rewritten. DS-DATASTORY filters exact linked Project IDs and records effective scope. No executable workflow grammar change. DS Portable is out of scope. Native Windows/Edge qualification remains separate.

## Inherited DS-DATASTORY capability

Built on frozen Build 49 documentation baseline `f5110d0c5e8eaad6a36993b8c38f1539ec4c4954`, which inherits frozen Build 48. Production Build 28 and all existing analytical engines and earlier benchmark baselines are unchanged.

Specification: https://docs.google.com/document/d/1eLGmPgGckKtnveSvePTwwRocTMHMKho7KNf94kKGf3w/edit

## Feature
Choose and certify a Personal Suitcase, open DS-DATASTORY, inspect retained evidence, choose period, exact independent Certifier, Certificate and Project ID filters, report sections, selected supporting artifacts and optional narrative. Preview the exact output size and evidence scope. Generate and save an immutable `__DS__DSTR__<UTC>__<UUID>.html` plus exact linked RCPT. Download the HTML, read offline, navigate, search and print. Output schema 1. Current inventory and dictionary snapshot inclusion outside filtered history is explicit.

Reads only bounded metadata, retained selected results/charts, and explicit fingerprint CSV manifests; no analytical kernel invocation, raw source/column scans or input hash recalculation. No historical source-file digest verification; selected SDIR and linked Certificate bytes are checked against their publication Receipt in Build 53. Active Certificate verification and the digest of the newly created HTML are separate publication checks. Filename matches do not prove unchanged contents. Two staged artifacts with readback, collision refusal, rollback of owned files on failed commit, no overwrite. Single-user Suitcase semantics apply; filesystem does not support atomic two-file transactions.

## Known candidate limits
- Retained certified records are interpreted only where known; unknown formats, missing fields/refs, historical Certificate digests not recomputed except linked SDIR publication validation in Build 53. Stored Work Order files are inert, Master Work Order hierarchy only where retained in aliases/maps. Explicit SMAP/Receipt relationships, not graph reconstruction.
- Full-width recorded dictionary data supports 16,384 ordinals. Exact historical header names require retained source-bound HINV evidence; sparse DICT versions alone cannot reconstruct headers. No source scans.
- Existing PNG graphics only; unsafe or unsupported SVG is explicitly declined. No companion file hyperlinks (exact names and in-document anchors instead). Results and graphics are selected and opt-in. Author narrative is free text. No new executable DS-WORKFLOW or DS-STEPS command.
- Inventory cap 30,000 root files, each metadata artifact 16 MiB, cumulative metadata bytes 64 MiB, each PNG 8 MiB and 16 million pixels, each CSV 200,000 rows, generated HTML 64 MiB. Limits are explicit; resource/performance qualification on N100 pending. Large or missing metadata is disclosed; oversized report refuses. Certificate access uses existing bounded canonical authorization. File metadata change detection is best-effort, not a filesystem lock.
- Linux Chromium fixture uses simulated filesystem/permissions; native Windows/Edge and Chrome strict rename, resource and operational qualification remain pending.
- AI Assistance language reference r15; human documentation d14; 69 tasks, including GUI-only walkthroughs for institutional knowledge transfer, regulated evidence review and personal knowledge retention after a year; original executable grammar and examples preserved.

## Qualification
The Build 50 runtime and r11/d10 documentation baseline passed the complete isolated GitHub Actions qualification (run 50887497538). The banked r12/d11 release also passed full qualification (run 50889078653) and remains unchanged at baseline/build50-qualified. Revision r13/d12 added the product philosophy, personal/institutional memory and independent analytical review procedure and passed full qualification (run 50894288476). Revision r14/d13 explains why DS-CALC, DS-WORKFLOW and DS-STEPS exist, their complementary relationship to governed evidence, and the explain-before-generating AI authoring principle; it passed full qualification (run 50898893856). Revision r15/d14 updates the documentation scope. Cross-Suitcase search remains prospective. No runtime or workflow grammar changes.
Run `node --test governance.test.cjs ai-documentation.test.cjs user-documentation.test.cjs fingerprint.test.mjs datastory.test.cjs`, `node verify-composition.cjs`, `node metadata-smoke.cjs`, `node engine-smoke.cjs`, and `node browser-smoke.cjs`. See isolated candidate Actions for results. Regenerate guides with `python generate-ai-docs.py && python generate-user-docs.py`.
