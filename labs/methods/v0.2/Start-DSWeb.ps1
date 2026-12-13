[CmdletBinding()]
param(
 [string]$SourceRoot,
 [switch]$AcceptUnquantifiedMonitorOverhead,
 [switch]$SelfTest
)
$ErrorActionPreference='Stop'
Write-Host 'RED5SORCERY | DS WEB E1 / N100 / Session 4 integration v0.5' -ForegroundColor Cyan
Write-Host '[SAFE] 6 qualification trials, then 30 formal positions only if automatic gate passes. Fresh Edge per trial; no production changes.'
foreach($line in (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'SHA256SUMS.txt'))){
 if($line -notmatch '^([a-f0-9]{64})  ([A-Za-z0-9_.-]+)$'){throw 'Invalid checksum manifest'}
 $hash=$Matches[1];$name=$Matches[2]
 if((Get-FileHash -LiteralPath (Join-Path $PSScriptRoot $name) -Algorithm SHA256).Hash -ne $hash){throw "Package hash mismatch: $name"}
}
foreach($f in (Get-ChildItem -LiteralPath $PSScriptRoot -Filter '*.ps1' -File)){
 $tokens=$null;$errors=$null
 [void][System.Management.Automation.Language.Parser]::ParseFile($f.FullName,[ref]$tokens,[ref]$errors)
 if($errors.Count){throw ('PowerShell parser error in '+$f.Name+': '+($errors|Out-String))}
}
$node=(Get-Command node.exe -CommandType Application -ErrorAction Stop).Source
foreach($f in (Get-ChildItem -LiteralPath $PSScriptRoot -Filter '*.cjs' -File)){
 & $node --check $f.FullName
 if($LASTEXITCODE -ne 0){throw "Node syntax check failed: $($f.Name)"}
}
Write-Host '[OK] Package checksums and local script syntax' -ForegroundColor Green
& $node (Join-Path $PSScriptRoot 'session-plan.cjs') --self-test
if($LASTEXITCODE -ne 0){throw 'Schedule/checkpoint self-test failed'}
if($SelfTest){return}
$cases=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'fixtures.json') -Raw | ConvertFrom-Json
function Test-FixtureRoot($d){
 foreach($case in $cases.PSObject.Properties.Value){
  $f=Join-Path $d $case.fixture
  if(-not (Test-Path -LiteralPath $f -PathType Leaf) -or (Get-Item -LiteralPath $f).Length -ne [long]$case.bytes){return $false}
 }
 return $true
}
if(-not $SourceRoot){foreach($d in @('C:\MySuitcase','C:\DSBenchmark\BenchmarkSuitcase')){if(Test-FixtureRoot $d){$SourceRoot=$d;break}}}
if(-not $SourceRoot -or -not (Test-FixtureRoot $SourceRoot)){throw 'All six pinned fixtures must be in one source directory. Specify -SourceRoot.'}
if(-not $AcceptUnquantifiedMonitorOverhead){throw 'Explicit -AcceptUnquantifiedMonitorOverhead required: observed-monitor protocol; paired overhead not quantified. No workload started.'}
# JSON argument avoids empty native-command argument handling in Windows PowerShell 5.1.
$config=[ordered]@{sourceRoot=$SourceRoot;acceptUnquantifiedMonitorOverhead=[bool]$AcceptUnquantifiedMonitorOverhead} | ConvertTo-Json -Compress
$env:DSWEB_SESSION_CONFIG=$config
try { & $node (Join-Path $PSScriptRoot 'run.cjs'); if($LASTEXITCODE -ne 0){throw 'Session stopped. Preserve evidence; no automatic retry. Send console output.'} }
finally {Remove-Item Env:DSWEB_SESSION_CONFIG -ErrorAction SilentlyContinue}
