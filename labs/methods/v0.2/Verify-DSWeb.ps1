param([Parameter(Mandatory=$true)][ValidateSet('DS-Q1','DS-Q2','DS-Q3','DS-Q4','DS-Q5','DS-Q6')][string]$Dataset,[Parameter(Mandatory=$true)][ValidateSet(4,8,16)][int]$ExpectedLogical,[string]$RunDir,[switch]$PreflightOnly,[switch]$RecoverV03)
$ErrorActionPreference = 'Stop'
$Base = 'C:\DSBenchmark'
$Verifier = "$Base\red5_verifier_v01\target\release\red5-verifier.exe"
$MonitorScript = "$Base\monitor_performance_v05.ps1"
$ManifestPath = Join-Path $PSScriptRoot 'fixtures.json'
if ((Get-FileHash -LiteralPath $ManifestPath).Hash -ne '57bd50e139faf51e9c5c62e8410a00787d5cfca70d32a49958ac81c324cd35cf') { throw 'Fixture manifest mismatch' }
$Cases = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
$Case = $Cases.PSObject.Properties[$Dataset].Value
$SourceSHA = $Case.sourceSHA256
$ExpectedRows = [long]$Case.rows
$ExpectedBytes = [long]$Case.bytes
$ReferencePath = Join-Path $PSScriptRoot $Case.reference
if ((Get-FileHash -LiteralPath $ReferencePath).Hash -ne $Case.referenceSHA256) { throw 'Historical reference mismatch' }
$Cols = @('REF_DATE','GEO','DGUID','Violations','Statistics','UOM','UOM_ID','SCALAR_FACTOR','SCALAR_ID','VECTOR','COORDINATE','VALUE','STATUS','SYMBOL','TERMINATED','DECIMALS')
function Assert-Hash($Path, $Expected) {
    if ((Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -ne $Expected) { throw "Fingerprint mismatch: $Path" }
}
function Save-Json($Object, $Path) {
    [IO.File]::WriteAllText($Path, ($Object | ConvertTo-Json -Depth 12), [Text.UTF8Encoding]::new($false))
}
# Check every evidence member against the disk copy before permitting deletion.
Add-Type -AssemblyName System.IO.Compression.FileSystem
function Save-CheckedArchive($Directory, $Archive) {
    [IO.Compression.ZipFile]::CreateFromDirectory($Directory, $Archive, [IO.Compression.CompressionLevel]::Optimal, $false)
    $Zip = [IO.Compression.ZipFile]::OpenRead($Archive)
    try {
        $Files = @(Get-ChildItem -LiteralPath $Directory -File -Recurse -Force)
        $Entries = @($Zip.Entries | Where-Object { $_.Name -ne '' })
        if ($Entries.Count -ne $Files.Count) { throw 'Evidence ZIP file count mismatch.' }
        foreach ($F in $Files) {
            $Rel = $F.FullName.Substring($Directory.Length + 1).Replace('\','/')
            $Matches = @($Entries | Where-Object { $_.FullName.Replace('\','/') -ceq $Rel })
            if ($Matches.Count -ne 1 -or $Matches[0].Length -ne $F.Length) { throw "Missing or invalid evidence entry: $Rel" }
            $Stream = $Matches[0].Open()
            try { $Hash = (Get-FileHash -InputStream $Stream -Algorithm SHA256).Hash }
            finally { $Stream.Dispose() }
            Assert-Hash $F.FullName $Hash
        }
    } finally { $Zip.Dispose() }
}
Assert-Hash $Verifier '5B44E3C58BB106B20D44AEF09597F5F9381CA51F13AD6B0111B31557645007CF'
Assert-Hash $MonitorScript '60814CA684ABDB6663393738C661FE0B90BFBA25A61AF44C7EA6EA19514B6A7A'
if ([Environment]::ProcessorCount -ne $ExpectedLogical) { throw 'OS logical processor count mismatch' }
$ExpectedWriters = [Math]::Min($ExpectedLogical,16)
if (Get-Process -Name red5-verifier,duckdb -ErrorAction SilentlyContinue) { throw 'Another workload is running' }
if ($PreflightOnly) {
    $Free = ([IO.DriveInfo]::new('C')).AvailableFreeSpace
    Write-Host ('Free C: disk space: {0:N2} GiB' -f ($Free / 1GB))
    if ($Free -lt (60GB + 3 * $ExpectedBytes)) { throw 'Insufficient disk space' }
    Write-Host 'Frozen research components verified.'
    exit 0
}
$ExpectedRoot = 'C:\DSBenchmark\DataSculptor\Experiment4\DSWebE1Session4V05\'
if ($RecoverV03) { throw 'Recovery not supported in this qualification' }
$RunDir = [IO.Path]::GetFullPath($RunDir)
if (-not $RunDir.StartsWith($ExpectedRoot,[StringComparison]::OrdinalIgnoreCase) -or (Split-Path (Split-Path $RunDir -Parent) -Parent) -ne $ExpectedRoot.TrimEnd('\') -or (Split-Path (Split-Path $RunDir -Parent) -Leaf) -notmatch '^(QUAL|FORMAL)_E1_S04_[0-9TZ]+-[a-f0-9]{8}$' -or (Split-Path $RunDir -Leaf) -notmatch ('^' + [regex]::Escape($Dataset) + '_[0-9TZ]+-[a-f0-9]{8}$')) { throw 'Unexpected run directory' }
$Evidence = Join-Path $RunDir 'Evidence'
$Stage = Join-Path $RunDir ('Suitcase_' + (Split-Path $RunDir -Leaf))
$Source = Join-Path $Stage $Case.fixture
$Alias = Join-Path $RunDir 'VerifierInputs'
$Rust = Join-Path $Evidence 'Rust'
$Checkpoint = "$RunDir.precleanup.zip"
$Archive = "$RunDir.zip"
try {
    foreach ($D in @($RunDir,$Stage,$Evidence)) {
        $Item = Get-Item -LiteralPath $D
        if (-not $Item.PSIsContainer -or ($Item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Unsafe directory' }
    }
    if ((Test-Path -LiteralPath $Checkpoint) -or (Test-Path -LiteralPath $Archive) -or (Test-Path -LiteralPath $Alias) -or (Test-Path -LiteralPath $Rust) -or (Test-Path -LiteralPath (Join-Path $Evidence 'Governance'))) { throw 'Existing verification or cleanup attempt; preserve for review' }
    if (Test-Path -LiteralPath (Join-Path $Evidence 'failure.json')) { throw 'Existing failure record; preserve for review' }
    Copy-Item -LiteralPath $PSCommandPath -Destination (Join-Path $Evidence 'Verify-DSWeb.ps1')
    $Before = ([IO.DriveInfo]::new('C')).AvailableFreeSpace
    $T = Get-Content "$Evidence\timing.json" -Raw | ConvertFrom-Json
    $M = $null
    if (Test-Path -LiteralPath "$Evidence\monitor_metadata.json") { $M = Get-Content "$Evidence\monitor_metadata.json" -Raw | ConvertFrom-Json }
    $P = Get-Content "$Evidence\protocol.json" -Raw | ConvertFrom-Json
    $W = Get-Content "$Evidence\worker_geometry.json" -Raw | ConvertFrom-Json
    if ($P.build -ne 28 -or $P.candidateCommit -ne '542154fc367830ce293876cd7f4b1edd6596ca94' -or $P.candidateBlob -ne '23fbf700931dda7d02bc83dbf07ad4947127a63c' -or $W.status -ne 'PASS' -or $P.expectedLogical -ne $ExpectedLogical -or $P.expectedWriters -ne $ExpectedWriters -or $W.reported -ne $ExpectedLogical -or $W.planned -ne $ExpectedWriters -or $W.observed -ne $ExpectedWriters -or $W.readerParser -ne 1) { throw 'Build 28 identity/worker geometry acceptance failed' }
    if ($T.rows -ne $ExpectedRows -or $T.columns -ne 16 -or $T.status -ne 'PASS_AUTOMATION_SMOKE_TEST') { throw 'Timing/monitor acceptance failed' }
    $Acceptance = [PSCustomObject]@{status='NOT_REQUESTED'}
    if ($P.monitored) {
        $Policy = Join-Path $PSScriptRoot 'monitor_acceptance_v04.cjs'
        Assert-Hash $Policy 'ba5169d1df792839dd4d3539a55670cdb54a5344d53c2fd6bac42ddb53661434'
        & node.exe (Join-Path $PSScriptRoot 'observe-monitor.cjs') $Evidence $ExpectedLogical
        if ($LASTEXITCODE -ne 0) { throw 'Monitoring observation record could not be written' }
        $Acceptance = Get-Content "$Evidence\monitor_acceptance.json" -Raw | ConvertFrom-Json
    }
    foreach ($Name in @('execution_console.txt','performance_console.txt')) {
        if ((Get-Item -LiteralPath (Join-Path $Evidence $Name)).Length -eq 0) { throw "Missing console evidence: $Name" }
    }
    $All = @(Get-ChildItem -LiteralPath $Stage -Force)
    if (@($All | Where-Object { $_.PSIsContainer -or ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) }).Count -ne 0) { throw 'Unexpected nested or linked Suitcase artifact; preserve for review' }
    # The Work Order may create another SMAP. Select the committed Store MAP
    # by its exact name in this trial's captured successful materialization.
    $CommitPattern = '\[CP042 MATERIALIZE\] ' + [regex]::Escape($Case.fixture) + '\s+.*Store committed.*?(?<rows>[0-9][0-9,]*) rows'
    $CommitLines = @(Get-Content -LiteralPath "$Evidence\execution_console.txt" -Encoding UTF8 | Where-Object { $_ -cmatch $CommitPattern })
    if ($CommitLines.Count -ne 1) { throw 'Expected exactly one successful fixture commit line' }
    if ([long]([regex]::Match($CommitLines[0],$CommitPattern).Groups['rows'].Value.Replace(',','')) -ne $ExpectedRows) { throw 'Committed record count mismatch' }
    $MapMatches = [regex]::Matches($CommitLines[0], 'SMAP (?<name>__DS__SMAP__[A-Za-z0-9_-]+\.csv)')
    if ($MapMatches.Count -ne 1) { throw 'Commit line does not identify exactly one SMAP' }
    $CommittedName = $MapMatches[0].Groups['name'].Value
    $Maps = @($All | Where-Object Name -CEQ $CommittedName)
    if ($Maps.Count -ne 1) { throw 'Committed Store MAP missing from staged outputs' }
    Copy-Item -LiteralPath $Maps[0].FullName -Destination (Join-Path $Evidence 'committed_store_map.csv')
    Assert-Hash (Join-Path $Evidence 'committed_store_map.csv') (Get-FileHash -LiteralPath $Maps[0].FullName).Hash
    Save-Json ([ordered]@{CommittedMap=$CommittedName;SHA256=(Get-FileHash -LiteralPath $Maps[0].FullName).Hash;Selection='Exact committed SMAP in captured execution console';Candidates=@($All | Where-Object Name -like '__DS__SMAP__*.csv' | Select-Object Name,Length)}) "$Evidence\map_selection_v02.json"
    Write-Host "Committed Store MAP: $CommittedName"
    $Map = @(Import-Csv -LiteralPath $Maps[0].FullName -Encoding UTF8)
    if ($Map.Count -ne 16 -or -not ($Map[0].PSObject.Properties.Name -ccontains 'source_header') -or -not ($Map[0].PSObject.Properties.Name -ccontains 'column_filename')) { throw 'Unexpected Store MAP schema; preserve for review' }
    if ((Get-Item -LiteralPath $Source).Length -ne $ExpectedBytes) { throw 'Unexpected copied fixture size' }
    $Mappings = @(foreach ($Name in $Cols) {
        $Match = @($Map | Where-Object source_header -CEQ $Name)
        if ($Match.Count -ne 1) { throw "MAP does not uniquely identify $Name" }
        $File = [string]$Match[0].column_filename
        if ($File -notmatch '^__DS__COLM?__[A-Za-z0-9_-]+\.csv$' -or [IO.Path]::GetFileName($File) -cne $File) { throw "Unsafe or unexpected COL filename: $File" }
        $F = Get-Item -LiteralPath (Join-Path $Stage $File)
        if ($F.PSIsContainer -or ($F.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Unsafe COL file' }
        [PSCustomObject]@{Column=$Name;DSFile=$File;Path=$F.FullName;Bytes=$F.Length;LastWriteUTC=$F.LastWriteTimeUtc.ToString('o')}
    })
    if (@($Mappings.DSFile | Sort-Object -Unique).Count -ne 16) { throw 'Repeated MAP file' }
    $CommittedCols = [regex]::Matches($CommitLines[0], '(?<ordinal>\d+):(?<file>__DS__COLM?__[A-Za-z0-9_-]+\.csv):(?<bytes>\d+)')
    if ($CommittedCols.Count -ne 16) { throw 'Unexpected committed column inventory in console' }
    for ($i=0; $i -lt 16; $i++) {
        $C = $CommittedCols[$i]
        if ([int]$C.Groups['ordinal'].Value -ne ($i+1) -or $C.Groups['file'].Value -cne $Mappings[$i].DSFile -or [long]$C.Groups['bytes'].Value -ne $Mappings[$i].Bytes) { throw "MAP/commit inventory mismatch: $($Mappings[$i].Column)" }
    }

    $ActualCols = @($All | Where-Object Name -Match '^__DS__COLM?__.*\.csv$')
    if ($ActualCols.Count -ne 16 -or @($ActualCols | Where-Object { $Mappings.DSFile -cnotcontains $_.Name }).Count -ne 0) { throw 'Unexpected generated column inventory' }
    $Mappings | Export-Csv "$Evidence\store_mapping.csv" -NoTypeInformation
    New-Item -ItemType Directory -Path $Alias | Out-Null
    # Hard links are read-only inputs to the verifier; no reserialization or copy.
    foreach ($Item in $Mappings) { New-Item -ItemType HardLink -Path (Join-Path $Alias ($Item.Column+'.csv')) -Target $Item.Path | Out-Null }
    # Bind the reusable reference to the actual staged source outside workload timing.
    $StagedReference = Join-Path $Evidence $Case.reference
    Assert-Hash $StagedReference $Case.referenceSHA256
    Write-Host 'Checking staged source SHA-256, then verifying mapped outputs against reusable reference...'
    Assert-Hash $Source $SourceSHA
    & $Verifier verify $StagedReference $Alias $Rust 4
    if ($LASTEXITCODE -ne 0) { throw 'Rust verification failed' }
    $Report = Get-Content "$Rust\verification.json" -Raw | ConvertFrom-Json
    $Ref = Get-Content "$Rust\reference_fingerprints.json" -Raw | ConvertFrom-Json
    $Prior = Get-Content -LiteralPath $StagedReference -Raw | ConvertFrom-Json
    if ($Report.Status -ne 'PASS' -or $Report.ExpectedRows -ne $ExpectedRows -or $Report.ExpectedColumns -ne 16 -or @($Report.Columns).Count -ne 16 -or @($Report.Errors).Count -ne 0 -or $Ref.SourceSHA256 -ne $SourceSHA -or $Ref.Rows -ne $ExpectedRows -or $Prior.SourceSHA256 -ne $SourceSHA -or $Prior.Rows -ne $ExpectedRows -or @($Ref.Columns).Count -ne 16 -or @($Prior.Columns).Count -ne 16) { throw 'Invalid verifier evidence' }
    $Plan = @(foreach ($Item in $Mappings) {
        $C = @($Report.Columns | Where-Object Column -CEQ $Item.Column)
        $R = @($Ref.Columns | Where-Object Column -CEQ $Item.Column)
        $P = @($Prior.Columns | Where-Object Column -CEQ $Item.Column)
        if ($C.Count -ne 1 -or $R.Count -ne 1 -or $P.Count -ne 1 -or $C[0].Pass -ne $true -or $C[0].Rows -ne $ExpectedRows -or $C[0].Bytes -ne $Item.Bytes -or $C[0].RawSHA256 -notmatch '^[0-9a-fA-F]{64}$' -or $R[0].SHA256 -ne $P[0].SHA256 -or $C[0].ActualCanonicalSHA256 -ne $P[0].SHA256 -or $C[0].ExpectedCanonicalSHA256 -ne $P[0].SHA256) { throw "Fingerprint mismatch: $($Item.Column)" }
        # Both path names refer to the same file; recheck raw identity before cleanup.
        Assert-Hash $Item.Path $C[0].RawSHA256
        Assert-Hash (Join-Path $Alias ($Item.Column+'.csv')) $C[0].RawSHA256
        [PSCustomObject]@{Path=$Item.Path;Bytes=$Item.Bytes;SHA256=$C[0].RawSHA256;Kind='VerifiedColumn';Alias=(Join-Path $Alias ($Item.Column+'.csv'))}
    })
    Assert-Hash $Source $SourceSHA
    $Plan += [PSCustomObject]@{Path=$Source;Bytes=$ExpectedBytes;SHA256=$SourceSHA;Kind='DisposableFixtureCopy';Alias=$null}
    # Independently verify deterministic SRID row identifiers; do not archive their payload.
    $RidNames = @($Map | ForEach-Object { $_.rid_filename } | Sort-Object -Unique)
    if ($RidNames.Count -ne 1 -or $RidNames[0] -notmatch '^__DS__SRID__[A-Za-z0-9_-]+\.csv$') { throw 'Unexpected SRID mapping' }
    $RidFiles = @($All | Where-Object Name -like '__DS__SRID__*')
    if ($RidFiles.Count -ne 1 -or $RidFiles[0].Name -cne $RidNames[0]) { throw 'Unexpected SRID inventory' }
    $Rid = $RidFiles[0]
    $RidVerifier = Join-Path $PSScriptRoot 'verify_srid_v01.cjs'
    Copy-Item -LiteralPath $RidVerifier -Destination $Evidence
    & node.exe $RidVerifier $Rid.FullName $ExpectedRows (Join-Path $Evidence 'srid_verification.json')
    if ($LASTEXITCODE -ne 0) { throw 'Independent SRID verification failed' }
    $RidReport = Get-Content "$Evidence\srid_verification.json" -Raw | ConvertFrom-Json
    if ($RidReport.status -ne 'PASS' -or $RidReport.rows -ne $ExpectedRows -or $RidReport.bytes -ne $Rid.Length) { throw 'Invalid SRID report' }
    Assert-Hash $Rid.FullName $RidReport.sha256
    $Plan += [PSCustomObject]@{Path=$Rid.FullName;Bytes=$Rid.Length;SHA256=$RidReport.sha256;Kind='VerifiedSRID';Alias=$null}
    # Preserve smaller governance artifacts; verify each copy before deleting the staged duplicate.
    $Governance = Join-Path $Evidence 'Governance'
    New-Item -ItemType Directory -Path $Governance | Out-Null
    $Gov = @([PSCustomObject]@{Name=$Rid.Name;Bytes=$Rid.Length;SHA256=$RidReport.sha256;Retention='FingerprintAndSemanticVerification'})
    foreach ($F in $All) {
        if ($Plan.Path -contains $F.FullName) { continue }
        if ($F.Name -notmatch '^__DS__(CERT|RCPT|SMAP|WORK)__[A-Za-z0-9_-]+\.(html|txt|csv)$' -or $F.Length -gt 4MB) { throw "Unexpected governance artifact: $($F.Name)" }
        Copy-Item -LiteralPath $F.FullName -Destination (Join-Path $Governance $F.Name)
        $Hash = (Get-FileHash -LiteralPath $F.FullName).Hash
        Assert-Hash (Join-Path $Governance $F.Name) $Hash
        $Gov += [PSCustomObject]@{Name=$F.Name;Bytes=$F.Length;SHA256=$Hash;Retention='EvidenceCopy'}
        $Plan += [PSCustomObject]@{Path=$F.FullName;Bytes=$F.Length;SHA256=$Hash;Kind='ArchivedGovernanceDuplicate';Alias=$null}
    }
    $Gov | Export-Csv "$Evidence\governance_inventory.csv" -NoTypeInformation
    if (@($Gov | Where-Object Name -like '__DS__CERT__*').Count -lt 1 -or @($Gov | Where-Object Name -like '__DS__RCPT__*').Count -lt 1) { throw 'Missing governance artifacts' }
    Save-Json ([ordered]@{Status='PASS';Columns=16;Rows=$ExpectedRows;Dataset=$Dataset;HistoricalReference=$Case.historicalArchive;HistoricalArchiveSHA256=$Case.historicalArchiveSHA256;ReferenceJSONSHA256=$Case.referenceSHA256;Build=28;Harness='DSWeb E1 Session 4 integration v0.5';MonitorAcceptance=$Acceptance.status;MonitorPolicy='OBSERVE-1';RecoveredV03=[bool]$RecoverV03;LogicalProcessors=$ExpectedLogical;WritingWorkers=$ExpectedWriters;VerifierSHA256=(Get-FileHash -LiteralPath $Verifier).Hash;MonitorSHA256=(Get-FileHash -LiteralPath $MonitorScript).Hash;TimingBoundary='Node click initiation to DOM completion notification; monitor start/stop handshake spans workload';CleanupPolicy='Qualification: retain outputs until independently verified remote archive; separate scoped cleanup helper'}) "$Evidence\qualification.json"
    $Plan | Export-Csv "$Evidence\cleanup_plan.csv" -NoTypeInformation
    Save-CheckedArchive $Evidence $Archive
    Write-Host "Verified evidence archive: $Archive (all outputs retained)"
} catch {
    $Message = $_.Exception.Message
    Save-Json ([ordered]@{Status='REVIEW';Error=$Message;UTC=[DateTime]::UtcNow.ToString('o')}) "$Evidence\failure_v07.json"
    try { Save-CheckedArchive $Evidence "$RunDir.review_v07.zip"; Write-Host "Review evidence: $RunDir.review_v07.zip" } catch { Write-Warning "Review evidence directory: $Evidence" }
    throw $Message
}
