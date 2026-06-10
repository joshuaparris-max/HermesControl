param(
    [switch]$ConfirmCleanup
)

$ErrorActionPreference = "Stop"

function Format-Bytes {
    param([Int64]$Bytes)
    if ($Bytes -ge 1GB) { return ("{0:N2} GiB" -f ($Bytes / 1GB)) }
    if ($Bytes -ge 1MB) { return ("{0:N2} MiB" -f ($Bytes / 1MB)) }
    if ($Bytes -ge 1KB) { return ("{0:N2} KiB" -f ($Bytes / 1KB)) }
    return "$Bytes bytes"
}

function Get-FolderSize {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return 0 }
    try {
        $sum = (Get-ChildItem -LiteralPath $Path -Force -Recurse -ErrorAction SilentlyContinue |
            Measure-Object -Property Length -Sum).Sum
        if ($null -eq $sum) { return 0 }
        return [Int64]$sum
    } catch {
        return 0
    }
}

function Remove-Children {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return }
    Get-ChildItem -LiteralPath $Path -Force -ErrorAction SilentlyContinue | ForEach-Object {
        Remove-Item -LiteralPath $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
    }
}

$candidates = @(
    [PSCustomObject]@{ Name = "User temp"; Path = $env:TEMP; Type = "children" },
    [PSCustomObject]@{ Name = "Windows temp"; Path = "C:\Windows\Temp"; Type = "children" },
    [PSCustomObject]@{ Name = "npm cache"; Path = "$env:LOCALAPPDATA\npm-cache"; Type = "children" },
    [PSCustomObject]@{ Name = "pip cache"; Path = "$env:LOCALAPPDATA\pip\Cache"; Type = "children" },
    [PSCustomObject]@{ Name = "Yarn cache"; Path = "$env:LOCALAPPDATA\Yarn\Cache"; Type = "children" },
    [PSCustomObject]@{ Name = "pnpm store"; Path = "$env:LOCALAPPDATA\pnpm\store"; Type = "children" }
)

$blockedFragments = @(
    "\Desktop",
    "\Documents",
    "\Downloads",
    "\Pictures",
    "\Videos",
    "\OneDrive",
    "\GitHub",
    "\JoshHub",
    "\source",
    "\repos"
)

Write-Host "Hermes safe cleanup plan"
Write-Host "Mode: $(if ($ConfirmCleanup) { 'CONFIRMED CLEANUP' } else { 'DRY RUN' })"
Write-Host ""

$total = 0
foreach ($candidate in $candidates) {
    $path = [Environment]::ExpandEnvironmentVariables($candidate.Path)
    $blocked = $false
    foreach ($fragment in $blockedFragments) {
        if ($path -like "*$fragment*") { $blocked = $true }
    }

    $bytes = Get-FolderSize -Path $path
    $total += $bytes

    [PSCustomObject]@{
        Name = $candidate.Name
        Path = $path
        Estimate = Format-Bytes -Bytes $bytes
        Action = if ($blocked) { "Blocked" } elseif ($ConfirmCleanup) { "Clean children" } else { "Would clean children" }
    } | Format-List

    if ($ConfirmCleanup -and -not $blocked -and $bytes -gt 0) {
        Remove-Children -Path $path
    }
}

Write-Host "Estimated maximum reclaimable before cleanup: $(Format-Bytes -Bytes $total)"

if (-not $ConfirmCleanup) {
    Write-Host ""
    Write-Host "Dry run only. Nothing was deleted."
    Write-Host "To clean only the listed temp/package-cache locations, rerun with -ConfirmCleanup."
    exit 0
}

Write-Host ""
Write-Host "Cleanup command finished. Review free disk space before installing Hermes."

