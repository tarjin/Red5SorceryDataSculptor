# Data Sculptor — public site and LABS app

The public-facing site for **Data Sculptor**, a local-first browser-based analytical workbench built by Red5Sorcery.

## Public development preview

The site is served by GitHub Pages at https://red5sorcerydatasculptor.com/. The LABS app is served from `app/index.html`, a self-contained, tested browser application. The private source repository is not published here. The preview is free to use; desktop Chrome or Edge is recommended for local folder access.

Current supported workflow: select a local Suitcase, prepare selected CSV columns in a Store, create text selection masks, combine masks and build CSV output, review Work Orders and Receipts, and export workspace HTML documentation. Getting Started and Glossary are available without a Suitcase.

LABS is not a stable production release or independent certification. Some visible procedures are design previews. Keep backups and independently verify important results. Future capabilities and licensing terms will be announced as development proceeds.

## Running locally

Open the self-contained `app/index.html` in a compatible desktop browser, or serve the website root with a local HTTP server. No analytical cloud service is required.

## Publishing

GitHub Pages serves the default branch, repository root. `.nojekyll` disables Jekyll processing; `CNAME` preserves the custom domain. The app's SHA-256 checksum is recorded in `app/SHA256SUMS.txt`.

## Licence

Free-to-use proprietary software. Public-interest institutional source-code licensing and separate commercial source-code licensing remain planned, subject to finalized terms.
