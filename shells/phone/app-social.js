/* RE:OTAKU Comunidad: one page, one feed, categories. Comments, debates and requests come from the same service as before. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const E = (s) => esc(String(s == null ? "" : s));
  const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', chat: '<path d="M12 4.5c4.9 0 8.5 3.1 8.5 7s-3.6 7-8.5 7c-1 0-2-.1-2.9-.4L4.5 20l1.2-3.6c-1.4-1.3-2.2-3-2.2-4.9 0-3.9 3.6-7 8.5-7z"/>',
    heart: '<path d="M12 19.5S4.5 15 4.5 9.7A4 4 0 0 1 12 7.8a4 4 0 0 1 7.5 1.9c0 5.3-7.5 9.8-7.5 9.8z"/>', reply: '<path d="M9 7 4 12l5 5M4.5 12H15a5 5 0 0 1 5 5v1"/>', people: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c.5-3.2 3-5 6-5s5.500 1.800 6 5M16 5.600a3.200 3.200 0 0 1 0 5.800M18 14.500c1.700.8 2.700 2.300 3 4.500"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', chev: '<path d="m9.500 5.500 6.500 6.500-6.500 6.500"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.200-4.200"/>', eye: '<path d="M3 3l18 18M10 6.200A9 9 0 0 1 12 6c6 0 9.200 6 9.200 6a15 15 0 0 1-2.700 3.400M6.500 7.800A15 15 0 0 0 2.800 12S6 18 12 18a9 9 0 0 0 3.500-.7"/>',
  };
  const CATS = [["all", "Todo"], ["c", "Episodios"], ["s", "Series"], ["d", "Debates"], ["r", "Peticiones"], ["me", "Míos"]];
  let run = 0, cache = null;
  const liked = () => new Set(store.get("glLiked", []));

  const read = async () => {
    const get = (u) => fetch(u, { signal: AbortSignal.timeout(7000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const [recent, forum, ask] = await Promise.all([get("/api/comments/recent?limit=40"), get("/api/comments?thread=t:forum"), get("/api/comments?thread=t:requests")]);
    if (!recent && !forum && !ask) throw new Error("offline");
    const out = new Map();
    for (const c of (recent && recent.data) || []) { const m = String(c.thread).match(/^t:(\d+)(?::e:(\d+))?$/); if (m) out.set(c.id, { ...c, kind: m[2] ? "c" : "s", anime: m[1], ep: m[2] || "" }); }
    for (const c of (forum && forum.data) || []) if (c.ctx && c.ctx.title) out.set(c.id, { ...c, kind: "d" });
    for (const c of (ask && ask.data) || []) out.set(c.id, { ...c, kind: "r" });
    return [...out.values()].filter((c) => c.text && c.text.trim() && !RUDE.test(c.text + " " + ((c.kind === "d" && c.ctx && c.ctx.title) || ""))).sort((a, b) => b.at - a.at);
  };
  const href = (c) => (c.kind === "d" ? "#/social?t=discussions&topic=" + c.id : c.kind === "r" ? "#/social?c=r" : c.ep ? `#/watch/${c.anime}/${c.ep}/sub` : `#/title/${c.anime}`);
  const when = (at) => (typeof ago === "function" ? ago(at) : "");
  const poster = (c) => (c.ctx && c.ctx.poster) || (c.anime ? (lib.get(c.anime) || {}).poster || "" : "");
  const blocked = () => new Set(store.get("glBlocked", []));
  const RUDE = /\b(hentai|porno?|xxx|nude?s|onlyfans|putas?|put[oa]|co[ñn]o|polla|verga|nigg\w*|f[au]ggot\w*|fuck\w*|rape\w*)\b/i;
  const KIND = { d: "Debate", r: "Petición" };
  const item = (c, mine) => {
    const on = mine.has(c.id), name = c.ctx && c.ctx.title, p = poster(c);
    const ticket = c.kind === "d" ? "" : c.anime ? `<a class="gc-t" href="${href(c)}">${p ? `<img src="${E(p)}" alt="" loading="lazy" decoding="async">` : ""}<span><b>${E(name || "Ver la serie")}</b><small>${c.ep ? "Episodio " + c.ep : "Serie"}</small></span>${svg(I.chev, 17)}</a>` : "";
    const uHref = c.username ? `#/u/${encodeURIComponent(c.username)}` : "";
    return `<article class="gc-i" data-id="${E(c.id)}" style="--h:${(+c.hue || 211) % 360}">
      <header>${uHref ? `<a href="${uHref}" style="display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:inherit;flex:1;min-width:0">${avatarHTML(c.name, c.hue, c.avatar)}<span><b translate="no">${E(c.name)}</b><small>${E(when(c.at))}</small></span></a>` : `${avatarHTML(c.name, c.hue, c.avatar)}<span><b translate="no">${E(c.name)}</b><small>${E(when(c.at))}</small></span>`}${KIND[c.kind] ? `<em class="gc-k ${c.kind}">${KIND[c.kind]}</em>` : ""}<button type="button" class="gc-o" aria-label="Más opciones">${svg('<circle cx="5.500" cy="12" r="1.400" fill="currentColor"/><circle cx="12" cy="12" r="1.400" fill="currentColor"/><circle cx="18.500" cy="12" r="1.400" fill="currentColor"/>', 20)}</button></header>
      ${c.kind === "d" ? `<a class="gc-h" href="${href(c)}" translate="no">${E(name)}</a>` : ""}
      ${c.spoiler ? `<button type="button" class="gc-sp">${svg(I.eye, 18)}<span>Contiene spoiler. Toca para verlo.</span></button><p translate="no" hidden>${E(c.text)}</p>` : `<p translate="no">${E(c.text)}</p>`}
      ${ticket}
      <footer><button type="button" class="gc-l${on ? " on" : ""}" aria-pressed="${on}" aria-label="Me gusta">${svg(I.heart, 20)}<b>${(+c.likes || 0) || ""}</b></button><a class="gc-r" href="${href(c)}" aria-label="Responder">${svg(I.reply, 20)}<span>Responder</span></a></footer></article>`;
  };
  const empty = (t, p, b) => `<div class="gc-e">${svg(I.chat, 40)}<b>${t}</b><p>${p}</p>${b || ""}</div>`;

  function compose(kind) {
    if (!me) return sheet102("Únete a la conversación", `<div class="gc-join"><p>Inicia sesión para comentar, abrir debates y dar me gusta.</p><a class="gc-go" href="#/login">Iniciar sesión</a></div>`, (el, close) => el.querySelector("a").addEventListener("click", () => close()));
    sheet102("Nueva publicación", `<form class="gc-f"><div class="gc-seg" role="tablist"><button type="button" role="tab" data-k="d" aria-selected="${kind !== "r"}">Debate</button><button type="button" role="tab" data-k="r" aria-selected="${kind === "r"}">Petición</button></div>
      <input name="title" maxlength="100" placeholder="Título" ${kind === "r" ? "hidden" : ""} autocomplete="off"><textarea name="text" maxlength="1000" rows="5" placeholder="${kind === "r" ? "¿Qué anime echas en falta?" : "¿Qué quieres contar?"}"></textarea><label class="gc-ck"><span>Contiene spoilers</span><input type="checkbox" name="sp" switch></label><p class="gc-msg" role="status"></p><button class="gc-go" disabled>Publicar</button></form>`, (el, close) => {
      const f = el.querySelector("form"), go = f.querySelector(".gc-go"), msg = f.querySelector(".gc-msg"); let k = kind === "r" ? "r" : "d";
      const ok = () => { go.disabled = f.text.value.trim().length < 2 || (k === "d" && f.title.value.trim().length < 3); };
      f.addEventListener("input", ok);
      f.querySelector(".gc-seg").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; k = b.dataset.k; f.querySelectorAll("[data-k]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); f.title.hidden = k === "r"; f.text.placeholder = k === "r" ? "¿Qué anime echas en falta?" : "¿Qué quieres contar?"; ok(); };
      f.onsubmit = async (e) => {
        e.preventDefault(); go.disabled = true; msg.textContent = "";
        const body = { thread: k === "r" ? "t:requests" : "t:forum", text: f.text.value.trim(), spoiler: f.sp.checked }; if (k === "d") body.ctx = { title: f.title.value.trim() };
        const r = await fetch("/api/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = r ? await r.json().catch(() => ({})) : {};
        if (!r || !r.ok) { msg.textContent = j.error && !/^[A-Z]/.test(j.error) ? j.error : "No se pudo publicar. Inténtalo de nuevo."; go.disabled = false; return; }
        close(); toast("Publicado"); cache = null; page(new URLSearchParams());
      };
    });
  }

  async function page(q) {
    const n = ++run; document.title = "Comunidad — RE:OTAKU";
    let cat = CATS.some((c) => c[0] === q.get("c")) ? q.get("c") : "all", find = "", anime = "", shown = 20;
    app.innerHTML = `<div class="gcm wrap page"><header class="gc-hd"><h1>Comunidad</h1><button type="button" class="gc-new" aria-label="Nueva publicación">${svg(I.pen, 21)}</button></header>
      <div class="gc-live"><button type="button" class="gc-lv lv-chat"><i>${svg(I.chat, 24)}</i><span><b>Chat en vivo</b><small>Entra a la sala general</small></span></button><a class="gc-lv lv-room" href="#/together"><i>${svg(I.people, 24)}</i><span><b>Ver juntos</b><small>Crea una sala</small></span></a></div>
      <div class="gc-bar"><div class="gc-cats" role="tablist">${CATS.map(([k, l]) => `<button type="button" role="tab" data-c="${k}" aria-selected="${k === cat}">${l}</button>`).join("")}</div></div>
      <div class="gc-shows" hidden></div>
      <div class="gc-feed">${'<div class="gc-i sk"></div>'.repeat(4)}</div></div>`;
    const el = app.querySelector(".gcm"), feed = el.querySelector(".gc-feed"), shows = el.querySelector(".gc-shows");
    let persisted = null;
    try { const p = JSON.parse(localStorage.getItem("yoru:socialCache") || "null"); if (p && Array.isArray(p.v) && Date.now() - p.t < 900000) persisted = p; } catch {}
    let all = (cache && Date.now() - cache.t < 60000 ? cache.v : null) || (persisted ? persisted.v : null);
    const alive = () => n === run && el.isConnected;
    const mineOf = (c) => (me ? c.username === me.username : false);
    const rows = () => { const no = blocked(); return all.filter((c) => !no.has(c.username || c.name) && (cat === "all" || (cat === "me" ? mineOf(c) : c.kind === cat)) && (!anime || c.anime === anime)); };
    const draw = () => {
      if (!all) return;
      const xs = rows(), likes = liked();
      const top = new Map(); for (const c of all) if (c.anime && (cat === "all" || c.kind === cat)) { const k = top.get(c.anime) || { n: 0, c }; k.n++; top.set(c.anime, k); }
      const hot = [...top].sort((a, b) => b[1].n - a[1].n).slice(0, 12);
      shows.hidden = !(["all", "c", "s"].includes(cat) && hot.length > 2);
      shows.innerHTML = hot.map(([id, k]) => `<button type="button" data-a="${id}" aria-pressed="${id === anime}" aria-label="${E((k.c.ctx || {}).title || "")}"><img src="${E(poster(k.c))}" alt="" loading="lazy"><b>${k.n}</b></button>`).join("");
      feed.innerHTML = xs.length ? xs.slice(0, shown).map((c) => item(c, likes)).join("") + (xs.length > shown ? '<button type="button" class="gc-more">Ver más</button>' : "")
        : cat === "me" ? (me ? empty("Aún no has publicado", "Comenta un episodio o abre un debate.", '<button type="button" class="gc-go" data-w="d">Publicar</button>') : empty("Inicia sesión", "Aquí verás tus comentarios y debates.", '<a class="gc-go" href="#/login">Iniciar sesión</a>'))
        : cat === "d" ? empty("Aún no hay debates", "Abre el primero y la gente responderá.", '<button type="button" class="gc-go" data-w="d">Abrir un debate</button>')
        : cat === "r" ? empty("Aún no hay peticiones", "Di qué anime echas en falta.", '<button type="button" class="gc-go" data-w="r">Pedir un anime</button>')
        : empty("Aún no hay comentarios", "Sé la primera persona en comentar un episodio.", '<a class="gc-go" href="#/latest">Ver novedades</a>');
    };
    el.querySelector(".gc-new").onclick = () => compose(cat);
    el.querySelector(".gc-lv.lv-chat").onclick = () => { const t = window.__rgToggleChat || window.toggleChat; t && t(true); };
    el.querySelector(".gc-cats").onclick = (e) => {
      const b = e.target.closest("[data-c]"); if (!b) return; cat = b.dataset.c; anime = ""; shown = 20;
      const bar = el.querySelector(".gc-bar"); const at = bar ? (el.offsetTop + bar.offsetTop - 60) : 0;
      el.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      history.replaceState(null, "", "#/social" + (cat === "all" ? "" : "?c=" + cat)); draw();
      if (scrollY > at) scrollTo({ top: Math.max(0, at) });
    };
    shows.onclick = (e) => { const b = e.target.closest("[data-a]"); if (!b) return; anime = anime === b.dataset.a ? "" : b.dataset.a; shown = 20; draw(); };
    feed.onclick = async (e) => {
      const w = e.target.closest("[data-w]"), sp = e.target.closest(".gc-sp"), l = e.target.closest(".gc-l");
      const o = e.target.closest(".gc-o");
      if (o) {
        const c = all.find((x) => x.id === o.closest("[data-id]").dataset.id);
        return sheet102(E(c.name), `<div class="gl-menu"><button type="button" data-o="report"><span>Informar</span></button>${mineOf(c) ? "" : '<button type="button" data-o="hide"><span>Ocultar a esta persona</span></button>'}</div>`, (sh, close) => sh.addEventListener("click", (ev) => { const b = ev.target.closest("[data-o]"); if (!b) return; close(); if (b.dataset.o === "hide") { store.set("glBlocked", [...blocked(), c.username || c.name].slice(-300)); draw(); toast("Publicaciones ocultas"); } else setTimeout(() => askSheet102("report"), 300); }));
      }
      if (w) return compose(w.dataset.w);
      if (e.target.closest(".gc-more")) { shown += 20; return draw(); }
      if (sp) { sp.nextElementSibling.hidden = false; sp.remove(); return; }
      if (l) {
        if (!me) return compose("d");
        const id = l.closest("[data-id]").dataset.id, set = liked(), on = !set.has(id), c = all.find((x) => x.id === id), b = l.querySelector("b");
        on ? set.add(id) : set.delete(id); store.set("glLiked", [...set].slice(-500)); c.likes = Math.max(0, (+c.likes || 0) + (on ? 1 : -1));
        l.classList.toggle("on", on); l.setAttribute("aria-pressed", on); b.textContent = c.likes || "";
        const r = await fetch(`/api/comments/${id}/like`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ undo: !on }) }).catch(() => null);
        if (!r || !r.ok) { on ? set.delete(id) : set.add(id); store.set("glLiked", [...set]); c.likes = Math.max(0, c.likes + (on ? -1 : 1)); l.classList.toggle("on", !on); b.textContent = c.likes || ""; toast("No se pudo guardar el me gusta"); }
      }
    };
    draw();
    try { const v = await read(); cache = { t: Date.now(), v }; try { localStorage.setItem("yoru:socialCache", JSON.stringify({ t: cache.t, v: v.slice(0, 40) })); } catch {} if (!alive()) return; all = v; draw(); }
    catch { if (alive() && !all) { feed.innerHTML = empty("No se pudo cargar", "Comprueba tu conexión y vuelve a intentarlo.", '<button type="button" class="gc-go" data-retry>Reintentar</button>'); feed.querySelector("[data-retry]").onclick = () => page(q); } }
  }
  try {
    const old = pageSocial105;
    pageSocial105 = window.pageSocial105 = (q) => (q && q.get("topic") ? old(q) : page(q || new URLSearchParams()));
    pageCommunity = window.pageCommunity = (q) => page(q || new URLSearchParams());
  } catch (e) { console.warn("social", e); }
})();
