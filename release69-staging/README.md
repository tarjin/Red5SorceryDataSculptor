# Build 69 candidate — Workflow execution monitor

Based on Build 68 production (commit 93aedbc6e5b830a424cc29402152dfefb63a9911). This branch is a browser acceptance candidate, not production.

- Reuse the active session Certificate only after checking its retained bytes, context and read/write permission; require explicit certification if missing, changed or invalid. After dependency validation, return directly to Workflow. The existing View populated Workspace action is optional and preserves interactive editing.
- The explicit Execute Workflow action starts the monitor, with live elapsed time, actual completed Work Orders, live current-phase counts from the native engine (bytes or rows when measurable), indeterminate animation during unmeasured verification and publication, retained final status and diagnostics. The currently supported executor accepts one independent Work Order per imported workflow; overall completion requires the retained Receipt.
- Retain all existing permission checks, user confirmation for changed Work Order versions, governed materialization/transform runners and Receipt checks. Native cancellation/confirmation remains unchanged.
- Lock workspace navigation, certification inputs and Suitcase switching while the run is active; restore on completion or refusal. Start a fresh monitor on the next run. No change to the DS-WORKFLOW language or analytical engine.
- Build 69 candidate identity is carried by the wrapper, Certificates and Data Stories; Build 66 engine pins and the frozen Build 28 research baseline are preserved.
- Real-browser qualification uses real Chromium OPFS files and transferable native handles (substituted folder picker) and both desktop and laptop viewports. Tests cover pre-certified reuse, new certification, repeated import, changed source, modified Certificate refusal, exact progress counter observations, live clock, and receipt retention. Native Windows / Edge acceptance is separate.
