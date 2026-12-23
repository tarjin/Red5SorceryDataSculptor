# Data Sculptor — public site and LABS app

The public-facing site for **Data Sculptor**, a local-first browser-based analytical workbench built by Red5Sorcery.

## Public development preview

The site is served by GitHub Pages at https://red5sorcerydatasculptor.com/. The production web app is served from `app/index.html`, a fingerprint-verified launcher with pinned runtime and inherited engine assets. The private source repository is not published here. The preview is free to use; desktop Chrome or Edge is recommended for local folder access.

Current supported workflow: select a local Suitcase, prepare selected CSV columns in a Store, create text selection masks, combine masks and build CSV output, review Work Orders and Receipts, and export workspace HTML documentation. Getting Started and Glossary are available without a Suitcase.

LABS is not a stable production release or independent certification. Some visible procedures are design previews. Keep backups and independently verify important results. Future capabilities and licensing terms will be announced as development proceeds.

## Current public app release — CP042 Build 64 (2026-12-23)

Production at [Data Sculptor](/app/) is Build 64, promoted from the qualified development candidate with AI Assistance r41p and user guide d40p (production-only release identity revisions of candidate r41/d40). Automated engine/composition/documentation and Linux Chromium qualification passed; native Windows/Edge/N100 and DS-Portable acceptance remain separate. DS-Portable remains Coming Soon. The prior Build 28 remains available as the frozen [research baseline](/candidate/cp042-build28/) for the whitepaper and DS Data Games; the outgoing production wrapper is separately [archived](/archive/cp042-build28/). See [release provenance](app/README.md).

## Running locally

Serve the website root with a local HTTP server (localhost) or HTTPS, then open `/app/` in a compatible desktop browser. The launcher verifies SHA-256 fingerprints for its frozen inherited engine and Build 64 modules before composing the app (on the CP036 base). Direct `file://` launch is not supported. No analytical cloud service is required.

## Publishing

GitHub Pages serves the default branch, repository root. `.nojekyll` disables Jekyll processing; `CNAME` preserves the custom domain. The co-located runtime assets' SHA-256 checksums are recorded in `app/SHA256SUMS.txt`; inherited module pins are retained in the launcher.

## Licence

DS Web is free for everyone, including commercial users, with all released modules and no time/session quotas or paid feature gates. DS-Portable is a planned optional Windows standalone edition: C$100 CAD per installation perpetual licence on the honour system (one licence per separate deployment; no additional fee for reinstalling or transferring to a replacement computer if the original installation is retired), offline after acquisition and setup, free lifetime software updates including major upgrades, separate personalized support. Vendor independence and institutional continuity are core buying propositions: the retained qualified package is designed for local operation on compatible systems even if the website or vendor ceases operating. Institutional self-hosting is a separate future option to investigate and qualify, not a granted hosting or distribution right. Voluntary donations do not affect access. This is proprietary software, not a source-code or redistribution licence. See the [public licensing policy](https://red5sorcerydatasculptor.com/#licensing) for current terms, availability and planned usage reporting.
