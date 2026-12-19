# Data Sculptor user documentation

Build 46 LABS candidate | Human documentation 2026-12-19 d01 | Language reference r04

Not production Build 28. Supported = available in Build 46; Partial = limited/workaround; Planned = not available; Not supported = no current support or commitment. TBD marks unfinished documentation or undecided features. Familiar equivalents are orientation, not compatibility claims.

Before a governed task, choose/certify the Suitcase, select or create a Master Work Order, browse the Feature catalogue, explicitly Add Work Order, configure the actual Store/aliases and explicitly Run. Confirm each operation before creating a dependent one. Preview is read-only and file utilities use explicit local authorization. A proposed workflow is not execution evidence.

## How-To Guide

### Inspect and profile

#### Preview rows — Supported

Choose Preview Data; select compatible columns and first/last 1,000 or Row Number Range. Apply masks if needed.

Read-only; original zero-based row numbers; no output artifact.

Features: Preview Data. Power Query: Data preview. R / tidyverse: head(), glimpse().

#### Profile missing, distinct and numeric values — Supported

Open Describe Column; select a column, choose general, automatic or numeric mode and define missing markers. Review the report.

Counts and statistics are governed report outputs, not changes to the column.

Features: Describe Column. Power Query: Column profile. R / tidyverse: summary(), skimr::skim().

#### Count values to detect variants and typos — Supported

Select categorical Frequency Distributions and count-descending order; include empty values as required.

For input NS, NS, ns the case-sensitive categorical counts are NS=2, ns=1 (preserve whitespace).

Features: Frequency Distributions. Power Query: Column distribution. R / tidyverse: count().

#### Inspect numeric spread and outliers — Supported

Select numeric mode; configure histogram and boxplot and review numeric classifications.

Invalid/nonfinite values and missing markers are reported; outliers are not removed.

Features: Describe Column. Power Query: Column profile. R / tidyverse: ggplot2 histogram/boxplot.

#### Profile by category/group — Supported

Describe Column with Group By; choose target and ordered grouping columns.

Set group and chart limits; review governed group report.

Features: Grouped Describe Column. Power Query: Group By. R / tidyverse: group_by() + summarise().

### Column tasks

#### Choose and reorder columns — Supported

Materialize source columns with explicit aliases, or choose and reorder registered columns in Build CSV.

Export supports up to 32 selected columns.

Features: Select Source & Materialize, Build CSV. Power Query: Choose Columns. R / tidyverse: select(), relocate().

#### Rename a column — Partial

Choose the desired unique alias when materializing or creating a new derived column. Existing aliases are not renamed in place.

TBD — governed post-materialization rename.

Features: Select Source & Materialize, Create Calculated Column (DS-CALC), Rename an existing column. Power Query: Rename. R / tidyverse: rename().

#### Split on a delimiter — Supported

Select Split Columns; set literal delimiter, first/last/all, output aliases and overflow/quote policy.

Example A,B with comma, first → A and B.

Features: Split Columns. Power Query: Split Column by Delimiter. R / tidyverse: separate_wider_delim().

#### Split by fixed width or positions — Supported

Choose fixed width or positions; set Unicode scalar cuts and output aliases.

Check padding/overflow; positions are not bytes.

Features: Split Columns. Power Query: Split by Number of Characters. R / tidyverse: separate_wider_position().

#### Split at digit or case transitions — Supported

Select digit→nondigit, nondigit→digit, lowercase→uppercase or uppercase→lowercase; choose output aliases and overflow.

Digits are ASCII; case predicates use Unicode.

Features: Split Columns. Power Query: Split by digit/case transitions. R / tidyverse: separate_wider_regex().

#### Merge text columns — Supported

Select ordered columns, literal separator, whitespace policy and optional skipEmpty.

Example Halifax and NS with comma-space → Halifax, NS.

Features: Merge Columns. Power Query: Merge Columns. R / tidyverse: unite(), paste().

#### Extract part of a value — Partial

Use SUBSTRING(text, zeroBasedStart, length), literal SPLIT or Split Columns for fixed/delimited extraction.

TBD — arbitrary pattern extraction.

Features: Create Calculated Column (DS-CALC), Split Columns, Pattern-based text transformations. Power Query: Extract. R / tidyverse: str_sub(), str_extract().

