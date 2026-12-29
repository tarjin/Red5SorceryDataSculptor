"""Remove inherited preview language from the h17 production authoring contract."""
from pathlib import Path
root=Path(__file__).resolve().parents[1];p=root/'app/docs/DATA-SCULPTOR-HANDBOOK.md';s=p.read_text()
changes={
 'This edition authorizes documentation-based workflow examples for materialization, Create Filter Mask and Combine Filter Masks only.':'This edition authorizes documentation-based workflow examples for materialization, Create Filter Mask, Combine Filter Masks and Build CSV.',
 'The pack additionally includes three Create Filter Mask workflows and one compound five-mask workflow described below.':'The pack additionally includes three Create Filter Mask workflows, one compound five-mask workflow and a compound Build CSV export described below.',
 'The files are parser/serializer-validated against Build 77.':'The files are parser/serializer-validated and browser-qualified against Build 79.',
 'Explicitly label full-width syntax as a candidate pending acceptance.':'Use the qualified Build 79 full-width syntax only within the documented source, mask and width constraints.',
 'Build 79 introduces a candidate Rust/WASM SIMD record-copying path':'Build 79 introduces the qualified Rust/WASM SIMD record-copying path',
 'Research on Build 28 is not qualification of Build 71.':'Research on Build 28 is not qualification of Build 79.',
 'from the Build 71 DS Web production.':'from the Build 79 DS Web production.',
 'or qualification of Build 71.':'or qualification of Build 79.',
 'Build 77 candidate [acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52399783977)':'Build 76 candidate [acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52399783977)',
 'Tarjin approved Build 77 Production qualification; new Certificates, Data Stories and HELP identify 76-production.':'Tarjin approved Build 76 Production qualification; new Certificates, Data Stories and HELP identify 76-production.',
 'This is a navigation-only release with unchanged analytical kernels and workflow grammar.':'That was a navigation-only release with unchanged analytical kernels and workflow grammar.'
}
for a,b in changes.items():
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
a='[Historical Build 68 archive]'
assert s.count(a)==1
s=s.replace(a,'Build 77 retired Filter as Text; see its [accepted preview](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52403579551). Build 79 [preview acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52417227460) and [Production package acceptance](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52418458944) passed all four suites, including 12 Comments layout checks, selected and full-source Build CSV, the 500-row × 16,384-column test with 250 matching rows verified byte-for-byte, and the synchronized Handbook examples. [Production deployment](https://github.com/tarjin/Red5SorceryDataSculptor/actions/runs/52418816925) succeeded. New Certificates, Data Stories and HELP identify 79-production. Build 77 rollback: [archive](https://github.com/tarjin/Red5SorceryDataSculptor/tree/archive/production-build77-2026-12-28). This is automated browser acceptance, not a native N100 or DS-Portable benchmark.\n\n'+a)
a='The roadmap does not imply that planned features are available today.'
assert s.count(a)==1
s=s.replace(a,a+' Reproducible random row sampling (planned for Build 80: user-provided seed, exact sample size without replacement, versioned deterministic algorithm) and horizontal CSV merging (planned side-by-side stitching with equal logical row counts and explicit row alignment checks) are not implemented in Build 79. Do not author syntax for these planned capabilities.')
p.write_text(s)
