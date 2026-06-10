Param()

$timeoutSec = 30
$command = 'wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes -z ''Reply exactly: Hermes local one-shot OK''"'
Write-Output 'Running Hermes local one-shot test through WSL...'

$job = Start-Job -ScriptBlock {
    param($cmd)
    Invoke-Expression $cmd
} -ArgumentList $command

if (-not (Wait-Job -Job $job -Timeout $timeoutSec)) {
    Write-Warning "Hermes local test timed out after $timeoutSec seconds."
    try { Stop-Job -Job $job -Force | Out-Null } catch {}
    try { Remove-Job -Job $job | Out-Null } catch {}
    Write-Output 'FAIL: Hermes local test did not finish in time.'
    exit 1
}

$result = Receive-Job -Job $job -ErrorAction SilentlyContinue
Remove-Job -Job $job | Out-Null

$output = if ($result) { $result -join "`n" } else { '' }

if ($output -match 'Hermes local one-shot OK') {
    Write-Output 'PASS: Hermes local one-shot responded correctly.'
    exit 0
}

Write-Output 'FAIL: Hermes local test failed.'
if ($output) { Write-Output "OUTPUT:`n$output" }
exit 1
