# CP042 Build 78 — governed CSV projection and expanded mask composition

Development candidate. Build 77 remains Production. No production assets or frozen benchmark are changed.

- Combine Filter Masks: 2–32 left-fold operand positions (repeated aliases count), unary NOT remains one operand, exact logical expression, one reusable governed MASK, no intermediate MASKs. Existing bounded-window Rust/WASM kernel.
- Build CSV direct Work Order: 1–32 distinct materialized columns, search, select matches only when the complete selection fits, explicit ordering, all rows or one compatible current MASK (individual or combined), view/export before execution, comments, governed execution and no-overwrite publication. Actual published CSV has an optional read-only text preview of at most 64 KiB.
- New and imported Build CSV workflow expressions must be a single MASK or absent. Use Combine Filter Masks to compute multiple conditions. Historical WKO parsing/receipts retained; other existing operations unchanged. Existing Build CSV reconstruction and verification WASM remains pinned.
- Handbook h16-candidate, PDF/Markdown aliases, feature pages, AI clipboard and example pack are synchronized. Candidate features and examples await browser acceptance; 23 feature/utility pages remain pending.
- Planned, not implemented: horizontal CSV merge in Transformations. Equal logical record count plus governed SRID lineage, row selection and order; explicit positional merge for external CSVs. Bounded streaming, safe publication and separate width qualification.

Qualification: `node release78-preview/verify-candidate.cjs`, `node release78-preview/contracts.cjs`, `python release78-preview/verify-handbook.py`, then Chromium suites in `.github/workflows/build78-preview.yml`. Production promotion requires separate user approval and acceptance.
