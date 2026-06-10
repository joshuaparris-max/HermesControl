# Hermes Control

This folder is the local control and audit workspace for installing NousResearch Hermes Agent on Josh's Computer 4.

## Current Status

- Hermes installed: no
- Hermes CLI verified: no
- Gateway verified: no
- Control Center built: not yet
- Cleanup run: no
- Installer downloaded for inspection: yes, `C:\HermesControl\scripts\install-hermes.ps1`

## Safety Rules In Force

- Do not delete personal files.
- Do not clean project folders automatically.
- Do not run the Hermes installer without Josh's approval.
- Do not enter or expose credentials in reports, logs, screenshots, source code, or markdown.
- Do not enable gateway auto-start until Hermes has been manually verified.

## Current Recommendation

C: has about 20.68 GiB free, below the 30 GB threshold. The safest next move is to let Josh decide between:

1. Run the dry-run cleanup script and review candidate cleanup.
2. Approve a limited safe temp/package-cache cleanup.
3. Proceed with native Windows Hermes install anyway using `-SkipSetup`.

## Files

- `audit.md`: non-destructive system audit
- `cleanup-report.md`: cleanup candidates and policy
- `install-log.md`: official Hermes install summary and installer inspection notes
- `safe-cleanup-plan.ps1`: dry-run-first cleanup helper
- `scripts\install-hermes.ps1`: downloaded official installer, not executed

## Commands

Dry-run cleanup report:

```powershell
powershell -ExecutionPolicy Bypass -File C:\HermesControl\safe-cleanup-plan.ps1
```

Approved cleanup only:

```powershell
powershell -ExecutionPolicy Bypass -File C:\HermesControl\safe-cleanup-plan.ps1 -ConfirmCleanup
```

Approved Hermes install only:

```powershell
powershell -ExecutionPolicy Bypass -File C:\HermesControl\scripts\install-hermes.ps1 -SkipSetup
```

