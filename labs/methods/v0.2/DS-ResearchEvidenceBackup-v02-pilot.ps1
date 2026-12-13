# Red5Sorcery research evidence backup v0.2 -- standalone qualification candidate.
# Windows PowerShell 5.1 / PowerShell 7. Never deletes data or alters sync settings.
[CmdletBinding()]
param(
    [string]$DriveRoot,
    [string]$ArchivePath,
    [string]$RcloneRemote,
    [ValidateRange(15,1800)][int]$TimeoutSeconds = 180,
    [string]$LocalRoot = 'C:\DSBenchmark\DataSculptor\Experiment4\BackupQualification'
)
$ErrorActionPreference = 'Stop'
$leaf=Split-Path $LocalRoot -Leaf
if($leaf -notmatch '^(QUAL|FORMAL)_E1_S04_[0-9TZ]+-[a-f0-9]{8}$'){throw 'Unexpected session folder for backup'}
$campaign=if($leaf.StartsWith('FORMAL_')){'Formal'}else{'Qualification'}
$relative = 'Red5Sorcery Research Laboratory\Data Sculptor\Experiment 4\DS Web E1\'+$campaign+'\Intel N100\Session 4'
if (-not $DriveRoot) {
    $candidates = @(Get-PSDrive -PSProvider FileSystem | ForEach-Object {
        $p = Join-Path $_.Root 'My Drive'
        if (Test-Path -LiteralPath $p -PathType Container) { $p }
    } | Sort-Object -Unique)
    if ($candidates.Count -ne 1) {
        Get-PSDrive -PSProvider FileSystem | Select-Object Name,Root,Description | Format-Table -AutoSize | Out-Host
        throw 'Specify -DriveRoot with the full path to your Google Drive My Drive folder. No archive has been copied.'
    }
    $DriveRoot = $candidates[0]
}
if (-not (Test-Path -LiteralPath $DriveRoot -PathType Container)) { throw 'My Drive folder unavailable.' }
$DriveRoot = (Get-Item -LiteralPath $DriveRoot).FullName
New-Item -ItemType Directory -Path $LocalRoot -Force | Out-Null
$run = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ') + '-' + [Guid]::NewGuid().ToString('N').Substring(0,8)
$receipt = Join-Path $LocalRoot ($run + '.backup.json')
if (-not $ArchivePath) {
    $testDir = Join-Path $LocalRoot $run
    New-Item -ItemType Directory -Path $testDir | Out-Null
    $ArchivePath = Join-Path $LocalRoot ('DS-BACKUP-TEST-' + $run + '.zip')
    [ordered]@{purpose='Synthetic backup qualification only'; run=$run; machine=$env:COMPUTERNAME; utc=[DateTime]::UtcNow.ToString('o')} | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $testDir 'test.json') -Encoding UTF8
    Compress-Archive -LiteralPath (Join-Path $testDir 'test.json') -DestinationPath $ArchivePath
}
$src = Get-Item -LiteralPath $ArchivePath
if ($src.PSIsContainer -or $src.Extension -ne '.zip') { throw 'Input must be a finalized local ZIP archive.' }
$hash = (Get-FileHash -LiteralPath $src.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
$destDir = Join-Path $DriveRoot $relative
$dest = Join-Path $destDir $src.Name
$record = [ordered]@{version='0.2'; utc=[DateTime]::UtcNow.ToString('o'); status='STARTED'; source=$src.FullName; destination=$dest; remotePath=($relative.Replace('\','/') + '/' + $src.Name); bytes=$src.Length; sha256=$hash; remoteSha256=$null; remoteAttempts=0; lastRemoteExitCode=$null; message=$null}
function Save-Receipt { $record | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $receipt -Encoding UTF8 }
Save-Receipt
try {
    New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    if (Test-Path -LiteralPath $dest) {
        if ((Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash.ToLowerInvariant() -ne $hash) { throw 'Destination exists with different content; refusing overwrite.' }
    } else {
        # No overwrite even if another process creates destination between check and copy.
        [System.IO.File]::Copy($src.FullName,$dest,$false)
    }
    if ((Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash.ToLowerInvariant() -ne $hash) { throw 'Destination filesystem checksum mismatch.' }
    if ((Get-FileHash -LiteralPath $src.FullName -Algorithm SHA256).Hash.ToLowerInvariant() -ne $hash) { throw 'Source changed during staging.' }
    $record.status='STAGED_PENDING_REMOTE_VERIFICATION'
    Save-Receipt
    if ($RcloneRemote) {
        if ($RcloneRemote -notmatch '^[a-zA-Z0-9_-]+:$') { throw 'RcloneRemote must be a named My Drive root remote, e.g. dsverify:' }
        $rclone = (Get-Command rclone.exe -CommandType Application -ErrorAction Stop).Source
        $remoteFile = $RcloneRemote + $record.remotePath
        $deadline = [DateTime]::UtcNow.AddSeconds($TimeoutSeconds)
        do {
            # Windows PowerShell 5.1 can promote native stderr to a terminating
            # error with ErrorActionPreference=Stop, even when redirected.
            # Temporarily allow native diagnostics and use the exit code instead.
            $record.remoteAttempts = [int]$record.remoteAttempts + 1
            $previousPreference = $ErrorActionPreference
            try {
                $ErrorActionPreference = 'Continue'
                # Also prevent native nonzero exit codes being promoted in PS 7.
                $PSNativeCommandUseErrorActionPreference = $false
                $lines = @(& $rclone hashsum SHA-256 $remoteFile --download --retries 1 --low-level-retries 1 --contimeout 10s --timeout 20s --max-duration 30s 2>$null)
                $code = $LASTEXITCODE
            } finally {
                $ErrorActionPreference = $previousPreference
            }
            $record.lastRemoteExitCode = $code
            Save-Receipt
            if ($code -eq 0 -and $lines.Count -eq 1 -and [string]$lines[0] -match '^([a-fA-F0-9]{64})\s+') {
                $record.remoteSha256 = $Matches[1].ToLowerInvariant()
                if ($record.remoteSha256 -ne $hash) { throw 'Remote SHA-256 mismatch.' }
                $record.status='REMOTE_VERIFIED'
                break
            }
            if ([DateTime]::UtcNow -ge $deadline) { break }
            Write-Host "Remote verification pending (attempt $($record.remoteAttempts), exit $code). Retrying..."
            Start-Sleep -Seconds 5
        } while ([DateTime]::UtcNow -lt $deadline)
        if ($record.status -ne 'REMOTE_VERIFIED') { throw 'Remote verification timed out; local archive retained.' }
    }
} catch {
    $record.status='FAILED'
    $record.message=$_.Exception.Message
    Save-Receipt
    $record | ConvertTo-Json -Depth 4 | Write-Host
    throw
}
Save-Receipt
$record | ConvertTo-Json -Depth 4 | Write-Host
Write-Host "Receipt: $receipt"
if ($record.status -ne 'REMOTE_VERIFIED') { Write-Host 'Cloud verification still required. No cleanup authorized.' }
