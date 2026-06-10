# Hermes WSL Runner

This folder contains independent startup and test scripts for running Hermes inside WSL from Windows.

Files:
- `start-hermes-gateway.ps1` — launch Hermes gateway inside WSL and capture logs.
- `stop-hermes-gateway.ps1` — stop Hermes gateway by terminating matching WSL processes safely.
- `test-hermes-local.ps1` — verify Hermes responds locally with a one-shot command.
- `test-hermes-status.ps1` — check Hermes status, doctor, and gateway help through WSL.
- `install-windows-startup-task-DRAFT.ps1` — draft plan for a Windows logon scheduled task.
- `remove-windows-startup-task-DRAFT.ps1` — draft removal plan for that scheduled task.
- `gateway-runner-plan.md` — design and safety plan for the gateway runner.
- `troubleshooting.md` — common fixes for WSL/Hermes startup and runtime issues.

Notes:
- This system is intentionally separate from `C:\HermesControl\hermes-status-audit`.
- No scheduled task will be registered by these scripts.
- No Hermes config or secrets are read or exposed.
