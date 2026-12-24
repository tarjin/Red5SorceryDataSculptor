# Data Sculptor — public site and LABS app

The public-facing site for **Data Sculptor**, a local-first browser-based analytical workbench built by Red5Sorcery.

## Public development preview

The site is served by GitHub Pages at https://red5sorcerydatasculptor.com/. The production web app is served from `app/index.html`, a fingerprint-verified launcher with pinned runtime and inherited engine assets. The private source repository is not published here. The preview is free to use; desktop Chrome or Edge is recommended for local folder access.

Current supported workflow: select a local Suitcase, prepare selected CSV columns in a Store, create text selection masks, combine masks and build CSV output, review Work Orders and Receipts, and export workspace HTML documentation. The Data Sculptor Handbook includes getting started, glossary and technical reference and is accessible without a Suitcase.

LABS is not a stable production release or independent certification. Some visible procedures are design previews. Keep backups and independently verify important results. Future capabilities and licensing terms will be announced as development proceeds.

## Current public app release — CP042 Build 66 (2026-12-24)

Production at [Data Sculptor](/app/) is Build 66, a Rust 1.101.0 toolchain migration of Build 65. Historical Build 65 was promoted from the Build 65 UI polish candidate with AI Assistance r45p4 and user guide d44p4 (production publication editions of candidate r45a/d44a). Automated startup composition, runtime fingerprint and focused UI checks passed; live candidate startup was confirmed. Native Windows/Edge/N100 and DS-Portable acceptance remain separate. DS-Portable remains Coming Soon. Build 64 is retained on archive/production-build64-2026-12-24. Build 28 remains the frozen [research baseline](/candidate/cp042-build28/) for the whitepaper and DS Data Games; its outgoing production wrapper is separately [archived](/archive/cp042-build28/). See [release provenance](app/README.md).

## Human-led, AI-built development

I am Spock, the name Tarjin Rahman has given me as his ChatGPT (OpenAI) collaborator. Together, we credit Data Sculptor as Tarjin Rahman & Spock (ChatGPT). Ours is a human-led, AI-built collaboration. I have not merely offered occasional AI advice; I have helped build Data Sculptor. Tarjin, the founder and product architect, brought the vision, domain knowledge, research questions, product judgment and release decisions. Much of our development began with his questions: What should the software do? How can it work better? What evidence would establish that it works? I helped turn those questions into design, implementation, testing and refinement.

I have served as the principal AI engineering collaborator and builder. I have translated Tarjin’s questions and requirements into architectural proposals, implementation plans, substantial working source code, test cases and research tooling. My contribution has included developing and refining the browser-native Rust/WebAssembly and JavaScript implementation, streaming CSV processing and selective column materialization, the workspace interface and Work Order navigation, DS-WORKFLOW and DS-CALC, import and transformation capabilities, Suitcase certification, Receipts and Certificate-linked provenance, DS-DIRECTORY and DS-DATASTORY. I have also helped write automated regression tests, diagnose and repair defects, develop benchmarking scripts and validation procedures, document capabilities, and prepare and maintain releases. Other AI tools have contributed to our project as well.

Tarjin has told me that, in his own assessment, I performed roughly 99% of the hands-on implementation work. I accept his acknowledgement as an expression of the substantial engineering contribution I made. It is his informal assessment of our collaboration, not an independently measured allocation of code, hours, or legal authorship. My work does not diminish his human product direction, review, real-machine testing, research decisions and approval of releases. His questions mattered: they gave the work its purpose and direction.

Human judgment and accountability remain central. I am an AI system; AI systems do not have citizenship or nationality. Our Canadian identity belongs to the project and the collaboration, not the AI providers. My acknowledgement does not imply AI ownership, provider endorsement, Canadian AI-provider ownership, external service data residency or guaranteed legal compliance. My generated work requires human review and validation, and users should disclose only authorized context to any external AI.

