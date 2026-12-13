# DS Web v0.8 post-backup cleanup. Never runs during measurement.
[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$RunDir,[Parameter(Mandatory=$true)][ValidateSet('DS-Q1','DS-Q2','DS-Q3','DS-Q4','DS-Q5','DS-Q6')][string]$Dataset)
$ErrorActionPreference='Stop'
$root='C:\DSBenchmark\DataSculptor\Experiment4\DSWebE1Session4V05'
$RunDir=[IO.Path]::GetFullPath($RunDir)
$period=Split-Path $RunDir -Parent
$leaf=Split-Path $RunDir -Leaf
if ((Split-Path $period -Parent) -ne $root -or (Split-Path $period -Leaf) -notmatch '^(QUAL|FORMAL)_E1_S04_[0-9TZ]+-[a-f0-9]{8}$' -or $leaf -notmatch ('^'+[regex]::Escape($Dataset)+'_[0-9TZ]+-[a-f0-9]{8}$')) { throw 'Unexpected Session 4 trial directory' }
$stage=Join-Path $RunDir ('Suitcase_'+$leaf)
$alias=Join-Path $RunDir 'VerifierInputs'
$evidence=Join-Path $RunDir 'Evidence'
$archive="$RunDir.zip"
$final="$RunDir.final.zip"
$journal=Join-Path $evidence 'cleanup_receipt.json'
function Safe-Directory([string]$p){
    $i=Get-Item -LiteralPath $p -Force
    if (-not $i.PSIsContainer -or ($i.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw "Unsafe directory: $p"}
}
function Safe-File([string]$p){
    $i=Get-Item -LiteralPath $p -Force
    if ($i.PSIsContainer -or ($i.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw "Unsafe file: $p"}
    return $i
}
function Hash([string]$p){ (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLowerInvariant() }
function Assert-File([string]$p,[long]$bytes,[string]$sha){
    $i=Safe-File $p
    if ($sha -notmatch '^[a-fA-F0-9]{64}$' -or $i.Length -ne $bytes -or (Hash $p) -ne $sha){throw "File identity mismatch: $p"}
}
function Save-Journal { [IO.File]::WriteAllText($journal,($record | ConvertTo-Json -Depth 8),[Text.UTF8Encoding]::new($false)) }
function Assert-Archive([string]$zipPath,[string]$directory){
    [void](Safe-File $zipPath)
    $z=[IO.Compression.ZipFile]::OpenRead($zipPath)
    try {
        $files=@(Get-ChildItem -LiteralPath $directory -Recurse -File -Force)
        $entries=@($z.Entries | Where-Object { $_.Name -ne '' })
        if($entries.Count -ne $files.Count){throw 'Archive member count mismatch'}
        foreach($f in $files){
            [void](Safe-File $f.FullName)
            $rel=$f.FullName.Substring($directory.Length+1).Replace('\','/')
            $matches=@($entries | Where-Object { $_.FullName.Replace('\','/') -ceq $rel })
            if($matches.Count -ne 1 -or $matches[0].Length -ne $f.Length){throw "Archive member mismatch: $rel"}
            $s=$matches[0].Open();try{$h=(Get-FileHash -InputStream $s -Algorithm SHA256).Hash}finally{$s.Dispose()}
            if((Hash $f.FullName) -ne $h){throw "Archive member hash mismatch: $rel"}
        }
    }finally{$z.Dispose()}
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
# Check all ancestors as well as direct directories. Refuse junctions/symlinks.
foreach($d in @($stage,$alias,$evidence,$RunDir,$period,$root)){
    $p=$d
    while($p){Safe-Directory $p;$p=Split-Path $p -Parent}
}
if((Test-Path -LiteralPath $journal) -or (Test-Path -LiteralPath $final)){throw 'Existing cleanup attempt; preserve for review. No retry.'}
if(@(Get-ChildItem -LiteralPath $evidence -Filter 'failure*' -Force).Count){throw 'Existing failure record'}
$q=Get-Content -LiteralPath (Join-Path $evidence 'qualification.json') -Raw | ConvertFrom-Json
if($q.Status -ne 'PASS' -or $q.Dataset -ne $Dataset -or $q.Columns -ne 16 -or $q.Build -ne 28){throw 'Independent verification not passed'}
$manifest=Join-Path $PSScriptRoot 'fixtures.json'
if((Hash $manifest) -ne '57bd50e139faf51e9c5c62e8410a00787d5cfca70d32a49958ac81c324cd35cf'){throw 'Fixture manifest mismatch'}
$cases=Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json
$case=$cases.PSObject.Properties[$Dataset].Value
if($q.Rows -ne $case.rows){throw 'Qualification rows mismatch'}
# Require the receipt for THIS exact archive, not any earlier successful upload.
$backupMatches=@(foreach($f in (Get-ChildItem -LiteralPath $period -Filter '*.backup.json' -File -Force)){
    [void](Safe-File $f.FullName)
    $r=Get-Content -LiteralPath $f.FullName -Raw | ConvertFrom-Json
    if($r.source -eq $archive){[PSCustomObject]@{File=$f.FullName;Receipt=$r}}
})
if($backupMatches.Count -ne 1){throw 'Expected exactly one backup receipt for this archive'}
$r=$backupMatches[0].Receipt
$ai=Safe-File $archive
$ah=Hash $archive
$campaign=if((Split-Path $period -Leaf).StartsWith('FORMAL_')){'Formal'}else{'Qualification'}
$remote='Red5Sorcery Research Laboratory/Data Sculptor/Experiment 4/DS Web E1/'+$campaign+'/Intel N100/Session 4/'+$ai.Name
if($r.status -ne 'REMOTE_VERIFIED' -or $r.lastRemoteExitCode -ne 0 -or $r.sha256 -ne $ah -or $r.remoteSha256 -ne $ah -or $r.bytes -ne $ai.Length -or $r.remotePath -cne $remote -or $r.destination -ne ('G:\My Drive\'+$remote.Replace('/','\'))){throw 'Remote backup receipt mismatch; no deletion'}
Assert-Archive $archive $evidence
$plan=@(Import-Csv -LiteralPath (Join-Path $evidence 'cleanup_plan.csv'))
if(@($plan | Where-Object Kind -eq 'VerifiedColumn').Count -ne 16 -or @($plan | Where-Object Kind -eq 'VerifiedSRID').Count -ne 1 -or @($plan | Where-Object Kind -eq 'DisposableFixtureCopy').Count -ne 1){throw 'Invalid cleanup inventory'}
$actions=@();$seen=@{};$aliasNames=@();$physicalBytes=[long]0
foreach($p in $plan){
    $full=[IO.Path]::GetFullPath($p.Path)
    if($full -ne $p.Path -or (Split-Path $full -Parent) -ne $stage -or $seen.ContainsKey($full)){throw 'Unsafe or duplicate plan path'}
    $seen[$full]=$true
    $name=Split-Path $full -Leaf
    # Governance entries are inventoried but retained; continue the outer foreach.
    if($p.Kind -ceq 'ArchivedGovernanceDuplicate'){
        if($name -notmatch '^__DS__(CERT|RCPT|SMAP|WORK)__[A-Za-z0-9_-]+\.(html|txt|csv)$' -or $p.Alias){throw 'Invalid governance plan'}
        continue
    }
    switch -Exact ($p.Kind){
        'VerifiedColumn' {
            if($name -notmatch '^__DS__COLM?__[A-Za-z0-9_-]+\.csv$' -or -not $p.Alias){throw 'Invalid column plan'}
            $a=[IO.Path]::GetFullPath($p.Alias);$an=Split-Path $a -Leaf
            if($a -ne $p.Alias -or (Split-Path $a -Parent) -ne $alias -or $an -notmatch '^(REF_DATE|GEO|DGUID|Violations|Statistics|UOM|UOM_ID|SCALAR_FACTOR|SCALAR_ID|VECTOR|COORDINATE|VALUE|STATUS|SYMBOL|TERMINATED|DECIMALS)\.csv$' -or $seen.ContainsKey($a)){throw 'Unsafe alias plan'}
            $seen[$a]=$true;$aliasNames+=$an
            $actions+=[PSCustomObject]@{Path=$a;Bytes=[long]$p.Bytes;SHA256=$p.SHA256;Kind='VerifierHardLink'}
        }
        'VerifiedSRID' {if($name -notmatch '^__DS__SRID__[A-Za-z0-9_-]+\.csv$' -or $p.Alias){throw 'Invalid SRID plan'}}
        'DisposableFixtureCopy' {if($name -cne $case.fixture -or $p.SHA256 -ne $case.sourceSHA256 -or [long]$p.Bytes -ne [long]$case.bytes -or $p.Alias){throw 'Invalid fixture plan'}}
        default {throw 'Unknown plan kind'}
    }
    $actions+=[PSCustomObject]@{Path=$full;Bytes=[long]$p.Bytes;SHA256=$p.SHA256;Kind=$p.Kind}
    $physicalBytes += [long]$p.Bytes
}
if($actions.Count -ne 34 -or @($aliasNames | Sort-Object -Unique).Count -ne 16){throw ('Expected 18 payload files and 16 aliases; actual actions={0}, unique aliases={1}' -f $actions.Count,@($aliasNames | Sort-Object -Unique).Count)}
Write-Host '[OK] Cleanup inventory: 18 payload files and 16 verifier aliases; governance retained.'
foreach($d in @($stage,$alias)){
    foreach($f in (Get-ChildItem -LiteralPath $d -Force)){
        [void](Safe-File $f.FullName)
        if(-not $seen.ContainsKey($f.FullName)){throw "Unexpected trial file: $($f.FullName)"}
    }
}
# Revalidate all payloads BEFORE the first deletion. No recursive deletion or wildcards.
Write-Host 'Remote evidence confirmed. Rechecking scoped payloads before cleanup...'
foreach($a in $actions){Assert-File $a.Path $a.Bytes $a.SHA256}
if((Hash $archive) -ne $ah){throw 'Archive changed before cleanup'}
Copy-Item -LiteralPath $backupMatches[0].File -Destination (Join-Path $evidence 'precleanup_backup_receipt.json')
$record=[ordered]@{version='0.3';status='STARTED';utc=[DateTime]::UtcNow.ToString('o');trial=$RunDir;archive=$archive;archiveSHA256=$ah;remotePath=$remote;remoteSHA256=$r.remoteSha256;plannedPayloadBytes=$physicalBytes;freeBefore=([IO.DriveInfo]::new('C')).AvailableFreeSpace;planned=$actions;removed=@();freeAfter=$null;error=$null}
Save-Journal
try {
    foreach($a in $actions){
        $i=Safe-File $a.Path
        if($i.Length -ne $a.Bytes){throw "Payload changed: $($a.Path)"}
        Remove-Item -LiteralPath $a.Path -ErrorAction Stop
        if(Test-Path -LiteralPath $a.Path){throw "Removal not confirmed: $($a.Path)"}
        $record.removed+= $a.Path;Save-Journal
    }
    $record.status='CLEANUP_COMPLETE';$record.freeAfter=([IO.DriveInfo]::new('C')).AvailableFreeSpace;Save-Journal
    [IO.Compression.ZipFile]::CreateFromDirectory($evidence,$final,[IO.Compression.CompressionLevel]::Optimal,$false)
    Assert-Archive $final $evidence
    Write-Host ('[PASS] Scoped cleanup: {0} paths; {1:N2} GiB payload; final archive: {2}' -f $record.removed.Count,($physicalBytes/1GB),$final) -ForegroundColor Green
}catch{
    $record.status='REVIEW';$record.error=$_.Exception.Message;Save-Journal;throw
}
