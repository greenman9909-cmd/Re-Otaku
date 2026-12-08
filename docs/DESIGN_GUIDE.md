# RE:OTAKU Design Guide

How **RE:OTAKU Design** achieves a cohesive, cinema-grade OLED interface at 60 FPS across Android phones, tablets, and 10-foot Android TV screens.

---

## 1. Design Philosophy

- **Pure OLED Black Canvas (`#000000`):** Content artwork provides the color; chrome stays out of the way. Avoid milky grey washes or glowing borders around video viewports.
- **One Clear Primary Action:** Every screen leads with a single unmistakable primary CTA (white pill or `#cfdef7` ice-tint button), with secondary actions recessed into low-contrast dark surfaces.
- **Zero Layout Shift:** Reserve exact dimensions for hero banners, episode lists, and action chip rows on frame one so buttons never jump while metadata hydrates.
- **Real Hardware Discipline:** Visual effects must respect budget Android GPUs (`<= 4 GB` RAM) as well as flagship OLED screens.

---

## 2. Core Design Tokens

| Role | Token / Value | Usage |
|---|---|---|
| **Base Canvas** | `#000000` | Fullscreen watch canvas, primary OLED background |
| **Raised Surface** | `#0a0a0a` | Sheets, navigation bars, grouped settings sections |
| **Card / Pill Surface** | `#141414` | Media tiles, episode rows, secondary pills |
| **Primary Ink** | `#f5f5f7` | Headings, active labels, episode titles |
| **Muted Ink** | `#aaaaaa` | Metadata, synopses, secondary descriptions |
| **Action Tint** | `#cfdef7` (ink `#101722`) | Selected chips, active states, progress indicators |
| **Frost Border** | `rgba(255, 255, 255, 0.14)` | Subtle structural hairlines on dark surfaces |
| **Panel Radius** | `18px` / `999px` pills | Sheets & dialogs (`18px`), action controls (`999px`) |
| **Typeface** | `Geist` (`geist.woff2`) | Display headlines (`-0.04em` tracking) and UI body |
| **Hardsub Typography** | `Asap Condensed` / `Noto Sans` (`800` weight) | Thick round-joined solid black outline (`~21%` of font size) + tight grounded shadow for legibility over bright scenes |

---

## 3. Platform Layout Rules

### Android Phone & Tablet (`app/web-shell/`)
- **Edge-to-Edge Safe Insets:** Account for display cutouts and system gesture bars (`--sat`, `--sab`) so cards and bottom navigation never clip.
- **60 FPS Scrolling Budget:**
  - Restrict `backdrop-filter: blur(...)` strictly to static floating navigation chrome (`#tabbar`), never inside scrolling lists or over active video playback.
  - Auto-detect low-RAM devices (`app-low-ram`) and drop live blur in favor of high-opacity smoked dark surfaces.
  - Apply `content-visibility: auto` and `contain: layout style paint` on long vertical grids.
  - Cap mobile card artwork requests (`w500` / `w780`) instead of decoding raw 4K originals on poster grids.
- **Fullscreen Cinema Mode (`html.app-player-fs`):** Hide all non-player chrome completely so landscape playback is pure edge-to-edge video with compact, bottom-aligned controls that never float over subtitles.

### Android TV (`app/tv-shell/`)
- **1920 × 1080 Ten-Foot Grid:** All labels, focus rings, and metadata must remain readable from 3 meters away.
- **D-Pad First Choreography:**
  - Every interactive element is reachable via Up / Down / Left / Right / OK / Back — zero mouse/touch assumptions.
  - High-contrast focus states use GPU-only transforms (`transform`, `opacity`) so navigating rows stays fluid even on 1–2 GB RAM TV boxes.
  - Returning from a detail page or player restores focus to the exact originating card or button.
- **Automatic Smoothness Watchdog:** If frame times drop on low-memory TV hardware, expensive glass effects step down automatically while keeping crisp focus transitions intact.

---

## 4. Transparent Native Video Architecture

Rather than rendering video inside an HTML5 `<video>` element on Android, **RE:OTAKU Design** layers native hardware Media3 ExoPlayer directly behind a transparent WebView viewport:
- **60 FPS Scroll Sync:** Native `WebView.setOnScrollChangeListener` translates the hardware `TextureView` using GPU `translationX` / `translationY` with zero layout passes.
- **Hardware-Gated HDR:** Activates `COLOR_MODE_HDR` (HDR10 / HLG / Dolby Vision) only when both the physical display and stream format report HDR capability, reverting cleanly to SDR on exit.
- **Unified Canvas Hardsubs:** Subtitles render onto a synchronized high-contrast overlay shared across Phone and Android TV so styling never drifts across Android WebView versions.

---

## 5. Building Your Own UI Inspired by RE:OTAKU

1. Start from the pure `#000000` / `#0a0a0a` / `#141414` ladder and let poster/backdrop artwork carry the palette.
2. Pair a single geometric grotesk typeface (`Geist` or equivalent) with tight display tracking and generous line-height on synopses (`< 75ch`).
3. Keep `blur()` off scrolling rails and off video surfaces.
4. Test both dark OLED phones and low-RAM Android TV boxes before shipping any visual effect.
