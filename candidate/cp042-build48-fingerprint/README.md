# Build 48 — DS-FINGERPRINT (isolated candidate)

Extends the frozen Build 47 baseline commit `822d0c21dc2863f74fc0de1c2636c464bf4ac77b` (qualification action 50697745734). Production Build 28, historical benchmark candidates and existing Rust/WASM analytical engines are unchanged.

## Contract
- Open DS-FINGERPRINT from the Personal Suitcase navigation. Explicitly choose files in the active certified Suitcase's root; select all, clear selection, or refresh.
- Read raw bytes in bounded 4 MiB chunks, including empty/binary files, using the Rust SHA-256 kernel. File names are CSV-escaped and preserved; output is exactly two columns, `Filename,SHA-256`, with lowercase 64-hex-character digests.
- Export a browser download named `Fingerprint.csv` only on complete success. Cancellation, read errors or observed file changes refuse partial output. No selected file is altered, no automatic writing into the Suitcase; save the download there explicitly if needed. Root files only; no recursion.
- This is a read-only GUI utility; no new executable DS-WORKFLOW command, Receipt or automatic fingerprint verification. A filename-matched recorded digest may be displayed by future DS-DATASTORY without recalculation; it must not be represented as a freshly verified digest.
- Build 47's certification, DS-HEADERS full-width dictionary, 32-column materialization limit and prior governance remain in force.

## Frozen Rust/WASM kernel
Private source repository: `tarjin/Red5SorceryDataSculptor-Source`, branch `feature/ds-fingerprint`, commit `80a87dea5c0819009b4a82ffb609f25aaa0788f2`. Reproducible qualification run 50696010433; 3 native and 6 host/WASM tests passed. SHA-256 of compiled kernel: `79018d9f950f7aaf64035a333b80e4252f98ec06064971bd4bfdec0493495b3c`. RustCrypto sha2 0.10.9; Rust 1.100.1; 64 MiB WASM maximum memory. Public launcher pins the packed runtime; the adapter checks its embedded kernel bytes before mounting. Data hashing uses the Rust kernel, not WebCrypto.

## Qualification
- `node --test governance.test.cjs ai-documentation.test.cjs user-documentation.test.cjs fingerprint.test.mjs`: local 54/54 passed.
- `node verify-composition.cjs`: frozen launcher composition and asset integrity.
- `node metadata-smoke.cjs` and `node engine-smoke.cjs`: actual composed engines with simulated browser/FS handles.
- `node browser-smoke.cjs`: real Linux Chromium with controlled filesystem fixture, actual fingerprint browser download, independent binary and empty-file digest oracle, cancellation and inherited governance/navigation checks. See branch Actions for test result. Native Windows/Edge/N100 qualification remains pending.
- AI Assistance r07, human documentation d06, Markdown/PDF, DS-STEPS, feature dictionary and 65 how-to tasks include the GUI-only utility. Existing 62 executable examples remain unchanged. Regenerate with `python generate-ai-docs.py && python generate-user-docs.py`.

DS-DATASTORY is a separate Build 49 milestone and is not implemented in this candidate.
