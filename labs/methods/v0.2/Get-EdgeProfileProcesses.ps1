param([Parameter(Mandatory=$true)][string]$Profile)
$ErrorActionPreference='Stop'
$Profile=[IO.Path]::GetFullPath($Profile).TrimEnd('\')
# Exact quoted or unquoted user-data-dir argument; no process termination.
$escaped=[regex]::Escape($Profile)
$pattern='(?:^|\s)(?:"--user-data-dir='+$escaped+'"|--user-data-dir="'+$escaped+'"|--user-data-dir='+$escaped+')(?=\s|$)'
$all=@(Get-CimInstance Win32_Process -Filter "Name = 'msedge.exe'")
$records=@(foreach($p in $all){
 if(-not $p.CommandLine){continue}
 [ordered]@{pid=[int]$p.ProcessId;parentPid=[int]$p.ParentProcessId;createdUtc=$p.CreationDate.ToUniversalTime().ToString('o');profileMatch=([bool]($p.CommandLine -match $pattern));isRoot=([bool]($p.CommandLine -notmatch '(?:^|\s)--type='))}
})
ConvertTo-Json -InputObject @($records) -Depth 4 -Compress
