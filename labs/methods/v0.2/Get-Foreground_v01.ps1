$ErrorActionPreference = 'Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class Red5ForegroundV01 {
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
}
'@
$Handle = [Red5ForegroundV01]::GetForegroundWindow()
[uint32]$OwnerId = 0
[void][Red5ForegroundV01]::GetWindowThreadProcessId($Handle,[ref]$OwnerId)
if ($Handle -eq [IntPtr]::Zero -or $OwnerId -eq 0) { throw 'No foreground window' }
$Owner = Get-Process -Id $OwnerId
$Visible = @(Get-Process -Name msedge -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }).Count
[ordered]@{Handle=$Handle.ToInt64().ToString();PID=[int]$OwnerId;Process=$Owner.ProcessName;EdgeVisibleWindows=$Visible;UTC=[DateTime]::UtcNow.ToString('o')} | ConvertTo-Json -Compress
