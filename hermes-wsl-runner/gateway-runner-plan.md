# Hermes Gateway Runner Plan

## Current goal
Prepare a safe, independent startup system for running Hermes inside WSL from Windows.
This package is separate from the ongoing Hermes audit and dashboard work in `C:\HermesControl\hermes-status-audit`.
The first goal is validation: prove Hermes responds locally, then start and stop the gateway manually.

## How Hermes is installed in WSL
- Hermes is installed inside WSL under the user `joshu`.
- Expected WSL path is `/home/joshu/.hermes/`.
- The launcher scripts use `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; ..."` so the WSL environment is initialized before Hermes executes.
- No Hermes configuration or secrets are modified by these scripts.

## How to test local Hermes
Use the local test script to confirm Hermes responds inside WSL:

```powershell
C:\HermesControl\hermes-wsl-runner\test-hermes-local.ps1
```

This runs:

```bash
source ~/.bashrc >/dev/null 2>&1; hermes -z 'Reply exactly: Hermes local one-shot OK'
```

A successful result verifies the Hermes CLI is functional inside WSL.

## How to start the gateway manually
Run the gateway launcher from Windows:

```powershell
C:\HermesControl\hermes-wsl-runner\start-hermes-gateway.ps1
```

This command:
- starts WSL if needed
- sources `~/.bashrc` silently
- runs `hermes gateway`
- writes logs to `C:\HermesControl\hermes-wsl-runner\logs\gateway-YYYYMMDD-HHMMSS.log`

## How to stop the gateway
Run the stop script:

```powershell
C:\HermesControl\hermes-wsl-runner\stop-hermes-gateway.ps1
```

It attempts to stop only processes matching `hermes gateway` inside WSL.
A fallback comment explains `wsl --shutdown`, but it is not run automatically.

## How to later enable Windows auto-start
The draft install script documents how to create a scheduled task for logon.
Do not enable auto-start until the gateway can be started manually and Hermes/Discord are verified.

The draft removal script documents how to delete that same task later.

## Risks and limitations
- The gateway runner does not validate Discord configuration or tokens.
- If Hermes is not configured correctly, startup may succeed but the gateway may still fail to connect.
- The scripts assume WSL can start and the `hermes` CLI is on the WSL path.
- Output is logged, but the scripts do not manage log rotation.
- Auto-start depends on safe manual validation first.

## Why not enable auto-start yet
- Discord connectivity and gateway behavior are not confirmed.
- Auto-start before validation may hide startup failures or create repeated failed attempts.
- Hermes may require interactive setup or extra WSL environment fixes.
- Keep the first step manual so audit/dashboard work can complete safely.
