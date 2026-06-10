# Hermes Status Audit

Local audit and dashboard for Josh's Windows + WSL Hermes Agent setup.

- Audit report: `audit-report.md`
- Structured findings: `findings.json`
- Commands run: `commands-run.md`
- Dashboard: `hermes-dashboard`

## Start Dashboard

```powershell
cd C:\HermesControl\hermes-status-audit\hermes-dashboard
npm start
```

Then open: http://127.0.0.1:3838

Safety rules: localhost only, no arbitrary browser-supplied shell commands, no secret values displayed.
