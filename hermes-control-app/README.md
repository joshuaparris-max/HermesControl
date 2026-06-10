# Hermes Control App

A lightweight local control panel for managing Hermes Agent inside WSL from Windows.

## Installation

1. Open PowerShell.
2. Change to the app folder:
   ```powershell
   cd C:\HermesControl\hermes-control-app
   ```
3. Install dependencies:
   ```powershell
   npm install
   ```
4. Start the app:
   ```powershell
   npm start
   ```
5. Open the UI:
   ```text
   http://localhost:8787
   ```

## What this app does

- Checks WSL installation and distro availability.
- Checks whether Hermes CLI is available inside WSL.
- Runs `hermes status` and gateway service checks.
- Runs a safe local Hermes one-shot test.
- Restarts, starts, and stops the `hermes-gateway.service` unit.
- Shows Hermes logs from the last hour.
- Runs `hermes doctor` safely.
- Summarizes config presence without showing secret values.
- Guides manual Discord gateway setup.
- Prepares a draft startup task script without enabling it.

## What this app does NOT do

- It does not execute arbitrary shell commands from the UI.
- It does not expose or print secrets, tokens, or auth files.
- It does not modify Hermes config automatically.
- It does not register a Windows startup task automatically.
- It does not expose the app to LAN or internet.

## API endpoints

- `GET /api/status`
- `POST /api/test/local`
- `POST /api/gateway/restart`
- `POST /api/gateway/stop`
- `POST /api/gateway/start`
- `GET /api/logs`
- `GET /api/doctor`
- `GET /api/config-summary`
- `GET /api/discord/status`
- `GET /api/discord/diagnostics`
- `POST /api/open/setup-gateway-instructions`
- `POST /api/startup/prepare`
- `GET /api/state`

## Safety notes

- The app runs on `localhost:8787` only.
- It uses a fixed allowlist of WSL commands.
- It redacts likely secret strings from output.
- The startup task is created as a draft script only.
- Discord tokens must be entered only in the Hermes WSL setup flow.

## Troubleshooting

- If the UI does not load, confirm the backend is running and listening on `http://localhost:8787`.
- If WSL commands fail, verify WSL is installed and the Ubuntu distro can launch.
- If Hermes CLI is not found, confirm `hermes` works in WSL under user `joshu`.
- If the gateway service is not active, use the app buttons or manual WSL commands.
- To inspect app logs, look in `C:\HermesControl\hermes-control-app\logs`.