### Text cleaning

#### Trim leading or trailing whitespace — Supported

Open Trim Whitespace and select leading, trailing or both.

Example '  NS  ' with both → 'NS'; output is a new column.

Features: Trim Whitespace. Power Query: Format > Trim. R / tidyverse: str_trim().

#### Collapse repeated interior spaces — Partial

DS-CALC can iterate over a bounded literal SPLIT result and assemble nonempty parts; test the program on representative values.

TBD — dedicated collapse-whitespace helper; literal space is not every Unicode whitespace character.

Features: Create Calculated Column (DS-CALC), Additional text, numeric and date helpers. Power Query: Custom Column. R / tidyverse: str_squish().

#### Change text case — Partial

Use DS-CALC UPPER(COL("Name")) or LOWER(COL("Name")) on the actual alias.

TBD — title case; no locale inference.

Features: Create Calculated Column (DS-CALC), Additional text, numeric and date helpers. Power Query: Format > lowercase/UPPERCASE. R / tidyverse: str_to_upper(), str_to_lower().

#### Replace a substring or character — Supported

Specify literal find and replacement, all/first/last, case and whole-word settings; use a new alias.

Example A-B with find - and replacement space → A B.

Features: Replace Text. Power Query: Replace Values. R / tidyverse: str_replace_all() (pattern semantics differ).

#### Recode whole values — Supported

Prepare a dictionary with exact headers Original Value,Replacement Value; choose whole-value lookup and case/whitespace policy.

Example NS,Nova Scotia maps NS to Nova Scotia.

Features: Replace Values. Power Query: Replace Values (whole cell). R / tidyverse: recode(), case_match().

#### Remove tabs, line breaks or stray characters — Partial

Replace the actual selected literal character/text with an empty replacement; repeat as separate confirmed Work Orders if necessary.

TBD — character classes and generalized cleaning; UI entry of control characters must be checked for each case.

Features: Replace Text, Pattern-based text transformations. Power Query: Format > Clean. R / tidyverse: str_replace_all().

#### Remove punctuation or a character class — Planned

TBD — only literal replacement is currently available.

TBD — feature details; not an executable Build 46 operation.

Features: Pattern-based text transformations. Power Query: Text.Remove / Text.Select. R / tidyverse: str_remove_all().

### Missing values and data types

#### Standardize missing markers — Supported

Map exact values such as NA and N/A to empty with Replace Values, or configure them as missing markers for Describe/DS-CALC.

Literal blank and marker classification are distinct; match user-defined semantics.

Features: Replace Values, Describe Column, Create Calculated Column (DS-CALC). Power Query: Replace Values. R / tidyverse: na_if().

#### Fill missing values with a default — Supported

Set configured missing markers and use COALESCE(COL("Region"), "Unknown") with exact actual alias.

Returns default for configured missing values; does not forward-fill.

Features: Create Calculated Column (DS-CALC). Power Query: Replace null values. R / tidyverse: coalesce().

#### Flag missing/blank values — Supported

Select blank predicate IS_BLANK with the desired whitespace policy. For literal marker text use a text mask or configured DS-CALC missing semantics.

Produces a governed mask, not deletion.

Features: Create Filter Mask. Power Query: Conditional Column. R / tidyverse: is.na().

#### Fill down or up from neighbouring rows — Planned

TBD — Build 46 has no sequential context.

TBD — ordering, grouping and eligible missing values.

Features: Fill Down / Fill Up. Power Query: Fill Down / Up. R / tidyverse: tidyr::fill().

#### Convert text to numbers — Partial

Use DS-CALC NUMBER() for strict finite decimals. Strip known formatting literals in separate confirmed steps only if their meaning is understood.

TBD — locale-aware parsing, currency and percentage helpers; percent conversion may require division by 100.

Features: Create Calculated Column (DS-CALC), Replace Text, Additional text, numeric and date helpers. Power Query: Change Type / Using Locale. R / tidyverse: parse_number(), as.numeric().

#### Handle failed conversions — Supported

Choose DS-CALC abort or blank row-error policy; review counted errors in Receipt. Describe can report invalid/nonfinite values.

Resource and provenance failures still refuse; blank errors are not proof of valid data.

Features: Create Calculated Column (DS-CALC), Describe Column. Power Query: Remove/Replace Errors. R / tidyverse: readr::problems().

