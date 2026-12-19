# Data Sculptor user documentation

Build 46 LABS candidate | Human documentation 2026-12-19 d02 | Language reference r04

Not production Build 28. Supported = available in Build 46; Partial = limited/workaround; Planned = not available; Not supported = no current support or commitment. TBD marks unfinished documentation or undecided features. Familiar equivalents are orientation, not compatibility claims.

Before a governed task, choose/certify the Suitcase, select or create a Master Work Order, browse the Feature catalogue, explicitly Add Work Order, configure the actual Store/aliases and explicitly Run. Confirm each operation before creating a dependent one. Preview is read-only and file utilities use explicit local authorization. A proposed workflow is not execution evidence. Example values and aliases are illustrative; adapt to verified inputs. Each downloadable DS-WORKFLOW is independently parser/serializer qualified, not proof of a run in your Suitcase. Run one Work Order at a time; confirm each dependency. Read-only and setup actions have no DS-STEPS command. Download the [complete example bundle](HOW-TO-EXAMPLES.zip).

## How-To Guide

### Inspect and profile

#### Preview rows — Supported

**GUI instructions**

**1.** Choose a certified current Store and open Preview Data in Data management.

**2.** Select and order the columns/masks to display. Row Number is the original zero-based SRID.

**3.** Choose first/last 1,000 matching rows or an inclusive Row Number Range. Add a compatible mask expression if needed.

**4.** Page through results or copy the selected data. Do not add or run a Work Order.

**Expected result:** Example: first row displays Row Number 0; no artifact or Receipt.

**Scope:** GUI-only: Preview Data is read-only and has no DS-STEPS command.

**Considerations:** Read-only; original zero-based row numbers; no output artifact.

Features: Preview Data. Power Query: Data preview. R / tidyverse: head(), glimpse().

#### Profile missing, distinct and numeric values — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Describe Column and select Value; choose Auto mode, whitespace Preserve and missing markers NA, N/A.

**3.** Set the report alias Value Profile; review and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    DESCRIBE COLUMN 'Value' AS 'Value Profile'
        SETTINGS '{"mode":"auto","markers":["NA","N/A"]}';
    GENERATE REPORT;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-profile).

**4.** Inspect completeness, distinct counts and numeric results where applicable. Keep the report and Receipt.

**Expected result:** For values 2, 2, 4, NA, three nonmissing observations and two distinct nonmissing values; the marker is missing.

**Considerations:** Counts and statistics are governed report outputs, not changes to the column.

Features: Describe Column. Power Query: Column profile. R / tidyverse: summary(), skimr::skim().

#### Count values to detect variants and typos — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Frequency Distributions; choose Region, categorical mode, count descending and include empty values.

**3.** Set Region Counts, review and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    DISTRIBUTION COLUMN 'Region' AS 'Region Counts'
        SETTINGS '{"mode":"categorical","sort":"countDesc","includeEmpty":true}';
    GENERATE DISTRIBUTION;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-count-values).

**4.** Open the counts/percentages report and inspect variants; keep its Receipt.

**Expected result:** For NS, NS, ns, counts are NS=2 and ns=1 with case-sensitive distinct values.

**Considerations:** For input NS, NS, ns the case-sensitive categorical counts are NS=2, ns=1 (preserve whitespace).

Features: Frequency Distributions. Power Query: Column distribution. R / tidyverse: count().

#### Inspect numeric spread and outliers — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Describe Column, choose Value and Numeric mode; choose histogram and boxplot.

**3.** Set alias Value Spread and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    DESCRIBE COLUMN 'Value' AS 'Value Spread'
        SETTINGS '{"mode":"numeric","histogram":true,"boxplot":true}';
    GENERATE REPORT;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-outliers).

**4.** Review valid/invalid counts and the histogram/boxplot; no data is removed.

**Expected result:** Numeric report with spread statistics and enabled charts; invalid or nonfinite values are reported.

**Considerations:** Invalid/nonfinite values and missing markers are reported; outliers are not removed.

Features: Describe Column. Power Query: Column profile. R / tidyverse: ggplot2 histogram/boxplot.

#### Profile by category/group — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Choose Grouped Describe Column (Describe Column with Group By). Select Value and group key Region; set Numeric mode and group limits.

**3.** Set Value by Region and explicitly Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    DESCRIBE COLUMN 'Value' AS 'Value by Region'
        SETTINGS '{"mode":"numeric"}';
    GROUP BY CONFIGURATION
        '{"columns":["Region"],"whitespace":"preserve","maxGroups":12'
        '8,"chartLimit":12}';
    GENERATE REPORT;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-by-group).

**4.** Read the long-form report by Group ID and Region; keep Receipt.

**Expected result:** An independently computed statistical report for each eligible Region.

**Considerations:** Set group and chart limits; review governed group report.

Features: Grouped Describe Column. Power Query: Group By. R / tidyverse: group_by() + summarise().

### Column tasks

#### Choose and reorder columns — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Build CSV. Choose registered columns Region then ID, in that order; set no masks.

**3.** Set Reordered.csv and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    KEEP
        COLUMN 'Region';
        COLUMN 'ID';
    OUTPUT 'Reordered.csv';
    BUILD CSV;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-select-columns).

**4.** Check the new CSV header and original Store immutability.

**Expected result:** CSV header Region,ID. During initial source materialization you can instead choose explicit source ordinals and new aliases.

**Considerations:** Export supports up to 32 selected columns.

Features: Select Source & Materialize, Build CSV. Power Query: Choose Columns. R / tidyverse: select(), relocate().

#### Rename a column — Partial

**GUI instructions**

**1.** Choose a certified Suitcase and Add Select Source & Materialize for a new Store.

**2.** Select Source.csv and explicitly map its first column to Person ID; name the new Store Example.csv.

**3.** Review the column ordinal and new Store name, then Run.

**DS-STEPS for step 3**

