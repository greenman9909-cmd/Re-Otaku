# Emulator screenshot into qa/<name>.png (pull, not "exec-out >": PowerShell 5.1 corrupts binary redirects).
param([string]$name)
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb shell screencap -p /sdcard/s.png
& $adb pull /sdcard/s.png "$(Split-Path -Parent $PSScriptRoot)\qa\$name.png" | Out-Null
"saved qa/$name.png"