#### Convert to text or Boolean — Supported

Use TEXT() or BOOLEAN() with explicit output type and missing/error policy.

Text TRUE/FALSE and 1/0 conversion is defined in language reference.

Features: Create Calculated Column (DS-CALC). Power Query: Change Type. R / tidyverse: as.character(), as.logical().

### Dates

#### Normalize mixed date formats — Supported

Select Normalize Date/Time using Automatic; inspect exception counts and preview the output.

2024-12-18 becomes 2024.12.18.00.00.00.000; ambiguous formats may produce AMB.

Features: Normalize Date/Time. Power Query: Change Type > Date. R / tidyverse: lubridate::parse_date_time().

#### Resolve day/month ambiguity — Supported

Choose Automatic Prefer DMY or Prefer MDY only when justified by source conventions.

Record interpretation; never silently guess ambiguous dates.

Features: Normalize Date/Time. Power Query: Change Type Using Locale. R / tidyverse: lubridate::dmy(), mdy().

#### Parse a known date format — Supported

Choose explicit supported input format, e.g. YYYY-MM-DD, with no fallback.

Nonmatching values are classified, not guessed.

Features: Normalize Date/Time. Power Query: Change Type Using Locale. R / tidyverse: as.Date(format=...).

#### Convert Excel serial dates — Supported

Explicitly choose Excel 1900 or Excel 1904 after confirming workbook date system.

Do not infer date-system from numeric values.

Features: Normalize Date/Time. Power Query: Change Type. R / tidyverse: janitor::excel_numeric_to_date().

#### Find dates that did not parse — Supported

After confirming the normalized column, select exception filter for UNK, AMB and/or TXT; separately review BLK.

Governed review mask retains original row identity.

Features: Create Filter Mask, Normalize Date/Time. Power Query: Keep Errors. R / tidyverse: filter(is.na(parsed)).

#### Extract year, month or day — Supported

Use YEAR(), MONTH() or DAY() on a compatible governed Normalize Date/Time output.

Raw text is not DATETIME; define exception handling.

Features: Create Calculated Column (DS-CALC), Normalize Date/Time. Power Query: Date > Year/Month/Day. R / tidyverse: lubridate::year(), month(), day().

#### Add days or calculate days between dates — Supported

Use DATE_ADD_DAYS() or DATE_DIFF_DAYS() on governed DATETIME inputs. Select the intended output type.

A calculated date must be normalized again before reuse as a governed DATETIME column.

Features: Create Calculated Column (DS-CALC), Normalize Date/Time. Power Query: Date.AddDays / Duration.Days. R / tidyverse: lubridate::days(), date subtraction.

#### Add months or years; calculate week of year — Planned

TBD — no direct calendar-month arithmetic or week function.

TBD — calendar edge cases.

Features: Additional text, numeric and date helpers. Power Query: Date.AddMonths / Date.WeekOfYear. R / tidyverse: lubridate months(), isoweek().

#### Convert time zones — Not supported

TBD — no timezone inference or conversion in Build 46.

Timezone-bearing input yields UNK; future scope TBD, not committed.

Features: Normalize Date/Time. Power Query: DateTimeZone. R / tidyverse: lubridate::with_tz().

### Row tasks

#### Filter rows on a condition — Supported

Create and run a compatible filter mask. Confirm alias, then select it in Build CSV and Run separately.

If predicate matches, MASK value 1; source rows remain unchanged.

Features: Create Filter Mask, Build CSV. Power Query: Filter Rows. R / tidyverse: filter().

#### Combine AND, OR and NOT conditions — Supported

Create required masks first; combine or set Boolean expression in Build CSV using exact aliases.

Verify mask compatibility and order of operations; NOT complements saved bits.

Features: Combine Masks, Build CSV. Power Query: Advanced Filter. R / tidyverse: filter(a & !b).

#### Keep rows matching a list — Partial

Make a text mask per exact value then use OR in Build CSV; confirm each generated mask.

TBD — direct membership list/checklist predicate.

Features: Create Filter Mask, Combine Masks, Build CSV. Power Query: Filter multiple values. R / tidyverse: filter(x %in% values).

#### Remove blank rows from an export — Partial