```text
BEGIN
    SOURCE 'Source.csv';
    STORE AS 'Example.csv';
    KEEP
        COLUMN 1 AS 'Person ID';
    MATERIALIZE;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-rename-column).

**4.** Inspect the registered alias. The existing source is not renamed.

**Expected result:** New Store with Person ID alias at materialization; no post-materialization rename.

**Scope:** TBD: governed renaming after materialization.

**Considerations:** TBD — governed post-materialization rename.

Features: Select Source & Materialize, Create Calculated Column (DS-CALC), Rename an existing column. Power Query: Rename. R / tidyverse: rename().

#### Split on a delimiter — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Split Columns; select Location, literal comma, method First, two output aliases and Preserve.

**3.** Set Place and Remainder, review and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    SPLIT COLUMNS CONFIGURATION
        '{"columns":["Location"],"outputs":["Place","Remainder"],"set'
        'tings":{"method":"first","whitespace":"preserve","overflow":'
        '"remainder","delimiter":",","quotes":false}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-split-delimiter).

**4.** Preview both derived columns and keep Receipt.

**Expected result:** A,B,C → Place A and Remainder B,C.

**Considerations:** Example A,B with comma, first → A and B.

Features: Split Columns. Power Query: Split Column by Delimiter. R / tidyverse: separate_wider_delim().

#### Split by fixed width or positions — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Split Columns. Select Location; fixed width 2 Unicode scalar values; two aliases; remainder overflow.

**3.** Set Prefix and Suffix, review and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    SPLIT COLUMNS CONFIGURATION
        '{"columns":["Location"],"outputs":["Prefix","Suffix"],"setti'
        'ngs":{"method":"fixed","whitespace":"preserve","overflow":"r'
        'emainder","width":2}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-split-width).

**4.** Inspect padded and overflow values.

**Expected result:** ABCD → AB and CD; width is not bytes.

**Considerations:** Check padding/overflow; positions are not bytes.

Features: Split Columns. Power Query: Split by Number of Characters. R / tidyverse: separate_wider_position().

#### Split at digit or case transitions — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Split Columns. Select Location, digit-to-nondigit transition and two aliases.

**3.** Set Digits and Tail, Preserve/remainder; Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    SPLIT COLUMNS CONFIGURATION
        '{"columns":["Location"],"outputs":["Digits","Tail"],"setting'
        's":{"method":"digit-nondigit","whitespace":"preserve","overf'
        'low":"remainder"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-split-transition).

**4.** Inspect actual boundaries; digits are ASCII.

**Expected result:** 123ABC → 123 and ABC.

**Considerations:** Digits are ASCII; case predicates use Unicode.

Features: Split Columns. Power Query: Split by digit/case transitions. R / tidyverse: separate_wider_regex().

#### Merge text columns — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Merge Columns; select City then Region; separator comma-space; whitespace Both, Skip empty enabled.

**3.** Set Full Location and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    MERGE COLUMNS CONFIGURATION
        '{"columns":["City","Region"],"outputs":["Full Location"],"se'
        'ttings":{"separator":", ","whitespace":"both","skipEmpty":tr'
        'ue}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-merge).

**4.** Preview the output; original columns remain.

**Expected result:** Halifax + NS → Halifax, NS.

**Considerations:** Example Halifax and NS with comma-space → Halifax, NS.

Features: Merge Columns. Power Query: Merge Columns. R / tidyverse: unite(), paste().

#### Extract part of a value — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column. Select TEXT output, alias Prefix; supply exact Name alias in program.

**3.** Enter the program and validate/preview before Run.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN SUBSTRING(COL("Name"), 0, 3);
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Name"],"outputs":["Prefix"],"settings":{"versio'
        'n":1,"mode":"row","program":"RETURN SUBSTRING(COL(\"Name\"),'
        ' 0, 3);","outputType":"TEXT","whitespace":"preserve","blankI'
        'sMissing":true,"missingMarkers":[],"missingPolicy":"blank","'
        'errorPolicy":"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-extract).

**4.** Inspect the derived values.

**Expected result:** Halifax → Hal.

**Scope:** TBD: arbitrary pattern extraction; this is literal positional extraction.

**Considerations:** TBD — arbitrary pattern extraction.

Features: Create Calculated Column (DS-CALC), Split Columns, Pattern-based text transformations. Power Query: Extract. R / tidyverse: str_sub(), str_extract().

### Text cleaning

#### Trim leading or trailing whitespace — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Trim Whitespace; select Name and Both ends.

**3.** Set Name Trimmed and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    TRIM WHITESPACE COLUMN 'Name' AS 'Name Trimmed'
        USING BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-trim-text).

**4.** Preview values and keep Receipt.

**Expected result:**   NS   → NS; interior spaces remain.

**Considerations:** Example '  NS  ' with both → 'NS'; output is a new column.

Features: Trim Whitespace. Power Query: Format > Trim. R / tidyverse: str_trim().

#### Collapse repeated interior spaces — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column. Choose TEXT output, Name Squished alias, literal space as separator. Leave missing handling explicit.

**3.** Enter this bounded row-wise workaround, validate and preview, then Run.

**DS-STEPS for step 3**

DS-CALC source:

```text
LET result: TEXT = "";
FOR part IN SPLIT(COL("Name"), " ") {
    IF part != "" {
        IF result == "" { result = part; }
        ELSE { result = CONCAT(result, " ", part); }
    }
}
RETURN result;
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Name"],"outputs":["Name Squished"],"settings":{'
        '"version":1,"mode":"row","program":"LET result: TEXT = \"\";'
        '\nFOR part IN SPLIT(COL(\"Name\"), \" \") {\n    IF part != '
        '\"\" {\n        IF result == \"\" { result = part; }\n      '
        '  ELSE { result = CONCAT(result, \" \", part); }\n    }\n}\n'
        'RETURN result;","outputType":"TEXT","whitespace":"preserve",'
        '"blankIsMissing":true,"missingMarkers":[],"missingPolicy":"b'
        'lank","errorPolicy":"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-interior-space).

**4.** Check output and bounded-loop errors; do not treat every Unicode whitespace scalar as a literal space.

**Expected result:** A   B → A B.

**Scope:** TBD: general whitespace-collapse helper; loop collection is bounded.

**Considerations:** TBD — dedicated collapse-whitespace helper; literal space is not every Unicode whitespace character.

Features: Create Calculated Column (DS-CALC), Additional text, numeric and date helpers. Power Query: Custom Column. R / tidyverse: str_squish().

#### Change text case — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column. Choose TEXT output and unique alias Name Upper; use exact Name alias.

**3.** Enter UPPER program, validate/preview, then Run.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN UPPER(COL("Name"));
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Name"],"outputs":["Name Upper"],"settings":{"ve'
        'rsion":1,"mode":"row","program":"RETURN UPPER(COL(\"Name\"))'
        ';","outputType":"TEXT","whitespace":"preserve","blankIsMissi'
        'ng":true,"missingMarkers":[],"missingPolicy":"blank","errorP'
        'olicy":"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-case).

