# DS-WORKFLOW Language Reference

**Red5Sorcery Data Sculptor | CP042 Build 30 candidate | Initial reference, 16 December 2026**

This is a reference for people and AI systems authoring workflows for the **current Build 30 development candidate**. It describes the implemented authoring contract, not a promise of future transforms or a production release. Use the version of this reference that matches the target build. The source of truth for acceptance is the candidate's parser and execution adapter.

## 1. What DS-WORKFLOW is

A DS-WORKFLOW file is a small, human-readable, UTF-8 plain-text program describing analytical work to perform in Data Sculptor (DS). It contains a dependency manifest, an ordered main program, named Master Work Orders, and named Work Orders containing DS-STEPS.

DS-WORKFLOW is the orchestration language. DS-STEPS describes individual transformations. DS is the local, governed execution engine. There is no DS-SQL, embedded AI dependency, arbitrary code evaluation, or requirement to connect an AI service.

An AI may author the instruction file using the user's requirements and shared schema information. A person reviews the file, selects and certifies the Suitcase, and authorizes execution in DS. The workflow is not a credential, a certificate, or a governed execution record.

### Current capability boundary

| Capability | Build 30 candidate |
|---|---|
| Mandatory `REQUIRES` dependency manifest | Implemented |
| Main program, named Master Work Orders, named Work Orders, comments and ordered calls | Parsed and exported |
| More than one Master Work Order or Work Order | Syntax and editable Workspace population are supported; sequence execution of more than one materialization Work Order is refused |
| Select a source CSV, choose columns and aliases, materialize the Store | Executable |
| Row filtering, sorting, joins, aggregation, calculated columns, data export or other transformation types | Not supported by this workflow executor yet |
| Import and export plain-text workflow documents | Implemented; native browser qualification pending |
| Certified Suitcase, governed Work Order, Store and Receipt | Existing engine contract retained |
| Native Microsoft Edge/Windows qualification and 29M benchmark fixture | Pending |

**For an executable workflow targeting this candidate, author exactly one Master Work Order containing exactly one materialization Work Order referencing one local CSV input.** Do not invent statements for unsupported transforms. Ask the user about a different supported task or explain the current limit.

## 2. Vocabulary and hierarchy

| DS concept | Workflow representation |
|---|---|
| Workspace | Entire workflow program |
| Master Work Order | `MASTER WORK ORDER 'Name';` |
| Work Order | `WORK ORDER 'Name';` |
| Invoke a named Work Order | `EXECUTE 'Name';` |
| Transformation configuration | DS-STEPS within the Work Order's `BEGIN … END;` |
| Configuration notes | Brace-delimited comment immediately after declaration |
| Required external input | `FILE 'name.csv';` in `REQUIRES` |
| Governed Store alias | `STORE AS 'Alias';` |
| Execution and evidence | Existing governed Work Order, Store artifacts and Receipt |

The main block executes Master Work Orders; Master Work Orders call Work Orders. Each routine name is unique throughout the entire workflow namespace. Names are matched case-insensitively after Unicode NFC normalization. Names may be full human-readable phrases.

## 3. File format and lexical rules