Create blank masks for the relevant columns and use NOT or the intended combined expression in Build CSV.

TBD — dedicated whole-row blank removal; define whether any or all selected fields must be blank.

Features: Create Filter Mask, Build CSV. Power Query: Remove Blank Rows. R / tidyverse: tidyr::drop_na().

#### Add a row index — Supported

Use RETURN ROW_NUMBER(); choose NUMBER output and a unique alias.

Original zero-based row number, not a newly renumbered filtered row.

Features: Create Calculated Column (DS-CALC). Power Query: Add Index Column. R / tidyverse: row_number().

#### Keep the first N original rows — Partial

Create ROW_NUMBER() column, then numeric LESS_THAN N mask, then export with it, confirming each dependency.

TBD — direct top-N by row or by sorted value.

Features: Create Calculated Column (DS-CALC), Create Filter Mask, Build CSV. Power Query: Keep Top Rows. R / tidyverse: slice_head().

#### Find duplicate values — Partial

For one column, frequency sorted by count descending reveals repeated values; Describe reports duplicate counts.

TBD — exact multi-column duplicate row selection; avoid merging with ambiguous delimiters as a substitute.

Features: Frequency Distributions, Describe Column, Remove Duplicate Rows. Power Query: Keep Duplicates. R / tidyverse: count() + filter(n > 1).

#### Remove duplicate rows (deduplicate / distinct) — Planned

TBD — no duplicate-removal Work Order in Build 46.

TBD — exact key equality, survivor selection and output.

Features: Remove Duplicate Rows. Power Query: Remove Duplicates. R / tidyverse: distinct().

#### Sort rows — Planned

TBD — Build CSV retains original row order.

TBD — stable multi-key order, type and missing policies.

Features: Sort Rows. Power Query: Sort Ascending/Descending. R / tidyverse: arrange().

### Derived columns and grouped summaries

#### Calculate a column from other columns — Supported

Open Create Calculated Column; write a row-wise program using actual aliases, select output type and validate before Run.

Example RETURN NUMBER(COL("ID")) * 2; with ID=3 produces 6, assuming valid numeric text.

Features: Create Calculated Column (DS-CALC). Power Query: Custom Column. R / tidyverse: mutate().

#### Create if/then categories — Supported

Use IF/ELSE or CASE WHEN with mandatory RETURN on the executed path.

Explicit types, missing conditions and case branches; see Calculate-Score example.

Features: Create Calculated Column (DS-CALC). Power Query: Conditional Column. R / tidyverse: case_when(), if_else().

#### Bin numbers into ranges — Supported

Use DS-CALC CASE WHEN thresholds to generate a category, then frequency after confirming output; or use numeric histogram.

Define boundary inclusion explicitly for categories; histogram is a distribution report.

Features: Create Calculated Column (DS-CALC), Frequency Distributions. Power Query: Conditional Column. R / tidyverse: cut(), case_when().

#### Count rows by category — Supported

Use categorical Frequency Distributions with optional compatible masks.

Exact output table counts and percentages.

Features: Frequency Distributions. Power Query: Group By Count Rows. R / tidyverse: count().

#### Summarize statistics by group — Partial

Use Describe Column Group By with up to eight keys.

TBD — custom group aggregation and reusable aggregate-table transformations; output is a long-form report.

Features: Grouped Describe Column, Group-wise DS-CALC. Power Query: Group By summarization. R / tidyverse: group_by() + summarise().

#### Calculate share or rank within a group — Planned

TBD — no group-wise DS-CALC context.

TBD — group-wise operations.

Features: Group-wise DS-CALC. Power Query: Group By All Rows + custom columns. R / tidyverse: group_by() + mutate().

#### Running totals and previous-row changes — Planned

TBD — no sequential DS-CALC context.

TBD — explicit ordering and sequential functions.

Features: Sequential DS-CALC. Power Query: Index + self-merge/List.Accumulate. R / tidyverse: cumsum(), lag(), lead().

### Combining and reshaping

#### Stack / append files with the same columns — Supported

Use Combine CSV Files; select identical-header CSVs in desired sequence and choose new output.

No schema union; optional verified split manifest.

Features: Combine CSV Files. Power Query: Append Queries. R / tidyverse: bind_rows().

#### Split a large CSV into row chunks — Supported

