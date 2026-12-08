/* RE:OTAKU Storage & Memory Hygiene — prevents localStorage bloat, stale cache buildup,
   and leaked video/HLS decoders over long sessions. */
(() => {
  "use strict";
  const CACHE_PREFIXES = ["art:", "al:", "catalog:", "ep:", "still:", "kitsu:", "tr:", "subcache:", "rp:cache:"];
  const MAX_CACHE_KEYS = 260;
  const MAX_LS_CHARS = 2_800_000; // ~2.8 MB ceiling (safe margin below Android WebView 5 MB quota)
  const MAX_DISK_CACHE_BYTES = 48 * 1024 * 1024; // 48 MiB native disk cache ceiling

  function pruneStorage() {
    try {
      let totalChars = 0;
      const cacheEntries = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        const v = localStorage.getItem(k) || "";
        totalChars += k.length + v.length;
        if (CACHE_PREFIXES.some((p) => k.startsWith(p))) {
          let ts = 0;
          try {
            const j = JSON.parse(v);
            ts = Number(j?.at || j?.t || j?.ts || 0);
          } catch {}
          cacheEntries.push({ k, len: k.length + v.length, ts });
        }
      }
      // Drop entries older than 7 days first
      const cutoff = Date.now() - 7 * 86400_000;
      let freed = 0;
      for (const e of cacheEntries) {
        if (e.ts > 0 && e.ts < cutoff) {
          localStorage.removeItem(e.k);
          totalChars -= e.len;
          freed++;
        }
      }
      // If still above key count or byte budget, evict oldest cache entries first
      if (cacheEntries.length - freed > MAX_CACHE_KEYS || totalChars > MAX_LS_CHARS) {
        cacheEntries.sort((a, b) => a.ts - b.ts);
        let kept = cacheEntries.length - freed;
        for (const e of cacheEntries) {
          if (kept <= MAX_CACHE_KEYS && totalChars <= MAX_LS_CHARS * 0.8) break;
          if (localStorage.getItem(e.k) !== null) {
            localStorage.removeItem(e.k);
            totalChars -= e.len;
            kept--;
            freed++;
          }
        }
      }
      // Auto-trim native Android HTTP/artwork disk cache silently in background
      if (location.protocol === "https:" && location.hostname === "reotaku.com") {
        fetch(`/api/app/trim-cache?max=${MAX_DISK_CACHE_BYTES}`).catch(() => {});
      }
      return { freed, totalChars };
    } catch { return { freed: 0, totalChars: 0 }; }
  }

  // Ensure any stray detached <video> elements release hardware decoders on navigation
  function releaseDetachedMedia() {
    try {
      const hash = location.hash || "#/";
      const onWatch = /^#\/(watch|turkish\/watch)\//.test(hash);
      if (!onWatch) {
        if (window.player && typeof window.player.destroy === "function") {
          try { window.player.destroy(); } catch {}
          window.player = null;
        }
        if (window.__rpCur && typeof window.__rpCur.destroy === "function") {
          try { window.__rpCur.destroy(); } catch {}
          window.__rpCur = null;
        }
      }
      if (!/^#\/title\//.test(hash)) {
        document.querySelectorAll(".ytbg iframe").forEach((f) => { try { f.remove(); } catch {} });
      }
    } catch {}
  }

  addEventListener("hashchange", releaseDetachedMedia);
  setTimeout(releaseDetachedMedia, 300);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") setTimeout(pruneStorage, 600);
  });
  setTimeout(pruneStorage, 4500);

  window.REOTAKU_HYGIENE = { prune: pruneStorage, release: releaseDetachedMedia };
})();
