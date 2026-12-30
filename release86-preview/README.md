# DS-Web Build 86 — LABS candidate (not production)

## Storage contract

- Certifier ID: 8–30 ASCII letters or decimal digits only. No normalization or whitespace trimming. The full case-preserved identifier remains in certification metadata, workflow intent, Work Orders and Receipts.
- Namespace: uppercased first eight characters. Example: `Analyst001` becomes `ANALYST0`. Existing valid certificates reserve a prefix for their exact case-preserved ID; unresolved or differently owned same-prefix certificates prevent certification.
- Governed artifact: `__DS__CLASS__ANALYST0__20261229T213045123Z__00000000-0000-4000-8000-000000000001.csv`. Retain existing artifact classes, extensions, optional DSC chart suffix, UTC clock, UUID-v4 and exact evidence references. Temporary Suitcase evidence uses the same namespace. Execution workflow snapshots use `ANALYST0__UTC__UUID.dsworkflow`, retaining their distinct non-classed naming contract.
- Ordinary source data, externally supplied workflow instructions and explicitly human-named exports remain ordinary filenames; browser-internal ephemeral storage is not governed Suitcase evidence.
- Certificate Format 6 is a new contract. Existing Format 5 artifacts and previous named workflow snapshots are not migrated or accepted for reuse. The certification guard rejects older evidence before writing any new files.
- Build 85 production and DS-CLI Builds 1–2 are not changed. This is a single-human DS-Web candidate, not a claim of concurrent CLI execution, isolation or agent security. Agent-specific SMAP/WORK/SRID selection and enforcement remain future DS-CLI work.

## Qualification

`bash release86-preview/stage86.sh staging86` stages a disposable copy without changing production. It also corrects the example workflow identifiers in the staged docs ZIP. Run the two-stage composer and `storage86.cjs`; use the pinned Playwright browser harness for full acceptance. Public Handbook/AI reference regeneration and production deployment are separate release steps.
