# Commands Run

Commands were run for diagnostics only. Secret-bearing outputs were redacted before writing files.

## Windows

- `Get-PSDrive C`
- `Get-CimInstance Win32_OperatingSystem`
- `Get-Command wsl.exe`
- `wsl -l -v`
- `Test-Path C:\HermesControl`
- `Test-Path C:\PerformanceTuneup`
- `Test-Path C:\DiskCleanupAudit`
- Targeted `Select-String` under `C:\PerformanceTuneup` for `Hermes|hermes`
- `Get-Command code.cmd`, `Get-Command code.exe`
- `Get-Command node.exe`
- `Get-Command git.exe`
- Targeted process check through `Get-CimInstance Win32_Process`

## WSL

- `wsl.exe -e bash -lc "whoami"`
- `wsl.exe -e bash -lc "pwd"`
- `wsl.exe -e bash -lc "echo $HOME"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; command -v hermes"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes --version"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes status"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes doctor"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes config"`
- `wsl.exe -e bash -lc "ls -la ~/.hermes"`
- `wsl.exe -e bash -lc "ls -la ~/.hermes/logs"`
- `wsl.exe -e bash -lc "ls -la ~/.hermes/cron"`
- `wsl.exe -e bash -lc "ls -la ~/.hermes/sessions"`
- `wsl.exe -e bash -lc "test -f ~/.hermes/config.yaml && echo config.yaml=yes || echo config.yaml=no; test -f ~/.hermes/.env && echo env=yes || echo env=no; test -d ~/.hermes/hermes-agent && echo hermes-agent-dir=yes || echo hermes-agent-dir=no; test -f ~/.hermes/auth.json && echo auth.json=yes || echo auth.json=no"`
- `wsl.exe -e bash -lc "if [ -f ~/.hermes/.env ]; then awk -F= '/^[A-Za-z_][A-Za-z0-9_]*=/{print $1}' ~/.hermes/.env; else echo no-env-file; fi"`
- `wsl.exe -e bash -lc "command -v rg || true; command -v node || true; command -v python3 || true"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes gateway --help"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes gateway status"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes logs --since 1h"`
- `wsl.exe -e bash -lc "if [ -f ~/.hermes/config.yaml ]; then grep -Eini 'discord|gateway|platforms|messaging' ~/.hermes/config.yaml || true; else echo no-config; fi"`
- `wsl.exe -e bash -lc "if [ -f ~/.hermes/.env ]; then awk -F= '/^[A-Za-z_][A-Za-z0-9_]*=/{print $1}' ~/.hermes/.env | grep -Ei 'discord|gateway|platform|messag|bot' || true; else echo no-env-file; fi"`
- `wsl.exe -e bash -lc "ps -eo pid,ppid,comm,args | grep -Ei 'hermes|gateway|discord' | grep -v grep || true"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes -z 'Reply exactly: Hermes local one-shot OK'"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes -z 'Say only HERMES_OK'"`
- `wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes -z 'What is 2 plus 2?'"`
- `wsl.exe -e bash -lc "if [ -d /run/systemd/system ]; then echo systemd=yes; else echo systemd=no; fi; command -v systemctl >/dev/null 2>&1 && echo systemctl=yes || echo systemctl=no"`

## Dashboard Verification

- `npm install`
- `Start-Process node.exe server.js` in `C:\HermesControl\hermes-status-audit\hermes-dashboard`
- `Invoke-RestMethod http://127.0.0.1:3838/api/status`
- `Invoke-RestMethod http://127.0.0.1:3838/api/logs`
- `Invoke-WebRequest http://127.0.0.1:3838/`
