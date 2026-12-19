# CP042 Build 31 — Normalize Date/Time (development candidate)

Isolated from Build 30 and all production and benchmark builds. Uses its frozen base engine and fingerprints, adding a separate Rust/WASM normalization kernel. Do not merge, deploy or use with a production Suitcase until qualified.

## Implementation

- Rust owns canonical CSV record decoding, UTF-8 checks, calendar interpretation (including Gregorian leap years, fractions, Excel modes), output encoding, exception classification, streaming counters and independent output readback.
- Browser JS only hosts the verified WASM module, transports bounded chunks, presents the GUI/sample, and uses the existing certified Suitcase, publication, Work Order and Receipt machinery.
- 17-digit successful output: YYYYMMDDHHmmssSSS. BLK, TXT, UNK and AMB are three-letter exception tokens in the same column. No timezone assumptions or conversion.
- One new COLM with UTC/UUID identity and one successor SMAP, sharing the existing SRID; originals remain untouched. Optional alias and comments; DS-STEPS, DS-WORKFLOW and AI assistance are updated.
- Automatic, preferred DMY/MDY, enumerated explicit formats, and explicitly selected Excel 1900 or 1904 modes.
- Module uses 4 MiB input/output buffers and a 1 MiB canonical source record bound. An invalid governed source or bounded-record violation refuses the Work Order rather than silently changing row cardinality.
- Rust source and reproducible build recipe reside in the private source repository branch feature/normalize-datetime; WASM payload and its SHA-256 are embedded in normalize-core.js and pinned by the candidate launcher. The Receipt records the WASM SHA-256.

## Verification

From repository root:
```sh
node --test candidate/cp042-build31-normalize/normalize.test.cjs
node --test candidate/cp042-build30/*.test.cjs
node candidate/cp042-build31-normalize/verify-composition.cjs
node candidate/cp042-build31-normalize/smoke-normalize.cjs
```

Local results: 3 Rust native tests, 58 Rust/WASM and workflow tests (including one million rows and byte-boundary tests), 68 unchanged Build 30 tests, composed launcher/engine syntax and fingerprint verification, and a 14-row mixed-format full composed-engine smoke test using Node browser filesystem shims and real temporary filesystem files. Smoke test asserts exact output, original SRID/COL/SMAP bytes, the successor mapping, retained Receipt, and no scratch residue.

## Qualification limits

Windows/Edge, GUI rendering and real File System Access API, 29-million-row StatsCan and formal performance qualification remain pending. Use disposable copies of Suitcases: this candidate reserves derived column ordinals 16385–32768, and older builds may reject its successor SMAP. The executor currently permits one standalone Work Order; multi-Work-Order programs parse but are deliberately refused. No production or benchmark assets have changed.
