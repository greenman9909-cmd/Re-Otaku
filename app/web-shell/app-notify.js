/* RE:OTAKU notification center and chat emojis. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { bell: '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', gear: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="8.5" cy="17" r="2.3"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', smile: '<circle cx="12" cy="12" r="8.7"/><path d="M8.6 14.2a4.2 4.2 0 0 0 6.8 0M9 9.6h.01M15 9.6h.01"/>', del: '<path d="M9 5.5h10a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9L3 12zM11.5 9.5l5 5M16.5 9.5l-5 5"/>' };
  const tr = (value) => esc(window.REOTAKU_LOCALE?.translate(value) || value);
  const lang = () => (window.REOTAKU_LOCALE ? window.REOTAKU_LOCALE.language() : "es");

  /* ================= notification center ================= */
  let sheet = null;
  const follows = () => [...new Set([...Object.values(lib.all()).filter((x) => ["watching", "planning", "paused"].includes(x.status)).map((x) => String(x.id)), ...store.get("reminds", []).map(String)])].filter((x) => /^\d+$/.test(x));
  const upcoming = async () => {
    const ids = follows().slice(0, 50).map(Number); if (!ids.length) return [];
    const d = await al("query($ids:[Int]){Page(perPage:20){airingSchedules(mediaId_in:$ids,notYetAired:true,sort:TIME){airingAt episode mediaId media{title{romaji english} coverImage{large}}}}}", { ids }, "glair:" + new Date().toISOString().slice(0, 13) + ids.length + ":" + ids[0]);
    const seen = new Set();
    return d.Page.airingSchedules.filter((x) => !seen.has(x.mediaId) && seen.add(x.mediaId)).slice(0, 8);
  };
  const day = (ms) => { const a = new Date(), b = new Date(ms); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 864e5); };
  const bucket = (ms) => { const d = day(ms); return d >= 0 ? "Hoy" : d === -1 ? "Ayer" : d > -7 ? "Esta semana" : "Antes"; };
  const when = (ms) => { const d = day(ms), t = new Date(ms), f = new Intl.DateTimeFormat(lang(), { hour: "2-digit", minute: "2-digit" }).format(t); const n = Math.abs(d) < 2 ? new Intl.RelativeTimeFormat(lang(), { numeric: "auto" }).format(d, "day") : new Intl.DateTimeFormat(lang(), d < 7 && d > 0 ? { weekday: "long" } : { day: "numeric", month: "short" }).format(t); return n.charAt(0).toUpperCase() + n.slice(1) + ", " + f; };
  const name = (id, fallback) => { const e = lib.all()[id]; return (typeof spanishTitles !== "undefined" && lang() === "es" && spanishTitles.get(String(id))) || (e && e.title) || fallback || ""; };
  const close = () => { if (!sheet) return; const s = sheet; sheet = null; s.classList.add("bye"); document.body.classList.remove("gn-open"); setTimeout(() => s.remove(), 300); };
  const readAll = () => { store.set("notifSeen", Date.now()); store.set("annSeen", ANNOUNCE.id); try { refreshNotifs(); } catch {} };

  async function openCenter() {
    if (sheet) return close();
    const s = sheet = document.createElement("div"); s.className = "gn"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-label", "Notificaciones");
    let tab = store.get("gnTab", "all");
    const sources = {
      eps: {
        status: "loading",
        items: [],
        fetch: async () => {
          const [animeEps, tvReleases] = await Promise.all([
            notifData(true, true).catch(() => []),
            window.REOTAKU_MEDIA ? window.REOTAKU_MEDIA.catalog("tv", 0, { limit: 4 }).catch(() => []) : Promise.resolve([]),
          ]);
          const tvItems = (tvReleases || []).map((tv) => ({
            anilistId: tv.id, episode: 1, sub: true, dub: true, title: tv.title,
            poster: tv.poster, addedAt: new Date().toISOString(),
          }));
          return [...(Array.isArray(animeEps) ? animeEps : []), ...tvItems];
        },
      },
      next: { status: "loading", items: [], fetch: upcoming },
    };
    const seenAt = () => store.get("notifSeen", 0);
    const hasNews = () => store.get("annSeen") !== ANNOUNCE.id;
    s.innerHTML = `<div class="gn-box"><i class="gn-grab"></i><header><h2>Notificaciones</h2><button type="button" class="gn-set" aria-label="Ajustes de notificaciones">${svg(I.gear)}</button><button type="button" class="gn-x" aria-label="Cerrar">${svg(I.x)}</button></header><div class="gn-seg" role="tablist">${[["all", "Todo"], ["eps", "Episodios"], ["next", "Próximos"], ["news", "Avisos"]].map(([k, l]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === tab}">${l}</button>`).join("")}</div><div class="gn-list"></div><footer><button type="button" class="gn-read">Marcar todo como leído</button></footer></div>`;
    document.body.append(s); document.body.classList.add("gn-open");
    const listEl = s.querySelector(".gn-list"), read = s.querySelector(".gn-read");
    const epRow = (e, at) => { const ms = +new Date(e.addedAt); return `<a class="gn-i${ms > at ? " new" : ""}" href="#/watch/${e.anilistId}/${e.episode}/${e.sub ? "sub" : "dub"}"><img src="${esc(e.poster || posterOf(e))}" alt="" loading="lazy" decoding="async"><span><b translate="no">${esc(name(e.anilistId, e.title))}</b><small>Episodio ${e.episode}</small><time translate="no">${when(ms)}</time></span><i class="gn-dot"></i></a>`; };
    const nextRow = (x) => `<a class="gn-i" href="#/title/${x.mediaId}"><img src="${esc(x.media.coverImage.large)}" alt="" loading="lazy" decoding="async"><span><b translate="no">${esc(name(x.mediaId, x.media.title.english || x.media.title.romaji))}</b><small>Episodio ${x.episode}</small><time translate="no">${when(x.airingAt * 1000)}</time></span>${svg(I.clock, 20)}</a>`;
    const news = () => `<a class="gn-i note${hasNews() ? " new" : ""}" href="${ANNOUNCE.cta[1]}"><em>${svg(I.info, 24)}</em><span><b>${esc(window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(ANNOUNCE.title) : ANNOUNCE.title)}</b><small class="full">${esc(window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(ANNOUNCE.text) : ANNOUNCE.text)}</small></span><i class="gn-dot"></i></a>`;
    const group = (t, h) => (h ? `<h3>${tr(t)}</h3><div class="gn-g">${h}</div>` : "");
    const sk = '<div class="gn-g">' + '<span class="gn-i sk"></span>'.repeat(4) + "</div>";
    const empty = (t, p) => `<div class="gn-empty">${svg(I.bell, 34)}<b>${tr(t)}</b><p>${tr(p)}</p></div>`;
    const failure = (key) => `<div class="gn-empty gn-failure" role="status"><b>${tr("No se pudo cargar")}</b><p>${tr("Comprueba tu conexión y vuelve a intentarlo.")}</p><button type="button" class="gn-retry" data-retry="${key}">${tr("Reintentar")}</button></div>`;
    const draw = () => {
      const { eps, next } = sources;
      const at = seenAt();
      const byDay = () => {
        const days = new Map();
        for (const e of eps.items) {
          const key = bucket(+new Date(e.addedAt));
          days.set(key, (days.get(key) || "") + epRow(e, at));
        }
        return [...days].map(([key, rows]) => group(key, rows)).join("");
      };
      const feed = (key, ready) => ({ loading: () => sk, error: () => failure(key), ready })[sources[key].status]();
      const caughtUp = () => empty("Estás al día", "Los episodios nuevos de tus series aparecerán aquí.");
      const scheduled = (limit) => group("Próximos estrenos", next.items.slice(0, limit).map(nextRow).join(""));
      let html;
      if (tab === "news") html = group("Avisos", news());
      else if (tab === "eps") html = feed("eps", () => byDay() || caughtUp());
      else if (tab === "next") html = feed("next", () => scheduled(8) || empty("Nada programado", "Añade series en emisión a tu lista para ver cuándo sale el próximo episodio."));
      else {
        const episodes = feed("eps", byDay), upcomingRows = feed("next", () => scheduled(3));
        html = (hasNews() ? group("Avisos", news()) : "") +
          (next.status === "error" ? group("Próximos estrenos", upcomingRows) : upcomingRows) +
          (eps.status === "error" ? group("Episodios", episodes) : episodes);
        if (!html) html = caughtUp();
      }
      listEl.innerHTML = html;
      read.disabled = !hasNews() && !eps.items.some(e => +new Date(e.addedAt) > at);
    };
    const load = async (key) => {
      const source = sources[key];
      source.status = "loading";
      draw();
      try {
        const items = await source.fetch();
        if (!Array.isArray(items)) throw new Error("Invalid notification list");
        source.items = items;
        source.status = "ready";
      } catch {
        source.status = "error";
      }
      if (sheet === s) draw();
    };
    listEl.onclick = (event) => {
      const key = event.target.closest("[data-retry]")?.dataset.retry;
      if (key) load(key);
    };
    s.querySelector(".gn-seg").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; tab = b.dataset.k; store.set("gnTab", tab); s.querySelectorAll(".gn-seg button").forEach((x) => x.setAttribute("aria-selected", String(x === b))); draw(); listEl.scrollTop = 0; };
    s.querySelector(".gn-x").onclick = close;
    s.querySelector(".gn-set").onclick = () => { close(); location.hash = "#/settings?p=notif"; };
    read.onclick = () => { readAll(); draw(); };
    s.onclick = (e) => { if (e.target === s) return close(); const a = e.target.closest("a.gn-i"); if (a) { readAll(); close(); } };
    // drag the sheet down to close it
    const box = s.querySelector(".gn-box"); let y0 = null;
    const grab = (e) => e.target.closest(".gn-grab, header") && !e.target.closest("button");
    box.addEventListener("pointerdown", (e) => { if (!grab(e)) return; y0 = e.clientY; box.setPointerCapture(e.pointerId); box.style.transition = "none"; });
    box.addEventListener("pointermove", (e) => { if (y0 === null) return; box.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    const end = (e) => { if (y0 === null) return; const d = e.clientY - y0; y0 = null; box.style.transition = ""; if (d > 110) close(); else box.style.transform = ""; };
    box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
    load("eps");
    load("next");
  }
  toggleNotifs = window.toggleNotifs = openCenter;
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("#hBell")) { e.preventDefault(); e.stopImmediatePropagation(); openCenter(); } }, true);
  addEventListener("hashchange", close);
  window.glNotifBack = () => (sheet ? (close(), true) : false);

  /* ================= emojis ================= */
  const SETS = [
    ["🕘", "Recientes", ""],
    ["😀", "Caras", "😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😋 😛 😜 🤪 😝 🤗 🤭 🫢 🫣 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 😮‍💨 🤥 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 😵‍💫 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 😟 🙁 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 ☠️ 💩 🤡 👻 👽 🤖"],
    ["👋", "Gestos", "👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 💪 🦾 👀 👁️ 🧠 👅 👄 🙋 🙆 🙅 🤷 🤦 🙇 💃 🕺"],
    ["⚔️", "Anime", "🔥 ⚡ 💥 ✨ 🌟 💫 🌀 🌊 🌸 🍥 🍜 🍙 🍘 🍡 🍱 🍣 🍵 ⛩️ 🏯 🗾 🎌 🎐 🎏 🎎 👘 🥷 🗡️ ⚔️ 🏹 🛡️ 🐉 🐲 🦊 🐺 🐱 🐸 🐙 👹 👺 👻 🤖 👾 🎮 🕹️ 🎬 📺 🎧 📚 🏆 🥇 👑 💎 🌙 ☄️ 🌌"],
    ["❤️", "Corazones", "❤️ 🧡 💛 💚 💙 🩵 💜 🤎 🖤 🩶 🤍 🩷 💔 ❤️‍🔥 ❤️‍🩹 💕 💞 💓 💗 💖 💘 💝 💟 💌 💋 🌹 🥀 🫂"],
    ["🍕", "Comida", "🍕 🍔 🍟 🌭 🥪 🌮 🌯 🥗 🍿 🍝 🍛 🍤 🍚 🍢 🍧 🍨 🍦 🍰 🎂 🍮 🍭 🍬 🍫 🍩 🍪 🥛 ☕ 🧋 🥤 🍺 🍷 🍓 🍒 🍑 🍉 🍌 🍎 🥑"],
    ["🎉", "Cosas", "🎉 🎊 🎁 🎈 🎵 🎶 🎤 💯 ✅ ❌ ❓ ❗ ‼️ ⏰ ⏳ 💤 💬 💭 📌 🔔 🚀 🛸 🌈 ☀️ ⛅ 🌧️ ❄️ ⛄ 🌍 🏠 🚗 ✈️ ⚽ 🏀 🎯 🎲 💸 💰 🔒 🔑"],
    ["٩(◕‿◕)۶", "Kaomoji", "(◕‿◕) (｡◕‿◕｡) (≧◡≦) (^_^) (＾▽＾) (´･ω･`) (╥﹏╥) (ಥ﹏ಥ) (T_T) (¬_¬) (ಠ_ಠ) (>_<) (⊙_⊙) (o_O) (♥ω♥) (づ｡◕‿‿◕｡)づ (っ˘ω˘ς) ٩(◕‿◕)۶ ヽ(´▽`)ノ \\(^o^)/ ᕦ(ò_óˇ)ᕤ (ง'̀-'́)ง (╯°□°)╯︵┻━┻ ┬─┬ノ(º_ºノ) ¯\\_(ツ)_/¯ (¬‿¬) (ʘ‿ʘ) (=^･ω･^=) ʕ•ᴥ•ʔ (✿◠‿◠)"],
  ];
  const isK = (t) => t === "Kaomoji";
  const only = (t) => { const s = String(t || "").trim(); if (!s || s.length > 40) return 0; if (!/^(?:\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*|\p{Regional_Indicator}{2}|\s)+$/u.test(s)) return 0; return [...new Intl.Segmenter().segment(s.replace(/\s+/g, ""))].length; };
  // a message made only of emojis is shown big, without a bubble
  try {
    const plain = body51;
    body51 = window.body51 = function (m) { const n = only(m.text); return n && n <= 8 ? `<p class="emo51 n${Math.min(n, 4)}">${esc(m.text.trim())}</p>` : plain(m); };
  } catch {}
  const recent = (add) => { let r = store.get("emoRecent", ["😂", "🔥", "❤️", "😭", "👏", "😍", "💀", "✨"]); if (add) { r = [add, ...r.filter((x) => x !== add)].slice(0, 32); store.set("emoRecent", r); } return r; };
  const panel = (input, host) => {
    const p = document.createElement("div"); p.className = "em"; let k = 0;
    const cells = () => { const [, title, set] = SETS[k], xs = k ? set.split(" ") : recent(); return `<div class="em-g${isK(title) ? " wide" : ""}">${xs.map((x) => `<button type="button" data-e="${esc(x)}">${esc(x)}</button>`).join("")}</div>`; };
    const draw = () => { p.innerHTML = `<div class="em-t" role="tablist">${SETS.map(([i, t], n) => `<button type="button" role="tab" data-n="${n}" aria-selected="${n === k}" aria-label="${t}">${isK(t) ? "^_^" : i}</button>`).join("")}<button type="button" class="em-del" aria-label="Borrar">${svg(I.del)}</button></div>${cells()}`; };
    const type = (t) => { const a = input.selectionStart ?? input.value.length, b = input.selectionEnd ?? a; const v = input.value.slice(0, a) + t + input.value.slice(b); if (v.length > (input.maxLength > 0 ? input.maxLength : 400)) return; input.value = v; const c = a + t.length; input.setSelectionRange(c, c); input.dispatchEvent(new Event("input", { bubbles: true })); };
    p.onpointerdown = (e) => e.preventDefault(); // keep the keyboard's focus where it is
    p.onclick = (e) => {
      const n = e.target.closest("[data-n]"), b = e.target.closest("[data-e]");
      if (n) { k = +n.dataset.n; draw(); } else if (b) { type(b.dataset.e); recent(b.dataset.e); }
      else if (e.target.closest(".em-del")) { const v = [...new Intl.Segmenter().segment(input.value)].map((x) => x.segment); v.pop(); input.value = v.join(""); input.dispatchEvent(new Event("input", { bubbles: true })); }
    };
    draw(); host.append(p); return p;
  };
  const chatTools = () => {
    const box = document.getElementById("chat"), f = box && box.querySelector("#cF"), i = f && f.querySelector("#cI");
    const t = box && box.querySelector(".c51-t b"); if (t && t.textContent !== "Chat" && t.textContent !== "Comunidad") t.textContent = "Chat";
    if (!f || !i || f.querySelector(".em-b")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "c51-ib em-b"; b.setAttribute("aria-label", "Emojis"); b.setAttribute("aria-expanded", "false"); b.innerHTML = svg(I.smile, 26);
    f.querySelector(".c51-field").append(b);
    const q = document.createElement("div"); q.className = "em-q"; q.innerHTML = ["😂", "🔥", "😭", "❤️", "👏", "💀", "😍", "✨"].map((x) => `<button type="button" data-q="${x}">${x}</button>`).join("");
    f.before(q); q.onpointerdown = (e) => e.preventDefault();
    q.onclick = (e) => { const x = e.target.closest("[data-q]"); if (!x) return; i.value += x.dataset.q; i.dispatchEvent(new Event("input", { bubbles: true })); recent(x.dataset.q); };
    let p = null;
    const toggle = (v) => { b.setAttribute("aria-expanded", String(v)); box.classList.toggle("em-on", v); if (v && !p) { const host = document.createElement("div"); host.className = "em-host"; f.after(host); p = panel(i, host); } if (v) i.blur(); const m = box.querySelector("#cM"); if (m) m.scrollTop = m.scrollHeight; };
    b.onclick = () => toggle(b.getAttribute("aria-expanded") !== "true");
    i.addEventListener("focus", () => toggle(false));
    f.addEventListener("submit", () => setTimeout(() => toggle(false), 0));
  };
  window.glOnChange ? window.glOnChange(chatTools) : setInterval(chatTools, 1500);
  // comments get the same emojis
  document.addEventListener("focusin", (e) => {
    const t = e.target; if (!t.matches || !t.matches("#app textarea") || t.dataset.em || !t.closest("[class*=cm], [class*=comment], form")) return;
    t.dataset.em = 1; const row = document.createElement("div"); row.className = "em-q em-c"; row.innerHTML = ["😂", "🔥", "😭", "❤️", "👏", "💀", "😍", "✨", "🤯", "🥹"].map((x) => `<button type="button" data-q="${x}">${x}</button>`).join("");
    row.onpointerdown = (ev) => ev.preventDefault();
    row.onclick = (ev) => { const x = ev.target.closest("[data-q]"); if (!x) return; t.setRangeText(x.dataset.q, t.selectionStart, t.selectionEnd, "end"); t.dispatchEvent(new Event("input", { bubbles: true })); };
    t.after(row);
  });
})();
