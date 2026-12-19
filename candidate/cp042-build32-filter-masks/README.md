# CP042 Build 32 — Governed Filter Masks (development candidate)

Isolated from Build 31 (feature/normalize-datetime) and all production and benchmark builds. Integrates the latest Build 30 from main commit 9b1c5b251704dc01e21ff9acacf566d07893cdd5 (active UI 8adf99f10df60c81), retains its frozen base engine and fingerprints, and adds a separate Rust/WASM normalization kernel. Do not merge, deploy or use with a production Suitcase until qualified.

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
node --test candidate/cp042-build32-filter-masks/*.test.cjs
node candidate/cp042-build32-filter-masks/latest-build30-regression.cjs
node --test candidate/cp042-build30/*.test.cjs
node candidate/cp042-build32-filter-masks/verify-composition.cjs
node candidate/cp042-build32-filter-masks/smoke-normalize.cjs
node candidate/cp042-build32-filter-masks/smoke-masks.cjs
```

Local results: 4 Normalize Rust native tests plus 5 MASK Rust native tests, 71 Rust/WASM, workflow and console tests (including one million rows, byte-boundary tests and both HTML console exports), 85 unchanged latest Build 30 tests, 74 latest Build 30 parser/adapter regression tests against integrated Build 32 (with one deliberately updated user-facing message expectation), composed launcher/engine syntax and fingerprint verification, and a 14-row mixed-format full composed-engine smoke test using Node browser filesystem shims and real temporary filesystem files. Smoke test asserts exact output, original SRID/COL/SMAP bytes, the successor mapping, retained Receipt, and no scratch residue. The MASK smoke test verifies one new governed mask per operation, exact bits, immutable original and historical artifacts, comments round-trip and receipt retention. The expanded smoke test also verifies imported Workspace edits drive execution, current executed-workflow export, Normalize performance report and a subsequent manual Work Order snapshot.

## Qualification limits

Windows/Edge, GUI rendering and real File System Access API, 29-million-row StatsCan and formal performance qualification remain pending. Use disposable copies of Suitcases: this candidate reserves derived column ordinals 16385–32768, and older builds may reject its successor SMAP. The executor currently permits one standalone Work Order; multi-Work-Order programs parse but are deliberately refused. No production or benchmark assets have changed.
