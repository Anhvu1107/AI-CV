$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 5177
$Url = "http://127.0.0.1:$Port"

Set-Location -LiteralPath $Root

try {
  $existing = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
} catch {
  $existing = $null
}

if (-not $existing) {
  Start-Process -FilePath "node" -ArgumentList @("server.mjs", "--port", "$Port") -WorkingDirectory $Root -WindowStyle Hidden
  Start-Sleep -Seconds 1
}

Start-Process $Url
Write-Host "First $5 Microservice OS is running at $Url"