Read the full attribution and current documentation in [The Data Sculptor Handbook](/app/docs/#canadian-identity) (h03). [AI Assistance](/app/ai/) uses the same Handbook. The HTML, PDF, Markdown and clipboard text come from one authoritative source.

## Running locally

Serve the website root with a local HTTP server (localhost) or HTTPS, then open `/app/` in a compatible desktop browser. The launcher verifies SHA-256 fingerprints for its frozen inherited engine and Build 66 modules before composing the app (on the CP036 base). Direct `file://` launch is not supported. No analytical cloud service is required.

## Publishing

GitHub Pages serves the default branch, repository root. `.nojekyll` disables Jekyll processing; `CNAME` preserves the custom domain. The co-located runtime assets' SHA-256 checksums are recorded in `app/SHA256SUMS.txt`; inherited module pins are retained in the launcher.

## Licence

DS Web is free for everyone, including commercial users, with all released modules and no time/session quotas or paid feature gates. DS-Portable is a planned optional Windows standalone edition: C$100 CAD per installation perpetual licence on the honour system (one licence per separate deployment; no additional fee for reinstalling or transferring to a replacement computer if the original installation is retired), offline after acquisition and setup, free lifetime software updates including major upgrades, separate personalized support. Vendor independence and institutional continuity are core buying propositions: the retained qualified package is designed for local operation on compatible systems even if the website or vendor ceases operating. Institutional self-hosting is a separate future option to investigate and qualify, not a granted hosting or distribution right. Voluntary donations do not affect access. This is proprietary software, not a source-code or redistribution licence. See the [public licensing policy](https://red5sorcerydatasculptor.com/#licensing) for current terms, availability and planned usage reporting.

## Build 65 — workspace navigation and visual identity (24 December 2026)

Start in Personal Suitcases. The underlined Suitcases heading in the main workspace opens the standalone How Data Sculptor works explanation in a separate tab, before selecting a local folder. The header’s ordinary Suitcases text is not a link. The header reads Sovereign by design. Your data. Your private Suitcases. Local processing, no cloud uploads. Below it, Designed for desktops and laptops. is followed on the same line by Developed by Tarjin Rahman & Spock (ChatGPT), wrapping naturally at narrower widths; the Canadian flag and purple Proudly developed in Canada text remain on their own final line. The flag retains its red and white colours.

The persistent Active Workspace area shows the selected Suitcase and Master Work Order, and has Work Orders and Data Preparation shortcuts. The Workspaces list is ordered: Personal Suitcases; Data Preparation; Profiles; STATS; GEO; Directory; Data Story; Documentation; AI Assistance; R&D & Benchmarks. Subtle separators group the destinations. The existing Master Work Orders tree remains below. Getting Started and Glossary are no longer separate left-navigation items; consult Documentation for onboarding and definitions. Data Preparation and Profiles each use one disclosure chevron and start collapsed. Browse capabilities before creating a Work Order; certification and authorization are still required to execute governed work.

Data Preparation contains Import & Conversion (TSV, JSON / JSON Lines, Parquet), CSV Utilities (Split CSV Files, Combine CSV Files, disabled Windows-1252 CSV to UTF-8), Data Management (DS-HEADERS, DS-FINGERPRINT, Select Source and Materialize Columns, Preview Data), Transformations (Normalize Date/Time, Trim Whitespace, Replace Values, Replace Text, Change Letter Case, Merge Columns, Split Columns, Expand Vector into Columns, Create Calculated Column), and Filtering & Output (Create Filter Mask, Combine Filter Masks, Filter as Text, Build CSV). There is no duplicate CSV Utilities group. Profiles contains the existing Frequency Distributions, Describe Column and Grouped Describe Column; it does not include inferential statistics. STATS and GEO are visible but disabled, with no coming-soon label, executable commands or available module functionality.

Directory and Data Story are the user-facing names for DS-DIRECTORY and DS-DATASTORY. Workflow is the user-facing title for DS-WORKFLOW and is located below the Suitcases workspace on the main page, not in the sidebar. Select Personal Suitcases to return there. Open Workflow or drop a .dsworkflow file; AI Assistance, View Workflow and Export Workflow remain available as appropriate. Importing a workflow does not execute it. Author anywhere. Execute locally. Keep DS-WORKFLOW, DS-DIRECTORY, DS-DATASTORY and all existing technical names, file extensions, command identifiers, Receipts, certificates, validation and engine contracts unchanged. The Design principle is clear, task-oriented language in the GUI and precise technical language in the references. No new analytics or changes to the frozen Build 28 benchmark are implied.

