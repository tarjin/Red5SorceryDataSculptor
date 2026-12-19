# CP042 Build 33 — Build CSV from Governed Filter Masks (development candidate)

Isolated candidate from public Build 32 commit a2442b93411ff85db677eef28199fb73d1b3a2f4. No production, benchmark, or Build 32 candidate files changed.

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
