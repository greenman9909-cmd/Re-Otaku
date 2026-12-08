# Generated QA footage (no third-party video, no local host, no private media).
# Run once to regenerate small HLS assets: & .\tools\create-mobile-demo.ps1
$ErrorActionPreference = 'Stop'
$ffmpeg = (Get-Command ffmpeg -ErrorAction Stop).Source
$root = Join-Path (Split-Path $PSScriptRoot -Parent) 'android\app\src\debug\assets\site\demo-media'
foreach ($language in @('sub', 'dub')) {
  $frequency = if ($language -eq 'sub') { 440 } else { 660 }
  foreach ($quality in @(@{ name='360'; width=640; height=360; bitrate='340k' }, @{ name='240'; width=426; height=240; bitrate='165k' })) {
    $folder = Join-Path $root "$language\$($quality.name)"
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    $scale = "scale=$($quality.width):$($quality.height)"
    & $ffmpeg -hide_banner -loglevel error -y -f lavfi -i 'testsrc2=size=640x360:rate=24' -f lavfi -i "sine=frequency=$($frequency):sample_rate=44100" -t 20 -vf $scale -c:v libx264 -preset ultrafast -pix_fmt yuv420p -b:v $quality.bitrate -g 48 -keyint_min 48 -sc_threshold 0 -c:a aac -b:a 40k -hls_time 4 -hls_list_size 0 -hls_playlist_type vod -hls_flags independent_segments -hls_segment_filename (Join-Path $folder 's%03d.ts') (Join-Path $folder 'index.m3u8')
    if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed for $language $($quality.name)" }
  }
  @'
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=260000,RESOLUTION=426x240
240/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=600000,RESOLUTION=640x360
360/index.m3u8
'@ | Set-Content -Path (Join-Path $root "$language\master.m3u8") -Encoding ascii
}
@'
WEBVTT

00:00:01.000 --> 00:00:05.000
RE:OTAKU — prueba de subtítulos en español.

00:00:07.000 --> 00:00:13.000
Vídeo generado y almacenado dentro de la aplicación.

00:00:14.000 --> 00:00:19.000
Prueba de sincronización, saltos y calidad.
'@ | Set-Content -Path (Join-Path $root 'spanish.vtt') -Encoding utf8
@'
WEBVTT

00:00:01.000 --> 00:00:05.000
RE:OTAKU — English subtitle test.

00:00:07.000 --> 00:00:13.000
Generated video bundled inside the Android application.

00:00:14.000 --> 00:00:19.000
Test subtitles, seeking, and quality switching.
'@ | Set-Content -Path (Join-Path $root 'english.vtt') -Encoding utf8
Write-Output "Generated on-device HLS sample: $root"
Get-ChildItem $root -File -Recurse | Measure-Object Length -Sum | ForEach-Object { "Media bytes: $($_.Sum)" }
