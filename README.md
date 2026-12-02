# Data Sculptor — public site and LABS app

The public-facing site for **Data Sculptor**, a local-first browser-based analytical workbench built by Red5Sorcery.

## Public development preview

The site is served by GitHub Pages at https://red5sorcerydatasculptor.com/. The LABS app is served from `app/index.html`, a fingerprint-verified launcher and co-located application asset. The private source repository is not published here. The preview is free to use; desktop Chrome or Edge is recommended for local folder access.

Current supported workflow: select a local Suitcase, prepare selected CSV columns in a Store, create text selection masks, combine masks and build CSV output, review Work Orders and Receipts, and export workspace HTML documentation. Getting Started and Glossary are available without a Suitcase.

LABS is not a stable production release or independent certification. Some visible procedures are design previews. Keep backups and independently verify important results. Future capabilities and licensing terms will be announced as development proceeds.

## Running locally

Serve the website root with a local HTTP server (localhost) or HTTPS, then open `/app/` in a compatible desktop browser. The launcher loads its co-located application asset and verifies SHA-256 before applying the CP036 changes. Direct `file://` launch is not supported. No analytical cloud service is required.

## Publishing

GitHub Pages serves the default branch, repository root. `.nojekyll` disables Jekyll processing; `CNAME` preserves the custom domain. The app assets' SHA-256 checksums are recorded in `app/SHA256SUMS.txt`.

## Licence

Free-to-use proprietary software. Public-interest institutional source-code licensing and separate commercial source-code licensing remain planned, subject to finalized terms.
