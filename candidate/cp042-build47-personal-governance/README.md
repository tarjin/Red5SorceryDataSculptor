# Build 47 — Personal Governance and DS-HEADERS (development candidate)

**Not production or lab-qualified.** This isolated candidate extends the frozen Build 46 documentation/runtime commit `6e5ae8c3c2804e2b6a0228c55c636adb6b77250d`. It leaves the Rust/WASM binaries, prior benchmark candidates and production Build 28 unchanged.

## Candidate contract
- Personal Suitcases: one active analyst, no concurrent shared-folder writes. Every explicit certification requires a self-declared Certifier ID (8–150 characters). Existing purpose and optional supporting ZIP remain.
- Browser-local, allowlisted environment observations and embedded engine fingerprints; no OS device ID or hardware fingerprint, no new network transmission. This is corroborating evidence, not identity authentication, a trusted timestamp or a digital signature.
- Exact active certificate filename, certificate SHA-256 and declared identity in governed Work Order Receipts. Session storage is a convenience cache; restore only against the current authorized suitcase and exact certificate bytes. A new page or different folder requires fresh explicit certification.
- Full-width DS-HEADERS source inventory (up to 16,384 headers subject to the inherited 1 MiB header-read bound), 50 metadata rows per UI page, exact/contains search, selected-only, ordinal ranges and a proposed selection handoff to Select Source & Materialize. Existing 32-column materialization and 100-column Preview limits stay unchanged.
- Dictionary CSV fields: Header, Definition, Usage Notes. Export all original columns in source order, with a blank-template option. Import exact-name matching, explicit ordinal resolution for duplicates/blanks, explicit skip of unmatched entries, preserve existing metadata for blank imported cells. Existing DS 16 MiB UTF-8 cell cap, plus a 64 MiB candidate metadata artifact/import safety cap. No truncation of retained dictionary text.
- Candidate metadata artifacts: immutable DICT JSON versions and HINV CSV exports, with source/header identity, prior dictionary reference, SHA-256 and local RCPT. No edits to CSV source files. For large files, header inspection is not a full-file integrity check.

## Qualification status
- Qualification observed 2026-12-20: 5/5 new core tests and 217/217 frozen Build 46 tests passed. Final composed engine smoke passed (28/28 governed Receipts independently linked to the exact retained Certificate SHA-256 and declared ID).
- New core tests: `node --test governance.test.cjs`.
- Complete launcher composition checks original frozen fingerprints and generated runtime syntax: `node verify-composition.cjs`.
- Synthetic disk/worker tests: `node engine-smoke.cjs` (actual existing engine/WASM with simulated browser and filesystem APIs, not native Windows testing).
- `node metadata-smoke.cjs` passed: actual disk-backed full-width dictionary publication and reload, 16,384-row export, linked metadata Receipt, and active Certificate tamper refusal. Uses simulated browser/FS permissions and exercises the composed runtime, not native browser interaction.
- Browser acceptance script: `node browser-smoke.cjs` (requires Playwright and a working Chromium binary); browser execution blocked by missing local browser binary. Native Edge/Chrome and Windows file permissions/rename still require qualification.
- Pending: complete DS-HEADERS browser qualification, bounded regex search, richer import row-by-row preview and explicit clearing, larger dictionary memory tests, native N100 32-column tests. DS-DATASTORY and general-file SHA-256 generation/verification are separate roadmap items, not delivered here. Standalone split/combine utilities outside a certified suitcase keep their own existing receipt model.
- AI and human Build 46 references remain frozen. No new DS-WORKFLOW command is claimed for header metadata actions. Existing 32-column Work Order grammar remains authoritative; update AI/human documentation once qualification is complete.
