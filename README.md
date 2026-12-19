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

[![RE:OTAKU Home on Android TV with the featured film and Continue Watching](screenshots/home-4.2.37/tv-featured.png)](screenshots/home-4.2.37/tv-featured.png)

<p align="center"><a href="#home-on-android">Phone Home</a> · <a href="#home-on-android-tv">TV Home</a> · <a href="#a-closer-look">Explore the app</a></p>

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

[Home](#home-on-android) · [Phone](#phone) · [TV search](#tv-search) · [TV episodes](#tv-episodes) · [TV audio](#tv-audio) · [Full gallery](screenshots/2026-12-18)

These are Android emulator screenshots from December 18, 2026. Select any image to open the original at full resolution.

### Home on Android

Swipe across the featured films, resume a title, or scroll down to see the latest episodes and this week’s most watched anime.

<p align="center">
<a href="screenshots/home-4.2.37/phone-featured.png"><img src="screenshots/home-4.2.37/phone-featured.png" width="46%" alt="The Batman featured on the phone Home screen above Continue watching"></a>
<a href="screenshots/home-4.2.37/phone-weekly.png"><img src="screenshots/home-4.2.37/phone-weekly.png" width="46%" alt="Latest episodes and weekly rankings with One Piece, Naruto and Black Clover"></a>
</p>

### Home on Android TV

Move down from the featured film to browse trending anime and new seasonal releases with the remote.

[![Android TV Home showing trending and seasonal anime with The Apothecary Diaries in focus](screenshots/home-4.2.37/tv-anime.png)](screenshots/home-4.2.37/tv-anime.png)

[Full-resolution Home screenshots](screenshots/home-4.2.37)

### Phone

**Find a series.** In Browse, select **Completed** to find finished shows or **DUB** to narrow the results. **Personalize** changes the order of the tabs. Open a title to see the episode count and next airing.

<p align="center">
<a href="screenshots/2026-12-18/phone-browse.png"><img src="screenshots/2026-12-18/phone-browse.png" width="46%" alt="Browse with quick filters, Personalize, and a 13-film Avengers collection"></a>
<a href="screenshots/2026-12-18/phone-detail.png"><img src="screenshots/2026-12-18/phone-detail.png" width="46%" alt="Nia Liston, 11 episodes available and episode 12 due in three days"></a>
</p>

**Resume or pick an episode.** Long-press a title in Continue Watching for its preview. On the episode list, look at the bottom left of each thumbnail. Episode 5 shows **DUB** and episode 6 shows **SUB**. The number stays in the upper corner.

<p align="center">
<a href="screenshots/2026-12-18/phone-title.png"><img src="screenshots/2026-12-18/phone-title.png" width="46%" alt="Title preview with episode 12 airing time and a Resume episode 1 button"></a>
<a href="screenshots/2026-12-18/phone-episodes.png"><img src="screenshots/2026-12-18/phone-episodes.png" width="46%" alt="Nia Liston episode list with DUB on episode 5 and SUB on episode 6"></a>
</p>

### TV search

Search for **fellowship** with the remote. The first result groups all six Middle-earth films. The filters above the results switch between anime, movies and TV series.

[![TV search with on-screen keyboard, category filters and Lord of the Rings Saga](screenshots/2026-12-18/tv-search.png)](screenshots/2026-12-18/tv-search.png)

### TV episodes

On a series page, use the audio control below **Continue** to change languages. In this Spanish interface, **DOB** means dubbed. Each card also shows the episode number, runtime, title and air date.

[![Fullmetal Alchemist episode cards with Spanish DOB labels and progress bar](screenshots/2026-12-18/tv-episodes.png)](screenshots/2026-12-18/tv-episodes.png)

### TV audio

Open **Audio** during playback. The checkmark identifies the selected track. Here **Español Latino 1** is active, **Sync** indicates that the audio is paired with the original video, and the timing adjustment is **−1.0 s**. Use the half-second controls to adjust it or **Restablecer sincronización** to return to zero.

[![The Fellowship of the Ring audio panel with two Latino options, original audio and timing controls](screenshots/2026-12-18/tv-audio.png)](screenshots/2026-12-18/tv-audio.png)

[TV Home](screenshots/2026-12-18/tv-home.png) · [Earlier screenshots](screenshots/2026-12-08) · [Release history](CHANGELOG.md)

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
