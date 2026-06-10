<#
DRAFT only: this script documents how to remove the scheduled task created for Hermes gateway.
It is intentionally not executed and does not delete any task automatically.

What it would do:
- remove the task named "Hermes WSL Gateway Runner"
- preserve WSL and Hermes installation

Possible removal command:
  schtasks /Delete /TN "Hermes WSL Gateway Runner" /F

Use this only after a scheduled task has been enabled and you want to clean it up.
#>

Write-Output 'DRAFT: this file does not remove any task by itself.'
