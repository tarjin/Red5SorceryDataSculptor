# Red5Sorcery Data Sculptor research - Experiment 4, N100, DuckDB, 29M.
# Windows PowerShell 5.1. Timing only; no continuous monitoring or Python.
[CmdletBinding()]
param([ValidateRange(1,20)][int]$Trials = 20)
$ErrorActionPreference = 'Stop'
$old = 'C:\DSBenchmark\DuckDB\Experiment3'
$base = 'C:\DSBenchmark\DuckDB\Experiment4'
$root = Join-Path $old 'Work'
$out = Join-Path $root 'out_01'
$db = Join-Path $root 'staging.duckdb'
$active = Join-Path $root 'active_trial.txt'
$duck = 'C:\DSBenchmark\DuckDB\duckdb.exe'
$fixture = 'C:\MySuitcase\Fixture_29M_Plus.csv'
$manifest = Join-Path $old 'fixture_29M_manifest.json'
$template = Join-Path $old 'Evidence\DUCKDB-N100-B02-T01-S29M\workload.sql'
$duckHash = '2C6A856516A9EFB863482A9146242EBA5AD919029A082FF773F4770AE0A7816B'
$sqlHash = 'AC127A7CD4CA476DC4DE3C5803DC477A4738E2ECA9CA8E8CEBEE7A7EE087A22B'
$fixtureHash = '360882C02749C079643899DCE9995BB3959E94D98B0D8632DA3C899CD40D4A73'
$sourceBytes = [int64]7250808204
$expectedBytes = [int64]6604324371
$expected = [ordered]@{
 'REF_DATE.csv'=145073599; 'GEO.csv'=2135705318; 'DGUID.csv'=433902576;
 'Violations.csv'=1371853497; 'Statistics.csv'=990379104; 'UOM.csv'=187457637;
 'UOM_ID.csv'=116058879; 'SCALAR_FACTOR.csv'=174088322; 'SCALAR_ID.csv'=58029446;
 'VECTOR.csv'=302626937; 'COORDINATE.csv'=279261800; 'VALUE.csv'=90839353;
 'STATUS.csv'=86953876; 'SYMBOL.csv'=87044161; 'TERMINATED.csv'=87020421; 'DECIMALS.csv'=58029445
}
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Json($obj,[string]$path) { [IO.File]::WriteAllText($path,($obj | ConvertTo-Json -Depth 10),$utf8) }
function Hash([string]$path) { (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash }
function Free { ([IO.DriveInfo]::new('C')).AvailableFreeSpace }
function Assert-NoReparse([string]$path) {
    $item = Get-Item -LiteralPath $path -Force
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Reparse point refused: $path" }
}
function Assert-WorkEmpty {
    foreach ($p in @('C:\DSBenchmark','C:\DSBenchmark\DuckDB',$old,$root)) { Assert-NoReparse $p }
    if (@(Get-ChildItem -LiteralPath $root -Force).Count -ne 0) { throw "Work must be empty before this trial: $root" }
}
function Assert-Fixture {
    $f = Get-Item -LiteralPath $fixture
    if ($f.Length -ne $sourceBytes -or $f.LastWriteTimeUtc.ToString('o') -ne [string]$m.last_write_utc) { throw 'Frozen fixture metadata changed.' }
}
function Assert-Idle {
    if (Get-Process -Name duckdb -ErrorAction SilentlyContinue) { throw 'Another DuckDB process is active.' }
    $monitors = @(Get-CimInstance Win32_Process -Filter "Name = 'powershell.exe' OR Name = 'pwsh.exe'" | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -match 'monitor_performance\.ps1' })
    if ($monitors.Count -gt 0) { throw 'A monitoring harness process appears to be active. Close it first.' }
    if ((Free) -lt ($sourceBytes * 2 + 10GB)) { throw 'Insufficient free space; no workload started.' }
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
function Archive([string]$dir,[string]$zip,[string[]]$required) {
    if (Test-Path -LiteralPath $zip) { throw "Archive already exists: $zip" }
    Compress-Archive -LiteralPath $dir -DestinationPath $zip -CompressionLevel Optimal
    $z = [IO.Compression.ZipFile]::OpenRead($zip)
    try {
        $names = @($z.Entries | ForEach-Object { $_.FullName.Replace('\','/').Split('/')[-1] })
        foreach ($name in $required) { if ($names -notcontains $name) { throw "Missing archive entry: $name" } }
        # Read each entry to confirm it can be decompressed (not a content hash).
        foreach ($entry in $z.Entries) { if ($entry.Name) { $s = $entry.Open(); try { $s.CopyTo([IO.Stream]::Null) } finally { $s.Dispose() } } }
    } finally { $z.Dispose() }
}
function Clear-OwnedWork([string]$label) {
    foreach ($p in @('C:\DSBenchmark','C:\DSBenchmark\DuckDB',$old,$root,$out)) { Assert-NoReparse $p }
    if ((Get-Content -LiteralPath $active -Raw) -ne $label) { throw 'Work ownership marker differs; refusing cleanup.' }
    $top = @(Get-ChildItem -LiteralPath $root -Force)
    if (@($top | Where-Object { $_.Name -notin @('out_01','staging.duckdb','active_trial.txt') }).Count) { throw 'Unexpected work item; refusing cleanup.' }
    foreach ($item in $top) { Assert-NoReparse $item.FullName }
    $items = @(Get-ChildItem -LiteralPath $out -Force)
    if ($items.Count -ne 16 -or @($items | Where-Object { $_.PSIsContainer -or $_.Name -notin $expected.Keys }).Count) { throw 'Unexpected output item; refusing cleanup.' }
    foreach ($item in $items) { Assert-NoReparse $item.FullName }
    foreach ($item in $items) { Remove-Item -LiteralPath $item.FullName -Force }
    Remove-Item -LiteralPath $out -Force
    Remove-Item -LiteralPath $db -Force
    Remove-Item -LiteralPath $active -Force
    Assert-WorkEmpty
}
# All preflight checks before creating a session or modifying Work.
Assert-WorkEmpty
Assert-Idle
if ((Hash $duck) -ne $duckHash) { throw 'DuckDB executable differs from the frozen executable.' }
if ((Hash $template) -ne $sqlHash) { throw 'Experiment 3 SQL differs from the archived SQL. Do not proceed.' }
$m = Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json
if ($m.path -ne $fixture -or [int64]$m.bytes -ne $sourceBytes -or $m.sha256 -ne $fixtureHash) { throw 'Fixture manifest mismatch.' }
Assert-Fixture
$boot = (Get-CimInstance Win32_OperatingSystem).LastBootUpTime
$stamp = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ')
$session = Join-Path $base ('DUCKDB-N100-E04-S29M_' + $stamp)
$lockPath = Join-Path $old 'experiment4_work.lock'
$lock = [IO.File]::Open($lockPath,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)
try {
    Assert-WorkEmpty
    if (Test-Path -LiteralPath $session) { throw 'Session already exists.' }
    New-Item -ItemType Directory -Path $session -Force | Out-Null
    Copy-Item -LiteralPath $PSCommandPath -Destination $session
    Copy-Item -LiteralPath $manifest -Destination $session
    Copy-Item -LiteralPath $template -Destination (Join-Path $session 'reference_workload.sql')
    $version = (& $duck --version | Out-String).Trim()
    if ($LASTEXITCODE -ne 0) { throw 'DuckDB version probe failed.' }
    Json ([ordered]@{experiment=4;machine='N100';condition='timing-only';session=$stamp;planned_trials=$Trials;start_utc=[DateTime]::UtcNow.ToString('o');last_boot_utc=$boot.ToUniversalTime().ToString('o');duckdb_version=$version;duckdb_sha256=$duckHash;sql_sha256=$sqlHash;script_sha256=(Hash $PSCommandPath);fixture=$fixture;fixture_bytes=$sourceBytes;fixture_sha256_from_manifest=$fixtureHash;source_identity_policy='Frozen manifest and metadata; no fresh source hash';output_policy='File names and lengths checked against archived Trial 01; no content hashing or Python';monitoring='none';idle_before_each_run_seconds=30;working_directory=$root;timing='Stopwatch around Start-Process -Wait; excludes preparation, inventory, archiving, cleanup, idle';resource_settings='native defaults, -no-init'}) (Join-Path $session 'session_manifest.json')
    $completed = 0
    $failure = $null
    try {
        foreach ($i in 1..$Trials) {
            $label = 'DUCKDB-N100-E04-T{0:00}-S29M' -f $i
            Write-Host "`n$label ($i/$Trials)"
            Assert-WorkEmpty
            Assert-Idle
            Assert-Fixture
            $ev = Join-Path $session $label
            New-Item -ItemType Directory -Path $ev,$out | Out-Null
            [IO.File]::WriteAllText($active,$label,$utf8)
            $sql = Join-Path $ev 'workload.sql'
            Copy-Item -LiteralPath $template -Destination $sql
            if ((Hash $sql) -ne $sqlHash) { throw 'Copied SQL differs.' }
            Write-Host '30-second idle interval...'
            Start-Sleep -Seconds 30
            Assert-Fixture
            $freeBefore = Free
            $stdout = Join-Path $ev 'duckdb_stdout.txt'
            $stderr = Join-Path $ev 'duckdb_stderr.txt'
            $argsList = @('-batch','-bail','-no-init',('"{0}"' -f $db),'-f',('"{0}"' -f $sql))
            $p = $null; $launchError = $null
            $start = [DateTime]::UtcNow
            $watch = [Diagnostics.Stopwatch]::StartNew()
            try { $p = Start-Process -FilePath $duck -ArgumentList $argsList -WorkingDirectory $root -NoNewWindow -Wait -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr }
            catch { $launchError = $_.Exception.Message }
            finally { $watch.Stop(); $finish = [DateTime]::UtcNow }
            $exitCode = $null; $pidValue = $null
            if ($null -ne $p) { $exitCode = $p.ExitCode; $pidValue = $p.Id }
            $record = [ordered]@{label=$label;experiment=4;trial=$i;pid=$pidValue;start_utc=$start.ToString('o');end_utc=$finish.ToString('o');wall_seconds=$watch.Elapsed.TotalSeconds;exit_code=$exitCode;launch_error=$launchError;free_bytes_before=$freeBefore;free_bytes_after=(Free)}
            Json $record (Join-Path $ev 'timing.json')
            $inventory = @(Get-ChildItem -LiteralPath $root -File -Recurse -Force | Select-Object FullName,Length,LastWriteTimeUtc)
            Json $inventory (Join-Path $ev 'output_inventory.json')
            if ($launchError -or $null -eq $exitCode -or $exitCode -ne 0) { throw "DuckDB failed: $label; exit=$exitCode; $launchError" }
            $files = @(Get-ChildItem -LiteralPath $out -Force)
            if ($files.Count -ne 16) { throw 'Expected exactly 16 column outputs.' }
            foreach ($f in $files) {
                if ($f.PSIsContainer -or $f.Name -notin $expected.Keys -or $f.Length -ne [int64]$expected[$f.Name]) { throw "Unexpected output name or length: $($f.Name)" }
            }
            $total = [int64](($files | Measure-Object -Property Length -Sum).Sum)
            if ($total -ne $expectedBytes) { throw 'Output total bytes differ.' }
            Json ([ordered]@{status='PASS_METADATA_ONLY';files=16;bytes=$total;content_verified=$false}) (Join-Path $ev 'inventory_check.json')
            $trialZip = Join-Path $session ($label + '_Evidence.zip')
            Archive $ev $trialZip @('timing.json','output_inventory.json','inventory_check.json','workload.sql','duckdb_stdout.txt','duckdb_stderr.txt')
            [pscustomobject]@{trial=$i;label=$label;wall_seconds=$record.wall_seconds;start_utc=$record.start_utc;end_utc=$record.end_utc;exit_code=$exitCode;output_files=16;output_bytes=$total;verification='metadata only'} | Export-Csv -LiteralPath (Join-Path $session 'results.csv') -NoTypeInformation -Append -Encoding UTF8
            $completed++
            Write-Host ('Trial {0:00}: {1:F3} s; evidence archived.' -f $i,$watch.Elapsed.TotalSeconds)
            Clear-OwnedWork $label
        }
    } catch {
        $failure = $_.Exception.Message
        Write-Warning "Stopped: $failure. Any remaining Work files are preserved."
    } finally {
        Json ([ordered]@{completed_trials=$completed;planned_trials=$Trials;status=$(if ($failure) {'STOPPED'} else {'COMPLETE'});error=$failure;end_utc=[DateTime]::UtcNow.ToString('o')}) (Join-Path $session 'session_status.json')
        $bundle = $session + '.zip'
        Archive $session $bundle @('session_manifest.json','session_status.json','reference_workload.sql')
        Write-Host "`nUPLOAD THIS SESSION ZIP: $bundle"
        if (Test-Path -LiteralPath (Join-Path $session 'results.csv')) {
            $rows = @(Import-Csv -LiteralPath (Join-Path $session 'results.csv'))
            $stats = $rows | ForEach-Object { [double]$_.wall_seconds } | Measure-Object -Average -Minimum -Maximum
            Write-Host ('Completed {0}/{1}; mean {2:F3} s; min {3:F3} s; max {4:F3} s.' -f $completed,$Trials,$stats.Average,$stats.Minimum,$stats.Maximum)
        }
    }
    if ($failure) { throw $failure }
} finally { $lock.Dispose() }