**4.** For lowercase, use LOWER instead in a separate calculation.

**Expected result:** Halifax → HALIFAX.

**Scope:** TBD: title-case and locale-specific behavior.

**Considerations:** TBD — title case; no locale inference.

Features: Create Calculated Column (DS-CALC), Additional text, numeric and date helpers. Power Query: Format > lowercase/UPPERCASE. R / tidyverse: str_to_upper(), str_to_lower().

#### Replace a substring or character — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Replace Text; choose Name, literal find '-', replacement space; all occurrences, case-sensitive, Preserve.

**3.** Set Name Clean and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    REPLACE TEXT CONFIGURATION
        '{"columns":["Name"],"outputs":["Name Clean"],"settings":{"fi'
        'nd":"-","replacement":" ","occurrence":"all","sensitive":tru'
        'e,"whitespace":"preserve"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-replace-substring).

**4.** Inspect the derived output.

**Expected result:** A-B → A B; no regex.

**Considerations:** Example A-B with find - and replacement space → A B.

Features: Replace Text. Power Query: Replace Values. R / tidyverse: str_replace_all() (pattern semantics differ).

#### Recode whole values — Supported

**GUI instructions**

**1.** Prepare Replacements.csv with exact header Original Value,Replacement Value and a row NS,Nova Scotia. Place it in the Suitcase before certification.

**2.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**3.** Add Replace Values; select Region and dictionary; case Sensitive, whitespace Both.

**4.** Set Region Standardized and Run.

**DS-STEPS for step 4**

```text
BEGIN
    USE STORE 'Example.csv';
    REPLACE VALUES COLUMN 'Region' USING FILE
        'Replacements.csv' AS 'Region Standardized'
        CASE SENSITIVE WHITESPACE BOTH;
END;
```

[Download step 4 DS-WORKFLOW example from the web article](index.html#task-recode).

**5.** Preview the new column and keep Receipt.

**Expected result:** NS → Nova Scotia; simultaneous exact lookup.

**Considerations:** Example NS,Nova Scotia maps NS to Nova Scotia.

Features: Replace Values. Power Query: Replace Values (whole cell). R / tidyverse: recode(), case_match().

#### Remove tabs, line breaks or stray characters — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Replace Text; choose Name; set Find to a literal tab character (not the two characters backslash-t), Replacement empty. Select all occurrences.

**3.** Set Name No Tabs and Run; if the GUI cannot enter a literal tab, import the validated example and review its settings.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    REPLACE TEXT CONFIGURATION
        '{"columns":["Name"],"outputs":["Name No Tabs"],"settings":{"'
        'find":"\t","replacement":"","occurrence":"all","sensitive":t'
        'rue,"whitespace":"preserve"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-stray).

**4.** Check output. For another literal, use a new Work Order after confirming this one.

**Expected result:** A followed by a tab then B → AB.

**Scope:** TBD: generalized control-character cleaning.

**Considerations:** TBD — character classes and generalized cleaning; UI entry of control characters must be checked for each case.

Features: Replace Text, Pattern-based text transformations. Power Query: Format > Clean. R / tidyverse: str_replace_all().

#### Remove punctuation or a character class — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. Replace Text supports one literal find value, not character classes.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — feature details; not an executable Build 46 operation.

Features: Pattern-based text transformations. Power Query: Text.Remove / Text.Select. R / tidyverse: str_remove_all().

### Missing values and data types

#### Standardize missing markers — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; select TEXT output; configure NA, N/A, NULL as missing markers; blank missing is true.

**3.** Use this row-wise program with alias Region Clean, validate, then Run.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN COL("Region");
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Region"],"outputs":["Region Clean"],"settings":'
        '{"version":1,"mode":"row","program":"RETURN COL(\"Region\");'
        '","outputType":"TEXT","whitespace":"preserve","blankIsMissin'
        'g":true,"missingMarkers":["NA","N/A","NULL"],"missingPolicy"'
        ':"blank","errorPolicy":"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-markers).

**4.** Inspect blanks and keep error/missing counts. To map whole values instead, use Replace Values.

**Expected result:** NA → blank; NS → NS. Original marker values remain unchanged.

**Considerations:** Literal blank and marker classification are distinct; match user-defined semantics.

Features: Replace Values, Describe Column, Create Calculated Column (DS-CALC). Power Query: Replace Values. R / tidyverse: na_if().

#### Fill missing values with a default — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; choose TEXT, Region Filled alias; define NA and N/A as missing markers.

**3.** Validate and run COALESCE with a default.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN COALESCE(COL("Region"), "Unknown");
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Region"],"outputs":["Region Filled"],"settings"'
        ':{"version":1,"mode":"row","program":"RETURN COALESCE(COL(\"'
        'Region\"), \"Unknown\");","outputType":"TEXT","whitespace":"'
        'preserve","blankIsMissing":true,"missingMarkers":["NA","N/A"'
        '],"missingPolicy":"blank","errorPolicy":"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-default).

**4.** Check the missing replacement rather than forward-filling.

**Expected result:** Blank or NA → Unknown; NS → NS.

**Considerations:** Returns default for configured missing values; does not forward-fill.

Features: Create Calculated Column (DS-CALC). Power Query: Replace null values. R / tidyverse: coalesce().

#### Flag missing/blank values — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Filter Mask; choose Region, Blank mode, IS_BLANK, whitespace Both.

**3.** Set Missing Region and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER BLANK COLUMN 'Region' IS_BLANK AS 'Missing Region'
        WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-flag).

**4.** Verify compatible governed mask bits in Preview Data.

**Expected result:** Blank → 1; NS → 0. No source records deleted.

**Considerations:** Produces a governed mask, not deletion.

Features: Create Filter Mask. Power Query: Conditional Column. R / tidyverse: is.na().

#### Fill down or up from neighbouring rows — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. Sequential context and fill-down/up are not available.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — ordering, grouping and eligible missing values.

Features: Fill Down / Fill Up. Power Query: Fill Down / Up. R / tidyverse: tidyr::fill().

#### Convert text to numbers — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Replace Text; select Value; remove literal comma only after confirming it is a thousands separator, not a decimal marker.

