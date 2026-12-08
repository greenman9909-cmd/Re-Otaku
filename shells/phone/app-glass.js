/* RE:OTAKU glass layer: the last script. Brand mark on sign-in, search tab icon, accessible icon pills, home details. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const MARK = window.REOTAKU_MARK || "";
  /* One watcher for the whole page: everyone who needs to react to new content registers here and runs once per frame. */
  const jobs = []; let asked = 0;
  const flush = () => { asked = 0; for (const j of jobs) { try { j(); } catch (e) { console.warn("gl", e); } } };
  window.glOnChange = (fn) => { jobs.push(fn); fn(); };
  new MutationObserver(() => { if (!asked) asked = requestAnimationFrame(flush); }).observe(document.body, { childList: true, subtree: true });
  const tabs = () => {
    const search = document.querySelector('#tabbar > [data-r="search"]');
    if (search && !search.querySelector("svg.gl-ic")) {
      // v52 wants its own icon here and puts it back whenever it is missing: keep it (hidden) or both rewrite forever.
      if (!search.querySelector("i.p52")) search.insertAdjacentHTML("afterbegin", '<i class="p52 ph-bold ph-magnifying-glass"></i>');
      search.insertAdjacentHTML("beforeend", '<svg class="gl-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.7 4.7"/></svg>');
    }
  };
  let mailOpen = false;
  // which of the four tabs is lit, as a number the stylesheet uses
  const TABS = ["home", "browse", "latest", "library", "social"];
  const light = () => {
    const bar = document.getElementById("tabbar"); if (!bar) return;
    const r = (location.hash.slice(2).split(/[/?]/)[0]) || "home";
    const n = TABS.indexOf(r === "movies" || r === "series" || r === "genres" || r === "4k" ? "browse" : r === "community" ? "social" : r);
    if (n < 0) { if (bar.hasAttribute("data-gl-tab")) bar.removeAttribute("data-gl-tab"); return; }
    if (bar.dataset.glTab !== String(n)) { bar.dataset.glTab = n; bar.style.setProperty("--gl-tab", n); }
  };
  addEventListener("hashchange", light);
  const login = () => {
    if (mailOpen && !document.querySelector(".auth99")) mailOpen = false;
    const top = document.querySelector(".auth99 .auth99-top");
    if (top && !top.querySelector(".brand-mark")) top.insertAdjacentHTML("afterbegin", MARK);
    const box = top && top.closest(".auth99");
    if (!box || box.dataset.gl) return;
    box.dataset.gl = "1";
    const or = box.querySelector(".auth99-or");
    if (!or) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "gl-mail";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="m4 7.5 8 6 8-6"/></svg>Continuar con tu correo';
    const show = (focus) => { mailOpen = true; box.classList.add("gl-mail-on"); if (focus) box.querySelector(".auth99-f input")?.focus(); };
    b.onclick = () => show(true);
    box.querySelector(".auth99-oa").append(b);
    if (mailOpen) show(false);
  };
  // Icon-only pills keep their name for screen readers.
  const pills = () => {
    for (const b of document.querySelectorAll("#app .wctrl106 > .wc106:not([data-gl])")) {
      b.dataset.gl = "1";
      const name = (b.textContent || "").trim();
      if (name && !b.getAttribute("aria-label")) b.setAttribute("aria-label", name);
    }
  };

  /* ---- Home: hero badge, tappable logo, genre under ranked posters, avatar on the menu button ---- */
  const ES = { Action: "Acción", Adventure: "Aventura", Comedy: "Comedia", Drama: "Drama", Fantasy: "Fantasía", Horror: "Terror", Mystery: "Misterio",
    Romance: "Romance", "Sci-Fi": "Ciencia ficción", "Slice of Life": "Vida cotidiana", Sports: "Deportes", Supernatural: "Sobrenatural", Thriller: "Suspense",
    Psychological: "Psicológico", Music: "Música", Mecha: "Mecha", Ecchi: "Ecchi" };
  const SEASON = { winter: "Invierno", spring: "Primavera", summer: "Verano", fall: "Otoño" };
  const FACTS = "query($id:Int){Media(id:$id){averageScore season seasonYear episodes format genres nextAiringEpisode{airingAt episode}}}";
  const facts = new Map();
  const FORMAT = { TV: "TV", TV_SHORT: "TV", MOVIE: "Película", OVA: "OVA", ONA: "ONA", SPECIAL: "Especial" };
  const loadFacts = (id) => {
    if (facts.has(id)) return;
    if (typeof id === "string" && id.startsWith("catalog:")) {
      const item = window.REOTAKU_MEDIA?.peek(id);
      if (item) {
        facts.set(id, { averageScore: item.score ? item.score * 10 : null, seasonYear: item.year, format: item.format, mediaKind: item.mediaKind, episodes: item.episodes?.total || null, genres: item.genres || [] });
      }
      return;
    }
    if (typeof al !== "function") return;
    facts.set(id, null);
    (typeof alMeta === "function" ? alMeta([+id]).then((m) => { const x = m(+id); return x ? { Media: x } : al(FACTS, { id: +id }, "glf:" + id); }) : al(FACTS, { id: +id }, "glf:" + id)).then((d) => { if (d && d.Media) { facts.set(id, d.Media); hero(); } else facts.delete(id); }).catch(() => setTimeout(() => facts.delete(id), 8000));
  };
  function hero() {
    const hc = document.querySelector("#hero #hc"), logo = hc && hc.querySelector(":scope > .tlogo, :scope > h1");
    const info = hc && hc.querySelector('.cta a[href^="#/title/"]');
    if (!logo || !info) return;
    const id = info.hash.split("/")[2], m = facts.get(id);
    if (!facts.has(id)) loadFacts(id);
    let badge = hc.querySelector(":scope > .gl-badge"), line = hc.querySelector(":scope > .gl-meta");
    if (!badge) { badge = document.createElement("span"); badge.className = "gl-badge"; }
    if (!line) { line = document.createElement("div"); line.className = "gl-meta"; }
    if (badge.nextElementSibling !== logo) logo.before(badge);
    if (logo.nextElementSibling !== line) logo.after(line);
    let top = "", meta = "";
    if (m) {
      const next = m.nextAiringEpisode, season = SEASON[(m.season || "").toLowerCase()];
      top = next ? (() => { const L = window.REOTAKU_LOCALE, c = L ? L.language() : "es", d = new Date(next.airingAt * 1000).toLocaleDateString(c, { weekday: "long" }); return { es: "Nuevo episodio el " + d, en: "New episode " + d, ja: "新エピソード " + d, pt: "Novo episódio " + d, fr: "Nouvel épisode " + d, it: "Nuovo episodio " + d, de: "Neue Folge " + d }[c]; })() : [season, m.seasonYear].filter(Boolean).join(" ");
      meta = [m.averageScore && "★ " + (m.averageScore / 10).toFixed(1), FORMAT[m.format], m.episodes > 1 && m.episodes + " episodios", ...(m.genres || []).map((g) => ES[g]).filter(Boolean).slice(0, 2)].filter(Boolean).join(" · ");
    }
    const tr = (x) => (window.REOTAKU_LOCALE ? window.REOTAKU_LOCALE.translate(x) : x); top = tr(top); meta = meta.split(" · ").map(tr).join(" · ");
    if (badge.textContent !== top) badge.textContent = top;
    if (line.textContent !== meta) line.textContent = meta;
    badge.style.visibility = top ? "" : "hidden"; badge.hidden = false;
    if (logo.dataset.gl !== info.hash) {
      logo.dataset.gl = info.hash;
      logo.setAttribute("role", "link"); logo.tabIndex = 0;
      logo.onclick = () => { location.hash = logo.dataset.gl; };
      logo.onkeydown = (e) => { if (e.key === "Enter") logo.onclick(); };
    }
  }
  const ranked = () => {
    for (const c of document.querySelectorAll("#app > .sec .rail a.pc:not([data-gl])")) {
      c.dataset.gl = "1";
      if (c.querySelector(".k-rank")) c.classList.add("gl-rank");
    }
  };
  const avatar = () => {
    let src = "";
    try { src = me68().avatar || ""; } catch {}
    const val = /^(https?:|data:image|\/)/.test(src) ? `url("${src.replace(/["\\\n]/g, "")}")` : "";
    if (root.style.getPropertyValue("--gl-av") !== val) { if (val) root.style.setProperty("--gl-av", val); else root.style.removeProperty("--gl-av"); }
    root.classList.toggle("gl-avatar", !!val);
  };
  /* The list menu is a bottom sheet: dim behind it, drag down to close. */
  const sheet = () => {
    const menu = document.querySelector("body > .qmenu");
    let scrim = document.querySelector("body > .gl-scrim");
    if (!menu) { if (scrim) scrim.remove(); return; }
    if (!scrim) {
      scrim = document.createElement("div"); scrim.className = "gl-scrim";
      scrim.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); });
      menu.before(scrim);
    }
    if (menu.dataset.gl) return;
    menu.dataset.gl = "1";
    let y0 = 0, dy = 0, t0 = 0;
    menu.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; dy = 0; t0 = performance.now(); menu.style.transition = "none"; }, { passive: true });
    menu.addEventListener("touchmove", (e) => { dy = menu.scrollTop > 0 ? 0 : Math.max(0, e.touches[0].clientY - y0); menu.style.translate = dy ? `0 ${dy}px` : ""; }, { passive: true });
    menu.addEventListener("touchend", () => {
      menu.style.transition = "translate 200ms cubic-bezier(.23,1,.32,1)";
      if (dy > 90 || (dy > 36 && dy / (performance.now() - t0) > .5)) { menu.style.translate = "0 100%"; setTimeout(() => closeQMenu(), 180); }
      else menu.style.translate = "";
    }, { passive: true });
  };
  /* Permanently strip legacy home promo card (.tune / .tune40) from mobile home. */
  const killTuneBanner = () => {
    try {
      if (typeof window.tuneCard === "function") window.tuneCard = () => {};
      for (const el of document.querySelectorAll("button.tune, .tune, .tune40")) {
        const wrap = el.parentElement;
        el.remove();
        if (wrap && wrap.classList.contains("wrap") && !wrap.children.length && !wrap.textContent.trim()) wrap.remove();
      }
    } catch {}
  };
  try {
    if (typeof window.pageHome === "function" && !window.pageHome.__noTuneBanner) {
      const origHome = window.pageHome;
      const wrappedHome = async function () {
        const res = await origHome.apply(this, arguments);
        killTuneBanner();
        return res;
      };
      wrappedHome.__noTuneBanner = true;
      window.pageHome = wrappedHome;
      if (typeof pageHome === "function") pageHome = wrappedHome;
    }
  } catch {}
  let queued = 0;
  const run = () => { queued = 0; killTuneBanner(); tabs(); light(); login(); pills(); sheet(); if (root.dataset.r105 === "home") { hero(); ranked(); } avatar(); };
  window.glOnChange(run);

  /* ---- Edges give a little: drag past the top or bottom and the page follows, then settles. A fling bumps softly. ---- */
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const page = document.getElementById("app");
  const free = () => page && !still.matches && (!window.GL || GL.get("bounce")) && root.dataset.r105 !== "watch" && !document.querySelector("body > .qmenu, .sh102, dialog[open], .modal:not([hidden]), .rp-expanded");
  // reading scrollHeight while scrolling forces a layout: keep it, refreshed when the page changes size
  let docH = 0;
  const measure = () => { docH = document.documentElement.scrollHeight; };
  if (page) new ResizeObserver(measure).observe(page);
  addEventListener("resize", measure, { passive: true });
  const maxY = () => (docH || (measure(), docH)) - innerHeight;
  const settle = (el, axis, from, speed = 0) => {
    let x = from, v = speed; const frames = [], at = (n) => ({ translate: axis === "y" ? `0 ${n}px` : `${n}px` });
    frames.push(at(x));
    while (frames.length < 40 && (Math.abs(x) > .2 || Math.abs(v) > .02)) { v += (-.0011 * x - .036 * v) * 12; x += v * 12; frames.push(at(Math.round(x * 100) / 100)); }
    frames.push(at(0));
    el.animate(frames, { duration: frames.length * 12, easing: "linear" });
  };
  let drag = null, touching = false, edgeRaf = 0;
  const paintEdge = () => {
    edgeRaf = 0;
    if (!drag) return;
    page.style.translate = drag.off ? `0 ${drag.off}px` : "";
  };
  addEventListener("touchstart", (e) => {
    touching = true; drag = null;
    if (e.touches.length !== 1 || !free() || !e.target.closest("#app")) return;
    drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, last: e.touches[0].clientY, pull: 0, off: 0, dir: 0, lim: Math.max(0, maxY() - 1) };
  }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (!drag || e.touches.length !== 1) return;
    const { clientX: x, clientY: y } = e.touches[0];
    if (!drag.dir && Math.max(Math.abs(x - drag.x), Math.abs(y - drag.y)) > 8) drag.dir = Math.abs(y - drag.y) > Math.abs(x - drag.x) ? 1 : -1;
    const d = y - drag.last; drag.last = y;
    if (drag.dir !== 1) return;
    if (scrollY <= 0 && (d > 0 || drag.pull > 0)) drag.pull = Math.max(0, drag.pull + d);
    else if (scrollY >= drag.lim && (d < 0 || drag.pull < 0)) drag.pull = Math.min(0, drag.pull + d);
    else drag.pull = 0;
    const nextOff = 64 * drag.pull / (Math.abs(drag.pull) + 220);
    if (nextOff === drag.off) return;
    drag.off = nextOff;
    if (!edgeRaf) edgeRaf = requestAnimationFrame(paintEdge);
  }, { passive: true });
  const release = () => {
    touching = false;
    if (edgeRaf) { cancelAnimationFrame(edgeRaf); edgeRaf = 0; }
    if (drag && drag.off) { const off = drag.off; page.style.translate = ""; settle(page, "y", off); }
    drag = null;
  };
  addEventListener("touchend", release, { passive: true });
  addEventListener("touchcancel", release, { passive: true });
  // Native overscroll physics handles edge deceleration without per-pixel JS scroll listeners.
})();
