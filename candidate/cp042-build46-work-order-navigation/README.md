# CP042 Build 46 — Persistent Work Order Navigation (LABS candidate)

See [the Build 46 navigation design and qualification record](BUILD46-NAVIGATION.md). All Build 45 operations and language formats are carried forward unchanged. The [official user documentation](docs/) provides a searchable How-To Guide and Feature Dictionary (d01); [Markdown offline copy](docs/USER-DOCUMENTATION.md) and [printable PDF](docs/USER-DOCUMENTATION.pdf). Unimplemented features and missing details are explicitly marked TBD; the r04 AI language contract is unchanged. The Build 46 [AI language reference](DS-WORKFLOW-LANGUAGE-REFERENCE.md), [AI Assistance page](ai/), and downloadable PDF are regenerated and fingerprinted for this candidate. Group-wise and sequential DS-CALC remain unimplemented; historical build numbers below are not release commitments.

---

# CP042 Build 45 — DS-CALC: Create Calculated Column (development candidate)

Isolated cumulative continuation of Build 44 public commit 0a48ba0ccecca97fecba9bfb374429b98bd1da87; private Rust base a609ce764d7d3723202b3972040365ff3d88debc. Only this isolated candidate directory is added or amended on feature/ds-calc. Production, benchmark and previous candidates remain untouched.

- Original versioned DS-CALC row-wise programs: explicit scalar types, local variables and assignment, arithmetic/comparisons, short-circuit Boolean logic, IF/ELSE IF/ELSE, CASE, bounded FOR and collection iteration, nested blocks, RETURN, source and derived COL references, zero-based ROW_NUMBER(), mathematical, Unicode text, canonical Gregorian date/time and conversion functions, comments and explicit missing/row-error policies. Constant/identity-only calculation needs no COL inputs. Group-wise and sequential modes remain planned, not supported in Build 46.
- Syntax-highlighted editor and line numbers, keyword/function insertion and exact COL insertion, UTF-8 .dscalc import/export, syntax and governed DATETIME binding validation with descriptive diagnostics, read-only first-ten-row input/output preview, output alias/comments, progress and precommit cancellation. A valid syntax result does not guarantee data-dependent evaluation.
- Dependency-free Rust/WASM compiler and bounded reusable AST evaluator, canonical COL state machine, adaptive bounded streaming, no arbitrary code, external runtime imports, dataframe or intermediate dataset. Program 64 KiB/8192 tokens, 32 COL refs, 128 slots, 32-level nesting, 1000 collection members, 10000 evaluation steps and 8 MiB temporary evaluator allocation budget per row; 1 MiB encoded record, 16 MiB aggregate windows and 128 MiB WASM ceiling. WASM SHA-256: a5faaa6c8a0210a27f124b2245aa8fa1b123def947e3c0652b1cfcd044af0157. Private source feature/ds-calc, cp042/ds-calc.
- Governing DATETIME sources: only compatible normalization COLs with a successful verified Receipt, registered Work Order, exact Store/SRID/SMAP lineage and SHA-256. New normalizations pin the independently checked output hash; compatible historical receipts lacking one are verified by exact bounded replay. Raw text cannot become DATETIME by conversion or assignment. DATE constructs explicit dates. BLK is missing; TXT/UNK/AMB are row errors unless configured as missing. Malformed fields/evidence refuse regardless of row-error policy. Calculated date output needs re-normalization before reuse as a DATETIME column. Proof is recorded in physical Work Orders and Receipts and re-established on workflow imports.
- One new COLM with UTC/UUID identity, one successor SMAP, original SRID, no changes to original artifacts. Staged canonical readback plus SHA-256 verification, program and source/output hashes, receipt with counts, policies, settings and comments. Refusals clean attributable staged files; uncertain promotion is reported rather than certified.
- DS-WORKFLOW CALCULATE COLUMN CONFIGURATION embeds exact UTF-8 program and policies, DS-STEPS, editable imported and read-only executed snapshots, and regenerated external AI Assistance Markdown, HTML and PDF. See Calculate-Score.dscalc / .dsworkflow and Calculate-Date-Offset.dscalc / .dsworkflow.
- Local qualification: 10 native Rust tests; 177 candidate tests (165 inherited, 12 DS-CALC); 74 historical workflow tests; verified composed launcher and smoke on disposable certified 14-row Store with source and previously derived COL, edited imported program, read-only preview, exact byte output, immutable antecedents, successor SMAP and Receipt, manual row identity, row-error refusal cleanup, exact executed source export. One-million-row independent streaming oracle: 1,000,000 rows, 15,073,280 peak WASM bytes, 12,461,458 input bytes, 15,462,416 output bytes, final SHA-256 762ebb55bbcb0f5a8c3fe8f786517d6b0f695a9a9fdfc27a29ca05e92097075c matched. See qualification-calc-result.json. Governed date smoke additionally verifies actual normalization lineage, hash-backed and older replay-backed date columns, read-only validation/preview, actual missing exception handling, exact COL and Receipt, raw lookalike and legacy tamper refusal. An independent 1-million-row Gregorian date offset oracle matched output SHA-256 02a0207cb7425c561d85f18a02bed4db2585b089778d060c14cb749f0beedabb, 235,296 missing rows, zero errors, peak WASM 10,813,440 bytes; see qualification-datetime-result.json. Not formal hardware benchmarks.

