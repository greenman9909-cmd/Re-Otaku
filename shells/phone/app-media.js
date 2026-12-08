/* RE:OTAKU unified REOTAKU media adapter: Movies, TV Shows, multi-audio & subtitle playback. */
(() => {
  "use strict";

  const peekMap = new Map();
  const detailCache = new Map();
  const catalogCache = new Map();
  const playCache = new Map();
  const creditsIndex = new Map();

  // Strict LRU cache cap helper so long browsing sessions never bloat WebView RAM.
  function capMap(map, max) {
    while (map.size > max) {
      const firstKey = map.keys().next().value;
      if (firstKey === undefined) break;
      map.delete(firstKey);
    }
  }

  function indexCredits(item, cast) {
    if (!item || !Array.isArray(cast)) return;
    for (const c of cast) {
      const k = String(c.name || "").trim().toLowerCase();
      if (!k) continue;
      let arr = creditsIndex.get(k);
      if (!arr) { arr = []; creditsIndex.set(k, arr); }
      if (!arr.some((x) => x.id === item.id)) {
        arr.push({ id: item.id, title: item.title, poster: item.poster, year: item.year, mediaKind: item.mediaKind, character: c.character || "" });
      }
    }
  }

  const isCatalogId = (id) => typeof id === "string" && /^catalog:(movie|tv):\d+$/.test(id);

  function parseId(rawId) {
    const m = /^catalog:(movie|tv):(\d+)$/.exec(String(rawId || ""));
    return m ? { kind: m[1], catalogId: m[2] } : null;
  }

  function proxyUrl(u) {
    if (!u) return "";
    if (typeof window.proxied === "function") return window.proxied(u);
    return /^https:\/\//.test(u) ? "/api/img?u=" + encodeURIComponent(u) : u;
  }

  function mapItem(raw, kind) {
    if (!raw || raw.id == null) return null;
    const normKind = kind === "tv" || kind === "series" || raw.type === "tv" || raw.type === "series" ? "tv" : "movie";
    const id = `catalog:${normKind}:${raw.id}`;
    const rating = raw.rating != null && Number.isFinite(Number(raw.rating)) ? Number(raw.rating) : null;
    const item = {
      id,
      anilistId: id,
      catalogId: String(raw.id),
      mediaKind: normKind === "tv" ? "series" : "movie",
      format: normKind === "tv" ? "TV" : "MOVIE",
      title: String(raw.title || ""),
      year: raw.year || null,
      score: rating,
      popularity: raw.votes ? Number(raw.votes) * 50 : (raw.seen || 5000),
      poster: proxyUrl(raw.poster || ""),
      backdrop: proxyUrl(raw.backdrop || ""),
      logo: raw.logo ? proxyUrl(raw.logo) : "",
      synopsis: String(raw.overview || raw.synopsis || ""),
      overview: String(raw.overview || raw.synopsis || ""),
      genres: Array.isArray(raw.genres) ? raw.genres : [],
      seen: raw.seen || 0,
    };
    peekMap.set(id, item);
    capMap(peekMap, 140);
    return item;
  }

  async function catalog(type = "movie", page = 0, opts = {}) {
    const is4k = type === "4k";
    const isAll = type === "all";
    const kind = is4k ? "4k" : isAll ? "all" : (type === "tv" || type === "series" ? "tv" : "movie");
    const q = String(opts.q || "").trim();
    const genre = String(opts.genre || "").trim();
    const year = String(opts.year || "").trim();
    const sort = String(opts.sort || "").trim();
    const limit = Number(opts.limit) || 24;
    const key = `${kind}|${page}|${limit}|${q}|${genre}|${year}|${sort}`;
    const hit = catalogCache.get(key);
    if (hit && Date.now() - hit.at < 300_000) return hit.promise;

    const p = (async () => {
      const params = new URLSearchParams({ type: kind, page: String(page), limit: String(limit) });
      if (q) params.set("q", q);
      if (genre) params.set("genre", genre);
      if (year) params.set("year", year);
      if (sort) params.set("sort", sort);
      const r = await fetch("/api/reotaku-media/browse?" + params, { cache: "no-store", signal: AbortSignal.timeout(14_000) });
      if (!r.ok) throw new Error("Catalog HTTP " + r.status);
      const data = await r.json();
      const items = (data.items || []).map((x) => {
        const mk = (isAll || is4k) ? (x.mediaType === "tv" ? "tv" : "movie") : kind;
        const m = mapItem(x, mk);
        if (m && is4k) m.has4k = true;
        return m;
      }).filter(Boolean);
      items.total = data.total || items.length;
      items.hasMore = !!data.hasMore;
      return items;
    })().catch((err) => {
      catalogCache.delete(key);
      throw err;
    });

    catalogCache.set(key, { at: Date.now(), promise: p });
    capMap(catalogCache, 24);
    return p;
  }

  async function search(query, limit = 16) {
    const q = String(query || "").trim();
    if (!q) return [];
    try {
      const both = await catalog("all", 0, { q, limit });
      if (both && both.length) return both;
    } catch {}
    const [movies, shows] = await Promise.all([
      catalog("movie", 0, { q, limit }).catch(() => []),
      catalog("tv", 0, { q, limit }).catch(() => []),
    ]);
    return [...movies, ...shows].slice(0, limit * 2);
  }

  async function getRawDetail(rawId, { lite = false } = {}) {
    const parsed = parseId(rawId);
    if (!parsed) throw new Error("Invalid RE:OTAKU TV id");
    const key = `${parsed.kind}:${parsed.catalogId}${lite ? ":lite" : ""}`;
    const fullKey = `${parsed.kind}:${parsed.catalogId}`;
    const fullCached = detailCache.get(fullKey);
    if (fullCached && Date.now() - fullCached.at < 600_000) return fullCached.promise;
    const cached = detailCache.get(key);
    if (cached && Date.now() - cached.at < 600_000) return cached.promise;

    const endpoint = parsed.kind === "movie" ? "/api/reotaku-media/movie?id=" : "/api/reotaku-media/show?id=";
    const suffix = !lite || parsed.kind === "movie" ? "" : "&lite=1";
    const p = (async () => {
      const r = await fetch(endpoint + encodeURIComponent(parsed.catalogId) + suffix, { cache: "no-store", signal: AbortSignal.timeout(lite ? 6_500 : 14_000) });
      if (!r.ok) throw new Error("No se encontró el título.");
      const raw = await r.json();
      if (raw.error) throw new Error(raw.error);
      return normalizeDetail(raw, parsed);
    })().catch((err) => {
      detailCache.delete(key);
      throw err;
    });
    detailCache.set(key, { at: Date.now(), promise: p });
    return p;
  }

  function normalizeDetail(raw, parsed) {
    const id = `catalog:${parsed.kind}:${parsed.catalogId}`;
    const poster = proxyUrl(raw.poster || "");
    const backdrop = proxyUrl(raw.backdrop || "");
    const logo = proxyUrl(raw.logo || "");
    const isMovie = parsed.kind === "movie";

    const seasons = [];
    const episodeList = [];
    if (isMovie) {
      episodeList.push({
        number: 1,
        season: 1,
        epNum: 1,
        seasonLabel: "",
        title: raw.title || "Película",
        description: raw.overview || "",
        runtimeMinutes: raw.runtime || null,
        thumb: backdrop || poster,
        available: { sub: true, dub: true },
      });
    } else {
      const rawSeasons = Array.isArray(raw.seasons) ? raw.seasons : [];
      const hasPosSeasons = rawSeasons.some((s) => Number(s.number) > 0);
      let abs = 0;
      for (const s of rawSeasons) {
        const rawNum = Number(s.number);
        if (hasPosSeasons && rawNum <= 0) continue;
        const sNum = rawNum > 0 ? rawNum : 1;
        const eps = [];
        for (const e of s.episodes || []) {
          const eNum = Number(e.number) || 1;
          abs += 1;
          const sPrefix = /^es|pt/i.test(window.REOTAKU_LOCALE?.language?.() || "") ? "T" : "S";
          const epLabel = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Episodio") : "Episodio";
          const entry = {
            number: abs,
            season: sNum,
            epNum: eNum,
            seasonLabel: `${sPrefix}${sNum} · E${eNum}`,
            title: e.title || `${epLabel} ${eNum}`,
            description: e.overview || "",
            runtimeMinutes: e.runtime || raw.runtime || null,
            thumb: proxyUrl(e.still || "") || backdrop || poster,
            aired: e.date || "",
            available: { sub: true, dub: true },
          };
          eps.push(entry);
          episodeList.push(entry);
        }
        if (eps.length) seasons.push({ number: sNum, name: s.name || `Temporada ${sNum}`, episodes: eps });
      }
      if (!episodeList.length) {
        const sPrefix = /^es|pt/i.test(window.REOTAKU_LOCALE?.language?.() || "") ? "T" : "S";
        episodeList.push({
          number: 1, season: 1, epNum: 1, seasonLabel: `${sPrefix}1 · E1`,
          title: "Episodio 1", description: "", thumb: backdrop || poster,
          available: { sub: true, dub: true },
        });
      }
    }

    const related = (raw.related || [])
      .map((x) => mapItem(x, x.type === "tv" ? "tv" : "movie"))
      .filter(Boolean);

    const cast = (raw.cast || []).map((c) => {
      const pic = c.photo || c.profile || c.image || "";
      return {
        name: c.name || "",
        character: c.role || c.character || "",
        image: pic ? proxyUrl(pic.startsWith("https://") ? pic : `https://image.tmdb.org/t/p/w185${pic}`) : "",
      };
    }).filter((c) => c.name);

    const obj = {
      id,
      anilistId: id,
      catalogId: parsed.catalogId,
      mediaKind: isMovie ? "movie" : "series",
      format: isMovie ? "MOVIE" : "TV",
      title: raw.title || "",
      nativeTitle: raw.tagline || "",
      poster,
      backdrop,
      logo,
      synopsis: raw.overview || "",
      overview: raw.overview || "",
      year: raw.year || null,
      endYear: raw.endYear || null,
      score: raw.rating != null ? Number(raw.rating) : null,
      certification: raw.certification || "",
      runtime: raw.runtime || null,
      durationMinutes: raw.runtime || null,
      genres: Array.isArray(raw.genres) ? raw.genres : [],
      trailer: raw.trailer || "",
      imdbId: raw.imdbId || "",
      seasons,
      episodeList,
      episodes: { total: episodeList.length },
      cast,
      related,
      status: window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(raw.endYear ? "Finalizada" : isMovie ? "Estrenada" : "Disponible") : (raw.endYear ? "Finalizada" : isMovie ? "Estrenada" : "Disponible"),
      scoreRank: null,
    };
    peekMap.set(id, obj);
    capMap(peekMap, 140);
    indexCredits(obj, cast);
    capMap(creditsIndex, 180);
    return obj;
  }

  const missingPlayCache = new Map();

  async function resolveStream(rawId, absEp = 1, lang = "sub", signal = null, refresh = false) {
    const parsed = parseId(rawId);
    if (!parsed) return null;
    const epIndex = Math.max(1, Number(absEp) || 1);
    const cacheKey = `${rawId}:${epIndex}:${lang}`;
    if (!refresh) {
      const miss = missingPlayCache.get(cacheKey);
      if (miss && Date.now() - miss.at < 90_000) return null;
      const hit = playCache.get(cacheKey);
      if (hit && Date.now() - hit.at < 300_000) return hit.promise;
    } else {
      missingPlayCache.delete(cacheKey);
    }

    const p = (async () => {
      let season = 1, epNum = epIndex;
      if (parsed.kind === "tv" && epIndex > 1) {
        const detail = await getRawDetail(rawId);
        const match = detail.episodeList.find((e) => e.number === epIndex) || detail.episodeList[0];
        if (match) { season = match.season; epNum = match.epNum; }
      }
      const params = new URLSearchParams({
        type: parsed.kind,
        id: parsed.catalogId,
        season: String(season),
        episode: String(epNum),
        lang: lang === "dub" ? "dub" : "sub",
      });
      if (refresh) params.set("refresh", "1");
      // primary server first; the secondary server (app-backup.js) is asked only when it has nothing
      let source = null, failInfo = null, primaryError = null;
      try {
        const r = await fetch("/api/reotaku-media/play?" + params, {
          cache: "no-store",
          signal: signal || AbortSignal.timeout(14_000),
        });
        if (r.ok) {
          const data = await r.json().catch(() => null);
          const s = data && data.source;
          if (s && s.kind === "hls") source = s;
        } else if (r.status === 404) {
          failInfo = await r.json().catch(() => ({}));
        }
      } catch (err) {
        if (signal && signal.aborted) throw err;
        primaryError = err;
      }
      if (!source && !(signal && signal.aborted) && window.ReotakuBackup) {
        source = await window.ReotakuBackup.resolve(parsed.kind, parsed.catalogId, season, epNum).catch(() => null);
      }
      if (!source) {
        if (primaryError) throw primaryError;
        if (failInfo) {
          missingPlayCache.set(cacheKey, { at: Date.now(), code: failInfo.code || "SOURCE_UNAVAILABLE", error: failInfo.error || "" });
          if (typeof window.__rpSetFailMeta === "function") window.__rpSetFailMeta(rawId, epIndex, lang, failInfo);
        }
        return null;
      }

      missingPlayCache.delete(cacheKey);
      source.catalogSeason = season;
      source.catalogEpNum = epNum;
      if (source.has4k) recordVerified4k(rawId);
      return source;
    })().catch((err) => {
      playCache.delete(cacheKey);
      throw err;
    });

    playCache.set(cacheKey, { at: Date.now(), promise: p });
    capMap(playCache, 16);
    capMap(missingPlayCache, 32);
    return p;
  }

  function warmStream(rawId, absEp = 1, lang = "sub") {
    if (!isCatalogId(rawId)) return;
    resolveStream(rawId, absEp, lang, null, false).catch(() => {});
  }

  function recordVerified4k(rawId, extraMeta = null) {
    try {
      const id = String(rawId || "");
      if (!id) return;
      const meta = peekMap.get(id) || extraMeta;
      if (!meta || !meta.title) return;
      const list = JSON.parse(localStorage.getItem("yoru:verified4k") || "[]");
      if (Array.isArray(list) && !list.some((x) => String(x.id || x.anilistId) === id)) {
        list.unshift({
          id: meta.id || id, anilistId: meta.id || id, title: meta.title, poster: meta.poster || "",
          backdrop: meta.backdrop || "", year: meta.year || null, score: meta.score || null,
          format: meta.format || "", mediaKind: meta.mediaKind || "", genres: meta.genres || [],
          at: Date.now(),
        });
        localStorage.setItem("yoru:verified4k", JSON.stringify(list.slice(0, 40)));
      }
    } catch {}
  }

  async function heroMedia() {
    // Prioritize owner-requested flagship Batman + top 4K Cinema & TV titles with crisp official Clearlogos
    const flagshipIds = ["catalog:movie:414906", "catalog:movie:157336", "catalog:tv:1399"];
    const [flagships, movies, shows] = await Promise.all([
      Promise.all(flagshipIds.map((id) => Promise.race([
        getRawDetail(id, { lite: true }).catch(() => null),
        new Promise((r) => setTimeout(() => r(null), 2200)),
      ]))),
      catalog("movie", 0, { limit: 6 }).catch(() => []),
      catalog("tv", 0, { limit: 6 }).catch(() => []),
    ]);
    const seen = new Set();
    const out = [];
    for (const f of flagships) {
      if (f && f.id && !seen.has(f.id)) { seen.add(f.id); out.push(f); }
    }
    const picks = [...movies.slice(0, 3), ...shows.slice(0, 3)].filter((x) => x && x.id && !seen.has(x.id));
    const enriched = await Promise.all(
      picks.map((item) => Promise.race([
        getRawDetail(item.id, { lite: true }).catch(() => item),
        new Promise((r) => setTimeout(() => r(item), 2000)),
      ])),
    );
    for (const x of enriched) {
      if (x && x.id && !seen.has(x.id) && (x.backdrop || x.poster)) { seen.add(x.id); out.push(x); }
    }
    return out;
  }

  const logoPending = new Map();
  const logoQueue = [];
  let logoActive = 0;
  function pumpLogoQueue() {
    while (logoActive < 4 && logoQueue.length) {
      const job = logoQueue.shift();
      logoActive++;
      job().finally(() => { logoActive--; pumpLogoQueue(); });
    }
  }
  function getLogo(rawId) {
    const id = String(rawId || "");
    if (!isCatalogId(id)) return Promise.resolve("");
    const peek = peekMap.get(id);
    if (peek && peek.logo) return Promise.resolve(peek.logo);
    try {
      const raw = JSON.parse(localStorage.getItem("glc:cataloglg:" + id) || "null");
      if (raw && Date.now() - raw.t < 7 * 864e5) {
        if (peek && raw.l) peek.logo = raw.l;
        return Promise.resolve(raw.l || "");
      }
    } catch {}
    if (logoPending.has(id)) return logoPending.get(id);
    const p = new Promise((resolve) => {
      logoQueue.push(async () => {
        try {
          const d = await getRawDetail(id, { lite: true });
          const l = (d && d.logo) || "";
          try {
            localStorage.setItem("glc:cataloglg:" + id, JSON.stringify({ t: Date.now(), l, b: (d && d.backdrop) || "" }));
            // Cap glc:cataloglg: localStorage entries to 60 so artwork cache never bloats storage
            const ks = [];
            for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("glc:cataloglg:")) ks.push(k); }
            if (ks.length > 60) {
              ks.map((k) => { try { return [k, JSON.parse(localStorage.getItem(k) || "{}").t || 0]; } catch { return [k, 0]; } })
                .sort((a, b) => a[1] - b[1])
                .slice(0, ks.length - 50)
                .forEach(([k]) => localStorage.removeItem(k));
            }
          } catch {}
          resolve(l);
        } catch {
          resolve("");
        } finally {
          logoPending.delete(id);
        }
      });
      pumpLogoQueue();
    });
    logoPending.set(id, p);
    return p;
  }

  window.REOTAKU_MEDIA = {
    isCatalogId,
    parseId,
    catalog,
    search,
    getDetail: getRawDetail,
    getLogo,
    resolveStream,
    warmStream,
    clearMissing: (rawId, absEp = 1, lang = "sub") => missingPlayCache.delete(`${rawId}:${Math.max(1, Number(absEp) || 1)}:${lang}`),
    heroMedia,
    recordVerified4k,
    creditsFor: (name) => creditsIndex.get(String(name || "").trim().toLowerCase()) || [],
    peek: (id) => peekMap.get(String(id)) || null,
  };
  setTimeout(() => {
    const warmCatalog = () => {
      Promise.all([catalog("movie", 0).catch(() => []), catalog("tv", 0).catch(() => [])]).then(([ms, ts]) => {
        [...(ms || []).slice(0, 3), ...(ts || []).slice(0, 3)].forEach((x) => {
          getRawDetail(x.id, { lite: true }).catch(() => {});
        });
      });
    };
    if (window.requestIdleCallback) requestIdleCallback(warmCatalog, { timeout: 3000 });
    else warmCatalog();
  }, 5000);

  /* ---------- Isolated 18+ Hentai Adapter (strictly separate caches & endpoints) ---------- */
  const hPeek = new Map();
  const hDetail = new Map();
  const hPlay = new Map();
  const isReotakuPrivate = (id) => typeof id === "string" && /^hentai:[A-Za-z0-9._-]+$/i.test(id);
  const slugOfHentai = (id) => String(id || "").replace(/^hentai:/i, "");
  const isAgeVerified = () => {
    try { return sessionStorage.getItem("reotaku:age18") === "1"; } catch { return false; }
  };
  const confirmAge = () => {
    try { sessionStorage.setItem("reotaku:age18", "1"); } catch {}
  };
  const revokeAge = () => {
    try { sessionStorage.removeItem("reotaku:age18"); } catch {}
    hPeek.clear(); hDetail.clear(); hPlay.clear();
  };
  function mapHentaiCard(raw) {
    if (!raw || !raw.slug) return null;
    const id = `hentai:${raw.slug}`;
    const item = {
      id,
      anilistId: id,
      slug: String(raw.slug),
      mediaKind: "hentai",
      format: "18+",
      adult: true,
      title: String(raw.title || raw.slug),
      poster: String(raw.poster || ""),
      backdrop: String(raw.backdrop || raw.poster || ""),
      synopsis: String(raw.synopsis || ""),
      genres: Array.isArray(raw.genres) ? raw.genres : [],
      uncensored: !!raw.uncensored,
    };
    hPeek.set(id, item);
    return item;
  }
  // page, plus { genre, sort: "top" }. The list carries .page/.pages/.hasMore for paging.
  async function browseHentai(page = 1, opts = {}) {
    const qs = new URLSearchParams({ page: String(Math.max(1, Number(page) || 1)) });
    if (opts.genre) qs.set("genre", opts.genre);
    if (opts.sort) qs.set("sort", opts.sort);
    const r = await fetch(`/api/reotaku-private/browse?${qs}`, { signal: AbortSignal.timeout(18_000) });
    if (!r.ok) throw new Error("Hentai HTTP " + r.status);
    const data = await r.json();
    const list = (data.items || []).map(mapHentaiCard).filter(Boolean);
    list.page = data.page || 1; list.pages = data.pages || list.page; list.hasMore = data.hasMore != null ? !!data.hasMore : list.length >= 10;
    return list;
  }
  async function searchHentai(query) {
    const q = String(query || "").trim();
    if (!q) return [];
    const r = await fetch("/api/reotaku-private/search?q=" + encodeURIComponent(q), {
      cache: "no-store",
      signal: AbortSignal.timeout(18_000),
    });
    if (!r.ok) throw new Error("Hentai search HTTP " + r.status);
    const data = await r.json();
    return (data.items || []).map(mapHentaiCard).filter(Boolean);
  }
  async function getHentaiDetail(rawId) {
    const slug = slugOfHentai(rawId);
    if (!slug) throw new Error("Invalid hentai id");
    const hit = hDetail.get(slug);
    if (hit && Date.now() - hit.at < 600_000) return hit.promise;
    const p = (async () => {
      const r = await fetch("/api/reotaku-private/anime?slug=" + encodeURIComponent(slug), {
        cache: "no-store",
        signal: AbortSignal.timeout(18_000),
      });
      if (!r.ok) throw new Error("No se encontró el título.");
      const raw = await r.json();
      if (raw.error) throw new Error(raw.error);
      const id = `hentai:${slug}`;
      const poster = String(raw.poster || "");
      const backdrop = String(raw.backdrop || poster);
      const synopsis = String(raw.synopsis || "").trim();
      const title = String(raw.title || slug);
      const epList = (raw.episodes || []).map((e, i) => {
        const num = Number(e.number) || (i + 1);
        const epDesc = String(e.description || synopsis || "").trim();
        return {
          number: num,
          title: e.title || `${title} · Ep. ${num}`,
          thumb: e.thumb || backdrop || poster,
          aired: e.aired || "",
          description: epDesc,
          synopsis: epDesc,
          available: { sub: true, dub: false },
        };
      });
      if (!epList.length) {
        epList.push({ number: 1, title: `${title} · Ep. 1`, thumb: backdrop || poster, description: synopsis, synopsis, available: { sub: true, dub: false } });
      }
      const related = (Array.isArray(raw.related) ? raw.related : []).map(mapHentaiCard).filter(Boolean);
      const obj = {
        id,
        anilistId: id,
        slug,
        mediaKind: "hentai",
        format: "18+",
        adult: true,
        title,
        nativeTitle: String(raw.altTitle || ""),
        year: raw.year ? (Number(raw.year) || raw.year) : null,
        poster,
        banner: backdrop,
        backdrop,
        synopsis,
        overview: synopsis,
        genres: Array.isArray(raw.genres) ? raw.genres : [],
        episodeList: epList,
        episodes: { total: epList.length },
        cast: [],
        related,
        status: "18+",
      };
      hPeek.set(id, obj);
      return obj;
    })().catch((err) => {
      hDetail.delete(slug);
      throw err;
    });
    hDetail.set(slug, { at: Date.now(), promise: p });
    return p;
  }
  async function resolveHentaiStream(rawId, ep = 1, signal = null, refresh = false) {
    const slug = slugOfHentai(rawId);
    if (!slug) return null;
    const n = Math.max(1, Number(ep) || 1);
    const key = `${slug}:${n}`;
    if (!refresh) {
      const hit = hPlay.get(key);
      if (hit && Date.now() - hit.at < 300_000) return hit.promise;
    }
    const p = (async () => {
      const params = new URLSearchParams({ slug, episode: String(n) });
      if (refresh) params.set("refresh", "1");
      const r = await fetch("/api/reotaku-private/play?" + params, {
        cache: "no-store",
        signal: signal || AbortSignal.timeout(22_000),
      });
      if (!r.ok) { hPlay.delete(key); return null; }
      const data = await r.json().catch(() => null);
      const source = data && data.source;
      const valid = source && (source.kind === "hls" || source.kind === "mp4") && source.url ? source : null;
      if (!valid) hPlay.delete(key);
      return valid;
    })().catch((err) => {
      hPlay.delete(key);
      throw err;
    });
    hPlay.set(key, { at: Date.now(), promise: p });
    return p;
  }
  window.REOTAKU_HENTAI = {
    isReotakuPrivate,
    slugOf: slugOfHentai,
    isAgeVerified,
    confirmAge,
    revokeAge,
    browse: browseHentai,
    search: searchHentai,
    getDetail: getHentaiDetail,
    resolveStream: resolveHentaiStream,
    peek: (id) => hPeek.get(String(id)) || null,
  };
})();
