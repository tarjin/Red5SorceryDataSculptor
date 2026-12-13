param([Parameter(Mandatory=$true)][string]$Evidence,[Parameter(Mandatory=$true)][ValidateSet(4,8,16)][int]$ExpectedLogical)
$ErrorActionPreference = 'Stop'
$Monitor = $null
$Started = $false
$Stopped = $false
function Reply($Data) {
    [Console]::Out.WriteLine('DSMON:' + ($Data | ConvertTo-Json -Compress))
    [Console]::Out.Flush()
}
try {
    $Script = 'C:\DSBenchmark\monitor_performance_v05.ps1'
    if ((Get-FileHash -LiteralPath $Script).Hash -ne '60814CA684ABDB6663393738C661FE0B90BFBA25A61AF44C7EA6EA19514B6A7A') { throw 'Monitor hash mismatch' }
    . $Script -Mode Library
    $Disk = [int](Get-Partition -DriveLetter C).DiskNumber
    $Logical = [Environment]::ProcessorCount
    if ($Logical -ne $ExpectedLogical) { throw 'Monitor logical processor count mismatch' }
    $Monitor = New-Object Red5ResearchMonitorV05 -ArgumentList $Disk,$Logical
    Reply @{state='READY';LogicalProcessors=$Logical}
    if ([Console]::ReadLine() -cne 'START') { throw 'Expected START' }
    $Monitor.Start(); $Started = $true
    Reply @{state='STARTED'}
    if ([Console]::ReadLine() -cne 'STOP') { throw 'Expected STOP' }
    $Monitor.Stop(); $Stopped = $true
    $Monitor.Save($Evidence)
    $Data = [ordered]@{state='STOPPED';MonitoringSeconds=$Monitor.WindowSeconds;Samples=$Monitor.SampleCount;Issues=$Monitor.IssueCount;SkippedTicks=$Monitor.SkippedTicks;LogicalProcessors=$Logical;DiskNumber=$Disk;SamplingIntervalMs=1000;MonitorSHA256=(Get-FileHash -LiteralPath $Script).Hash}
    [IO.File]::WriteAllText((Join-Path $Evidence 'monitor_metadata.json'),($Data | ConvertTo-Json),[Text.UTF8Encoding]::new($false))
    Reply $Data
} catch {
    Reply @{state='ERROR';message=$_.Exception.Message}
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 1
} finally {
    if ($null -ne $Monitor) {
        if ($Started -and -not $Stopped) { try { $Monitor.Stop(); $Monitor.Save($Evidence) } catch {} }
        $Monitor.Dispose()
    }
}