- Save as `.dsworkflow` (preferred) or `.txt`. Import accepts both, in UTF-8, with or without UTF-8 BOM. LF and CRLF line endings are accepted.
- Import byte limit: 1 MiB (1,048,576 bytes). The standalone parser also bounds input text length.
- Keywords are case-insensitive. Use uppercase for a consistent readable style. Author new scripts with MASTER WORK ORDER, WORK ORDER and EXECUTE. Older Build 30 prototypes using PROCEDURE, SUBPROCEDURE and CALL remain importable for compatibility; the original imported text is preserved verbatim.
- Whitespace and line breaks outside quoted text do not change syntax. Indentation is for humans.
- Use **single quotes** around names, filenames and aliases. A literal apostrophe is written twice: `'Customer''s data'` represents `Customer's data`. A quoted literal may not span lines.
- End every `FILE`, `EXECUTE`, routine declaration, `SOURCE`, `STORE AS`, individual `COLUMN … AS`, `KEEP ALL`, `MATERIALIZE` and `END` statement with a semicolon.
- `REQUIRES`, `BEGIN` and the standalone `KEEP` keyword (for explicit column lists) do not take a semicolon themselves.
- Comments are non-executable, delimited by `{` and `}`. They may span lines. Write a literal closing brace inside a comment as `}}`. A literal opening brace within a comment does not start a nested comment. Comments immediately after a routine declaration become its configuration notes; comments elsewhere are ignored by execution. Before Workspace population, imported program text is re-exported verbatim. After population, current Workspace export generates canonical syntax and preserves configuration notes.
- Do not add a `WORKFLOW`/program-name declaration, `VERSION` declaration, SQL, URL, shell command, executable JavaScript, variable, expression, conditional, loop or arbitrary instruction. The filename identifies the portable program.

## 4. Program grammar

This EBNF describes the accepted command structure. Keywords and punctuation in double quotes below denote grammar terminals; in actual workflow programs, text literals use single quotes. Whitespace and comments may occur between tokens. Semantic constraints in Sections 5–7 are also mandatory.

```ebnf
program        = requires, main, declaration, { declaration }, EOF ;
requires       = "REQUIRES", file, { file } ;
file           = "FILE", source_filename, ";" ;

main           = call_block ;
declaration    = master_work_order | work_order ;
master_work_order = "MASTER", "WORK", "ORDER", name, ";", [ notes ], call_block ;
work_order    = "WORK", "ORDER", name, ";", [ notes ], steps ;

call_block     = "BEGIN", call, { call }, "END", ";" ;
call           = "EXECUTE", name, ";" ;

steps          = "BEGIN",
                 "SOURCE", source_filename, ";",
                 "STORE", "AS", store_alias, ";",
                 keep,
                 "MATERIALIZE", ";",
                 "END", ";" ;

keep           = "KEEP", ( "ALL", ";" | column, { column } ) ;
column         = "COLUMN", ordinal, "AS", column_alias, ";" ;

name           = quoted_text ;
source_filename = quoted_text ;
store_alias    = quoted_text ;
column_alias   = quoted_text ;
ordinal        = digit, { digit } ;
```

Semantic rules constrain legal identifiers, ordinal values, number of columns, cross-references, dependency equality and execution scope. A grammar match alone is not sufficient for execution.

## 5. REQUIRES: declare all external inputs

`REQUIRES` is mandatory and comes before the main block. List the distinct external source CSV filenames once, using `FILE`. The first `BEGIN` starts the main program and ends the manifest.

```text
REQUIRES
    FILE 'Fixture_500.csv';
```

- Refer to existing **top-level, user-owned CSV files in the selected certified Suitcase**. Match the exact filename, including case, in both the manifest and every `SOURCE` statement.
- No directory components, relative traversal, absolute paths, URLs, reserved governed filenames (including the `__DS__` prefix), or reserved experiment files (`CP023_EXPERIMENT_` prefix). The filename must end in `.csv` (case-insensitive extension).
- The manifest must equal the distinct set of referenced external source filenames. Extra unused files, missing declarations, repeated declarations, and case-equivalent or Unicode-normalization-equivalent declarations are refused. Multiple routines may reference the same exact source; declare it only once.
- Generated Store aliases and governed files are not external input declarations. Do not invent physical output paths or declare files that DS will create.
- Manual GUI draft exports derive the manifest from the configured sources in first-use order; imported programs are initially exportable as authored; once populated, export uses the current imported group. A successful workflow-result export captures the executed configuration, not future draft edits. After a successful single-source GUI materialization, View Workflow and Export Workflow in the Last GUI materialization panel expose an immutable session snapshot of the executed configuration (not the rest of the Workspace). The snapshot uses the committed Store alias, actual authorized ordinals and aliases, and configuration notes. It is not a Receipt or a copy of data. Multi-source GUI batches are not yet representable as one executable workflow in this candidate.
- Import validates the program and manifest internally but does not inspect actual files. At explicit Run, DS verifies the entire manifest against the certified inventory and live file handles before header inspection or governed writes, and rechecks source identity and metadata immediately before materialization.

