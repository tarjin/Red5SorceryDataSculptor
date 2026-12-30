# Data Sculptor Handbook — Linux DS-CLI

Native Linux x86-64 | DS-CLI Build 4 candidate | Documentation revision cli-h01 | Certificate Format 6

This is the build-matched reference for human researchers using the native command-line edition of Red5Sorcery Data Sculptor. DS-CLI is primarily designed for autonomous AI researchers, and humans can use the same interface. This is a LABS engineering candidate, not the commercial Linux bundle or a supported public executable release. The Web application is a separate edition.

## Start here

Obtain the authorized candidate archive, verify its SHA-256 against the supplied release evidence, extract it on a compatible Linux x86-64 computer and use its executable from a fresh disposable Suitcase. A Suitcase is the authorized local directory containing original sources, authored workflows and governed evidence. The executable is native Rust, dynamically linked against a compatible GNU/Linux runtime; Rust, Python, Node and a browser are not required to run it. Physical Linux and Windows 11 WSL 2 compatibility remain qualification targets, not guarantees. No mandatory network, activation, AI subscription or MCP is required.

```bash
tar -xzf DS-CLI-Build4-candidate-linux-x86_64.tar.gz
./DS-CLI-Build4/bin/ds-cli --version
./DS-CLI-Build4/bin/ds-cli --help
mkdir -p "$HOME/ds-cli-docs"
./DS-CLI-Build4/bin/ds-cli --export-docs "$HOME/ds-cli-docs"
```

The above assumes the authorized archive is in the current directory. Save the executable's absolute path before changing directories. Do not operate on irreplaceable data during acceptance.

## Command reference

```text
ds-cli --version
ds-cli --help
ds-cli --export-handbook /path/to/folder
ds-cli --export-ai-docs /path/to/folder
ds-cli --export-docs /path/to/folder
ds-cli Research.dsworkflow [Research_Documentation.zip]
ds-cli --verify-certificate CERTIFICATE.html [EXPECTED_SHA256]
```

- --version prints the build number, candidate status, target, Rust version, build UTC, source revision and embedded documentation revision.
- --help prints the invocation patterns, supported operation, export destinations, edition boundaries and exit statuses.
- --export-handbook writes the complete offline HTML and Markdown Handbook, sample inputs, executable examples and SHA-256 manifest to DS-CLI-Build4-Handbook inside the explicitly chosen existing folder.
- --export-ai-docs writes the complete offline HTML and Markdown AI-Assistance reference, sample inputs, executable examples and manifest to DS-CLI-Build4-AI-Assistance.
- --export-docs writes both document sets, a combined offline landing page and combined manifest to DS-CLI-Build4-Documentation. Open index.html inside an exported directory in a browser without a server or Internet connection.
- The analytical invocation is a single authored local workflow basename plus optional supporting ZIP basename. Execute from the authorized Suitcase, not the installation or documentation directory.
- --verify-certificate reads a governed Format 6 HTML Certificate, optionally verifies an externally recorded lowercase SHA-256 digest, and checks the linked supporting ZIP when present. A VALID result does not authorize execution or establish the truth of a self-declared identity.

Documentation export never performs analytical execution or creates a Certificate, Work Order, Receipt, or Suitcase lock. It uses only the bytes embedded in this executable, requires an existing real destination directory (a final-component symbolic link is refused), and refuses to replace an existing export folder, including a symlink or ordinary file with the same name. Create a distinct destination or archive the previous export yourself. It stages a new private folder and publishes it without replacement; ordinary failures clean only transaction-owned files. A sudden process loss can leave a .ds-cli-docs-* staging folder, which requires operator inspection. The export message is a JSON event with the exact published directory and documentation revision, not a research Receipt.

## Learn by doing

Download or copy the synthetic files from [examples](examples/README.md), then copy them to a new disposable Suitcase directory. They illustrate supported syntax and contain no real research data. Replace the illustrative Certifier ID with your own unique approved ID before conducting actual research.

```bash
DSCLI="/absolute/path/to/DS-CLI-Build4/bin/ds-cli"
mkdir -p "$HOME/ds-cli-test"
# Copy the examples from the exported Handbook or AI-Assistance examples folder.
cp /path/to/export/examples/Example.csv "$HOME/ds-cli-test/"
cp /path/to/export/examples/01-Materialize-Selected.dsworkflow "$HOME/ds-cli-test/"
cd "$HOME/ds-cli-test"
"$DSCLI" 01-Materialize-Selected.dsworkflow
```

The example materializes Name and ID from a three-column synthetic CSV; Group stays unmaterialized. Inspect the success event, exact generated Certificate, workflow snapshot, WORK, RCPT, COLM, SRID and SMAP files. Reuse the same Certifier and materialize Group with 02-Materialize-Additional.dsworkflow; the successor SMAP retains earlier columns, and the canonical SRID remains the same. Use 03-Compound-Materialization.dsworkflow with a fresh Suitcase for two ordered Work Orders. Read 04-Agent-B-Independent.dsworkflow only as a separate sequential identity demonstration. Copy each additional workflow into the disposable Suitcase before invoking it.

## Supported workflow language and limits

DS-CLI Build 4 uses the same DS-WORKFLOW 1.0 language family and Certificate Format 6 storage contract as DS-Web Build 86. It implements only **Select Source and Materialize Columns**. The Web Handbook describes a larger set of operations; do not copy unsupported commands into DS-CLI. Sorting, filtering/masks, Build CSV, transformations, statistics, GEO, agent-specific Data Stories and simultaneous agent dispatch are not implemented by this CLI candidate.