Select Split CSV Files and maximum data rows per part. Choose prefix and optional manifest.

Each part retains header; original input remains intact.

Features: Split CSV Files. Power Query: No direct equivalent. R / tidyverse: group_split() + write_csv().

#### Look up one value from another table — Partial

Convert a known unambiguous lookup to a two-column dictionary and use Replace Values.

TBD — true left join with unmatched keys, multiple result columns and one-to-many rows.

Features: Replace Values, Vector Joins. Power Query: Merge Queries. R / tidyverse: left_join().

#### Join / merge tables on a key — Planned

TBD — vector joins not available.

TBD — left, inner, anti and other join semantics/cardinality.

Features: Vector Joins. Power Query: Merge Queries. R / tidyverse: left_join(), inner_join(), anti_join().

#### Unpivot wide to long — Planned

TBD — no unpivot Work Order.

TBD — output rows and governed lineage.

Features: Unpivot. Power Query: Unpivot Columns. R / tidyverse: pivot_longer().

#### Pivot long to wide — Planned

TBD — no pivot Work Order.

TBD — aggregation, collisions, output width.

Features: Pivot. Power Query: Pivot Column. R / tidyverse: pivot_wider().

### Export the result

#### Write a cleaned CSV — Supported

Select up to 32 registered source/derived columns, order them, choose optional compatible masks and a new filename; Run.

CSV deliverable with Receipt; no overwrite or change to source Store.

Features: Build CSV. Power Query: Close & Load / export. R / tidyverse: write_csv().

#### Keep a reproducible record of every operation — Supported

Review and explicitly run each Work Order; retain Receipt and actual executed workflow. For read-only Preview there is no Receipt.

Generated workflow alone is not evidence of execution; store actual completed artifacts.

Features: DS-WORKFLOW / DS-STEPS. Power Query: Applied Steps. R / tidyverse: R script (not equivalent governance).

## Feature Dictionary

### Data management

#### Select Source & Materialize — Supported

Work Order; introduced/proposed: 30 or earlier.

- Inputs: Ordinary source CSV; current certified Suitcase; Store alias.
- Procedure: Select the file, choose all or explicit source ordinals and aliases, configure the Store, then Run.
- Outputs and governance: Registered Store, original SRID and selected COLs; Receipt.
- Limits: Explicit selection 1–32 source columns; exact unique aliases; source remains unchanged.
- Detailed example: TBD

#### Preview Data — Supported

Read-only workspace; introduced/proposed: 34.

- Inputs: Current certified Store; compatible source/derived columns and masks.
- Procedure: Choose columns and order; select first/last 1,000 or an inclusive row-number range; optionally apply existing masks; paginate or copy.
- Outputs and governance: Read-only sample and decoded zero-based original row numbers; no Receipt or artifact.
- Limits: Up to 100 displayed compatible columns/masks excluding Row Number and filter-only masks; clipboard bound 8 MiB.
- Detailed example: TBD

#### Split CSV Files — Supported

Standalone utility; introduced/proposed: 42.

- Inputs: Local CSV and explicitly authorized destination folder.
- Procedure: Set maximum data rows per part, prefix, numbering width and optional manifest; Run.
- Outputs and governance: Header-bearing chunks, optional manifest and standalone Receipt.
- Limits: No overwrite; maximum 10,000 parts; strict CSV validation; no Suitcase required.
- Detailed example: Split-Crime-CSV.dsworkflow

#### Combine CSV Files — Supported

Standalone utility; introduced/proposed: 43.

- Inputs: Local CSVs with exact matching headers; destination folder and filename; optional split manifest.
- Procedure: Select files, verify or adjust order, optionally select manifest, and Run.
- Outputs and governance: Combined CSV, standalone Receipt and verified output fingerprint.
- Limits: Strict header compatibility; no schema union or join; no overwrite; no Suitcase required.
- Detailed example: Combine-CSV-Files.dsworkflow

### Transformations

#### Normalize Date/Time — Supported

Work Order; introduced/proposed: 31.

- Inputs: Current Store and one source/derived column; output alias.
- Procedure: Choose Automatic, preferred DMY/MDY, a listed format, or explicit Excel 1900/1904; choose whitespace policy and Run.
- Outputs and governance: New aligned COL and successor SMAP; Receipt reports counts and hash.
- Limits: Dotted 23-character local timestamp; BLK/TXT/UNK/AMB; no timezone inference or conversion.
- Detailed example: Normalize-REF_DATE.dsworkflow

