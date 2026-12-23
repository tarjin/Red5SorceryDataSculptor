# Data Sculptor — public site and LABS app

The public-facing site for **Data Sculptor**, a local-first browser-based analytical workbench built by Red5Sorcery.

## Public development preview

The site is served by GitHub Pages at https://red5sorcerydatasculptor.com/. The LABS app is served from `app/index.html`, a fingerprint-verified launcher and co-located application asset. The private source repository is not published here. The preview is free to use; desktop Chrome or Edge is recommended for local folder access.

Current supported workflow: select a local Suitcase, prepare selected CSV columns in a Store, create text selection masks, combine masks and build CSV output, review Work Orders and Receipts, and export workspace HTML documentation. Getting Started and Glossary are available without a Suitcase.

LABS is not a stable production release or independent certification. Some visible procedures are design previews. Keep backups and independently verify important results. Future capabilities and licensing terms will be announced as development proceeds.

## Public app release — CP041 Build 4 (2026-12-05)

Promoted after user review and approval. Includes mandatory explicit Suitcase purpose/context certification, governed supporting ZIP handling and original-filename download, collapsible panels, and removal of obsolete session/recovery controls. The certified Suitcase overview and Directory remain accessible. The approved candidate is retained at `/candidate/cp041-build4/`; the previous production launcher is recoverable from commit `7be58dcb51702f8d1c6857da92f0df4143f6fffa`. Production promotion changes only the launcher title and its relative base-asset URL; the tested patch sequence and pinned base asset remain unchanged. LABS remains a development preview.

## Running locally

Serve the website root with a local HTTP server (localhost) or HTTPS, then open `/app/` in a compatible desktop browser. The launcher loads its co-located application asset and verifies SHA-256 before applying the approved CP041 Build 4 patch sequence (on the CP036 base). Direct `file://` launch is not supported. No analytical cloud service is required.

## Publishing

GitHub Pages serves the default branch, repository root. `.nojekyll` disables Jekyll processing; `CNAME` preserves the custom domain. The app assets' SHA-256 checksums are recorded in `app/SHA256SUMS.txt`.

## Licence

DS Web is free for everyone, including commercial users, with all released modules and no time/session quotas or paid feature gates. DS-Portable is a planned optional Windows standalone edition: C$100 CAD per installation perpetual licence on the honour system (one licence per separate deployment; no additional fee for reinstalling or transferring to a replacement computer if the original installation is retired), offline after acquisition and setup, free lifetime software updates including major upgrades, separate personalized support. Vendor independence and institutional continuity are core buying propositions: the retained qualified package is designed for local operation on compatible systems even if the website or vendor ceases operating. Institutional self-hosting is a separate future option to investigate and qualify, not a granted hosting or distribution right. Voluntary donations do not affect access. This is proprietary software, not a source-code or redistribution licence. See the [public licensing policy](https://red5sorcerydatasculptor.com/#licensing) for current terms, availability and planned usage reporting.
