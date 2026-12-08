/* RE:OTAKU Biblioteca: Lista, Favoritas, Historial. Hold a card to select several. Last script. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const E = (s) => esc(String(s ?? ""));
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    search: svg('<circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.7 4.7"/>'), sort: svg('<path d="M7 5v14M3.8 15.8 7 19l3.2-3.2M17 19V5M13.8 8.2 17 5l3.2 3.2"/>'),
    dots: svg('<circle cx="5.5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="18.5" cy="12" r="1.5" fill="currentColor"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), star: svg('<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'), select: svg('<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.6 2.6 5-5.2"/>'),
    down: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'), clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'), imp: svg('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 14v5.5h14V14"/>'), exp: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 14v5.5h14V14"/>'),
  };

  /* A status change keeps everything else the entry already knew; a new entry stores a real picture address. */
  const setBase = lib.set;
  const blank = (v) => v == null || v === "" || (Array.isArray(v) && !v.length);
  lib.set = function (t, status) {
    const id = idOf(t), prev = lib.get(id), result = setBase.call(this, t, status);
    if (!status) return result;
    const all = lib.all(), e = all[id]; if (!e) return result;
    let dirty = false;
    if (/^\/api\/img\?u=/.test(e.poster || "")) { try { e.poster = new URLSearchParams(e.poster.split("?")[1]).get("u") || e.poster; dirty = true; } catch {} }
    if (prev) for (const k of Object.keys(prev)) if (blank(e[k]) && !blank(prev[k])) { e[k] = prev[k]; dirty = true; }
    const eps = window.glEps && window.glEps(id);
    if (!e.eps && eps && eps.total) { e.eps = eps; dirty = true; }
    if (dirty) store.set("lib", all);
    return result;
  };

  const SORTS = [["recent", "Recién añadido"], ["title", "Título A–Z"], ["score", "Mejor valoradas"], ["progress", "Más avanzadas"], ["year", "Año más reciente"], ["episodes", "Más episodios"]];
  const S = { tab: "", shelf: "all", y: 0 };
  const validId = (id) => { const s = String(id ?? "").trim(); return !!s && s !== "null" && s !== "undefined"; };
  const favIds = () => store.get("favs", []).map(String).filter(validId);

  const ten = (x) => { const s = Number(x.score) || 0; return s > 10 ? s / 10 : s; };
  const totalOf = (x) => Number(x.eps && (typeof x.eps === "object" ? x.eps.total : x.eps)) || 0;
  const fold = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const picture = (x) => {
    const id = String(x.id || x.anilistId || "").trim();
    if (!validId(id)) return "";
    try { if (P101[id] && P101[id].p) return P101[id].p; } catch {}
    if (/^catalog:/.test(id)) {
      const peek = window.REOTAKU_MEDIA?.peek?.(id);
      if (peek && (peek.poster || peek.backdrop)) return peek.poster || peek.backdrop;
    }
    const direct = x.poster || x.cover || x.banner || "";
    if (direct && !/^\/api\/turkish\/img\?/.test(direct)) return /^https:/.test(direct) ? proxied(direct) : direct;
    if (direct) return direct;
    const hit = lib.history().find((h) => String(h.id) === id && (h.poster || h.banner || h.still));
    if (hit) { const u = hit.poster || hit.banner || hit.still; return /^https:/.test(u) ? proxied(u) : u; }
    return /^\d+$/.test(id) ? posterOf({ anilistId: id }) : "";
  };
  const healedPosters = new Set();
  const healBrokenPoster = (imgEl, id) => {
    if (!imgEl || !id || healedPosters.has(id)) return;
    healedPosters.add(id);
    const savePoster = (u) => {
      if (!u) return;
      if (imgEl.isConnected) { imgEl.src = /^https:/.test(u) ? proxied(u) : u; imgEl.classList.add("gl-in"); }
      try {
        const all = lib.all();
        if (all[id]) { all[id].poster = u; store.set("lib", all); }
      } catch {}
    };
    if (/^turkish:/.test(id)) {
      const slug = id.slice("turkish:".length);
      fetch("/api/reotaku-series/detail?slug=" + encodeURIComponent(slug))
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d && d.poster) savePoster(d.poster); })
        .catch(() => {});
    } else if (/^catalog:(movie|tv):(\d+)/.test(id)) {
      const m = /^catalog:(movie|tv):(\d+)/.exec(id);
      const ep = m[1] === "tv" ? "/api/reotaku-media/show?lite=1&id=" : "/api/reotaku-media/movie?id=";
      fetch(ep + m[2])
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { const p = d && (d.poster || d.backdrop); if (p) savePoster(p); })
        .catch(() => {});
    }
  };
  window.__glHealLibPoster = healBrokenPoster;
  const statusOf = (k) => STATUSES.find((s) => s[0] === k);
  let exitSelect = null;

  function library(q) {
    document.title = "Biblioteca — RE:OTAKU";
    const want = (q && q.get("t")) || "", s = (q && q.get("s")) || "";
    const asTab = { list: "list", favs: "favs", history: "history", manga: "manga" };
    if (asTab[want]) S.tab = want; else if (asTab[s]) S.tab = s;
    if (s === "all" || statusOf(s)) { S.shelf = s; if (!want) S.tab = "list"; }
    // older entries have no id of their own: the key is the id
    let entries, watched;
    const seenOf = id => watched[id]?.length || 0;
    const all = () => Object.entries(entries).filter(([id, x]) => x && validId(id)).map(([id, x]) => ({ ...x, id }));
    const later = () => { const L = entries; return Object.values(store.get("watchLater", {})).filter((x) => x && validId(x.id) && !L[x.id]); };
    entries = lib.all();
    if (!S.tab) S.tab = all().length || later().length ? "list" : lib.history().length ? "history" : "list";
    let needle = "", sort = store.get("list110Sort", "recent"), picking = false;
    const picked = new Set();

    const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
    const alBannerHtml = (() => {
      const tok = store.get("alToken", null), viewer = store.get("alViewer", null);
      const validTok = !!(tok && tok.t && (!tok.exp || tok.exp > Date.now()));
      if (viewer && !validTok) {
        return `<div class="gl-al-banner expired" style="display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.1)">
          <span style="width:32px;height:32px;border-radius:9px;background:#02a9ff;color:#fff;display:grid;place-items:center;font:800 14px/1 system-ui;flex:none">A</span>
          <span style="flex:1;min-width:0"><b style="display:block;font-size:13.5px;color:#fff">${E(tr("Sesión de AniList caducada"))}</b><small style="display:block;font-size:12px;color:rgba(255,255,255,.6)">${E(tr("Reconecta para seguir sincronizando tu lista y episodios."))}</small></span>
          <a href="#/settings?p=anilist" class="btn sm" style="flex:none;background:rgba(255,255,255,.14);color:#fff;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:700;text-decoration:none;white-space:nowrap">${E(tr("Reconectar AniList"))}</a>
        </div>`;
      }
      if (validTok && viewer && viewer.name) {
        return `<div class="gl-al-banner connected" style="display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:9px 13px;border-radius:14px;background:rgba(2,169,255,.09);border:1px solid rgba(2,169,255,.22)">
          <span style="width:24px;height:24px;border-radius:7px;background:#02a9ff;color:#fff;display:grid;place-items:center;font:800 12px/1 system-ui;flex:none">A</span>
          <span style="flex:1;min-width:0;font-size:12.5px;color:rgba(255,255,255,.88)"><b>AniList</b> · ${E(viewer.name)}</span>
          <a href="#/sync" style="font-size:12px;font-weight:700;color:#62c8ff;text-decoration:none">${E(tr("Sincronizar ahora"))} ›</a>
        </div>`;
      }
      return "";
    })();
    app.innerHTML = `<div class="gl-lib"><header><h1>Biblioteca</h1><button type="button" class="gl-lib-more" aria-label="Más opciones">${I.dots}</button></header>
      <div class="gl-lib-tabs" role="tablist"></div>
      ${alBannerHtml}
      <div class="gl-lib-tools"><label>${I.search}<input type="search" placeholder="Buscar en mi biblioteca" aria-label="Buscar en mi biblioteca" autocomplete="off"></label><button type="button" class="gl-lib-sort" aria-label="Ordenar">${I.sort}</button></div>
      <div class="gl-lib-pills" role="tablist"></div><div class="gl-lib-body"></div></div>`;
    const el = app.querySelector(".gl-lib"), body = el.querySelector(".gl-lib-body"), pills = el.querySelector(".gl-lib-pills"), tabs = el.querySelector(".gl-lib-tabs");
    const empty = (h, p, cta) => `<div class="gl-lib-empty"><b>${h}</b><p>${p}</p>${cta ? '<a href="#/browse">Explorar anime</a>' : ""}</div>`;

    const card = (x) => {
      const id = String(x.id || x.anilistId), entry = entries[id], st = entry && statusOf(entry.status), total = totalOf(x), seen = seenOf(id), score = ten(x);
      const pic = picture(x);
      const watchedText = total ? (seen ? `${Math.min(seen, total)}/${total} ${tr("vistos")}` : `${total} ep.`) : seen ? `${seen} ${tr("vistos")}` : "";
      const facts = [genreLabel((x.genres || [])[0] || "") || (st ? st[1] : ""), watchedText].filter(Boolean).join(" · ");
      return `<a class="xpc gl-lc${picked.has(id) ? " picked" : ""}" href="#/title/${E(id)}" data-id="${E(id)}" aria-label="${E(x.title)}"><img src="${E(pic)}" class="${pic ? "" : "gl-in"}" alt="" loading="lazy" decoding="async" draggable="false" onload="this.classList.add('gl-in')" onerror="window.__glHealLibPoster&&window.__glHealLibPoster(this,'${E(id)}')">${score ? `<b class="rt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3 6.2 20.4l1.2-6.5L2.6 9.4l6.5-.8z"/></svg>${score.toFixed(1)}</b>` : ""}
        <span class="xpc-i"><h3>${E((typeof spanishTitles !== "undefined" && spanishTitles.get(id)) || x.title)}</h3><small>${E(facts)}</small></span>
        ${total && seen ? `<span class="gl-lc-bar"><i style="width:${Math.min(100, seen / total * 100)}%"></i></span>` : ""}
        <button type="button" class="xpc-b${entry ? " on" : ""}" aria-label="${E(st ? st[1] : "Añadir a mi lista")}">${ic(st ? st[2] : "plus", 18)}</button><span class="gl-lc-pick" aria-hidden="true">${I.check}</span></a>`;
    };
    const rows = () => {
      if (S.tab === "favs") { const L = lib.all(); return favIds().map((id) => L[id] ? { ...L[id], id } : { id, title: (lib.history().find((h) => String(h.id) === id) || {}).title || "Favorita" }); }
      const list = S.shelf === "all" ? [...all(), ...later()] : S.shelf === "planning" ? [...all().filter((x) => x.status === "planning"), ...later()] : all().filter((x) => x.status === S.shelf);
      const by = { recent: (a, b) => (b.at || 0) - (a.at || 0), title: (a, b) => String(a.title).localeCompare(String(b.title), "es"), score: (a, b) => ten(b) - ten(a), progress: (a, b) => seenOf(b.id) - seenOf(a.id), year: (a, b) => (+b.year || 0) - (+a.year || 0), episodes: (a, b) => totalOf(b) - totalOf(a) };
      return list.sort(by[sort] || by.recent);
    };
    const day = (at) => {
      const d = new Date(at), t = new Date(), y = new Date(Date.now() - 864e5);
      if (d.toDateString() === t.toDateString()) return "Hoy";
      if (d.toDateString() === y.toDateString()) return "Ayer";
      const w = d.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", ...(d.getFullYear() !== t.getFullYear() ? { year: "numeric" } : {}) });
      return w[0].toUpperCase() + w.slice(1);
    };
    const historyRows = () => {
      const xs = lib.history().filter((x) => !needle || fold(x.title).includes(needle));
      if (!xs.length) return needle ? empty("Sin resultados", "Nada en tu historial coincide.") : empty("Tu historial está vacío", "Los episodios que empieces aparecen aquí.", true);
      let last = "", out = "";
      for (const x of xs) {
        const d = day(x.at || 0); if (d !== last) { out += `${last ? "</div>" : ""}<h2>${d}</h2><div class="gl-lib-hist">`; last = d; }
        const pct = x.duration ? Math.min(100, x.time / x.duration * 100) : 0, left = x.duration && x.time ? Math.max(1, Math.round((x.duration - x.time) / 60)) : 0;
        const subLabel = x.isMovie || /^catalog:movie:/.test(String(x.id || "")) ? "Película" : (x.seasonLabel || ("Episodio " + E(x.ep))) + " · " + (String(x.lang).toLowerCase() === "dub" ? "Doblaje" : "Subtítulos");
        out += `<div class="gl-history-row"><a class="gl-hr" href="#/watch/${E(x.id)}/${E(x.ep)}/${E(x.lang)}"><span class="gl-hr-art"><img src="${E(proxied(x.still || x.banner || x.poster || ""))}" alt="" loading="lazy" decoding="async">${pct ? `<i><em style="width:${Math.max(3, pct)}%"></em></i>` : ""}</span><span class="gl-hr-t"><b>${E(x.title)}</b><small>${subLabel}</small><small>${pct > 92 ? "Visto" : left ? `Quedan ${left} min` : ago(x.at)}</small></span></a><button type="button" data-remove-history="${E(x.id)}" aria-label="${E((window.REOTAKU_LOCALE?.translate("Borrar historial") || "Borrar historial") + ": " + x.title)}">×</button></div>`;
      }
      return '<button class="btn" type="button" data-clear-history><span>Mantén pulsado para borrar el historial</span></button>' + out + "</div>";
    };
    // Manga saved from #/manga/<id> (app-manga.js writes store "mangaLib"; reading progress is "mgp:<id>").
    const mangaAll = () => store.get("mangaRecent", []).concat(store.get("mangaLib", [])).filter((x, i, a) => x && x.id && a.findIndex((y) => y && y.id === x.id) === i);
    const mangaHistory = () => {
      const xs = store.get("mangaRecent", []).filter((x) => x && x.id && store.get("mgp:" + x.id, null) && (!needle || fold(x.title).includes(needle)));
      if (!xs.length) return "";
      return `<h3 class="gl-hist-manga">${E(typeof T_ === "function" ? T_("Manga") : "Manga")}</h3><div class="xp-grid">${xs.map((x) => { const q = store.get("mgp:" + x.id, null); return `<a class="xpc gl-lc" href="#/manga/${E(x.id)}" aria-label="${E(x.title)}"><img src="${E(x.cover)}" alt="" loading="lazy" decoding="async" draggable="false"><span class="xpc-i"><h3>${E(x.title)}</h3><small>${E(q && q.ch ? "Cap. " + q.ch : "")}</small></span></a>`; }).join("")}</div>`;
    };
    const mangaRows = () => {
      // what you read (newest first) and what you saved, once each (owner, 2 Dec: reading must land here)
      const xs = mangaAll().filter((x) => x && (!needle || fold(x.title).includes(needle)));
      if (!xs.length) return needle ? empty("Sin resultados", "Nada coincide con tu búsqueda.") : `<div class="gl-lib-empty"><b>Aún no tienes manga guardado</b><p>Toca Guardar en cualquier manga para tenerlo aquí.</p><a href="#/manga">Explorar manga</a></div>`;
      return `<div class="xp-grid">${xs.map((x) => { const q = store.get("mgp:" + x.id, null); return `<a class="xpc gl-lc" href="#/manga/${E(x.id)}" aria-label="${E(x.title)}"><img src="${E(x.cover)}" alt="" loading="lazy" decoding="async" draggable="false"><span class="xpc-i"><h3>${E(x.title)}</h3><small>${E([x.kind || "Manga", q && q.ch ? "Cap. " + q.ch : x.chapters ? x.chapters + " cap." : ""].filter(Boolean).join(" · "))}</small></span>${x.score ? `<b class="rt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3 6.2 20.4l1.2-6.5L2.6 9.4l6.5-.8z"/></svg>${E(x.score)}</b>` : ""}</a>`; }).join("")}</div>`;
    };
    const head = () => {
      const L = all(), w = later(), n = { list: L.length + w.length, favs: favIds().length, history: lib.history().length, manga: mangaAll().length };
      tabs.innerHTML = [["list", "Lista"], ["favs", "Favoritas"], ["manga", "Manga"], ["history", "Historial"]].map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === S.tab}">${t}<em>${n[k]}</em></button>`).join("");
      const c = (k) => k === "all" ? n.list : L.filter((x) => x.status === k).length + (k === "planning" ? w.length : 0);
      if (S.shelf !== "all" && !c(S.shelf)) S.shelf = "all";
      pills.hidden = S.tab !== "list" || !n.list;
      pills.innerHTML = [["all", "Todas"], ...STATUSES].filter(([k]) => k === "all" || c(k)).map(([k, t]) => `<button type="button" role="tab" data-shelf="${k}" aria-selected="${k === S.shelf}">${t}<em>${c(k)}</em></button>`).join("");
      el.querySelector(".gl-lib-sort").hidden = S.tab !== "list";
    };
    let pager = null;
    const draw = () => {
      entries = lib.all();
      watched = store.get("seen", {});
      head();
      if (S.tab === "history") { body.innerHTML = historyRows() + mangaHistory(); return; }
      if (S.tab === "manga") { body.innerHTML = mangaRows(); return; }
      const xs = rows().filter((x) => !needle || fold(x.title).includes(needle) || fold(typeof spanishTitles !== "undefined" && spanishTitles.get(String(x.id))).includes(needle));
      // Big libraries (thousands of imported shows) render in pages: 48 now, 96 more each time the end comes into view.
      if (pager) { pager.disconnect(); pager = null; }
      if (xs.length > 48) {
        body.innerHTML = `<div class="xp-grid">${xs.slice(0, 48).map(card).join("")}</div><i class="gl-more" aria-hidden="true"></i>`;
        let shown = 48; const grid = body.querySelector(".xp-grid"), tail = body.querySelector(".gl-more");
        pager = new IntersectionObserver((es) => { if (!es[0].isIntersecting) return; grid.insertAdjacentHTML("beforeend", xs.slice(shown, shown + 96).map(card).join("")); shown += 96; if (picking) paintPick(); if (shown >= xs.length) { pager.disconnect(); pager = null; tail.remove(); } }, { rootMargin: "1200px 0px" });
        pager.observe(tail); return;
      }
      body.innerHTML = xs.length ? `<div class="xp-grid">${xs.map(card).join("")}</div>` : needle ? empty("Sin resultados", "Nada coincide con tu búsqueda.") : S.tab === "favs" ? empty("Aún no tienes favoritas", "Abre el menú de una portada y toca Favorito.", true) : empty("Tu lista está vacía", "Toca + en cualquier portada para guardarla.", true);
      body.querySelectorAll(".gl-lc").forEach((c) => {
        const im = c.querySelector("img");
        if (im && (!im.getAttribute("src") || (im.complete && !im.naturalWidth))) healBrokenPoster(im, c.dataset.id);
      });
    };

    /* ---- several at once ---- */
    let bar = null;
    const paintPick = () => {
      body.querySelectorAll(".gl-lc").forEach((c) => c.classList.toggle("picked", picked.has(c.dataset.id)));
      if (bar) { bar.querySelector("b").textContent = picked.size === 1 ? "1 seleccionada" : picked.size + " seleccionadas"; bar.querySelector("[data-do]").disabled = !picked.size; }
    };
    const stop = () => { if (!picking) return; picking = false; picked.clear(); root.classList.remove("gl-picking"); if (bar) { bar.remove(); bar = null; } paintPick(); };
    const start = (id) => {
      if (S.tab === "history") { S.tab = "list"; draw(); }
      picking = true; if (id) picked.add(id);
      root.classList.add("gl-picking");
      if (!bar) {
        bar = document.createElement("div"); bar.className = "gl-pickbar"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Selección");
        bar.innerHTML = '<button type="button" data-no>Cancelar</button><b aria-live="polite"></b><button type="button" data-do>Cambiar</button>';
        bar.onclick = (e) => { if (e.target.closest("[data-no]")) stop(); else if (e.target.closest("[data-do]")) change(); };
        document.body.append(bar);
      }
      paintPick();
    };
    const setMany = (ids, status) => {
      const list = lib.all(), at = Date.now(), hit = ids.filter((id) => list[id] && list[id].status !== status);
      hit.forEach((id) => { list[id] = { ...list[id], status, at }; });
      if (hit.length) store.set("lib", list);
      toast(hit.length ? (hit.length === 1 ? "Estado actualizado" : `${hit.length} títulos actualizados`) : "Ya tenían ese estado");
    };
    const change = () => {
      const ids = [...picked];
      sheet102(ids.length === 1 ? "1 seleccionada" : ids.length + " seleccionadas", `<div class="gl-menu">${STATUSES.map(([k, t, i]) => `<button type="button" data-k="${k}">${ic(i, 21)}<span>${t}</span></button>`).join("")}<hr><button type="button" data-fav>${I.star}<span>Añadir a favoritas</span></button></div>`, (sheet, close) => {
        sheet.addEventListener("click", (e) => {
          const b = e.target.closest(".gl-menu button"); if (!b) return;
          close();
          if (b.hasAttribute("data-fav")) { store.set("favs", [...new Set([...favIds(), ...ids])]); toast("Añadidas a favoritas"); } else setMany(ids, b.dataset.k);
          stop(); draw();
        });
      });
    };
    exitSelect = () => { if (!picking) return false; stop(); return true; };

    async function exportTracker() {
      const items = Object.entries(lib.all());
      const statuses = { watching: "Watching", completed: "Completed", planning: "Plan to Watch", paused: "On-Hold", dropped: "Dropped" };
      const watched = store.get("seen", {});
      const records = [];
      try {
        for (let start = 0; start < items.length; start += 50) {
          const batch = items.slice(start, start + 50);
          const ids = batch.map(([id]) => Number(id));
          const data = await al("query($ids:[Int]){Page(perPage:50){media(type:ANIME,id_in:$ids){id idMal}}}",
            { ids }, "tracker:mal:" + ids.join(","));
          const mapped = new Map(data.Page.media.map(media => [media.id, media.idMal]));
          for (const [id, item] of batch) {
            const mal = mapped.get(Number(id));
            if (!Number.isInteger(mal) || mal <= 0 || !statuses[item.status]) continue;
            const count = new Set(watched[id] || []).size;
            records.push(`<anime><series_animedb_id>${mal}</series_animedb_id><series_title>${E(item.title)}</series_title><my_status>${statuses[item.status]}</my_status><my_watched_episodes>${count}</my_watched_episodes><update_on_import>1</update_on_import></anime>`);
          }
        }
        if (!records.length) return toast("No hay series con ID de MyAnimeList.");
        if (records.length < items.length) toast(`Sin coincidencia: ${items.length - records.length}`);
        const xml = '<?xml version="1.0" encoding="UTF-8"?><myanimelist><myinfo><user_export_type>1</user_export_type></myinfo>' + records.join("\n") + "</myanimelist>";
        window.REOTAKU_APP.saveLibraryBackup("reotaku-biblioteca-" + new Date().toISOString().slice(0, 10) + ".xml", xml);
      } catch (error) { toast("Error de exportación: " + error.message); }
    }
    const more = () => sheet102("Biblioteca", `<div class="gl-menu"><button type="button" data-m="pick">${I.select}<span>Seleccionar varias</span></button><button type="button" data-m="dl">${I.down}<span>Descargas</span></button><button type="button" data-m="stats">${I.clock}<span>Tiempo de reproducción</span></button><hr><button type="button" data-m="imp">${I.imp}<span>Importar lista</span></button><button type="button" data-m="exp">${I.exp}<span>Exportar lista (.json)</span></button><button type="button" data-m="tracker">${I.exp}<span>AniList / MyAnimeList (.xml)</span></button></div>`, (sheet, close) => {
      sheet.addEventListener("click", (e) => {
        const b = e.target.closest("[data-m]"); if (!b) return;
        close();
        const m = b.dataset.m;
        if (m === "pick") start();
        else if (m === "dl") location.hash = "#/descargas";
        else if (m === "stats") location.hash = "#/stats";
        else if (m === "tracker") exportTracker();
        else if (m === "imp") importDialog(draw);
        else {
          const name = "reotaku-biblioteca-" + new Date().toISOString().slice(0, 10) + ".json";
          const data = JSON.stringify({ app: "RE:OTAKU", version: 1, lib: lib.all(), history: lib.history(), favs: favIds(), seen: store.get("seen", {}) }, null, 2);
          if (window.REOTAKU_APP.saveLibraryBackup) window.REOTAKU_APP.saveLibraryBackup(name, data);
        }
      });
    });
    const sorter = () => sheet102("Ordenar", `<div class="gl-menu">${SORTS.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === sort}"><span>${t}</span>${k === sort ? I.check : ""}</button>`).join("")}</div>`, (sheet, close) => {
      sheet.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; sort = b.dataset.k; store.set("list110Sort", sort); close(); draw(); });
    });

    let hold = 0, held = false, x0 = 0, y0 = 0;
    el.addEventListener("touchstart", (e) => {
      const c = e.target.closest(".gl-lc"); held = false; clearTimeout(hold);
      if (!c || picking || e.touches.length !== 1 || !lib.get(c.dataset.id)) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
      hold = setTimeout(() => { held = true; start(c.dataset.id); }, 420);
    }, { passive: true });
    el.addEventListener("touchmove", (e) => { if (Math.hypot(e.touches[0].clientX - x0, e.touches[0].clientY - y0) > 9) clearTimeout(hold); }, { passive: true });
    for (const t of ["touchend", "touchcancel"]) el.addEventListener(t, () => { clearTimeout(hold); if (held) setTimeout(() => { held = false; }, 350); }, { passive: true });
    el.addEventListener("contextmenu", (e) => { if (e.target.closest(".gl-lc")) e.preventDefault(); });
    // Hold to clear history: a fill sweeps the button for 1.2 s; letting go early cancels. Rows slide out, then it clears.
    let clearT = 0;
    const stopHold = () => { clearTimeout(clearT); el.querySelector("[data-clear-history]")?.classList.remove("holding"); };
    el.addEventListener("pointerdown", (e) => {
      const b = e.target.closest("[data-clear-history]"); if (!b) return;
      b.classList.add("holding"); try { navigator.vibrate && navigator.vibrate(8); } catch {}
      clearT = setTimeout(() => {
        b.classList.remove("holding"); b.classList.add("done"); try { navigator.vibrate && navigator.vibrate([12, 40, 18]); } catch {}
        const rows = [...el.querySelectorAll(".gl-history-row")];
        rows.forEach((r, i) => r.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-40px)" }], { duration: 260, delay: i * 45, easing: "cubic-bezier(.3,.8,.3,1)", fill: "forwards" }));
        setTimeout(() => { lib.removeHistory(null); draw(); toast("Historial borrado"); }, 260 + rows.length * 45);
      }, 1200);
    });
    for (const t of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(t, stopHold);
    el.addEventListener("click", (e) => {
      const c = e.target.closest(".gl-lc");
      if (e.target.closest("[data-clear-history]")) return; // cleared by holding (below), never by a tap
      const remove = e.target.closest("[data-remove-history]");
      if (remove) {
        const id = remove.dataset.removeHistory;
        const label = id == null ? "Borrar historial" : "Quitar del historial";
        sheet102(label, '<div class="gl-menu"><button data-confirm>' + label + '</button><button data-cancel>Cancelar</button></div>', (sheet, close) => {
          sheet.querySelector("[data-confirm]").onclick = () => { lib.removeHistory(id); close(); draw(); };
          sheet.querySelector("[data-cancel]").onclick = close;
        });
        return;
      }
      if (c && (held || picking)) {
        e.preventDefault(); e.stopPropagation();
        if (held) { held = false; return; }
        const id = c.dataset.id; if (!lib.get(id)) { toast("Añádela primero a tu lista"); return; }
        picked.has(id) ? picked.delete(id) : picked.add(id); paintPick(); return;
      }
      if (c && e.target.closest(".xpc-b")) {
        e.preventDefault(); e.stopPropagation();
        const id = c.dataset.id, x = lib.get(id) || rows().find((r) => String(r.id) === id) || {};
        window.glOpenList({ id, title: x.title || c.getAttribute("aria-label"), poster: x.poster || c.querySelector("img").getAttribute("src"), genres: x.genres, format: x.format, year: x.year, score: x.score }, () => { if (el.isConnected) draw(); });
        return;
      }
      const t = e.target.closest("[data-tab]"); if (t) { stop(); S.tab = t.dataset.tab; scrollTo(0, 0); draw(); return; }
      const p = e.target.closest("[data-shelf]"); if (p) { stop(); S.shelf = p.dataset.shelf; draw(); return; }
      if (e.target.closest(".gl-lib-more")) return more();
      if (e.target.closest(".gl-lib-sort")) return sorter();
    });
    let libSearchT = 0;
    el.querySelector(".gl-lib-tools input").oninput = (e) => {
      const val = e.target.value;
      clearTimeout(libSearchT);
      libSearchT = setTimeout(() => { needle = fold(val.trim()); draw(); }, 130);
    };
    onLeave(() => { S.y = scrollY; clearTimeout(hold); stop(); exitSelect = null; });
    draw();
    if (window.glBackTo && /^#\/library/.test(window.glBackTo) && S.y) { const y = S.y; requestAnimationFrame(() => scrollTo(0, y)); }
  }
  window.pageLibrary = library;
  try { pageLibrary = library; } catch {}

  const back = window.__appBack;
  window.__appBack = () => (exitSelect && !document.querySelector(".sh102") && exitSelect()) || (back ? back() : false);
  if (/^#\/library\b/.test(location.hash) && typeof route === "function") route();
})();
