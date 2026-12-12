# CP042 Build #29 LABS — qualification only

Build #28 engine, with an isolated authorization adapter. No production change. Baseline commit 542154fc367830ce293876cd7f4b1edd6596ca94; Build #28 launcher blob 1bd8f183920803af9b020e4c05887348572b6ba6; Build #18 launcher dependency blob f2b3ddc216a8cf75b15599aa512f72d878eac194.

Generated Build #28 launcher differs only at the Suitcase chooser and follow-up permission prompt (fail closed). The inherited launcher hash gate remains intact. Engine title and reporting intentionally remain Build 28. Static reconstruction, syntax checks and exact reversal to the original launcher passed. Mocked tests: missing handle; missing explicit activation; explicit setup; restore without picker; revoked permission; invalid marker; changed marker. No actual Edge, reboot or performance qualification yet.

## Setup

Use a dedicated persistent Edge profile, not the ordinary profile. In the dedicated folder C:\DSBenchmark\BenchmarkSuitcase, create DS29_BENCHMARK_ROOT.txt containing a UUID; do not overwrite an existing marker. Preserve the marker across runs and cleanup. Open https://red5sorcerydatasculptor.com/candidate/cp042-build29-labs/?authorize=1 in that profile, click Choose Suitcase, select the dedicated folder and explicitly grant read/write access (persistent access if offered). The handle is stored only after folder identity and permission checks.

Navigate to the normal candidate URL without authorize=1 and click Choose Suitcase. It restores only the saved authorized handle, never prompts, and refuses missing/revoked permission or changed directory marker. Complete the unchanged certification workflow. Test reload, Edge close/reopen and Windows reboot in the same profile; report actual permission state. No security bypass. Remove folder permission via Edge settings to revoke. The origin is shared with production, so isolate via a dedicated profile.

Existing Build #28 persistent-session harness already automates fixture selection, all 16 columns, materialization and evidence. It needs a separate adapter update to use Build #29 URL/fingerprint, fixed persistent profile and marker, and normal chooser. Do not run the old unmodified harness against Build #29. Formal adoption requires WASM/worker fingerprint comparison, correctness checks, paired timing equivalence with prespecified margin, and unattended restart qualification. No formal collection yet.
