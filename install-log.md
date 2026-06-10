# Hermes Agent Install Log

Date: 2026-05-24
Status: Prepared only. Installer has not been executed.

## Official Sources Checked

- GitHub repository: https://github.com/NousResearch/hermes-agent
- Installation docs: https://hermes-agent.nousresearch.com/docs/getting-started/installation
- Windows native guide: https://hermes-agent.nousresearch.com/docs/user-guide/windows-native
- Discord guide: https://hermes-agent.nousresearch.com/docs/user-guide/messaging/discord

## Current Official Windows Install Command

```powershell
iex (irm https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.ps1)
```

For this machine, do not run the remote execution form. Use the downloaded local script after approval:

```powershell
powershell -ExecutionPolicy Bypass -File C:\HermesControl\scripts\install-hermes.ps1 -SkipSetup
```

`-SkipSetup` is recommended for the first pass so provider/API-key setup is handled separately and not mixed into installer output.

## Official Windows Notes Summary

- Native Windows support is still documented as early beta.
- WSL2 remains the more battle-tested Windows route, but native Windows is appropriate to try first because disk space is limited.
- The installer handles `uv`, Python 3.11, Node.js 22, ripgrep, ffmpeg, PortableGit when needed, repo clone, virtualenv creation, Python dependencies, Node/browser dependencies, PATH setup, and first-run setup unless skipped.
- Native Windows supports CLI, gateway, cron scheduler, browser tool, and MCP servers.
- The embedded browser dashboard chat terminal pane is documented as WSL2-only because it needs a POSIX PTY. The rest of the dashboard is documented as native-capable.

## Paths

- Install/infrastructure path: `%LOCALAPPDATA%\hermes`
- Repo and venv: `%LOCALAPPDATA%\hermes\hermes-agent`
- Portable Git, if provisioned: `%LOCALAPPDATA%\hermes\git`
- Portable Node, if provisioned: `%LOCALAPPDATA%\hermes\node`
- Shim/bin path: `%LOCALAPPDATA%\hermes\bin`
- User config/data/logs: `%USERPROFILE%\.hermes`

## Basic Commands From Docs

```powershell
hermes
hermes chat
hermes model
hermes tools
hermes config set
hermes gateway
hermes setup
```

Gateway management after manual verification:

```powershell
hermes gateway status
hermes gateway start
hermes gateway stop
hermes gateway restart
hermes gateway install
hermes gateway uninstall
```

Do not run `hermes gateway install` yet.

## Uninstall / Reverse

Clean uninstall:

```powershell
hermes uninstall
```

The official Windows guide says this removes scheduled-task/startup entries, the shim, the repo install, and User PATH changes, while leaving `%USERPROFILE%\.hermes` intact.

Full data removal is intentionally not approved here:

```powershell
hermes uninstall
Remove-Item -Recurse -Force "$env:USERPROFILE\.hermes"
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\hermes"
```

## Installer Download

- Source URL: https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.ps1
- Local file: `C:\HermesControl\scripts\install-hermes.ps1`
- Size: 107,616 bytes
- Downloaded: 2026-05-24

## Installer Inspection Notes

The script was inspected but not executed.

Observed expected behavior:

- Downloads/installs `uv` from Astral's installer.
- Uses Python 3.11 through `uv`.
- Uses existing Git when available, otherwise downloads Git for Windows PortableGit.
- Uses Node.js if present or installs a portable Node under `%LOCALAPPDATA%\hermes\node`.
- Clones/downloads `NousResearch/hermes-agent`.
- Creates a virtualenv and installs dependencies.
- Adds Hermes-related paths/env vars at User scope.
- Creates Hermes config/data directories.

Scoped delete behavior observed:

- Temporary log files.
- Temporary zip/extract folders.
- `%LOCALAPPDATA%\hermes\git` when replacing a bad portable Git install.
- `%LOCALAPPDATA%\hermes\node` in a failed portable Node path.
- `%LOCALAPPDATA%\hermes\hermes-agent` when replacing an invalid/partial Hermes install.
- `venv` inside the Hermes install directory.

No obvious script path was found that deletes personal folders such as Desktop, Documents, Downloads, Pictures, Videos, OneDrive, GitHub repos, JoshHub folders, or arbitrary projects.

Important safety note:

- The default installer runs `hermes setup` unless `-SkipSetup` is passed.
- If messaging tokens already exist in Hermes `.env`, the installer can offer to start the gateway. No `.hermes` folder currently exists, so that path is unlikely on this machine, but `-SkipSetup` still keeps first install cleaner.

## Approval Needed

Before running installer:

1. Josh approves running `C:\HermesControl\scripts\install-hermes.ps1 -SkipSetup`.
2. Confirm acceptable disk risk with current C: free space below 30 GB, or run approved cleanup first.
3. Do not enter API keys/tokens during install.

