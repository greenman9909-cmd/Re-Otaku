# MangaDex source for RE:OTAKU

Read manga and manhwa chapters in RE:OTAKU using MangaDex's official public API.

## Add it

In the app, open ☰ → **Sources**, paste this link and press **Review**, then **Add**:

```
https://raw.githubusercontent.com/greenman9909-cmd/Re-Otaku/main/sources/mangadex/mangadex.json
```

## What it does

- Uses only `api.mangadex.org` (official API), `uploads.mangadex.org` (covers) and `*.mangadex.network` (MangaDex's page servers). No HTML scraping.
- One chapter per number, English first, then Spanish, Portuguese, French, Italian, German and Japanese.
- Chapters that MangaDex only links to an external site are skipped.
- Runs isolated inside RE:OTAKU: it can reach only the hosts above and never sees your account or library.

Chapters are hosted by MangaDex; please support them. Some licensed titles have few or no chapters there.
