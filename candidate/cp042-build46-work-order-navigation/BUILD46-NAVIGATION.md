# CP042 Build 46 — Persistent Work Order Navigation
Date: 2026-12-19. LABS candidate based on Build 45, c472560b9187fae500dd2a0df69f24ec3f93ad0d.

## Design
- One persistent, independently scrollable left-hand pane. Native Master Work Orders and their ordered Work Orders are distinct from the feature catalogue.
- Browse executable features without modifying drafts. The central feature page explains the operation; **Add Work Order** explicitly targets the selected Master Work Order using the existing native creation routine. With no certified Suitcase or Master Work Order, the page directs the user to the appropriate native setup action.
- All Build 45 available Work Order IDs are derived from the actual feature registry, deduplicated. Deferred/design-only items remain in the original library; the persistent catalogue displays executable capabilities. Grouped Describe Column points to the existing Describe Column editor's Group By controls.
- Preview Data stays a native read-only workspace. CSV Split/Combine and DS-WORKFLOW have shortcuts to their existing panels, which remain mounted in the right-hand column, preserving file selections, status, import/export, viewer, and AI Assistance functionality.
- The current Suitcase and Master Work Order stay fixed above the scrollable sidebar, with Work Orders and Features jump buttons. Store selection remains per operation, rather than changing every draft globally.
- Categories collapse without being reconstructed on editor changes. The native Master Work Order tree retains its existing draft state, order, enable, rename and remove actions.
- Small screens use a compact, vertically scrollable sticky pane; desktop uses a persistent left rail. Further user testing and polish are expected.

## Governance and implementation
The original Build 45 fingerprint-checked launcher composes the frozen base and all existing JS/WASM assets. Only a pinned navigation module, composition verifier and candidate labeling are added. No engine/operation/DS-WORKFLOW/DS-STEPS format, certification, Receipt, Store or lineage changes. The initial publication carried the Build 45 AI guide forward. The Build 46 documentation revision now describes persistent navigation, the human/AI workflow round trip, and actual capability limits; the language reference, embedded Markdown, PDF and fingerprint manifest are regenerated together. No engine changes are required. No new telemetry or persistence. No auto-run or auto-add. The native engine and workflow guards remain authoritative.

## Human documentation d01–d02
- Added the searchable official How-To Guide and Feature Dictionary, covering 59 task entries and 29 available/planned feature entries, with explicit supported/partial/planned/not supported statuses and TBD details where incomplete. Links to the unchanged r04 AI Assistance reference and existing workflow examples are provided; no new runtime commands, engines or production capabilities. Provisional build numbers do not commit a release. Human documentation sources, generated HTML/Markdown, printable PDF (with clickable contents and bookmarks), and checksums are in docs/. Regenerate using python generate-user-docs.py and qualify using user-documentation.test.cjs.

- Revision d02 expands all 59 How-To articles to numbered GUI steps, expected results and step-matched DS-STEPS, with downloadable individual Work Orders and a complete ZIP. All 60 examples pass the real parser/serializer round-trip; 15 DS-CALC programs also pass synthetic-row kernel execution. Preview and planned/not supported tasks explicitly have no runnable command. The human-reference manifest covers both new generated artifacts; language contract r04 and runtime assets remain unchanged. These examples are not proof of execution in a user’s Suitcase.

## Qualification
- Documentation qualification: regenerate from canonical Markdown; verify manifest, embedded copy, PDF and version/capability labels using ai-documentation.test.cjs. Claude’s independent first-read review identified doubled literal DS-CALC escapes in the original reference. Revision r02 corrects the source, regenerated artifacts and documentation test, including actual DS-CALC execution and JSON/workflow round-trip. Revision r03 adds Claude's three-layer worked example (literal DS-CALC source, JSON value, canonical workflow fragment with doubled apostrophes) and a test that compares the document to the real serializer, imports that exact fragment and runs the resulting program. Revision r04 clarifies the encoding order: split unquoted JSON into 60 Unicode-code-point fragments before doubling apostrophes and enclosing each in quotes. The boundary test exercises raw apostrophes at the end and beginning of fragments, consecutive apostrophes across a boundary, Unicode content, and refusal of a malformed split inside an escaped pair. No engine changes. Full independent AI interoperability qualification is pending.
- Verified exact Build 45 source Git object hashes and frozen base SHA-256; composed Build 46 with runtime syntax and pinned asset checks.
- 177/177 existing Node tests passed (including DS-CALC, date provenance, mask, split/combine, grouped describe, workflow and console presentation).
- Full composed engine smoke test passed using synthetic files and local disk / browser API shims. This exercises actual JS/WASM execution and governed output, not visual behavior.
- Added navigation-browser-smoke.cjs for a real Chromium test (in-memory test folder; not native Windows permission qualification). Local Chromium executable is unavailable in this environment. The deployed first revision was visually inspected and feature selection, category collapse, Preview Data, Split CSV shortcut, and Grouped Describe selection passed in the remote browser. The full automated browser test with certified test folder and narrow viewport remains pending.

Run from repository checkout:
    node candidate/cp042-build46-work-order-navigation/verify-composition.cjs
    node --test candidate/cp042-build46-work-order-navigation/*.test.cjs
    node candidate/cp042-build46-work-order-navigation/smoke-build-csv.cjs
    CHROMIUM=/path/to/chromium node candidate/cp042-build46-work-order-navigation/navigation-browser-smoke.cjs

Build 46 must remain an isolated LABS candidate until the navigation review and actual-browser test have passed. Do not replace production Build 28.
