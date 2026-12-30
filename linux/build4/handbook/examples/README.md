# Synthetic DS-CLI Build 4 examples

These four UTF-8 DS-WORKFLOW 1.0 files use one small synthetic CSV, Example.csv. No real personal data is included. The example identities are illustrative; replace them with approved unique Certifier IDs for actual research.

- Example.csv — three columns and three data rows.
- 01-Materialize-Selected.dsworkflow — Name and ID only.
- 02-Materialize-Additional.dsworkflow — Group only; run after 01 in the same disposable Suitcase and under the same Certifier to observe the successor SMAP.
- 03-Compound-Materialization.dsworkflow — two ordered Work Orders; run in a fresh disposable Suitcase.
- 04-Agent-B-Independent.dsworkflow — ID and Group under a distinct Certifier; run after 01/02 only sequentially to inspect separate namespace evidence.

Copy the needed files into a new disposable directory. From that directory, invoke your authorized DS-CLI executable with the workflow basename. Do not execute commands in parallel. Verify the outputs and exact evidence independently, preserve all originals, and never run a candidate against irreplaceable data.
