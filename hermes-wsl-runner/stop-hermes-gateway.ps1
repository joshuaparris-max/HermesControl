Param()

$search = 'hermes gateway'
Write-Output "Attempting to stop Hermes gateway processes matching: '$search'"

$pidList = wsl.exe -e bash -lc "pgrep -f '$search' || true" | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' }

if ($pidList.Count -eq 0) {
    Write-Output 'No active Hermes gateway processes found in WSL.'
    exit 0
}

Write-Output "Found WSL Hermes gateway process IDs: $($pidList -join ', ')"

foreach ($pid in $pidList) {
    try {
        wsl.exe -e bash -lc "kill -TERM $pid 2>/dev/null || true"
        Write-Output "Sent TERM to PID $pid"
    }
    catch {
        Write-Warning "Unable to signal PID $pid: $_"
    }
}

Start-Sleep -Seconds 2
$stillRunning = wsl.exe -e bash -lc "pgrep -f '$search' || true" | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' }
if ($stillRunning.Count -gt 0) {
    Write-Warning "Some Hermes gateway processes still remain: $($stillRunning -join ', ')"
    Write-Warning "Fallback option (do not run automatically): wsl --shutdown"
    exit 1
}

Write-Output 'Hermes gateway stop command completed.'
