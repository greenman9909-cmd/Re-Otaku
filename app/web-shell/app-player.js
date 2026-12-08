/* RE:OTAKU player dressing: clean skip icons, short labels under the watch buttons. Loaded after app-explore.js. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const arc = (flip) => `<svg class="gl-skip" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g${flip ? ' transform="matrix(-1 0 0 1 32 0)"' : ""}><path d="M15 5.6A10.9 10.9 0 1 1 6 11.8"/><path d="M18 2.2 14.6 5.6 18 9"/></g><text x="16.2" y="20.4" font-size="9" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle" font-family="Geist, system-ui, sans-serif">${window.GL ? GL.get("skip") : 10}</text></svg>`;
  const LABEL = { "Automática": "Auto", "Saltar automáticamente": "Saltar", "Cine": "Cine", "Modo ambiente": "Ambiente", "Apagar luces": "Luces", "Encender luces": "Luces", "Episodio anterior": "Anterior", "Episodio siguiente": "Siguiente" };
  const dress = () => {
    if (root.dataset.r105 !== "watch") return;
    for (const b of document.querySelectorAll("#app .rp .rp-skb, #app .rp .rp-skf")) { const n = String(window.GL ? GL.get("skip") : 10); if (!b.querySelector(".gl-skip") || b.dataset.glSkip !== n) { b.dataset.glSkip = n; b.innerHTML = arc(b.classList.contains("rp-skf")); b.setAttribute("aria-label", (b.classList.contains("rp-skf") ? "+" : "−") + n + " s"); } }
    for (const b of document.querySelectorAll("#app .wctrl106 > .wc106")) {
      const name = b.getAttribute("aria-label") || b.textContent.trim(); const known = { tAuto: "Auto", tSkip: "Saltar", tWide: "Cine", watchAmbient: "Ambiente", watchLights: "Luces", watchPrev: "Anterior", watchNext: "Siguiente" }[b.id] || LABEL[name]; if (known) b.dataset.glKey = known;
      const key = b.dataset.glKey, short = key && (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(key) : key);
      if (short && b.dataset.glLabel !== short) b.dataset.glLabel = short;
    }
  };
  // Subtitle files: a language, not a file name. The real name stays as the tooltip.
  const names = () => {
    let es = 0;
    for (const t of document.querySelectorAll("#app .rp-panel .rp-list button > span")) {
      const raw = t.title || t.textContent.trim();
      if (!/\.(srt|vtt|ass|ssa)$/i.test(raw)) { if (/^espa[ñn]ol\b/i.test(raw)) es += 1; continue; }
      const spanish = /^es[_\-. ]|[\[\s._-](es|es-la|es-419|spa|esp|español|castellano|latino)[\]\s._-]|cap[ií]tulo/i.test(raw);
      const to = spanish ? "Español" + (++es > 1 ? " " + es : "") : raw.replace(/\.[a-z]+$/i, "").replace(/_/g, " ");
      if (t.textContent !== to) { t.title = raw; t.textContent = to; }
    }
  };
  /* Hold: 2× while the finger is down. Swipe up on the video: full screen; down: back. Lock and next in full screen. */
  const svg = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const gestures = () => {
    const rp = document.querySelector("#app .rp.rp-banner"); if (!rp || rp.dataset.glg || !rp.querySelector("video")) return;
    rp.dataset.glg = "1";
    const v = rp.querySelector("video"), acts = rp.querySelector(".rp-actions");
    /* A press that starts on an on-video pill belongs to that pill, even if the controls appearing
       moved the layout before the finger lifted (the click would otherwise land on the gap). */
    let pressed = null, pressedAt = 0;
    rp.addEventListener("pointerdown", (e) => { pressed = e.target.closest(".rp-intro, .rp-auto, .rp-nextep, .rp-up-go, .rp-up-x"); pressedAt = performance.now(); }, true);
    rp.addEventListener("click", (e) => {
      const b = pressed; pressed = null;
      if (!b || b.hidden || !e.isTrusted || performance.now() - pressedAt > 900 || b.contains(e.target)) return;
      e.preventDefault(); e.stopPropagation(); b.click();
    }, true);
    if (acts) {
      acts.insertAdjacentHTML("afterbegin", `<button type="button" class="rp-b gl-lock" aria-label="Bloquear controles">${svg('<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>')}</button><button type="button" class="rp-b gl-nextfs" aria-label="Episodio siguiente">${svg('<path d="M6 5.5v13l9-6.5z" fill="currentColor"/><path d="M18 5.5v13"/>')}</button>`);
      rp.insertAdjacentHTML("beforeend", '<button type="button" class="gl-unlock">Desbloquear</button>');
      const next = acts.querySelector(".gl-nextfs"), page = document.querySelector("#app .wc106-next");
      next.hidden = !!(page && (page.disabled || page.getAttribute("aria-disabled") === "true"));
      next.onclick = (e) => { e.stopPropagation(); if (player && player.next) player.next(); };
      acts.querySelector(".gl-lock").onclick = (e) => { e.stopPropagation(); rp.classList.add("gl-locked"); };
      rp.querySelector(".gl-unlock").onclick = (e) => { e.stopPropagation(); rp.classList.remove("gl-locked", "gl-peek"); };
    }
    // app-cinema owns long-press playback speed and volume/brightness gestures.
    // Keep only lock feedback and the fullscreen exit swipe here.
    let x0 = 0, y0 = 0, t0 = 0, track = false, peek = 0;
    rp.addEventListener("touchstart", (e) => {
      track = e.touches.length === 1 && !e.target.closest("button, a, input, .rp-bar, .rp-panel, .rp-resume");
      if (!track) return;
      if (rp.classList.contains("gl-locked")) { rp.classList.add("gl-peek"); clearTimeout(peek); peek = setTimeout(() => rp.classList.remove("gl-peek"), 2600); track = false; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = performance.now();
    }, { passive: true });
    rp.addEventListener("touchend", (e) => {
      if (!track) return;
      track = false;
      const t = e.changedTouches[0]; if (!t) return;
      const dx = t.clientX - x0, dy = t.clientY - y0;
      if (rp.classList.contains("fs") && dy > 70 && Math.abs(dy) > Math.abs(dx) * 1.8 && performance.now() - t0 < 700 && window.__rp?.el === rp) { e.preventDefault(); window.__rp.exitFullscreen(); }
    });
    rp.addEventListener("touchcancel", () => { track = false; }, { passive: true });
    for (const ev of ["click", "dblclick"]) rp.addEventListener(ev, (e) => { if (rp.classList.contains("gl-locked") && !e.target.closest(".gl-unlock")) { e.preventDefault(); e.stopPropagation(); } }, true);
    new MutationObserver(() => { if (!rp.classList.contains("fs") && rp.classList.contains("gl-locked")) rp.classList.remove("gl-locked", "gl-peek"); }).observe(rp, { attributes: true, attributeFilter: ["class"] });
  };
  window.glOnChange(() => { if (root.dataset.r105 === "watch") gestures(); });
  // the settings sheet: every row gets its glyph tile (Reload had none), so the column of tiles reads straight
  const RELOAD = '<i class="rp-ri"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></i>';
  const tiles = () => { for (const b of document.querySelectorAll("#app .rp-panel[data-view='main'] .rp-list > button:not([data-go])")) if (!b.querySelector(".rp-ri")) b.insertAdjacentHTML("afterbegin", RELOAD); };
  window.glOnChange(() => { if (root.dataset.r105 === "watch") { dress(); names(); tiles(); } });

  /* ============================================================================
     MOBILE RESOLVER, SUBTITLE AUTO-TRANSLATE, MULTI-AUDIO/DUB & QUALITY ENGINE
     Overrides slow retry/timeout chains, broken subtitle URL regexes, strict
     batch-translation drops, anamorphic quality capping, and external flag PNGs
     from bundled v104.js without modifying site assets directly.
     ============================================================================ */
  const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
  const escHtml = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stdHeight = (w, h) => {
    const ww = Number(w) || 0, hh = Number(h) || 0;
    if (ww >= 3200 || hh >= 2000) return 2160;
    if (ww >= 2200 || hh >= 1350) return 1440;
    if (ww >= 1700 || hh >= 950) return 1080;
    if (ww >= 1150 || hh >= 650) return 720;
    if (ww >= 760 || hh >= 440) return 480;
    if (ww >= 560 || hh >= 320) return 360;
    return hh || 0;
  };
  const cleanLabel = (raw) => String(raw || "")
    .replace(/^\s*(?:\[[^\]]{1,32}\]\s*)+/, "")
    .replace(/\s*(?:\[[^\]]{1,24}\])\s*$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  /* Crisp inline SVG flags + neutral globe icon (zero external flagcdn.com fetches; strict word boundaries so "Track 1" NEVER matches Turkey) */
  const SVG_FLAGS = {
    es: '<rect width="20" height="14" fill="#AA151B"/><rect y="3.5" width="20" height="7" fill="#F1BF00"/>',
    mx: '<rect width="6.7" height="14" fill="#006847"/><rect x="6.7" width="6.6" height="14" fill="#fff"/><rect x="13.3" width="6.7" height="14" fill="#CE1126"/><circle cx="10" cy="7" r="1.7" fill="#9A6B2F"/>',
    us: '<rect width="20" height="14" fill="#fff"/><path d="M0 1h20M0 3.2h20M0 5.4h20M0 7.6h20M0 9.8h20M0 12h20" stroke="#B22234" stroke-width="1.1"/><rect width="8.5" height="7.6" fill="#3C3B6E"/>',
    gb: '<rect width="20" height="14" fill="#012169"/><path d="M0 0l20 14M20 0L0 14" stroke="#fff" stroke-width="2.6"/><path d="M0 0l20 14M20 0L0 14" stroke="#C8102E" stroke-width="1.3"/><path d="M10 0v14M0 7h20" stroke="#fff" stroke-width="4"/><path d="M10 0v14M0 7h20" stroke="#C8102E" stroke-width="2.2"/>',
    jp: '<rect width="20" height="14" fill="#fff"/><circle cx="10" cy="7" r="3.9" fill="#BC002D"/>',
    br: '<rect width="20" height="14" fill="#009B3A"/><polygon points="10,2 18,7 10,12 2,7" fill="#FFDF00"/><circle cx="10" cy="7" r="2.7" fill="#002776"/>',
    pt: '<rect width="8" height="14" fill="#006600"/><rect x="8" width="12" height="14" fill="#FF0000"/><circle cx="8" cy="7" r="2.4" fill="#FFCC00"/>',
    fr: '<rect width="6.7" height="14" fill="#002395"/><rect x="6.7" width="6.6" height="14" fill="#fff"/><rect x="13.3" width="6.7" height="14" fill="#ED2939"/>',
    de: '<rect width="20" height="4.7" fill="#000"/><rect y="4.7" width="20" height="4.7" fill="#DD0000"/><rect y="9.4" width="20" height="4.6" fill="#FFCE00"/>',
    it: '<rect width="6.7" height="14" fill="#009246"/><rect x="6.7" width="6.6" height="14" fill="#fff"/><rect x="13.3" width="6.7" height="14" fill="#CE2B37"/>',
    vn: '<rect width="20" height="14" fill="#DA251D"/><polygon points="10,3.2 11.1,6.4 14.4,6.4 11.7,8.4 12.7,11.6 10,9.6 7.3,11.6 8.3,8.4 5.6,6.4 8.9,6.4" fill="#FFFF00"/>',
    cn: '<rect width="20" height="14" fill="#DE2910"/><polygon points="4.5,2.4 5.2,4.4 7.3,4.4 5.6,5.6 6.2,7.6 4.5,6.4 2.8,7.6 3.4,5.6 1.7,4.4 3.8,4.4" fill="#FFDE00"/>',
    tw: '<rect width="20" height="14" fill="#FE0000"/><rect width="10" height="7" fill="#000095"/><circle cx="5" cy="3.5" r="1.9" fill="#fff"/>',
    kr: '<rect width="20" height="14" fill="#fff"/><circle cx="10" cy="7" r="3.4" fill="#CD2E3A"/><path d="M6.6 7a3.4 3.4 0 0 0 6.8 0a1.7 1.7 0 0 1-3.4 0a1.7 1.7 0 0 0-3.4 0Z" fill="#0047A0"/>',
    tr: '<rect width="20" height="14" fill="#E30A17"/><circle cx="8.4" cy="7" r="3.3" fill="#fff"/><circle cx="9.4" cy="7" r="2.6" fill="#E30A17"/><polygon points="12.5,5.3 13.1,6.8 14.7,6.8 13.4,7.7 13.9,9.2 12.5,8.3 11.2,9.2 11.7,7.7 10.4,6.8 12,6.8" fill="#fff"/>',
    in: '<rect width="20" height="4.7" fill="#FF9933"/><rect y="4.7" width="20" height="4.6" fill="#fff"/><rect y="9.3" width="20" height="4.7" fill="#138808"/><circle cx="10" cy="7" r="1.6" fill="none" stroke="#000080" stroke-width=".9"/>',
    ru: '<rect width="20" height="4.7" fill="#fff"/><rect y="4.7" width="20" height="4.6" fill="#0039A6"/><rect y="9.3" width="20" height="4.7" fill="#D52B1E"/>',
    sa: '<rect width="20" height="14" fill="#006C35"/><rect x="4" y="5.5" width="12" height="1.5" rx=".7" fill="#fff"/><rect x="5.5" y="8.5" width="9" height="1.1" rx=".5" fill="#fff"/>',
    pl: '<rect width="20" height="7" fill="#fff"/><rect y="7" width="20" height="7" fill="#DC143C"/>',
    id: '<rect width="20" height="7" fill="#CE1126"/><rect y="7" width="20" height="7" fill="#fff"/>',
    th: '<rect width="20" height="14" fill="#A51931"/><rect y="2.3" width="20" height="9.4" fill="#fff"/><rect y="4.5" width="20" height="5" fill="#2D2A4A"/>',
    nl: '<rect width="20" height="4.7" fill="#AE1C28"/><rect y="4.7" width="20" height="4.6" fill="#fff"/><rect y="9.3" width="20" height="4.7" fill="#21468B"/>',
    ua: '<rect width="20" height="7" fill="#0057B7"/><rect y="7" width="20" height="7" fill="#FFD700"/>',
    se: '<rect width="20" height="14" fill="#006AA7"/><rect x="6" width="2.8" height="14" fill="#FECC00"/><rect y="5.6" width="20" height="2.8" fill="#FECC00"/>',
    ro: '<rect width="6.7" height="14" fill="#002B7F"/><rect x="6.7" width="6.6" height="14" fill="#FCD116"/><rect x="13.3" width="6.7" height="14" fill="#CE1126"/>',
    ph: '<rect width="20" height="7" fill="#0038A8"/><rect y="7" width="20" height="7" fill="#CE1126"/><polygon points="0,0 8.5,7 0,14" fill="#fff"/>',
  };
  const GLOBE_SVG = '<svg class="rp-flag rp-flag-globe" viewBox="0 0 20 14" width="20" height="14" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="7" r="5.5"/><ellipse cx="10" cy="7" rx="2.5" ry="5.5"/><path d="M4.8 7h10.4"/></svg>';
  const GENERIC_TRACK_RE = /^(?:track|pista|audio|stream|default|original|unknown|und|stereo|surround|mono|aac|ac3|eac3|dts|main|primary|secondary|sub|dub|eng\s*track|audio\s*track)\b/i;
  const STRICT_FLAG_RULES = [
    [/419|\blat(?:in[oa]?|am)?\b|es[-_]?(?:mx|la|419)/i, "mx"],
    [/^es$|^es[-_\s]|^spa\b|\bspanish\b|\bespa[ñn]ol\b|\bcastellano\b/i, "es"],
    [/^pt[-_]pt\b|\bportuguese\s*\(portugal\)|\bportugu[eê]s\s*\(portugal\)/i, "pt"],
    [/^pt$|^pt[-_\s]|^por\b|^pob\b|\bportugu|\bbrasil|\bbrazil/i, "br"],
    [/^en[-_]gb\b|\bbritish\b/i, "gb"],
    [/^en$|^en[-_\s]|^eng\b|\benglish\b|\bingl[eé]s\b/i, "us"],
    [/^ja$|^ja[-_\s]|^jpn\b|\bjapanese\b|\bjapon[eé]s\b|日本語/i, "jp"],
    [/^fr$|^fr[-_\s]|^fra\b|^fre\b|\bfrench\b|\bfran[cç]/i, "fr"],
    [/^de$|^de[-_\s]|^deu\b|^ger\b|\bgerman\b|\balem[aá]n\b|\bdeutsch\b/i, "de"],
    [/^it$|^it[-_\s]|^ita\b|\bitalian\b|\bitaliano\b/i, "it"],
    [/^vi$|^vi[-_\s]|^vie\b|\bvietnamese\b|ti[eế]ng\s*vi[eệ]t/i, "vn"],
    [/^zh[-_](?:tw|hk|hant)\b|\btraditional\b/i, "tw"],
    [/^zh$|^zh[-_\s]|^zho\b|^chi\b|^cmn\b|\bchinese\b|\bchino\b|中文/i, "cn"],
    [/^ko$|^ko[-_\s]|^kor\b|\bkorean\b|\bcoreano\b|한국어/i, "kr"],
    [/^tr$|^tr[-_\s]|^tur\b|\bturkish\b|\bturco\b|\bt[uü]rk/i, "tr"],
    [/^hi$|^hi[-_\s]|^hin\b|\bhindi\b|\btamil\b|\btelugu\b|हिन्दी/i, "in"],
    [/^ru$|^ru[-_\s]|^rus\b|\brussian\b|\bruso\b/i, "ru"],
    [/^ar$|^ar[-_\s]|^ara\b|\barabic\b|\b[aá]rabe\b/i, "sa"],
    [/^pl$|^pl[-_\s]|^pol\b|\bpolish\b|\bpolaco\b/i, "pl"],
    [/^id$|^id[-_\s]|^ind\b|\bindonesian\b/i, "id"],
    [/^th$|^th[-_\s]|^tha\b|\bthai\b/i, "th"],
    [/^nl$|^nl[-_\s]|^nld\b|^dut\b|\bdutch\b/i, "nl"],
    [/^uk$|^uk[-_\s]|^ukr\b|\bukrainian\b/i, "ua"],
    [/^sv$|^sv[-_\s]|^swe\b|\bswedish\b/i, "se"],
    [/^ro$|^ro[-_\s]|^ron\b|^rum\b|\bromanian\b/i, "ro"],
    [/^tl$|^tl[-_\s]|^fil\b|\bfilipino\b|\btagalog\b/i, "ph"],
  ];
  const strictFlagFor = (raw) => {
    const s = cleanLabel(raw).trim();
    if (!s || GENERIC_TRACK_RE.test(s)) return "";
    for (const [re, cc] of STRICT_FLAG_RULES) if (re.test(s)) return cc;
    return "";
  };
  if (typeof window.rpFlagFor === "function") {
    window.rpFlagFor = strictFlagFor;
    if (window.RP_LANG_INFO) window.RP_LANG_INFO.flagFor = strictFlagFor;
  }
  const svgFlag = (cc) => {
    const k = String(cc || "").toLowerCase();
    const inner = SVG_FLAGS[k];
    if (inner) return `<svg class="rp-flag rp-flag-svg" viewBox="0 0 20 14" width="20" height="14" aria-hidden="true">${inner}</svg>`;
    if (!k) return GLOBE_SVG;
    return `<span class="rp-flag rp-flag-badge" aria-hidden="true">${escHtml(k.toUpperCase().slice(0, 2))}</span>`;
  };
  const replaceFlagImgs = (container) => {
    if (!container) return;
    for (const img of container.querySelectorAll("img.rp-flag")) {
      const m = /\/([a-z]{2})\.png/i.exec(img.getAttribute("src") || "");
      const code = m ? m[1].toLowerCase() : "";
      const btn = img.closest("button");
      const label = btn?.querySelector("span")?.textContent || "";
      const verified = (label && GENERIC_TRACK_RE.test(cleanLabel(label))) ? "" : code;
      const tpl = document.createElement("template");
      tpl.innerHTML = svgFlag(verified);
      if (tpl.content.firstChild) img.replaceWith(tpl.content.firstChild);
    }
  };

  /* 0. Branded RE:OTAKU 4K-Art Mobile Player Loader (matching TV's .pl-load with vivid 4K backdrop art) */
  const hiResArtCache = new Map();
  const upgradeArtUrl = (src) => {
    if (!src || typeof src !== "string") return "";
    let u = src.trim();
    if (!/^(?:https:\/\/|\/(?:home-chitose-wide\.webp|api\/(?:img|catalog)\b))/i.test(u)) return "";
    // Upgrade TMDB backdrop width to w1280/original for crisp 4K-style presentation
    const tmdbTier = (window.devicePixelRatio || 1) >= 2 ? "original" : "w1280";
    u = u.replace(/\/t\/p\/(?:w300|w500|w780|w1280)\//i, `/t/p/${tmdbTier}/`);
    u = u.replace(/%2Ft%2Fp%2F(?:w300|w500|w780|w1280)%2F/i, `%2Ft%2Fp%2F${tmdbTier}%2F`);
    u = u.replace(/\/cover\/medium\//i, "/cover/extraLarge/");
    return u;
  };
  const hiResBackdrop = (o) => {
    if (!o) return "";
    const id = String(o.anime || "");
    const cached = id ? hiResArtCache.get(id) : "";
    if (cached) return cached;
    const peek = id ? window.REOTAKU_MEDIA?.peek?.(id) : null;
    const prior = typeof lib !== "undefined" && typeof lib.last === "function" && id ? lib.last(id) : null;
    const domArt = document.querySelector("#app .dhero img, #app .shero img, #app #hero img.still")?.currentSrc || "";
    const candidates = [
      peek?.backdrop,
      o.backdrop,
      o.banner,
      o.startArtwork,
      prior?.banner,
      prior?.still,
      peek?.poster,
      prior?.poster,
      domArt,
    ];
    for (const c of candidates) {
      const u = upgradeArtUrl(c);
      if (u) return u;
    }
    return "";
  };
  const hiResLogoCache = new Map();
  const applyLoaderLogo = (key, logoUrl, rootEl) => {
    if (!logoUrl) return;
    hiResLogoCache.set(key, logoUrl);
    const card = (rootEl || document).querySelector?.(`.rp-mload[data-ml-id="${CSS.escape(key)}"]`);
    if (!card || !card.isConnected) return;
    const titleEl = card.querySelector(".rp-ml-title");
    if (!titleEl || card.querySelector(".rp-ml-logo")) return;
    const img = document.createElement("img");
    img.className = "rp-ml-logo";
    img.alt = titleEl.textContent || "";
    img.decoding = "async";
    img.onload = () => { if (titleEl.isConnected) titleEl.replaceWith(img); };
    img.src = logoUrl;
  };
  const hydrateBackdrop = (id, rootEl) => {
    const key = String(id || "");
    if (!key) return;
    if (hiResLogoCache.has(key)) applyLoaderLogo(key, hiResLogoCache.get(key), rootEl);
    if (hiResArtCache.has(key) && hiResLogoCache.has(key)) return;
    if (window.REOTAKU_MEDIA?.isCatalogId?.(key)) {
      window.REOTAKU_MEDIA.getDetail(key, { lite: true }).then((d) => {
        const u = upgradeArtUrl(d?.backdrop || d?.poster || "");
        if (u) {
          hiResArtCache.set(key, u);
          const bg = (rootEl || document).querySelector?.(`.rp-mload[data-ml-id="${CSS.escape(key)}"] .rp-ml-bg`);
          if (bg && bg.isConnected) { bg.style.backgroundImage = `url("${u.replace(/["\\\n]/g, "")}")`; bg.classList.add("has-art"); }
        }
        if (d?.logo) applyLoaderLogo(key, d.logo, rootEl);
      }).catch(() => {});
    } else if (/^\d+$/.test(key)) {
      fetch(`/api/art?id=${encodeURIComponent(key)}&artwork=art-3`, { signal: AbortSignal.timeout(5000) })
        .then((r) => (r.ok ? r.json() : null))
        .then((art) => {
          const u = upgradeArtUrl(art?.backdropW || art?.backdrop || art?.banner || "");
          if (u) {
            hiResArtCache.set(key, u);
            const bg = (rootEl || document).querySelector?.(`.rp-mload[data-ml-id="${CSS.escape(key)}"] .rp-ml-bg`);
            if (bg && bg.isConnected) { bg.style.backgroundImage = `url("${u.replace(/["\\\n]/g, "")}")`; bg.classList.add("has-art"); }
          }
          const lg = art?.logo || art?.l || "";
          if (lg) applyLoaderLogo(key, lg, rootEl);
        }).catch(() => {});
    }
  };
  if (typeof window.rpArtwork === "function") {
    window.rpArtwork = (o) => hiResBackdrop(o);
  }
  if (typeof window.rpLoader === "function") {
    window.rpLoader = function (text, o, status = "") {
      const id = String(o?.anime || "");
      const art = hiResBackdrop(o);
      const isErr = status === "error";
      const title = cleanLabel(o?.seriesTitle || (o?.title || "").replace(/\s*[·•-]\s*(?:Episodio|Episode|Ep\.?)\s*\d+.*$/i, ""));
      const isMovie = o?.mediaKind === "movie";
      const epNum = Number(o?.episode) || 1;
      const epEntry = Array.isArray(o?.episodeList) ? o.episodeList.find((e) => Number(e.n || e.number) === epNum) : null;
      const epName = epEntry && epEntry.t && !/^(?:episode|episodio)\s*\d+$/i.test(epEntry.t) ? epEntry.t : "";
      const epLine = isMovie
        ? tr("Película")
        : o?.episodeLabel || (epName ? `${tr("Episodio")} ${epNum} · ${epName}` : (o?.episode ? `${tr("Episodio")} ${epNum}` : "RE:OTAKU"));
      const statusText = isErr ? tr(text) : (text && text !== "Preparando el vídeo" && text !== "Buscando una fuente de vídeo" ? tr(text) : tr("Preparando transmisión…"));
      const bgStyle = art ? ` style="background-image:url('${escHtml(art.replace(/'/g, "%27"))}')"` : "";
      if (id) setTimeout(() => hydrateBackdrop(id, document), 30);
      if (isErr) {
        const errKind = o?._errKind || (!navigator.onLine ? "offline" : /aún no se ha emitido|aún no disponible|not.?aired|todavía no está disponible/i.test(String(statusText || "")) ? "unaired" : /red|isp|tardó|timeout|conexión/i.test(String(statusText || "")) ? "network" : "generic");
        const pillLabels = {
          offline: tr("Sin conexión"),
          unaired: tr("Aún no disponible"),
          network: tr("Bloqueo de red / ISP"),
          generic: tr("Error de reproducción"),
        };
        const dnsAction = errKind === "network"
          ? `<button class="rp-ml-dns-btn" type="button" data-rp-dns-retry>${escHtml(tr("Activar DNS Anti-bloqueo"))}</button>`
          : "";
        return `<div class="rpl rp-mload rp-mload-err playback-card playback-error" data-ml-id="${escHtml(id)}" data-err-kind="${escHtml(errKind)}">
          <div class="rp-ml-bg${art ? " has-art" : ""}"${bgStyle} aria-hidden="true"></div>
          <div class="rp-ml-veil" aria-hidden="true"></div>
          <div class="rp-ml-in rp-ml-err-card">
            <div class="rp-ml-pill rp-ml-pill-${escHtml(errKind)}">${escHtml(pillLabels[errKind] || pillLabels.generic)}</div>
            ${window.REOTAKU_MARK ? `<div class="rp-ml-mk rp-ml-mk-err" aria-hidden="true">${window.REOTAKU_MARK}</div>` : ""}
            ${title ? `<p class="rp-ml-title playback-title">${escHtml(title)}</p>` : ""}
            <p class="rp-ml-ep playback-episode" data-anime="${escHtml(id)}" data-episode="${escHtml(o?.episode || "")}">${escHtml(epLine)}</p>
            <p class="rp-ml-st playback-status" role="alert">${escHtml(statusText)}</p>
            <div class="playback-actions">
              ${dnsAction}
              <button class="playback-retry" type="button" data-playback-retry>${escHtml(tr("Reintentar"))}</button>
              <a class="playback-help" href="${o?.ownOnly ? "#/settings?s=play" : "#/help"}">${escHtml(tr(o?.ownOnly ? "Ajustes" : "Ayuda"))}</a>
            </div>
          </div>
        </div>`;
      }
      return `<div class="rpl rp-mload playback-card" data-ml-id="${escHtml(id)}">
        <div class="rp-ml-bg${art ? " has-art" : ""}"${bgStyle} aria-hidden="true"></div>
        <div class="rp-ml-veil" aria-hidden="true"></div>
        <div class="rp-ml-in">
          ${window.REOTAKU_MARK ? `<div class="rp-ml-mk" aria-hidden="true">${window.REOTAKU_MARK}</div>` : ""}
          ${title ? `<p class="rp-ml-title playback-title">${escHtml(title)}</p>` : ""}
          <p class="rp-ml-ep playback-episode" data-anime="${escHtml(id)}" data-episode="${escHtml(o?.episode || "")}">${escHtml(epLine)}</p>
          <div class="rp-ml-bar" aria-hidden="true"><i></i></div>
          <p class="rp-ml-st playback-status" role="status">${escHtml(statusText)}</p>
        </div>
      </div>`;
    };
  }

  /* 1. Fast resolver + structured 404 (NOT_AIRED / SOURCE_UNAVAILABLE) + source metadata store */
  const failMeta = new Map();
  const resolvedSourceMeta = new Map();
  const metaKey = (anime, ep, lang) => `${String(anime || "")}:${Math.max(1, Number(ep) || 1)}:${lang === "dub" ? "dub" : "sub"}`;
  window.__rpSetFailMeta = (anime, ep, lang, info) => {
    const k = metaKey(anime, ep, lang);
    failMeta.set(k, {
      at: Date.now(),
      code: String(info?.code || "SOURCE_UNAVAILABLE"),
      error: String(info?.error || ""),
      notAired: !!(info?.notAired || info?.code === "NOT_AIRED" || info?.status === "NOT_YET_RELEASED"),
      nextAiringAt: Number(info?.nextAiringAt || 0),
    });
    if (failMeta.size > 100) failMeta.delete(failMeta.keys().next().value);
  };

  if (typeof window.rpSourceBuiltIn === "function") {
    const origBuiltIn = window.rpSourceBuiltIn;
    window.rpSourceBuiltIn = function (options, signal, refresh = false) {
      if (typeof rpUsesNativeSource === "function" && !rpUsesNativeSource()) return null;
      return (async () => {
        if (signal?.aborted) return null;
        const query = typeof rpSourceQuery === "function" ? rpSourceQuery(options) : new URLSearchParams({ anilist: options?.anime || "", episode: options?.episode || 1, lang: options?.lang === "dub" ? "dub" : "sub" });
        const key = query.toString();
        const mk = metaKey(options?.anime, options?.episode, options?.lang);
        if (!refresh) {
          const prevFail = failMeta.get(mk);
          if (prevFail && Date.now() - prevFail.at < 90_000) return null;
          if (typeof rpEarly !== "undefined") {
            const early = rpEarly.get(key);
            if (early) {
              rpEarly.delete(key);
              if (Date.now() - early.at < 240_000) {
                const src = await early.promise;
                if (signal?.aborted) return null;
                if (src || (typeof rpMissing !== "undefined" && rpMissing.has(key))) return src;
              }
            }
          }
        } else {
          failMeta.delete(mk);
          if (typeof rpMissing !== "undefined") rpMissing.delete(key);
        }
        if (refresh) query.set("refresh", "1");
        else if (typeof rpMissing !== "undefined") rpMissing.delete(key);

        const request = new AbortController();
        const abort = () => request.abort();
        signal?.addEventListener("abort", abort, { once: true });
        const timeout = setTimeout(abort, 14_000);
        try {
          const endpoint = window.REOTAKU_APP_CONFIG?.mediaSourceEndpoint || "/api/source";
          for (const delay of [0, 450]) {
            if (delay) await new Promise((r) => setTimeout(r, delay));
            if (request.signal.aborted) return null;
            try {
              const response = await fetch(endpoint + "?" + query, { signal: request.signal, cache: "no-store" });
              if (response.ok) {
                const data = await response.json().catch(() => null);
                if (data?.source && (data.source.kind === "hls" || data.source.kind === "mp4")) {
                  if (data.source.kind === "mp4" && !window.ReotakuNative && data.source.url) {
                    (window.__rpDirect = window.__rpDirect || new Set()).add(data.source.url);
                  }
                  failMeta.delete(mk);
                  if (typeof rpMissing !== "undefined") rpMissing.delete(key);
                  resolvedSourceMeta.set(mk, { at: Date.now(), source: data.source });
                  if (resolvedSourceMeta.size > 40) resolvedSourceMeta.delete(resolvedSourceMeta.keys().next().value);
                  return data.source;
                }
                continue;
              }
              if (response.status === 404) {
                const info = await response.json().catch(() => ({}));
                if (!refresh) {
                  window.__rpSetFailMeta(options?.anime, options?.episode, options?.lang, info);
                  if (typeof rpMissing !== "undefined") {
                    rpMissing.add(key);
                    if (rpMissing.size > 100) rpMissing.delete(rpMissing.values().next().value);
                  }
                }
                return null; // Final 404 (NOT_AIRED or SOURCE_UNAVAILABLE): zero retry stall
              }
              if (response.status !== 408 && response.status !== 429 && response.status < 500) return null;
            } catch {
              if (request.signal.aborted) return null;
            }
          }
          return null;
        } finally {
          clearTimeout(timeout);
          signal?.removeEventListener("abort", abort);
        }
      })();
    };
    window.rpSourceBuiltIn.__orig = origBuiltIn;
  }

  /* Also capture REOTAKU resolved source metadata (audioTracks, hasSub, hasDub) */
  if (window.REOTAKU_MEDIA && typeof window.REOTAKU_MEDIA.resolveStream === "function" && !window.REOTAKU_MEDIA.resolveStream.__metaWrapped) {
    const origCatalogResolve = window.REOTAKU_MEDIA.resolveStream;
    const wrappedCatalogResolve = async function (rawId, absEp = 1, lang = "sub", signal = null, refresh = false) {
      const src = await origCatalogResolve.call(this, rawId, absEp, lang, signal, refresh);
      if (src) {
        const mk = metaKey(rawId, absEp, lang);
        resolvedSourceMeta.set(mk, { at: Date.now(), source: src });
        if (resolvedSourceMeta.size > 40) resolvedSourceMeta.delete(resolvedSourceMeta.keys().next().value);
      }
      return src;
    };
    wrappedCatalogResolve.__metaWrapped = true;
    window.REOTAKU_MEDIA.resolveStream = wrappedCatalogResolve;
  }

  /* Crisp 4-type fast-fail error state (Offline / NOT_AIRED / Network+DNS / Generic) */
  if (typeof window.rpShowFailure === "function") {
    const origShowFailure = window.rpShowFailure;
    window.rpShowFailure = function (host, options) {
      const mk = metaKey(options?.anime, options?.episode, options?.lang);
      const fm = failMeta.get(mk);
      const qKey = typeof rpSourceQuery === "function" ? rpSourceQuery(options).toString() : "";
      const offline = !navigator.onLine;
      const isUnaired = !!(fm && (fm.notAired || fm.code === "NOT_AIRED" || fm.code === "SOURCE_UNAVAILABLE"));
      const isNet = !offline && !isUnaired && !!(fm && /timeout|abort|network|502|503|504/i.test(String(fm.error || fm.code || "")));
      const doRetry = () => {
        failMeta.delete(mk);
        if (typeof rpMissing !== "undefined" && qKey) rpMissing.delete(qKey);
        if (typeof rpEarly !== "undefined" && qKey) rpEarly.delete(qKey);
        window.REOTAKU_MEDIA?.clearMissing?.(options?.anime, options?.episode, options?.lang);
        if (typeof route === "function") route();
      };
      if (host && (offline || isUnaired || isNet)) {
        let msg = "", kind = "generic";
        if (offline) {
          kind = "offline";
          msg = tr("Comprueba tu conexión Wi-Fi o datos móviles e inténtalo de nuevo.");
        } else if (fm.notAired || fm.code === "NOT_AIRED") {
          kind = "unaired";
          msg = tr("Este episodio aún no se ha emitido.");
          if (fm.nextAiringAt > 0) {
            try {
              const loc = window.REOTAKU_LOCALE?.language?.() || undefined;
              const dStr = new Date(fm.nextAiringAt * 1000).toLocaleDateString(loc, { month: "short", day: "numeric", year: "numeric" });
              msg = `${msg} (${dStr})`;
            } catch {}
          }
        } else if (isNet) {
          kind = "network";
          msg = tr("La conexión con la fuente falló. Si tu ISP bloquea las fuentes, activa DNS Anti-bloqueo y reintenta.");
        } else {
          kind = "unaired";
          msg = tr("Este episodio todavía no está disponible en las fuentes. Prueba otro episodio o vuelve más tarde.");
        }
        host.dataset.playbackPhase = "error";
        const errOpts = Object.assign({}, options, { _errKind: kind });
        host.innerHTML = `<div class="rp rp-boot">${typeof rpLoader === "function" ? rpLoader(msg, errOpts, "error") : `<div class="rp-msg"><p>${escHtml(msg)}</p></div>`}</div>`;
        const again = host.querySelector("[data-playback-retry]");
        if (again) again.onclick = doRetry;
        const dnsBtn = host.querySelector("[data-rp-dns-retry]");
        if (dnsBtn) dnsBtn.onclick = () => {
          fetch("/api/app/dns?enabled=1").catch(() => {}).finally(() => {
            try { if (typeof toast === "function") toast(tr("DNS Anti-bloqueo activado")); } catch {}
            doRetry();
          });
        };
        return;
      }
      origShowFailure.call(this, host, options);
      const again = host?.querySelector?.("[data-playback-retry]");
      if (again) {
        const prevClick = again.onclick;
        again.onclick = () => {
          failMeta.delete(mk);
          window.REOTAKU_MEDIA?.clearMissing?.(options?.anime, options?.episode, options?.lang);
          if (typeof prevClick === "function") prevClick();
        };
      }
    };
  }

  /* Global Mobile Broken-Image Fallback: replace dead poster/still imgs with branded Obsidian plate */
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!img || img.tagName !== "IMG" || img.closest(".rp-flag, .rp-wm, #hdr")) return;
    if (img.dataset.fb) return; // allow COVER-FB fallback chain to finish first
    const box = img.closest(".card, .lc, .xpc, .ep .th, .un41, .pal-r, .poster, .thumb");
    if (!box || box.querySelector(".rp-fb-plate")) return;
    img.style.display = "none";
    box.classList.add("rp-img-fb");
    const tEl = box.closest(".card, .lc, .ep, .xpc")?.querySelector("h3, h4, b, .t, .tt");
    const lbl = (tEl?.textContent || img.alt || "").trim().slice(0, 42);
    const plate = document.createElement("div");
    plate.className = "rp-fb-plate";
    plate.innerHTML = `<i>RE:OTAKU</i>${lbl ? `<span>${escHtml(lbl)}</span>` : ""}`;
    box.appendChild(plate);
  }, true);

  /* Title-page pre-warm so tapping Play starts near-instantly */
  let warmTimer = 0;
  const scheduleTitleWarm = () => {
    clearTimeout(warmTimer);
    const m = /^#\/title\/([^/?]+)/.exec(location.hash || "");
    if (!m) return;
    const rawId = decodeURIComponent(m[1]);
    if (!rawId || rawId.startsWith("hentai:") || rawId.startsWith("turkish:")) return;
    warmTimer = setTimeout(() => {
      try {
        const prior = typeof lib !== "undefined" && typeof lib.last === "function" ? lib.last(rawId) : null;
        const ep = Math.max(1, Number(prior?.ep) || 1);
        const lang = (typeof settings !== "undefined" && settings.lang === "dub") ? "dub" : "sub";
        if (window.REOTAKU_MEDIA?.isCatalogId?.(rawId)) {
          window.REOTAKU_MEDIA.warmStream(rawId, ep, lang);
        } else if (/^\d+$/.test(rawId) && typeof window.rpWarm === "function") {
          window.rpWarm({ anime: +rawId, episode: ep, lang });
        }
      } catch {}
    }, 320);
  };
  addEventListener("hashchange", scheduleTitleWarm);
  scheduleTitleWarm();

  /* 2. Quality & Anamorphic Resolution (4K / 1440p / 1080p / 720p / 480p) */
  if (typeof window.rpPrefHeight === "function") {
    window.rpPrefHeight = function () {
      if (window.REOTAKU_PLAYER_FX?.isDataSaver?.()) return 720;
      const pref = String((typeof settings !== "undefined" && settings.quality106) || "auto").toLowerCase();
      if (pref === "auto" || pref === "best" || !pref) return 2160;
      return +pref || 2160;
    };
  }

  if (typeof window.rpOneSize === "function") {
    window.rpOneSize = function (text, want, found) {
      if (!/#EXT-X-STREAM-INF/.test(text)) return text;
      const lines = text.split(/\r?\n/), all = [];
      for (let i = 0; i < lines.length; i++) {
        if (!/^#EXT-X-STREAM-INF/.test(lines[i])) continue;
        let u = i + 1;
        while (u < lines.length && (!lines[u].trim() || lines[u].startsWith("#"))) u++;
        const r = /RESOLUTION=(\d+)x(\d+)/.exec(lines[i]), b = /[:,]BANDWIDTH=(\d+)/.exec(lines[i]);
        const hasAudio = /[:,]AUDIO="[^"]+"/.test(lines[i]) ? 1 : 0;
        const width = r ? +r[1] : 0, height = r ? +r[2] : 0;
        const std = stdHeight(width, height) || height;
        all.push({ at: i, url: u, width, height, std, bitrate: b ? +b[1] : 0, hasAudio });
      }
      if (!all.length) return text;
      const cap = Number(want) > 0 ? Number(want) : 2160;
      const by = all.slice().sort((a, b) => a.std - b.std || a.height - b.height || a.hasAudio - b.hasAudio || a.bitrate - b.bitrate);
      const under = by.filter((x) => (x.std || x.height) <= cap);
      const keep = under.length ? under[under.length - 1] : by[0];
      // Deduplicate by standard tier (keep highest bitrate / audio-attached rendition per tier)
      const tierMap = new Map();
      for (const x of by) {
        const key = x.std || x.height || x.bitrate;
        tierMap.set(key, { height: x.std || x.height, rawHeight: x.height, width: x.width, std: x.std, bitrate: x.bitrate });
      }
      const list = [...tierMap.values()];
      if (found) found(list, keep);
      const drop = new Set();
      for (const x of all) if (x !== keep) { drop.add(x.at); drop.add(x.url); }
      return lines.filter((l, i) => !drop.has(i) && !/^#EXT-X-I-FRAME-STREAM-INF/.test(l)).join("\n");
    };
  }

  /* 3. Pass IMDb ID to /api/subs/search when available */
  if (typeof window.rpOpenSubs === "function" && !window.rpOpenSubs.__imdbWrapped) {
    const origOpenSubs = window.rpOpenSubs;
    const wrappedOpenSubs = async function (o, lang) {
      const localSeason = typeof rpSubtitleSeason === "function" ? await rpSubtitleSeason(o) : 0;
      const season = o.sourceSeason || localSeason || 0;
      const epNum = Number(o.sourceEpNum || o.epNum || o.episode || 1) || 1;
      const q = new URLSearchParams({
        anilist: o.anime,
        episode: epNum,
        season,
        lang: lang || (typeof settings !== "undefined" && settings.subLang) || window.REOTAKU_LOCALE?.language?.() || "es",
      });
      const title = String(o.seriesTitle || o.title || "").replace(/\s*[·•-]\s*(Episodio|Ep\.?|Episode)\s*\d+.*$/i, "").trim();
      if (title) q.set("title", title);
      const peek = window.REOTAKU_MEDIA?.peek?.(o.anime);
      const imdb = o.imdbId || peek?.imdbId || "";
      if (imdb && /^tt\d+$/i.test(String(imdb))) q.set("imdb", String(imdb));
      const r = await fetch("/api/subs/search?" + q, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
      try { // warm the next episode's lookup so the following episode's subtitles are ready
        const warm = new URLSearchParams(q); warm.set("episode", String(epNum + 1));
        const wk = warm.toString(), seen = (window.__rpSubsWarm ||= new Set());
        if (!seen.has(wk)) { seen.add(wk); setTimeout(() => fetch("/api/subs/search?" + wk, { signal: AbortSignal.timeout(10_000) }).catch(() => {}), 4000); }
      } catch {}
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Los subtítulos externos no responden");
      if (j.movie) return j.results || [];
      if (j.mapped === false && j.mirrorLookupAllowed === false) return [];
      const rawProviderSeason = j.season == null || j.season === "" ? season : j.season;
      const providerSeason = rawProviderSeason == null || rawProviderSeason === "" ? 1 : Number(rawProviderSeason);
      const rawProviderEpisode = j.episode == null || j.episode === "" ? epNum : j.episode;
      const providerEpisode = Number(rawProviderEpisode);
      if (typeof rpRankSubtitleResults === "function") {
        return rpRankSubtitleResults(
          j.results || [],
          Number.isFinite(providerSeason) ? providerSeason : 1,
          Number.isFinite(providerEpisode) ? providerEpisode : 1,
          j.absoluteEpisode || 0,
          j.localSeason ?? localSeason,
          j.localEpisode ?? (typeof o.episode === "number" ? o.episode : 0)
        );
      }
      return j.results || [];
    };
    wrappedOpenSubs.__imdbWrapped = true;
    window.rpOpenSubs = wrappedOpenSubs;
    window.rpOpenSubs.__orig = origOpenSubs;
  }

  /* 4. Patch RePlayer.prototype: Subtitles, Resilient Auto-Translate, Multi-Audio/Dubs, Quality */
  if (typeof RePlayer !== "undefined" && RePlayer.prototype) {
    const P = RePlayer.prototype;
    const isSafeSubUrl = (url) =>
      /^https:\/\//i.test(url) ||
      /^\/api\/(?:hls\?|subs\/file\?u=[A-Za-z0-9_-]+&s=[a-f0-9]+|(?:catalog|altSrc|reotaku_alt|hindi|hentai|turkish|esdub|brdub|reotaku_stream)\/[a-z0-9_-]+\?)/i.test(url);

    const translatedCache = new Map();

    P._wanted = function () {
      if (this._height > 0) return this._height;
      return typeof window.rpPrefHeight === "function" ? window.rpPrefHeight() : 2160;
    };

    P._selectLevel = function (index) {
      const all = this._all || [], pick = index < 0 ? null : all[index];
      const target = pick ? (pick.std || stdHeight(pick.width, pick.height) || pick.height) : 0;
      if (this._nativeExo) {
        this._height = pick ? (pick.height || target) : 0;
        this._autoPick = !pick;
        this._exoPost({
          type: "tvQuality",
          height: this._height,
          groupIndex: pick?.groupIndex ?? -1,
          trackIndex: pick?.trackIndex ?? -1,
        });
        this._emit("qualitychange");
        return this._ok();
      }
      this._rebuild(target, !pick);
      this._emit("qualitychange");
    };

    P._sourceMeta = function () {
      const mk = metaKey(this.o?.anime, this.o?.episode, this.o?.lang);
      return resolvedSourceMeta.get(mk)?.source || null;
    };

    /* Allow all local relay subtitle routes (/api/altSrc/sub, /api/reotaku-hi/subs, /api/reotaku-media/subs, etc.) */
    P._useSourceSub = async function (entry, quiet = false) {
      if (!quiet) this._userPickedSubs = true;
      const revision = quiet ? this.subtitleRevision : ++this.subtitleRevision;
      const lang = String(entry?.lang || entry?.language || "").toLowerCase();
      const url = String(entry?.url || "");
      if (!/^[a-z]{2,3}(?:[-_][a-z0-9]{2,8})*$/i.test(lang) || !isSafeSubUrl(url)) return false;
      const res = await fetch(url, { signal: AbortSignal.timeout(7000) }).catch(() => fetch(url, { signal: AbortSignal.timeout(9000) }));
      if (!res || !res.ok || Number(res.headers.get("content-length") || 0) > 1_200_000) return false;
      const text = await res.text();
      if (text.length > 1_200_000) return false;
      const cues = typeof rpParseSubs === "function" ? rpParseSubs(text) : [];
      if (!cues.length || this._destroyed || this.subtitleRevision !== revision) return false;
      this._translation?.abort();
      this.subs = cues; this.subOn = true; this.sourcePick = lang; this.osPick = null;
      this._offsetKey = this.key + ":off:source:" + lang;
      const legacyOffset = store.get(this.key + ":os", null) ? 0 : store.get(this.key + ":off", 0);
      this.offset = Number(store.get(this._offsetKey, legacyOffset)) || 0;
      this._markSourceSub(lang);
      store.set(this.key + ":sourceSubLang", lang);
      const niceLabel = cleanLabel(entry.label) || (typeof rpLangName === "function" ? rpLangName(lang) : lang);
      this.state.subtitles = { enabled: true, label: niceLabel, language: lang };
      this._paintSub(); this._emit("subtitlechange");
      if (!quiet) toast(`${tr("Subtítulos")}: ${niceLabel}`);
      return true;
    };

    /* Resilient subtitle translation: direct /api/es (fast native ML Kit + multi-endpoint fallback),
       tight 14-cue batches, recursive split on mismatch, and zero whole-track drops on single bad lines. */
    P._useTranslated = async function (entry, targetLangOverride = "") {
      const revision = this.subtitleRevision;
      const url = String(entry && entry.url || "");
      if (!isSafeSubUrl(url)) return false;
      const to = String(targetLangOverride || (typeof settings !== "undefined" && settings.subLang) || window.REOTAKU_LOCALE?.language?.() || "es").toLowerCase().replace(/_/g, "-");
      const sl = /^[a-z]{2}$/.test(entry.sl || "") ? entry.sl : "en";
      const auto = (typeof rpLangName === "function" ? rpLangName(to) : to.toUpperCase()) + " (auto)";
      const cacheKey = `${url}|${to}`;
      const offsetKey = this.key + ":off:es-auto";

      const cached = translatedCache.get(cacheKey);
      if (cached && cached.cues.length && !this._destroyed && this.subtitleRevision === revision) {
        this._translation?.abort();
        this._translationEntry = entry;
        this._translationComplete = true;
        this.subs = cached.cues; this.subOn = true; this.sourcePick = "es-auto"; this.osPick = null;
        this._offsetKey = offsetKey;
        this.offset = Number(store.get(offsetKey, cached.shift || 0)) || 0;
        const list = this.state.subtitleTracks || (this.state.subtitleTracks = []);
        let track = list.find((x) => x.id === "es-auto");
        if (!track) list.push(track = { i: list.length, id: "es-auto", label: auto, language: to, external: true });
        track.label = auto; track.language = to;
        for (const x of list) x.showing = x === track;
        this._paintSub();
        this.state.subtitles = { enabled: true, label: track.label, language: to };
        this._emit("subtitlechange");
        return true;
      }

      this._translation?.abort();
      const controller = this._translation = new AbortController();
      const active = () => !controller.signal.aborted && !this._destroyed && this.subtitleRevision === revision && this.el.isConnected;
      const downloadSignal = AbortSignal.any([controller.signal, AbortSignal.timeout(14_000)]);
      const res = await fetch(url, { signal: downloadSignal }).catch(() => null);
      if (!res || !res.ok) return false;
      const text = await res.text();
      if (text.length > 1_200_000) return false;
      const src = typeof rpParseSubs === "function" ? rpParseSubs(text) : [];
      if (!src.length || !active()) return false;
      if (src.length < 8 && !(this.v.duration > 0 && this.v.duration <= 600)) return false;

      const flattenCueText = (raw) => String(raw || "")
        .replace(/\{\\[^}]*\}/g, "")
        .replace(/<[^>]+>/g, "")
        .replace(/[\r\n\v\f\u0085\u2028\u2029]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      const cues = src.map((c) => ({
        start: c.start,
        end: c.end,
        top: c.top,
        text: "",
        src: flattenCueText(c.text),
      }));

      const playable = cues.filter((c) => c.src && c.src.length <= 900);
      if (!playable.length) return false;

      // Never run external alignment on stream-embedded timed VTTs (they are already frame-synced to the encode)
      const shift = entry.externalFile ? await this._autoOffset(src).catch(() => 0) : 0;
      const offset = entry.externalFile ? (Number(store.get(offsetKey, shift)) || 0) : (Number(store.get(offsetKey, 0)) || 0);
      const subsLib = typeof rpSubs !== "undefined" ? rpSubs : null;

      // Proper-noun shield: recurring names ("Grid", "Tanaka-san") travel as XNAME0X and come back untouched.
      const chars = Array.isArray(this.o?.characters) ? this.o.characters.map((c) => (c && (c.name?.full || c.name || c)) || "") : [];
      const shieldNames = subsLib?.names ? subsLib.names(playable, [this.o?.seriesTitle, ...chars]) : [];

      const fetchEs = async (lines) => {
        if (!active() || !lines.length) return null;
        if (subsLib?.translate) return subsLib.translate(lines, { sl, to, signal: controller.signal, episodeKey: this.key, names: shieldNames });
        const r = await fetch(`/api/es?sl=${encodeURIComponent(sl)}&to=${encodeURIComponent(to)}&q=${encodeURIComponent(lines.join("\n"))}`, { signal: controller.signal });
        if (r.status === 429) { const e = new Error("rate limited"); e.rate = true; throw e; }
        if (!r.ok) return null;
        const j = await r.json().catch(() => null);
        const out = j?.lines || j?.out;
        return Array.isArray(out) && out.length === lines.length ? out : null;
      };

      const translateGroup = async (group) => {
        if (!active() || !group.length) return 0;
        let out = null;
        for (let attempt = 0; attempt < 4 && active(); attempt++) {
          try { out = await fetchEs(group.map((c) => c.src)); break; }
          catch (e) {
            if (!e?.rate || !active()) break; // back off only when the translator says "too many requests"
            await new Promise((r) => setTimeout(r, Math.min(8000, 1200 * (attempt + 1))));
          }
        }
        if (!active()) return 0;
        if (Array.isArray(out) && out.length === group.length) {
          let hits = 0;
          for (let i = 0; i < group.length; i++) {
            const val = typeof out[i] === "string" ? flattenCueText(out[i]) : "";
            group[i].text = val || group[i].src; group[i].done = true;
            if (val) hits++;
          }
          return hits;
        }
        // Binary split fallback guarantees strict 1-to-1 cue timestamp alignment (never shifts index i -> i+1)
        if (group.length > 1) {
          const mid = Math.ceil(group.length / 2);
          const [x, y] = await Promise.all([translateGroup(group.slice(0, mid)), translateGroup(group.slice(mid))]);
          return x + y;
        }
        group[0].text = group[0].src; group[0].done = true;
        return 0;
      };

      const inflight = new Set();
      const now = () => (this.v?.currentTime || 0) - (this.sourcePick === "es-auto" ? (Number(this.offset) || 0) : offset);
      const pick = (from, n, wrap) => {
        const out = [];
        let i = playable.findIndex((c) => c.end >= from);
        if (i < 0) i = playable.length;
        for (let k = i; k < playable.length && out.length < n; k++) if (!playable[k].done && !inflight.has(playable[k])) out.push(playable[k]);
        if (!out.length && wrap) for (let k = 0; k < playable.length && out.length < n; k++) if (!playable[k].done && !inflight.has(playable[k])) out.push(playable[k]);
        out.forEach((c) => inflight.add(c));
        return out;
      };
      const run = async (group) => { try { return await translateGroup(group); } finally { group.forEach((c) => inflight.delete(c)); } };
      const repaint = (group) => {
        const t = now();
        if (group.some((c) => c.end >= t - 1 && c.start <= t + 15)) { this._lastHsKey = ""; this._paintSub(); }
      };

      // Lane 0: the 8-12 lines around the playhead first, so the first Spanish line shows in about a second.
      const firstHits = await run(pick(now() - 2, 10, true));
      if (!active() || !firstHits) return false;

      this._translationEntry = entry;
      this._translationComplete = false;
      this.subs = cues; this.subOn = true; this.sourcePick = "es-auto"; this.osPick = null;
      this._offsetKey = offsetKey;
      this.offset = offset;
      const list = this.state.subtitleTracks || (this.state.subtitleTracks = []);
      let track = list.find((x) => x.id === "es-auto");
      if (!track) list.push(track = { i: list.length, id: "es-auto", label: auto, language: to, external: true });
      track.label = auto; track.language = to;
      for (const x of list) x.showing = x === track;
      this._lastHsKey = "";
      this._paintSub();
      this.state.subtitles = { enabled: true, label: track.label, language: to };
      this._emit("subtitlechange");
      const panel = this.el.querySelector(".rp-panel");
      if (panel && !panel.hidden && panel.dataset.view === "subs") this._panel("subs", true);

      // Lanes 1-3: three workers translate forward from the playhead, then whatever is left behind it.
      const left = () => playable.some((c) => !c.done);
      const worker = async () => {
        while (active() && this.sourcePick === "es-auto") {
          const group = pick(now(), 22, true);
          if (!group.length) { if (!left()) return; await new Promise((r) => setTimeout(r, 120)); continue; }
          const hits = await run(group);
          if (hits && active()) repaint(group);
        }
      };
      // Seek preemption: a jump into untranslated lines gets its own express batch right away.
      const onSeek = () => {
        if (!active() || this.sourcePick !== "es-auto") return;
        const t = now(), c = playable.find((x) => x.end >= t);
        if (!c || c.done || inflight.has(c)) return;
        const g = pick(t - 1, 10, false);
        if (g.length) run(g).then((h) => { if (h && active()) repaint(g); }).catch(() => {});
      };
      const video = this.v;
      const unhook = () => { try { video?.removeEventListener?.("seeked", onSeek); } catch {} };
      try { video?.addEventListener?.("seeked", onSeek); } catch {}
      controller.signal.addEventListener("abort", unhook, { once: true });
      Promise.all([worker(), worker(), worker()]).then(() => {
        unhook();
        if (active() && !left()) {
          this._paintSub();
          this._translationComplete = true;
          translatedCache.set(cacheKey, { cues, shift });
          if (translatedCache.size > 12) translatedCache.delete(translatedCache.keys().next().value);
        }
      }).catch(unhook);
      return true;
    };

    /* Safe _autoOffset: only check external third-party files, no dubtitle cross-matching overhead */
    P._autoOffset = async function (cues) {
      if (!Array.isArray(cues) || cues.length < 10 || typeof rpSubs === "undefined") return 0;
      const tracks = (this.o?.sourceSubtitles || []).filter((t) => isSafeSubUrl(String(t.url || "")) && !t.forced && !/sign|song|letrero|cartel|forz|forced|\bcc\b|sdh|dubtitle/i.test(t.label || ""));
      const ref = tracks.find((t) => /^en/i.test(String(t.lang || t.language || ""))) || tracks[0];
      if (!ref) return 0;
      try {
        if (!this._refCues || this._refCuesUrl !== ref.url) {
          const res = await fetch(ref.url, { signal: AbortSignal.timeout(7000) });
          if (!res.ok) return 0;
          this._refCues = rpSubs.parse(await res.text()); this._refCuesUrl = ref.url;
        }
      } catch { return 0; }
      if ((this._refCues || []).length < 10) return 0;
      const fit = rpSubs.align(this._refCues, cues);
      if (fit.ratio !== 1) for (const c of cues) { c.start *= fit.ratio; c.end *= fit.ratio; }
      return fit.shift;
    };

    /* The language actually playing, so subtitles are only hidden when they would repeat the audio. */
    P._activeAudioLang = function () {
      const tracks = this.state?.audioTracks || [];
      const cur = tracks.find((t) => t.active) || tracks[this.state?.audioTrack] || null;
      let l = String(cur?.lang || cur?.language || "").toLowerCase();
      if (/^(und|unk|unknown|mul|zxx)$/.test(l)) l = "";
      if (!l && cur && typeof RP_DUB_LANGS !== "undefined") { const nm = String(cur.name || cur.label || ""); for (const k of Object.keys(RP_DUB_LANGS)) if (RP_DUB_LANGS[k]?.test?.(nm)) { l = k; break; } }
      if (!l && this._esDubActive) l = "es";
      if (!l && this._brDubActive) l = "pt";
      if (!l && this._hindiActive) l = "hi";
      if (!l) l = String(this._sourceMeta?.()?.audioLang || this.o?.sourceAudioLang || "").toLowerCase();
      if (!l) l = this.o?.lang === "dub" || this.o?.sourceAudio === "dub" ? "en" : "ja";
      const n = typeof rpNormLang === "function" ? rpNormLang(l) : l;
      return String(n || l).toLowerCase().split(/[-_]/)[0];
    };

    /* Smart synced _autoSubs: never auto-attach or align dubtitles during dub playback;
       prefer the stream's own embedded timed VTTs without cross-language alignment lag. */
    P._autoSubs = async function () {
      const revision = ++this.subtitleRevision;
      const active = () => !this._destroyed && this.subtitleRevision === revision;
      const tracks = this.o.sourceSubtitles || [];
      if (typeof settings !== "undefined" && settings.subsOff) {
        this.state.subtitles = { enabled: false };
        this._emit("subtitlechange");
        return;
      }
      const preferred = String((typeof settings !== "undefined" && settings.subLang) || window.REOTAKU_LOCALE?.language?.() || "es").toLowerCase();
      const norm = typeof rpNormLang === "function" ? rpNormLang : (x) => String(x || "").toLowerCase();
      const base = (norm(preferred).split("-")[0] || preferred.slice(0, 2) || "es");
      if (this.o.sourceHardsub && base === "en") return; // English already burned into the picture
      // Only hide subtitles when the audio already speaks the subtitle language (Spanish dub + Spanish subs).
      if (!this._userPickedSubs && this._activeAudioLang() === base) {
        this.subs = []; this.subOn = false; this.state.subtitles = { enabled: false };
        this._paintSub();
        this._emit("subtitlechange");
        return;
      }
      const isHentai = String(this.o?.anime || "").startsWith("hentai:");
      const explicitSub = String((typeof settings !== "undefined" && settings.subLang) || "").trim().toLowerCase().replace(/_/g, "-");
      const osLang = explicitSub === "es" ? "es-es" : (base === "es" && !/-/.test(preferred) ? "es-419" : preferred);
      let humanTimedOut = false;
      const kickOS = () => (this.osRequest ||= (async () => {
        try {
          const list = await window.rpOpenSubs(this.o, osLang);
          this.osList = list;
          return list;
        } catch (e) {
          this.osErr = e.message;
          return [];
        } finally {
          const panel = this.el?.querySelector?.(".rp-panel");
          if (this.el?.isConnected && panel && !panel.hidden && panel.dataset.view === "subs") this._panel("subs", true);
        }
      })());
      const tryHuman = async () => {
        const list = await kickOS();
        if (!active() || humanTimedOut || !this.el.isConnected || this.subOn || !Array.isArray(list) || !list.length) return false;
        const saved = store.get(this.key + ":os", null);
        const preferredFiles = list.filter(mine);
        const savedFile = preferredFiles.find((item) => item.id === saved);
        const candidates = savedFile ? [savedFile, ...preferredFiles.filter((item) => item !== savedFile)] : preferredFiles;
        for (const item of candidates.slice(0, 3)) {
          if (!active() || humanTimedOut || this.subOn) return false;
          try { if (await this._useOS(item, true)) return true; } catch {}
        }
        return false;
      };
      if (!isHentai) kickOS(); // human subtitles are searched while the stream's own tracks load
      const ISO3 = {
        es: "spa", en: "eng", pt: "por", fr: "fre", it: "ita", de: "ger", ja: "jpn",
        vi: "vie", zh: "zho", ko: "kor", tr: "tur", hi: "hin", ar: "ara", ru: "rus",
        pl: "pol", id: "ind", th: "tha", nl: "nld", sv: "swe", uk: "ukr", ro: "ron",
        cs: "ces", el: "ell", he: "heb", hu: "hun", fa: "fas", ur: "urd", ta: "tam", te: "tel", bn: "ben",
      };
      const code = (t) => String(t.lang || t.language || "").toLowerCase();
      const normBase = (t) => (norm(t.lang || t.language || "").split("-")[0] || code(t).slice(0, 2));
      const mine = (t) => normBase(t) === base || code(t).startsWith(base) || code(t) === ISO3[base];
      const signs = (t) => /sign|song|letrero|cartel|forz|forced/i.test(t.label || "") || !!t.forced ? 1 : 0;

      const isSidecarSynced = async (cues) => {
        if (!Array.isArray(cues) || cues.length < 5) return false;
        const dur = Number(this.v?.duration) || 0;
        const lastEnd = Number(cues[cues.length - 1]?.end) || 0;
        if (dur > 60 && lastEnd > dur + 25) return false;
        return true;
      };

      // Priority 1: Direct native match in the stream's own embedded timed VTTs — verified for sync against video duration & en.vtt!
      let partial = null, partialCount = 0;
      for (const entry of tracks.filter(mine).sort((a, b) => signs(a) - signs(b))) {
        if (!active()) return;
        try {
          if (await this._useSourceSub(entry, true)) {
            const fullEnough = this.subs.length >= 25 || (this.v.duration > 0 && this.v.duration <= 600);
            if (base !== "en" && !(await isSidecarSynced(this.subs))) {
              // Wrong-cut / desynced sidecar (e.g. different FPS or +74s offset): discard and fall through to synced en.vtt translation
              this.subs = []; this.subOn = false; this.sourcePick = null;
              this._paintSub();
              continue;
            }
            if (fullEnough) return;
            if (!partial || this.subs.length > partialCount) { partial = entry; partialCount = this.subs.length; }
          }
        } catch {}
      }
      if (!active()) return;

      // Human subtitles first: give the ReotakuSubtitles search ~2.5 s before machine translation takes over.
      if (!isHentai && !this.subOn) {
        this._humanTry = tryHuman();
        const won = await Promise.race([this._humanTry, new Promise((r) => setTimeout(() => r(false), 2600))]);
        if (won || !active()) return;
        humanTimedOut = true;
      }

      // Priority 2: Auto-translate the stream's own embedded timed VTT (EN or best full track -> exact 1-to-1 cue sync!)
      const order = ["en", "es", "pt", "fr", "it", "de", "ru", "id", "ar", "zh", "th", "ja", "ko", "pl", "tr", "vi", "hi"];
      const translateCandidates = tracks
        .filter((t) => !mine(t) && isSafeSubUrl(String(t.url || "")))
        .sort((a, b) => {
          const sDiff = signs(a) - signs(b);
          if (sDiff) return sDiff;
          const ai = order.indexOf(normBase(a)), bi = order.indexOf(normBase(b));
          return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
        });
      for (const t of translateCandidates.slice(0, 4)) {
        if (!active()) return;
        const sl = normBase(t).slice(0, 2) || "en";
        if (sl === base) continue;
        if (await this._useTranslated({ url: t.url, sl, externalFile: false }, osLang).catch(() => false)) return;
      }

      if (partial && partialCount >= 12 && active() && await this._useSourceSub(partial, true).catch(() => false)) return;

      // Priority 3: Only when no stream-embedded VTT succeeded, take the human ReotakuSubtitles result (same request as the race)
      if (!isHentai && active() && !this.subOn) {
        humanTimedOut = false;
        if (await tryHuman().catch(() => false)) return;
      }

      // Priority 4: ReotakuSubtitles English/Spanish -> translate to target language
      if (!isHentai && active() && !this.subOn) {
        const fallbackLangs = base === "en" ? ["es", "pt", "fr"] : base === "es" ? ["en"] : ["en", "es"];
        for (const fb of fallbackLangs) {
          if (!active() || this.subOn) return;
          try {
            const fbList = await window.rpOpenSubs(this.o, fb);
            for (const item of (fbList || []).filter((x) => normBase(x) === fb).slice(0, 2)) {
              if (!active()) return;
              if (await this._useTranslated({ url: item.url, sl: fb, externalFile: true }, osLang).catch(() => false)) return;
            }
          } catch {}
        }
      }

      // Priority 5: Graceful fallback to stream's English/best track when translation is offline
      if (active() && !this.subOn && translateCandidates.length) {
        for (const t of translateCandidates.slice(0, 2)) {
          if (!active()) return;
          if (await this._useSourceSub(t, true).catch(() => false)) {
            if (normBase(t) === "en" && base !== "en") toast(tr("Subtítulos en inglés (respaldo)"));
            return;
          }
        }
      }

      if (active() && this.el.isConnected && !this.subOn) {
        this.subOn = false;
        this.state.subtitles = { enabled: false };
        this._paintSub();
        this._emit("subtitlechange");
      }
    };

    /* Expose full audio/dub tracks (HLS + source.audioTracks + ES/BR/Hindi + Anime Sub/Dub switch) */
    const origAudioCount = P._audioTrackCount;
    P._audioTrackCount = function () {
      let count = typeof origAudioCount === "function" ? origAudioCount.call(this) : 1;
      const meta = this._sourceMeta();
      const extActive = !!(this._hindiActive || this._esDubActive || this._brDubActive);
      const base = extActive ? (this._primaryAudioTracks || []) : (this.state.audioTracks || this.hls?.audioTracks || []);
      if (meta && Array.isArray(meta.audioTracks) && meta.audioTracks.length > base.length) {
        count = Math.max(count, meta.audioTracks.length);
      }
      const id = String(this.o?.anime || "");
      const isAnime = /^\d+$/.test(id);
      if (isAnime && base.length <= 1 && (meta?.hasDub === true || this.o?.lang === "dub")) {
        count = Math.max(count, 2);
      }
      return count;
    };

    /* Refresh open Audio panel immediately when ES/BR/Hindi dub probes resolve */
    for (const probeName of ["_probeEsDubAudio", "_probeBrDubAudio", "_probeHindiAudio"]) {
      if (typeof P[probeName] === "function") {
        const origProbe = P[probeName];
        P[probeName] = async function () {
          const res = await origProbe.apply(this, arguments);
          try {
            const p = this.el?.querySelector?.(".rp-panel");
            if (this.el?.isConnected && p && !p.hidden && p.dataset.view === "audio") this._panel("audio", true);
          } catch {}
          return res;
        };
      }
    }

    /* Enhance _panel: crisp SVG flags, clean audio labels + Sub/Dub switch, no false "not available in your language" */
    const origClosePanel = P._closePanel;
    if (typeof origClosePanel === "function") {
      P._closePanel = function () {
        const pl = this.el?.closest?.(".player");
        if (pl) pl.style.removeProperty("z-index");
        return origClosePanel.apply(this, arguments);
      };
    }
    const origPanel = P._panel;
    P._panel = function (view, refresh = false) {
      const result = origPanel.call(this, view, refresh);
      const p = this.el?.querySelector?.(".rp-panel");
      if (!p || p.hidden) return result;
      const pl = this.el?.closest?.(".player");
      if (pl) pl.style.setProperty("z-index", "9998", "important");

      // Replace external flagcdn.com <img> with crisp inline SVG flags across every panel
      replaceFlagImgs(p);

      if (view === "main") {
        const qEm = p.querySelector('button[data-go="quality"] > em');
        if (qEm) {
          const auto = this._fixedPicture ? this._autoPick !== false : this.hls?.autoLevelEnabled !== false;
          const live = this.hls && this.hls.levels?.[this.hls.currentLevel];
          const sh = stdHeight(live?.width || this.v?.videoWidth, live?.height || this.v?.videoHeight) || this._height || 0;
          const tag = sh >= 2160 ? "4K" : (sh ? `${sh}p` : "");
          if (tag) qEm.textContent = auto ? `Auto · ${tag}` : tag;
        }
        const audEm = p.querySelector('button[data-go="audio"] > em');
        if (audEm) {
          let cleaned = cleanLabel(audEm.textContent);
          if (!cleaned || GENERIC_TRACK_RE.test(cleaned)) {
            const m0 = this._sourceMeta()?.audioTracks?.[0];
            const fallbackLang = m0?.lang || this._sourceMeta()?.audioLang || this.o?.sourceAudioLang || "";
            if (m0 && cleanLabel(m0.label || m0.name) && !GENERIC_TRACK_RE.test(cleanLabel(m0.label || m0.name))) {
              cleaned = cleanLabel(m0.label || m0.name);
            } else if (fallbackLang && typeof rpLangName === "function") {
              cleaned = rpLangName(fallbackLang);
            }
          }
          if (cleaned && cleaned !== audEm.textContent) audEm.textContent = cleaned;
        }
      }

      if (view === "audio") {
        const listEl = p.querySelector(".rp-list");
        if (listEl) {
          const srcMeta = this._sourceMeta();
          const metaTracks = srcMeta?.audioTracks || [];
          // Clean release-group tags & enrich generic "Track N" labels + flags from backend audioTracks/audioLang metadata
          for (const btn of listEl.querySelectorAll("button[data-a]")) {
            const idx = Number(btn.dataset.a);
            const sp = btn.querySelector("span");
            if (!sp) continue;
            let text = cleanLabel(sp.textContent);
            const meta = Number.isInteger(idx) ? metaTracks[idx] : null;
            const mLang = meta?.lang || (idx === 0 ? (srcMeta?.audioLang || this.o?.sourceAudioLang || "") : "");
            if (GENERIC_TRACK_RE.test(text) || !text) {
              const mName = cleanLabel(meta?.label || meta?.name || "");
              if (mName && !GENERIC_TRACK_RE.test(mName)) text = mName;
              else if (mLang && typeof rpLangName === "function") text = rpLangName(mLang);
            }
            if (text && text !== sp.textContent) sp.textContent = text;
            const flagCode = strictFlagFor(mLang || meta?.label || text);
            const existingFlag = btn.querySelector(".rp-flag");
            const tpl = document.createElement("template");
            tpl.innerHTML = svgFlag(flagCode);
            if (tpl.content.firstChild) {
              if (existingFlag) existingFlag.replaceWith(tpl.content.firstChild);
              else btn.prepend(tpl.content.firstChild);
            }
          }
          for (const sp of listEl.querySelectorAll("button:not([data-a]) > span")) {
            const cleaned = cleanLabel(sp.textContent);
            if (cleaned && cleaned !== sp.textContent) sp.textContent = cleaned;
          }
          // If single-audio anime stream (e.g. reotaku_stream/reotaku_alt/single-audio REOTAKU), expose direct Sub <-> Dub switch
          const extActive = !!(this._hindiActive || this._esDubActive || this._brDubActive);
          const baseTracks = extActive ? (this._primaryAudioTracks || []) : (this._nativeExo ? (this.state.audioTracks || []) : (this.hls?.audioTracks || []));
          const id = String(this.o?.anime || "");
          const isAnime = /^\d+$/.test(id);
          if (isAnime && baseTracks.length <= 1 && !listEl.querySelector("[data-endub], [data-jasub], [data-switch-lang]")) {
            const curLang = this.state.lang === "dub" ? "dub" : "sub";
            const altLang = curLang === "dub" ? "sub" : "dub";
            const altFlag = altLang === "dub" ? "us" : "jp";
            const altLabel = altLang === "dub" ? tr("Inglés (Dub)") : tr("Japonés (Original)");
            const firstBtn = listEl.querySelector("button[data-a]");
            if (firstBtn) {
              const curFlag = curLang === "dub" ? "us" : "jp";
              const curLbl = curLang === "dub" ? tr("Inglés (Dub)") : tr("Japonés (Original)");
              firstBtn.innerHTML = `${svgFlag(curFlag)}<span>${escHtml(curLbl)}</span>${!extActive ? "✓" : ""}`;
              const altBtn = document.createElement("button");
              altBtn.type = "button";
              altBtn.dataset.switchLang = altLang;
              altBtn.innerHTML = `${svgFlag(altFlag)}<span>${escHtml(altLabel)}</span>`;
              altBtn.onclick = (e) => {
                e.stopPropagation();
                this._closePanel();
                this.setLanguage(altLang);
              };
              firstBtn.after(altBtn);
            }
          }
        }
      }

      if (view === "subs") {
        // Never display the misleading "not available in your language" note when auto-translated subs are active
        // or when community/source tracks can be auto-translated.
        for (const note of p.querySelectorAll("p.rp-note")) {
          const txt = note.textContent || "";
          if (/no tiene subt|not available in your language|has no subtitles in your language|chưa có phụ đề/i.test(txt)) {
            if (this.subOn || (this.o?.sourceSubtitles || []).length) {
              note.remove();
            } else {
              note.textContent = tr("Auto-traduciendo subtítulos…");
              note.remove();
            }
          }
        }
        // Clean release-group tags on subtitle labels
        for (const sp of p.querySelectorAll(".rp-list button > span")) {
          const cleaned = cleanLabel(sp.textContent);
          if (cleaned && cleaned !== sp.textContent) sp.textContent = cleaned;
        }
        // Inject Manual Subtitle Sync Nudge (-2s / -0.5s / 0s / +0.5s / +2s) into Subtitles sheet
        if (!p.querySelector(".rp-sync-box")) {
          const box = document.createElement("div");
          box.className = "rp-sync-box";
          const curOff = Number(this.offset || 0);
          const fmtOff = (v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} s`;
          box.innerHTML = `<div class="rp-sync-head"><span>${escHtml(tr("Sincronización"))}</span><b data-sync-val>${escHtml(fmtOff(curOff))}</b></div>
            <div class="rp-sync-row">
              <button type="button" data-sync="-2">-2s</button>
              <button type="button" data-sync="-0.5">-0.5s</button>
              <button type="button" data-sync="0">0s</button>
              <button type="button" data-sync="0.5">+0.5s</button>
              <button type="button" data-sync="2">+2s</button>
            </div>`;
          box.addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-sync]");
            if (!btn) return;
            e.stopPropagation();
            const d = Number(btn.dataset.sync);
            const next = d === 0 ? 0 : Math.max(-15, Math.min(15, Math.round((Number(this.offset || 0) + d) * 10) / 10));
            this.offset = next;
            if (this._offsetKey && typeof store !== "undefined") try { store.set(this._offsetKey, next); } catch {}
            const valEl = box.querySelector("[data-sync-val]");
            if (valEl) valEl.textContent = fmtOff(next);
            if (typeof this._paintSub === "function") this._paintSub();
          });
          const firstList = p.querySelector(".rp-list");
          if (firstList) firstList.after(box);
          else p.appendChild(box);
        }
      }

      return result;
    };

    /* Branded 4K-art loader lifecycle (fade out ONLY on real rendered video frame) + anamorphic resolution badge */
    /* Canvas hardsubs use Asap Condensed Bold (700/800), italics included */
    if (typeof P._hardsubCanvas === "function" && !P._asapHardsubPatched) {
      P._asapHardsubPatched = true;
      const origHardsubCanvas = P._hardsubCanvas;
      P._hardsubCanvas = function () {
        const cv = origHardsubCanvas.apply(this, arguments);
        if (cv && !cv._asapFontHooked) {
          cv._asapFontHooked = true;
          const origGetCtx = cv.getContext.bind(cv);
          cv.getContext = function (type, attrs) {
            const ctx = origGetCtx(type, attrs);
            if (type === "2d" && ctx && !ctx._asapFontWrapped) {
              ctx._asapFontWrapped = true;
              const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "font");
              if (desc && desc.set && desc.get) {
                Object.defineProperty(ctx, "font", {
                  configurable: true,
                  get() { return desc.get.call(this); },
                  set(v) {
                    const s = String(v || "").replace(
                      /^(italic\s+)?(\d+)\s+(\d+(?:\.\d+)?px)\s+.*$/,
                      (_, it, w, px) => {
                        const nPx = Math.round(parseFloat(px));
                        const subW = Math.min(800, Math.max(700, Number(w) || 700)); // bold hardsubs, never thinned
                        return `${it || ""}${subW} ${nPx}px "Asap Condensed", "Trebuchet MS", "Noto Sans", Roboto, sans-serif`;
                      }
                    );
                    desc.set.call(this, s);
                  },
                });
              }
            }
            return ctx;
          };
        }
        return cv;
      };
    }

    const origLoad = P._load;
    P._load = async function (url) {
      try {
        const el = this.el, v = this.v;
        const ml = el?.querySelector?.(".rp-mload");
        if (ml && v) {
          const st = ml.querySelector(".rp-ml-st");
          const setSt = (msg) => { if (st && !ml.classList.contains("rp-mload-off")) st.textContent = tr(msg); };
          setSt("Conectando…");
          let dismissed = false;
          const dismiss = () => {
            if (dismissed) return;
            dismissed = true;
            ml.classList.add("rp-mload-off");
            el.classList.add("started");
          };
          const onFrame = () => {
            if ((v.videoWidth > 0 && (!v.paused || v.readyState >= 2)) || el.classList.contains("resuming")) dismiss();
          };
          v.addEventListener("loadedmetadata", () => { setSt("Iniciando reproducción…"); onFrame(); }, { once: true });
          v.addEventListener("loadeddata", onFrame);
          v.addEventListener("resize", onFrame);
          v.addEventListener("playing", onFrame);
          v.addEventListener("timeupdate", () => { if (v.currentTime > 0.04 && v.videoWidth > 0) dismiss(); });
          v.addEventListener("error", dismiss, { once: true });
          this.once?.("autoplayblocked", dismiss);
          this.once?.("error", dismiss);
        }
      } catch {}
      const res = await origLoad.call(this, url);
      try {
        const v = this.v, el = this.el;
        const fixRes = () => {
          const sh = stdHeight(v?.videoWidth, v?.videoHeight);
          const btn = el?.querySelector?.(".rp-resolution");
          if (btn && sh) {
            btn.hidden = false;
            btn.textContent = sh >= 2160 ? "4K" : `${sh}p`;
          }
        };
        v?.addEventListener("loadedmetadata", fixRes);
        v?.addEventListener("resize", fixRes);
        fixRes();
        if (typeof this._syncAudioButtons === "function") this._syncAudioButtons();
        // Watermark shield is OFF by default per owner; only enable if explicitly opted in
        if (el) {
          if (localStorage.getItem("yoru:wmShield") === "on" && /^\d+$/.test(String(this.o?.anime || ""))) {
            el.classList.remove("rp-wm-right");
            el.classList.add("rp-has-wm", "rp-wm-left");
          } else {
            el.classList.remove("rp-has-wm", "rp-wm-left", "rp-wm-right");
          }
        }
        // Silent next-episode pre-warm during the final 90s of playback
        let prewarmed = false;
        v?.addEventListener("timeupdate", () => {
          if (prewarmed || this._destroyed || !(v.duration > 300) || v.duration - v.currentTime > 90) return;
          const aid = String(this.o?.anime || "");
          const ep = Number(this.o?.episode || 0);
          if (!aid || !(ep > 0) || aid.startsWith("catalog:movie:") || this.o?.format === "MOVIE") return;
          prewarmed = true;
          if (/^\d+$/.test(aid)) {
            const lang = this.state?.lang === "dub" ? "dub" : "sub";
            const q = new URLSearchParams({ anilist: aid, episode: String(ep + 1), lang });
            if (this.o?.title) q.set("title", String(this.o.title));
            fetch(`/api/source?${q.toString()}`).catch(() => {});
          } else if (aid.startsWith("catalog:tv:")) {
            const cid = aid.split(":")[2];
            const s = Number(this.o?.season || 1);
            if (cid) fetch(`/api/reotaku-media/play?type=tv&id=${encodeURIComponent(cid)}&season=${s}&episode=${ep + 1}`).catch(() => {});
          } else if (aid.startsWith("hentai:")) {
            const hslug = aid.slice(7);
            if (hslug) fetch(`/api/reotaku-private/play?slug=${encodeURIComponent(hslug)}&episode=${ep + 1}`).catch(() => {});
          }
        });
      } catch {}
      return res;
    };
  }
})();
