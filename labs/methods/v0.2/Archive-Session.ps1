[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$SessionDir)
$ErrorActionPreference='Stop'
$root='C:\DSBenchmark\DataSculptor\Experiment4\DSWebE1Session4V05'
$SessionDir=[IO.Path]::GetFullPath($SessionDir)
$leaf=Split-Path $SessionDir -Leaf
if((Split-Path $SessionDir -Parent) -ne $root -or $leaf -notmatch '^(QUAL|FORMAL)_E1_S04_[0-9TZ]+-[a-f0-9]{8}$'){throw 'Invalid session summary scope'}
$dir=Join-Path $SessionDir 'SessionSummary'
$zip=Join-Path $SessionDir ($leaf+'.summary.zip')
if(Test-Path -LiteralPath $zip){throw 'Summary already exists'}
foreach($d in @($root,$SessionDir,$dir,(Join-Path $dir 'Checkpoints'))){$item=Get-Item -LiteralPath $d -Force;if(-not $item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'Unsafe summary directory'}}
$files=@(Get-ChildItem -LiteralPath $dir -Recurse -File -Force)
foreach($f in $files){if($f.Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Unsafe summary file'}}
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($dir,$zip,[IO.Compression.CompressionLevel]::Optimal,$false)
$z=[IO.Compression.ZipFile]::OpenRead($zip)
try{
 $entries=@($z.Entries | Where-Object Name -ne '')
 if($entries.Count -ne $files.Count){throw 'Summary member count mismatch'}
 foreach($f in $files){$rel=$f.FullName.Substring($dir.Length+1).Replace('\','/');$matches=@($entries | Where-Object {$_.FullName.Replace('\','/') -ceq $rel});if($matches.Count -ne 1 -or $matches[0].Length -ne $f.Length){throw 'Summary member mismatch'};$stream=$matches[0].Open();try{$h=(Get-FileHash -InputStream $stream -Algorithm SHA256).Hash}finally{$stream.Dispose()};if($h -ne (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash){throw 'Summary member hash mismatch'}}
}finally{$z.Dispose()}
Write-Host "[PASS] Session summary archive: $zip"
