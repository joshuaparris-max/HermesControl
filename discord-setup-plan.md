# Discord Setup Plan

Status: Prepared only. No bot was created and no token was requested.

Official source: https://hermes-agent.nousresearch.com/docs/user-guide/messaging/discord

## Safe Single-Agent Plan

1. Install and verify Hermes locally first.
2. Run `hermes gateway setup` only after Josh is ready to provide a Discord token through the recommended setup flow.
3. Connect one Discord bot.
4. Allow only Josh's Discord user ID at first.
5. Test DMs first, then one server channel.
6. Keep mention-required behavior enabled in server channels.

## Required Discord Setup

- Create a Discord application in the Discord Developer Portal.
- Create the bot user.
- Enable privileged gateway intents:
  - Server Members Intent
  - Message Content Intent
  - Presence Intent is optional unless needed.
- Generate a bot token and store it securely.
- Invite with scopes:
  - `bot`
  - `applications.commands`
- Minimum permissions:
  - View Channels
  - Send Messages
  - Embed Links
  - Attach Files
  - Read Message History
- Recommended additional permissions:
  - Send Messages in Threads
  - Add Reactions

## Hermes Configuration

Recommended guided setup:

```powershell
hermes gateway setup
```

Manual config, if needed, belongs in the Hermes secret file, not this repo:

```text
DISCORD_BOT_TOKEN=...
DISCORD_ALLOWED_USERS=...
```

Never paste the real token into this markdown file, source code, screenshots, commits, or diagnostic bundles.

## Behavior Notes

- DMs respond without an `@mention`.
- Server channels require an `@mention` by default.
- Free-response channels can be configured, but should not be enabled for the first test.
- Hermes supports text, voice messages, file attachments, and slash commands according to the official Discord guide.
- Always configure `DISCORD_ALLOWED_USERS` or `DISCORD_ALLOWED_ROLES`. Without one, the gateway denies all users by default.

## Multi-Agent Risk

Do not test multiple Hermes bots yet. Multi-agent Discord collaboration can burn credits or create noisy loops if bots can see each other's messages, respond in the same thread, or lack explicit mention gates. Keep `DISCORD_THREAD_REQUIRE_MENTION=true` for any later multi-bot test.

