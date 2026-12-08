/* RE:OTAKU Manga: #/manga (browse) and #/manga/<AniList id> (title page).
   Catalogue, covers, banners and summaries come from AniList (type MANGA). Reading needs a source; the reader and
   the source extensions (see EXTENSIONS-PLAN.md) plug in at READ below. Nothing here touches the anime pages. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const app = () => document.getElementById("app");
  const tu = (t) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(t) : t);
  const ui = () => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es");
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const plain = (h) => String(h || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\(Source:[\s\S]*$/i, "").replace(/\s+/g, " ").trim();
  const ask = (q, v, key) => (typeof al === "function" ? al(q, v || {}, key) : fetch(`/api/al?q=${encodeURIComponent(q)}&v=${encodeURIComponent(JSON.stringify(v || {}))}`).then((r) => r.json()).then((j) => j.data || j));
  const F = "id title{romaji english native} synonyms coverImage{extraLarge large color} bannerImage format countryOfOrigin isAdult chapters volumes status averageScore startDate{year} genres description(asHtml:false)";
  const FC = "id title{romaji english native} synonyms coverImage{extraLarge large color} format countryOfOrigin isAdult status averageScore startDate{year} genres";
  const pickEnSyn = (m) => {
    const syns = Array.isArray(m.synonyms) ? m.synonyms : [];
    return syns.find((s) => typeof s === "string" && s.length >= 3 && s.length <= 72 && /^[A-Za-z0-9\s:'"!?&.,\-+/()]+$/.test(s) && !/(?:eseo|ege|nyeon|ui\s|eul\s|reul\s)/i.test(s)) || "";
  };
  const nameOf = (m) => (ui() === "ja" && m.title.native) || m.title.english || (m.countryOfOrigin === "KR" && pickEnSyn(m)) || m.title.romaji || m.title.native || "";
  const KIND = { JP: "Manga", KR: "Manhwa", CN: "Manhua", TW: "Manhua" };
  const kind = (m) => (m.format === "NOVEL" ? tu("Novela ligera") : m.format === "ONE_SHOT" ? "One-shot" : KIND[m.countryOfOrigin] || "Manga");
  const GEN = { Action: "Acción", Adventure: "Aventura", Comedy: "Comedia", Drama: "Drama", Ecchi: "Ecchi", Fantasy: "Fantasía", Horror: "Terror", "Mahou Shoujo": "Mahō shōjo", Mecha: "Mecha", Music: "Música", Mystery: "Misterio", Psychological: "Psicológico", Romance: "Romance", "Sci-Fi": "Ciencia ficción", "Slice of Life": "Recuentos de la vida", Sports: "Deportes", Supernatural: "Sobrenatural", Thriller: "Suspense" };
  const genre = (g) => tu(GEN[g] || g || "");
  // summaries arrive in English; Spanish and the other languages get them through the app's translator, English as is
  // official chapters hosted elsewhere: name the site that actually hosts it (not every link is MANGA Plus)
  const EXT_SITE = { "mangaplus.shueisha.co.jp": "MANGA Plus", "webnovel.com": "Webnovel", "tappytoon.com": "TappyToon", "pocketcomics.com": "Pocket Comics", "tapas.io": "Tapas", "webtoons.com": "WEBTOON", "comikey.com": "Comikey", "azuki.co": "Azuki", "inkr.com": "INKR", "bilibilicomics.com": "BiliBili Comics", "lezhin.com": "Lezhin", "manta.net": "Manta", "kmanga.kodansha.com": "K MANGA", "viz.com": "VIZ" };
  const extName = (u) => { try { const h = new URL(u).hostname.replace(/^www[.]/, ""); const k = Object.keys(EXT_SITE).find((d) => h === d || h.endsWith("." + d)); return k ? EXT_SITE[k] : h; } catch { return tu("Oficial"); } };
  const SYN = new Map();
  const syn = (m) => { const t = plain(m.description); if (!t || ui() === "en") return Promise.resolve(t); const k = ui() + m.id; if (!SYN.has(k)) SYN.set(k, fetch("/api/es?sl=en&to=" + ui() + "&q=" + encodeURIComponent(t.slice(0, 1800))).then((r) => r.json()).then((j) => (j && j.out && j.out.length ? j.out.join(" ") : t), () => t)); return SYN.get(k); };
  const STATUS = { RELEASING: "En publicación", FINISHED: "Finalizado", NOT_YET_RELEASED: "Próximamente", HIATUS: "En pausa", CANCELLED: "Cancelado" };
  const ICON = {
    find: "M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z",
    save: "M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z",
    saved: "M200,48V224a8,8,0,0,1-12.23,6.78L128,193.43,68.23,230.78A8,8,0,0,1,56,224V48A16,16,0,0,1,72,32H184A16,16,0,0,1,200,48Z",
    book: "M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z",
    back: "M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z",
    tune: "M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24a16,16,0,1,1-16,16A16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z",
    star: "M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z",
  };
  // LANG-31 (owner): the app's language IS the manga language — Spanish app: Spanish titles and chapters; anything else: English
  // your language first, then English for every chapter nobody translated (owner, 2 Dec: "read any manga, no matter how many chapters")
  const MD_UI = { es: ["es-la", "es"], pt: ["pt-br", "pt"], fr: ["fr"], it: ["it"], de: ["de"], ja: ["ja"], ko: ["ko"], tr: ["tr"], hi: ["hi"], vi: ["vi"], zh: ["zh", "zh-hk"] };
  const MD_NAME = { es: "Español", en: "English", pt: "Português", fr: "Français", it: "Italiano", de: "Deutsch", ja: "日本語", ko: "한국어", tr: "Türkçe", hi: "हिन्दी", vi: "Tiếng Việt", zh: "中文" };
  // the reader's own pick from the chapter list ("" = follow the app language); English means English only
  const mgLangPref = () => { let v = ""; try { v = JSON.parse(localStorage.getItem("yoru:mgLangPref") || '""'); } catch {} return v === "en" || MD_UI[v] ? v : ""; };
  const mgLangBase = () => mgLangPref() || (MD_UI[ui()] ? ui() : "en");
  const mdLangs = () => { const b = mgLangBase(); return b === "en" ? ["en"] : [...MD_UI[b], "en"]; };
  // the two choices offered inline: the app language (Spanish for an English app) and English
  const mgLangChoices = () => { const own = MD_UI[ui()] ? ui() : "es"; return [own, "en"]; };
  const svg = (d, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  window.glMangaIcon = ICON.book;

  /* ---------- cards and sections: the same shapes, radii and type as the anime pages ---------- */
  const card = (m, rank) => `<a class="mg-card" href="#/manga/${E(m.id)}"><span class="mg-cv" style="background:${E(m.coverImage.color || "#1c1f26")}"><img loading="lazy" decoding="async" src="${E(m.coverImage.extraLarge || m.coverImage.large)}" alt="">${rank ? `<b class="mg-rank">${rank}</b>` : ""}${m.isAdult ? `<b class="mg-18">18+</b>` : ""}${m.averageScore ? `<b class="rt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3 6.2 20.4l1.2-6.5L2.6 9.4l6.5-.8z"/></svg>${(m.averageScore / 10).toFixed(1)}</b>` : ""}</span><span class="mg-t">${E(nameOf(m))}</span><span class="mg-s">${E([kind(m), (m.genres || [])[0] && genre(m.genres[0])].filter(Boolean).join(" · "))}</span></a>`;
  const sec = (title, sub, body) => `<section class="sec wrap mg-sec"><div class="sh"><div class="sh-t"><h2>${E(tu(title))}</h2>${sub ? `<p>${E(tu(sub))}</p>` : ""}</div></div>${body}</section>`;
  const row = (title, sub, list, ranked) => list.length ? sec(title, sub, `<div class="mg-rail">${list.slice(0, 12).map((m, i) => card(m, ranked && i < 10 ? i + 1 : 0)).join("")}</div>`) : "";
  const searchBar = () => `<div class="mg-search wrap"><label>${svg(ICON.find, 20)}<input type="search" placeholder="${E(tu("Buscar manga, manhwa…"))}" aria-label="${E(tu("Buscar manga, manhwa…"))}" autocomplete="off" spellcheck="false"></label><button type="button" class="mg-18btn${adultOn() ? " on" : ""}" aria-pressed="${adultOn()}" title="${E(tu("Contenido +18"))}">18+</button></div>`;
  const skeleton = () => `<div class="mg-hero mg-sk"></div>${[1, 2, 3].map(() => `<section class="sec wrap mg-sec"><div class="sh"><div class="sh-t"><h2 class="mg-skt"></h2></div></div><div class="mg-rail">${'<span class="mg-card mg-skc"></span>'.repeat(6)}</div></section>`).join("")}`;

  /* ---------- #/manga ---------- */
  // Settings › Privacy › 18+: adult titles join the rows and the search (AniList isAdult, MangaDex erotica/pornographic)
  const adultOn = () => !!(window.GL && GL.get("adult"));
  const AD = () => (adultOn() ? "" : "isAdult:false,");
  const ROWS = [
    ["Tendencias", "Lo más leído esta semana", "sort:TRENDING_DESC", true],
    ["Manhwa en tendencia", "Webtoons coreanos del momento", "countryOfOrigin:KR,sort:TRENDING_DESC", true],
    ["Manhwa populares", "Webtoons a todo color", "countryOfOrigin:KR,sort:POPULARITY_DESC"],
    ["Manhwa de acción y fantasía", "Combates, mazmorras y sistemas", 'countryOfOrigin:KR,genre_in:["Action","Fantasy"],sort:POPULARITY_DESC'],
    ["Manhwa de romance", "Drama, realeza y comedia romántica", 'countryOfOrigin:KR,genre:"Romance",sort:POPULARITY_DESC'],
    ["Manhwa mejor valorados", "Los favoritos de la comunidad", "countryOfOrigin:KR,sort:SCORE_DESC,popularity_greater:10000"],
    ["En publicación", "Capítulos nuevos cada semana", "status:RELEASING,sort:POPULARITY_DESC"],
    ["Mejor valorados", "Clásicos que no fallan", "sort:SCORE_DESC,popularity_greater:20000"],
    ["Acción", "", 'genre:"Action",sort:TRENDING_DESC'],
    ["Fantasía", "", 'genre:"Fantasy",sort:TRENDING_DESC'],
    ["Romance", "", 'genre:"Romance",sort:TRENDING_DESC'],
    ["Aventura", "", 'genre:"Adventure",sort:TRENDING_DESC'],
    ["Comedia y vida diaria", "", 'genre_in:["Comedy","Slice of Life"],sort:TRENDING_DESC'],
    ["Misterio y suspense", "", 'genre_in:["Mystery","Thriller"],sort:POPULARITY_DESC'],
    ["Terror y psicológico", "", 'genre_in:["Horror","Psychological"],sort:POPULARITY_DESC'],
    ["Ciencia ficción", "", 'genre:"Sci-Fi",sort:POPULARITY_DESC'],
    ["Deportes", "", 'genre:"Sports",sort:POPULARITY_DESC'],
    ["Manhua", "Cultivo, artes marciales y más", "countryOfOrigin:CN,sort:POPULARITY_DESC"],
    ["Novelas ligeras", "Las historias detrás del anime", "format:NOVEL,sort:POPULARITY_DESC"],
  ];
  const MG_ORIGINS = [
    ["all", "Todo"],
    ["KR", "Manhwa"],
    ["JP", "Manga"],
    ["CN", "Manhua"],
    ["NOVEL", "Novelas ligeras"],
  ];
  const MG_CATS = [
    "", "Action", "Fantasy", "Romance", "Adventure", "Drama", "Comedy",
    "Supernatural", "Mystery", "Psychological", "Sci-Fi", "Horror",
    "Slice of Life", "Sports", "Thriller", "Ecchi",
  ];
  const MG_SORTS = [
    ["TRENDING_DESC", "Tendencia"],
    ["POPULARITY_DESC", "Popular"],
    ["SCORE_DESC", "Nota"],
    ["START_DATE_DESC", "Nuevo"],
  ];
  let mgState = { origin: "all", genre: "", sort: "TRENDING_DESC" };
  let homeRun = 0;
  async function renderHome() {
    const run = ++homeRun, box = app(); if (!box) return;
    const filterBar = `<div class="mg-filters wrap">
      <div class="mg-origins" role="group" aria-label="${E(tu("Formato"))}">${MG_ORIGINS.map(([k, l]) => `<button type="button" data-mgo="${k}" aria-pressed="${mgState.origin === k}">${E(tu(l))}</button>`).join("")}</div>
      <div class="mg-cats" role="group" aria-label="${E(tu("Géneros"))}">${MG_CATS.map((g) => `<button type="button" data-mgg="${E(g)}" aria-pressed="${mgState.genre === g}">${E(g ? genre(g) : tu("Todos"))}</button>`).join("")}</div>
      <div class="mg-sorts" role="tablist" aria-label="${E(tu("Ordenar"))}">${MG_SORTS.map(([k, l]) => `<button type="button" role="tab" data-mgs="${k}" aria-selected="${mgState.sort === k}">${E(tu(l))}</button>`).join("")}</div>
    </div>`;
    box.innerHTML = `<div class="mg-page">${searchBar()}${filterBar}<div class="mg-results" hidden></div><div class="mg-browse" hidden></div><div class="mg-home">${skeleton()}</div></div>`;
    scrollTo({ top: 0, behavior: "instant" });
    const home = box.querySelector(".mg-home"), browse = box.querySelector(".mg-browse");
    wireSearch(box, home, browse);

    // Filtered / category infinite-scroll browser (Manhwa / Manga / Manhua / Light Novels + Genre + Sort)
    let bRun = 0, bPage = 0, bBusy = false, bMore = true, bObs = null;
    const isFiltered = () => mgState.origin !== "all" || !!mgState.genre || mgState.sort !== "TRENDING_DESC";
    const syncFilterUI = () => {
      box.querySelectorAll("[data-mgo]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mgo === mgState.origin)));
      box.querySelectorAll("[data-mgg]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mgg === mgState.genre)));
      box.querySelectorAll("[data-mgs]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mgs === mgState.sort)));
    };
    const loadBrowsePage = async (reset = false) => {
      if (reset) {
        bRun++; bPage = 0; bBusy = false; bMore = true;
        if (bObs) { bObs.disconnect(); bObs = null; }
        browse.innerHTML = `<div class="mg-grid wrap">${'<span class="mg-card mg-skc"></span>'.repeat(12)}</div><div class="mg-bend"></div>`;
      }
      if (bBusy || !bMore || !browse.isConnected) return;
      bBusy = true; const mine = bRun; bPage += 1;
      const args = ["type:MANGA", AD() ? "isAdult:false" : ""].filter(Boolean);
      if (mgState.origin === "NOVEL") args.push("format:NOVEL");
      else if (mgState.origin !== "all") args.push("countryOfOrigin:" + mgState.origin);
      if (mgState.genre) args.push(`genre:${JSON.stringify(mgState.genre)}`);
      args.push(`sort:${mgState.sort}`);
      if (mgState.sort === "SCORE_DESC") args.push("popularity_greater:2500");
      try {
        const key = `mg-br2:${adultOn() ? 1 : 0}:${mgState.origin}:${mgState.genre}:${mgState.sort}:${bPage}`;
        const d = await ask(`query{Page(page:${bPage},perPage:28){pageInfo{hasNextPage} media(${args.join(",")}){${FC}}}}`, {}, key);
        if (mine !== bRun || !browse.isConnected) return;
        const items = (d && d.Page && d.Page.media) || [];
        const grid = browse.querySelector(".mg-grid"), end = browse.querySelector(".mg-bend");
        if (bPage === 1) grid.innerHTML = "";
        const seen = new Set([...grid.querySelectorAll(".mg-card")].map((a) => a.getAttribute("href")));
        const fresh = items.filter((m) => !seen.has("#/manga/" + m.id));
        grid.insertAdjacentHTML("beforeend", fresh.map((m) => card(m)).join(""));
        bMore = !!(d && d.Page && d.Page.pageInfo && d.Page.pageInfo.hasNextPage) && items.length > 0;
        if (!grid.children.length) {
          end.innerHTML = `<p class="mg-none">${E(tu("Sin resultados"))}</p>`;
        } else if (bMore) {
          end.innerHTML = `<button type="button" class="mg-more">${E(tu("Cargar más"))}</button>`;
          end.querySelector("button").onclick = () => { window.reotakuHaptic?.("light"); loadBrowsePage(false); };
          if (!bObs && "IntersectionObserver" in window) {
            bObs = new IntersectionObserver(([e]) => { if (e.isIntersecting) loadBrowsePage(false); }, { rootMargin: "320px" });
            bObs.observe(end);
          }
        } else {
          end.innerHTML = "";
        }
      } catch {
        if (mine !== bRun || !browse.isConnected) return;
        bPage = Math.max(0, bPage - 1);
        const end = browse.querySelector(".mg-bend");
        if (end) {
          end.innerHTML = `<button type="button" class="mg-more">${E(tu("Reintentar"))}</button>`;
          end.querySelector("button").onclick = () => loadBrowsePage(false);
        }
      } finally { if (mine === bRun) bBusy = false; }
    };
    const applyFilterMode = () => {
      syncFilterUI();
      const qVal = (box.querySelector(".mg-search input")?.value || "").trim();
      if (qVal.length >= 2) return;
      const filt = isFiltered();
      home.hidden = filt;
      browse.hidden = !filt;
      if (filt) loadBrowsePage(true);
    };
    box.querySelector(".mg-filters").addEventListener("click", (e) => {
      const o = e.target.closest("[data-mgo]"), g = e.target.closest("[data-mgg]"), s = e.target.closest("[data-mgs]");
      if (o) { window.reotakuHaptic?.("light"); mgState.origin = o.dataset.mgo; applyFilterMode(); }
      else if (g) { window.reotakuHaptic?.("light"); mgState.genre = g.dataset.mgg; applyFilterMode(); }
      else if (s) { window.reotakuHaptic?.("light"); mgState.sort = s.dataset.mgs; applyFilterMode(); }
    });
    if (isFiltered()) {
      home.hidden = true;
      browse.hidden = false;
      loadBrowsePage(true);
    }

    // Fetch primary Manhwa/Manga rails first (lean fragment FC for fast <600ms first paint, full F only for spotlight row 0),
    // then lazily append the second batch of category rails right below so AniList complexity stays low.
    const rowsUsed = adultOn() ? [...ROWS.slice(0, 3), ["Manhwa +18", "Solo para adultos", "isAdult:true,countryOfOrigin:KR,sort:POPULARITY_DESC"], ["Manga +18", "", "isAdult:true,countryOfOrigin:JP,sort:TRENDING_DESC"], ...ROWS.slice(3)] : ROWS;
    const splitAt = Math.min(8, rowsUsed.length);
    const buildBatch = (slice, off, withHeroDesc) => "query{" + slice.map((r, j) => `r${off + j}:Page(perPage:20){media(type:MANGA,${/isAdult:true/.test(r[2]) ? "" : "isAdult:false,"}${r[2]}){${withHeroDesc && off + j === 0 ? F : FC}}}`).join(" ") + "}";
    let d1 = null;
    try {
      d1 = await ask(buildBatch(rowsUsed.slice(0, splitAt), 0, true), {}, "mg-home-v4a" + (adultOn() ? ":18" : ""));
    } catch { d1 = null; }
    if (run !== homeRun || !/^#\/manga\/?$/.test(location.hash)) return;
    if (!d1) { home.innerHTML = `<div class="mg-page mg-empty"><h1>${E(tu("Manga"))}</h1><p>${E(tu("No se pudo cargar. Comprueba tu conexión."))}</p><button class="btn white" data-mg-retry>${E(tu("Reintentar"))}</button></div>`; home.querySelector("[data-mg-retry]").onclick = renderHome; return; }
    const used = new Set();
    const pickRow = (dObj, i, dedupeGlobal) => {
      const raw = (dObj["r" + i] && dObj["r" + i].media) || [];
      const rowSeen = new Set();
      const fresh = raw.filter((m) => (!dedupeGlobal || !used.has(m.id)) && !rowSeen.has(m.id) && (rowSeen.add(m.id), true));
      const picked = (fresh.length >= 6 ? fresh : raw.filter((m) => !rowSeen.has(m.id) || fresh.includes(m))).slice(0, 18);
      if (dedupeGlobal) picked.forEach((m) => used.add(m.id));
      return picked;
    };
    const firstRows = rowsUsed.slice(0, splitAt);
    const firstLists = firstRows.map((r, i) => pickRow(d1, i, i < 4));
    const spots = firstLists[0].slice(0, 6), hero = spots[0];
    const mine = LS.get("mangaRecent", []).concat(LS.get("mangaLib", [])).filter((x, i, a) => x && a.findIndex((y) => y && y.id === x.id) === i).slice(0, 14);
    const slide = (h, i) => `<section class="mg-hero${i ? "" : " on"}" data-i="${i}" ${i ? 'aria-hidden="true"' : ""}><img class="mg-hb" data-banner-state="waiting" data-banner="${E(h.coverImage.extraLarge || h.coverImage.large)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} style="--mgc:${E(h.coverImage.color || "#111")}"><span class="mg-hv"></span>
        <div class="mg-hc"><img class="mg-hp" alt="" decoding="async"><span class="mg-k">${E(kind(h))} · #${i + 1} ${E(tu("esta semana"))}</span><h1>${E(nameOf(h))}</h1><span class="mg-hm">${h.averageScore ? `★ ${(h.averageScore / 10).toFixed(1)} · ` : ""}${E([kind(h), tu(STATUS[h.status] || ""), (h.genres || []).slice(0, 2).map(genre).join(" · ")].filter(Boolean).join(" · "))}</span>
        <p class="mg-hs">${ui() === "en" ? E(plain(h.description)) : ""}</p><a class="btn white mg-go" href="#/manga/${h.id}" ${i ? 'tabindex="-1"' : ""}>${svg(ICON.book, 18)}<span>${E(tu("Ver detalles"))}</span></a></div></section>`;
    home.innerHTML = `
      ${hero ? `<div class="mg-spot" style="--mg-n:${spots.length}">${spots.map(slide).join("")}${spots.length > 1 ? `<div class="mg-dots" role="tablist">${spots.map((h, i) => `<button type="button" role="tab" data-spot="${i}" aria-label="${E(nameOf(h))}" aria-selected="${!i}"><i></i></button>`).join("")}</div>` : ""}</div>` : ""}
      ${mine.length ? sec("Seguir leyendo", "", `<div class="mg-rail">${mine.map((x) => { const q = LS.get("mgp:" + x.id, null); return `<a class="mg-card" href="#/manga/${E(x.id)}"><span class="mg-cv"><img loading="lazy" decoding="async" src="${E(x.cover)}" alt="">${q && q.ch ? `<b class="mg-prog">${E(tu("Cap."))} ${E(q.ch)}</b>` : ""}</span><span class="mg-t">${E(x.title)}</span><span class="mg-s">${E(x.kind || "Manga")}</span></a>`; }).join("")}</div>`) : ""}
      ${firstRows.map((r, i) => row(r[0], r[1], i === 0 ? firstLists[i].filter((m) => m !== hero) : firstLists[i], r[3])).join("")}
      <div class="mg-more-rows"></div>
    `;
    if (hero) spotlight(home.querySelector(".mg-spot"), spots, run);
    // Load the remaining category rails cleanly right after first paint
    const restRows = rowsUsed.slice(splitAt);
    if (restRows.length) {
      ask(buildBatch(restRows, splitAt, false), {}, "mg-home-v4b" + (adultOn() ? ":18" : ""))
        .then((d2) => {
          if (!d2 || run !== homeRun || !home.isConnected) return;
          const host = home.querySelector(".mg-more-rows");
          if (!host) return;
          host.innerHTML = restRows.map((r, j) => row(r[0], r[1], pickRow(d2, splitAt + j, false), r[3])).join("");
        })
        .catch(() => {});
    }
  }

  // one slide at a time: artwork, logo and synopsis load when a slide first comes up (and the next one just before)
  const spotlight = (box, spots, run) => {
    const slides = [...box.querySelectorAll(".mg-hero")], dots = [...box.querySelectorAll(".mg-dots button")], ready = new Set();
    const prep = (i) => {
      if (ready.has(i)) return; ready.add(i);
      const sec = slides[i], h = spots[i];
      heroStage(sec, h); wearLogo(sec.querySelector("h1"), h);
      if (ui() !== "en") syn(h).then((t) => { const e = sec.querySelector(".mg-hs"); if (e && run === homeRun) e.textContent = t; });
    };
    let at = 0, timer = 0;
    const go = (i) => {
      i = (i + slides.length) % slides.length; if (i === at) return;
      prep(i); prep((i + 1) % slides.length);
      slides[at].classList.remove("on"); slides[at].setAttribute("aria-hidden", "true"); slides[at].querySelector(".mg-go").tabIndex = -1;
      slides[i].classList.add("on"); slides[i].removeAttribute("aria-hidden"); slides[i].querySelector(".mg-go").removeAttribute("tabindex");
      dots.forEach((d, k) => d.setAttribute("aria-selected", k === i));
      at = i; arm();
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const arm = () => { clearTimeout(timer); if (slides.length < 2 || still || (window.GL && !GL.get("heroAuto"))) return; timer = setTimeout(() => { if (!box.isConnected) return; if (document.hidden || box.matches(":hover, :focus-within")) arm(); else go(at + 1); }, 7000); };
    prep(0); if (slides.length > 1) prep(1);
    box.addEventListener("click", (e) => { const d = e.target.closest("[data-spot]"); if (d) go(+d.dataset.spot); });
    // swipe left/right
    let x0 = null, y0 = 0;
    box.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; x0 = e.clientX; y0 = e.clientY; }, { passive: true });
    box.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(at + (dx < 0 ? 1 : -1)); }, { passive: true });
    box.addEventListener("pointercancel", () => { x0 = null; });
    box.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" && e.target.closest(".mg-dots")) { go(at + 1); dots[at].focus(); } else if (e.key === "ArrowLeft" && e.target.closest(".mg-dots")) { go(at - 1); dots[at].focus(); } });
    arm();
  };

  const searchCache = new Map();
  function wireSearch(box, home, browse) {
    const input = box.querySelector(".mg-search input"), res = box.querySelector(".mg-results");
    let ticket = 0, timer;
    function drawResults(items) {
      res.innerHTML = items.length ? `<div class="mg-grid">${items.map(m => card(m)).join("")}</div>` : `<p class="mg-none">${E(tu("Sin resultados"))}</p>`;
    }
    const find = async (q, run) => {
      const current = () => run === ticket && res.isConnected;
      const langs = mdLangs(), key = langs.join(",") + (adultOn() ? "|18" : "") + "|" + q.toLowerCase();
      if (searchCache.has(key)) { drawResults(searchCache.get(key)); return; }
      try {
        const ext = window.REOTAKU_EXT, sources = ext ? await ext.of("manga-provider") : [];
        if (!current()) return;
        let items;
        // AniList knows every manga; the title page finds its chapters
        const ani = await ask(`query($q:String){Page(perPage:30){media(search:$q,type:MANGA,${AD()}sort:SEARCH_MATCH){${F}}}}`, { q }, "mg-search-meta:" + (adultOn() ? "18:" : "") + q.toLowerCase()).catch(() => null);
        const aniItems = Array.isArray(ani?.Page?.media) ? ani.Page.media : [];
        if (!current()) return;
        if (!aniItems.length && !ani) throw new Error("Invalid manga search response");
        items = aniItems;
        if (!current()) return;
        searchCache.set(key, items);
        if (searchCache.size > 20) searchCache.delete(searchCache.keys().next().value);
        drawResults(items);
      } catch {
        if (!current()) return;
        res.innerHTML = `<p class="mg-none">${E(tu("No se pudo buscar ahora."))} <button class="mg-more" type="button">${E(tu("Reintentar"))}</button></p>`;
        res.querySelector("button").onclick = () => find(q, ++ticket);
      }
    };
    const b18 = box.querySelector(".mg-18btn");
    if (b18) {
      b18.onclick = () => {
        if (!window.GL) return;
        const next = !adultOn();
        GL.set("adult", next);
        renderHome();
      };
    }
    input.addEventListener("input", () => {
      clearTimeout(timer);
      const q = input.value.trim(), run = ++ticket;
      const searching = q.length >= 2;
      const filt = mgState.origin !== "all" || !!mgState.genre || mgState.sort !== "TRENDING_DESC";
      res.hidden = !searching;
      home.hidden = searching || filt;
      if (browse) browse.hidden = searching || !filt;
      if (res.hidden) { res.replaceChildren(); return; }
      res.innerHTML = `<div class="mg-grid">${'<span class="mg-card mg-skc"></span>'.repeat(9)}</div>`;
      timer = setTimeout(() => find(q, run), 220);
    });
  }

  const HD = new Map(), norm = (t) => String(t || "").normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu, "").replace(/[^\p{Letter}\p{Number}]/gu, "");
  // HD covers: AniList tops out near 460 px; MangaDex's original for the same AniList id (690-2000 px) replaces it. Cached 30 days.
  const hdCover = (m) => {
    const isAdult = adultOn() || !!m.isAdult;
    const k = "mgHD:" + m.id + ":" + (isAdult ? 1 : 0), c = LS.get(k, null); if (c && Date.now() - c.t < 30 * 864e5) return Promise.resolve(c.u || "");
    const year = m.startDate && m.startDate.year;
    const key = m.id + ":" + (isAdult ? 1 : 0);
    if (!HD.has(key)) HD.set(key, (async () => {
      const X = window.REOTAKU_EXT; let u = "";
      if (X) for (const q of [m.title.english, m.title.romaji, ...(m.synonyms || [])].filter(Boolean).slice(0, 3)) {
        const hits = await X.call("mangadex", "search", { query: q, year, adult: isAdult }).catch(() => null);
        const h = hits?.find(hit => hit.image && hit.al === m.id) || hits?.find(hit => hit.image && norm(hit.title) === norm(q));
        if (h) { u = h.image.replace(/\.512\.jpg$/, ""); break; }
      }
      LS.set(k, { t: Date.now(), u }); return u;
    })());
    return HD.get(key);
  };
  // MangaDex refuses hot-linked images: through the app's source image proxy, with the user agent its API rules ask for
  const viaProxy = (u) => "/api/ext-img?id=mangadex&u=" + encodeURIComponent(u) + "&h=" + b64({ "User-Agent": "RE-OTAKU/1.0 (+https://reotaku.com)" });
  const sharpen = (img, m) => {
    if (!img) return;
    const hint = img.dataset.banner || "";
    if (!window.reotakuBanner) {
      if (hint) img.src = hint;
      img.dataset.bannerState = hint ? "ready" : "empty";
      return;
    }
    window.reotakuBanner(img, {
      hint, backups: [m.coverImage.large], key: "manga:" + m.id + "|" + hint,
      backdrop: () => hdCover(m).then(url => url ? viaProxy(url) : ""),
    });
  };

  // MG-HERO-306: manhwa covers are 720 px wide; stretched across a 1200-1800 px banner they looked soft next to Home's.
  // A title with an anime gets that anime's widescreen artwork (the same TMDB art Home uses). Any other cover that is
  // too small for the banner becomes a blurred backdrop with the sharp cover shown at its own size on top.
  const ADAPT = new Map();
  const adaptArt = (m) => {
    if (!ADAPT.has(m.id)) ADAPT.set(m.id, (async () => {
      const k = "mgArt1:" + m.id, c = LS.get(k, null); if (c && Date.now() - c.t < 14 * 864e5) return c.a;
      let a = null;
      try {
        const r = await ask("query($m:Int){Media(id:$m,type:MANGA){relations{edges{relationType node{id type format title{romaji english} seasonYear}}}}}", { m: m.id }, "mg-adapt:" + m.id);
        const tv = (r?.Media?.relations?.edges || []).filter(e => e.relationType === "ADAPTATION" && e.node.type === "ANIME").map(e => e.node).sort((x, y) => (x.format === "TV") === (y.format === "TV") ? 0 : x.format === "TV" ? -1 : 1)[0];
        if (tv && typeof artFor === "function") { const x = await artFor({ anilistId: tv.id, title: tv.title.romaji, year: tv.seasonYear, format: tv.format }, { title: tv.title }); if (x && x.backdrop) a = { backdrop: x.backdrop }; }
      } catch { return null; } // not cached: try again next visit
      LS.set(k, { t: Date.now(), a }); return a;
    })());
    return ADAPT.get(m.id);
  };
  const heroStage = (sec, m) => {
    if (!sec) return;
    const img = sec.querySelector(".mg-hb"), poster = sec.querySelector(".mg-hp");
    sharpen(img, m);
    const need = () => (img.clientWidth || innerWidth) * (window.devicePixelRatio || 1);
    const stage = () => {
      if (!sec.isConnected || sec.classList.contains("mg-wide") || !img.naturalWidth) return;
      if (img.naturalWidth < need() * 0.8) { if (poster.src !== img.currentSrc) poster.src = img.currentSrc || img.src; sec.classList.add("mg-stage"); }
      else sec.classList.remove("mg-stage");
    };
    img.addEventListener("load", stage); stage();
    adaptArt(m).then((a) => {
      if (!a || !a.backdrop || !sec.isConnected) return;
      const u = need() > 1300 ? a.backdrop.replace(/\/t\/p\/w\d+\//, "/t/p/original/") : a.backdrop;
      const im = new Image(); im.decoding = "async";
      im.onload = () => { if (!sec.isConnected) return; img.removeEventListener("load", stage); sec.classList.remove("mg-stage"); sec.classList.add("mg-wide"); img.src = im.src; img.dataset.bannerState = "ready"; };
      im.src = typeof proxied === "function" ? proxied(u) : u;
    });
  };

  // the anime adaptation's title logo (TMDB) for the manga page: same artwork style as the anime pages; plain text when there is none
  const LOGO = new Map();
  const mangaLogo = (m) => {
    if (!LOGO.has(m.id)) LOGO.set(m.id, (async () => {
      const k = "mgLogo2:" + m.id, c = LS.get(k, null); if (c && Date.now() - c.t < 14 * 864e5) return c.u;
      let u = "";
      try {
        const r = await ask("query($m:Int){Media(id:$m,type:MANGA){relations{edges{relationType node{id type format title{romaji english} seasonYear}}}}}", { m: m.id }, "mg-adapt:" + m.id); /* $m, not $id: the data engine reads one-$id Media queries as anime */
        const tv = (r?.Media?.relations?.edges || []).filter(e => e.relationType === "ADAPTATION" && e.node.type === "ANIME").map(e => e.node).sort((a, b) => (a.format === "TV") === (b.format === "TV") ? 0 : a.format === "TV" ? -1 : 1)[0];
        if (tv && typeof artFor === "function") { const a = await artFor({ anilistId: tv.id, title: tv.title.romaji, year: tv.seasonYear, format: tv.format }, { title: tv.title }); u = (a && a.logo) || ""; }
      } catch {}
      LS.set(k, { t: Date.now(), u }); return u;
    })());
    return LOGO.get(m.id);
  };
  const wearLogo = (h, m) => { if (!h) return; mangaLogo(m).then(u => { if (!u || !h.isConnected) return; const im = new Image(); im.className = "mg-logo"; im.alt = nameOf(m); im.decoding = "async"; im.onload = () => { if (h.isConnected) h.replaceChildren(im); }; im.src = typeof proxied === "function" ? proxied(u) : u; }); };
  /* ---------- #/manga/<id> ---------- */
  async function renderTitle(id) {
    const box = app(); if (!box) return;
    box.innerHTML = `<div class="mg-page mg-title"><div class="mg-tb mg-sk"></div></div>`; scrollTo({ top: 0, behavior: "instant" });
    let d;
    if (id.startsWith("md-")) d = null; // links from the retired MangaDex search
    else try { d = await ask(`query($id:Int){Media(id:$id,type:MANGA){${F} staff(perPage:4,sort:RELEVANCE){edges{role node{name{full}}}} characters(perPage:12,sort:[ROLE,RELEVANCE]){nodes{id name{full} image{large}}} recommendations(perPage:12,sort:RATING_DESC){nodes{mediaRecommendation{${F}}}}}}`, { id: +id }, "mg-t-v1:" + id); } catch (e) { d = /404|not found/i.test(String(e && e.message || e)) ? {} : null; } // AniList answers a missing id with 404: "not found", not "offline"
    if (location.hash.replace(/\/$/, "") !== "#/manga/" + id) return;
    const m = d && d.Media;
    if (!m) { box.innerHTML = `<div class="mg-page mg-empty"><h1>${E(tu("Manga"))}</h1><p>${E(tu(d ? "No hemos encontrado este título." : "No se pudo cargar. Comprueba tu conexión."))}</p><button class="btn white" data-mg-retry>${E(tu("Reintentar"))}</button></div>`; box.querySelector("[data-mg-retry]").onclick = () => renderTitle(id); return; }
    const authors = (m.staff && m.staff.edges || []).filter((e) => /story|art|original/i.test(e.role)).map((e) => e.node.name.full).filter((v, i, a) => a.indexOf(v) === i).slice(0, 2);
    const recs = (m.recommendations && m.recommendations.nodes || []).map((n) => n.mediaRecommendation).filter(Boolean);
    const chars = (m.characters && m.characters.nodes || []).filter((c) => c.image && c.image.large && !/default\.jpg/.test(c.image.large));
    const meta = [kind(m), tu(STATUS[m.status] || ""), m.startDate && m.startDate.year, m.chapters ? m.chapters + " " + tu("capítulos") : "", m.volumes ? m.volumes + " " + tu("volúmenes") : ""].filter(Boolean).join(" · ");
    box.innerHTML = `<div class="mg-page mg-title">
      <div class="mg-tb">${m.bannerImage ? `<img src="${E(m.bannerImage)}" alt="">` : `<img class="mg-blur" src="${E(m.coverImage.large)}" alt="">`}<span class="mg-hv"></span></div>
      <div class="mg-th"><img class="mg-cover" data-banner-state="waiting" data-banner="${E(m.coverImage.extraLarge || m.coverImage.large)}" alt="" fetchpriority="high">
        <h1>${E(nameOf(m))}</h1>${m.title.native && ui() !== "ja" ? `<p class="mg-native">${E(m.title.native)}</p>` : ""}
        <p class="mg-meta">${m.averageScore ? `<b class="mg-score">★ ${(m.averageScore / 10).toFixed(1)}</b> · ` : ""}${E(meta)}</p>
        <p class="mg-gen">${(m.genres || []).slice(0, 4).map((g) => `<span>${E(genre(g))}</span>`).join("")}</p>
        ${authors.length ? `<p class="mg-by">${E(authors.join(" · "))}</p>` : ""}</div>
      <div class="mg-acts"><button class="btn white mg-read">${svg(ICON.book, 18)}<span>${E(tu("Leer"))}</span></button><button class="mg-save" aria-pressed="false"></button>${Number.isInteger(m.id) ? `<a class="mg-al" href="https://anilist.co/manga/${m.id}" target="_blank" rel="noopener" aria-label="AniList"><img src="/anilist-logo.png" alt=""></a>` : ""}</div>
      <div class="mg-synw"><p class="mg-syn">${ui() === "en" ? E(plain(m.description)) : ""}</p><button class="mg-mo">${E(tu("Mostrar más"))}</button></div>
      ${sec("Capítulos", "", `<div class="mg-src"><span class="mg-si">${svg(ICON.book, 22)}</span><div><b>${E(tu("Buscando capítulos…"))}</b><span>${E(tu("WeebCentral viene incluido. Puedes añadir más fuentes cuando quieras."))}</span><a class="mg-srcl" href="#/fuentes">${E(tu("Fuentes"))} ›</a></div></div>`)}
      ${chars.length ? sec("Personajes", "", `<div class="mg-rail mg-chars">${chars.map((c) => `<span class="mg-ch"><img loading="lazy" decoding="async" src="${E(c.image.large)}" alt=""><b>${E(c.name.full)}</b></span>`).join("")}</div>`) : ""}
      ${row("Te puede gustar", "", recs)}
    </div>`;
    const sw = box.querySelector(".mg-synw"), mo = box.querySelector(".mg-mo");
    const fit = () => { const p = sw.querySelector(".mg-syn"); mo.hidden = p.scrollHeight <= p.clientHeight + 2 && !sw.classList.contains("open"); };
    mo.onclick = () => { sw.classList.toggle("open"); mo.textContent = tu(sw.classList.contains("open") ? "Mostrar menos" : "Mostrar más"); };
    requestAnimationFrame(fit);
    chapters(m, box.querySelector(".mg-src"), box.querySelector(".mg-read"));
    sharpen(box.querySelector(".mg-cover"), m);
    wearLogo(box.querySelector(".mg-title h1"), m);
    if (ui() !== "en") syn(m).then((t) => { const e = box.querySelector(".mg-syn"); if (e && location.hash === "#/manga/" + id) { e.textContent = t; requestAnimationFrame(fit); } });
    const sv = box.querySelector(".mg-save"), saved = () => LS.get("mangaLib", []).some((x) => x && String(x.id) === String(m.id));
    const paintSave = () => { const on = saved(); sv.setAttribute("aria-pressed", String(on)); sv.innerHTML = `${svg(on ? ICON.saved : ICON.save, 18)}<span>${E(tu(on ? "Guardado" : "Guardar"))}</span>`; };
    sv.onclick = () => { const L = LS.get("mangaLib", []).filter((x) => x && String(x.id) !== String(m.id)); if (!saved()) L.unshift({ id: m.id, title: nameOf(m), cover: m.coverImage.extraLarge || m.coverImage.large, kind: kind(m), chapters: m.chapters || 0, score: m.averageScore ? (m.averageScore / 10).toFixed(1) : "", at: Date.now() }); LS.set("mangaLib", L.slice(0, 2000)); paintSave(); if (typeof toast === "function") toast(tu(saved() ? "Guardado en tu biblioteca" : "Quitado de tu biblioteca")); };
    paintSave();
  }

  /* ---------- reading state (on the device; AniList when the account syncs) ---------- */
  const LS = { get: (k, d) => { try { const v = localStorage.getItem("yoru:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set: (k, v) => { try { localStorage.setItem("yoru:" + k, JSON.stringify(v)); } catch {} } };
  const progressOf = (id) => LS.get("mgp:" + id, null);
  const readSet = (id) => new Set(LS.get("mgr:" + id, []));
  const markRead = (id, ch) => { const s = readSet(id); s.add(String(ch)); LS.set("mgr:" + id, [...s].slice(-3000)); };
  const modeOf = (m) => LS.get("mgm:" + m.id, null) || "v"; // vertical scrolling by default for every title (owner, 2 Dec 2026)
  async function syncAniList(m, chapter) {
    if (!Number.isInteger(m.id)) return;
    const tk = LS.get("alToken", null), n = Math.floor(parseFloat(chapter));
    if (!tk || !(tk.exp > Date.now()) || !LS.get("alSync", false) || !(n > 0)) return;
    const who = (LS.get("alViewer", null) || {}).id || String(tk.t).slice(-12), k = "mgs:" + who + ":" + m.id; if ((LS.get(k, 0) | 0) >= n) return;
    const gql = (query, variables) => fetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: "Bearer " + tk.t }, body: JSON.stringify({ query, variables }) }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    try {
      // the account's own entry decides: higher progress stays, a finished series stays finished, a reread stays a reread
      const cur = (((await gql("query($m:Int){Media(id:$m){mediaListEntry{status progress}}}", { m: m.id })).data || {}).Media || {}).mediaListEntry;
      if (cur && ((cur.progress | 0) >= n || cur.status === "COMPLETED")) { LS.set(k, Math.max(n, cur.progress | 0)); return; }
      const status = cur && cur.status === "REPEATING" ? "REPEATING" : m.chapters && n >= m.chapters ? "COMPLETED" : "CURRENT";
      await gql("mutation($m:Int,$p:Int,$s:MediaListStatus){SaveMediaListEntry(mediaId:$m,progress:$p,status:$s){id progress}}", { m: m.id, p: n, s: status });
      LS.set(k, n);
    } catch {}
  }

  /* ---------- chapters from installed sources ---------- */
  const PAGES = new Map(), WARM = new Map();
  const pageKey = (src, c) => src.id + "@" + (src.version || "") + "|" + c.id;
  const pagesOf = (src, c) => {
    const key = pageKey(src, c);
    const cached = PAGES.get(key);
    if (cached && Date.now() - cached.at < 5 * 60e3) return cached.promise;
    const promise = window.REOTAKU_EXT.call(src.id, "findChapterPages", String(c.id)).then(x => {
      if (!Array.isArray(x)) throw new Error("Invalid page list");
      return x.filter(q => q && /^https?:\/\//.test(q.url)).sort((a, b) => a.index - b.index);
    });
    const forget = () => { if (PAGES.get(key)?.promise === promise) PAGES.delete(key); };
    promise.then(pages => { if (!pages.length) forget(); }, forget);
    PAGES.delete(key); PAGES.set(key, { at: Date.now(), promise });
    if (PAGES.size > 12) PAGES.delete(PAGES.keys().next().value);
    return promise;
  };
  // Keep the chapter tied to the provider that listed it, even in a combined chapter list.
  async function chapterPages(sourceFor, chapter, excluded = []) {
    for (const candidate of [chapter, ...(chapter.alternates || [])]) {
      const src = sourceFor(candidate);
      if (!src || candidate.external || excluded.includes(pageKey(src, candidate))) continue;
      try {
        const pages = await pagesOf(src, candidate);
        if (pages.length) return { src, candidate, pages };
      } catch {}
    }
    throw new Error("No source returned chapter pages");
  }
  const b64 = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const imgUrl = (src, p) => "/api/ext-img?id=" + encodeURIComponent(src.id) + "&u=" + encodeURIComponent(p.url) + (p.headers && Object.keys(p.headers).length ? "&h=" + b64(p.headers) : "");

  function warmImage(url) {
    if (WARM.has(url)) return;
    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = "low";
    img.onerror = () => { if (WARM.get(url) === img) WARM.delete(url); };
    WARM.set(url, img);
    if (WARM.size > 3) WARM.delete(WARM.keys().next().value);
    img.src = url;
  }
  function warmChapter(src, chapter, page, active) {
    if (!src || !chapter || chapter.external) return;
    pagesOf(src, chapter).then(pages => {
      const first = pages[Math.min(Math.max(0, page | 0), pages.length - 1)];
      if (first && active()) warmImage(imgUrl(src, first));
    }).catch(() => {});
  }

  async function chapters(m, host, readBtn) {
    const EXT = window.REOTAKU_EXT; if (!host) return;
    if (readBtn) readBtn.disabled = true;
    const LL = mdLangs();
    const isAdult = adultOn() || !!m.isAdult;
    const CK = "mgch8:" + m.id + ":" + LL.join(",") + ":" + (isAdult ? 1 : 0), cached = LS.get(CK, null);
    const pending = document.createElement("div");
    pending.className = "mg-ch-pending";
    pending.setAttribute("role", "status");
    pending.textContent = tu("Buscando capítulos…");
    if (!host.querySelector(".mg-ch-list")) {
      host.className = "mg-chl";
      host.replaceChildren(pending);
      pending.insertAdjacentHTML("beforeend", `<div class="mg-chh mg-chh-sk" aria-hidden="true"><span class="mg-skt mg-sk"></span><span class="mg-skt mg-sk"></span></div><div class="mg-ch-list" aria-hidden="true">${'<div class="mg-chi"><span class="mg-no mg-sk"></span><span class="mg-cc"><span class="mg-skt mg-sk"></span><span class="mg-skt mg-sk"></span></span></div>'.repeat(8)}</div>`);
    }
    const srcs = EXT ? await EXT.of("manga-provider").catch(() => null) : []; if (!host.isConnected) return;
    if (!srcs?.length) { host.textContent = tu(srcs ? "Ninguna fuente tiene este título" : "No se pudo buscar ahora."); const retry = document.createElement("button"); retry.className = "mg-more"; retry.textContent = tu("Reintentar"); retry.onclick = () => chapters(m,host,readBtn); host.appendChild(retry); return; }
    const names = [m.title.english, m.title.romaji, ...(Array.isArray(m.synonyms) ? m.synonyms : [])]
      .filter((v) => v && /[A-Za-z0-9]/.test(v))
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 5);
    const year = m.startDate && m.startDate.year;
    const normLang = (l) => { const c = String(l || "").toLowerCase().replace(/_/g, "-"); return c === "es-419" ? "es-la" : c; };
    const rank = c => {
      const l = normLang(c.language), idx = LL.indexOf(l);
      return (c.external ? LL.length + 20 : 0) + (idx >= 0 ? idx : LL.length + 5);
    };
    const pick = (list) => {
      const inLang = list.filter(c => LL.includes(normLang(c.language)));
      const pool = inLang.length ? inLang : list; // fallback to available languages instead of showing "no chapters"
      const byNo = new Map();
      for (const c of pool) {
        const n = String(c.chapter ?? "").trim();
        const key = n ? "chapter:" + (/^\d+(?:\.\d+)?$/.test(n) ? Number(n) : n) : "special:" + c.id;
        const current = byNo.get(key);
        if (!current || rank(c) < rank(current)) byNo.set(key, { ...c, language: normLang(c.language), number: n, key });
      }
      return [...byNo.values()].sort((a, b) => {
        if (!a.number || !b.number) return Number(!a.number) - Number(!b.number) || a.index - b.index;
        return Number(a.number) - Number(b.number) || a.number.localeCompare(b.number, undefined, { numeric: true });
      }).map((c, i) => ({ id: c.id, chapter: c.number, key: c.key, title: c.title, scanlator: c.scanlator, language: c.language, external: c.external, updatedAt: c.updatedAt, index: i }));
    };
    const saving = new Set();
    const show = (src, hitId, asc) => {
      const sourceFor = c => c?.source ? srcs.find(x => x.id === c.source) : src;
      const ctx = { hit: String(hitId), asc, sourceFor };
      const pageSize = 30;
      let desc = true, page = 0; // newest first: what people open a title page for (owner, 3 Dec 2026)
      const chapterArt = [...new Set([m.coverImage?.extraLarge, m.coverImage?.large, m.bannerImage].filter(Boolean))];
      const labelFor = c => c.chapter ? `${tu("Capítulo")} ${c.chapter}` : chapterName(c);
      const draw = (moveFocus = false) => {
        const done = readSet(m.id);
        const start = page * pageSize, total = asc.length;
        const at = i => asc[desc ? total - 1 - i : i];
        const shown = Array.from({ length: Math.min(pageSize, total - start) }, (_, i) => at(start + i));
        const count = Math.ceil(total / pageSize), first = shown[0];
        const row = c => {
          const read = done.has(readKey(c));
          const title = c.chapter && c.title && c.title !== c.chapter ? c.title : "";
          const state = read ? `<span class="mg-ck" aria-label="${E(tu("Leído"))}">✓</span>` : "";
          const external = c.external ? `<span class="mg-ext">${E(extName(c.external))} ↗</span>` : "";
          // save for offline: pages go to this device through the Downloads module
          const D = window.__dl107, kept = D && !c.external && D.hasChapter(m.id, c.id), busyNow = saving.has(String(c.id));
          const dl = D && !c.external ? `<span class="mg-dl${kept ? " on" : ""}${busyNow ? " busy" : ""}" role="button" tabindex="0" data-dl="${c.index}" aria-label="${E(D.T(kept ? "Capítulo guardado" : "Guardar capítulo"))}" title="${E(D.T(kept ? "Capítulo guardado" : "Guardar capítulo"))}">${kept ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>'}</span>` : "";
          const lang = c.language && c.language !== mdLangs()[0] && !(mdLangs()[0] || "").startsWith(c.language) ? `<span class="mg-lang">${E(String(c.language).toUpperCase())}</span>` : "";
          const when = ago(c.updatedAt), fresh = isFresh(c.updatedAt);
          return `<button type="button" class="mg-chi${read ? " rd" : ""}${fresh ? " new" : ""}" data-k="${c.index}">
            <span class="mg-no" aria-hidden="true">${E(c.chapter || "★")}</span>
            <span class="mg-cc"><b>${E(title || labelFor(c))}</b>
            <small>${external}${lang}${E([title ? labelFor(c) : "", c.scanlator, when].filter(Boolean).join(" · "))}</small></span>
            ${fresh && !read ? `<span class="mg-new">${E(tu("Nuevo"))}</span>` : ""}${state}${dl}</button>`;
        };
        const pagination = count > 1 ? `<div class="mg-rng" role="tablist" aria-label="${E(tu("Capítulos"))}">${Array.from({ length: count }, (_, i) => {
            const from = chapterName(at(i * pageSize)), to = chapterName(at(Math.min((i + 1) * pageSize, total) - 1));
            return `<button type="button" role="tab" data-pg="${i}" aria-selected="${i === page}">${E(from === to ? from : from + "–" + to)}</button>`;
          }).join("")}</div>` : "";
        host.className = "mg-chl";
        const newest = asc[asc.length - 1], upd = newest && ago(newest.updatedAt);
        host.innerHTML = `<div class="mg-chh"><div class="mg-chh-t"><b>${total} ${E(tu(total === 1 ? "Capítulo" : "capítulos").toLocaleLowerCase(ui()))}</b><span>${E(src.name)}${upd ? " · " + E(tu("Actualizado")) + " " + E(upd) : ""}</span></div>
          <div class="mg-seg" role="group"><button type="button" class="mg-ord" data-ord="1" aria-pressed="${desc}">${E(tu("Más recientes"))}</button><button type="button" class="mg-ord" data-ord="0" aria-pressed="${!desc}">${E(tu("Más antiguos"))}</button></div>
          <div class="mg-seg mg-lseg" role="group" aria-label="${E(tu("Idioma de los capítulos"))}">${mgLangChoices().map(l => `<button type="button" class="mg-lng" data-lng="${l}" lang="${l}" aria-pressed="${mgLangBase() === l}">${E(MD_NAME[l] || l.toUpperCase())}</button>`).join("")}</div></div>
          ${pagination}<div class="mg-ch-list">${shown.map(row).join("")}</div>`;
        host.querySelector('.mg-rng [aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
        host.querySelectorAll(".mg-ch-art img").forEach(img => {
          let next = 0;
          const load = () => {
            if (next < chapterArt.length) img.src = chapterArt[next++];
            else img.remove();
          };
          img.addEventListener("error", load);
          load();
        });
        if (moveFocus) {
          const select = host.querySelector("select");
          select?.focus({ preventScroll: true });
        }
      };
      const saveChapter = async (c) => {
        const D = window.__dl107; if (!D || c.external) return;
        if (D.hasChapter(m.id, c.id)) { location.hash = "#/descargas"; return; }
        const id = String(c.id); if (saving.has(id)) return;
        saving.add(id); draw();
        if (typeof toast === "function") toast(D.T("Guardando el capítulo {n}…", { n: chapterName(c) }));
        try {
          const { src, pages } = await chapterPages(sourceFor, c);
          const urls = pages.map((p) => new URL(imgUrl(src, p), location.href).href);
          const e = await D.saveChapter({ id: m.id, title: nameOf(m), cover: m.coverImage.extraLarge || m.coverImage.large, cid: c.id, chapter: c.chapter, label: labelFor(c), src: src.name }, urls);
          if (typeof toast === "function") toast(D.T("Capítulo {n} guardado · {b}", { n: chapterName(c), b: D.fmtBytes(e.bytes) }));
        } catch (e) { if (typeof toast === "function") toast(D.T("No se pudo guardar el capítulo.")); console.warn("manga save", e); }
        saving.delete(id);
        if (host.isConnected) draw();
      };
      const onSave = (event) => { const t = event.target.closest(".mg-dl"); if (!t) return false; event.preventDefault(); event.stopPropagation(); saveChapter(asc[+t.dataset.dl]); return true; };
      host.onkeydown = (event) => { if ((event.key === "Enter" || event.key === " ") && event.target.matches(".mg-dl")) onSave(event); };
      host.onclick = (event) => {
        if (onSave(event)) return;
        const button = event.target.closest("button");
        if (!button) return;
        if (button.matches(".mg-chi")) reader(m, ctx, +button.dataset.k, 0, () => draw());
        else if (button.matches(".mg-lng")) {
          const want = button.dataset.lng; if (want === mgLangBase()) return;
          const follow = want === (MD_UI[ui()] ? ui() : "en");
          try { localStorage.setItem("yoru:mgLangPref", JSON.stringify(follow ? "" : want)); } catch {}
          host.replaceChildren(); // the skeleton shows while the other language's chapters load
          chapters(m, host, readBtn);
        } else if (button.matches(".mg-ord")) {
          const want = button.dataset.ord === "1"; if (want === desc) return;
          desc = want; page = 0; draw(); host.querySelector(`.mg-ord[data-ord="${+desc}"]`)?.focus({ preventScroll: true });
        } else if (button.matches("[data-pg]")) {
          page = +button.dataset.pg; draw();
          host.querySelector(`[data-pg="${page}"]`)?.focus({ preventScroll: true });
          const top = host.getBoundingClientRect().top; if (top < 0) scrollBy({ top: top - 90, behavior: "smooth" });
        }
      };
      host.onchange = event => {
        if (event.target.matches("select")) { page = +event.target.value; draw(true); }
      };
      const intent = event => {
        const button = event.target.closest(".mg-chi");
        if (button) { const chapter = asc[+button.dataset.k]; warmChapter(sourceFor(chapter), chapter, 0, () => button.isConnected); }
      };
      host.onpointerdown = host.onfocusin = intent;
      draw();
      if (readBtn) {
        readBtn.disabled = false;
        const at = () => { const q = progressOf(m.id), i = q ? asc.findIndex(c => (sourceFor(c)?.id === q.src && String(c.id) === String(q.cid)) || (c.chapter !== "" && String(c.chapter) === String(q.ch))) : -1; return [i, q]; };
        const label = () => { const [i] = at(); readBtn.lastChild.textContent = i >= 0 ? tu("Continuar capítulo") + " " + chapterName(asc[i]) : tu("Leer"); };
        label();
        const warm = () => {
          const [i, q] = at();
          const chapter = asc[Math.max(0, i)];
          warmChapter(sourceFor(chapter), chapter, i >= 0 ? q.page : 0, () => readBtn.isConnected);
        };
        readBtn.onpointerdown = warm;
        readBtn.onfocus = warm;
        if (!root.classList.contains("mg-reading")) warm();
        readBtn.onclick = () => { const [i, q] = at(); reader(m, ctx, i >= 0 ? i : 0, i >= 0 ? q.page || 0 : 0, () => { draw(); label(); }); };
      }
    };
    const cachedSrc = cached?.asc?.length && srcs.find((x) => x.id === cached.src);
    if (cachedSrc) show(cachedSrc, cached.hit, cached.asc);
    // fresh enough: no refetch, unless the installed sources changed since (a new source may carry it) or the cached
    // list has nothing readable here (only links out to official sites)
    const srcKey = srcs.map(x => x.id + "@" + (x.version || "")).sort().join(",");
    if (cachedSrc && Date.now() - cached.t < 6 * 36e5 && cached.srcs === srcKey && cached.asc.some(c => !c.external)) return;
    let noLang = false, lookupFailed = false, matched = false;
    const saved = progressOf(m.id), order = saved ? [...srcs].sort((a, b) => (b.id === saved.src) - (a.id === saved.src)) : srcs;
    // every source is asked, then one list is chosen below
    const found = [];
    let displayed = cachedSrc;
    // all sources at once (they used to be asked one after another: ~6.5 s on a first open)
    await Promise.all(order.map(async (src) => {
      try {
        const known = saved?.src === src.id && saved.hit;
        let hit = cached?.src === src.id && cached.hit ? { id: cached.hit } : known ? { id: known } : null;
        for (const q of hit ? [] : names) {
          const hits = await EXT.call(src.id, "search", { query: q, year, adult: isAdult });
          if (!Array.isArray(hits)) throw new Error("Invalid manga title response");
          const allN = names.map(norm);
          const qStrip = norm(String(q).replace(/\s*[:(\[].*$/, ""));
          hit = (src.id === "mangadex" && hits.find(h => h.al === m.id))
            || hits.find(h => (h.names || [h.title]).some(n => allN.includes(norm(n))))
            || (qStrip.length >= 5 && hits.find(h => (h.names || [h.title]).some(n => norm(String(n).replace(/\s*[:(\[].*$/, "")) === qStrip && (!year || !h.year || Math.abs(h.year - year) <= 1))))
            // sites that add a subtitle ("Pick Me Up, Infinite Gacha"): the one result that starts with the whole title and a separator
            || ((p) => p.length === 1 ? p[0] : null)(hits.filter(h => (h.names || [h.title]).some(n => { const t = String(n || "").toLowerCase().trim(), k = String(q).toLowerCase().trim(); return k.length >= 5 && t.startsWith(k) && /^\s*[,:;(–—-]/.test(t.slice(k.length)); })))
            || null;
          if (hit) break;
        }
        if (!hit) return;
        matched = true;
        const list = await EXT.call(src.id, "findChapters", { id: String(hit.id), langs: LL, adult: isAdult });
        if (!Array.isArray(list)) throw new Error("Invalid chapter list");
        if (!list.length) return;
        const asc = pick(list).map(c => ({ ...c, source: src.id, hit: String(hit.id) }));
        if (!asc.length) { noLang = true; return; }
        const n = asc.filter(c => !c.external).length;
        found.push({ src, hit, asc, n });
        if (n && !displayed && host.isConnected) {
          displayed = src;
          show(src, hit.id, asc);
        }
      } catch (e) { lookupFailed = true; console.warn("manga source", src.id, e); }
    }));
    if (!host.isConnected) return;
    if (found.length) {
      const best = [...found].sort((a, b) => b.n - a.n || a.src.id.localeCompare(b.src.id))[0];
      const { src, hit } = best;
      const byChapter = new Map();
      for (const list of found) {
        for (const c of list.asc) {
          const key = c.chapter ? c.key : c.source + ":" + c.key;
          if (!byChapter.has(key)) byChapter.set(key, []);
          byChapter.get(key).push(c);
        }
      }
      const asc = [...byChapter.values()].map(list => {
        list.sort((a, b) => rank(a) - rank(b) || a.source.localeCompare(b.source));
        const [chapter, ...alternates] = list;
        return { ...chapter, alternates: alternates.filter(c => !c.external) };
      }).sort((a, b) => Number(!a.chapter) - Number(!b.chapter) ||
        (Number(a.chapter) - Number(b.chapter) || a.chapter.localeCompare(b.chapter, undefined, { numeric: true })) ||
        a.index - b.index).map((c, i) => ({ ...c, index: i }));
      LS.set(CK, { t: lookupFailed ? 0 : Date.now(), src: src.id, hit: String(hit.id), asc, srcs: srcKey });
      // redraw only if something changed and nobody is reading right now
      const changed = !cachedSrc || cachedSrc.id !== src.id || String(cached.hit) !== String(hit.id) || JSON.stringify(cached.asc) !== JSON.stringify(asc);
      if (changed && host.isConnected && !document.documentElement.classList.contains("mg-reading")
          && !host.contains(document.activeElement)) show(src, hit.id, asc);
      return;
    }
    if (host.isConnected && !cachedSrc && lookupFailed) { host.textContent = tu("No se pudo buscar ahora."); const retry = document.createElement("button"); retry.className = "mg-more"; retry.textContent = tu("Reintentar"); retry.onclick = () => chapters(m,host,readBtn); host.appendChild(retry); }
    else if (host.isConnected && !cachedSrc && (noLang || matched)) host.innerHTML = `<div><b>${E(tu("Aún no hay capítulos en tu idioma"))}</b><span>${E(tu("Esta serie todavía no tiene capítulos en WeebCentral."))}</span></div>`;
    else if (host.isConnected && !cachedSrc) host.innerHTML = `<div><b>${E(tu("Ninguna fuente tiene este título"))}</b><span>${E(tu("Algunas series no están en WeebCentral. Puedes añadir otra fuente."))}</span><a class="mg-srcl" href="#/fuentes">${E(tu("Fuentes"))} ›</a></div>`;
  }

  const chapterName = c => c.chapter || c.title || tu("Especial");
  // "3 days ago" in the app's language; chapters from the last 7 days get a "New" mark
  const ago = (d) => {
    const t = d ? Date.parse(d) : NaN; if (!isFinite(t)) return "";
    const s = (t - Date.now()) / 1000, rf = new Intl.RelativeTimeFormat(ui(), { numeric: "auto" });
    for (const [u, n] of [["year", 31536e3], ["month", 2592e3], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]]) if (Math.abs(s) >= n || u === "minute") return rf.format(Math.round(s / n), u);
    return "";
  };
  const isFresh = (d) => { const t = d ? Date.parse(d) : NaN; return isFinite(t) && Date.now() - t < 7 * 864e5; };
  const readKey = c => c.chapter ? String(c.chapter) : c.key;

  /* ---------- reader ----------
     paged right-to-left (manga), left-to-right, or a vertical strip (manhwa / webtoons).
     Tap the sides to turn, the middle for the controls; swipe; double-tap to zoom. Pages come through the app (headers,
     declared hosts only), the next three are preloaded, and the next chapter's page list is asked for before the end. */
  async function reader(m, ctx, k, startPage, onClose, excluded = []) {
    if (ctx.asc[k] && ctx.asc[k].external) { (window.__appExternal ? window.__appExternal(ctx.asc[k].external) : window.open(ctx.asc[k].external, "_blank", "noopener")); onClose && onClose(); return; } // official MANGA Plus chapter: its own free reader
    const { sourceFor, asc } = ctx, c = asc[k]; if (!c) return;
    let src = sourceFor(c), actual = c;
    const r = document.createElement("div"); document.body.appendChild(r);
    r.className = "mg-reader ui"; root.classList.add("mg-reading");
    let mode = modeOf(m), pages = [], at = 0, hideT = 0, zoom = 1, closed = false;
    const no = chapterName(c);
    r.innerHTML = `<div class="mg-rbar"><button class="mg-rx" aria-label="${E(tu("Cerrar"))}">✕</button><div class="mg-rt"><b>${E(nameOf(m))}</b><span>${E(tu("Capítulo"))} ${E(no)}</span></div><div class="mg-zoom" role="group" aria-label="Zoom"><button type="button" class="mg-zout" aria-label="${E(tu("Alejar"))}" disabled>−</button><button type="button" class="mg-zin" aria-label="${E(tu("Acercar"))}" disabled>+</button></div><button class="mg-rm"></button><button class="mg-rs" aria-label="${E(tu("Ajustes de lectura"))}">${svg(ICON.tune, 20)}</button></div>
      <div class="mg-stage"><p class="mg-rw">${E(tu("Cargando páginas…"))}</p></div>
      <div class="mg-rfoot"><button class="mg-pc" aria-label="${E(tu("Capítulo anterior"))}">‹</button><input class="mg-sl" type="range" min="1" max="1" value="1"><span class="mg-cnt"></span><button class="mg-nc" aria-label="${E(tu("Siguiente capítulo"))}">›</button></div>`;
    const stage = r.querySelector(".mg-stage"), sl = r.querySelector(".mg-sl"), cnt = r.querySelector(".mg-cnt"), mb = r.querySelector(".mg-rm");
    let io, endObserver, key;
    const dispose = () => {
      closed = true;
      if (window.__mgReaderClose === close) window.__mgReaderClose = null;
      removeEventListener("hashchange", close);
      if (key) removeEventListener("keydown", key);
      io?.disconnect(); endObserver?.disconnect();
      clearTimeout(hideT);
      r.remove(); root.classList.remove("mg-reading");
    };
    const close = () => { if (!closed) { save(); dispose(); onClose?.(); } };
    const hop = (to, page = 0, skip = []) => { if (!closed) { dispose(); reader(m, ctx, to, page, onClose, skip); } };
    const ui = (v) => { r.classList.toggle("ui", v); clearTimeout(hideT); if (!v) { const sh = r.querySelector(".mg-sheet"); if (sh) sh.remove(); } if (v && !r.querySelector(".mg-sheet")) hideT = setTimeout(() => r.classList.remove("ui"), 3500); };
    const save = () => { if (!pages.length) return; LS.set("mgp:" + m.id, { src: src.id, hit: actual.hit || ctx.hit, cid: actual.id, ch: no, page: at, at: Date.now() }); LS.set("mangaRecent", [{ id: m.id, title: nameOf(m), cover: m.coverImage.extraLarge || m.coverImage.large, kind: kind(m), at: Date.now() }, ...LS.get("mangaRecent", []).filter((x) => x && x.id !== m.id)].slice(0, 30)); };
    const finished = () => { markRead(m.id, readKey(c)); save(); syncAniList(m, c.chapter); };
    const label = () => ({ rtl: tu("Manga ←"), ltr: tu("Páginas →"), v: tu("Vertical") })[mode];
    window.__mgReaderClose = close;
    r.querySelector(".mg-rx").onclick = close; addEventListener("hashchange", close);
    // in the page modes ‹ › turn pages (mirrored for right-to-left) and only change chapter at either end; in vertical mode they change chapter
    const step = (d) => { if (mode === "rtl") d = -d; if (mode !== "v" && pages.length && at + d >= 0 && at + d < pages.length) { show(at + d); ui(true); return; } if (d < 0) { if (k > 0) { save(); hop(k - 1); } } else next(); };
    r.querySelector(".mg-pc").onclick = () => step(-1);
    r.querySelector(".mg-nc").onclick = () => step(1);
    const next = () => { if (k < asc.length - 1) { if (at >= pages.length - 1 && pages.length) finished(); else save(); hop(k + 1); } };
    mb.disabled = sl.disabled = r.querySelector(".mg-rs").disabled = true;
    mb.onclick = () => { mode = mode === "rtl" ? "v" : mode === "v" ? "ltr" : "rtl"; LS.set("mgm:" + m.id, mode); layout(); ui(true); };
    // reading options: mode, fit, page width, gap, background, brightness (kept for every series; mode per series)
    const SET = Object.assign({ fit: "w", width: 100, gap: 0, bg: "k", dim: 100 }, LS.get("mgset", {}));
    const apply = () => { r.dataset.fit = SET.fit; r.dataset.bg = SET.bg; r.style.setProperty("--mgw", SET.width + "%"); r.style.setProperty("--mggap", SET.gap + "px"); r.style.setProperty("--mgdim", String((100 - SET.dim) / 100)); };
    apply();
    r.querySelector(".mg-rs").onclick = () => {
      let sh = r.querySelector(".mg-sheet"); if (sh) { sh.remove(); return; }
      const seg = (key, opts, cur) => `<div class="mg-seg" data-key="${key}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(cur) === String(v) ? "on" : ""}">${E(tu(t))}</button>`).join("")}</div>`;
      sh = document.createElement("div"); sh.className = "mg-sheet";
      const paint = () => { sh.innerHTML = `<i class="mg-grab"></i><h3>${E(tu("Ajustes de lectura"))}</h3>
        <p>${E(tu("Modo"))}</p>${seg("mode", [["rtl", "Manga ←"], ["ltr", "Páginas →"], ["v", "Vertical"]], mode)}
        ${mode === "v" ? `<p>${E(tu("Ancho de página"))}</p>${seg("width", [[100, "Completo"], [85, "Medio"], [70, "Estrecho"]], SET.width)}<p>${E(tu("Espacio entre páginas"))}</p>${seg("gap", [[0, "Sin espacio"], [8, "Pequeño"], [20, "Grande"]], SET.gap)}`
          : `<p>${E(tu("Ajuste"))}</p>${seg("fit", [["w", "Ancho"], ["h", "Alto"], ["o", "Original"]], SET.fit)}`}
        <p>${E(tu("Fondo"))}</p>${seg("bg", [["k", "Negro"], ["g", "Gris"], ["w", "Blanco"]], SET.bg)}
        <p>${E(tu("Luminosidad"))}</p><input class="mg-dim" type="range" min="40" max="100" value="${SET.dim}">`;
        sh.querySelectorAll(".mg-seg button").forEach((b) => (b.onclick = () => { const key = b.parentNode.dataset.key, v = b.dataset.v;
          if (key === "mode") { mode = v; LS.set("mgm:" + m.id, mode); layout(); } else { SET[key] = /^\d+$/.test(v) ? +v : v; LS.set("mgset", SET); apply(); }
          paint(); ui(true); }));
        sh.querySelector(".mg-dim").oninput = (e) => { SET.dim = +e.target.value; apply(); LS.set("mgset", SET); };
      };
      paint(); r.appendChild(sh); ui(true); clearTimeout(hideT);
    };

    // a chapter the source still lists but no longer serves: say so and offer the neighbours, not a raw error
    const gone = () => {
      stage.innerHTML = `<div class="mg-endc"><b>${E(tu("Este capítulo no está disponible"))}</b><p>${E(tu("La fuente ya no lo tiene. Prueba otro capítulo."))}</p>${k < asc.length - 1 ? `<button class="btn white mg-go2">${E(tu("Siguiente capítulo"))} · ${E(chapterName(asc[k + 1]))}</button>` : ""}${k > 0 ? `<button class="btn mg-pv2">${E(tu("Capítulo anterior"))} · ${E(chapterName(asc[k - 1]))}</button>` : ""}<button class="mg-bk">${E(tu("Volver a la serie"))}</button></div>`;
      const retry = document.createElement("button");
      retry.className = "btn white";
      retry.textContent = tu("Reintentar");
      retry.onclick = () => hop(k, startPage);
      stage.querySelector(".mg-endc").prepend(retry);
      const g = stage.querySelector(".mg-go2"); if (g) g.onclick = () => hop(k + 1);
      const pv = stage.querySelector(".mg-pv2"); if (pv) pv.onclick = () => hop(k - 1);
      stage.querySelector(".mg-bk").onclick = close;
    };
    try { ({ src, candidate: actual, pages } = await chapterPages(sourceFor, c, excluded)); } catch { if (!closed && r.isConnected) gone(); return; }
    if (closed || !r.isConnected) return;
    if (!pages.length) { gone(); return; }
    at = Math.min(Math.max(0, startPage | 0), pages.length - 1);
    mb.disabled = sl.disabled = r.querySelector(".mg-rs").disabled = false;
    sl.max = String(pages.length + 1);
    const end = () => `<div class="mg-endc"><b>${E(tu("Capítulo"))} ${E(no)} ${E(tu("terminado"))}</b>${k < asc.length - 1 ? `<button class="btn white mg-go2">${E(tu("Siguiente capítulo"))} · ${E(chapterName(asc[k + 1]))}</button>` : `<p>${E(tu("Has llegado al último capítulo."))}</p>`}<button class="mg-bk">${E(tu("Volver a la serie"))}</button></div>`;
    const wire = () => { const g = stage.querySelector(".mg-go2"); if (g) g.onclick = next; const b = stage.querySelector(".mg-bk"); if (b) b.onclick = close; };
    const count = () => { cnt.textContent = at >= pages.length ? tu("Fin") : (at + 1) + " / " + pages.length; sl.value = String(Math.min(at, pages.length) + 1); mb.textContent = label(); };
    let nextPrepared = false;
    const nextChapter = () => {
      if (nextPrepared || at < pages.length - 3) return;
      nextPrepared = true;
      warmChapter(sourceFor(asc[k + 1]), asc[k + 1], 0, () => !closed);
    };
    const pageImage = (i, vertical) => {
      const url = imgUrl(src, pages[i]);
      const img = i === at && WARM.get(url) || new Image();
      WARM.delete(url);
      img.alt = "";
      img.decoding = "async";
      img.fetchPriority = i === at ? "high" : "auto";
      if (vertical) {
        img.className = "mg-vp"; img.dataset.i = i;
        img.loading = Math.abs(i - at) <= 1 ? "eager" : "lazy";
      }
      img.onload = () => {
        if (closed) return;
        img.classList.add("ok");
        if (!vertical) img.parentElement?.querySelector(".mg-panel-loading")?.remove();
      };
      img.onerror = () => {
        if (closed || !img.isConnected) return;
        const retry = document.createElement("button");
        retry.className = vertical ? "mg-vp mg-page-retry" : "mg-page-retry";
        retry.textContent = tu("Reintentar");
        retry.onclick = () => {
          const failed = pageKey(src, actual);
          PAGES.delete(failed);
          const skip = [...excluded, failed];
          const alternate = [c, ...(c.alternates || [])].find(candidate => {
            const provider = sourceFor(candidate);
            return provider && !candidate.external && !skip.includes(pageKey(provider, candidate));
          });
          if (alternate) hop(k, alternate.language === actual.language ? i : 0, skip);
          else hop(k, i);
        };
        img.parentElement?.querySelector(".mg-panel-loading")?.remove();
        img.replaceWith(retry);
      };
      if (!img.src) img.src = url;
      if (img.complete && img.naturalWidth) img.classList.add("ok");
      return img;
    };
    let frame = 0;
    const show = (i) => {
      if (closed) return;
      at = Math.max(0, Math.min(pages.length, i)); zoom = 1; panX = panY = 0; paintZoom();
      cancelAnimationFrame(frame);
      if (at >= pages.length) { stage.innerHTML = end(); wire(); finished(); ui(true); count(); return; }
      const holder = document.createElement("div");
      holder.className = "mg-one";
      const img = pageImage(at, false);
      if (!img.classList.contains("ok")) {
        const loading = document.createElement("span");
        loading.className = "mg-panel-loading";
        loading.textContent = tu("Cargando páginas…");
        holder.append(loading);
      }
      holder.append(img);
      stage.replaceChildren(holder);
      count(); save();
      frame = requestAnimationFrame(() => {
        if (closed) return;
        for (let j = at + 1; j <= at + 2 && j < pages.length; j++) warmImage(imgUrl(src, pages[j]));
        nextChapter();
      });
    };
    const layout = () => {
      r.dataset.mode = mode; zoom = 1; stage.style.zoom = ""; paintZoom(); io?.disconnect(); endObserver?.disconnect();
      if (mode === "v") {
        const start = Math.min(at, pages.length - 1);
        at = start;
        stage.replaceChildren(...pages.map((_, i) => pageImage(i, true)));
        stage.insertAdjacentHTML("beforeend", end()); wire();
        requestAnimationFrame(() => {
          if (closed || mode !== "v") return;
          const images = stage.querySelectorAll(".mg-vp[data-i]");
          if (start) images[start]?.scrollIntoView();
          count();
          io = new IntersectionObserver(entries => {
            if (closed) return;
            const visible = entries.find(entry => entry.isIntersecting);
            if (visible) { at = +visible.target.dataset.i; count(); save(); nextChapter(); }
          }, { root: r, rootMargin: "-45% 0px -45% 0px" });
          images.forEach(img => io.observe(img));
          endObserver = new IntersectionObserver(entries => {
            if (!closed && entries[0].isIntersecting && r.scrollTop > 0 && images[pages.length - 1]?.classList.contains("ok")) {
              at = pages.length - 1; count(); finished(); endObserver.disconnect();
            }
          }, { root: r });
          endObserver.observe(stage.querySelector(".mg-endc"));
        });
      } else show(at);
    };
    sl.oninput = () => { const i = +sl.value - 1; if (mode === "v") { const t = stage.querySelector(`.mg-vp[data-i="${Math.min(i, pages.length - 1)}"]`); t && t.scrollIntoView(); } else show(i); ui(true); };
    // taps: sides turn (reversed for right-to-left), middle shows the controls; double tap zooms
    let lastTap = 0, sx = 0, sy = 0, panX = 0, panY = 0, moved = false;
    let pinch = null;
    const out = r.querySelector(".mg-zout"), zin = r.querySelector(".mg-zin");
    function paintZoom() {
      out.disabled = zoom <= 1;
      zin.disabled = zoom >= 3;
    }
    function paintPage() {
      const img = stage.querySelector(".mg-one img");
      if (!img) return;
      const limitX = Math.max(0, (img.offsetWidth * zoom - stage.clientWidth) / 2);
      const limitY = Math.max(0, (img.offsetHeight * zoom - stage.clientHeight) / 2);
      panX = Math.max(-limitX, Math.min(limitX, panX));
      panY = Math.max(-limitY, Math.min(limitY, panY));
      img.style.transform = zoom === 1 ? "" : `translate(${panX}px,${panY}px) scale(${zoom})`;
    }
    function setZoom(value, x = r.clientWidth / 2, y = r.clientHeight / 2) {
      const previous = zoom;
      zoom = Math.max(1, Math.min(3, value));
      if (mode === "v") {
        const left = r.scrollLeft + x, top = r.scrollTop + y;
        stage.style.zoom = zoom === 1 ? "" : String(zoom);
        r.scrollTo({ left: left * zoom / previous - x, top: top * zoom / previous - y, behavior: "instant" });
      } else {
        panX = (panX + stage.clientWidth / 2 - x) * zoom / previous - (stage.clientWidth / 2 - x);
        panY = (panY + stage.clientHeight / 2 - y) * zoom / previous - (stage.clientHeight / 2 - y);
        paintPage();
      }
      paintZoom();
    }
    out.onclick = () => { setZoom(zoom - .25); ui(true); };
    zin.onclick = () => { setZoom(zoom + .25); ui(true); };
    const span = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
    stage.addEventListener("click", (e) => {
      if (e.target.closest("button") || moved) return;
      const now = Date.now(), w = innerWidth, x = e.clientX;
      if (now - lastTap < 280) { setZoom(zoom > 1 ? 1 : 2, x, e.clientY); lastTap = 0; return; }
      lastTap = now; if (moved) return;
      setTimeout(() => { if (lastTap !== now) return; if (mode === "v" || zoom > 1 || (x > w * 0.3 && x < w * 0.7)) { ui(!r.classList.contains("ui")); return; }
        const fwd = mode === "rtl" ? x < w * 0.3 : x > w * 0.7; show(at + (fwd ? 1 : -1)); }, mode === "v" ? 0 : 290);
    });
    stage.addEventListener("touchstart", e => {
      if (e.touches.length === 2) {
        pinch = { distance: Math.max(1, span(e.touches)), zoom };
        moved = true;
        lastTap = 0;
      } else if (e.touches.length === 1) {
        moved = false;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
      }
    }, { passive: true });
    stage.addEventListener("touchmove", e => {
      if (pinch) {
        if (e.touches.length !== 2) return;
        if (e.cancelable) e.preventDefault();
        const [first, second] = e.touches;
        setZoom(pinch.zoom * span(e.touches) / pinch.distance, (first.clientX + second.clientX) / 2, (first.clientY + second.clientY) / 2);
        return;
      }
      if (mode === "v" || !e.touches.length) return;
      const x = e.touches[0].clientX, y = e.touches[0].clientY;
      if (Math.abs(x - sx) > 8 || Math.abs(y - sy) > 8) moved = true;
      if (zoom > 1 && moved) { panX += x - sx; panY += y - sy; sx = x; sy = y; paintPage(); }
    }, { passive: false });
    stage.addEventListener("touchend", e => {
      if (pinch) { if (!e.touches.length) pinch = null; return; }
      if (mode === "v" || zoom > 1) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + ((mode === "rtl" ? dx > 0 : dx < 0) ? 1 : -1));
    });
    stage.addEventListener("touchcancel", () => { pinch = null; moved = true; });
    key = (e) => { if (e.key === "Escape") { close(); return; } if (mode === "v") return; if (e.key === "ArrowLeft") show(at + (mode === "rtl" ? 1 : -1)); else if (e.key === "ArrowRight") show(at + (mode === "rtl" ? -1 : 1)); };
    addEventListener("keydown", key);
    layout(); ui(true);
  }

  // Android Back closes the reader first (the app's back chain asks window.__appBack)
  // installed after every other script, so it is asked first
  const hookBack = () => { const backWas = window.__appBack; if (backWas && backWas.mg) return; const f = () => { if (window.__mgReaderClose) { window.__mgReaderClose(); return true; } return backWas ? backWas() : false; }; f.mg = 1; window.__appBack = f; };
  if (document.readyState === "complete") hookBack(); else addEventListener("load", () => setTimeout(hookBack, 0));

  /* ---------- route ---------- */
  const mangaRoute = /^#\/manga(?:\/(\d+|md-[a-f0-9-]{36}))?\/?$/;
  const mine = () => mangaRoute.test(location.hash);
  // Manga is not open yet: every manga route shows the coming-soon screen. Flip to true to open the catalogue and reader.
  const MANGA_OPEN = true; // released in 3.0
  async function renderSoon() {
    const box = app(); if (!box) return; scrollTo({ top: 0, behavior: "instant" });
    box.innerHTML = `<div class="mg-soon"><div class="mg-soon-bg"></div><div class="mg-soon-stack"><i></i><i></i><i></i></div>
      <span class="mg-soon-k">${E(tu("Próximamente"))}</span><h1>${E(tu("Manga y manhwa"))}</h1>
      <p>${E(tu("Estamos preparando un lector completo: capítulos, modo vertical para manhwa y tu progreso sincronizado con AniList."))}</p>
      <a class="btn white mg-soon-go" href="#/">${E(tu("Volver al inicio"))}</a></div>`;
    let d; try { d = await ask("query{Page(perPage:3){media(type:MANGA,isAdult:false,sort:TRENDING_DESC){coverImage{extraLarge large}}}}", {}, "mg-soon"); } catch { return; }
    const covers = ((d && d.Page && d.Page.media) || []).map((m) => m.coverImage.extraLarge || m.coverImage.large).filter(Boolean);
    const soon = box.querySelector(".mg-soon"); if (!soon || !covers.length) return;
    soon.querySelectorAll(".mg-soon-stack i").forEach((el, i) => { if (covers[i]) el.style.backgroundImage = `url("${encodeURI(covers[i])}")`; });
    soon.querySelector(".mg-soon-bg").style.backgroundImage = `url("${encodeURI(covers[0])}")`;
    soon.classList.add("in");
  }
  const draw = () => { const id = mangaRoute.exec(location.hash)?.[1]; root.classList.add("mg-on"); if (!MANGA_OPEN) renderSoon(); else if (id) renderTitle(id); else renderHome(); };
  let hooked = false;
  try {
    const prev = window.route;
    if (typeof prev === "function") { window.route = route = function () { if (mine()) { draw(); return; } root.classList.remove("mg-on"); return prev.apply(this, arguments); }; hooked = true; }
  } catch (e) { console.warn("manga route", e); }
  addEventListener("hashchange", () => { if (!mine()) { root.classList.remove("mg-on"); return; } setTimeout(draw, 0); });   // the router's own listener runs first (and draws "not found"); this replaces it

  // SEARCH-MODE-306: the bottom search opens on Anime as always; the switch on its right searches manga, manhwa and
  // novels from anywhere in the app. Results open the manga page. The anime search underneath is left untouched.
  (() => {
    const st = document.createElement("style");
    st.textContent = ".pal .pal-mode{flex:none;display:flex;gap:4px;margin:0 16px 10px;padding:4px;border-radius:999px;background:rgb(255 255 255 / .08)}"
      + ".pal .pal-mode button{flex:1;height:38px;border:0;border-radius:999px;background:none;color:rgb(255 255 255 / .64);font-family:inherit;font-size:14.5px;font-weight:650;letter-spacing:-.01em;cursor:pointer;transition:background-color .2s ease,color .2s ease;-webkit-tap-highlight-color:transparent}"
      + ".pal .pal-mode button[aria-pressed=true]{background:rgb(255 255 255 / .95);color:#0b0b0d}"
      + ".pal .pal-mode button:focus-visible{outline:2px solid var(--app-brand,#fff);outline-offset:2px}"
      + ".pal .pal-mg{display:none}"
      + ".pal.pal-manga .pal-body,.pal.pal-manga .pal-foot,.pal.pal-manga .th-in{display:none!important}"
      + ".pal.pal-manga .pal-mg{display:block;flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:6px 16px 90px}"
      + ".pal .pal-mg .pal-r>img{object-fit:cover;background:#16181d}"
      + ".pal .pal-mg .pal-err{display:block;width:100%;margin:28px 0;padding:18px;border:0;border-radius:16px;background:rgb(255 255 255 / .06);color:rgb(255 255 255 / .8);font:inherit;font-size:15px;text-align:center}"
      + ".pal .pal-mg .pal-more{display:flex;align-items:center;gap:8px;margin-top:10px}"
      + "@media (prefers-reduced-motion: reduce){.pal .pal-mode button{transition:none}}";
    document.head.appendChild(st);
    const FL = "id title{romaji english native} coverImage{large color} format countryOfOrigin averageScore startDate{year}";
    const SQ = () => "query($q:String){Page(perPage:30){media(type:MANGA,search:$q," + AD() + "sort:[SEARCH_MATCH,POPULARITY_DESC]){" + FL + "}}}";
    const TQ = () => "query{Page(perPage:12){media(type:MANGA," + AD() + "sort:TRENDING_DESC){" + FL + "}}}";
    const found = new Map();
    const query = (q) => {
      const k = q.toLowerCase();
      if (!found.has(k)) found.set(k, ask(q ? SQ() : TQ(), q ? { q } : {}, (adultOn() ? "18:" : "") + (q ? "pal-mg:" + k : "pal-mg-trend")).then((r) => {
        const list = (r && r.Page && r.Page.media) || [];
        if (!list.length && !r) throw new Error("empty");
        return list;
      }).catch((e) => { found.delete(k); throw e; }));
      return found.get(k);
    };
    const row = (m, i) => {
      const facts = [m.averageScore ? "★ " + (m.averageScore / 10).toFixed(1) : "", kind(m), m.startDate && m.startDate.year].filter(Boolean).map(E).join(" · ");
      return '<a class="pal-r" data-q="1" data-pl="1" data-i="' + i + '" href="#/manga/' + E(m.id) + '"><img src="' + E(m.coverImage.large) + '" alt="" loading="lazy" decoding="async" style="background:' + E(m.coverImage.color || "#16181d") + '"><div><b>' + E(nameOf(m)) + "</b><small>" + facts + "</small></div></a>";
    };
    const sk = () => Array.from({ length: 6 }, () => '<div class="sk" style="height:76px;margin:8px 0;border-radius:12px"></div>').join("");

    function mount(pal) {
      if (pal.dataset.mode) return;
      const inp = pal.querySelector("#palQ"), field = pal.querySelector(".pal-in");
      if (!inp || !field) return;
      pal.dataset.mode = "all";
      const seg = document.createElement("div");
      seg.className = "pal-mode pal-mode-5"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", tu("Tipo de búsqueda"));
      seg.innerHTML = [
        ["all", tu("Todo")],
        ["anime", tu("Anime")],
        ["movie", tu("Películas")],
        ["tv", tu("Series TV")],
        ["manga", tu("Manga")],
      ].map(([k, lbl], i) => '<button type="button" data-m="' + k + '" aria-pressed="' + (i === 0 ? "true" : "false") + '">' + E(lbl) + "</button>").join("");
      field.after(seg);
      const out = document.createElement("div"); out.className = "pal-mg"; out.setAttribute("aria-live", "polite");
      (pal.querySelector(".pal-body") || seg).after(out);
      let ticket = 0, timer = 0, sel = 0, animePh = inp.placeholder;
      const manga = () => pal.dataset.mode === "manga";
      const rows = () => [...out.querySelectorAll(".pal-r")];
      const mark = () => rows().forEach((r, i) => r.classList.toggle("on", i === sel));
      const draw = async () => {
        const q = inp.value.trim(), run = ++ticket, term = q.length >= 2 ? q : "";
        const head = '<div class="pal-k">' + E(tu(term ? "Títulos" : "Manga en tendencia")) + "</div>";
        if (!found.has(term.toLowerCase())) out.innerHTML = head + sk();
        try {
          const list = await query(term); if (run !== ticket || !pal.isConnected) return;
          out.innerHTML = list.length
            ? head + list.map(row).join("") + '<a class="pal-more" href="#/manga">' + E(tu("Ver todo el manga")) + "</a>"
            : '<div class="pal-empty"><b>' + E(tu("Sin resultados")) + "</b></div>";
          sel = 0; mark();
        } catch {
          if (run !== ticket || !pal.isConnected) return;
          out.innerHTML = '<button type="button" class="pal-err">' + E(tu("No se pudo buscar. Toca para reintentar.")) + "</button>";
        }
      };
      const set = (m) => {
        if (pal.dataset.mode === m) return;
        window.reotakuHaptic?.("light");
        pal.dataset.mode = m; pal.classList.toggle("pal-manga", m === "manga");
        seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === m)));
        if (m === "manga") { animePh = inp.placeholder; inp.placeholder = tu("Buscar manga, manhwa…"); draw(); }
        else { ticket++; inp.placeholder = animePh; pal.dispatchEvent(new CustomEvent("pal-mode-change", { detail: m })); }
        inp.focus({ preventScroll: true });
      };
      seg.addEventListener("click", (e) => { const b = e.target.closest("button[data-m]"); if (b) { e.preventDefault(); e.stopPropagation(); set(b.dataset.m); } });
      seg.addEventListener("pointerdown", (e) => e.preventDefault()); // keep the keyboard up while switching
      out.addEventListener("click", (e) => { if (e.target.closest(".pal-err")) { e.stopPropagation(); draw(); } });
      // in manga mode the typing goes to the manga search only (the anime search and its themes box stay quiet)
      pal.addEventListener("input", (e) => { if (!manga() || e.target !== inp) return; e.stopPropagation(); clearTimeout(timer); timer = setTimeout(draw, 220); }, true);
      pal.addEventListener("keydown", (e) => {
        if (!manga() || e.target !== inp) return;
        const r = rows();
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); sel = Math.max(0, Math.min(r.length - 1, sel + (e.key === "ArrowDown" ? 1 : -1))); mark(); r[sel] && r[sel].scrollIntoView({ block: "nearest" }); }
        else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); clearTimeout(timer); if (r[sel]) location.hash = r[sel].getAttribute("href"); else draw(); }
      }, true);
    }
    const scan = () => { const p = document.querySelector("body > .pal"); if (p && !p.classList.contains("out")) mount(p); };
    new MutationObserver(scan).observe(document.body, { childList: true });
    scan();
  })();
  if (mine()) setTimeout(draw, 60);
})();