**3.** Set Value Unformatted and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    REPLACE TEXT CONFIGURATION
        '{"columns":["Value"],"outputs":["Value Unformatted"],"settin'
        'gs":{"find":",","replacement":"","occurrence":"all","sensiti'
        've":true,"whitespace":"preserve"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-parse-number).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Create Calculated Column, choose NUMBER and alias Value Number.

**5.** Enter NUMBER conversion with abort on errors; validate/preview and Run.

**DS-STEPS for step 5**

DS-CALC source:

```text
RETURN NUMBER(COL("Value Unformatted"));
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Value Unformatted"],"outputs":["Value Number"],'
        '"settings":{"version":1,"mode":"row","program":"RETURN NUMBE'
        'R(COL(\"Value Unformatted\"));","outputType":"NUMBER","white'
        'space":"preserve","blankIsMissing":true,"missingMarkers":[],'
        '"missingPolicy":"blank","errorPolicy":"abort"}}';
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-parse-number).

**6.** Inspect failures and verify numeric interpretation.

**Expected result:** 1,234 → text 1234 → numeric 1234.

**Scope:** TBD: locale-aware, currency and percentage conversion. Percentages may require division by 100.

**Considerations:** TBD — locale-aware parsing, currency and percentage helpers; percent conversion may require division by 100.

Features: Create Calculated Column (DS-CALC), Replace Text, Additional text, numeric and date helpers. Power Query: Change Type / Using Locale. R / tidyverse: parse_number(), as.numeric().

#### Handle failed conversions — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; select NUMBER output; set error policy blank, missing policy blank; use Value.

**3.** Validate/preview the conversion and Run as Value Parsed.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN NUMBER(COL("Value"));
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Value"],"outputs":["Value Parsed"],"settings":{'
        '"version":1,"mode":"row","program":"RETURN NUMBER(COL(\"Valu'
        'e\"));","outputType":"NUMBER","whitespace":"preserve","blank'
        'IsMissing":true,"missingMarkers":[],"missingPolicy":"blank",'
        '"errorPolicy":"blank"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-conversion-errors).

**4.** Read the actual Receipt error counts; invalid rows become blank under this setting. Hard failures still refuse.

**Expected result:** 123 → 123; oops → blank and counted row error.

**Considerations:** Resource and provenance failures still refuse; blank errors are not proof of valid data.

Features: Create Calculated Column (DS-CALC), Describe Column. Power Query: Remove/Replace Errors. R / tidyverse: readr::problems().

#### Convert to text or Boolean — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; select BOOLEAN output, alias Value Boolean; supply Value alias.

**3.** Validate/preview the BOOLEAN conversion and Run.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN BOOLEAN(COL("Value"));
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Value"],"outputs":["Value Boolean"],"settings":'
        '{"version":1,"mode":"row","program":"RETURN BOOLEAN(COL(\"Va'
        'lue\"));","outputType":"BOOLEAN","whitespace":"preserve","bl'
        'ankIsMissing":true,"missingMarkers":[],"missingPolicy":"blan'
        'k","errorPolicy":"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-convert).

**4.** For a text result, choose TEXT output and TEXT() on an appropriate expression.

**Expected result:** 1 → TRUE; 0 → FALSE; invalid input follows error policy.

**Considerations:** Text TRUE/FALSE and 1/0 conversion is defined in language reference.

Features: Create Calculated Column (DS-CALC). Power Query: Change Type. R / tidyverse: as.character(), as.logical().

### Dates

#### Normalize mixed date formats — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Normalize Date/Time. Select Date, Automatic, whitespace Both.

**3.** Set Date Normalized and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    NORMALIZE DATETIME COLUMN 'Date' AS 'Date Normalized'
        USING AUTOMATIC WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-mixed-dates).

**4.** Inspect exception counts and preview the date columns.

**Expected result:** 2026-12-19 → 2026.12.19.00.00.00.000; ambiguous dates may yield AMB.

**Considerations:** 2024-12-18 becomes 2024.12.18.00.00.00.000; ambiguous formats may produce AMB.

Features: Normalize Date/Time. Power Query: Change Type > Date. R / tidyverse: lubridate::parse_date_time().

#### Resolve day/month ambiguity — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Normalize Date/Time. Select Date. Confirm that the source convention uses day/month/year, then choose Automatic Prefer DMY.

**3.** Set Date DMY and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    NORMALIZE DATETIME COLUMN 'Date' AS 'Date DMY'
        USING AUTOMATIC PREFER DMY WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-day-month).

**4.** Inspect output and exceptions; choose MDY instead only if justified.

**Expected result:** 01/02/2026 under DMY → 2026.02.01.00.00.00.000.

**Considerations:** Record interpretation; never silently guess ambiguous dates.

Features: Normalize Date/Time. Power Query: Change Type Using Locale. R / tidyverse: lubridate::dmy(), mdy().

#### Parse a known date format — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Normalize Date/Time for Date, select explicit YYYY-MM-DD and whitespace Both.

**3.** Set Date ISO and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    NORMALIZE DATETIME COLUMN 'Date' AS 'Date ISO'
        USING FORMAT 'YYYY-MM-DD' WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-known-format).

**4.** Confirm mismatches are classified without fallback.

**Expected result:** 2026-12-19 → 2026.12.19.00.00.00.000.

**Considerations:** Nonmatching values are classified, not guessed.

Features: Normalize Date/Time. Power Query: Change Type Using Locale. R / tidyverse: as.Date(format=...).

#### Convert Excel serial dates — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Confirm the workbook's date system. Add Normalize Date/Time; choose Excel Serial and Excel 1900.

**3.** Set Excel Date Normalized and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    NORMALIZE DATETIME COLUMN 'Excel Serial' AS 'Excel Date Normalized'
        USING EXCEL 1900 WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-excel-date).

**4.** Check exceptions, including unsupported Excel dates; use 1904 only for a confirmed 1904 workbook.

**Expected result:** Excel 1900 serial 1 → 1900.01.01.00.00.00.000.

**Considerations:** Do not infer date-system from numeric values.

Features: Normalize Date/Time. Power Query: Change Type. R / tidyverse: janitor::excel_numeric_to_date().

#### Find dates that did not parse — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Normalize Date/Time; select Date and Automatic.

**3.** Name Date Normalized, then Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    NORMALIZE DATETIME COLUMN 'Date' AS 'Date Normalized'
        USING AUTOMATIC WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-bad-dates).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Create Filter Mask; select Date Normalized, exception mode and UNK, AMB, TXT.

**5.** Set Review Dates and Run.

**DS-STEPS for step 5**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER EXCEPTION COLUMN 'Date Normalized'
        IS_CODE 'UNK' 'AMB' 'TXT' AS 'Review Dates';
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-bad-dates).

**6.** Use Preview Data with Review Dates; inspect raw and normalized values. BLK may be reviewed separately.

**Expected result:** Rows with UNK, AMB or TXT receive mask 1.

**Considerations:** Governed review mask retains original row identity.

Features: Create Filter Mask, Normalize Date/Time. Power Query: Keep Errors. R / tidyverse: filter(is.na(parsed)).

#### Extract year, month or day — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Normalize Date/Time, select Date and Automatic.

**3.** Set Date Normalized and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    NORMALIZE DATETIME COLUMN 'Date' AS 'Date Normalized'
        USING AUTOMATIC WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-date-parts).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Create Calculated Column, select NUMBER output and Date Year alias. Bind only the governed normalized output.

**5.** Enter the program, validate/preview and Run.

**DS-STEPS for step 5**

DS-CALC source:

```text
RETURN YEAR(COL("Date Normalized"));
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Date Normalized"],"outputs":["Date Year"],"sett'
        'ings":{"version":1,"mode":"row","program":"RETURN YEAR(COL(\'
        '"Date Normalized\"));","outputType":"NUMBER","whitespace":"p'
        'reserve","blankIsMissing":true,"missingMarkers":["UNK","AMB"'
        ',"TXT"],"missingPolicy":"blank","errorPolicy":"abort"}}';
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-date-parts).