## 6. Main program, Master Work Orders and Work Orders

The top-level `BEGIN … END;` calls Master Work Orders in order. A Master Work Order calls its Work Orders in order. Definitions follow the main program; the names are resolved after parsing, so forward references are supported. The recommended presentation is to put Master Work Order definitions first, then Work Order definitions.

- All Master Work Order and Work Order names share one namespace; each must be nonblank, at most 120 UTF-16 code units, with no surrounding whitespace or control characters. Use descriptive human-readable phrases. An exact spelling is recommended even though calls are case-insensitive after normalization.
- A main block or Master Work Order cannot have an empty call list.
- Main calls must refer to defined Master Work Orders. Master Work Order calls must refer to defined Work Orders. Work Orders contain transformations, not EXECUTE statements.
- Every declared routine must be reachable and called exactly once. Duplicate calls, duplicate names, wrong call types and unresolved or unused declarations are rejected.
- The grammar supports multiple ordered Master Work Orders/Work Orders; **the current executor refuses any program with more than one materialization Work Order**, even if it parses successfully. Never promise that sequencing currently executes.

## 7. Supported DS-STEPS: materialize a CSV

The only transformation currently executable by DS-WORKFLOW is **Select Source and Materialize Columns**. It preserves source record order and the selected columns' logical values, subject to DS's existing CSV and UTF-8 validation.

Write these commands in the specified order:

| Instruction | Required argument | Meaning |
|---|---|---|
| `SOURCE 'filename.csv';` | Exact declared external CSV | Select the inspected CSV in the certified Suitcase |
| `STORE AS 'Alias';` | Nonblank logical alias | Name the resulting Store; not a filesystem path or an output CSV command |
| `KEEP` then one or more `COLUMN n AS 'Alias';` | 1-based input ordinals and explicit aliases | Select existing source columns and assign logical aliases |
| `KEEP ALL;` | None | Instead of an explicit column list, select all inspected columns using engine default aliases |
| `MATERIALIZE;` | None | Execute the existing governed materialization operation |

Selection rules:

- The explicit list contains **1–32 columns**. Ordinals are positive, safe integers, based on original source-header order (first column is 1). They must exist in the inspected header, be unique and not exceed the source width.
- A selected column's alias is required. Column aliases must be nonempty, unique case-insensitively after Unicode NFC normalization, and must not be the reserved `RID` name in any case. Aliases are at most 1,024 Unicode scalar values, without control characters. Store alias must also contain non-whitespace text. Preserve known source header spellings when the user requests original names.
- For readability, list explicit ordinals in ascending source order. The existing materializer writes columns by ascending original ordinal; do not use the listing order to promise a different column order.
- `KEEP ALL;` is mutually exclusive with explicit `COLUMN` statements. Execution refuses if inspected width exceeds 32; default aliases remain subject to the engine's own validation. Use explicit columns when exact names and reproducibility matter.
- `MATERIALIZE` is a governed transformation, not SQL SELECT, a row filter, a calculated-column expression, a flat-file export or a request to mutate the source CSV.
- Existing engine alias replacement and Work Order authorization rules remain in effect. Do not promise silent overwrites.

## 8. Complete tested example: DS-Q1

The following is the exact [DS-Q1.dsworkflow](DS-Q1.dsworkflow) program from the 500-row Build 30 functional smoke test. It uses the frozen Statistics Canada crime fixture and preserves all 16 input columns.

