(() => {
  "use strict";
  if (document.documentElement.classList.contains("app-tv")) return;

  window.REOTAKU_LIBRARY_PORT = {
    read: (key, fallback) => store.get(key, fallback),
    importList: (refresh) => importDialog(refresh),
    exportList() {
      const name = "reotaku-biblioteca-" + new Date().toISOString().slice(0, 10) + ".json";
      const data = JSON.stringify({ app: "RE:OTAKU", version: 1, lib: lib.all(), seen: store.get("seen", {}) }, null, 2);
      if (window.REOTAKU_APP.saveLibraryBackup) {
        window.REOTAKU_APP.saveLibraryBackup(name, data);
        return;
      }
      const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      const link = Object.assign(document.createElement("a"), { href: url, download: name });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    save: (list, removed) => {
      const deleted = store.get("libDeleted", {});
      const at = Date.now();
      removed.forEach(id => { deleted[id] = at; });
      store.set("libDeleted", deleted);
      store.set("lib", list);
    }
  };

  window.REOTAKU_DETAILS_PORT = {
    genre: (name) => genreLabel(name),
    async load(id, full) {
      const [response, info, cast, coreStills] = await Promise.all([
        api("/series/" + id),
        full ? alDetail(id) : null,
        full ? cast106(id) : [],
        full ? null : alStreamStills(id)
      ]);
      const series = response.data;
      if (!series || String(series.anilistId) !== id) return null;
      // The title screen paints its hero and its episode rows from the fast "phase=core" answer, so the TMDB
      // artwork and the episode stills have to be part of it too: skipping them there kept the hero black and
      // left every episode row with the series cover instead of the episode still.
      const artwork = await artFor(series, info).catch(() => null);
      const title = localizedTitleData(series, artwork);
      const genericArtwork = new Set([artwork?.backdrop, artwork?.poster, artwork?.posterClean, title.banner, title.poster].filter(Boolean));
      const stills = streamStills(info || coreStills);
      if (artwork?.kind === "tv" && artwork.tmdbId) {
        // TMDB stills carry the episode thumbnail, the Spanish title and the synopsis, and the function answers at
        // most 120 episodes per call. A fixed 1..12 window left episode 13 onward with no artwork and no title, so
        // every later row showed the series backdrop and the "Episodio N" placeholder.
        const listed = (title.episodeList || []).length;
        const total = Math.max(listed, Number(title.episodes?.total) || 0, 12);
        const windows = [];
        for (let from = 1; from <= total && windows.length < 12; from += 120) {
          windows.push([from, Math.min(from + 119, total)]);
        }
        await Promise.all(windows.map(([from, to]) => {
          const query = new URLSearchParams({ tmdb: artwork.tmdbId, year: series.year || "", from, to });
          return fetch("/api/stills?" + query, { signal: AbortSignal.timeout(from === 1 ? 4000 : 12000) })
            .then(response => response.ok ? response.json() : null)
            .then(data => {
              for (const [number, still] of Object.entries(data?.stills || {})) {
                const current = stills[number] || {};
                const tmdbStill = typeof still.thumb === "string" && /^https:\/\//i.test(still.thumb) && !genericArtwork.has(still.thumb)
                  ? still.thumb : current.thumb;
                stills[number] = { ...current, thumb: tmdbStill, title: still.title || current.title, syn: still.syn || current.syn };
              }
            })
            .catch(() => {});
        }));
      }

      const panel = document.createElement("template");
      panel.innerHTML = langPanel74(series);
      const languages = panel.content.firstElementChild;
      const badges = languages ? languagePills98(languages) : "";
      const heading = window.REOTAKU_LOCALE?.translate("Reparto") || "Reparto";
      return {
        title, artwork, info, stills,
        badges: badges ? `<div class="ln98" role="group" aria-label="Idiomas disponibles">${badges}</div>` : "",
        cast: cast.length ? `<section class="cast106"><h3>${esc(heading)}</h3><div class="cast106-r">${castCards106(cast)}</div></section>` : "",
        last: lib.last(id),
      };
    },
    play(id, episode, choice) {
      const idText = String(id);
      const ep = Number(episode);
      if (!/^[1-9][0-9]{0,9}$/.test(idText) || !Number.isInteger(ep) || ep < 1) return;
      const language = choice === "dub" || choice === "sub" ? choice : settings.lang === "dub" ? "dub" : "sub";
      const to = `#/watch/${idText}/${ep}/${language}`;
      if (/^#\/watch\//.test(location.hash)) location.replace(to); else location.hash = to;
    },
  };

  function mountSection(path, title) {
    const frame = document.createElement("iframe");
    frame.className = "legacy-sections-frame";
    frame.title = title;
    frame.src = path;
    document.getElementById("tabbar")?.classList.remove("hide");
    document.getElementById("app").replaceChildren(frame);
    const header = document.getElementById("hdr");
    /* The framed page keeps its own colour roles (--c-*, as "r g b"). Feed it the app palette, when one is chosen. */
    const triplet = (value) => {
      const v = (value || "").trim();
      const hex = /^#([0-9a-f]{6})/i.exec(v);
      if (hex) { const n = parseInt(hex[1], 16); return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`; }
      const rgb = /^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(v);
      return rgb ? `${rgb[1]} ${rgb[2]} ${rgb[3]}` : "";
    };
    const ROLES = { "--c-bg": "--app-canvas", "--c-bg2": "--app-surface", "--c-surface": "--app-surface",
      "--c-surface2": "--app-surface-raised", "--c-plum": "--app-surface-raised", "--c-plumdeep": "--app-surface",
      "--c-text": "--app-ink", "--c-text2": "--app-secondary-ink", "--c-text3": "--app-muted", "--c-accent": "--app-brand" };
    const syncPalette = () => {
      const inner = frame.contentDocument?.documentElement;
      if (!inner) return;
      const source = document.documentElement.style;
      for (const [role, app] of Object.entries(ROLES)) {
        const value = triplet(source.getPropertyValue(app));
        if (value) inner.style.setProperty(role, value, "important"); else inner.style.removeProperty(role);
      }
      // The page background is a gradient with fixed purple stops; rebuild it from the palette's glow.
      const glow = source.getPropertyValue("--app-glow").trim();
      if (glow && triplet(source.getPropertyValue("--app-canvas"))) {
        inner.style.setProperty("--bg-grad", `radial-gradient(90% 50% at 50% 0%, ${glow} 0%, transparent 78%)`, "important");
      } else inner.style.removeProperty("--bg-grad");
    };
    const place = () => {
      const inner = frame.contentDocument?.documentElement;
      if (inner) inner.style.setProperty("--reotaku-header-height", (header?.getBoundingClientRect().bottom || 0) + "px");
      syncPalette();
    };
    frame.addEventListener("load", place);
    const observer = new ResizeObserver(place);
    if (header) observer.observe(header);
    const palette = new MutationObserver(syncPalette);
    palette.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-app-palette"] });
    place();
    onLeave(() => {
      observer.disconnect();
      palette.disconnect();
      document.getElementById("tabbar")?.classList.remove("hide");
    });
  }

  window.REOTAKU_SECTION_ROUTES = {
    title(q, id) {
      if (!/^[1-9][0-9]{0,9}$/.test(id || "")) return pageTitle(id);
      mountSection("/ani/" + id, "Detalles");
    },
    library(q) {
      const hash = { history: "#history", favs: "#liked", stats: "#watch-time" }[q.get("t") || q.get("s")] || "";
      mountSection("/library" + hash, "Mi lista");
    },
    social(q) {
      if (q.get("t") === "discussions" && /^[a-f0-9]{12}$/.test(q.get("topic") || "")) {
        mountSection("/community/t/" + Number.parseInt(q.get("topic"), 16), "Comunidad");
        return;
      }
      mountSection("/community", "Comunidad");
    },
    community(q) {
      mountSection(q.has("c") ? "/community?tab=chat" : "/community", "Comunidad");
    }
  };
})();
