# RE:OTAKU Open-Core Architecture

This public repository contains the **open-core Android Phone, Android TV, and Rust subtitle-sync client** for RE:OTAKU.

> **Important (DMCA & Compliance Notice):** Private media source modules, third-party API credentials, signing keystores, and internal security/anti-abuse modules are **intentionally excluded** from this public repository to prevent DMCA takedowns and protect the project. All source hooks are exposed through clean stub interfaces (`ReotakuSources.java`) and the `ExtensionHost` add-on system so developers can audit the client, build locally, or connect their own legal media providers.

---

## 1. Repository Layout

```text
Re-Otaku/
├── app/
│   ├── android/
│   │   ├── app/                  # Android Phone + Android TV host (Java, Media3 ExoPlayer, WebView bridge)
│   │   │   └── src/main/java/com/reotaku/app/
│   │   │       ├── WebActivity.java        # Dual Phone/TV activity, insets, PiP, fullscreen, boot watchdog
│   │   │       ├── TvPlayer.java           # Native Media3 ExoPlayer, HDR10/DV, 4K->1080p step-down, OffsetMediaSource
│   │   │       ├── LocalOrigin.java        # In-process local origin router & caching layer
│   │   │       ├── ExtensionHost.java      # External add-on & manifest.json plugin bridge
│   │   │       ├── CaptionTranslator.java  # On-device ML Kit / progressive subtitle translator
│   │   │       ├── LanCastBridge.java      # LAN Wi-Fi TV Receiver & SSDP/DLNA casting
│   │   │       └── Updater.java            # Signed GitHub Releases OTA updater
│   │   └── streamCore/           # Modular provider layer (public ReotakuSources stub + AudioSyncAligner DSP)
│   │       └── src/main/java/com/reotaku/app/
│   │           ├── AudioSyncAligner.java   # Zero-cache DSP 100 Hz RMS cross-correlation audio aligner
│   │           └── ReotakuSources.java     # Public stub interface (private media sources omitted)
│   ├── rust/subtitle-sync/       # Rust WASM subtitle parsing, cleaning & ±60s timeline alignment
│   ├── web-shell/                # Android Phone UI shell, player controls, library, sync & themes
│   ├── tv-shell/                 # Android TV 10-foot D-pad UI shell, captions & 12-language i18n
│   └── tools/                    # Web & TV asset bundler scripts (bundle-web.mjs, bundle-tv.mjs)
├── website/                      # Public download & documentation website (https://reotaku.com)
├── DESIGN_GUIDE.md               # RE:OTAKU Design system & 60 FPS UI craft guide
├── ARCHITECTURE.md               # This file
└── LICENSE                       # RE:OTAKU Open-Core & Source-Available License
```

---

## 2. Key Technical Subsystems

### Native Media3 ExoPlayer (`TvPlayer.java`)
- Unified hardware playback engine shared across Android Phone and Android TV.
- Supports instant multi-audio track switching, HDR10 / HLG / Dolby Vision on compatible displays, automatic 4K → 1080p step-down on non-4K decoders, and an automatic compatibility `TextureView` fallback for budget TV boxes/projectors.
- `OffsetMediaSource` latches external audio-sync offsets safely on the playback thread during seek/prepare without triggering `AudioSink` discontinuities.

### Zero-Cache On-Device Audio Sync (`AudioSyncAligner.java`)
- Pure signal-processing (DSP) engine with **zero `ffmpeg`, zero Python, and zero disk cache**.
- Decodes short chunked audio slices from the primary video stream and external audio track via Android `MediaExtractor` + `MediaCodec` into **100 Hz RMS energy envelopes**, then runs normalized cross-correlation to compute exact intro/cut alignment offsets in milliseconds.

### Rust WebAssembly Subtitle Engine (`app/rust/subtitle-sync/`)
- Compiles to WebAssembly (`wasm32-unknown-unknown`) for fast cue parsing (`.srt`, `.vtt`, `.ass`), timing cleanup, and ±60-second cross-track subtitle synchronization.

### Add-ons & External `manifest.json` Extensions (`ExtensionHost.java` + `app-ext.js`)
- Supports connecting external **catalog and stream add-ons** via standard `manifest.json` endpoints directly inside the app's **Sources & Add-ons** screen.
- Developers can either:
  1. Connect any legal self-hosted `manifest.json` add-on URL at runtime (no recompile required), or
  2. Implement the clean methods in `app/android/streamCore/src/main/java/com/reotaku/app/ReotakuSources.java` to wire a custom native provider.

---

## 3. Building the Open-Core Client Locally

### Prerequisites
- JDK 17+
- Android SDK (API 36)
- Node.js 20+ (optional, for bundling `web-shell` / `tv-shell`)
- Rust + `wasm32-unknown-unknown` target (optional, for rebuilding `rust/subtitle-sync`)

### Compile Verification
```bash
cd app/android
./gradlew :streamCore:compileDebugJavaWithJavac :app:compileDebugJavaWithJavac -x bundleWeb -x compileRustMedia
```

To build a full Phone or TV APK locally, supply your own web bundle / legal media provider or connect an external `manifest.json` add-on inside the app.
