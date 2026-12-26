# Build 69 candidate — Workflow execution monitor

Based on Build 68 production (commit 93aedbc6e5b830a424cc29402152dfefb63a9911). This branch is a browser acceptance candidate, not production.

- Reuse the active session Certificate only after checking its retained bytes, context and read/write permission; require explicit certification before any analytical workspace is enabled, and again if changed or invalid. After dependency validation, return directly to Workflow. The existing View populated Workspace action is optional and preserves interactive editing.
- The single explicit Run Workflow action starts the monitor, with live elapsed time, actual completed Work Orders, live current-phase counts from the native engine (bytes or rows when measurable), indeterminate animation during unmeasured verification and publication, retained final status and diagnostics. The currently supported executor accepts one independent Work Order per imported workflow; overall completion requires the retained Receipt.
- Retain all existing permission checks, user confirmation for changed Work Order versions, governed materialization/transform runners and Receipt checks. Native cancellation/confirmation remains unchanged.
- Lock workspace navigation, certification inputs and Suitcase switching while the run is active; restore on completion or refusal. Start a fresh monitor on the next run. No change to the DS-WORKFLOW language or analytical engine.
- Build 69 candidate identity is carried by the wrapper, Certificates and Data Stories; Build 66 engine pins and the frozen Build 28 research baseline are preserved.
- Real-browser qualification uses real Chromium OPFS files and transferable native handles (substituted folder picker) and both desktop and laptop viewports. Tests cover pre-certified reuse, new certification, repeated import, changed source, modified Certificate refusal, exact progress counter observations, live clock, and receipt retention. Native Windows / Edge acceptance is separate.

## Final Build 69 usability refinements

- One explicit Run Workflow click carries a single execution authorization through certificate verification, required-file validation and native runner dispatch. Certification is a prerequisite, before opening a Workflow; certification itself never runs a workflow. Opening a workflow or verifying for editing alone does not execute.
- The execution monitor is the only completed outcome panel. The header retains Run, Close, View and Export; successful export uses the retained executed workflow snapshot. Governed records remain available in Directory.
- Announcements and both original expandable consoles share one row, with one full-width expansion at a time. Suitcase Purpose & Context remains an independent full-width panel below them. The sidebar reads Personal Suitcases (startup default), then Run Workflow, with a non-interactive Edit Workflow Manually heading above Data Preparation, Profiles, STATS and GEO.
- Browser acceptance covers fresh certification before opening Workflow, active Certificate reuse, single-click success/failure and optional manual inspection; it checks the full-width panel positions and expansion, heading and tab order, actual native progress, retained Receipts and refusal of tampered Certificates and changed inputs.

- Certificate format 2: standalone readable HTML, full evidence and fingerprints, hidden canonical metadata, exact canonical readback verification, compatibility with prior Certificates. Removed redundant narrative disclaimers while retaining concise identity assurance.
