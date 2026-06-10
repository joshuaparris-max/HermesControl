Param()

$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$logDir = Join-Path $scriptRoot 'logs'
if (-not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir | Out-Null
}
$logFile = Join-Path $logDir ("gateway-{0:yyyyMMdd-HHmmss}.log" -f (Get-Date))

$wslCommand = 'source ~/.bashrc >/dev/null 2>&1; exec hermes gateway'
Write-Output "Starting Hermes gateway inside WSL. Logging to: $logFile"
Write-Output "Command: wsl.exe -e bash -lc \"source ~/.bashrc >/dev/null 2>&1; exec hermes gateway\""

try {
    wsl.exe -e bash -lc "$wslCommand" 2>&1 | Tee-Object -FilePath $logFile
}
catch {
    Write-Error "Failed to start Hermes gateway: $_"
    exit 1
}
