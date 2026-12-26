# Build 70 — Multi-Work Order Workflow (qualified preview)

Candidate only. Production remains Build 68. This candidate preserves the independently published Build 69 and original Build 70 candidates and uses the existing frozen Rust/WASM assets.

Build 70 supports multiple selected workflow files or one compound workflow; ordered validation, repeat execution within the same certified Suitcase, preserved historical row artifacts and individual Receipts, and explicit same-run output bindings. User-requested Build CSV filenames are kept exactly when unoccupied. A collision appends a filesystem-safe UTC timestamp and full UUID-v4 before the extension; allocation retries a UUID collision. The requested name remains in the portable workflow, while the physical Work Order and Receipt record the published name. A new source lineage derived from a versioned CSV receives a distinct Store alias if required. A late collision after the physical Work Order has been authorized is refused rather than overwriting a file. Mixed standalone CSV utilities require independent authorization.

Chromium qualification and regression passed: https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/51918021648 . Tests include exact allocator retry, multiple runs of one Suitcase, manual Build CSV, retained Receipts, competing reserved name, chained physical SMAP provenance, dependency order, combined export, failure/HELP, graceful stop, immediate cancel, single Work Order monitor, navigation/governance, numerical/frequency and tamper regression. Use a disposable Suitcase for personal acceptance. Not every operation/failure combination has been exercised.

AI Assistance documentation overhaul deferred.