**6.** Inspect the year; configure missing exception markers deliberately. MONTH and DAY are alternate functions.

**Expected result:** 2026-12-19 → normalized date → 2026.

**Considerations:** Raw text is not DATETIME; define exception handling.

Features: Create Calculated Column (DS-CALC), Normalize Date/Time. Power Query: Date > Year/Month/Day. R / tidyverse: lubridate::year(), month(), day().

#### Add days or calculate days between dates — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Normalize Date/Time with Date and Automatic.

**3.** Set Date Normalized and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    NORMALIZE DATETIME COLUMN 'Date' AS 'Date Normalized'
        USING AUTOMATIC WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-date-days).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Create Calculated Column; choose DATETIME output and Date Plus 7 alias. Bind the governed normalized column.

**5.** Enter DATE_ADD_DAYS, validate/preview and Run.

**DS-STEPS for step 5**

DS-CALC source:

```text
RETURN DATE_ADD_DAYS(COL("Date Normalized"), 7);
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Date Normalized"],"outputs":["Date Plus 7"],"se'
        'ttings":{"version":1,"mode":"row","program":"RETURN DATE_ADD'
        '_DAYS(COL(\"Date Normalized\"), 7);","outputType":"DATETIME"'
        ',"whitespace":"preserve","blankIsMissing":true,"missingMarke'
        'rs":["UNK","AMB","TXT"],"missingPolicy":"blank","errorPolicy'
        '":"abort"}}';
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-date-days).

**6.** Use DATE_DIFF_DAYS for two governed DATETIME inputs. Re-normalize calculated date output before reuse as a governed DATETIME input.

**Expected result:** 2026-12-19 → 2026-12-26 (canonical dotted timestamp).

**Considerations:** A calculated date must be normalized again before reuse as a governed DATETIME column.

Features: Create Calculated Column (DS-CALC), Normalize Date/Time. Power Query: Date.AddDays / Duration.Days. R / tidyverse: lubridate::days(), date subtraction.

#### Add months or years; calculate week of year — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. No direct month/year arithmetic or week-of-year function is available.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — calendar edge cases.

Features: Additional text, numeric and date helpers. Power Query: Date.AddMonths / Date.WeekOfYear. R / tidyverse: lubridate months(), isoweek().

#### Convert time zones — Not supported

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. Build 46 does not infer or convert time zones; timezone-bearing normalization input yields UNK.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** Timezone-bearing input yields UNK; future scope TBD, not committed.

Features: Normalize Date/Time. Power Query: DateTimeZone. R / tidyverse: lubridate::with_tz().

### Row tasks

#### Filter rows on a condition — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Filter Mask; select ID, Numeric mode, AT_LEAST 7.

**3.** Set ID7 and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER NUMERIC COLUMN 'ID' AT_LEAST '7' AS 'ID7';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-filter-rows).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Build CSV; choose ID and Region and apply the exact registered ID7 mask.

**5.** Set Filtered.csv and Run.

**DS-STEPS for step 5**

```text
BEGIN
    USE STORE 'Example.csv';
    KEEP
        COLUMN 'ID';
        COLUMN 'Region';
    APPLY MASKS 'ID7';
    OUTPUT 'Filtered.csv';
    BUILD CSV;
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-filter-rows).

**6.** Verify output counts and Receipt; the source remains immutable.

**Expected result:** ID 6 excluded, ID 7 included.

**Considerations:** If predicate matches, MASK value 1; source rows remain unchanged.

Features: Create Filter Mask, Build CSV. Power Query: Filter Rows. R / tidyverse: filter().

#### Combine AND, OR and NOT conditions — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Filter Mask for ID, Numeric AT_LEAST 7.

**3.** Set ID7 and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER NUMERIC COLUMN 'ID' AT_LEAST '7' AS 'ID7';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-compound).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Create Filter Mask for Region, Text EQUALS NS, case Sensitive.

**5.** Set RegionNS and Run.

**DS-STEPS for step 5**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER TEXT COLUMN 'Region' EQUALS 'NS'
        CASE SENSITIVE AS 'RegionNS';
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-compound).

**6.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Build CSV; choose ID, Region and set the Boolean expression ID7 AND NOT RegionNS.

**7.** Set Compound.csv and Run.

**DS-STEPS for step 7**

```text
BEGIN
    USE STORE 'Example.csv';
    KEEP
        COLUMN 'ID';
        COLUMN 'Region';
    APPLY MASKS 'ID7' AND NOT 'RegionNS';
    OUTPUT 'Compound.csv';
    BUILD CSV;
END;
```

