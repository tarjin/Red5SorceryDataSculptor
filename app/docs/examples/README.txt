Build 86 Production / Handbook h29 — qualified materialization, condition and random sample masks, mask composition and CSV output examples
The Statistics Canada example expects the user's authentic file 35100178.csv with verified
positions 1 REF_DATE, 2 GEO and 12 VALUE. The 29,014,718-row research file is not included.
Example_A.csv and Example_B.csv are small ORIGINAL synthetic teaching fixtures, not Statistics Canada data.
Unzip into a fresh disposable local folder and certify it with an 8–30 ASCII alphanumeric Certifier ID (e.g. ExampleAnalyst). Build 86 filenames contain the uppercase first eight characters; do not reuse an older governed Suitcase. DS-CLI Build 2 requires a separate Suitcase. The eleven .dsworkflow files use the versioned, flat DS-WORKFLOW 1.0 grammar; each explicit run creates new linked workflow, Work Order and Receipt evidence. To test independent materializations,
open 01 and 02 together, or open 03 by itself. Do not load both versions of the same plan.
To test a dependent mask, open 01 and 04 together in that order, or open 05 by itself.
04 alone requires the registered Example_A.csv Store with Name already materialized.
Expect Alpha to match (one of two rows); Preview Result shows the source column and mask.
06 flags blank names and also requires the materialized Example_A.csv Store; zero matches on this fixture.
Do not include duplicate constituent workflows unless intentional. Verify actual outputs and Receipts.
07 creates the Store, five named input masks and one combined MASK (Alpha matches).
Run 07 alone in a fresh disposable Suitcase containing Example_A.csv. Expect seven Receipts,
six masks and one match in Combined_Mask. The combined mask uses an ordered left fold.
Only materialization, Sort & Build CSV, Create Filter Mask, Combine Filter Masks and Filter & Build CSV are documented in Build 86 Production; pending features have no active examples.
Fingerprint Files (SHA-256) is a disabled Data Management label pending UI audit.
Filter as Text is retired. Use Create Filter Mask with Text or Blank mode.
08 extends 07 with Build CSV: ID,Name and 1,Alpha; eight Receipts; browser-qualified in Build 80 Production.
Build CSV also supports All original source columns with one required existing MASK (see Handbook); the original source must remain unchanged.

09-Compound-Materialize-and-Random-Sample.dsworkflow: materializes Example_A.csv and creates one exact random sample position (DS_SAMPLE_V1). Qualified in Build 80 Production; exactly one selected original row, two Receipts. Repeat the same seed and unchanged ordered Store to reproduce the mask. In Build 81 the unchanged theoretical Rust/WASM vector allocation ceiling is 536,870,911 population rows; actual browser memory may impose lower limits. This is not a qualified sample capacity or performance result.

10-Compound-Materialize-and-Sort.dsworkflow: run alone in a fresh disposable Suitcase with Example_A.csv. Materializes Name only, sorts descending, retains both original columns. Expect Name,ID followed by Beta,2 then Alpha,1; two Receipts. DS_SORT_TEXT_V1; only the key is materialized. 29M-row N100 sorting remains unvalidated.
