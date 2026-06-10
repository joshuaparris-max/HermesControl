Param()

function Redact-SecretLine {
    param([string]$line)
    $pattern = '(?i)\b(token|secret|key|auth|password|api|bearer|client_secret|clientid|credentials|auth_token|access_token|refresh_token)\b[\s:=]+[^\s,;]+'
    return $line -replace $pattern, '$1=[REDACTED]'
}

$commands = @(
    @{ Name = 'hermes status'; Cmd = 'hermes status' }
    @{ Name = 'hermes doctor'; Cmd = 'hermes doctor' }
    @{ Name = 'hermes gateway --help'; Cmd = 'hermes gateway --help' }
)

$results = @()
foreach ($entry in $commands) {
    Write-Output "--- $($entry.Name) ---"
    $wslArgs = @('-e', 'bash', '-lc', "source ~/.bashrc >/dev/null 2>&1; $($entry.Cmd) 2>&1")
    $output = & wsl.exe @wslArgs 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "$($entry.Name) returned exit code $LASTEXITCODE"
    }
    $redacted = $output | ForEach-Object { Redact-SecretLine $_ }
    if ($redacted) { $redacted | ForEach-Object { Write-Output $_ } }
    else { Write-Output '<no output>' }
    $results += [PSCustomObject]@{
        Command = $entry.Name
        ExitCode = $LASTEXITCODE
        OutputLines = ($redacted | Measure-Object -Line).Lines
    }
    Write-Output ''
}

Write-Output '--- Hermes health summary ---'
foreach ($result in $results) {
    Write-Output "[$($result.ExitCode)] $($result.Command) => $($result.OutputLines) output lines"
}

$failure = $results | Where-Object { $_.ExitCode -ne 0 }
if ($failure) {
    Write-Warning 'One or more Hermes checks returned non-zero exit codes. Review output above.'
    exit 1
}

Write-Output 'Hermes status summary completed successfully.'
exit 0