[Download step 7 DS-WORKFLOW example from the web article](index.html#task-compound).

**8.** Verify output; OR is another supported operator, and Combine Masks can save a new compatible mask.

**Expected result:** ID ≥ 7 and Region not NS (complements saved mask bits).

**Considerations:** Verify mask compatibility and order of operations; NOT complements saved bits.

Features: Combine Masks, Build CSV. Power Query: Advanced Filter. R / tidyverse: filter(a & !b).

#### Keep rows matching a list — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Filter Mask; select Region, Text EQUALS NS, case Sensitive.

**3.** Set RegionNS and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER TEXT COLUMN 'Region' EQUALS 'NS'
        CASE SENSITIVE AS 'RegionNS';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-in-list).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add another text mask for NB.

**5.** Set RegionNB and Run.

**DS-STEPS for step 5**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER TEXT COLUMN 'Region' EQUALS 'NB'
        CASE SENSITIVE AS 'RegionNB';
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-in-list).

**6.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Build CSV; select ID and Region; apply OR expression.

**7.** Set Regions.csv and Run.

**DS-STEPS for step 7**

```text
BEGIN
    USE STORE 'Example.csv';
    KEEP
        COLUMN 'ID';
        COLUMN 'Region';
    APPLY MASKS 'RegionNS' OR 'RegionNB';
    OUTPUT 'Regions.csv';
    BUILD CSV;
END;
```

[Download step 7 DS-WORKFLOW example from the web article](index.html#task-in-list).

**8.** Confirm only selected values appear.

**Expected result:** NS and NB included, other values excluded.

**Scope:** TBD: direct list-membership predicate.

**Considerations:** TBD — direct membership list/checklist predicate.

Features: Create Filter Mask, Combine Masks, Build CSV. Power Query: Filter multiple values. R / tidyverse: filter(x %in% values).

#### Remove blank rows from an export — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Filter Mask; select Region, IS_BLANK, whitespace Both.

**3.** Set Blank Region and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER BLANK COLUMN 'Region' IS_BLANK AS 'Blank Region'
        WHITESPACE BOTH;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-drop-blank).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Build CSV; select ID and Region and complement the saved mask.

**5.** Set Nonblank.csv and Run.

**DS-STEPS for step 5**

```text
BEGIN
    USE STORE 'Example.csv';
    KEEP
        COLUMN 'ID';
        COLUMN 'Region';
    APPLY MASKS NOT 'Blank Region';
    OUTPUT 'Nonblank.csv';
    BUILD CSV;
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-drop-blank).

**6.** Check retained rows. For several fields explicitly decide any versus all and combine masks.

**Expected result:** Rows blank in Region excluded from the export only.

**Scope:** TBD: dedicated whole-row blank removal.

**Considerations:** TBD — dedicated whole-row blank removal; define whether any or all selected fields must be blank.

Features: Create Filter Mask, Build CSV. Power Query: Remove Blank Rows. R / tidyverse: tidyr::drop_na().

#### Add a row index — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; choose NUMBER and Row Index alias.

**3.** Enter ROW_NUMBER(), validate/preview and Run.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN ROW_NUMBER();
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":[],"outputs":["Row Index"],"settings":{"version":'
        '1,"mode":"row","program":"RETURN ROW_NUMBER();","outputType"'
        ':"NUMBER","whitespace":"preserve","blankIsMissing":true,"mis'
        'singMarkers":[],"missingPolicy":"blank","errorPolicy":"abort'
        '"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-index).

**4.** Inspect zero-based original row positions; not a filtered renumbering.

**Expected result:** Original first three rows → 0, 1, 2.

**Considerations:** Original zero-based row number, not a newly renumbered filtered row.

Features: Create Calculated Column (DS-CALC). Power Query: Add Index Column. R / tidyverse: row_number().

#### Keep the first N original rows — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; choose NUMBER and Row Index.

**3.** Enter and Run the row identity calculation.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN ROW_NUMBER();
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":[],"outputs":["Row Index"],"settings":{"version":'
        '1,"mode":"row","program":"RETURN ROW_NUMBER();","outputType"'
        ':"NUMBER","whitespace":"preserve","blankIsMissing":true,"mis'
        'singMarkers":[],"missingPolicy":"blank","errorPolicy":"abort'
        '"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-first-n).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add numeric filter mask, Row Index LESS_THAN 100.

**5.** Set First100 and Run.

**DS-STEPS for step 5**

```text
BEGIN
    USE STORE 'Example.csv';
    FILTER NUMERIC COLUMN 'Row Index' LESS_THAN '100'
        AS 'First100';
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-first-n).

**6.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Build CSV; choose ID, Region and First100.

**7.** Set First100.csv and Run.

**DS-STEPS for step 7**

```text
BEGIN
    USE STORE 'Example.csv';
    KEEP
        COLUMN 'ID';
        COLUMN 'Region';
    APPLY MASKS 'First100';
    OUTPUT 'First100.csv';
    BUILD CSV;
END;
```

[Download step 7 DS-WORKFLOW example from the web article](index.html#task-first-n).

**8.** Verify at most 100 original rows.

**Expected result:** Rows 0–99 included if present.

**Scope:** TBD: direct top-N by row or sorted value.

**Considerations:** TBD — direct top-N by row or by sorted value.

Features: Create Calculated Column (DS-CALC), Create Filter Mask, Build CSV. Power Query: Keep Top Rows. R / tidyverse: slice_head().

#### Find duplicate values — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Frequency Distributions; choose Region, categorical mode, count-descending order and include blanks as appropriate.

**3.** Set Region Repeats and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    DISTRIBUTION COLUMN 'Region' AS 'Region Repeats'
        SETTINGS '{"mode":"categorical","sort":"countDesc","includeEmpty":true}';
    GENERATE DISTRIBUTION;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-duplicates-find).

**4.** Inspect counts greater than 1. This identifies repeated values, not individual duplicate rows.

**Expected result:** NS, NS, NB → NS count 2, NB count 1.

**Scope:** TBD: exact multi-column duplicate row selection.

**Considerations:** TBD — exact multi-column duplicate row selection; avoid merging with ambiguous delimiters as a substitute.

Features: Frequency Distributions, Describe Column, Remove Duplicate Rows. Power Query: Keep Duplicates. R / tidyverse: count() + filter(n > 1).

#### Remove duplicate rows (deduplicate / distinct) — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. Build 46 does not remove duplicate rows; Frequency/Describe can identify repeated single-column values.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — exact key equality, survivor selection and output.

