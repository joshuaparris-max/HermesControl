# Cleanup Report

Date: 2026-05-24
Mode: Non-destructive estimates only

## Disk Threshold Result

C: has about 20.68 GiB free, which is below the 30 GB threshold. No cleanup was run.

## Likely Safe Cleanup Candidates

These are candidates only. Do not delete without Josh's explicit approval.

| Candidate | Estimated size | Notes |
| --- | ---: | --- |
| User temp, short path | 1,009,875,089 bytes | `C:\Users\JOSHU_~1\AppData\Local\Temp`; same target as full user temp path |
| User temp, full path | 1,009,875,089 bytes | `C:\Users\joshu_w0zb8cp\AppData\Local\Temp` |
| Windows temp | 0 bytes | `C:\Windows\Temp` estimate from accessible files |
| Recycle Bin | 0 bytes | COM shell estimate |
| npm cache | 1,991,145,809 bytes | `C:\Users\joshu_w0zb8cp\AppData\Local\npm-cache` |
| pip cache | 730,416,799 bytes | `C:\Users\joshu_w0zb8cp\AppData\Local\pip\Cache` |
| Yarn cache | 701,725,704 bytes | `C:\Users\joshu_w0zb8cp\AppData\Local\Yarn\Cache` |
| pnpm store | 480,073,534 bytes | `C:\Users\joshu_w0zb8cp\AppData\Local\pnpm\store` |

## Project Cache Candidates To List Only

These are inside project folders and are not cleaned by the safe cleanup script.

| Candidate | Estimated size |
| --- | ---: |
| `C:\JoshHub\node_modules` | 509,754,422 bytes |
| `C:\JoshHub-fresh\node_modules` | 509,754,800 bytes |
| `C:\JoshHub-run\node_modules` | 509,754,422 bytes |
| `C:\JoshHub-fresh\.next\cache` | 182,743 bytes |

## Cleanup Policy

- No Downloads cleanup.
- No Documents, Desktop, Pictures, Videos, OneDrive, GitHub repos, JoshHub folders, project folders, or user-created folders.
- No `node_modules` deletion by script.
- No `.next`, build, or project cache deletion by script.
- Script defaults to dry-run mode.
- Real cleanup requires `-ConfirmCleanup`.


## Approved Cleanup Run

- Command: `powershell -ExecutionPolicy Bypass -File C:\HermesControl\safe-cleanup-plan.ps1 -ConfirmCleanup`
- Pre-cleanup C: free space: 21,827,129,344 bytes, about 20.33 GiB
- Post-cleanup C: free space: 26,364,481,536 bytes, about 24.56 GiB
- Approximate reclaimed space: 4,537,352,192 bytes, about 4.22 GiB
- Categories cleaned: user temp, Windows temp, npm cache, pip cache, Yarn cache, pnpm store
- Personal files, games, ISOs, OneDrive files, Documents, Downloads, Desktop, WSL, repos, JoshHub folders, and project folders were not targeted by the cleanup script.

Note: The cleanup command reached the tool timeout after about five minutes, but subsequent disk measurement shows the approved cache/temp cleanup reclaimed space. Remaining category sizes were checked afterward.