```dsworkflow
REQUIRES
    FILE 'Fixture_500.csv';

BEGIN
    EXECUTE 'Build 30 DS-Q1 500-row smoke test';
END;

MASTER WORK ORDER 'Build 30 DS-Q1 500-row smoke test';
BEGIN
    EXECUTE 'Select Source and Materialize Columns';
END;

WORK ORDER 'Select Source and Materialize Columns';
{
    Red5Sorcery DS Data Games
    Purpose: Materialize the Statistics Canada crime dataset.
    Preserve all 16 columns, original values, column headers and record order.
}
BEGIN
    SOURCE 'Fixture_500.csv';
    STORE AS 'Fixture_500.csv';
    KEEP
        COLUMN 1 AS 'REF_DATE';
        COLUMN 2 AS 'GEO';
        COLUMN 3 AS 'DGUID';
        COLUMN 4 AS 'Violations';
        COLUMN 5 AS 'Statistics';
        COLUMN 6 AS 'UOM';
        COLUMN 7 AS 'UOM_ID';
        COLUMN 8 AS 'SCALAR_FACTOR';
        COLUMN 9 AS 'SCALAR_ID';
        COLUMN 10 AS 'VECTOR';
        COLUMN 11 AS 'COORDINATE';
        COLUMN 12 AS 'VALUE';
        COLUMN 13 AS 'STATUS';
        COLUMN 14 AS 'SYMBOL';
        COLUMN 15 AS 'TERMINATED';
        COLUMN 16 AS 'DECIMALS';
    MATERIALIZE;
END;
```

### Evidence

The genuine fixture was 126,032 bytes, with 500 data records, 16 source columns, and SHA-256 `308a3b7c1817cb1565e1ce6ddfee8ef356725485a5a1e2d1b91a0c9a47f4f551`.

The actual composed JS/Rust/WASM engine executed through a Node-hosted compatibility harness with simulated browser APIs and real local disk writes. All 8,000 logical values, source record order and 16 frozen column fingerprints matched. The Store, Work Order, applicable governed artifacts and `SUCCESS` Receipt were retained. Missing or removed source inputs were refused without governed writes. See [smoke-q1-results.md](smoke-q1-results.md).

This is functional evidence, not native-browser or 29M qualification and not a comparable benchmark timing. Reproduce with the exact source fixture and the [smoke test](smoke-q1.cjs). A separate full 16-column [DS-Data-Games.dsworkflow](DS-Data-Games.dsworkflow) targets the 29M source, but has not yet been qualified in Build 30.

## 9. Extensibility illustration: multiple Master Work Orders

The following program demonstrates the hierarchy and unique dependency manifest. It is **parser-valid only** on this initial candidate. Its three materialization Work Orders make it intentionally non-executable today. The filenames and aliases are illustrative; they do not assert that any particular Suitcase contains those files.

```dsworkflow
REQUIRES
    FILE 'A.csv';
    FILE 'B.csv';

BEGIN
    EXECUTE 'Prepare A';
    EXECUTE 'Prepare B';
END;

MASTER WORK ORDER 'Prepare A';
BEGIN
    EXECUTE 'Materialize A';
    EXECUTE 'Materialize A first column';
END;

MASTER WORK ORDER 'Prepare B';
BEGIN
    EXECUTE 'Materialize B';
END;

WORK ORDER 'Materialize A';
BEGIN
    SOURCE 'A.csv';
    STORE AS 'A full';
    KEEP ALL;
    MATERIALIZE;
END;

WORK ORDER 'Materialize A first column';
BEGIN
    SOURCE 'A.csv';
    STORE AS 'A first column';
    KEEP
        COLUMN 1 AS 'First';
    MATERIALIZE;
END;

WORK ORDER 'Materialize B';
BEGIN
    SOURCE 'B.csv';
    STORE AS 'B full';
    KEEP ALL;
    MATERIALIZE;
END;
```

Note that `A.csv` is declared once despite two references. This is orchestration syntax, not evidence of multi-operation execution, transactional sequencing, or support for joining sources.

## 10. Authorization, execution and governance