Features: Remove Duplicate Rows. Power Query: Remove Duplicates. R / tidyverse: distinct().

#### Sort rows — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. Build CSV retains original row order; sorting is a planned Work Order.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — stable multi-key order, type and missing policies.

Features: Sort Rows. Power Query: Sort Ascending/Descending. R / tidyverse: arrange().

### Derived columns and grouped summaries

#### Calculate a column from other columns — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; use actual ID alias; choose NUMBER and Double ID.

**3.** Enter the calculation, validate/preview and Run.

**DS-STEPS for step 3**

DS-CALC source:

```text
RETURN NUMBER(COL("ID")) * 2;
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["ID"],"outputs":["Double ID"],"settings":{"versi'
        'on":1,"mode":"row","program":"RETURN NUMBER(COL(\"ID\")) * 2'
        ';","outputType":"NUMBER","whitespace":"preserve","blankIsMis'
        'sing":true,"missingMarkers":[],"missingPolicy":"blank","erro'
        'rPolicy":"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-calculate).

**4.** Check the result and its Receipt.

**Expected result:** ID 3 → 6.

**Considerations:** Example RETURN NUMBER(COL("ID")) * 2; with ID=3 produces 6, assuming valid numeric text.

Features: Create Calculated Column (DS-CALC). Power Query: Custom Column. R / tidyverse: mutate().

#### Create if/then categories — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; choose TEXT output, Score Band, exact Value alias.

**3.** Enter conditional branches, validate/preview and Run.

**DS-STEPS for step 3**

DS-CALC source:

```text
IF NUMBER(COL("Value")) >= 60 { RETURN "Pass"; } ELSE { RETURN "Review"; }
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Value"],"outputs":["Score Band"],"settings":{"v'
        'ersion":1,"mode":"row","program":"IF NUMBER(COL(\"Value\")) '
        '>= 60 { RETURN \"Pass\"; } ELSE { RETURN \"Review\"; }","out'
        'putType":"TEXT","whitespace":"preserve","blankIsMissing":tru'
        'e,"missingMarkers":[],"missingPolicy":"blank","errorPolicy":'
        '"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-conditional).

**4.** Inspect branch results and configure missing/error handling appropriately.

**Expected result:** 60 → Pass; 59 → Review.

**Considerations:** Explicit types, missing conditions and case branches; see Calculate-Score example.

Features: Create Calculated Column (DS-CALC). Power Query: Conditional Column. R / tidyverse: case_when(), if_else().

#### Bin numbers into ranges — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Create Calculated Column; use numeric Value, choose TEXT and Value Band; define boundary at 10.

**3.** Validate and Run the row-wise classification.

**DS-STEPS for step 3**

DS-CALC source:

```text
CASE WHEN NUMBER(COL("Value")) < 10 { RETURN "Under 10"; }
ELSE { RETURN "10 or more"; }
```

```text
BEGIN
    USE STORE 'Example.csv';
    CALCULATE COLUMN CONFIGURATION
        '{"columns":["Value"],"outputs":["Value Band"],"settings":{"v'
        'ersion":1,"mode":"row","program":"CASE WHEN NUMBER(COL(\"Val'
        'ue\")) < 10 { RETURN \"Under 10\"; }\nELSE { RETURN \"10 or '
        'more\"; }","outputType":"TEXT","whitespace":"preserve","blan'
        'kIsMissing":true,"missingMarkers":[],"missingPolicy":"blank"'
        ',"errorPolicy":"abort"}}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-bin).

**4.** Confirm the previous Work Order succeeded and its exact output alias is registered before adding the next Work Order. Add Frequency Distributions for Value Band; categorical, count descending.

**5.** Set Band Counts and Run.

**DS-STEPS for step 5**

```text
BEGIN
    USE STORE 'Example.csv';
    DISTRIBUTION COLUMN 'Value Band' AS 'Band Counts'
        SETTINGS '{"mode":"categorical","sort":"countDesc","includeEmpty":true}';
    GENERATE DISTRIBUTION;
END;
```

[Download step 5 DS-WORKFLOW example from the web article](index.html#task-bin).

**6.** Verify threshold inclusion and counts.

**Expected result:** 9 → Under 10; 10 → 10 or more.

**Considerations:** Define boundary inclusion explicitly for categories; histogram is a distribution report.

Features: Create Calculated Column (DS-CALC), Frequency Distributions. Power Query: Conditional Column. R / tidyverse: cut(), case_when().

#### Count rows by category — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Frequency Distributions; choose Region, categorical mode, count descending and compatible masks if required.

**3.** Set Region Counts and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    DISTRIBUTION COLUMN 'Region' AS 'Region Counts'
        SETTINGS '{"mode":"categorical","sort":"countDesc","includeEmpty":true}';
    GENERATE DISTRIBUTION;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-count-group).

**4.** Inspect the complete frequency CSV and percentage fields.

**Expected result:** NS, NS, NB → counts 2 and 1.

**Considerations:** Exact output table counts and percentages.

Features: Frequency Distributions. Power Query: Group By Count Rows. R / tidyverse: count().

#### Summarize statistics by group — Partial

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Describe Column with Group By; choose Value, Numeric, group key Region and group limits.

**3.** Set Value by Region and Run.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    DESCRIBE COLUMN 'Value' AS 'Value by Region'
        SETTINGS '{"mode":"numeric"}';
    GROUP BY CONFIGURATION
        '{"columns":["Region"],"whitespace":"preserve","maxGroups":12'
        '8,"chartLimit":12}';
    GENERATE REPORT;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-summary-group).

**4.** Read the long-form per-group statistics and Receipt.

**Expected result:** A statistical report by Region, not a reusable aggregate Store.

**Scope:** TBD: custom aggregations and reusable aggregate-table transformations.

**Considerations:** TBD — custom group aggregation and reusable aggregate-table transformations; output is a long-form report.

Features: Grouped Describe Column, Group-wise DS-CALC. Power Query: Group By summarization. R / tidyverse: group_by() + summarise().

#### Calculate share or rank within a group — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. Group-wise DS-CALC is planned, not implemented. Grouped Describe reports statistics only.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — group-wise operations.

Features: Group-wise DS-CALC. Power Query: Group By All Rows + custom columns. R / tidyverse: group_by() + mutate().

#### Running totals and previous-row changes — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. Sequential DS-CALC is planned, not implemented.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — explicit ordering and sequential functions.

Features: Sequential DS-CALC. Power Query: Index + self-merge/List.Accumulate. R / tidyverse: cumsum(), lag(), lead().

### Combining and reshaping

#### Stack / append files with the same columns — Supported

**GUI instructions**

**1.** Open standalone Combine CSV Files; no certified Suitcase is required.

**2.** Select Part1.csv and Part2.csv with matching exact headers; arrange in that order and choose a destination folder.

**3.** Set Combined.csv and Run.

**DS-STEPS for step 3**

```text
BEGIN
    COMBINE CSV FILES CONFIGURATION
        '{"mode":"combine","sources":["Part1.csv","Part2.csv"],"outpu'
        't":"Combined.csv","alias":"Combined example","comments":""}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-stack).

