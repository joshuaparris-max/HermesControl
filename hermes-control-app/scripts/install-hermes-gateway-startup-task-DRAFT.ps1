<#
DRAFT: this PowerShell script would create a Windows Scheduled Task for Hermes gateway startup.
It is not executed by the app and does not register the task automatically.

Task details:
- Name: Hermes WSL Gateway Runner
- Trigger: At user logon
- Action: Run start-hermes-gateway.ps1 from the Hermes control app directory
- Execution policy: Bypass for this one command only

To enable this safely later, review the draft and run it manually after Discord is verified.
#>

Write-Output 'DRAFT: this file describes a startup task but does not register it.'
Write-Output 'Review and run manually only after manual Discord checks are complete.'
