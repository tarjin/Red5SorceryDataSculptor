Build 72 / Handbook h10 — audited materialization and mask examples
The Statistics Canada example expects the user's authentic file 35100178.csv with verified
positions 1 REF_DATE, 2 GEO and 12 VALUE. The 29,014,718-row research file is not included.
Example_A.csv and Example_B.csv are small ORIGINAL synthetic teaching fixtures, not Statistics Canada data.
Unzip into a fresh disposable local folder and certify it. To test independent materializations,
open 01 and 02 together, or open 03 by itself. Do not load both versions of the same plan.
To test a dependent mask, open 01 and 04 together in that order, or open 05 by itself.
04 alone requires the registered Example_A.csv Store with Name already materialized.
Expect Alpha to match (one of two rows); Preview Result shows the source column and mask.
06 flags blank names and also requires the materialized Example_A.csv Store; zero matches on this fixture.
Do not include duplicate constituent workflows unless intentional. Verify actual outputs and Receipts.
Only materialization and Create Filter Mask are qualified in h10; pending features have no active examples.
