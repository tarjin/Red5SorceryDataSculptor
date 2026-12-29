# CP042 Build 79 — full-width original-source filtering

Development candidate. Build 77 remains Production. No production assets or frozen benchmark are changed.

- Combine Filter Masks: 2–32 left-fold operand positions (repeated aliases count), unary NOT remains one operand, exact logical expression, one reusable governed MASK, no intermediate MASKs. Existing bounded-window Rust/WASM kernel.
- Build CSV direct Work Order: 1–32 distinct materialized columns, search, select matches only when the complete selection fits, explicit ordering, all rows or one compatible current MASK (individual or combined), view/export before execution, comments, governed execution and no-overwrite publication. Actual published CSV has an optional read-only text preview of at most 64 KiB.
- New full-width mode: KEEP ALL SOURCE COLUMNS; requires exactly one existing MASK. Rust/WASM SIMD scanning copies complete original logical records, retaining original headers and column order, up to 16,384 columns. No extra materialization and no source SHA-256 binding; analyst responsible for source remaining unchanged. Original source width/row count, header compatibility, UTF-8, output and input snapshots checked.
- New and imported selected-column Build CSV workflow expressions must be a single MASK or absent. Use Combine Filter Masks to compute multiple conditions. Historical WKO parsing/receipts retained; other existing operations unchanged. Existing Build CSV reconstruction and verification WASM remains pinned.
- Work Order comments: full editor width aligned with Usage Notes, four visible lines, vertical-only resizing; retained optional 10,000-character limit and unchanged serialization. Shared styling covers legacy editor templates without enabling them.
- Handbook h17-candidate, PDF/Markdown aliases, feature pages, AI clipboard and example pack are synchronized. Candidate features and examples await browser acceptance; 23 feature/utility pages remain pending.
- Planned, not implemented: Build 80 deterministic random sample MASK; seed, exact sample size, no replacement, versioned algorithm.
- Planned, not implemented: horizontal CSV merge in Transformations. Equal logical record count plus governed SRID lineage, row selection and order; explicit positional merge for external CSVs. Bounded streaming, safe publication and separate width qualification.

Rust/WASM source and reproducible compilation are in release79-preview; CI compiles and pins the streaming binary before executing browser tests.

Qualification: `node release79-preview/verify-candidate.cjs`, `node release79-preview/contracts.cjs`, `python release79-preview/verify-handbook.py`, then Chromium suites in `.github/workflows/build79-preview.yml`. Production promotion requires separate user approval and acceptance.
