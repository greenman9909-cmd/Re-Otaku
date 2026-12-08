# Build once through Gradle, install the selected QA package, and expose its WebView.
param(
    [string]$AppId = "com.reotaku.latestqa",
    [int]$DevToolsPort = 9333,
    [switch]$RustMedia,
    [string]$FrontendCapture
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$adb = if (Test-Path "$env:LOCALAPPDATA/Android/Sdk/platform-tools/adb.exe") {
    "$env:LOCALAPPDATA/Android/Sdk/platform-tools/adb.exe"
} else { (Get-Command adb).Source }

$jdk = "C:/Program Files/Microsoft/jdk-21.0.12.101-hotspot"
if (Test-Path "$jdk/bin/java.exe") { $env:JAVA_HOME = $jdk }

Push-Location (Join-Path $root "android")
try {
    $gradleArgs = @("-PappId=$AppId")
    if ($PSBoundParameters.ContainsKey("RustMedia")) { $gradleArgs += "-PrustMedia=$($RustMedia.IsPresent)" }
    if ($FrontendCapture) {
        $captureRoot = (Resolve-Path -LiteralPath $FrontendCapture).Path
        $gradleArgs += "-PfrontendCapture=$captureRoot"
    }
    & .\gradlew.bat -q assembleDebug @gradleArgs
    if ($LASTEXITCODE -ne 0) { throw "Gradle failed. The installed app was kept." }
    & $adb install -r app/build/outputs/apk/debug/app-debug.apk
    if ($LASTEXITCODE -ne 0) { throw "APK installation failed." }
    & $adb shell am force-stop $AppId
    & $adb shell am start -S -W -n "$AppId/com.reotaku.app.WebActivity"
    if ($LASTEXITCODE -ne 0) { throw "App launch failed." }
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $appProcess = [string](& $adb shell pidof $AppId)
        if (![string]::IsNullOrWhiteSpace($appProcess)) { break }
        Start-Sleep -Milliseconds 250
    }
    if ([string]::IsNullOrWhiteSpace($appProcess)) { throw "App launch did not leave a running process." }
    & $adb forward "tcp:$DevToolsPort" "localabstract:webview_devtools_remote_$($appProcess.Trim())"
    if ($LASTEXITCODE -ne 0) { throw "WebView forwarding failed." }
} finally {
    Pop-Location
}