Run: node --test *.test.cjs; node latest-build30-regression.cjs; node verify-composition.cjs; node smoke-build-csv.cjs; node qualification-calc.cjs; node qualification-datetime.cjs. Native Windows/Edge real File System Access API and interactive editor layout, heavyweight StatsCan and formal N100 qualification remain pending. Use disposable Suitcases only. No deployment.

---

# CP042 Build 44 — Grouped Describe Column (development candidate)

Cumulative, isolated continuation of Build 43 public commit `8b3e98c5ef8d641de0bae37fc7e0f3eb56e7d022`. Production, benchmarks and previous candidate directories are unchanged.

- Optional 1–8 ordered grouping columns from the same certified current Store; independent group whitespace and target missing/whitespace settings, configurable 1–256 group limit (128 default) and 1–32 chart limit (12 default), full governed mask handling. Exact deterministic first-encounter group IDs and full decoded UTF-8 keys.
- Rust/WASM aligned single-pass partition using the existing canonical COL parser; exact Build 41 statistics per group, bounded in-memory chunks and private OPFS spool, strict refusal on resource or geometry failure, cancellation and progress. Separate grouped/ungrouped paths preserve prior functionality. Partition WASM SHA-256: `d8f9ec036c312b78d51318e8b79b59a255c6a6623aa648c9f03fe5d4fe5aa4d2`. Private source branch feature/grouped-describe-column, cp042/grouped-describe-column.
- One long-form governed report with run totals and complete group statistics, multi-panel histograms and shared-scale comparative boxplot, SVG/PNG, aliases/comments, independent SHA-256 readback and Receipt. No new Store or successor SMAP.
- DS-STEPS and DS-WORKFLOW optional GROUP BY CONFIGURATION grammar, syntax highlighting, editable GUI import and executed export; updated AI Assistance HTML/Markdown/PDF. See Describe-By-Group.dsworkflow and language reference.
- Local verification: 8 Rust native tests, 165 candidate tests, 74 historical tests, composed GUI and worker smoke, CSV/SVG/PNG and Receipt hashes, immutable Store, 1,000,000 rows in 5 exact groups with forced 1 MiB physical-disk spool (qualification-grouped-result.json). Real Chromium smoke script is supplied, but this executor has no Chromium binary; native browser OPFS and Windows/Edge plus formal N100 qualification remain pending.

Run: node --test *.test.cjs; node verify-composition.cjs; node smoke-build-csv.cjs; node latest-build30-regression.cjs; node qualification-grouped.cjs.

# Prior Build 41 — Describe Column (development candidate)

Cumulative continuation of Build 40 public commit bdd94d93c50699c40752775ccf43ce37c71edb23. The new candidate is isolated in this directory on feature/describe-column. Production, benchmark and historical candidates are unchanged.

- Explicit certified Store and one source/derived COL, optional compatible governed mask expression, aliases/comments, three modes (automatic, general, numeric subset), four whitespace policies, editable missing markers and blank policies. Exact nonmissing text distinct/singleton/duplicate counts, Unicode scalar lengths, row coverage/completeness and finite/invalid/nonfinite numeric classification.
- Full-population numeric report: sum, mean, Type 7 quartiles and user percentiles, median, extrema, range, IQR, sample SD/variance/SE, adjusted Type 2 skew/excess kurtosis, configurable trimmed mean, raw and scaled MAD. R Tukey hinges and 1.5-IQR observed whiskers; exact outlier counts with up to 1,000 displayed observation markers. Binary64 numeric interpretation, explicit not-applicable/numerical-limit statuses, precision warning at |x| ≥ 2^53. See the versioned language reference for formulas and edge cases.
- Histogram automatic Freedman–Diaconis/Sturges fallback, explicit count/width, optional bounds, frequency/percentage and customized independent chart properties; bounds do not alter descriptive statistics. On-screen report and SVG/PNG downloads. Mandatory DSC report CSV and selected governed chart exports, strict staged SHA-256 readback and Receipt. No new COL/MASK/SRID or successor Store SMAP. Existing WKO registry may be saved. No source modification or data transfer.
- Rust/WASM kernel derived from Build 35/36. Strict canonical CSV/UTF-8 and mask validation, bounded 4 MiB windows, 1 MiB field, 256 MiB aggregation-estimate limit, 384 MiB WASM linear-memory ceiling. Exact text and numeric weighted aggregation and sorted-run merge, length ranks, stable weighted moments, independent numeric and absolute-deviation scans. Browser-private scratch only on spill and cleaned on success/failure; no dataframe, no transformed intermediate dataset, no approximation fallback. Private source: feature/describe-column, cp042/describe-column. WASM SHA-256: 9bc70e527285b0c07c93b76a71bd8b02d68f24f9086699f79ea4299c9d233de1.
- DS-STEPS and DS-WORKFLOW round-trip includes Describe Column settings, filters and comments, selected Store/COL, manual and imported execution, executed workflow snapshot, performance/receipt evidence and external AI Assistance page/Markdown/PDF. See Describe-ID.dsworkflow. Single Work Order execution guard preserved.

