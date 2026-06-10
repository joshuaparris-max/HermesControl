<#
DRAFT only: this script is a plan for what would be required to register a Windows Scheduled Task.
It is intentionally not executed and does not create or modify any scheduled task automatically.

What it would do:
- register a task named "Hermes WSL Gateway Runner"
- run at user logon for the current user
- execute PowerShell with this script folder's `start-hermes-gateway.ps1`
- use a safe logon trigger and explicit path to the script
- avoid storing secrets or editing Hermes configuration

If this were enabled, the command would be something like:
  schtasks /Create /TN "Hermes WSL Gateway Runner" /TR "powershell.exe -NoProfile -ExecutionPolicy Bypass -File \"C:\HermesControl\hermes-wsl-runner\start-hermes-gateway.ps1\"" /SC ONLOGON /RL LIMITED /F

Do not run this draft until Hermes gateway can be tested and Discord is verified.
#>

Write-Output 'DRAFT: review this file before enabling any scheduled task.'
Write-Output 'No changes are made by this script.'
