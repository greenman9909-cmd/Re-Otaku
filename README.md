<p align="center"><img src="website/mark.svg" width="118" alt="RE:OTAKU" /></p>
<h1 align="center">RE:OTAKU</h1>
<p align="center"><strong>Your anime. Your movies. Your manga. Your screen.</strong><br>
A free app for Android phones, tablets, and Android TV: Anime, Movies, TV Shows, Turkish Dramas &amp; real 4K UHD, AI-Based Audio Latino Synchronization (Beta) to watch 4K in Spanish, unified hardsubs, 22 Curated Franchise Sagas, Manhwa &amp; Manga reader, offline downloads, and AniList &amp; MyAnimeList sync.</p>

<p align="center">
  <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases/latest"><img alt="Download" src="https://img.shields.io/badge/get%20the%20app-releases-111114?style=flat-square"></a>
  <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/greenman9909-cmd/Re-Otaku?style=flat-square&label=release&color=111114"></a>
  <img alt="Platforms" src="https://img.shields.io/badge/Android%207%2B%20%C2%B7%20Android%20TV%20%C2%B7%20iOS%20IPA-3ddc84?style=flat-square">
  <a href="LICENSE"><img alt="Open-Core License" src="https://img.shields.io/badge/Open--Core-Source--Available-111114?style=flat-square"></a>
  <a href="https://discord.gg/khRHZhKzeU"><img alt="Discord" src="https://img.shields.io/badge/Discord-join-5865f2?style=flat-square&logo=discord&logoColor=white"></a>
  <a href="https://ko-fi.com/maximilian54"><img alt="Support on Ko-fi" src="https://img.shields.io/badge/Ko--fi-support-ff5e5b?style=flat-square&logo=kofi&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://reotaku.com/">Website</a> &nbsp;·&nbsp;
  <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases/latest">Download</a> &nbsp;·&nbsp;
  <a href="docs/DESIGN_GUIDE.md">Design Guide</a> &nbsp;·&nbsp;
  <a href="docs/ARCHITECTURE.md">Architecture</a> &nbsp;·&nbsp;
  <a href="https://reotaku.com/changelog/">Change Logs</a> &nbsp;·&nbsp;
  <a href="https://reotaku.com/ios/">iOS</a> &nbsp;·&nbsp;
  <a href="https://discord.gg/khRHZhKzeU">Discord</a> &nbsp;·&nbsp;
  <a href="https://github.com/greenman9909-cmd/Re-Otaku/issues">Report a bug</a>
</p>

> **Open-Core Architecture:** RE:OTAKU is an open-core, multi-platform media engineering project combining **Java 17 + Media3 ExoPlayer**, **on-device DSP audio cross-correlation**, **Rust WebAssembly subtitle alignment**, and dual **Android Phone & 10-foot Android TV** shells. **Private media sources, API keys, and internal security modules are intentionally excluded from this repository to prevent DMCA takedowns.** Explore [`android/`](android/), [`rust/`](rust/), [`shells/`](shells/), and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) to audit, build, fork, or connect your own legal media providers and `manifest.json` add-ons.

## RE:OTAKU 4.2.37