A workflow is ordinary, user-owned text. It may be edited independently, or authored by any AI. It is not one of the engine-managed governed Suitcase files. DS-WORKFLOW does not grant permission, certify the Suitcase or bypass any guard.

The documented workflow is:

1. Prepare a local Suitcase containing every exact dependency. Review its context and purpose and certify it through the existing DS controls. Alternatively import first, then certify.
2. Open or drag and drop the `.dsworkflow`/UTF-8 `.txt` file into the DS-WORKFLOW section above the Workspace.
3. Use View Workflow in the toolbar to inspect Original Workflow, the unchanged decoded imported script, even before a Suitcase is selected. The viewer is read-only; Copy Workflow copies only the selected script on explicit user action, with manual selection if clipboard permission is unavailable. Inspect the required files and Master Work Order hierarchy. Importing and viewing have no execution side effects.
4. Choose the Suitcase and explicitly certify it for the workflow. DS requires read/write permission and no pending uncertified context edits.
5. DS verifies all dependencies and inspects bounded CSV headers, then automatically populates the native Workspace with editable Master Work Orders and Work Orders, source, Store aliases, selected columns and notes. Existing drafts are preserved; conflicting names get numbered suffixes. Review or edit the populated Work Orders, then use View Workflow → Current Workflow to inspect the generated script, or export it. The Original Workflow view remains unchanged. An incomplete current configuration shows a refusal instead of copied error text. The viewer also supports configured GUI-only drafts. Click Execute Workflow (or the single imported Work Order’s Materialize button) to authorize the current configuration. DS rechecks source identity and metadata before invoking the governed engine. Multi-Work Order scripts can populate the Workspace for individual manual execution, but automated sequence execution remains blocked. Closing the workflow retains the drafts.
6. The materializer saves or reuses the governed Work Order under its existing rules, applies the existing UTF-8 and parsing safeguards, produces the applicable governed Store artifacts (including COL, SRID/RID and MAP as required), and publishes the applicable Receipt.
7. The workflow reports successful completion only when the Store and Receipt are retained. Missing dependencies and other pre-execution refusals produce no governed execution artifacts; failures once the engine has begun follow existing failure/cleanup and evidence rules. Do not claim a SUCCESS Receipt for an import, refusal, or cancelled Run.

AI authorship changes none of these rules. The human retains authorization and control of which source files and schema information are shared with an AI. Neither a comment nor a statement in the workflow can grant filesystem permissions. Do not insert AI-supplied certificate or receipt names, raw governed filenames or links to data. Governed records must represent the actual authorized execution, not a mutable pointer back to a workflow draft.

The workflow feature does not require an AI vendor, account, model, API key or cloud-data upload. Users can author with a normal text editor, local AI, or external AI; share only the task-relevant file names, headers and requirements that they choose. Treat configuration notes and filenames as potentially sensitive. The program cannot access the network or run external code.

## 11. Validation and error correction

| Symptom or refusal | What to check |
|---|---|
| `Expected REQUIRES` | Add the required dependency manifest before the main `BEGIN`. Legacy pre-manifest candidate examples must be updated. |
| `SOURCE not declared in REQUIRES` | Declare the exact source filename once; preserve case. |
| `Unused FILE dependency` | Remove the extra declaration or correct the source reference. |
| `Duplicate or ambiguous FILE dependency` | Keep a single unambiguous exact filename per input. |
| `Expected an ordinary local CSV filename` | Use a normal top-level CSV file name, not path, URL or reserved governed name. |
| `Duplicate Work Order name` / repeated or unresolved EXECUTE | Give each Master Work Order and Work Order a globally unique name; declare and call each once in the correct block. |
| `Expected single-quoted text` / unterminated string | Use straight single quotes, doubling literal apostrophes. Check semicolons and comment delimiters. |
| `Invalid or duplicate column ordinal` / `KEEP must specify 1–32 columns` | Use positive 1-based input ordinals, select each at most once and respect the 32-column scope. |
| `Duplicate or reserved column alias` | Use unique nonempty aliases; do not use `RID`. |
| `Required FILE not found` / `Required FILE unavailable` / `Required FILE changed` | Use the intended certified Suitcase, restore the correct source file, refresh inventory as requested and review the task. Do not report completion. |
| `KEEP does not match the inspected source` | Confirm the actual header width and requested ordinal mapping. |
| Run disabled / exactly one materialization Work Order required | Confirm certified context, permissions, and one supported materialization Work Order. A multi-routine program may parse but will not execute in this candidate. |
| Store or Receipt not retained | Review the existing engine log and governed evidence. Never fabricate a Receipt or claim success. |