Local verification: 8 native Rust tests, 140 candidate tests (9 new Describe tests), 74 integrated historical workflow tests, frozen engine composition, inherited frequency qualification, and full composed 14-row Suitcase smoke including CSV, both SVG and PNG charts, verified receipt and original data/Store integrity. One-million-row synthetic physical-disk scratch qualification used 500,000 exact distinct numeric values, a forced 16 MiB map estimate, 39 sorted runs, six merge groups, 50,659,328 peak combined WASM bytes and 27,416,960 peak scratch bytes. Exact count, rank, median, quartiles, MAD, mean/variance within binary64 tolerance, and all histogram counts were checked against an independently calculated distribution; SHA-256 verified. See qualification-describe.cjs. This is not formal native Edge/Windows or Data Games performance evidence. The independent R oracle script is included for lab verification, but R/psych were not installed in this executor, so direct R comparison is pending. Use disposable certified Suitcases only.

Run from this directory: node --test *.test.cjs; node verify-composition.cjs; node smoke-build-csv.cjs; node latest-build30-regression.cjs; node qualification-frequency.cjs; node qualification-describe.cjs. The canvas shim uses @napi-rs/canvas when available; the actual browser uses Canvas. R oracle: Rscript verify-describe-r.R numeric_fixture.csv report.csv 10, after applying identical filtering/missing/whitespace policies.

# CP042 Build 40 — Replace Text (development candidate)

Isolated cumulative continuation of Build 39 public commit `7fd96e95fc616b5a37f08ed38b362d0be6251552`. Only this new candidate directory is added; production, benchmark and historical candidate files remain unchanged.

- Explicitly choose a current certified Store and exactly one source or derived COL. Replace literal character/string inside each value, independently of dictionary-based Replace Values. All occurrences (default), first, or rightmost (including overlaps); case-sensitive by default; deterministic Unicode scalar lowercase for insensitive matching, with original scalar boundary protection. Empty replacement deletes matches; empty Find is refused. No regex or recursive replacement.
- Apply all four Build 36 whitespace policies to the source before replacement, preserve literal parameters and replacement-introduced spaces. Editable unique output alias, comments and bounded first-ten-row read-only preview. No default column selection.
- One governed COL, one successor Store SMAP, original SRID and immutable prior artifacts. SHA-256 input/output provenance, full canonical row-count and SHA-256 output readback, Receipt with matched/unmatched/changed/unchanged/occurrences/empty counts. DS-STEPS, imported and executed DS-WORKFLOW, GUI, external AI Assistance Markdown/PDF and example workflow are updated.
- Rust/WASM with 4 MiB streaming I/O and output threshold, 1 MiB encoded record limit, 4096 UTF-8 bytes per literal parameter, reusable source-row scratch and 128 MiB hard WASM memory limit. No dataframe, per-row JS transform or intermediate dataset. Existing governed staged output promotion (not intermediate data) remains. Public WASM hash: `397994153b73d40fbba8fc97a5ef62dcc098dc655c93440dd3af798d1052a126`. Private source in feature/replace-text under cp042/replace-text.

Verification: 11 native Rust tests, 131 candidate tests (8 new Replace Text tests), 74 historical workflow tests, frozen engine and composition checks, inherited frequency qualification and composed application smoke. Direct WASM streamed 55,000 multiline Unicode rows across chunk boundaries, with independent output SHA-256 and bounded memory. Composed real-file Node browser shims executed a Build 40 transform on Build 39 derived COL, changing the replacement in the GUI; 14 rows, 5 matched, 11 replacement occurrences, 5 changed, immutable originals, exactly one COL and successor SMAP and a verified Receipt. Also selected a different physical original source COL in the GUI, with empty selection and Find rejected, and manual deletion/last occurrence plus executed workflow verified. Native Windows/Edge File System Access and formal N100/i7/Ryzen performance still pending. Use disposable Suitcases, not production.

# CP042 Build 39 — Split Columns (development candidate)

Isolated cumulative continuation of Build 38 public commit `72eb0ce6348fb1e9c654e32d3fb568d4862e55b4`. Only this new candidate directory is added; production, benchmark and historical candidate files remain unchanged.

- Split one source or derived governed COL into 2–100 output COLs. First/last/every literal delimiter, fixed scalar width, explicit positions, ASCII digit/non-digit and Unicode lower/upper case transitions. Optional strict inner quote-aware delimiter parsing is independent of the outer canonical CSV.
- Four Build 36 whitespace policies on each resulting component, empty padding, default retained unsplit remainder, explicit reject overflow, editable output aliases and comments, read-only preview and full-column width scan. No split into rows.
- Bounded Rust/WASM input, per-output drain thresholds share a 16 MiB aggregate budget with backpressure, 1 MiB encoded record limit and 128 MiB hard WASM ceiling; retain only at most 99 cut positions per source row. No dataframe or intermediate dataset. Build 38 merge kernel fingerprint is unchanged.
- One successor Store SMAP registers all output COLs from a successful run, with immutable SRID and prior artifacts, prepublication full canonical row-count and SHA-256 readback on every output, Receipt, lineage and complete Work Order configuration. Failure before commit cleans staged COL/SMAP output; refusal may leave a legitimate saved Work Order registry. Interrupted publication is reported, not certified. DS-STEPS and DS-WORKFLOW import/export, GUI and AI Assistance Markdown/PDF preserved and extended.
- Private Rust source in feature/split-columns under cp042/split-columns. WASM hash checked at runtime and recorded in receipts.

