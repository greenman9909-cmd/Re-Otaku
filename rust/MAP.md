# RE:OTAKU Rust migration

Build a separate Rust edition of RE:OTAKU that preserves the current catalogue, original playback sources, localization, library, viewing history, navigation, and account behavior. Use the current Android build as the visual and functional baseline. Keep the dark artwork-led design, centered transport controls, full-width timeline, readable captions, and reduced-motion behavior. Compare the existing and Rust builds on the same emulator and report each measured workload by name.

Keep the source frame rate and support the quality, audio, subtitle, chapter, resume, and next-episode controls. Carry the existing Explore filters and watch history into the Rust edition. Include library import, search, and language settings in the behavioral comparisons. Verify touch and keyboard input on phones and directional focus on Android TV separately.

| Area | Current Rust Lab |
| --- | --- |
| Subtitle timing | Rust estimates the offset and indexes active cues. JavaScript handles the existing formats, text rendering, and external requests. |
| Playback quality | Rust chooses the rendition cap and produces the manual quality rows. The current HLS engine still fetches and decodes media. |
| HLS transport and cache | Android and the WebView still handle manifests, retry policy, ABR, buffered media, and decode. |
| App screens and account features | The lab uses the current RE:OTAKU design and application logic. |

Ship each port behind the Rust Lab switch until the old and new paths agree on representative inputs. Start playback tests with ordinary HLS, disrupted connections, subtitle tracks that overlap, user-selected quality, and a landscape rotation during playback. Android platform services such as decoding and system-bar control remain platform interfaces during the migration.

Build the lab for the secondary emulator with the Android Rust WebAssembly target installed.

```powershell
$env:ANDROID_SERIAL = 'emulator-5556'
.\tools\rebuild.ps1 -AppId com.reotaku.rustlab -DevToolsPort 9352 -RustMedia
```
