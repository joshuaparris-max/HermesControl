# Gateway Independence Plan

## Current Gateway State

- Gateway configured: true
- Gateway running: true
- Discord configured: true
- Discord connected/responding: unknown until a real Discord message/reply is observed

## `hermes gateway install` Availability

Available according to `hermes gateway --help`: true

## WSL Systemd

WSL systemd enabled: true

## Windows Task Scheduler

If WSL systemd is not enabled or `hermes gateway install` is not reliable on this Windows 10 setup, use Windows Task Scheduler to launch WSL and Hermes gateway at logon/boot.

Draft only, not run:

```powershell
schtasks /Create /TN "Hermes Gateway" /SC ONLOGON /TR "wsl.exe -e bash -lc 'source ~/.bashrc >/dev/null 2>&1; hermes gateway'" /RL LIMITED
```

## Recommended Fastest Independent Setup

1. Confirm local one-shot works: `hermes -z 'Say only HERMES_OK'`
2. Run `hermes setup gateway` only if gateway setup needs to be redone
3. Run `hermes gateway`
4. Confirm Discord connection/responding in logs after sending the bot a real test message
5. Then install gateway service or Windows scheduled task