#### Trim Whitespace — Supported

Work Order; introduced/proposed: 36.

- Inputs: One compatible column and unique output alias.
- Procedure: Select leading, trailing, or both ends and Run.
- Outputs and governance: Aligned derived COL, successor SMAP and Receipt.
- Limits: Does not collapse interior spaces; existing source remains unchanged.
- Detailed example: TBD

#### Replace Values — Supported

Work Order; introduced/proposed: 37.

- Inputs: One compatible column and certified ordinary dictionary CSV with exact Original Value,Replacement Value headers.
- Procedure: Select dictionary, case and whitespace policies; set unique output alias and Run.
- Outputs and governance: Aligned derived COL, successor SMAP and Receipt.
- Limits: Exact simultaneous whole-value replacement; conflicting normalized mappings refuse; empty keys/replacements allowed.
- Detailed example: Replace-Province-Codes.dsworkflow

#### Merge Columns — Supported

Work Order; introduced/proposed: 38.

- Inputs: Ordered compatible columns in the same Store and one output alias.
- Procedure: Set literal separator, whitespace and optional skipEmpty; Run.
- Outputs and governance: One aligned derived COL, successor SMAP and Receipt.
- Limits: No cross-Store merge; inputs retained; separator may occur within values.
- Detailed example: Merge-Address.dsworkflow

#### Split Columns — Supported

Work Order; introduced/proposed: 39.

- Inputs: One compatible column and unique output aliases.
- Procedure: Choose delimiter first/last/all, width/positions, digit transitions or case transitions; set overflow and optional quote handling; Run.
- Outputs and governance: Two or more aligned derived COLs, successor SMAP and Receipt.
- Limits: 2–100 output aliases; Unicode scalar positions; ASCII digit transitions; no regex.
- Detailed example: Split-Location.dsworkflow

#### Replace Text — Supported

Work Order; introduced/proposed: 40.

- Inputs: One compatible column; nonempty literal find and replacement; output alias.
- Procedure: Choose all/first/last, case/whole-word options and whitespace policy; Run.
- Outputs and governance: One aligned derived COL, successor SMAP and Receipt.
- Limits: Literal matching only, not regex; replacements are not recursively processed.
- Detailed example: Replace-Text.dsworkflow

#### Create Calculated Column (DS-CALC) — Supported

Work Order; introduced/proposed: 45.

- Inputs: Current Store; exact logical COL aliases as needed; program and unique output alias.
- Procedure: Enter/import program; choose output type, missing/error policies and whitespace; validate and optionally preview; explicitly Run.
- Outputs and governance: One scalar per original SRID in new governed COL; successor SMAP and Receipt.
- Limits: Row-wise only; up to 32 COL references, 64 KiB program, bounded loops; governed date provenance required.
- Detailed example: Calculate-Score.dsworkflow

### Filtering & output

#### Create Filter Mask — Supported

Work Order; introduced/proposed: 32.

- Inputs: Selected current Store and compatible column; predicate; unique mask alias.
- Procedure: Select text, numeric, date/time, blank or exception predicate with exact values and applicable policies; Run.
- Outputs and governance: One aligned 1/0 MASK and Receipt; reusable on compatible Store/SRID.
- Limits: No row deletion; not arbitrary code; existing aliases required.
- Detailed example: TBD

#### Combine Masks — Supported

Work Order; introduced/proposed: 32.

- Inputs: Existing compatible mask aliases in the same Store/SRID.
- Procedure: Choose AND, OR, AND_NOT, XOR or unary NOT; name the output mask and Run.
- Outputs and governance: New aligned MASK and Receipt.
- Limits: Multi-stage expressions may need independent confirmed Work Orders.
- Detailed example: TBD

#### Build CSV — Supported

Work Order; introduced/proposed: 33.

- Inputs: Current certified Store and existing compatible COL aliases, optional masks.
- Procedure: Select/reorder columns, optionally use Boolean mask expression, set new filename, then Run.
- Outputs and governance: New CSV deliverable; Receipt; source Store not changed.
- Limits: 1–32 columns; up to 32 distinct masks; preserves original row order; no overwrite.
- Detailed example: TBD

