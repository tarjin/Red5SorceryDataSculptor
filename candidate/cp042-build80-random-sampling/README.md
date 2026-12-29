# CP042 Build 80 — reproducible random sampling (candidate)

Build 79 remains Production. Build 80 adds Random sample to Create Filter Mask, not a new navigation item. The exact sample size, case-sensitive seed, and DS_SAMPLE_V1 policy are recorded in the portable workflow, governed Work Order and Receipt. No shuffled SRID or source fingerprint is produced.

The sampler uses partial Fisher–Yates in Rust/WASM over distinct original zero-based row positions, seeded by the first eight bytes of SHA-256 of the exact UTF-8 seed text (little-endian), with SplitMix64 and unbiased bounded draws. Sort the selected prefix and stream the standard row-aligned mask. Existing Store validation and governed publication/readback apply. The analyst is responsible for the unchanged source.

The new sampler is compiled and pinned by release80-preview/compile-kernel.sh in CI; this source candidate is not a browser-deliverable release until the exact compiled adapter and launcher have been retained and acceptance completed. No performance benchmarking or Production promotion is requested.
