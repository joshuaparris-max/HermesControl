# Hermes Agent Windows Audit

Date: 2026-05-24
Machine: Josh's Computer 4
Mode: Non-destructive audit only

## System

- Windows: Microsoft Windows 10 Pro Education 10.0.19045, build 19045, 64-bit
- PowerShell: 5.1.19041.7291
- C: free space: 22,201,737,216 bytes, about 20.68 GiB
- C: used space: 227,185,532,928 bytes, about 211.60 GiB

## Tool Availability

- Git: installed, `git version 2.51.0.windows.2`
- Python: installed
  - `python --version`: Python 3.14.0
  - `py --version`: Python 3.14.2
- Node.js: installed, `v24.11.1`
- npm: installed, `11.10.0`
- VS Code CLI: installed, `code` version 1.121.0
- Windows Terminal: not detected by `Get-AppxPackage Microsoft.WindowsTerminal`
- WSL2: installed; default distribution is Ubuntu; default WSL version is 2

## Hermes Existing State

- `%LOCALAPPDATA%\hermes`: not present
- `%USERPROFILE%\.hermes`: not present
- `hermes` on PATH: not detected during audit

## Relevant PATH Entries

- `C:\Python314\Scripts\`
- `C:\Python314\`
- `C:\Python313\Scripts\`
- `C:\Python313\`
- `C:\Program Files\Git\cmd`
- `C:\Program Files\nodejs\`
- `C:\Program Files\GitHub CLI\`
- `C:\Users\joshu_w0zb8cp\AppData\Local\Programs\Microsoft VS Code\bin`
- `C:\Users\joshu_w0zb8cp\AppData\Local\Python\bin`
- VS Code OpenAI extension binary path

## Top-Level C: Folder Snapshot

This was intentionally shallow and avoided aggressive protected-system scanning.

| Path | Approx direct child bytes |
| --- | ---: |
| `C:\DCSPrepPD` | 360,667,991 |
| `C:\Python314` | 9,423,967 |
| `C:\Python313` | 8,623,289 |
| `C:\tmp` | 710,934 |
| `C:\JoshHub-run` | 364,272 |
| `C:\JoshHub-fresh` | 364,216 |
| `C:\JoshHub` | 363,585 |
| `C:\ashfaller` | 135,877 |
| `C:\JoshDashboard` | 22,707 |
| `C:\docs` | 5,813 |

## Current Risk Summary

- Disk space risk: high. Free space is below the requested 30 GB threshold and Hermes may install Python 3.11, Node/browser dependencies, Playwright Chromium, a virtualenv, repo files, and optional messaging/browser packages.
- Install risk: medium. The official installer modifies User PATH and installs dependencies under user-scoped locations, but it still downloads packages and creates a Python environment.
- Windows native beta risk: medium-high. Official docs still mark native Windows as early beta. WSL2 is more battle-tested, but native Windows is preferable here because disk is limited.
- Credential risk: high if setup is rushed. Tokens/API keys must stay in the normal Hermes secret location and must not be copied into this control repo, screenshots, logs, or markdown.
- Auto-start risk: high until manual verification. Do not run `hermes gateway install` or create scheduled tasks until Hermes CLI and gateway behavior are verified manually.

