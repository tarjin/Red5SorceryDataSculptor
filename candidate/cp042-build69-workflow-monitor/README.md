# Build 69 — certification-first Workflow preview, third usability pass

This preview serves the browser-acceptance-qualified Build 69 candidate from commit f4d338eda9cff11c6594fd3fc3d49543a0d79dca. Only launcher asset paths differ; the composed runtime is byte-identical to the qualified candidate. Inherited analytical assets remain fingerprint-pinned. Production Build 68 is unchanged.

- Personal Suitcases first, explicit certification before work, active Certificate reused, compact Suitcase summary with outcome and actionable warnings, exclusive top-row accordion.
- UTF-8 CSV source validation now lives in CSV Utilities; duplicate Preview Data button removed from Suitcases. Create Workflow Manually describes independent graphical authoring.
- AI Assistance explains provider-independent authoring; imported Workflow shows required files and expandable Work Orders, with a single Run Workflow action and no verification-for-editing box. Live native progress and retained outcome.
- Directory refreshes on entry; only populated classes are shown, with expandable Store and column evidence, bounded SRID row counts and actionable warnings. Normal absence of SDIR is not an error.
- Newly issued format 3 Certificates retain canonical embedded kernel fingerprints but omit their visible table; browser-reported OS version and primary browser brand are simplified with an honest unavailable fallback. Previously issued Certificates remain verifiable without rewriting them.
- Data Management now lists Create/Edit Data Dictionary and Preview Data. Filtering & Output begins with Select Source and Materialize Columns and ends with DS-FINGERPRINT after Build CSV. The data dictionary heading and Suitcase materialization shortcut follow the new navigation; existing route IDs and engines are unchanged.
- No analytical engine or Workflow language changes. Imported Workflow is not automatically populated into GUI editors on file drop.

[Acceptance run](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/51905953494) passed all steps: real Chromium 1440×900 and 1024×768, previous and new Certificate formats, synthetic Windows client-hints mapping, actual UTF-8 source validation, dictionary inspection, exact fingerprint export and new navigation ordering, manual and imported materialization, refreshed Directory and retained columns/Receipts, genuine progress, tamper refusal and offline analytical regression. Browser tests use synthetic OPFS Suitcases; native Windows/Edge folder-picker acceptance remains manual. Use a disposable or copied Suitcase during manual testing.