[Download for Android and Android TV](https://github.com/greenman9909-cmd/Re-Otaku/releases/tag/v4.2.37) · Android 7 or later · Free · No account required

Watch anime, films and series, read manga and manhwa, or save episodes for offline viewing.

- **Android TV** · Choose **Audio → Español Latino**. When providers offer different cuts of a movie, the player checks their runtimes against the video before syncing. **Sync** appears on the active merged track. Availability varies by film and provider.
- **Phone** · Switch between **Subtitles** and **Dub** to see matching episodes. Compact labels leave the episode number visible.
- **Manhwa** · This release adds more sources and metadata for browsing titles.

## Get the app

| Your screen | Download | Size |
| --- | --- | --- |
| Android phone &amp; tablet | [Android APK (v4.2.37)](https://github.com/greenman9909-cmd/Re-Otaku/releases/latest/download/reotaku-android.apk) | 19.6 MiB |
| Android TV | [Android TV APK (v4.2.37)](https://github.com/greenman9909-cmd/Re-Otaku/releases/latest/download/reotaku-tv.apk) | 3.0 MiB |
| iPhone / iPad (Sideload Beta) | [iOS Unsigned IPA (v4.2.20)](https://github.com/greenman9909-cmd/Re-Otaku/releases/download/v4.2.20/reotaku-ios.ipa) | 4.9 MB |
| Other compatible Android devices | [Universal APK (v3.0.12)](https://github.com/greenman9909-cmd/Re-Otaku/releases/download/v3.0.12/reotaku-universal.apk) | 68.9 MiB |

Sizes refer to the versions linked above. [GitHub Releases](https://github.com/greenman9909-cmd/Re-Otaku/releases/latest) has installation steps, FAQs, TV instructions and community reviews; every release is also listed in [Releases](https://github.com/greenman9909-cmd/Re-Otaku/releases).

On a phone, download the APK and open it. Android may ask you to allow installs from your browser or file manager. On TV, open [reotaku.com/tv](https://reotaku.com/tv/) in Downloader and pick the TV build. On iOS, sideload `reotaku-ios.ipa` via AltStore, SideStore, or Sideloadly. Install updates over the same package to keep your local library, history, and settings intact.

## Engineering &amp; Open-Core Architecture

| Module | Stack | Responsibility |
| --- | --- | --- |
| [`android/app/`](android/app/) | Java 17 · AndroidX Media3 · ExoPlayer | Dual Phone/TV host (`WebActivity`), hardware 4K HDR10/DV playback & 1080p step-down (`TvPlayer`), local origin router (`LocalOrigin`), LAN/DLNA cast (`LanCastBridge`), `ExtensionHost`, ML Kit `CaptionTranslator`, signed OTA `Updater` |
| [`android/streamCore/`](android/streamCore/) | Java 17 · Android `MediaCodec` DSP | Zero-cache 100 Hz RMS cross-correlation audio aligner (`AudioSyncAligner`) + clean `ReotakuSources` public provider contract |
| [`rust/subtitle-sync/`](rust/subtitle-sync/) | Rust · `wasm32-unknown-unknown` | High-speed `.srt`/`.vtt`/`.ass` parser, cleaner & ±60-second cross-track subtitle timeline alignment |
| [`shells/phone/`](shells/phone/) &amp; [`shells/tv/`](shells/tv/) | ES2022 · CSS · Canvas Hardsubs | Pure OLED Phone interface + 1920×1080 D-pad Android TV shell with 12-language localization |
| [`extensions/`](extensions/) | JS · `manifest.json` | Reference add-on extension integration |
| [`docs/DESIGN_GUIDE.md`](docs/DESIGN_GUIDE.md) | RE:OTAKU Design System | OLED color hierarchy, `Geist` typography, 60 FPS GPU budgets, TV focus choreography & transparent video punch-through |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Build &amp; System Guide | Module topology, local Gradle compile steps, and external `manifest.json` add-on protocol |

Licensed under the [RE:OTAKU Open-Core &amp; Source-Available License](LICENSE) — open to audit, fork, build, contribute, and draw design inspiration from; private media sources omitted to prevent DMCA takedowns.

## A closer look

Android emulator captures from December 18, 2026. Select a screenshot for full size.

| Phone · Title preview | Phone · Episode list |
|:---:|:---:|
| <img src="screenshots/2026-12-18/phone-title.png" width="260" alt="Nia Liston preview with Resume episode 1"> | <img src="screenshots/2026-12-18/phone-episodes.png" width="260" alt="Episode numbers and SUB or DUB labels in separate corners"> |

| Android TV · Home | Android TV · Audio |
|:---:|:---:|
| <img src="screenshots/2026-12-18/tv-home.png" width="420" alt="Home and Continue Watching on TV"> | <img src="screenshots/2026-12-18/tv-audio.png" width="420" alt="Español Latino 1 selected with Sync and manual timing controls"> |

[Earlier screenshots](screenshots/2026-12-08) · [Release history](CHANGELOG.md)

## What you can do

- **Spanish audio** · Keep the original video when a compatible Spanish track can be synchronized. Use the timing controls in Audio to fine-tune the offset.
- **Native Hardware Playback &amp; 4K HDR10 / HLG / Dolby Vision:** Unified hardware-accelerated player on both Android Phone and Android TV with instant quality switching, 60 FPS navigation, multi-audio &amp; 5.1 surround track visibility, and automatic 1080p decoder step-down on older TVs.
- **Faster Auto-Spanish Subtitles &amp; Unified Hardsubs:** Sub-second progressive subtitle translation, dedicated Latin American Spanish vs. Spain Spanish picks, character-name preservation, custom `.srt`/`.vtt`/`.ass` file loading, and unified crisp hardsub typography across Phone and TV.
- **22 Curated Franchise Sagas &amp; Unified Search:** Chronological watch-order sagas (Avengers, Batman, Spider-Man, Star Wars, Lord of the Rings, Dragon Ball, Bleach, and more) alongside unified Search across Anime, Movies, TV Shows, Turkish Dramas, and Manga.
- **Read Manhwa &amp; Manga:** Full catalog with Origin filters (`All · Manhwa · Manga · Manhua · Light novels`), genre chips, sort tabs, and smooth vertical reading.
- **Batch Offline Downloads &amp; TV Casting:** Download single episodes, +5 batches, or full seasons with quality, audio, and subtitle pickers (with fullscreen landscape rotation offline), or cast over local Wi-Fi, DLNA, and Chromecast.
- **AniList &amp; MyAnimeList Sync + 12 Languages:** Two-way AniList tracking, MyAnimeList list import &amp; sync, VPN-friendly streaming, optional Anti-Block DNS-over-HTTPS, and 12 interface languages (`ES, EN, JA, PT, FR, IT, DE, KO, TR, HI, VI, ZH`).

## Archive · 4.2.6 films

<p align="center">
  <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases/download/v4.2.20/REOTAKU-4.2.6-Film-1080p.mp4"><img src="media/reotaku-4.2.6-build.webp" width="860" alt="RE:OTAKU 4.2.6 launch film: agent cursors build the real Android TV and phone home screens from scratch" /></a>
  <br>
  <sub>▶ <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases/download/v4.2.20/REOTAKU-4.2.6-Film-1080p.mp4"><b>Watch the 36-second 4.2.6 film</b></a> · narrated in Latin American Spanish · <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases/download/v4.2.20/REOTAKU-4.2.6-Film-4K-HDR10.mp4">4K HDR10</a></sub>
</p>

<p align="center">
  <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases/download/v4.2.20/REOTAKU-4.2.6-OLED-Film-1080p.mp4"><img src="media/reotaku-4.2.6-oled.webp" width="860" alt="RE:OTAKU 4.2.6 OLED film: a scan line marks the pure-black pixels of the real Browse screen, 41.1 percent of which switch off" /></a>
  <br>
  <sub>▶ <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases/download/v4.2.20/REOTAKU-4.2.6-OLED-Film-1080p.mp4"><b>Watch the OLED edition</b></a> · 39 seconds · narrated in English · <a href="https://github.com/greenman9909-cmd/Re-Otaku/releases/download/v4.2.20/REOTAKU-4.2.6-OLED-Film-4K-HDR10.mp4">4K HDR10</a></sub>
</p>

## Community

<p align="center">
  <a href="https://discord.gg/khRHZhKzeU"><img src="https://img.shields.io/badge/Join%20the%20Discord-5865f2?style=for-the-badge&logo=discord&logoColor=white" alt="Join the RE:OTAKU Discord" /></a>
  <a href="https://ko-fi.com/maximilian54"><img src="https://img.shields.io/badge/Support%20on%20Ko--fi-ff5e5b?style=for-the-badge&logo=kofi&logoColor=white" alt="Support RE:OTAKU on Ko-fi" /></a>
</p>

The [Discord server](https://discord.gg/khRHZhKzeU) is where releases land first: release notes, iOS TestFlight updates, beta AI sync feedback, and answers from other users. The app is free, with no paywall or account gate.

- **Need help?** Ask in Discord or [open an issue](https://github.com/greenman9909-cmd/Re-Otaku/issues) with your device model, Android version, app version, and steps to reproduce.
- **Tried RE:OTAKU?** Leave a [review](https://reotaku.com/reviews/) and tell the next person how it runs.
- **Like the app?** It stays free. If you want to support development, you can [buy me a coffee on Ko-fi](https://ko-fi.com/maximilian54).
- **Security:** please follow [SECURITY.md](SECURITY.md) instead of posting details publicly.

## Verify a download

Compare your APK with the matching entry in [checksums.txt](checksums.txt), or `SHA256SUMS.txt` attached to the release.

```powershell
Get-FileHash .\reotaku-android.apk -Algorithm SHA256
```

```sh
sha256sum reotaku-android.apk
```

Only compare checksums for the version you downloaded. The [verification guide](docs/VERIFY.md) has the details.

## About this repository

This is the official open-core repository for RE:OTAKU: the native Android Phone &amp; Android TV host ([`android/`](android/)), Rust WebAssembly subtitle alignment crate ([`rust/`](rust/)), Phone &amp; TV UI shells ([`shells/`](shells/)), reference extension ([`extensions/`](extensions/)), engineering &amp; design documentation ([`docs/`](docs/)), verification utilities ([`tools/`](tools/)), and public website ([`website/`](website/)).

Private media source modules, third-party API keys, signing keystores, and internal security modules are intentionally omitted to prevent DMCA takedowns. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for local compilation and external `manifest.json` add-on integration, and [LICENSE](LICENSE) for usage terms.

RE:OTAKU does not host video. Titles and artwork belong to their respective owners. This product uses the TMDB API but is not endorsed or certified by TMDB.

Website privacy is described at [reotaku.com/privacy.html](https://reotaku.com/privacy.html).

<p align="center"><sub>Made for people who love anime.</sub></p>