- Author one UTF-8 .dsworkflow file per invocation, up to 1 MiB. Multiple Work Orders in the same workflow execute in their declared order; execution stops on failure.
- Every SOURCE must exactly match a declared REQUIRES FILE. Every source dependency must be used. Inputs are ordinary local CSV basenames in the current Suitcase, not absolute or relative paths, URLs, symlinks or governed artifact names. Quoted names may contain spaces.
- A workflow has a name, one or more named Work Orders, and exactly one SUITCASE CERTIFICATION block. Include semicolons as shown; keywords are case-insensitive. Single-quote all string values and escape a literal apostrophe by doubling it. Put a meaningful English Work Order Comment in braces immediately after WORK ORDER; double a literal closing brace. Comments may be up to 10,000 UTF-16 code units.
- Declare STORE AS and KEEP ALL or explicit one-based COLUMN positions with matching original header/qualified fallback aliases. MATERIALIZE is the sole operation. Select 1–32 distinct columns per Work Order, up to source column 16,384. KEEP ALL refuses sources wider than 32 columns; it never silently truncates. Do not use selection to rename arbitrary headers. RID is reserved.
- Preserve the original CSV. The parser validates UTF-8, CSV quoting, field/row structure including unselected fields; a field is limited to 16 MiB, and header inspection to 64 MiB. Optional supporting ZIP: a structurally checked local ZIP, 22–40,000,000 bytes, maximum declared uncompressed total 40 MB. There is no extraction.
- Give a truthful Suitcase PURPOSE (10–8,000 UTF-16 code units; meaningful English recommended). CERTIFIER ID is mandatory, 8–30 ASCII letters or digits, exact case preserved. Its first eight characters are uppercased in filenames. Within a shared Suitcase each agent must have a distinct eight-character prefix and consistently use the same full ID. No whitespace, punctuation, non-ASCII characters or normalization. PROJECT ID is optional, up to 150 UTF-16 code units. IDs are self-declared attribution, not authentication.

## Governed storage and research evidence

Each successful certification is fresh, records actual native OS/build observations and establishes the execution's Certificate and declared purpose. A Work Order is preserved before execution, and every completed or failed attempted operation has a linked Receipt where governance publication succeeds. A snapshot identifies the run and carries the original instructions with resolved selections, and exact references/digests tie the evidence together.

```text
__DS__CLASS__PREFIX__YYYYMMDDTHHMMSSmmmZ__UUID.ext
PREFIX__YYYYMMDDTHHMMSSmmmZ__UUID.dsworkflow
```

Classes: CERT (HTML), PURP (optional supporting ZIP), WORK (Work Order text), RCPT (Receipt text), SRID (canonical row identifiers), COLM (materialized column CSV), SMAP (Store map or Work Order registry CSV), SCRT (transaction-owned temporary file). Every artifact retains an independent UUID v4 and UTC timestamp. Each prefix has independent Store Map, SRID, and Work Order lineage. SMAP discovery, reuse and successors are scoped to the active Certifier. Never assume an artifact is current from a filename alone; use its applicable Store Map and linked evidence. Do not overwrite or delete committed evidence, rename generated files, alter the source, migrate legacy unprefixed artifacts, or cross-bind another Certifier's maps.

Build 4 retains the suitcase-wide execution lock. Different Certifiers can operate sequentially on one unchanged source CSV, with their own maps and materializations even when selections overlap. Concurrent execution, executable-name identity enforcement, cross-Certifier reuse and agent-specific Data Stories are planned, not qualified. Do not remove a retained lock after a crash without operator investigation; never run Web and CLI writers together. A file prefix is not a filesystem access-control boundary.

## Machine-readable events and exit codes

Analytical execution emits version-1 newline-delimited JSON on stdout, one event per line. Human-readable diagnostics go to stderr. Expected event types include validation, certification, workflow_preserved, work_order_started, work_order_progress, work_order_completed, workflow_outcome and invocation_error. A successful work_order_completed identifies created/reused artifacts, row count, Receipt filename and digest. Check the final workflow_outcome and process exit code together; never infer success solely from a progress event or file presence. Certificate verification emits certificate_verification; documentation export emits documentation_export. Help and version are plain human-readable text.

- 0 — successful command or completed workflow.
- 2 — invalid input/preflight, certificate verification refusal, malformed command arguments, invalid export destination or existing export refusal.
- 3 — analytical Suitcase lock/certification refusal.
- 4 — analytical operation failure.
- 5 — governance publication/verification failure, or documentation export I/O/integrity failure.
- 130 — cooperative interruption. A completed atomic publication is not rolled back.

A Receipt is not proof of scientific accuracy. Inspect error reason, exact retained evidence, source integrity and independent reference calculations before using results. A failed workflow can retain evidence of the attempt or already completed Work Orders.

## Safe research practice

The CLI is an analytical execution engine, not a general-purpose agent shell. It does not invoke external AI services, evaluate arbitrary code or manage external data transfer. Use only authorized data. A remote AI provider may receive sensitive prompts, metadata or results if your separate agent sends them; local analytical computation alone cannot guarantee confidentiality. A suitably isolated local model and local source data can support fully offline research. The operator remains responsible for permissions, backups, interpretation, methodology and publication approval.

Archive the exact executable, its version-matched documentation, authored and executed workflows, sources or authorized source references, certified evidence and results. Review the next release before changing versions. Format 5 and earlier are not supported by Build 4. No backward migration, performance guarantee, commercial release or simultaneous multi-agent support is implied.
