# Hermes WSL Runner Troubleshooting

## hermes: command not found
1. Confirm WSL can start:
   ```powershell
   wsl.exe -e bash -lc "echo OK"
   ```
2. Confirm `hermes` is on the WSL path:
   ```powershell
   wsl.exe -e bash -lc "source ~/.bashrc >/dev/null 2>&1; which hermes; hermes --version"
   ```
3. If `hermes` is missing, install it inside WSL under `/home/joshu/` or fix the user shell path.
4. Ensure `~/.bashrc` or the WSL shell startup does not fail before the path is set.

## WSL not starting
1. Restart WSL from Windows if it is stuck:
   ```powershell
   wsl.exe --shutdown
   ```
2. Start a simple WSL shell to confirm:
   ```powershell
   wsl.exe -e bash -lc "echo WSL started"
   ```
3. If WSL still fails, check Windows Event Viewer and WSL logs.

## gateway hangs
1. Check the latest gateway log in `C:\HermesControl\hermes-wsl-runner\logs\`.
2. Run `test-hermes-local.ps1` first to verify the CLI itself responds.
3. If the gateway stays running but does not progress, stop it and rerun with a clean WSL session.
4. Look for environment errors, missing config, or a blocked network call in the log.

## Discord not responding
1. Confirm Discord bot/gateway configuration separately; this runner only starts Hermes.
2. Check the Hermes gateway log for Discord connection errors.
3. Verify network access from WSL to Discord endpoints.
4. Do not add tokens or credentials to these scripts.

## missing sudo password
1. The gateway runner should not require `sudo`.
2. If WSL or Hermes prompts for sudo, avoid entering credentials in automation until the requirement is understood.
3. Fix the underlying WSL configuration or run the command manually first.

## apt/dpkg interrupted
1. If WSL package management is blocked, fix it inside WSL:
   ```bash
   sudo dpkg --configure -a
   sudo apt-get install -f
   ```
2. Do not run package installs from these runner scripts.
3. Restart WSL after repair.

## logs not appearing
1. Confirm the `logs` directory exists:
   `C:\HermesControl\hermes-wsl-runner\logs`
2. Confirm `start-hermes-gateway.ps1` created the directory before starting.
3. If the script failed before logging, inspect the PowerShell output for the failure reason.

## WSL consuming too much RAM
1. Limit WSL memory in `wsl.conf` if needed, but do not modify it from these scripts.
2. Stop unused WSL processes:
   ```powershell
   wsl.exe --shutdown
   ```
3. Restart WSL and run only the needed Hermes commands.
4. Monitor WSL resource usage in Windows Task Manager under `vmmem`.