**4.** Check combined counts/fingerprints and standalone Receipt; no schema union.

**Expected result:** For two one-row files with identical headers, one header and two data rows.

**Considerations:** No schema union; optional verified split manifest.

Features: Combine CSV Files. Power Query: Append Queries. R / tidyverse: bind_rows().

#### Split a large CSV into row chunks — Supported

**GUI instructions**

**1.** Open standalone Split CSV Files; select Example.csv and a destination folder.

**2.** Set maximum rows 1000, prefix part, number width 4, manifest enabled.

**3.** Review and Run.

**DS-STEPS for step 3**

```text
BEGIN
    SPLIT CSV FILES CONFIGURATION
        '{"mode":"split","source":"Example.csv","rows":1000,"prefix":'
        '"part","width":4,"manifest":true,"alias":"Parts","comments":'
        '""}';
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-split-large).

**4.** Inspect each output header, manifest and standalone Receipt.

**Expected result:** 2,001 data rows → parts with 1,000, 1,000 and 1 rows.

**Considerations:** Each part retains header; original input remains intact.

Features: Split CSV Files. Power Query: No direct equivalent. R / tidyverse: group_split() + write_csv().

#### Look up one value from another table — Partial

**GUI instructions**

**1.** Make a two-column Replacements.csv with exact Original Value,Replacement Value headers; each key must map unambiguously. Example NS,Nova Scotia. Place it in Suitcase before certification.

**2.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**3.** Add Replace Values for Region, dictionary Replacements.csv, case Sensitive, whitespace Both.

**4.** Set Region Lookup and Run.

**DS-STEPS for step 4**

```text
BEGIN
    USE STORE 'Example.csv';
    REPLACE VALUES COLUMN 'Region' USING FILE
        'Replacements.csv' AS 'Region Lookup'
        CASE SENSITIVE WHITESPACE BOTH;
END;
```

[Download step 4 DS-WORKFLOW example from the web article](index.html#task-lookup).

**5.** Inspect unmatched and replaced values; this is whole-value lookup, not a join.

**Expected result:** NS → Nova Scotia; unmatched text remains unchanged.

**Scope:** TBD: true joins and multiple output rows or columns.

**Considerations:** TBD — true left join with unmatched keys, multiple result columns and one-to-many rows.

Features: Replace Values, Vector Joins. Power Query: Merge Queries. R / tidyverse: left_join().

#### Join / merge tables on a key — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. No vector join operation exists in Build 46.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — left, inner, anti and other join semantics/cardinality.

Features: Vector Joins. Power Query: Merge Queries. R / tidyverse: left_join(), inner_join(), anti_join().

#### Unpivot wide to long — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. No unpivot Work Order exists in Build 46.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — output rows and governed lineage.

Features: Unpivot. Power Query: Unpivot Columns. R / tidyverse: pivot_longer().

#### Pivot long to wide — Planned

**GUI instructions**

**1.** Review the current capability in the Feature Dictionary. No pivot Work Order exists in Build 46.

**2.** TBD — no runnable Build 46 procedure is available for this task.

**Expected result:** TBD — feature details and output semantics await implementation and qualification.

**Scope:** DS-STEPS: TBD (not executable in Build 46).

**Considerations:** TBD — aggregation, collisions, output width.

Features: Pivot. Power Query: Pivot Column. R / tidyverse: pivot_wider().

### Export the result

#### Write a cleaned CSV — Supported

**GUI instructions**

**1.** Choose and certify the Suitcase and select or create a Master Work Order. In the Feature catalogue, browse to the named feature in the next step. Select the actual Store when configuring the Work Order (illustrated as Example.csv).

**2.** Add Build CSV; choose ID, Region and Date in that order. Choose masks only if they already exist and are compatible.

**3.** Set Cleaned.csv and Run this unfiltered example.

**DS-STEPS for step 3**

```text
BEGIN
    USE STORE 'Example.csv';
    KEEP
        COLUMN 'ID';
        COLUMN 'Region';
        COLUMN 'Date';
    OUTPUT 'Cleaned.csv';
    BUILD CSV;
END;
```

[Download step 3 DS-WORKFLOW example from the web article](index.html#task-export-csv).

**4.** Open the output and check the header, counts, hash and Receipt; no overwrite.

**Expected result:** CSV with ID,Region,Date in selected column order.

**Considerations:** CSV deliverable with Receipt; no overwrite or change to source Store.

Features: Build CSV. Power Query: Close & Load / export. R / tidyverse: write_csv().

#### Keep a reproducible record of every operation — Supported

**GUI instructions**

**1.** Retain the original source, certified Suitcase and registered aliases. Review a supported single Work Order; for example, Trim Whitespace on Name.

**2.** Set Name Trimmed, use Both ends and explicitly Run.

**DS-STEPS for step 2**

```text
BEGIN
    USE STORE 'Example.csv';
    TRIM WHITESPACE COLUMN 'Name' AS 'Name Trimmed' USING BOTH;
END;
```

[Download step 2 DS-WORKFLOW example from the web article](index.html#task-keep-record).

**3.** After confirmed success, open Last GUI Work Order in DS-WORKFLOW, inspect the actual executed program and export it.

**4.** Retain the actual Receipt, output and executed workflow together. Do not fabricate evidence for a generated or edited program.

**Expected result:** Example executed Trim Work Order plus its actual governed output and Receipt.

**Scope:** Export/receipt inspection and certification are GUI actions, not commands.

**Considerations:** Generated workflow alone is not evidence of execution; store actual completed artifacts.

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