Local verification: 9 native split tests, 123 candidate tests (including 8 split WASM/DSL tests and all Merge tests), 74 historical tests, frozen-engine fingerprint and composition checks, inherited frequency qualification and composed application smoke. Smoke tests split Build 38 output into two governed columns with one successor SMAP/Receipt, preview and width analysis writing nothing, exact source/derived bytes, overflow refusal with no governed outputs or successful receipts, 100-column grouped publication, manual/imported/executed workflows, immutable originals. Direct WASM test streamed 25,000 rows to 100 output streams across I/O boundaries and checked exact hashes. Native Windows/Edge real File System Access and formal N100/i7/Ryzen performance are still pending. Use disposable Suitcases. No production deployment.

# CP042 Build 38 — Merge Columns (development candidate)

Isolated continuation of Build 37 public commit `56c388c13d66baf7643514ff583736447bc658b1`. Only this new candidate directory is added; inherited production, benchmark and candidate files remain unchanged.

- Ordered merge of 2–100 source or derived columns from one certified Store, literal separator presets/custom Unicode, four whitespace modes and explicit skip-empty control (default off).
- Rust/WASM consumes canonical COL streams in lockstep, with adaptive 16 MiB shared input budget, 1 MiB encoded record limit, one bounded output buffer and a hard 128 MiB WASM ceiling. No per-row JS transformation or dataframe.
- One governed COL and one successor SMAP, immutable originals/SRID, strict staged readback and SHA-256, Receipt, notes, bounded first-ten-row preview, DS-STEPS and DS-WORKFLOW import/export; one Work Order execution guard remains. Failure before publication cleans staged artifacts; saved Work Order registry versions remain, and interrupted publication is reported as uncertain.
- Source branch `feature/merge-columns` in the separate private repo, directory `cp042/merge-columns`. WASM SHA-256 is embedded and checked at startup.

Local verification: 7 native Rust tests, 115 candidate tests (including six new WASM/DSL tests), 74 historical tests, composed fingerprint and application smoke including prior features, new merged source/derived columns, reordered selection, preview, exact output bytes, Receipt and executed workflow roundtrip, immutable original row artifacts. Native Windows/Edge/File System Access and 29M reference performance remain unqualified; use disposable Suitcases. No production deployment.

# CP042 Build 37 — Replace Values (development candidate)

