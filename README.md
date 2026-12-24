# Data Sculptor — public site and LABS app

The public-facing site for **Data Sculptor**, a local-first browser-based analytical workbench built by Red5Sorcery.

## Public development preview

The site is served by GitHub Pages at https://red5sorcerydatasculptor.com/. The production web app is served from `app/index.html`, a fingerprint-verified launcher with pinned runtime and inherited engine assets. The private source repository is not published here. The preview is free to use; desktop Chrome or Edge is recommended for local folder access.

Current supported workflow: select a local Suitcase, prepare selected CSV columns in a Store, create text selection masks, combine masks and build CSV output, review Work Orders and Receipts, and export workspace HTML documentation. Getting Started and Glossary are available without a Suitcase.

LABS is not a stable production release or independent certification. Some visible procedures are design previews. Keep backups and independently verify important results. Future capabilities and licensing terms will be announced as development proceeds.

## Current public app release — CP042 Build 65 (2026-12-24)

Production at [Data Sculptor](/app/) is Build 65, promoted from the Build 65 UI polish candidate with AI Assistance r45p4 and user guide d44p4 (production publication editions of candidate r45a/d44a). Automated startup composition, runtime fingerprint and focused UI checks passed; live candidate startup was confirmed. Native Windows/Edge/N100 and DS-Portable acceptance remain separate. DS-Portable remains Coming Soon. Build 64 is retained on archive/production-build64-2026-12-24. Build 28 remains the frozen [research baseline](/candidate/cp042-build28/) for the whitepaper and DS Data Games; its outgoing production wrapper is separately [archived](/archive/cp042-build28/). See [release provenance](app/README.md).

## Human-led, AI-built development

Data Sculptor explicitly credits Tarjin Rahman & Spock (ChatGPT). This is a human-led, AI-built collaboration, not simply a product that received occasional AI advice. Tarjin Rahman, the founder and product architect, brought the vision, domain knowledge, research questions, product judgment and release decisions. Much of the development began with him asking questions: What should the software do? How can it work better? What evidence would establish that it works? Those questions directed iterative design, implementation, testing and refinement.

Spock, the project name for ChatGPT (OpenAI), has been the principal AI engineering collaborator and builder. It translated questions and requirements into architectural proposals, implementation plans, substantial working source code, test cases and research tooling. Its contribution has included developing and refining the browser-native Rust/WebAssembly and JavaScript implementation, streaming CSV processing and selective column materialization, the workspace interface and Work Order navigation, DS-WORKFLOW and DS-CALC, import and transformation capabilities, Suitcase certification, Receipts and Certificate-linked provenance, DS-DIRECTORY and DS-DATASTORY. It has also helped write automated regression tests, diagnose and repair defects, develop benchmarking scripts and validation procedures, document capabilities, and prepare and maintain releases. Other AI tools have contributed to the project as well.

In the founder’s own assessment, Spock performed roughly 99% of the hands-on implementation work. This is his informal assessment of the collaboration, not an independently measured allocation of code, hours, or legal authorship. The acknowledgement recognizes the substantial engineering labour performed with AI; it does not diminish the human product direction, review, real-machine testing, research decisions and approval of releases that made the work possible.

Human judgment and accountability remain central. AI systems do not have citizenship or nationality: the Canadian identity belongs to the project and the collaboration, not the AI providers. This attribution does not imply AI ownership, provider endorsement, Canadian AI-provider ownership, external service data residency or guaranteed legal compliance. AI-generated work requires review and validation, and users should disclose only authorized context to any external AI.

Read the full attribution and current documentation in [user documentation](/app/docs/#canadian-identity) (d44p5) and [AI Assistance](/app/ai/) (r45p8).

## Running locally

Serve the website root with a local HTTP server (localhost) or HTTPS, then open `/app/` in a compatible desktop browser. The launcher verifies SHA-256 fingerprints for its frozen inherited engine and Build 65 modules before composing the app (on the CP036 base). Direct `file://` launch is not supported. No analytical cloud service is required.

## Publishing

GitHub Pages serves the default branch, repository root. `.nojekyll` disables Jekyll processing; `CNAME` preserves the custom domain. The co-located runtime assets' SHA-256 checksums are recorded in `app/SHA256SUMS.txt`; inherited module pins are retained in the launcher.

## Licence

DS Web is free for everyone, including commercial users, with all released modules and no time/session quotas or paid feature gates. DS-Portable is a planned optional Windows standalone edition: C$100 CAD per installation perpetual licence on the honour system (one licence per separate deployment; no additional fee for reinstalling or transferring to a replacement computer if the original installation is retired), offline after acquisition and setup, free lifetime software updates including major upgrades, separate personalized support. Vendor independence and institutional continuity are core buying propositions: the retained qualified package is designed for local operation on compatible systems even if the website or vendor ceases operating. Institutional self-hosting is a separate future option to investigate and qualify, not a granted hosting or distribution right. Voluntary donations do not affect access. This is proprietary software, not a source-code or redistribution licence. See the [public licensing policy](https://red5sorcerydatasculptor.com/#licensing) for current terms, availability and planned usage reporting.