Syntax errors generally identify the offending token or line and column. A valid program still needs matching user-selected runtime inputs and permission. Do not weaken validation by editing engine records or bypassing the certification workflow.

## 12. AI authoring contract

When a person asks an AI to create a DS-WORKFLOW file for the current candidate:

1. Confirm the requested operation is supported. If the user requests filtering, joining, sorting or another unsupported transform, explain the current constraint instead of inventing syntax.
2. Ask for the exact external CSV filename, approved logical Store alias and precise selected columns. If the user supplies header names without the ordinal mapping, request the ordered header list. Do not require the actual data rows when the filename and schema suffice.
3. Use the same exact filename in `REQUIRES` and `SOURCE`. Never guess a source file, column ordinal, existing Store, permission or Suitcase context. Ask about unknowns; an example with placeholders is not a runnable user-specific workflow.
4. Choose unique descriptive Master Work Order and Work Order names with single quotes. Escape apostrophes correctly. Use one supported materialization Work Order in this candidate.
5. Produce a complete text program with `REQUIRES`, main block, Master Work Order definition and Work Order definition. Use explicit `KEEP COLUMN … AS` selections unless the user expressly wants all columns and the width/default aliases are known. Preserve user-provided rationale as a non-executable comment.
6. Before returning, mentally check the dependency set, routine hierarchy, calling order, semicolons, selected ordinals, aliases and capability limit. If a trusted parser is available, validate without executing.
7. Deliver clean UTF-8 plain text with the `.dsworkflow` filename, or a code block the person can save to that file. Do not include Markdown fences or explanatory prose inside the saved file. Explain that import validation is not execution, and that DS controls authorization, existing Store replacement, and governance.

### Example prompt for an AI

> Using the supplied DS-WORKFLOW Build 30 language reference, generate a complete executable .dsworkflow program for a single source materialization. Ask me for any exact filename, ordered source headers, column selection or Store alias that you cannot determine from my supplied information. Only use the supported grammar; do not invent transformations, access data, certify a Suitcase or execute the workflow. Begin the file with a REQUIRES manifest; preserve the requested values and record order. Return the UTF-8 text file with a .dsworkflow extension.

A useful AI response is one that a human can inspect and DS can validate. It is not an assertion that execution has taken place.

## 13. Verification and reference maintenance

From the repository root:

```sh
node --test candidate/cp042-build30/*.test.cjs
node candidate/cp042-build30/verify-composition.cjs
node candidate/cp042-build30/smoke-q1.cjs /path/to/Fixture_500.csv
```

The last command requires the genuine frozen fixture and creates a disposable test Suitcase. See the [candidate README](README.md) for limitations and qualification instructions. The tests independently check the code examples in this language reference as well as the parser and adapter. The genuine 500-row workflow was successfully smoke-tested against its frozen fingerprints; the multi-routine example is tested only for parsing and blocked execution scope.

**Maintenance rule:** update this reference, grammar, runnable examples, capability table and validation tests together whenever a transformation or orchestration feature changes. Add a new DS-STEPS command only after its contract is implemented and qualified. Separate accepted syntax from executable capability and functional smoke tests from native-browser qualification.

Human-readable instructions. AI-assisted authoring. User authorization. Local governed execution. Durable evidence.
