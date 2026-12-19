# CP042 Build 31 — Normalize Date/Time (development candidate)

Isolated from Build 30 and all production and benchmark builds. Integrates the latest Build 30 from main commit 9b1c5b251704dc01e21ff9acacf566d07893cdd5 (active UI 8adf99f10df60c81), retains its frozen base engine and fingerprints, and adds a separate Rust/WASM normalization kernel. Do not merge, deploy or use with a production Suitcase until qualified.

## Implementation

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
node --test candidate/cp042-build31-normalize/*.test.cjs
node candidate/cp042-build31-normalize/latest-build30-regression.cjs
node --test candidate/cp042-build30/*.test.cjs
node candidate/cp042-build31-normalize/verify-composition.cjs
node candidate/cp042-build31-normalize/smoke-normalize.cjs
```

Local results: 4 Rust native tests, 66 Rust/WASM, workflow and console tests (including one million rows, byte-boundary tests and both HTML console exports), 85 unchanged latest Build 30 tests, 74 latest Build 30 parser/adapter regression tests against integrated Build 31 (with one deliberately updated user-facing message expectation), composed launcher/engine syntax and fingerprint verification, and a 14-row mixed-format full composed-engine smoke test using Node browser filesystem shims and real temporary filesystem files. Smoke test asserts exact output, original SRID/COL/SMAP bytes, the successor mapping, retained Receipt, and no scratch residue. The expanded smoke test also verifies imported Workspace edits drive execution, current executed-workflow export, Normalize performance report and a subsequent manual Work Order snapshot.

## Qualification limits

Windows/Edge, GUI rendering and real File System Access API, 29-million-row StatsCan and formal performance qualification remain pending. Use disposable copies of Suitcases: this candidate reserves derived column ordinals 16385–32768, and older builds may reject its successor SMAP. The executor currently permits one standalone Work Order; multi-Work-Order programs parse but are deliberately refused. No production or benchmark assets have changed.
