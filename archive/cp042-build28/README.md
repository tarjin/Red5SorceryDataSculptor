# CP042 Build 28 — outgoing production snapshot

Archived on 2026-12-23 before the Build 64 promotion.

Whitepaper and DS Data Games reference **the frozen benchmark baseline**, not this production-only cosmetic wrapper:

- Benchmark repo commit: `542154fc367830ce293876cd7f4b1edd6596ca94`
- Research branch: https://github.com/tarjin/Red5SorceryDataSculptor/tree/research/baseline/cp042-build28
- Frozen executable: https://red5sorcerydatasculptor.com/candidate/cp042-build28/
- Independent archived ZIP, provenance and SHA-256 manifests: https://drive.google.com/drive/folders/1ssTzILkUVOmOd435soOjVagaKhk-VI9y

The outgoing live site snapshot is `2ca158303821a3259e3165411755aa6d12e41fba` (archive/production-build28-2026-12-23). This folder copies its /app/ tree byte-for-byte, including the historical SHA256SUMS.txt and engine base. The production-only wrapper is not the frozen experimental launcher. The outgoing launcher Git blob is `23fbf700931dda7d02bc83dbf07ad4947127a63c`; its independently calculated SHA-256 is `8013815b67cc2b99db2b31b512cb956bf3295268bb04eac614e44c4220d93c36`. The inherited checksum file was stale for the cosmetic production launcher; it is retained as historical evidence, not asserted to verify that wrapper. The original frozen research archive and its manifests are unchanged. The archived launcher resolves the unchanged absolute frozen launcher and base asset on this website. For independent replication, use the frozen repository archive rather than relying on shared live dependencies.
