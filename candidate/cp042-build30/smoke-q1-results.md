# Build 30 — DS-Q1 actual engine smoke test

**Date:** 16 December 2026 (Dartmouth local date). **Disposition:** PASS — development functional evidence; browser qualification remains pending.

- Candidate tested: `0fe86ba1c2d979d3d215c9fc0af3954ffb4cc9f9`.
- Frozen fixture: `Fixture_500.csv`, 500 data records, 16 columns, 126,032 bytes.
- Source SHA-256: `308a3b7c1817cb1565e1ce6ddfee8ef356725485a5a1e2d1b91a0c9a47f4f551`.
- Source reconstructed from the archived DuckDB DS-Q1 output column files, with all fields quoted, LF, and UTF-8 BOM; verified byte-identical to the frozen source hash.
- Historical archive SHA-256: `10934e509b2d20aed3a25b01feb9e1dc78a42e2bf0259568ea78b3457696e04d`.
- Frozen reference JSON SHA-256: `a029489955bbbcbe0dfd3fc84ec6a3c88cb81198704d0e8036c454b1b993a971`.

## Results

| Check | Result |
|---|---|
| Frozen launcher, base and workflow assets fingerprint gates | PASS |
| Existing Suitcase authorization, purpose and certificate code | PASS |
| Import validates without creating governed files | PASS |
| Explicit Run delegates to existing governed engine | PASS |
| Integrated UTF-8 validation | PASS |
| Materialization | 500 records, 16 columns |
| Source record order, headers and values | 8,000/8,000 exact |
| Frozen independent canonical column SHA-256 | 16/16 exact |
| Archived DuckDB raw column bytes | 16/16 exact after accounting for DS's 3-byte UTF-8 BOM on each COL |
| Permanent RID | 500 unique IDs; declared N=500 |
| Governance | certificate, Work Order, Work Order registry MAP, Store MAP, 16 COL, RID, SUCCESS Receipt |
| Scratch residue | none |
| First engine-reported operation duration | 0.519 s (non-comparable; **not a benchmark**) |

The same candidate was executed again using the committed reproducible smoke harness; all 16 canonical fingerprints and governance assertions passed again.

## Method and limitations

The actual candidate loader composed the frozen engine and validated fingerprints. In a Node VM, a minimal browser-API compatibility layer supplied DOM event handling, directory selection, explicit consent, local file handles, and worker messaging. The existing certificate writer, WKO registry, actual Rust/WASM parsing/validation, existing worker programs, Store publication, Receipt generation and source verification were executed without replacing any engine function. Files were written in a new disposable local directory. The verification independently compared source values and frozen SHA-256 fingerprints. The first run additionally compared raw COL bytes to the archived DuckDB result files.

The worker messages were scheduled within one Node process, and the File System Access API and UI were simulated. This is not native Edge/Chromium behavior, and its timing is not comparable to the Data Games. Native browser drag-and-drop, permission dialogs, true worker concurrency and actual browser filesystem semantics remain to be qualified. No production files or frozen benchmark artifacts changed. The test source and output records are not committed to the public candidate branch.

## Reproduce

From a checkout of the candidate branch, obtain the exact DS-Q1 source fixture and run:

```sh
node candidate/cp042-build30/smoke-q1.cjs /path/to/Fixture_500.csv
```

The harness refuses a different source fingerprint, runs composition with pinned hashes, and verifies the resulting governed outputs using the frozen reference JSON. It prints the disposable evidence directory for inspection.

## REQUIRES follow-up — PASS (16 December 2026, Dartmouth local date)

The revised candidate uses `REQUIRES FILE 'Fixture_500.csv';` in the [DS-Q1 workflow](DS-Q1.dsworkflow). The full Node-hosted engine smoke first refused an internally consistent workflow requiring a file absent from the certified Suitcase inventory, then refused the real fixture after it was temporarily removed following certification. Directory comparisons confirmed that both refusals produced zero governed writes. The fixture was restored and the same imported workflow ran successfully, retaining one Store and one SUCCESS Receipt. All 500 records, 16 columns, and 16 canonical SHA-256 fingerprints matched the frozen reference again; no scratch residue remained. The unit/adapter suite passed 45 tests. As above, this is functional evidence under simulated browser APIs, not a native-browser qualification or comparable performance measurement.

## AI Assistance UI regression — PASS (16 December 2026, Dartmouth local date)

After adding the separate static AI Assistance page, the automated suite passed all 52 tests, including the exact Markdown payload, generated PDF manifest and clipboard success/denial/fallback contract. Composition passed the original engine fingerprints and the revised pinned UI asset. The genuine 500-row DS-Q1 test was rerun with both negative dependency preflights and the same authorized materialization: 16/16 frozen canonical column SHA-256 fingerprints matched, 500 permanent row IDs were verified, applicable governed files and the SUCCESS Receipt were retained, and no scratch residue remained. The PDF was inspected across all ten pages; all five source code blocks were present without splitting across pages and text stayed inside page bounds. Native Edge and real clipboard/download permission and rendering qualification remain outstanding. No performance claim is made.

## 17 December 2026 — workflow vocabulary and GUI snapshot regression

- 69 automated tests passed, including canonical grammar, old syntax compatibility, immutable executed-workflow snapshot/export, and multi-source scope refusal.
- Composed Build 30 launcher and frozen engine fingerprints passed.
- Real DS-Q1 JS/WASM compatibility-harness smoke passed: 500 rows × 16 columns; all 16 frozen column SHA-256 fingerprints matched; Store and SUCCESS Receipt retained. Missing declared and removed live sources were refused without governed writes.
- A real manual Workspace reference executed the first three columns through the same governed materializer. The completed operation retained a Store and Receipt. Its captured workflow reported the exact source, committed Store alias, authorized ordinals/aliases and notes, despite subsequent draft edits; reimport created no governed files.
- This is a Node-hosted compatibility harness with simulated browser APIs, not a Windows/Edge qualification. The Chromium executable is unavailable in this environment.

## 17 December 2026 — native editable Workspace import

- 73 automated tests passed, including actual Workspace draft population, editable configuration and revised export, immutable executed export, preservation of existing conflicting drafts, KEEP ALL defaults, multi-Work Order population without sequence execution, and no partial Workspace publication on invalid ordinals.
- The composed launcher passed frozen fingerprint and generated runtime checks. The real JS/WASM DS-Q1 compatibility-harness smoke verified the native Workspace source, Store alias, Master Work Order, Work Order, configuration notes and all 16 selected columns before explicit execution. A subsequent edit in the native Workspace was preserved in the retained governed WKO. All 16 frozen logical column fingerprints matched and the SUCCESS Receipt was retained.
- Original import remains read-only; after explicit fresh certification, bounded read-only header inspection populates ordinary session drafts. The compatibility harness simulates browser APIs, so Windows/Edge and native-browser UI qualification remain pending; no performance claim is made.

## 17 December 2026 — prominent read-only workflow viewer

- 77 automated tests passed, including immediate Original Workflow viewing, live Current Workflow rendering after GUI edits, clipboard success and permission-denial/unavailability fallback, invalid-current-script copy refusal, and inspection of GUI-only drafts.
- The DS-Q1 real-engine compatibility-harness smoke opened the original viewer before certification, then the current viewer after a native Workspace edit. Both views were verified against their corresponding configurations and added no governed files. All 16 frozen column fingerprints matched after explicit execution; Store and SUCCESS Receipt retained.
- Native Windows/Edge UI and clipboard qualification remain pending. The local Chromium executable is unavailable.