Isolated continuation of Build 36 public commit `0c7be2ada1c69ad23f7acd5647feb57caac23c5b`. Only this candidate directory is added; production, benchmark, and previous candidate files are unchanged. [Agreed specification](https://docs.google.com/document/d/1ab2JsGsoPi2EtyxweLLZ7H8ElEkeOoDEQ8e6TI33bP0/edit).

- Replace Values transforms one source or derived column through a local, certified Suitcase CSV dictionary. Exactly two ordered headers, Original Value and Replacement Value. Strict validation includes UTF-8, field counts, quoted commas/newlines, escaped quotes, LF/CRLF, optional BOM, empty fields and conflicting normalized duplicates. Header-only dictionaries are no-ops.
- Rust/WASM performs whole-value hash lookup and canonical COL writing in bounded 4 MiB chunks; simultaneous nonrecursive replacements, all four Build 36 Unicode boundary whitespace policies, optional case-insensitive Rust Unicode lowercase. Replacement and unmatched source values are preserved verbatim. 32 MiB input, 250,000 dictionary records, 64 MiB conservative map estimate, 192 MiB hard WASM linear memory limit; 1 MiB canonical record bound. Oversized dictionaries fail rather than truncate. No dataframe. Source kernel and reproducible build recipe are retained in the private source repository.
- Select, browse or drop a dictionary already in the certified Suitcase; the input CSV is a declared FILE dependency. Output alias and comments; case sensitivity and whitespace settings; DS-STEPS, DS-WORKFLOW import/populate/export, executed SHA-256 pin, Work Order, AI Assistance and Performance Console.
- Strict staged COL + successor SMAP, original SRID and existing columns preserved, row count and output SHA-256 reconciled before publication. Dictionary exact bytes fingerprinted during validation and again before committing. Receipt retains dictionary filename/hash/entries/unique mappings, matching settings, comments, UTC chronology, elapsed time and matched/unmatched/changed/processed counts. Failed validation produces no replacement artifacts; uncertain publication retains attributable evidence; a receipt failure after commit is explicitly reported.
- Exceptionally large dictionary research: evaluate exact disk-backed sorted or hashed index with OPFS batching, local partitions, deterministic duplicate validation and bounded page cache; avoid per-row storage requests or changing source row order. No external spill path in this initial candidate. Sequentially splitting an overlapping dictionary is not equivalent to simultaneous replacement.

## Verification

Run `node --test *.test.cjs`, `node verify-composition.cjs`, `node smoke-build-csv.cjs`, `node latest-build30-regression.cjs` and `node qualification-frequency.cjs` from this directory. Local qualification: six native Rust tests, 109 candidate tests (including nine replacement-specific tests), 74 integrated historical workflow tests, composed synthetic Suitcase smoke for Build 37 on both source and derived columns, full prior composed smoke, and frozen Build 19 / CP036 fingerprints. The replacement WASM test uses a 180,000-entry dictionary crossing the 4 MiB boundary and verifies 320,000 output records by SHA-256. Native Windows/Edge, native Suitcase filesystem behavior and formal performance qualification remain pending. Use disposable Suitcases only.

---

# CP042 Build 36 — Whitespace Handling (development candidate)

Direct continuation of Build 35 public commit `fb659da3477293f112a266c2ce961692ec69708c`. Only this new candidate directory is added. All production, benchmark and older candidate files remain unchanged. [Specification (Google Doc)](https://docs.google.com/document/d/1N6jmkXYMrif_UuN9aoMw29yQ2HZ9zo6TWszZOCE3AYs).

- Optional **Preserve**, **Trim leading**, **Trim trailing**, or **Trim both** for Normalize Date/Time, Create Filter Mask (including text, numeric, temporal, blank and exception predicates), and categorical frequencies/numeric histograms. New Work Orders default to Preserve; imported historical Work Orders without a policy retain their original kernel and behavior. Explicit date or numeric interpretation refuses remaining disallowed boundary whitespace rather than silently trimming it. Date whitespace-only values retain the BLK classification; explicit blank predicates retain their documented semantics. All comparison literals are preprocessed by the same Rust policy.
- **Trim Whitespace** is a separate Work Order using the governed COL publication path; select source or derived column, direction (default both), output alias and optional comments. New variable-length canonical CSV COL, successor SMAP, unchanged SRID and source; validate row count and SHA-256 readback. Interior whitespace, quoting, case, leading zeroes and Unicode normalization are unchanged. No intermediate transformed column for inline options.
- Unicode whitespace uses Rust `char::is_whitespace`, including NBSP and many Unicode separator characters; no removal of BOM or zero-width space. Existing CSV field/record bound (1 MiB), 4 MiB input chunks, bounded output. For frequency counting the inherited exact spill architecture and 384 MiB kernel maximum continue. No dataframe.
- The historical **Filter as Text** editor retains its old execution path. Selecting an explicit whitespace policy converts the current editor to Create Filter Mask with the equivalent predicate and carries the Store/input/alias forward. No previously saved Work Order or mask is rewritten.
- DS-STEPS/DS-WORKFLOW, WKO configuration and Receipt include explicit policy; SHA-256 pins distinguish the modern binaries from historical ones. Mask combinations, Preview Data and Build CSV do not trim values. Future Vector Joins are out of scope.
- New source kernels and reproducible build recipe are kept in private source branch `feature/whitespace-handling`, directory `cp042/whitespace-handling`.

## Verification

Run `node --test *.test.cjs`, `node verify-composition.cjs`, `node smoke-build-csv.cjs`, `node latest-build30-regression.cjs`, and `node qualification-frequency.cjs` from this directory. The composed application uses Node browser/filesystem and canvas shims. Local results: 17 native Rust tests; 100 candidate tests; 74 integrated historical workflow tests; 85 Build 30 tests; composition, governed synthetic Suitcase smoke, and exact 1M-row / 500k distinct padded-key frequency qualification with 20 sorted runs at a forced 16 MiB estimate target, 3 merge passes, 39,714,816 peak WASM bytes and identical SHA-256/reference rows. Native Edge/Windows, browser OPFS quota, GUI interaction and formal performance are not yet qualified; use disposable Suitcases before upgrading production.

---

# CP042 Build 35 — Frequency Distributions (development candidate)

Isolated continuation of public Build 34 commit `50fc021c85a7ae6decf340af1ecd058f100b9619`. All earlier candidate paths, production and frozen benchmark files remain unchanged.

## New in Build 35

- **Frequency Distributions Work Order** for one existing certified source or derived column, optional governed Boolean mask expression, alias, comments and explicit Run. Preserve exact decoded text (including leading zeros, Unicode, blanks and quoted multiline values). Output counts, percentages, cumulative counts and cumulative percentages in deterministic selected order; percentages are calculated using exact 64-bit counts and rounded to six decimal places with exact rational arithmetic. Case and whitespace are significant.
- Numeric histogram: explicit finite decimal/scientific interpretation, empty and invalid diagnostics, automatic or explicit range, 1–1,000 bins or a positive width, lower-inclusive / upper-exclusive bounds with final upper endpoint included. Constant values yield one bin. Histogram arithmetic uses finite IEEE-754 doubles; nonrepresentable boundaries fail explicitly. Fixed width can yield a narrower final bin.
- Dependency-free new Rust/WASM streaming aggregation kernel (source and build recipe in private source branch `feature/frequency-distributions`, `cp042/frequency-distributions`). 4 MiB input/output chunks, inherited 1 MiB canonical record limit; checked counters and fallible map allocations. Conservative 256 MiB aggregation-estimate target (not whole-browser memory), 384 MiB maximum frequency WASM linear memory; separate inherited mask kernel and bounded host buffers. Online sorted-run compaction, eight-way merge and second bounded external ordering phase for count sort. Run scratch is opened only on spill, in an isolated origin-private local directory with quota checks, per-run Web Lock when available, cleanup on completion and handled failure; stale locked namespaces older than 24 hours are cleaned only when positively unlocked. Source/mask inputs are streamed, no original source reads or dataframe. A missing/quota-exhausted OPFS path refuses exact high-cardinality runs rather than approximating results.
- CSV contains all categories/bins; paginated readback uses a bounded sparse output byte index and 512-byte display prefixes (100/250/1,000 rows/page). Categorical chart up to 100 visible bars including optional Other; default Top 20; ties follow the final table order. Chart labels are bounded UTF-8 prefixes; full values remain in CSV. SVG with customizable title, subtitle, axes, colours, orientation, counts/percentages, labels, dimensions (pixel-area cap); PNG uses browser-local Canvas rasterization. Chart cosmetic settings can be edited without rescanning for ordinary downloads; the run's governed chart exports are recorded with its settings.
- New governed FDS artifacts (CSV, SVG and/or PNG) with UTC/UUID filenames; alias/parameters, source and mask identity, scan counts and SHA-256 for each output retained in a Receipt. Stage and independently hash read back each artifact before strict rename; no new COL, MASK, SRID or successor Store SMAP. A Work Order registry may be saved. Unexpected partial publication is reported as uncertain; no successful Receipt until requested outputs are published. Existing workflow import/export, populated editable Workspace, DS-STEPS, execution/Performance Console and AI Assistance updated. Categorical reordering is a new Work Order run; chart appearance changes use the retained bounded summary.
- Native Edge/browser filesystem, OPFS quota behaviour and interactive layout are not qualified here. Qualification below includes the actual WASM kernels through Node, file-backed scratch and a native canvas adapter; it is **not** a production deployment or formal benchmark. Use disposable Suitcases before upgrading production.

## Build 35 verification

```sh
node --test candidate/cp042-build35-frequency-distributions/*.test.cjs
node candidate/cp042-build35-frequency-distributions/latest-build30-regression.cjs
node --test candidate/cp042-build30/*.test.cjs
node candidate/cp042-build35-frequency-distributions/verify-composition.cjs
node candidate/cp042-build35-frequency-distributions/smoke-build-csv.cjs
node candidate/cp042-build35-frequency-distributions/qualification-frequency.cjs
```

Five native Rust tests, 95 candidate tests (85 inherited and ten frequency-specific), 74 integrated legacy workflow tests; composed synthetic Suitcase exercises Build 35 on a derived column with combined governed filters, exact CSV, SVG and PNG rasterization through a native canvas shim when available, SHA-256 receipts, immutable Store inputs, workflow import/edit/export, and all Build 34 smoke checks including 500-row clipboard and the 100-column preview limit. Forced spilling matches no-spill CSV byte for byte in all four sort modes. Long keys crossing source and run chunks, malformed CSV, zero matches, numeric parsing, chart cap, and scratch cleanup on failure are tested. The controlled 1M-row file-backed synthetic qualification used 500,000 distinct keys with a forced 16 MiB aggregation target, 20 spill runs, 3 merge groups and 25,986,072 peak scratch bytes; every one of the 500,000 exported rows and the SHA-256 matched the independent reference. Observed frequency WASM allocation: 39,714,816 bytes. These are controlled observations in a Node physical-disk scratch adapter, not formal DS Data Games or native Edge measurements.

---

# CP042 Build 34 — Preview Data (development candidate)

Isolated candidate from public Build 33 commit `92c17d77553337f102d50113a8ef5f383552b9e9`. No production, benchmark, or earlier candidate files changed.

## New in Build 34

- Standalone read-only Preview Data workspace, with entry points from Suitcases and the current Store/individual column or mask in Suitcase Directory. Select and reorder up to **100** compatible registered source/derived columns and displayed masks combined, from any available Store column. The Store itself is not subject to this Preview-specific cap. Row Number and filter-only masks do not count. A Store with more than 100 data columns opens with the first 100 selected and displays that fact; bulk selection buttons state “Select first 100” when applicable. At the cap, deselect an artifact before selecting another. A searchable, paginated picker and order controls avoid rendering the full schema. The grid loads only a horizontal viewport plus bounded overscan, preserves global column positions, and supports direct jumps. A displayed mask is independent of filtering.
- The user-facing column and inclusive range are **Row Number**, **Start Row Number**, and **End Row Number**. The exact existing custom Base64 SRID decodes to Base10 starting at **0**; filtered rows retain their original identity. No renumbering, rewrite or new SRID.
- First/last 1,000 matching original rows, in original order, or a paginated inclusive Row Number Range. Reuse the Build 33 Boolean expression grammar, masks and limits. Default 50 rows; 100/250 optional. Cursor navigation for filtered ranges; unknown total is reported honestly. Pinned row numbers and headers, keyboard/shift-selection, expandable full cell, exact cell/selection/copy page across all selected columns or copy loaded columns (8 MiB clipboard bound and manual fallback). Empty and zero-match states remain read-only.
- Dependency-free new Rust/WASM preview kernel owns strict canonical single-column CSV decoding, UTF-8/record validation, field prefixes, exact custom SRID decoding and identity reconciliation, logical record checkpoints and bounded match selection. The existing pinned Rust/WASM mask Boolean kernel is reused; direct fixed-width slices of SRID and masks validate all supplied tokens/identities. Browser JS handles reviewed file bindings, bounded asynchronous slices, expression structure, cancellation, UI and clipboard.
- Volatile sparse checkpoints every 4,096 logical records, adaptive stride for very large counts, per-column max 512 KiB and global 4 MiB checkpoint cache. Checkpoints must be contiguous and validated, with cache eviction and invalidation after Suitcase scan/certification change or refusal. Reads up to 4 MiB, 1 MiB canonical record bound, 512 UTF-8-byte cell display prefixes (at a valid codepoint boundary), at most 250 rows per page and a 4 MiB decoded cell-prefix payload for the current horizontal column window, independent of total selected columns, lazy full-cell retrieval, no persistent index. Fixed-mask windows use 32,768 rows maximum; no original source CSV, intermediate file, dataframe, write API, new Work Order, Receipt or successor SMAP. 
- Require certified Suitcase, current map, registered compatible identities and stable file snapshots; validate the actually inspected records and refuse corruption, changes or cancellation. A preview is not a whole-artifact integrity certification. Existing operations and syntax remain unchanged. The Performance Console reports selected versus loaded columns, request/phase, bytes, reads, logical records, mask rows, checkpoint hits/misses, combined WASM peak and zero outputs/writes.
- Cold last preview uses a strict bounded forward pass from proven anchors to EOF to reconcile row count; fixed-width MASK matching scans backwards. Reverse parsing of variable-length COL records is intentionally not enabled before proof that cold tail alignment is correct. Warm tail/range pages seek from valid checkpoints without returning to the beginning.
- Rust source and reproducible build recipe live in private source `feature/preview-data`, `cp042/preview-data`. WASM payload/fingerprint in preview-core.js, with both the kernel and new assets fingerprinted in the launcher. AI guide explicitly distinguishes read-only Preview Data from executable DS-WORKFLOW.

## Build 34 verification

From repository root:

```sh
node --test candidate/cp042-build34-preview-data/*.test.cjs
node candidate/cp042-build34-preview-data/latest-build30-regression.cjs
node --test candidate/cp042-build30/*.test.cjs
node candidate/cp042-build34-preview-data/verify-composition.cjs
node candidate/cp042-build34-preview-data/smoke-build-csv.cjs
```

Native Rust: 5 tests. Candidate: 85 tests (76 inherited and 9 preview-specific); 74 integrated prior workflow tests and 85 unchanged Build 30 tests. Composed application smoke uses real disposable synthetic files through a Node browser filesystem shim; confirms prior normalization, masks, Build CSV, workflows and retained Receipts, then verifies first/last/range preview with original decimal identities, filters, zero changed or added files, and Performance Console telemetry. A second actual materialized 500-row Store verifies 50/250-row navigation, exact copied page text, and byte-for-byte immutable files. A synthetic certified Store with 500 governed data columns and one mask verifies the 100-artifact selection cap, explicit default/first-100 behavior, refusal of the 101st selection, selection of physical column C500, independent filter-only mask evaluation, displayed-mask slot accounting, direct horizontal jump, exact clipboard and immutable files; the 4 MiB decoded viewport bound is independently tested. The existing Build CSV and mask-expression limits are unchanged.

Synthetic 1,000,000-record quoted multiline column: cold last scan read 10,000,006 COL bytes; warm nearby page read 46,726 COL bytes; checkpoint array 1,960 bytes. These are controlled I/O observations, not native-browser or formal DS Data Games timings. Corruption, sparse/zero masks, Unicode, clipboard quoting, large cell expansion and cancellation are covered by the new kernel/host tests.

Native Windows/Edge, real File System Access API, interactive clipboard/layout qualification, the 29M fixture and formal Speed/Effort/Greed tests are pending. Local Chromium executable is unavailable, so the composed smoke is not a real browser UI test. Use disposable Suitcases only. No deployment or benchmark replacement.

---

## New in Build 33

- Extend Build CSV Work Order: one current certified Store; select/reorder 1–32 original or derived columns; select reusable existing compatible masks, edit a Boolean expression using insertion controls (AND, OR, unary NOT, parentheses and XOR), see fully parenthesized logic and highlighted DS-STEPS, choose a new CSV filename and optional comments.
- Up to 32 distinct mask streams, 127 expression nodes and depth 64. No masks means all rows. Source/derived values remain text, canonical CSV quoting and relative SRID order are preserved. A zero-match run writes a header-only CSV.
- The verified Build 32 Rust/WASM Boolean kernel evaluates each expression operation over bounded mask windows; the unchanged CP033 Rust/WASM kernel performs ordered CSV reconstruction. JS only parses/compiles structure, binds artifacts and transports buffers. A virtual effective mask is streamed in memory; no intermediate mask file and no original source CSV read. Repeated mask aliases share one stream. Existing source and WASM binaries are unchanged (no new Rust compiler invocation required).
- The inherited 4 MiB maximum input window and 1 MiB field limit remain; adaptive windows account for columns, distinct masks and expression depth. Strict validation includes every physical token and selected logical record, original SRID verification, output row/byte readback and input stability. Final deliverable is a new ordinary CSV; no successor Store SMAP, SRID, COLM or MASK. A saved Work Order registry SMAP may be added. Errors/cancellation refuse publication or report uncertain publication evidence.
- Governed Receipt records Store/current SMAP/SRID, physical and logical expression, ordered input identities, output filename and bytes, rows examined/exported/excluded, comments, certification, both WASM fingerprints and I/O counters. A streaming output SHA-256 is deferred; structural readback and byte/row counts are mandatory.
- DS-WORKFLOW import/export, GUI population/editing, current and executed snapshots, read-only syntax highlighted DS-STEPS, AI Markdown and PDF guide, Execution/Performance consoles and offline HTML export. Single executable Work Order guard remains. Historical parsers remain intact.

## Build 32 addition

Create Filter Mask and Combine Filter Masks are standalone Workspace Work Orders. They preserve every row and all input artifacts, generating one BOM + MSK + LF + 0/1 LF per source row, under __DS__MASK__YYYYMMDDTHHmmssSSSZ__UUID-v4.csv. A successor SMAP associates the alias with the existing Store and SRID. Comments round-trip in DS-STEPS and DS-WORKFLOW, are saved with the governed Work Order, and are not executed. Exact decimal comparisons, canonical date ranges, text comparisons, physical blanks and reserved exceptions are supported, as are AND/OR/NOT/AND_NOT/XOR of existing masks. Rust/WASM handles evaluation, strict streaming CSV decoding and independent output readback. The host controls file access, certification, receipts and GUI, with the same 4 MiB windows and 1 MiB source record bound. The mask policy is DS-MASK-1-RUST-WASM. The original Filter as Text remains for compatibility.

The private Rust source is in feature/governed-filter-masks under cp042/governed-filter-masks; the WASM payload and fingerprint are embedded in mask-core.js. The source build recipe pins the checksum. Searchable distinct-value checklist and relative dates are deferred. The existing single-Work-Order execution guard remains.

## Preserved Build 31 implementation

- Rust owns canonical CSV record decoding, UTF-8 checks, calendar interpretation (including Gregorian leap years, fractions, Excel modes), output encoding, exception classification, streaming counters and independent output readback.
- Browser JS only hosts the verified WASM module, transports bounded chunks, presents the GUI/sample, and uses the existing certified Suitcase, publication, Work Order and Receipt machinery.
- 23-character successful output: YYYY.MM.DD.HH.mm.ss.SSS (17 ASCII digits and six periods). Policy DS-DATETIME-2-RUST-WASM-DOTTED replaces the earlier compact development policy; no historical COL is changed. The 23-character representation is canonical for all modes; automatic recognition accepts both dotted and supported compact input. BLK, TXT, UNK and AMB are three-letter exception tokens in the same column. No timezone assumptions or conversion.
- One new COLM with UTC/UUID identity and one successor SMAP, sharing the existing SRID; originals remain untouched. Optional alias and comments; DS-STEPS, DS-WORKFLOW and AI assistance are updated.
- Latest Build 30 presentation preserved: syntax-highlighted DS-STEPS and workflow viewer (Original/Current, Copy), both syntax-highlighted consoles with self-contained offline HTML exports, editable populated Workspace, canonical MASTER WORK ORDER / WORK ORDER / EXECUTE syntax with legacy imports, and manually executed workflow snapshots. Normalize Date/Time also reports processing and phase timing to the Performance Console.
- Automatic, preferred DMY/MDY, enumerated explicit formats, and explicitly selected Excel 1900 or 1904 modes.
- Module uses 4 MiB input/output buffers and a 1 MiB canonical source record bound. An invalid governed source or bounded-record violation refuses the Work Order rather than silently changing row cardinality.
- Rust source and reproducible build recipe reside in the private source repository branch feature/normalize-datetime; WASM payload and its SHA-256 are embedded in normalize-core.js and pinned by the candidate launcher. The Work Order and Receipt record the policy, output format and WASM SHA-256. Historical compact-policy Work Orders remain inspectable, and must be replaced by a new version for execution.

## Verification

From repository root:

```sh
node --test candidate/cp042-build33-build-csv/*.test.cjs
node candidate/cp042-build33-build-csv/latest-build30-regression.cjs
node --test candidate/cp042-build30/*.test.cjs
node candidate/cp042-build33-build-csv/verify-composition.cjs
node candidate/cp042-build33-build-csv/smoke-build-csv.cjs
```

Local verification: 76 Rust/WASM, workflow and console tests, including one-million-row Boolean composition, strict malformed-token/short-read rejection, split windows, repeated masks and workflow round trip. Composed synthetic Suitcase (real files, Node browser filesystem shims) verifies Build 32 normalization/mask work orders, nested Boolean projection, zero-match header-only and unfiltered export, reordered source/derived COLs, UTF-8/quoted multiline fields, exact bytes, comments, edited imported workflow, manual executed snapshot, no overwrite, immutable original artifacts, retained Receipt and no intermediate MASK/scratch after success.

## Qualification limits

Native Windows/Edge, real File System Access API, GUI layout, 29M StatsCan, formal performance/benchmarks and production release are pending. Use only disposable Suitcases; older builds may reject successor Store SMAPs introduced by Build 31/32. No production or benchmark deployment has occurred.


## Build 42 — Split CSV Files

Standalone local utility on Build 41. See the language reference and Split-Crime-CSV.dsworkflow. Reuses the Build 37 strict Rust CSV state machine generalized for arbitrary header widths and raw logical records. Pinned WASM, bounded streaming, optional split manifest, independently verified part hashes, standalone receipt, cancellation and best-effort cleanup. External AI Assistance is generated from the updated reference. No production or benchmark deployment. Native Edge filesystem and formal N100 qualification pending.


## Build 43 — Combine CSV Files

Adds manual ordered combination and manifest-verified byte-identical reconstruction on Build 42; reuses the same pinned strict Rust/WASM parser. Includes strict schema validation, incremental hashing, verified output readback, status receipts, standalone workflow imports/exports, DS-STEPS and regenerated AI Assistance Markdown/page/PDF. See Combine-CSV-Files.dsworkflow; adapt inventory to actual manifest. Real native browser permission and heavyweight N100 qualification pending. No production or benchmark deployment.
