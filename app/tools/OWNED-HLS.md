# Run your own RE:OTAKU HLS origin

Use the packager with media you own or are authorized to stream. Install Python 3 and put FFmpeg and FFprobe on your PATH.

```powershell
python package-hls.py "episode.mp4" "publish/20/13/sub" --preset fast --segment 4 --subtitle es "spanish.srt"
```

The encoder writes H.264 and stereo AAC into independent fragmented MP4 segments. It creates 360p, 720p, and up to 1080p renditions where source resolution permits, along with a master playlist and a source.json file. Pass additional --subtitle LANG FILE arguments for additional WebVTT tracks. Omit --subtitle when you have none. Pick a new folder for each episode and audio version. Use dub as the folder name for dubbed audio.

Serve the publish directory on your HTTPS web server or storage origin. Preserve its folder structure. Set the origin to allow GET requests from https://reotaku.com via Access-Control-Allow-Origin. Serve .m3u8 as application/vnd.apple.mpegurl, .m4s as video/iso.segment, .mp4 as video/mp4, .vtt as text/vtt, and .json as application/json. Cache versioned media segments for longer and use a short lifetime for source.json and playlists if you update them in place.

In RE:OTAKU, open **Settings → Playback → Servidor HLS propio** and enter your template.

```text
https://media.example.com/{anilist}/{episode}/{lang}/source.json
```

The example path maps AniList title 20, episode 13, original audio to 20/13/sub/source.json. The Android app tries this origin first and uses the built-in HLS source when it is unavailable. Enable **Solo mi servidor** to use only your configured origin. Both sources use RE:OTAKU's player. Direct master.m3u8 templates also work.

For a new encode, start with preset fast and four-second segments. Use veryfast to reduce encoding time or medium for better compression efficiency. Playback startup depends on the client, network and server. The app records time to the first frame in milliseconds in the player element’s data-playback-startup-ms attribute for diagnostic builds.

Use `--profile clarity` when you can budget more bandwidth. It raises the encoder's bitrate targets and gives footage above 30 FPS extra bits for motion. Both profiles preserve the input cadence. In the player, **Ajustes → Calidad** shows the active resolution, observed FPS, and dropped frames. Keep **Automática** enabled to let the player lower quality if decoding falls behind.
