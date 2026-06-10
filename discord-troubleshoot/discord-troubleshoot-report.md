# Hermes Discord Troubleshooting Report

Generated: 2026-05-24

## Executive Summary

Hermes is working locally and the WSL systemd gateway is running. Discord is connected as `Heremessss#5877`. The logs show Josh's Discord message was received, the agent generated a 57-character response, and Hermes attempted to send that response.

The likely reason Josh did not visibly see the reply is Discord thread routing. Hermes was configured with `discord.auto_thread: true`, and the recent target list shows the likely reply location as a thread/topic target:

`Whispering-Wilds Dev Studio / #general / Hello / topic 1508048434735874068`

I changed only this setting:

- `discord.auto_thread: true` -> `discord.auto_thread: false`

Then I restarted the existing `hermes-gateway.service`. I did not create a duplicate service.

## Phase 1 - Gateway State

- Gateway service: `hermes-gateway.service`
- Gateway running: yes
- Service manager: WSL systemd user service
- Discord connected: yes
- Bot identity in logs: `Heremessss#5877`
- Local Hermes health: local tests already passed; status/doctor ran during audit

Evidence files:

- `raw-service-status.txt`
- `raw-hermes-status.txt`
- `raw-hermes-doctor.txt`
- `raw-hermes-logs-30m-tail.txt`
- `raw-journal-30m-tail.txt`

## Phase 2 - Discord Config Shape

Safe config inspection found:

- Discord platform block exists
- `require_mention: true`
- `allowed_channels: ''`
- `free_response_channels: ''`
- `auto_thread` was enabled before the fix
- `thread_require_mention: false`
- `history_backfill: true`
- WhatsApp is also enabled/configured and starts with gateway

`.env` inspection captured variable names only. Discord-related variable names exist, including bot token, allowed users, and home channel names, but no values were printed here.

## Phase 3 - Where The Reply Went

Recent logs showed:

- Inbound Discord message detected: yes
- Message author evidence: `joshualparris`
- Message text evidence: `Hello`
- Session ID: `20260524_200608_72168101`
- Agent response generated: yes
- Response length: 57 characters
- Send attempted: yes
- Likely reply chat/thread/channel ID: `1508048434735874068`

Important log evidence:

```text
conversation turn: session=20260524_200608_72168101 model=stepfun/step-3.5-flash provider=nous platform=discord history=0 msg='[joshualparris] Hello'
response ready: platform=discord chat=1508048434735874068 time=15.5s api_calls=1 response=57 chars
[Discord] Sending response (57 chars) to 1508048434735874068
```

The `hermes send --list discord` target list also showed that ID as a thread/topic-style destination under `#general / Hello / topic`.

## Phase 4 - Permissions And Intents

No recent logs showed:

- `Forbidden`
- `Missing Access`
- `Missing Permissions`
- `HTTPException` tied to sending
- channel allowlist rejection
- not-authorized rejection
- message-content intent failure for Josh's test message

Because Hermes did receive the message content and generated a response, Message Content Intent appears to be working at least for this test path.

If replies still do not appear after the thread-routing fix, Josh should check these in Discord Developer Portal and server role permissions:

- Message Content Intent: enabled
- View Channel
- Send Messages
- Send Messages in Threads
- Read Message History
- Use Slash Commands
- Create Public Threads, only if thread mode is re-enabled
- Create Private Threads, only if private thread mode is used
- Embed Links, only if Hermes responses include embeds

Server Members Intent and Presence Intent are not indicated by the current logs as required for this issue.

## Phase 5 - Safe Send Test

`hermes send --help` exists and supports Discord targets. `hermes send --list discord` showed clear targets.

I sent exactly one labelled visibility test message to the likely thread target:

```text
Hermes Discord visibility test from Josh's local setup.
```

Command result: `sent`

No secrets were printed. No Discord tokens were regenerated.

## Fix Applied

Applied a narrow config change with a backup:

- Backup created in `~/.hermes/config.yaml.bak-discord-thread-*`
- Changed `discord.auto_thread` from `true` to `false`
- Restarted existing service: `systemctl --user restart hermes-gateway.service`
- Confirmed service active after restart

This should make future Hermes replies more visible in the main Discord channel instead of placing them in a thread/topic Josh may not be viewing.

## Dashboard Update

Updated `C:\HermesControl\hermes-status-audit\hermes-dashboard`.

Discord Verification now shows separate statuses:

- Discord connected
- Inbound Discord message detected
- Agent response generated
- Discord send attempted
- Discord send error detected
- Visible reply confirmed by user
- Likely reply location

The dashboard includes a manual checkbox for visible reply confirmation.

## Current Assessment

- Is Hermes working locally? yes
- Is Discord connected? yes
- Did Hermes receive Josh's message? yes
- Did Hermes generate a response? yes
- Did Hermes attempt to send? yes
- Did Hermes show a send failure? no current send failure detected
- Why Josh likely did not see it: reply was likely routed to a Discord thread/topic because `discord.auto_thread` was enabled
- Fix applied: disabled Discord auto-threading and restarted the existing gateway service

## Exact Next Manual Discord Check

1. In Discord, go to the server/channel where Josh sent `Hello`.
2. Check whether there is a thread attached to that `Hello` message or a thread/topic with ID `1508048434735874068`.
3. Send a new message in the main channel, preferably mentioning the bot if required:

```text
@Heremessss hello after thread fix
```

4. Watch WSL logs:

```powershell
wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; hermes logs -f"
```

5. In the dashboard, press `Check recent Discord logs`.
6. If the reply is visible, tick `Visible reply confirmed by user`.

## Rollback If Needed

If Josh prefers thread replies, restore the backup or set:

```yaml
discord:
  auto_thread: true
```

Then restart:

```powershell
wsl.exe -e bash -lc "systemctl --user restart hermes-gateway.service"
```