### Analytics

#### Frequency Distributions — Supported

Work Order; introduced/proposed: 35.

- Inputs: Current Store and one compatible column; optional masks.
- Procedure: Select categorical or numeric settings, whitespace policy, ordering/bins, chart output and alias; Run.
- Outputs and governance: Governed distribution CSV, optional SVG/PNG and Receipt.
- Limits: Exact counts; categorical blanks and literal strings distinct unless configured otherwise; not a row selection.
- Detailed example: TBD

#### Describe Column — Supported

Work Order; introduced/proposed: 41.

- Inputs: One compatible column; optional masks, missing markers and whitespace.
- Procedure: Choose automatic/general/numeric subset and statistical/chart settings; Run.
- Outputs and governance: Governed descriptive report CSV, optional charts and Receipt.
- Limits: Distinct/singleton/duplicate counts are summaries; numeric subset and chart bounds do not change original data.
- Detailed example: Describe-ID.dsworkflow

#### Grouped Describe Column — Supported

Work Order shortcut; introduced/proposed: 44.

- Inputs: One target and 1–8 distinct ordered grouping columns; optional masks.
- Procedure: Open Describe Column and configure Group By, key whitespace, group and chart limits; Run.
- Outputs and governance: Long-form grouped statistics report, optional charts and Receipt.
- Limits: Up to 256 groups (128 default); 32 charts maximum; not group-wise DS-CALC or custom aggregation.
- Detailed example: Describe-By-Group.dsworkflow

### Automation & governance

#### DS-WORKFLOW / DS-STEPS — Supported

Interface & language; introduced/proposed: 30 or earlier.

- Inputs: Actual declared files/Store aliases and a supported single-operation program.
- Procedure: Open or drop UTF-8 workflow, resolve dependencies, certify as applicable, inspect and explicitly Run. Or export the reviewed GUI Work Order.
- Outputs and governance: Validation/populated Work Order; successful execution retains actual output evidence and Receipt.
- Limits: Multi-Work-Order programs may parse but cannot execute yet; navigation, certification and Preview are not commands.
- Detailed example: TBD

### Planned capabilities

#### Sort Rows — Planned

Not available; introduced/proposed: 47 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — investigate stable governed row-order vectors; not a committed design.
- Detailed example: TBD

#### Remove Duplicate Rows — Planned

Not available; introduced/proposed: 48 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — investigate reusable governed keep masks and deterministic survivor rules.
- Detailed example: TBD

#### Vector Joins — Planned

Not available; introduced/proposed: 49 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — key matching, join cardinality and output identities.
- Detailed example: TBD

#### Fill Down / Fill Up — Planned

Not available; introduced/proposed: 50 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — traversal, blank and grouping policies.
- Detailed example: TBD

#### Group-wise DS-CALC — Planned

Not available; introduced/proposed: 51 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — group context and custom aggregations.
- Detailed example: TBD

#### Sequential DS-CALC — Planned

Not available; introduced/proposed: 52 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — deterministic row order and sequence context.
- Detailed example: TBD

#### Pivot — Planned

Not available; introduced/proposed: 53 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — aggregation, collision and width policies.
- Detailed example: TBD

#### Unpivot — Planned

Not available; introduced/proposed: 54 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — row identity and output layout.
- Detailed example: TBD

#### Pattern-based text transformations — Planned

Not available; introduced/proposed: 55 proposed.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — bounded pattern syntax and character classes.
- Detailed example: TBD

#### Rename an existing column — Planned

Not available; introduced/proposed: TBD.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — a new governed alias is not an in-place rename.
- Detailed example: TBD

#### Additional text, numeric and date helpers — Planned

Not available; introduced/proposed: TBD.

- Inputs: TBD
- Procedure: TBD
- Outputs and governance: TBD
- Limits: TBD — title case, interior space normalization, formatted numbers, months/years and week numbering.
- Detailed example: TBD

## AI language reference

See [AI Assistance](../ai/), the [canonical Markdown](../DS-WORKFLOW-LANGUAGE-REFERENCE.md), and the [22-page PDF](../ai/DS-WORKFLOW-LANGUAGE-REFERENCE.pdf). This guide does not change the r04 language contract. The provisional roadmap is not a release commitment.
