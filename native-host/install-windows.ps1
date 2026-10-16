param(
    [ValidateSet("Firefox", "Chrome")]
    [string]$Browser = "Firefox",
    [string]$ChromiumExtensionId = ""
)

$ErrorActionPreference = "Stop"
$HostScript = (Resolve-Path "$PSScriptRoot\crypticpgp_host.py").Path
$Launcher = "$PSScriptRoot\crypticpgp_host.cmd"
$HostName = "net.sickgaming.crypticpgp"
$Manifest = "$PSScriptRoot\$HostName.$($Browser.ToLower()).json"

if ($Browser -eq "Chrome" -and [string]::IsNullOrWhiteSpace($ChromiumExtensionId)) {
    throw "Chrome installation requires -ChromiumExtensionId."
}

$GpgCommand = Get-Command gpg.exe -ErrorAction SilentlyContinue
$GpgPath = if ($GpgCommand) { $GpgCommand.Source } else { "" }

@"
@echo off
set "CRYPTICPGP_GPG_EXECUTABLE=$GpgPath"
python "$HostScript"
"@ | Set-Content -Path $Launcher -Encoding ASCII

$EscapedLauncher = $Launcher.Replace("\", "\\")
if ($Browser -eq "Firefox") {
    $Template = "$PSScriptRoot\net.sickgaming.crypticpgp.firefox.json.template"
    $RegistryPath = "HKCU:\Software\Mozilla\NativeMessagingHosts\$HostName"
} else {
    $Template = "$PSScriptRoot\net.sickgaming.crypticpgp.chromium.json.template"
    $RegistryPath = "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$HostName"
}

(Get-Content $Template -Raw).
    Replace("__HOST_PATH__", $EscapedLauncher).
    Replace("__CHROMIUM_ID__", $ChromiumExtensionId) |
    Set-Content -Path $Manifest -Encoding UTF8

New-Item -Path $RegistryPath -Force | Out-Null
Set-Item -Path $RegistryPath -Value $Manifest
Write-Host "Installed CrypticPGP native host for $Browser at $Manifest"
