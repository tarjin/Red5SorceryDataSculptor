# Build 81 — Data Sculptor Build Details

Scope: the More menu (immediately following Credits) and certification HTML.
Build 80 Production and every banked kernel remain unchanged. Sorting and
other features are reserved for Build 82.

The generated candidate is at `candidate/cp042-build81-build-details/`.
The manifest captures the source commit *before* generation, UTC generation
time, verified Rust version and target from the retained Build 66, 79 and 80
evidence, the retained Clang kernel's SHA-256 (compiler version not recorded),
and bundled JavaScript package names, versions and licences from the vendored
metadata cross-checked against the pinned Parquet bundle. It does not infer a
compiler version for the retained Clang kernel or enumerate development-only
packages. Build 81 does not recompile the kernels.

The More menu renders a local, sandboxed HTML preview and downloads the same
standalone, script-free HTML. The new canonical certificate format 4 embeds
the identical immutable manifest and its visible report section. Formats 2
and 3 and legacy certificates retain their original canonical reconstruction.
Format 4 reconstructs using its own recorded manifest, never the current
build's. No additional Suitcase file, transmission, or telemetry is introduced.

Run `node release81-preview/generate.cjs` with
`DS81_SOURCE_REVISION` and `DS81_GENERATED_UTC` taken from the candidate manifest
to reproduce the exact artifacts. `node release81-preview/contracts.cjs`
checks frozen composition and certificate rendering, including old-format
byte parity, canonical roundtrip and altered-markup rejection.
`node release81-preview/browser.cjs` / GitHub Actions performs full browser
acceptance with a disposable Origin Private File System Suitcase.
