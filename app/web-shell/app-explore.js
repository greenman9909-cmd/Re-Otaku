/* RE:OTAKU Explorar: large title, search, genre tiles with real art, one sort row, filter sheet, endless two-column grid.
   Also the list sheet for any button (banner, Explorar) and the title-page arrangement. Loaded after app-glass.js. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const E = (s) => esc(String(s ?? ""));
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    search: svg('<circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.7 4.7"/>'), sliders: svg('<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="8.5" cy="17" r="2.3"/>'),
    cc: svg('<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M10.4 10.4a2.2 2.2 0 1 0 0 3.2M16.6 10.4a2.2 2.2 0 1 0 0 3.2"/>'), mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
    back: svg('<path d="m14.5 5-7 7 7 7"/>'), check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  };

  /* ---------- every picture fades in the first time only ---------- */
  const FADE = ".xpc > img, .xf > img, .gl-hr-art > img, .gl-tile img";
  document.addEventListener("load", (e) => {
    const im = e.target;
    if (im.tagName === "IMG" && im.matches(FADE) && im.naturalWidth) im.classList.add("gl-in");
  }, true);
  const cachedFade = FADE.split(", ").map(selector => selector + ":not(.gl-in):not(.art-unavailable)").join(", ");
  window.glOnChange(() => {
    for (const im of document.querySelectorAll(cachedFade)) {
      if (im.complete && im.naturalWidth) im.classList.add("gl-in");
    }
  });
  // Play pressed: ask for the video while the finger is still down
  // A title page warms its main Play / Continue episode immediately once mounted, so Play skips the source lookup.
  let warmT = 0;
  const triggerWarmHref = (href) => {
    if (!href || !window.rpWarm) return;
    const m = String(href).match(/#\/watch\/([^/]+)\/(\d+)(?:\/(\w+))?/);
    if (m) window.rpWarm({ anime: m[1], episode: +m[2], lang: m[3] || "sub" });
  };
  addEventListener("hashchange", () => {
    clearTimeout(warmT);
    if (!/^#\/title\/([^/?#]+)/.test(location.hash)) return;
    warmT = setTimeout(() => {
      const a = document.querySelector('#app .acts a[href^="#/watch/"], #app #hero a[href^="#/watch/"], #app a.btn[href^="#/watch/"]');
      if (a) triggerWarmHref(a.getAttribute("href"));
    }, 150);
  });
  addEventListener("pointerdown", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#/watch/"]');
    if (a && (a.closest(".acts, #hero, .pk-c, .dpage") || a.classList.contains("ep") || a.classList.contains("lc"))) {
      triggerWarmHref(a.getAttribute("href"));
    }
  }, { passive: true });

  /* ---------- list sheet for any button ---------- */
  const listIcon = (id) => { const s = lib.get(id), st = s && STATUSES.find((x) => x[0] === s.status); return { on: !!s, html: ic(s ? (st ? st[2] : "check") : "plus", 18), label: st ? st[1] : "Añadir a mi lista" }; };
  const openList = (t, done) => {
    const card = document.createElement("div"); card.className = "pc"; card.dataset.g = (t.genres || []).join("|"); card.dataset.f = t.format || ""; card.dataset.y = t.year || ""; card.dataset.s = t.score || "";
    card.innerHTML = `<img src="${E(t.poster)}" alt=""><h3>${E(t.title)}</h3><button></button>`;
    const b = card.querySelector("button"); b.dataset.qa = t.id;
    openQMenu(b);
    const menu = document.querySelector("body > .qmenu"); if (!menu) return;
    const watch = new MutationObserver(() => { if (!menu.isConnected) { watch.disconnect(); done(); } });
    watch.observe(document.body, { childList: true });
  };
  window.glOpenList = openList;
  // the series page's list button used a drop-down that ran off the right edge of a phone: same sheet as everywhere else
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#app #stBtn"), id = b && (location.hash.match(/^#[/]title[/]([^/?]+)/) || [])[1];
    if (!id) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const had = lib.get(id) || {}, page = document.querySelector("#app .dpage"), img = page.querySelector(".daside .poster"), score = page.querySelector(".x106-gold");
    const genres = [...page.querySelectorAll('.dmain .chips a[href*="genre="]')].map((a) => new URLSearchParams(a.getAttribute("href").split("?")[1]).get("genre")).filter(Boolean);
    openList({ id: +id, title: had.title || (page.querySelector("#dTitle h1") || {}).textContent || "", poster: had.poster || (img && img.src) || "", genres: had.genres && had.genres.length ? had.genres : genres, format: had.format, year: had.year, score: had.score || (score && parseFloat(score.textContent)) }, () => { const r = listIcon(id); if (b.isConnected) { b.innerHTML = r.html; b.classList.toggle("on", r.on); b.title = r.label; } });
  }, true);
  window.glEps = (id) => counts.get(+id);
  // Banner "+": the sheet, never a silent add or delete.
  addEventListener("click", (e) => {
    const add = e.target.closest && e.target.closest("#hero #hAdd"); if (!add) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const hc = add.closest("#hc"), id = (hc.querySelector('.cta a[href^="#/title/"]')?.hash.split("/")[2] || ""); if (!id) return;
    const saved = lib.get(id), hist = lib.history().find((h) => String(h.id) === String(id)), logo = hc.querySelector(".tlogo");
    const peek = window.REOTAKU_MEDIA?.peek?.(id);
    const metaP = /^catalog:/.test(id) ? Promise.resolve(() => null) : alMeta([id]).catch(() => () => null);
    metaP.then((m) => {
      const x = (m && m(id)) || {};
      openList({ id, title: logo?.alt || hc.querySelector("h1")?.textContent || peek?.title || "", poster: saved?.poster || hist?.poster || peek?.poster || x.coverImage?.extraLarge || x.coverImage?.large || "", genres: x.genres || peek?.genres || saved?.genres, format: x.format || peek?.format, year: x.seasonYear || peek?.year, score: (x.averageScore && x.averageScore / 10) || peek?.score },
        () => { const on = !!lib.get(id); add.innerHTML = ic(on ? "badge" : "plus", 22); add.setAttribute("aria-pressed", on); add.setAttribute("aria-label", on ? "En mi lista" : "Añadir a mi lista"); });
    });
  }, true);

  /* ---------- Explorar ---------- */
  const SORT = [["TRENDING_DESC", "Tendencias"], ["POPULARITY_DESC", "Populares"], ["SCORE_DESC", "Mejor valorados"], ["START_DATE_DESC", "Nuevos"], ["SOON", "Próximos"]];
  const FORMATS = [["TV", "Series"], ["MOVIE", "Películas"], ["OVA", "OVA"], ["ONA", "ONA"], ["SPECIAL", "Especiales"]];
  const STATUS = [["RELEASING", "En emisión"], ["FINISHED", "Finalizadas"], ["NOT_YET_RELEASED", "Próximamente"]];
  const MEDIA_GENRES = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama", "Family", "Fantasy", "History", "Horror", "Mystery", "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Thriller", "War", "Western"];
  const TILES = ["Action", "Romance", "Fantasy", "Comedy", "Adventure", "Drama", "Supernatural", "Sci-Fi", "Sports", "Mystery", "Slice of Life", "Horror"];
  const year = new Date().getFullYear(), YEARS = Array.from({ length: 30 }, (_, i) => String(year + 1 - i));
  const FIELDS = "id title{romaji} coverImage{extraLarge large color} genres format seasonYear averageScore episodes status nextAiringEpisode{episode}";
  const counts = new Map();
  const QUICK = [["season", "Esta temporada"], ["airing", "En emisión"], ["movies", "Películas"], ["short", "Cortas"], ["gems", "Joyas ocultas"], ["classic", "Clásicos"]];
  const seasonNow = () => { const d = new Date(); return ["WINTER", "SPRING", "SUMMER", "FALL"][Math.floor(d.getMonth() / 3)]; };
  const quickArgs = { season: () => [`season:${seasonNow()}`, `seasonYear:${new Date().getFullYear()}`], airing: () => ["status:RELEASING"], movies: () => ["format:MOVIE"], short: () => ["format:TV", "episodes_lesser:14", "averageScore_greater:72"], gems: () => ["averageScore_greater:77", "popularity_lesser:70000", "popularity_greater:4000"], classic: () => ["startDate_lesser:20100101", "averageScore_greater:79"] };
  /* The last Explorar, kept while the app is open: coming back paints everything at once. */
  let memory = null;
  const FMT = { TV: "Serie", TV_SHORT: "Serie", MOVIE: "Película", OVA: "OVA", ONA: "ONA", SPECIAL: "Especial" };
  const featured = async (rows) => {
    const pick = rows.filter((m) => m.status !== "NOT_YET_RELEASED").slice(0, 6);
    return Promise.all(pick.map(async (m) => {
      const a = await Promise.race([artFor({ anilistId: m.id, title: m.title.romaji }, m).catch(() => null), new Promise((r) => setTimeout(r, 1800, null))]);
      return { id: m.id, title: m.title.romaji, img: (a && a.posterClean || "").replace(/\/t\/p\/(w\d+|original)\//, "/t/p/w780/") || (a && a.backdrop || "").replace(/\/t\/p\/(w\d+|original)\//, "/t/p/w780/") || sharp(m.id) || m.coverImage?.extraLarge || "", fb: m.coverImage?.extraLarge || m.coverImage?.large || "", logo: a && a.logo ? a.logo.replace(/\/t\/p\/(original|w1280|w780)\//, "/t/p/w500/") : "", k: m.status === "RELEASING" ? "En emisión" : FMT[m.format] || "", f: [m.averageScore && "★ " + (m.averageScore / 10).toFixed(1), FMT[m.format], (m.genres || []).slice(0, 2).map(genreLabel).join(", ")].filter(Boolean).join(" · ") };
    }));
  };
  const featHTML = (xs) => xs.filter((x) => x.img).map((x, i) => `<a class="xf" href="#/title/${x.id}" aria-label="${E((typeof spanishTitles !== "undefined" && spanishTitles.get(String(x.id))) || x.title)}"><img src="${E(proxied(x.img))}" ${x.fb && x.fb !== x.img ? `data-fb="${E(proxied(x.fb))}"` : ""} alt="" loading="eager" ${i < 2 ? 'fetchpriority="high"' : ""} decoding="async"><span class="xf-t"><small>${E(x.k)}</small>${x.logo ? `<img src="${E(proxied(x.logo))}" alt="${E((typeof spanishTitles !== "undefined" && spanishTitles.get(String(x.id))) || x.title)}" decoding="async" onerror="var b=document.createElement('b');b.textContent=this.alt||'';this.replaceWith(b);">` : `<b>${E((typeof spanishTitles !== "undefined" && spanishTitles.get(String(x.id))) || x.title)}</b>`}<span>${E(x.f)}</span></span></a>`).join("");
  let run = 0;

  // Kept on the device: Explorar paints from the last visit at once and refreshes behind it.
  const keep = (k, v) => { try { localStorage.setItem("glc:" + k, JSON.stringify({ t: Date.now(), v })); } catch {} };
  const kept = (k, max) => { try { const x = JSON.parse(localStorage.getItem("glc:" + k) || "null"); return x && Date.now() - x.t < max ? x.v : null; } catch { return null; } };
  const sharp = (id) => { try { return (P101[id] && P101[id].p) || ""; } catch { return ""; } };
  const sharpen = () => {};
  const tileArt = async () => {
    const old = kept("tiles", 3 * 864e5); if (old) return old;
    const q = "query{" + TILES.map((g, i) => `g${i}:Page(perPage:8){media(type:ANIME,isAdult:false,genre:"${g}",sort:TRENDING_DESC){id title{romaji english} bannerImage coverImage{extraLarge} seasonYear format}}`).join(" ") + "}";
    const d = await al(q, {}, "glx:tiles"), used = new Set();
    const pick = TILES.map((g, i) => { const m = (d["g" + i]?.media || []).find((x) => x.bannerImage && !used.has(x.id)); if (m) used.add(m.id); return m; });
    const art = [];
    // TMDB backdrops are sharper than banners; three at a time so nothing else waits.
    for (let i = 0; i < pick.length; i += 3) art.push(...await Promise.all(pick.slice(i, i + 3).map((m) => m ? Promise.race([artFor({ anilistId: m.id, title: m.title?.romaji || "" }, m), new Promise((r) => setTimeout(r, 5000, null))]).then((a) => (a && a.backdrop ? a.backdrop.replace("/t/p/w1280/", "/t/p/w780/") : m.bannerImage)).catch(() => m.bannerImage) : "")));
    keep("tiles", art);
    return art;
  };
  const card = (m, n = 9) => {
    const st = listIcon(m.id), title = (typeof spanishTitles !== "undefined" && spanishTitles.get(String(m.id))) || m.title.romaji || "";
    const score = m.averageScore ? (m.averageScore / 10).toFixed(1) : "";
    return `<a class="xpc" href="#/title/${m.id}" data-id="${m.id}" data-g="${E((m.genres || []).join("|"))}" data-f="${E(m.format || "")}" data-y="${m.seasonYear || ""}" data-s="${m.averageScore ? m.averageScore / 10 : ""}" data-p="${E(m.coverImage?.extraLarge || m.coverImage?.large || "")}" aria-label="${E(title)}" style="--c:${/^#[0-9a-f]{6}$/i.test(m.coverImage?.color || "") ? m.coverImage.color : "#1a1a1c"}">
      <img src="${E(sharp(m.id) || proxied(m.coverImage?.extraLarge || m.coverImage?.large || ""))}" alt="" ${n < 6 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${score ? `<b class="rt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3 6.2 20.4l1.2-6.5L2.6 9.4l6.5-.8z"/></svg>${score}</b>` : ""}
      <span class="xpc-i"><h3>${E(title)}</h3><small>${E([((m.genres || [])[0] && (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(genreLabel(m.genres[0])) : genreLabel(m.genres[0]))) || m.seasonYear || ""].filter(Boolean).join("  "))}</small>
      <span class="xpc-m"><span data-n="sub" hidden>${I.cc}<b></b></span><span data-n="dub" hidden>${I.mic}<b></b></span></span></span>
      <button type="button" class="xpc-b${st.on ? " on" : ""}" aria-label="${E(st.label)}">${st.html}</button></a>`;
  };
  window.glCard = card; window.glAskCounts = (g, ids) => askCounts(g, ids);
  const paintCounts = (grid) => { for (const a of grid.querySelectorAll(".xpc:not([data-c])")) { if (!/^\d+$/.test(String(a.dataset.id))) continue; const c = counts.get(+a.dataset.id); if (!c) continue; a.dataset.c = 1; for (const k of ["sub", "dub"]) if (c[k]) { const s = a.querySelector(`[data-n="${k}"]`); s.hidden = false; s.querySelector("b").textContent = c[k]; } } };
  const askCounts = (grid, ids) => { const need = ids.filter((i) => /^\d+$/.test(String(i)) && !counts.has(+i)); if (!need.length) return paintCounts(grid); api("/lookup?anilist=" + need.join(","), 36e5).then((j) => { for (const x of list(j)) if (x.anilistId) counts.set(x.anilistId, x.episodes || {}); paintCounts(grid); }).catch(() => {}); };

  function explore(q, movies) {
    const isMovies = movies === true || movies === "movies", isSeries = movies === "series", isMixed = isMovies || isSeries;
    const me = ++run, get = (k) => (q && q.get && q.get(k)) || "";
    const explicitKind = get("kind");
    const f = { sort: SORT.some((s) => s[0] === get("s")) ? get("s") : window.GL && SORT.some((s) => s[0] === GL.get("sort")) ? GL.get("sort") : "TRENDING_DESC", genre: get("genre"), format: isMovies ? "MOVIE" : isSeries ? "TV" : get("format"), year: get("year"), status: get("status"), quick: "", kind: explicitKind || (isMixed ? "catalog" : "all") };
    f.tags = (get("tags") || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 5);
    const back = !isMixed && !explicitKind && memory && window.glBackTo && window.glBackTo.split("?")[0] === location.hash.split("?")[0] ? memory : null;
    if (back) { const t = f.tags; Object.assign(f, back.f); if (t.length) f.tags = t; f.tags = f.tags || []; }
    const headingFor = (k) => isMovies ? "Películas" : isSeries ? "Series y TV" : k === "anime" ? "Anime" : k === "movie" ? "Películas" : k === "tv" ? "Series y TV" : k === "turkish" ? "Series turcas" : "Explorar";
    const heading = headingFor(f.kind);
    const quickBar = isMixed
      ? `<div class="xp-quick xp-mix" role="group" aria-label="Fuente">${[["catalog", isMovies ? "Películas" : "Series TV"], ["anime", "Anime"], ["all", "Todo"]].map(([k, n]) => `<button type="button" data-mix="${k}" aria-pressed="${f.kind === k}">${n}</button>`).join("")}</div>`
      : `<div class="xp-quick xp-mix" role="group" aria-label="Fuente">${[["all", "Todo"], ["anime", "Anime"], ["movie", "Películas"], ["tv", "Series TV"], ["turkish", "Series turcas"]].map(([k, n]) => `<button type="button" data-mix="${k}" aria-pressed="${f.kind === k}">${n}</button>`).join("")}${QUICK.map(([k, n]) => `<button type="button" data-quick="${k}" aria-pressed="false">${n}</button>`).join("")}</div>`;
    app.innerHTML = `<div class="gl-explore"><header class="xp-h"><h1>${heading}</h1></header>
      <button type="button" class="xp-search">${I.search}<span>${isMixed ? (isMovies ? "Buscar películas y anime" : "Buscar series y anime") : "Buscar anime, películas y series"}</span></button>
      <div class="rail xp-feat" aria-label="Destacados">${'<span class="xf sk"></span>'.repeat(2)}</div>
      ${quickBar}
      <section class="xp-tiles-s"><h2>Géneros</h2><div class="rail xp-tiles">${TILES.map((g) => `<button type="button" class="xp-tile" data-g="${E(g)}"><span>${E(genreLabel(g))}</span></button>`).join("")}</div></section>
      <div class="xp-bar"><div class="xp-sorts" role="tablist">${SORT.map(([k, n]) => `<button type="button" role="tab" data-s="${k}">${n}</button>`).join("")}</div><button type="button" class="xp-filter" aria-label="Filtros">${I.sliders}<i hidden></i></button></div>
      <div class="xp-active" hidden></div><div class="xp-grid"></div><div class="xp-end" role="status"></div></div>`;
    const el = app.querySelector(".gl-explore"), grid = el.querySelector(".xp-grid"), end = el.querySelector(".xp-end"), act = el.querySelector(".xp-active");
    let page = 0, busy = false, more = true, token = 0;
    const feat = el.querySelector(".xp-feat"), all = [];
    const alive = () => me === run && el.isConnected;
    const isAnimeSaga = (sg) => {
      const list = sg?.entries || sg?.items || [];
      return list.length > 0 && list.every((it) => !String(it?.id || "").startsWith("catalog:"));
    };
    const isNonAnimeKind = () => (isMixed && f.kind === "catalog") || (!isMixed && (f.kind === "movie" || f.kind === "tv" || f.kind === "turkish"));
    const searchPlaceholderFor = () => {
      const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
      if (isMovies || f.kind === "movie") return tr(f.kind === "anime" ? "Buscar anime" : "Buscar películas");
      if (isSeries || f.kind === "tv") return tr(f.kind === "anime" ? "Buscar anime" : "Buscar series");
      if (f.kind === "anime") return tr("Buscar anime");
      if (f.kind === "turkish") return tr("Buscar series turcas");
      return tr("Buscar anime, películas y series");
    };
    const sagaListForKind = () => {
      const allSagas = (window.REOTAKU_SAGAS && window.REOTAKU_SAGAS.list) || [];
      if (!allSagas.length || f.kind === "turkish") return [];
      if (f.kind === "anime") return allSagas.filter(isAnimeSaga);
      if (isMixed ? f.kind === "catalog" : (f.kind === "movie" || f.kind === "tv")) return allSagas.filter((s) => !isAnimeSaga(s));
      return allSagas;
    };
    const useSagaSpotlight = () => !isMixed && sagaListForKind().length > 0;
    const renderSagaSpotlight = () => {
      if (!alive()) return;
      const sgList = sagaListForKind();
      if (!sgList.length) return;
      const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
      const isEn = window.REOTAKU_LOCALE && REOTAKU_LOCALE.language() !== "es";
      const locSub = (s) => {
        if (!s) return "";
        const direct = tr(s);
        if (direct !== s || !isEn) return direct;
        return s
          .replace(/\bpelículas\b/gi, "movies")
          .replace(/\bpelícula\b/gi, "movie")
          .replace(/\bseries\b/gi, "shows")
          .replace(/\btemporadas\b/gi, "seasons")
          .replace(/\bepisodios\b/gi, "episodes")
          .replace(/\btítulos\b/gi, "titles")
          .replace(/\bentregas\b/gi, "entries")
          .replace(/\barcos\b/gi, "arcs")
          .replace(/\bClásico\b/gi, "Classic")
          .replace(/\bCronológico\b/gi, "Chronological")
          .replace(/\bOrden cronológico\b/gi, "Chronological order")
          .replace(/\bOrden de estreno\b/gi, "Release order")
          .replace(/\bOrden de lanzamiento\b/gi, "Release order")
          .replace(/\bOrden de visualización\b/gi, "Watch order")
          .replace(/\bOrden recomendado\b/gi, "Recommended order")
          .replace(/\bCompleta\b/gi, "Complete")
          .replace(/\bTrilogía\b/gi, "Trilogy")
          .replace(/\bSaga completa\b/gi, "Complete saga");
      };
      feat.setAttribute("aria-label", tr("Sagas"));
      feat.innerHTML = sgList.map((sg) => {
        const count = (sg.entries || sg.items || []).length;
        const badge = count ? `${tr("Saga")} · ${count} ${tr("títulos")}` : tr("Saga");
        return `<a class="xf xf-saga" href="javascript:void(0)" data-saga-id="${E(sg.id)}" aria-label="${E(tr(sg.name))}"><img alt="" loading="eager" decoding="async"><span class="xf-t"><small>${E(badge)}</small><b>${E(tr(sg.name))}</b><span>${E(locSub(sg.sub || ""))}</span></span></a>`;
      }).join("");
      const fetchMeta = window.REOTAKU_SAGAS.meta || ((s) => window.REOTAKU_SAGAS.art(s).then((img) => ({ img, logo: "" })));
      sgList.forEach((sg, idx) => {
        fetchMeta(sg).then((m) => {
          if (!m || !feat.isConnected) return;
          const cardEl = feat.querySelector(`[data-saga-id="${sg.id}"]`);
          if (!cardEl) return;
          const im = cardEl.querySelector(":scope > img");
          const u = m.img || m.backdrop;
          if (im && u) {
            if (idx < 3) im.setAttribute("fetchpriority", "high");
            im.src = typeof proxied === "function" ? proxied(u) : u;
          }
          if (m.logo) {
            const titleEl = cardEl.querySelector(".xf-t > b");
            if (titleEl) {
              const lg = new Image();
              lg.alt = tr(sg.name);
              lg.decoding = "async";
              lg.onload = () => { if (titleEl.isConnected) titleEl.replaceWith(lg); };
              lg.src = typeof proxied === "function" ? proxied(m.logo) : m.logo;
            }
          }
        }).catch(() => {});
      });
    };
    const showFeat = (xs) => { if (useSagaSpotlight()) return; if (alive() && xs && xs.length) feat.innerHTML = featHTML(xs); };
    const scope = [isMovies ? "mov" : isSeries ? "tv" : "", f.genre, f.format, f.kind].join("|"), featKey = "feat5" + (scope === "|||" ? "" : scope), oldFeat = kept(featKey, 6 * 36e5);
    if (useSagaSpotlight()) renderSagaSpotlight();
    else if (oldFeat) showFeat2(oldFeat);
    function showFeat2(x) { if (!useSagaSpotlight()) feat.innerHTML = featHTML(x); }
    const toCardRow = (c) => ({ id: c.id, title: { romaji: c.title }, coverImage: { extraLarge: c.poster, large: c.poster, color: "#1a1a1c" }, genres: c.genres || [], format: c.format, seasonYear: c.year, averageScore: c.score ? c.score * 10 : null, backdrop: c.backdrop, mediaKind: c.mediaKind });

    let tagLab = {}; if (window.glThemes && f.tags.length) window.glThemes.labels().then((l) => { tagLab = l; paint(); }).catch(() => {});
    window.glTags = { get: () => f.tags.slice(), set: (xs) => { f.tags = xs; if (window.glThemes) window.glThemes.labels().then((l) => { tagLab = l; paint(); }).catch(() => {}); reset(); setTimeout(() => el.querySelector(".xp-bar")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); } };
    const ANIME_ONLY_TILES = new Set(["Slice of Life", "Supernatural", "Sports"]);
    const paint = () => {
      const nonAnime = isNonAnimeKind();
      el.classList.toggle("xp-non-anime", nonAnime);
      // The heading follows the source picked in the bar or in the Filter sheet.
      const h1 = el.querySelector(".xp-h h1");
      if (h1 && !isMixed) h1.textContent = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(headingFor(f.kind)) : headingFor(f.kind);
      // AniList-only genres have no movie/TV/Turkish catalogue behind them.
      el.querySelectorAll(".xp-tile").forEach((b) => { b.hidden = nonAnime && ANIME_ONLY_TILES.has(b.dataset.g) && f.genre !== b.dataset.g; });
      const thSec = el.querySelector(".th-s");
      if (thSec) thSec.hidden = nonAnime;
      const srchSpan = el.querySelector(".xp-search span");
      if (srchSpan) srchSpan.textContent = searchPlaceholderFor();
      el.querySelectorAll(".xp-sorts [data-s]").forEach((b) => { const on = b.dataset.s === f.sort; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      el.querySelectorAll("[data-quick]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.quick === f.quick));
      el.querySelectorAll("[data-mix]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mix === f.kind));
      el.querySelectorAll(".xp-tile").forEach((b) => b.classList.toggle("on", b.dataset.g === f.genre));
      const chips = [["genre", f.genre && genreLabel(f.genre)], [!isMixed && "format", !isMixed && (FORMATS.find((x) => x[0] === f.format) || [])[1]], ["status", (STATUS.find((x) => x[0] === f.status) || [])[1]], ["year", f.year], ...f.tags.map((t) => ["tag:" + t, tagLab[t] || t])].filter((x) => x && x[1]);
      act.hidden = !chips.length;
      act.innerHTML = chips.map(([k, n]) => `<button type="button" data-x="${k}" aria-label="Quitar ${E(n)}">${E(n)}<span aria-hidden="true">×</span></button>`).join("");
      const n = el.querySelector(".xp-filter i"); n.hidden = !chips.length; n.textContent = chips.length;
    };
    const load = async () => {
      if (busy || !more || !alive()) return;
      busy = true; const mine = token; page += 1;
      const plain = !isMixed && page === 1 && f.sort === "TRENDING_DESC" && !f.quick && !f.genre && !f.format && !f.year && !f.status && !f.tags.length;
      const memo = plain && f.kind === "all" && kept("first_mix1", 3 * 864e5);
      if (memo) {
        grid.innerHTML = memo.map(card).join("");
        askCounts(grid, memo.map((m) => m.id));
      } else if (page === 1) {
        grid.innerHTML = '<div class="xp-sk"></div>'.repeat(6);
      }
      const soon = f.sort === "SOON", args = ["type:ANIME", "isAdult:false", `sort:${soon ? "POPULARITY_DESC" : f.sort}`], vars = {}, defs = [];
      if (f.quick && quickArgs[f.quick]) args.push(...quickArgs[f.quick]().filter((x) => !(f.format && x.startsWith("format:")) && !(f.status && x.startsWith("status:"))));
      if (f.genre) { defs.push("$g:String"); args.push("genre:$g"); vars.g = f.genre; }
      if (f.tags.length) { defs.push("$t:[String]"); args.push("tag_in:$t", "minimumTagRank:45"); vars.t = f.tags; }
      if (f.format) args.push("format:" + f.format);
      if (/^\d{4}$/.test(f.year)) args.push("seasonYear:" + f.year);
      if (soon) args.push("status:NOT_YET_RELEASED"); else if (f.status) args.push("status:" + f.status);
      else if (f.sort === "START_DATE_DESC" && !f.quick) args.push("status_in:[RELEASING,FINISHED]", "popularity_greater:800");
      else if (f.sort === "SCORE_DESC" && !f.quick) args.push("popularity_greater:20000");
      try {
        if (!isMixed && f.kind === "turkish") {
          const tabParam = f.sort === "START_DATE_DESC" ? "episodes" : "series";
          const gParam = f.genre ? "&genre=" + encodeURIComponent(f.genre.toLowerCase()) : "";
          const resp = await fetch(`/api/reotaku-series/browse?tab=${tabParam}&page=${page}${gParam}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
          if (mine !== token || !alive()) return;
          const items = (resp && resp.items) || [];
          const trRows = items.map((x) => ({
            id: (() => { const raw = String(x.id || x.slug || ""); return raw.startsWith("turkish:") ? raw : "turkish:" + (x.slug || raw); })(),
            title: { romaji: x.title || "" },
            coverImage: { extraLarge: x.poster || "", large: x.poster || "", color: "#1a1a1c" },
            genres: x.genres && x.genres.length ? x.genres : ["Drama"],
            format: "TV",
            seasonYear: x.year || "",
            averageScore: x.score ? x.score * 10 : null,
          }));
          if (page === 1 && trRows.length) {
            const trFeat = trRows.slice(0, 5).map((m, idx) => ({
              id: m.id,
              title: m.title.romaji,
              img: m.coverImage.extraLarge,
              fb: m.coverImage.large,
              logo: "",
              k: `Top ${idx + 1} · ${window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Turco") : "Turco"}`,
              f: m.genres.slice(0, 2).map(genreLabel).join(" · "),
            }));
            showFeat(trFeat);
            grid.innerHTML = "";
          }
          const seen = new Set([...grid.querySelectorAll(".xpc")].map((a) => String(a.dataset.id)));
          grid.insertAdjacentHTML("beforeend", trRows.filter((m) => !seen.has(String(m.id))).map(card).join(""));
          more = !!(resp && resp.hasMore);
          all.push(...trRows.filter((m) => !all.some((x) => String(x.id) === String(m.id))));
          end.textContent = more ? "" : all.length ? "Has llegado al final" : "Nada con estos filtros. Quita alguno y vuelve a probar.";
          return;
        }
        const wantAnime = (!isMixed && f.kind !== "movie" && f.kind !== "tv") || (isMixed && f.kind !== "catalog");
        const wantCatalog = ((isMixed && f.kind !== "anime") || (!isMixed && f.kind !== "anime" && !f.quick && !f.tags.length)) && window.REOTAKU_MEDIA;
        const catalogBoth = !isMixed && f.kind === "all" && !f.format;
        const catalogType = (isMovies || f.kind === "movie" || f.format === "MOVIE") ? "movie" : "tv";
        const catalogSort = f.sort === "SCORE_DESC" ? "score" : f.sort === "START_DATE_DESC" ? "newest" : "";
        const [d, catalogList] = await Promise.all([
          wantAnime ? al(`query${defs.length ? "(" + defs.join(",") + ")" : ""}{Page(page:${page},perPage:${isMixed || wantCatalog ? 16 : 24}){pageInfo{hasNextPage} media(${args.join(",")}){${FIELDS}${f.tags.length > 1 ? " tags{name rank}" : ""}}}}`, vars, "glx:" + JSON.stringify(f) + page).catch(() => null) : Promise.resolve(null),
          wantCatalog
            ? (catalogBoth
                ? Promise.all([
                    window.REOTAKU_MEDIA.catalog("movie", page - 1, { genre: f.genre, year: f.year, sort: catalogSort, limit: 6 }).catch(() => []),
                    window.REOTAKU_MEDIA.catalog("tv", page - 1, { genre: f.genre, year: f.year, sort: catalogSort, limit: 6 }).catch(() => []),
                  ]).then(([ms, ts]) => { const r = []; for (let k = 0; k < Math.max(ms.length, ts.length); k++) { if (ms[k]) r.push(ms[k]); if (ts[k]) r.push(ts[k]); } r.hasMore = !!(ms?.hasMore || ts?.hasMore); return r; })
                : window.REOTAKU_MEDIA.catalog(catalogType, page - 1, { genre: f.genre, year: f.year, sort: catalogSort, limit: isMixed || f.kind === "movie" || f.kind === "tv" ? 18 : 8 }).catch(() => []))
            : Promise.resolve([]),
        ]);
        if (mine !== token || !alive()) return;
        const every_ = f.tags.length > 1 ? (m) => f.tags.every((t) => (m.tags || []).some((x) => x.name === t && x.rank >= 30)) : null;
        const animeRows = ((d && d.Page && d.Page.media) || []).filter((m) => !every_ || every_(m));
        const catalogRows = (catalogList || []).map(toCardRow);
        const rows = [];
        for (let idx = 0; idx < Math.max(catalogRows.length, animeRows.length); idx++) {
          if (catalogRows[idx]) rows.push(catalogRows[idx]);
          if (animeRows[idx]) rows.push(animeRows[idx]);
        }
        const seen = new Set([...grid.querySelectorAll(".xpc")].map((a) => String(a.dataset.id)));
        if (plain && f.kind === "all") keep("first_mix1", rows);
        if (page === 1 && !f.year && !f.status && !f.quick && !oldFeat) {
          if (isMixed || (wantCatalog && catalogList.length)) {
            const topCatalog = catalogList.slice().sort((a, b) => ((b.backdrop ? 1 : 0) - (a.backdrop ? 1 : 0)) || ((b.score || 0) - (a.score || 0))).slice(0, 3);
            const catalogFeat = topCatalog.map((x) => ({ id: x.id, title: x.title, img: x.backdrop || x.poster, fb: x.poster, logo: x.logo || "", k: x.mediaKind === "movie" ? "Película" : "Serie", f: [x.score && "★ " + (+x.score).toFixed(1), x.year, (x.genres || []).slice(0, 2).map(genreLabel).join(", ")].filter(Boolean).join(" · ") }));
            Promise.all([
              wantAnime ? featured(animeRows.slice(0, 3)) : Promise.resolve([]),
              Promise.all(topCatalog.map((x, idx) => window.REOTAKU_MEDIA.getDetail(x.id, { lite: true }).then((det) => det ? { ...catalogFeat[idx], img: det.backdrop || catalogFeat[idx].img, logo: det.logo || catalogFeat[idx].logo } : catalogFeat[idx]).catch(() => catalogFeat[idx]))),
            ]).then(([aFeat, catalogRich]) => { const mixFeat = []; for (let i = 0; i < 3; i++) { if (aFeat[i]) mixFeat.push(aFeat[i]); if (catalogRich[i]) mixFeat.push(catalogRich[i]); } keep(featKey, mixFeat); if (mixFeat.length) showFeat(mixFeat); }).catch(() => {});
          } else if (f.sort === "TRENDING_DESC" && [f.genre, f.format].join("|") === scope) {
            featured(animeRows).then((xs) => { keep(featKey, xs); if (xs.length) showFeat(xs); }).catch(() => {});
          }
        }
        if (!(memo && memo.length === rows.length && memo.every((m, i) => String(m.id) === String(rows[i].id)))) {
          if (page === 1) { grid.innerHTML = ""; seen.clear(); }
          grid.insertAdjacentHTML("beforeend", rows.filter((m) => !seen.has(String(m.id))).map(card).join(""));
        }
        sharpen(grid);
        more = !!(d && d.Page && d.Page.pageInfo && d.Page.pageInfo.hasNextPage) || !!(catalogList && catalogList.hasMore);
        all.push(...rows.filter((m) => !all.some((x) => String(x.id) === String(m.id))));
        if (!isMixed) memory = { f: { ...f }, rows: all.slice(), page, more };
        end.textContent = more ? "" : all.length ? "Has llegado al final" : "Nada con estos filtros. Quita alguno y vuelve a probar.";
        askCounts(grid, rows.map((m) => m.id));
      } catch {
        if (mine !== token || !alive()) return;
        page -= 1; if (!page) grid.innerHTML = "";
        end.innerHTML = 'No se ha podido cargar. <button type="button">Reintentar</button>';
        end.querySelector("button").onclick = () => { end.textContent = ""; load(); };
        more = false; setTimeout(() => (more = true), 1500);
      } finally { if (mine === token) busy = false; }
      // the observer only speaks when the end comes into view: if it is still there, go on
      if (mine === token && more && alive() && end.getBoundingClientRect().top < innerHeight + 900) setTimeout(load, 60); else if (mine === token && more && alive() && !end.querySelector("button")) end.innerHTML = '<div class="xp-more"><i></i><i></i><i></i></div>';
    };
    const reset = () => {
      token += 1; page = 0; all.length = 0; busy = false; more = true; end.textContent = ""; paint();
      if (useSagaSpotlight()) renderSagaSpotlight();
      else if (feat && feat.querySelector("[data-saga-id]")) feat.innerHTML = "";     // no saga cards left over on a source without sagas
      load();
    };

    el.querySelector(".xp-search").onclick = () => document.querySelector('#tabbar [data-r="search"]')?.click();
    el.addEventListener("click", (e) => {
      const sagaCard = e.target.closest("[data-saga-id]");
      if (sagaCard && window.REOTAKU_SAGAS) {
        e.preventDefault();
        const sg = window.REOTAKU_SAGAS.list.find((x) => x.id === sagaCard.dataset.sagaId);
        if (sg) window.REOTAKU_SAGAS.open(sg);
        return;
      }
      const b = e.target.closest(".xpc-b");
      if (b) {
        e.preventDefault(); e.stopPropagation();
        const a = b.closest(".xpc");
        const rawId = String(a.dataset.id || ""), cid = /^\d+$/.test(rawId) ? +rawId : rawId;
        openList({ id: cid, title: a.querySelector("h3").textContent, poster: a.dataset.p || a.querySelector("img").getAttribute("src"), genres: a.dataset.g ? a.dataset.g.split("|") : [], format: a.dataset.f, year: a.dataset.y, score: a.dataset.s }, () => { const s = listIcon(cid); b.classList.toggle("on", s.on); b.innerHTML = s.html; b.setAttribute("aria-label", s.label); });
        return;
      }
      const s = e.target.closest(".xp-sorts [data-s]"); if (s) { f.sort = s.dataset.s; s.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); return reset(); }
      const mx = e.target.closest(".xp-mix [data-mix]"); if (mx) { f.kind = mx.dataset.mix; const h1 = el.querySelector(".xp-h h1"); if (h1 && !isMixed) h1.textContent = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(headingFor(f.kind)) : headingFor(f.kind); return reset(); }
      const k = e.target.closest("[data-quick]"); if (k) { f.quick = f.quick === k.dataset.quick ? "" : k.dataset.quick; return reset(); }
      const g = e.target.closest(".xp-tile"); if (g) { f.genre = f.genre === g.dataset.g ? "" : g.dataset.g; return reset(); }
      const x = e.target.closest("[data-x]"); if (x) { if (x.dataset.x.startsWith("tag:")) f.tags = f.tags.filter((t) => "tag:" + t !== x.dataset.x); else f[x.dataset.x] = ""; return reset(); }
      if (e.target.closest(".xp-filter")) {
        const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
        const group = (k, name, opts, includeAll = true) => `<h4>${E(tr(name))}</h4><div class="xp-opts" data-k="${k}">${(includeAll ? [["", tr("Todos")], ...opts] : opts).map(([v, n]) => `<button type="button" data-v="${E(v)}" aria-pressed="${f[k] === v}">${E(n)}</button>`).join("")}</div>`;
        const kindOpts = isMixed
          ? [["all", tr("Todo")], ["catalog", tr(isMovies ? "Películas" : "Series TV")], ["anime", "Anime"]]
          : [["all", tr("Todo")], ["anime", "Anime"], ["movie", tr("Películas")], ["tv", tr("Series TV")], ["turkish", tr("Series turcas")]];
        const animeOnlyControls = !isMixed && f.kind !== "movie" && f.kind !== "tv" && f.kind !== "turkish";
        const genreSource = [...new Set([...(typeof GENRES !== "undefined" ? GENRES : []), ...MEDIA_GENRES])].sort((a, b) => genreLabel(a).localeCompare(genreLabel(b)));
        const animeOnlyBox = isMixed ? "" : `<div class="xp-ao"${animeOnlyControls ? "" : " hidden"}>${group("format", "Formato", FORMATS.map(([v, n]) => [v, tr(n)]))}${group("status", "Estado", STATUS.map(([v, n]) => [v, tr(n)]))}</div>`;
        sheet102(tr("Filtros"), `<div class="xp-sheet">${group("kind", "Tipo", kindOpts, false)}${animeOnlyBox}${group("genre", "Género", genreSource.map((n) => [n, tr(genreLabel(n))]))}${group("year", "Año", YEARS.map((y) => [y, y]))}<button type="button" class="xp-go">${E(tr("Ver resultados"))}</button></div>`, (sheet, close) => {
          sheet.addEventListener("click", (ev) => {
            const o = ev.target.closest(".xp-opts button");
            if (o) {
              const box = o.parentElement; f[box.dataset.k] = o.dataset.v; box.querySelectorAll("button").forEach((z) => z.setAttribute("aria-pressed", z === o));
              if (box.dataset.k === "kind" && !isMixed) {
                const ao = sheet.querySelector(".xp-ao"), animeOk = !/^(movie|tv|turkish)$/.test(f.kind);
                if (ao) ao.hidden = !animeOk;
                if (!animeOk) { f.format = ""; f.status = ""; }
              }
              return;
            }
            if (ev.target.closest(".xp-go")) { close(); reset(); }
          });
        });
      }
    });
    const io = new IntersectionObserver((en) => { if (en.some((z) => z.isIntersecting)) load(); }, { rootMargin: "900px 0px" });
    io.observe(end);
    onLeave(() => { run += 1; io.disconnect(); window.glTags = null; });
    tileArt().then((art) => { if (alive()) el.querySelectorAll(".xp-tile").forEach((b, i) => { if (art[i]) b.style.setProperty("--art", `url("${proxied(art[i])}")`); }); }).catch(() => {});
    if (back) {
      page = back.page; more = back.more; all.push(...back.rows); paint();
      grid.innerHTML = all.map((m, n) => card(m, n)).join(""); askCounts(grid, all.map((m) => m.id)); sharpen(grid);
    } else reset();
  }
  // Warm it up while Home is idle, so the first visit is instant too.
  setTimeout(() => {
    const warm = () => {
      if (!kept("first", 6 * 36e5)) al(`query{Page(page:1,perPage:24){pageInfo{hasNextPage} media(type:ANIME,isAdult:false,sort:TRENDING_DESC){${FIELDS}}}}`, {}, "glx:" + JSON.stringify({ sort: "TRENDING_DESC", genre: "", format: "", year: "", status: "" }) + 1).then((d) => {
        const ms = d.Page.media || [];
        keep("first", ms);
        ms.slice(0, 6).forEach((m) => { new Image().src = sharp(m.id) || proxied(m.coverImage?.extraLarge || ""); });
        if (!kept("feat4", 6 * 36e5) && ms.length) featured(ms).then((xs) => keep("feat4", xs)).catch(() => {});
      }).catch(() => {});
      tileArt().catch(() => {});
    };
    window.requestIdleCallback ? requestIdleCallback(warm, { timeout: 2500 }) : warm();
  }, 4500);
  function explore4k(q) {
    const me = ++run;
    const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
    const SORTS4K = [["popular", "Populares"], ["score", "Mejor valorados"], ["newest", "Nuevos"]];
    const GENRES4K = [["", "Todo"], ["Action", "Acción"], ["Sci-Fi", "Ciencia ficción"], ["Adventure", "Aventura"], ["Drama", "Drama"], ["Crime", "Crimen"], ["Thriller", "Suspense"], ["Fantasy", "Fantasía"]];
    const state = { sort: "popular", genre: (q && q.get && q.get("genre")) || "" };

    app.innerHTML = `<div class="gl-explore gl-explore-4k">
      <header class="xp-h xp-h4k"><h1>${E(tr("Calidad 4K"))}</h1><span class="xp-h4k-pill">2160p UHD</span></header>
      <button type="button" class="xp-search">${I.search}<span>${E(tr("Buscar en 4K"))}</span></button>
      <div class="rail xp-feat" aria-label="${E(tr("Destacados"))}">${'<span class="xf sk"></span>'.repeat(2)}</div>
      <div class="xp-quick xp-mix" role="group" aria-label="${E(tr("Géneros"))}">${GENRES4K.map(([k, n]) => `<button type="button" data-g4k="${E(k)}" aria-pressed="${state.genre === k}">${E(tr(n))}</button>`).join("")}</div>
      <div class="xp-bar"><div class="xp-sorts" role="tablist">${SORTS4K.map(([k, n]) => `<button type="button" role="tab" data-s4k="${k}" class="${state.sort === k ? "on" : ""}" aria-selected="${state.sort === k}">${E(tr(n))}</button>`).join("")}</div></div>
      <div class="xp-grid">${'<div class="xp-sk"></div>'.repeat(6)}</div>
      <div class="xp-end" role="status"></div>
    </div>`;

    const el = app.querySelector(".gl-explore-4k"), feat = el.querySelector(".xp-feat"), grid = el.querySelector(".xp-grid"), end = el.querySelector(".xp-end");
    const alive = () => me === run && el.isConnected;
    let allItems = [];

    const normGenre = (g) => String(g || "").toLowerCase().replace("science fiction", "sci-fi");
    const card4k = (x, idx) => {
      const id = String(x.id || ""), st = listIcon(id), title = x.title || "";
      const score = x.score ? (+x.score).toFixed(1) : "";
      const g0 = (x.genres || [])[0] ? tr(genreLabel(x.genres[0])) : "";
      const sub = [x.year, g0].filter(Boolean).join(" · ");
      return `<a class="xpc" href="#/title/${E(id)}" data-id="${E(id)}" data-g="${E((x.genres || []).join("|"))}" data-f="${E(x.format || "MOVIE")}" data-y="${x.year || ""}" data-s="${score}" data-p="${E(x.poster || "")}" aria-label="${E(title)}" style="--c:#141417">
        <img src="${E(proxied(x.poster || x.backdrop || ""))}" alt="" ${idx < 6 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${score ? `<b class="rt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3 6.2 20.4l1.2-6.5L2.6 9.4l6.5-.8z"/></svg>${score}</b>` : ""}
        <span class="xpc-i"><h3>${E(title)}</h3><small>${E(sub)}</small><span class="xpc-m"><span class="xpc-4k">4K UHD</span></span></span>
        <button type="button" class="xpc-b${st.on ? " on" : ""}" aria-label="${E(st.label)}">${st.html}</button></a>`;
    };

    const renderGrid = () => {
      if (!alive()) return;
      el.querySelectorAll("[data-g4k]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g4k === state.genre));
      el.querySelectorAll("[data-s4k]").forEach((b) => { const on = b.dataset.s4k === state.sort; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      let rows = allItems.slice();
      if (state.genre) {
        const want = state.genre.toLowerCase();
        rows = rows.filter((x) => (x.genres || []).some((g) => normGenre(g) === want));
      }
      if (state.sort === "score") rows.sort((a, b) => (b.score || 0) - (a.score || 0));
      else if (state.sort === "newest") rows.sort((a, b) => (+b.year || 0) - (+a.year || 0));
      if (!rows.length) {
        grid.innerHTML = "";
        end.textContent = tr("Nada con estos filtros. Quita alguno y vuelve a probar.");
        return;
      }
      grid.innerHTML = rows.map(card4k).join("");
      end.textContent = `${rows.length} ${tr("títulos 4K verificados")}`;
    };

    el.querySelector(".xp-search").onclick = () => document.querySelector('#tabbar [data-r="search"]')?.click();
    el.addEventListener("click", (e) => {
      const sagaCard = e.target.closest("[data-saga-id]");
      if (sagaCard && window.REOTAKU_SAGAS) {
        e.preventDefault();
        const sg = window.REOTAKU_SAGAS.list.find((x) => x.id === sagaCard.dataset.sagaId);
        if (sg) window.REOTAKU_SAGAS.open(sg);
        return;
      }
      const b = e.target.closest(".xpc-b");
      if (b) {
        e.preventDefault(); e.stopPropagation();
        const a = b.closest(".xpc"), rawId = String(a.dataset.id || ""), cid = /^\d+$/.test(rawId) ? +rawId : rawId;
        openList({ id: cid, title: a.querySelector("h3").textContent, poster: a.dataset.p || a.querySelector("img").getAttribute("src"), genres: a.dataset.g ? a.dataset.g.split("|") : [], format: a.dataset.f, year: a.dataset.y, score: a.dataset.s }, () => { const s = listIcon(cid); b.classList.toggle("on", s.on); b.innerHTML = s.html; b.setAttribute("aria-label", s.label); });
        return;
      }
      const g = e.target.closest("[data-g4k]"); if (g) { state.genre = g.dataset.g4k; return renderGrid(); }
      const s = e.target.closest("[data-s4k]"); if (s) { state.sort = s.dataset.s4k; return renderGrid(); }
    });

    (async () => {
      const catalog4k = window.REOTAKU_MEDIA ? await window.REOTAKU_MEDIA.catalog("4k", 0, { limit: 60 }).catch(() => []) : [];
      const local4k = (typeof store !== "undefined" ? store.get("verified4k", []) : []) || [];
      const seen = new Set();
      allItems = [...(catalog4k || []), ...local4k].filter((x) => {
        const id = String((typeof idOf === "function" ? idOf(x) : x && x.id) || "");
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      if (!alive()) return;
      if (!allItems.length) {
        feat.hidden = true;
        grid.innerHTML = "";
        end.innerHTML = emptyBox(tr("Aún no hay títulos 4K verificados"), tr("Cuando reproduzcas una película, serie o episodio en 2160p aparecerá aquí automáticamente."), `<a class="btn white" href="#/movies">${E(tr("Explorar películas"))}</a>`);
        return;
      }
      const topFeat = allItems.slice(0, 6);
      const makeFeat = (x, det) => ({
        id: x.id,
        title: x.title,
        img: (det && det.poster) || x.poster || (det && det.backdrop) || x.backdrop || "",
        fb: x.poster || x.backdrop || "",
        logo: (det && det.logo) || x.logo || "",
        k: "4K UHD",
        f: [x.score && "★ " + (+x.score).toFixed(1), x.year, (x.genres || []).slice(0, 2).map((gn) => tr(genreLabel(gn))).join(", ")].filter(Boolean).join(" · "),
      });
      feat.innerHTML = featHTML(topFeat.map((x) => makeFeat(x, null)));
      renderGrid();
      if (window.REOTAKU_MEDIA) {
        Promise.all(topFeat.map((x) => window.REOTAKU_MEDIA.getDetail(x.id, { lite: true }).then((det) => makeFeat(x, det)).catch(() => makeFeat(x, null))))
          .then((rich) => { if (alive() && rich.length) feat.innerHTML = featHTML(rich); })
          .catch(() => {});
      }
    })();
    onLeave(() => { run += 1; });
  }
  /* ---------- 18+ section: a locked, separate space with two parts that share one design.
     Hentai (series, uncensored first, real categories, endless pages) and Shorts (vertical feed).
     The gate needs a 5-second hold so nobody walks in by accident. ---------- */
  const X18_CATS = [
    { k: "unc", l: "Sin censura", genre: "hentai-sin-censura" },
    { k: "new", l: "Recientes" },
    { k: "top", l: "Top", sort: "top" },
    { k: "harem", l: "Harem", genre: "harem" },
    { k: "milfs", l: "MILF", genre: "milfs" },
    { k: "tetonas", l: "Pechos grandes", genre: "tetonas" },
    { k: "romance", l: "Romance", genre: "romance" },
    { k: "ecchi", l: "Ecchi", genre: "ecchi" },
    { k: "yuri", l: "Yuri", genre: "yuri" },
    { k: "yaoi", l: "Yaoi", genre: "yaoi" },
    { k: "gay", l: "Gay", genre: "gay" },
    { k: "furry", l: "Furry", genre: "furry" },
    { k: "waifus", l: "Waifus", genre: "waifus" },
    { k: "tsundere", l: "Tsundere", genre: "tsundere" },
    { k: "anal", l: "Anal", genre: "anal" },
    { k: "bbw", l: "BBW", genre: "bbw" },
  ];
  const X18_LOCK = svg('<rect x="5" y="10.5" width="14" height="10" rx="2.6"/><path d="M8.5 10.5V7.6a3.5 3.5 0 0 1 7 0v2.9"/>');
  const X18_CHECK = svg('<path d="m6 12.5 4 4 8-9"/>');
  const HOLD_MS = 5000;

  function hentaiGate(q, tr, H) {
    app.innerHTML = `<div class="gl-explore gl-explore-hentai x18"><div class="x18-gate" role="dialog" aria-modal="true" aria-labelledby="x18g-t">
      <span class="x18-gate-b">18+</span>
      <h1 id="x18g-t">${E(tr("Contenido para adultos"))}</h1>
      <p>${E(tr("Esta sección es solo para mayores de 18 años y está separada del resto de RE:OTAKU. Se bloquea de nuevo al cerrar la app."))}</p>
      <button type="button" class="x18-hold" data-hold aria-describedby="x18g-h">
        <svg class="x18-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="x18-ring-p" cx="60" cy="60" r="54" pathLength="100"/></svg>
        <span class="x18-hold-i">${X18_LOCK}</span><span class="x18-hold-n" aria-hidden="true"></span>
      </button>
      <p class="x18-hold-t" id="x18g-h" aria-live="polite">${E(tr("Mantén pulsado 5 segundos para confirmar que tienes 18 años o más"))}</p>
      <button type="button" class="x18-gate-no" data-age-no>${E(tr("Volver al inicio"))}</button>
    </div></div>`;
    const btn = app.querySelector("[data-hold]"), ring = btn.querySelector(".x18-ring-p"), num = btn.querySelector(".x18-hold-n"), ico = btn.querySelector(".x18-hold-i");
    let t0 = 0, raf = 0, p = 0, done = false;
    const paint = () => { ring.style.strokeDashoffset = String(100 - p * 100); btn.style.setProperty("--p", p.toFixed(3)); num.textContent = p > 0 && p < 1 ? String(Math.ceil((1 - p) * HOLD_MS / 1000)) : ""; };
    const tick = (now) => {
      p = Math.min(1, (now - t0) / HOLD_MS); paint();
      if (p >= 1) {
        done = true; btn.classList.add("ok"); ico.innerHTML = X18_CHECK;
        try { navigator.vibrate && navigator.vibrate(18); } catch {}
        H.confirmAge(); setTimeout(() => exploreHentai(q), 380); return;
      }
      raf = requestAnimationFrame(tick);
    };
    const start = (e) => { if (done || t0) return; if (e && e.preventDefault) e.preventDefault(); try { e && e.pointerId != null && btn.setPointerCapture(e.pointerId); } catch {} cancelAnimationFrame(raf); t0 = performance.now() - p * HOLD_MS; btn.classList.add("on"); raf = requestAnimationFrame(tick); };
    const stop = () => {
      if (done || !t0) return; t0 = 0; btn.classList.remove("on"); cancelAnimationFrame(raf);
      const from = p, r0 = performance.now(); // ease the ring back so an early release is obvious
      const back = (now) => { const k = Math.min(1, (now - r0) / 260); p = from * (1 - k); paint(); if (k < 1 && !t0) raf = requestAnimationFrame(back); };
      raf = requestAnimationFrame(back);
    };
    btn.addEventListener("pointerdown", start);
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => btn.addEventListener(n, stop));
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    btn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) start(e); });
    btn.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") stop(); });
    btn.addEventListener("click", (e) => e.preventDefault());
    app.querySelector("[data-age-no]").onclick = () => { location.hash = "#/"; };
    onLeave(() => { cancelAnimationFrame(raf); });
  }

  function exploreHentai(q) {
    const me = ++run;
    const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
    const H = window.REOTAKU_HENTAI;
    if (!H || !H.isAgeVerified()) return hentaiGate(q, tr, H || { confirmAge() {} });

    let query = (q && q.get && q.get("q")) || "", cat = X18_CATS[0], page = 1, loading = false, hasMore = true, items = [], seen = new Set();
    let tail = false; // a category that ran out keeps going with the whole catalogue (endless scroll)

    app.innerHTML = `<div class="gl-explore gl-explore-hentai x18">
      <header class="x18-h"><div class="x18-h-t"><small>18+ · ${E(tr("Privado"))}</small><h1>${E(tr("Zona 18+"))}</h1></div>
        <button type="button" class="x18-lock" data-hexit aria-label="${E(tr("Salir y bloquear"))}">${X18_LOCK}<span>${E(tr("Salir"))}</span></button></header>
      <section class="x18-pane" data-pane="h">
        <label class="xp-hsearch">${I.search}<input type="search" value="${E(query)}" placeholder="${E(tr("Buscar en Hentai"))}" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button" data-hclr ${query ? "" : "hidden"} aria-label="${E(tr("Borrar"))}">×</button></label>
        <div class="x18-cats" role="group" aria-label="${E(tr("Categorías"))}">${X18_CATS.map((c, i) => `<button type="button" data-cat="${c.k}" aria-pressed="${i === 0 && !query}">${E(tr(c.l))}</button>`).join("")}</div>
        <div class="x18-sub"><h2></h2><span></span></div>
        <div class="x18-grid"></div>
        <div class="xp-end" role="status"></div>
      </section>
    </div>`;

    const el = app.querySelector(".x18");
    const grid = el.querySelector(".x18-grid"), end = el.querySelector(".xp-end"), subH = el.querySelector(".x18-sub h2"), subN = el.querySelector(".x18-sub span");
    const input = el.querySelector(".xp-hsearch input"), clr = el.querySelector("[data-hclr]");
    const alive = () => me === run && el.isConnected;

    const card = (x, idx) => `<a class="x18-c" href="#/title/${E(x.id)}" data-id="${E(x.id)}" data-f="18+" aria-label="${E(x.title)}">
      <span class="x18-c-p"><img src="${E(x.poster || "")}" alt="" ${idx < 6 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${x.uncensored ? `<em>${E(tr("Sin censura"))}</em>` : ""}</span>
      <b>${E(x.title)}</b></a>`;
    const skel = (n) => '<span class="x18-c x18-sk"><span class="x18-c-p"></span><b></b></span>'.repeat(n);
    const head = () => { subH.textContent = query ? `“${query}”` : tr(cat.l); subN.textContent = items.length ? `${items.length} ${tr("títulos")}` : ""; };

    const loadPage = async (reset = false) => {
      if (!alive() || (loading && !reset)) return;
      const ticket = ++loadT;
      if (reset) { page = 1; items = []; seen = new Set(); hasMore = true; tail = false; grid.innerHTML = skel(9); end.textContent = ""; head(); }
      if (!hasMore) return;
      loading = true;
      try {
        const res = query ? await H.search(query) : await H.browse(page, tail ? {} : { genre: cat.genre, sort: cat.sort });
        if (!alive() || ticket !== loadT) return;
        const fresh = (res || []).filter((x) => !seen.has(x.id) && seen.add(x.id));
        if (reset) grid.innerHTML = "";
        const at = items.length; items.push(...fresh);
        grid.insertAdjacentHTML("beforeend", fresh.map((x, i) => card(x, at + i)).join(""));
        hasMore = !query && !!res.hasMore && (fresh.length > 0 || res.length > 0);
        page += 1;
        if (!hasMore && !query && !tail && cat.k !== "new") { // category finished: carry on with everything else
          tail = true; page = 1; hasMore = true;
          grid.insertAdjacentHTML("beforeend", `<h3 class="x18-more">${E(tr("Más hentai"))}</h3>`);
        }
        head();
        end.textContent = items.length ? (hasMore ? "" : tr("Has llegado al final")) : tr("Nada encontrado con ese nombre.");
        if (hasMore && !fresh.length) setTimeout(() => { if (alive() && !loading) loadPage(false); }, 0);
        else if (hasMore && end.getBoundingClientRect().top < innerHeight + 900) setTimeout(() => { if (alive() && !loading) loadPage(false); }, 0);
      } catch {
        if (!alive() || ticket !== loadT) return;
        if (reset) grid.innerHTML = "";
        end.innerHTML = `${E(tr("No se ha podido cargar."))} <button type="button">${E(tr("Reintentar"))}</button>`;
        end.querySelector("button").onclick = () => { hasMore = true; loadPage(reset || !items.length); };
        hasMore = false;
      } finally { if (ticket === loadT) loading = false; }
    };
    let loadT = 0;

    let timer = 0;
    const setCat = (k) => {
      cat = X18_CATS.find((c) => c.k === k) || X18_CATS[0];
      el.querySelectorAll("[data-cat]").forEach((b) => b.setAttribute("aria-pressed", String(!query && b.dataset.cat === cat.k)));
      const b = el.querySelector(`[data-cat="${cat.k}"]`); b && b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    };
    const triggerSearch = () => { query = input.value.trim(); clr.hidden = !query; setCat(cat.k); loadPage(true); };
    input.oninput = () => { clr.hidden = !input.value.trim(); clearTimeout(timer); timer = setTimeout(triggerSearch, 380); };
    input.onkeydown = (e) => { if (e.key === "Enter") { clearTimeout(timer); triggerSearch(); input.blur(); } };
    clr.onclick = () => { input.value = ""; triggerSearch(); };
    el.querySelector("[data-hexit]").onclick = () => { H.revokeAge(); location.hash = "#/"; };
    el.addEventListener("click", (e) => {
      const c = e.target.closest("[data-cat]"); if (!c) return;
      if (c.dataset.cat === cat.k && !query) return;
      if (query) { query = ""; input.value = ""; clr.hidden = true; }
      setCat(c.dataset.cat); loadPage(true);
      const top = el.querySelector(".x18-cats").getBoundingClientRect().top + scrollY - 70; if (scrollY > top) scrollTo({ top, behavior: "smooth" });
    });
    const io = new IntersectionObserver((en) => { if (en.some((z) => z.isIntersecting) && hasMore && !loading) loadPage(false); }, { rootMargin: "900px 0px" });
    io.observe(end);
    onLeave(() => { run += 1; loadT += 1; clearTimeout(timer); io.disconnect(); });
    head();
    loadPage(true);
  }
  window.pageBrowse = function (q, movies) { return explore(q, movies); };
  window.pageGenres = function () { return explore(new URLSearchParams(), false); };
  window.page4k = function (q) { return explore4k(q); };
  window.pageHentai = function (q) { return exploreHentai(q); };
  try { pageBrowse = window.pageBrowse; pageGenres = window.pageGenres; page4k = window.page4k; pageHentai = window.pageHentai; } catch {}

  // Synopsis always in Spanish when the app is in Spanish: our text, then TMDB's, then on-device translation.
  const synDone = new Map();
  const english = (t) => { const w = t.toLowerCase().match(/[a-záéíóúñ']+/g) || []; const n = (list) => w.filter((x) => list.includes(x)).length; return n(["the", "and", "of", "is", "with", "his", "her", "their", "to", "that", "who", "are"]) > n(["el", "la", "los", "las", "de", "que", "y", "en", "un", "una", "su", "con"]); };
  const synCache = new Map();
  window.glSyn = async (id, lang) => {
    const k = id + lang; if (synCache.has(k)) return synCache.get(k);
    const d = await al("query($id:Int){Media(id:$id){description(asHtml:false)}}", { id: +id }, "glsyn:" + id);
    const text = String(d.Media.description || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\(Source:[^)]*\)[\s\S]*/i, "").replace(/\s+/g, " ").trim(); if (!text) return "";
    let out = text;
    if (lang !== "en") {
      const lines = (text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [text]).map((x) => x.trim()).filter(Boolean).slice(0, 30);
      const j = await (await fetch("/api/es?to=" + lang + "&q=" + encodeURIComponent(lines.join("\n").slice(0, 1750)))).json();
      out = Array.isArray(j.out) && j.out.length ? j.out.join(" ") : "";
    }
    if (out) synCache.set(k, out); return out;
  };
  async function spanishSyn() {
    const el = document.getElementById("syn"), id = (location.hash.match(/^#\/title\/(\d+)/) || [])[1];
    const lang = window.REOTAKU_LOCALE && window.REOTAKU_LOCALE.language ? window.REOTAKU_LOCALE.language() : "es";
    if (!el || !id) return;
    const es = lang === "es";
    let text = el.textContent.trim(); if (text.length < 40) return;
    if (!es) { // catalogue text is Spanish: other languages start again from the original
      if (el.dataset.gl === id + lang) return; el.dataset.gl = id + lang;
      const out0 = await window.glSyn(id, lang).catch(() => ""); const now = document.getElementById("syn"); if (out0 && now && location.hash.startsWith("#/title/" + id)) { now.dataset.gl = id + lang; now.textContent = out0; } return;
    }
    if (!english(text)) return;
    const put = (t) => { const now = document.getElementById("syn"); if (now && location.hash.startsWith("#/title/" + id) && english(now.textContent) && now.textContent !== t) now.textContent = t; };
    if (synDone.has(id)) { const t = synDone.get(id); if (t) put(t); return; }
    synDone.set(id, "");
    let out = "";
    if (es) try { out = (HOME_HERO_ART[id] || {}).synopsis || ""; } catch {}
    if (es && !out) try { const a = await artFor({ anilistId: +id, title: document.querySelector("#dTitle h1")?.textContent || "" }, {}); if (a && a.localizedSynopsis && !english(a.localizedSynopsis)) out = a.localizedSynopsis; } catch {}
    if (!out) try {
      const lines = (text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [text]).map((x) => x.trim()).filter(Boolean); let q = ""; const take = [];
      for (const l of lines) { if (q.length + l.length > 1700 || take.length >= 40) break; q += l + "\n"; take.push(l); }
      const j = await (await fetch("/api/es?to=" + lang + "&q=" + encodeURIComponent(take.join("\n")))).json();
      if (j && Array.isArray(j.out) && j.out.length === take.length) out = j.out.join(" ");
    } catch {}
    if (!out || english(out)) { setTimeout(() => synDone.delete(id), 15000); return; }
    synDone.set(id, out); put(out);
  }

  // Tall key art for a title, fetched and decoded once; "" when there is none. Failures are not cached.
  const tallArt = new Map();
  const loadTall = (tid) => {
    if (!tallArt.has(tid)) tallArt.set(tid, (async () => {
      let p = ""; try { p = (P101[tid] && P101[tid].p) || ""; } catch {}
      const u = p || (typeof artFor === "function" ? await artFor({ anilistId: +tid }, {}).then((a) => a && a.posterClean) : "");
      if (!u) return "";
      const bigSz = root.classList.contains("app-android") ? "w780" : "original";
      const big = (typeof proxied === "function" ? proxied : (x) => x)(String(u).replace(/\/t\/p\/(w\d+|original)\//, `/t/p/${bigSz}/`));
      const im = new Image(); im.decoding = "async"; im.src = big; await im.decode(); // decoded first: no blank frame when painted
      return big;
    })().catch(() => { tallArt.delete(tid); return ""; }));
    return tallArt.get(tid);
  };
  // VIS-15 (owner: "the artwork loads 2 times and is different"): from the moment a title opens, its header art stays
  // hidden (html.gl-tall-pending) until the tall art is painted or known missing, so the wide art never shows and then
  // swaps. Released after 3 s at the latest; a tall art that arrives later is dropped instead of swapped in.
  const titleId = () => (location.hash.match(/^#\/title\/(\d+)/) || [])[1];
  let holdTimer = 0;
  const releaseArt = () => { clearTimeout(holdTimer); root.classList.remove("gl-tall-pending"); };
  const holdArt = () => { if (root.classList.contains("gl-tall-pending")) return; root.classList.add("gl-tall-pending"); holdTimer = setTimeout(releaseArt, 3000); };
  // Start as soon as a title opens, not when its header is built (~2 s later on a cold start).
  addEventListener("hashchange", () => { releaseArt(); const tid = titleId(); if (tid && matchMedia("(orientation: portrait)").matches) { holdArt(); loadTall(tid); } });

  /* ---------- title page: play + list, then one row of glass buttons; a back button in the header ---------- */
  const title = () => {
    const hdr = document.getElementById("hdr");
    if (hdr && !hdr.querySelector(".gl-back")) {
      const b = document.createElement("button"); b.type = "button"; b.className = "gl-back"; b.setAttribute("aria-label", "Atrás"); b.innerHTML = I.back;
      b.onclick = () => { if (window.glBack) window.glBack(); else location.hash = "#/"; };
      hdr.prepend(b);
    }
    if (root.dataset.r105 !== "title") return;
    const acts = document.querySelector("#app .dpage .dmain > .acts");
    if (acts) {
      let row = acts.querySelector(":scope > .gl-acts");
      const loose = [...acts.children].filter((c) => c !== row && !c.matches("a.btn, .menu"));
      if (loose.length) { if (!row) { row = document.createElement("div"); row.className = "gl-acts"; acts.append(row); } row.append(...loose); }
      if (row && !row.querySelector(".dl107-tbtn") && window.__dlTitleBtn) window.__dlTitleBtn();
    }
    spanishSyn();
    const art = document.getElementById("dArt");
    // TALL-31 (owner: "where's Luffy? this is a wall"): on a portrait phone the title header is tall, so it wears the
    // show's tall textless key art (the poster card's art, at full size); the wide TMDB backdrop stays the fallback.
    if (art && matchMedia("(orientation: portrait)").matches) {
      const tid = (location.hash.match(/^#\/title\/(\d+)/) || [])[1];
      if (art.dataset.tallSrc) { if (!art.style.backgroundImage.includes(art.dataset.tallSrc)) { art.style.backgroundImage = `url("${art.dataset.tallSrc}")`; art.style.backgroundPosition = "50% 14%"; art.classList.remove("soft"); } }
      else if (tid && art.dataset.tallFor !== tid) {
        art.dataset.tallFor = tid;
        holdArt(); // a cold start straight onto a title has no hashchange
        loadTall(tid).then((big) => {
          if (titleId() !== tid) return; // another title opened meanwhile; its own hold applies
          if (big && art.isConnected && art.dataset.tallFor === tid && root.classList.contains("gl-tall-pending")) {
            art.dataset.tallSrc = big; const put = () => { if (!art.style.backgroundImage.includes(big)) { art.style.backgroundImage = `url("${big}")`; art.style.backgroundPosition = "50% 14%"; art.classList.remove("soft"); } }; put(); new MutationObserver(put).observe(art, { attributes: true, attributeFilter: ["style"] }); // later backdrop writers (full-size upgrade, backdropFor) would put the wide art back
          }
          requestAnimationFrame(releaseArt);
        });
      }
    }
    if (art && !root.classList.contains("app-android") && !art.dataset.tallSrc && /\/t\/p\/w1280\//.test(art.style.backgroundImage)) {
      const url = art.style.backgroundImage.replace("/t/p/w1280/", "/t/p/original/"), src = (url.match(/url\("?([^")]+)/) || [])[1];
      if (src && art.dataset.gl !== src) { art.dataset.gl = src; const im = new Image(); im.onload = () => { if (art.isConnected) art.style.backgroundImage = url; }; im.src = src; }
    }
  };
  window.glOnChange(title);
  if (/^#\/(browse|genres|movies|series|4k|hentai)\b/.test(location.hash) && typeof route === "function") route();

  /* ---------- Smooth horizontal mouse wheel + mouse drag panning for carousels (fine pointers only) ---------- */
  const RAIL_SEL = "#app .rail, #app .tr-rail, #app .wo-rail, #app .gl-tiles, #app .xp-quick, #app .xp-sorts, #app .ch-cols, #app .nv-c, #app .cast106-r";
  let drag = null, suppressClickUntil = 0;
  if (matchMedia("(pointer: fine)").matches) {
  document.addEventListener("wheel", (e) => {
    const rail = e.target.closest && e.target.closest(RAIL_SEL);
    if (!rail || e.ctrlKey || rail.scrollWidth <= rail.clientWidth + 2) return;
    const dx = Math.abs(e.deltaX), dy = Math.abs(e.deltaY);
    // Let vertical wheel scroll the Browse page naturally over tall featured cards unless Shift is held
    const useVertical = dy > dx && (e.shiftKey || !rail.matches(".xp-feat"));
    const delta = useVertical ? e.deltaY : (dx >= dy ? e.deltaX : 0);
    if (!delta) return;
    const prevBehavior = rail.style.scrollBehavior;
    const prevSnap = rail.style.scrollSnapType;
    rail.style.scrollBehavior = "auto";
    rail.style.scrollSnapType = "none";
    rail.dataset.dragScroll = "1";
    const before = rail.scrollLeft;
    rail.scrollLeft += delta;
    rail.style.scrollBehavior = prevBehavior;
    clearTimeout(rail._dsTimer);
    rail._dsTimer = setTimeout(() => {
      rail.style.scrollSnapType = prevSnap;
      delete rail.dataset.dragScroll;
    }, 180);
    if (Math.abs(rail.scrollLeft - before) > 0.5 || (delta > 0 && rail.scrollLeft < rail.scrollWidth - rail.clientWidth - 1) || (delta < 0 && rail.scrollLeft > 1)) {
      e.preventDefault();
    }
  }, { passive: false });
  document.addEventListener("dragstart", (e) => {
    if (e.target.closest && e.target.closest(RAIL_SEL)) e.preventDefault();
  }, true);
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const rail = e.target.closest && e.target.closest(RAIL_SEL);
    if (!rail || rail.scrollWidth <= rail.clientWidth + 2) return;
    drag = {
      rail, x0: e.clientX, s0: rail.scrollLeft, moved: false, id: e.pointerId,
      prevSnap: rail.style.scrollSnapType, prevBehavior: rail.style.scrollBehavior,
    };
  }, { passive: true });
  document.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved && Math.abs(dx) > 5) {
      drag.moved = true;
      drag.rail.dataset.dragScroll = "1";
      drag.rail.style.scrollBehavior = "auto";
      drag.rail.style.scrollSnapType = "none";
      drag.rail.classList.add("is-dragging");
      try { drag.rail.setPointerCapture(drag.id); } catch {}
    }
    if (drag.moved) {
      drag.rail.scrollLeft = drag.s0 - dx;
      if (e.cancelable) e.preventDefault();
    }
  }, { passive: false });
  const endDrag = (e) => {
    if (!drag || (e.pointerId != null && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    if (d.moved) {
      suppressClickUntil = performance.now() + 200;
      try { d.rail.releasePointerCapture(d.id); } catch {}
      d.rail.style.scrollBehavior = d.prevBehavior || "";
      d.rail.style.scrollSnapType = d.prevSnap || "";
      d.rail.classList.remove("is-dragging");
      setTimeout(() => { delete d.rail.dataset.dragScroll; }, 120);
    }
  };
  document.addEventListener("pointerup", endDrag, { passive: true });
  document.addEventListener("pointercancel", endDrag, { passive: true });
  document.addEventListener("click", (e) => {
    if (performance.now() < suppressClickUntil && e.target.closest && e.target.closest(RAIL_SEL)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  }
})();
