# Hermes Status Audit

Generated: 2026-05-24T19:49:00.8838590+10:00

## 1. Executive Summary

- WSL installed: true
- WSL distro running during initial `wsl -l -v`: false
- Hermes found: true
- Hermes install path: `/home/joshu/.local/bin/hermes`
- Hermes CLI works: true
- Local one-shot works: true
- Gateway configured: true
- Gateway running: true
- Discord configured: true
- Discord connected/responding: unknown

## 2. Hermes Install Location

Hermes CLI path reported by WSL: `/home/joshu/.local/bin/hermes`

Expected home directory `~/.hermes`: true
Config exists: true
`.env` exists: true. Only variable names were captured in `raw-hermes-env-vars.txt`.
`auth.json` exists: true. Contents were not read.

## 3. Whether Hermes CLI Works

CLI works: true
`hermes status` works: true
`hermes doctor` works: true

## 4. Whether Local One-Shot Works

Local one-shot works: true

The original strict test returned `Reply`, which appears to have been a prompt-obedience issue. The improved test `hermes -z 'Say only HERMES_OK'` returned `HERMES_OK`, and the diagnostic math test returned `2 + 2 = 4`.

Improved test outputs are saved in `raw-hermes-oneshot-hok.txt` and `raw-hermes-math-test.txt`.

## 5. Whether Gateway Appears Configured

Gateway configured: true
Gateway running: true
`hermes gateway install` available: true

## 6. Whether Discord Appears Configured

Discord configured: true

Discord-related `.env` variable names were captured without values in `raw-env-discord-vars.txt`.

## 7. Whether Discord Appears Connected/Responding

Discord connected/responding: unknown

Do not treat Discord as proven responding until recent logs show message receive/send activity after a real Discord test message, or Josh confirms the bot replied. No Discord message was sent automatically.

## 8. Current Blockers

- Discord responding is not proven until recent logs show message receive/send activity or Josh confirms the bot replied.

## 9. Exact Next Commands For Josh

- In WSL, run: `hermes logs -f`
- In Discord, send the Hermes bot a test message such as `hello` or `@HermesBot hello`
- In the dashboard, press `Check recent Discord logs`
- After Discord reply is proven, install a persistent gateway service or Windows scheduled task.

## 10. Recommended Architecture For This PC

Run Hermes inside WSL/Ubuntu as the source of truth. Keep this Windows dashboard as a localhost-only observer/controller with fixed diagnostic commands. Once local one-shot and Discord gateway are confirmed, make the gateway independent using either `hermes gateway install` if supported and compatible with WSL systemd, or a Windows Task Scheduler entry that starts WSL and launches `hermes gateway` at logon/boot.

## Supporting Files

- `findings.json`: structured status
- `commands-run.md`: exact commands executed
- `raw-*.txt`: redacted command output
- `gateway-independence-plan.md`: persistence plan
