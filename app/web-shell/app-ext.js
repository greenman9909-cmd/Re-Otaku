/* RE:OTAKU sources ("extensions") and addons: the page side of android/.../ExtensionHost.java.
   window.REOTAKU_EXT.{list, preview(url), install(url), remove(id), call(id, method, ...args)} → Promise
   window.REOTAKU_EXT.addons.{list, add(url), remove(key), streams(kind, id)} → Promise (RE:OTAKU Add-on protocol: AIOStreams and others)
   #/fuentes          sources: add one by link, or a whole repository (a list) and pick from it; search every saved list
   #/fuentes/addons   RE:OTAKU Add-on-compatible addons, by the viewer's own manifest link
   #/fuentes/ayuda    what links work, what doesn't and why
   On an episode page, "More sources" asks every addon for that episode (AniList id → Kitsu / IMDb through ani.zip). */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const tu = (t) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(t) : t);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const LS = { get: (k, d) => { try { const v = localStorage.getItem("yoru:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set: (k, v) => { try { localStorage.setItem("yoru:" + k, JSON.stringify(v)); } catch {} } };
  const wait = new Map(); let n = 0;
  window.__extReply = (m) => { const w = wait.get(m.cb); if (!w) return; wait.delete(m.cb); m.ok ? w[0](m.data) : w[1](new Error(m.error || "error")); };
  const ask = (msg, ms = 60000) => new Promise((ok, no) => {
    const app = window.REOTAKU_APP; if (!app || !app.ext) return no(new Error("E_APP"));
    const cb = "x" + ++n + "_" + Date.now().toString(36); wait.set(cb, [ok, no]);
    setTimeout(() => { if (wait.has(cb)) { wait.delete(cb); no(new Error("E_SLOW")); } }, ms);
    app.ext(Object.assign({ cb }, msg));
  });
  // a GitHub page link instead of the file itself is the usual mistake: use the raw file
  const rawLink = (u) => {
    u = String(u || "").trim();
    let m = /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/i.exec(u); if (m) return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`;
    m = /^https?:\/\/gist\.github\.com\/([^/]+)\/([0-9a-f]+)\/?$/i.exec(u); if (m) return `https://gist.githubusercontent.com/${m[1]}/${m[2]}/raw`;
    return u;
  };
  let cache = null, addonCache = null;
  const EXT = window.REOTAKU_EXT = {
    list: () => (cache ||= ask({ op: "list" }).catch((e) => { cache = null; throw e; })),
    preview: (url) => ask({ op: "preview", url: rawLink(url) }),
    install: (url) => ask({ op: "install", url: rawLink(url) }).then((x) => { cache = null; window.dispatchEvent(new Event("reotaku-ext")); return x; }),
    remove: (id) => ask({ op: "remove", id }).then((x) => { cache = null; window.dispatchEvent(new Event("reotaku-ext")); return x; }),
    call: (id, method, ...args) => ask({ op: "call", id, method, args }),
    trim: () => ask({ op: "trim" }).catch(() => {}),
    // Settings › Sources: a source can be switched off without removing it (owner, 3 Dec 2026)
    isOff: (id) => LS.get("extOff", []).includes(id),
    setOff: (id, off) => { const s = new Set(LS.get("extOff", [])); off ? s.add(id) : s.delete(id); LS.set("extOff", [...s]); window.dispatchEvent(new Event("reotaku-ext")); },
    of: async (type) => (await EXT.list().catch(() => [])).filter((e) => e.type === type && !EXT.isOff(e.id)),
    addons: {
      list: () => (addonCache ||= ask({ op: "addonList" }).catch((e) => { addonCache = null; throw e; })),
      add: (url) => ask({ op: "addonAdd", url: String(url || "").trim() }).then((x) => { addonCache = null; return x; }),
      remove: (key) => ask({ op: "addonRemove", key }).then((x) => { addonCache = null; return x; }),
      streams: (kind, id) => ask({ op: "addonStreams", kind, id }, 40000),
      subs: (kind, id) => ask({ op: "addonSubs", kind, id }, 30000),
      catalog: (key, kind, id, extra) => ask({ op: "addonCatalog", key, kind, id, extra: extra || "" }, 30000),
      directory: () => ask({ op: "addonDirectory" }, 30000),
    },
  };

  /* ---------- readable errors (the native side answers with short codes) ---------- */
  const TYPE_NAME = { "custom-source": "una fuente de catálogo de Seanime", plugin: "un plugin de Seanime", "anime-torrent-provider": "un proveedor de torrents de Seanime" };
  const errText = (err) => {
    const m = String((err && err.message) || err || ""), [code, rest] = [m.split(":")[0], m.slice(m.indexOf(":") + 1)];
    const T = {
      E_APP: "Las fuentes solo funcionan en la app.", E_SLOW: "La fuente tardó demasiado.", E_URL: "Pega un enlace que empiece por https://.",
      E_TOO_BIG: "Ese enlace no es una fuente: la respuesta es demasiado grande. Suele pasar al pegar una página web o una lista gigante en vez del archivo .json de la fuente.",
      E_NOT_JSON: "Ese enlace no devuelve un archivo .json. Si es de GitHub, usa el botón Raw y copia ese enlace.",
      E_MIHON: "Es un repositorio de Mihon, Tachiyomi o Aniyomi. Esas fuentes son apps de Android (APK) y RE:OTAKU no puede ejecutarlas. Usa fuentes en formato Seanime.",
      E_ADDON: "Es un addon de RE:OTAKU Add-on. Añádelo en la pestaña Addons.",
      E_EMPTY_REPO: "La lista no tiene fuentes que podamos leer.",
      E_LANG: "Esta fuente está escrita en un lenguaje que la app no ejecuta (solo JavaScript y TypeScript).",
      E_VERSION: "La fuente no tiene un número de versión válido.", E_NO_CODE: "La fuente no indica dónde está su código (payloadURI).",
      E_CODE_FETCH: "No se pudo descargar el código de la fuente.", E_CODE_TOO_BIG: "El código de la fuente es demasiado grande.",
      E_NO_PROVIDER: "El código no tiene la clase Provider que necesita una fuente.", E_TS: "No se pudo preparar el código TypeScript de la fuente.",
      E_NO_HOSTS: "La fuente no dice a qué webs se conecta y su código tampoco lo muestra.", E_MANY_HOSTS: "La fuente quiere conectarse a demasiadas webs.",
      E_HOST: "La fuente declara una web no válida.", E_HTTP: "La web respondió con un error", E_NET: "No se pudo conectar. Comprueba el enlace y tu conexión.",
      E_ADDON_URL: "Pega el enlace del manifiesto del addon. Termina en /manifest.json.", E_ADDON_MANIFEST: "Ese enlace no es el manifiesto de un addon.",
      E_ADDON_NO_STREAMS: "Ese addon no ofrece vídeos (solo catálogos o subtítulos).", E_ADDON_CONFIG: "Ese addon necesita configurarse primero. Abre su página de configuración, guarda y copia el enlace que te da.",
    };
    if (code === "E_TYPE") return tu("No es una fuente de manga ni de anime.") + (TYPE_NAME[rest] ? " " + tu("Es " + TYPE_NAME[rest] + ", que solo funciona en Seanime.") : "");
    if (code === "E_HTTP") return tu(T.E_HTTP) + " (" + E(rest.trim()) + ").";
    if (T[code]) return tu(T[code]);
    return tu("No se pudo añadir:") + " " + m;
  };

  /* ---------- #/fuentes ---------- */
  const app = () => document.getElementById("app");
  const KIND = { "manga-provider": "Manga", "onlinestream-provider": "Anime", "custom-source": "Catálogo", plugin: "Plugin", "anime-torrent-provider": "Torrents" };
  const IC = {
    plug: '<path d="M8 3v5M16 3v5M6 8h12v3a6 6 0 0 1-12 0V8zM12 17v4"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    box: '<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    play: '<path d="M7 4.5v15l13-7.5z"/>',
    out: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
  };
  const icon = (k, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
  const initial = (e) => E((e.name || e.id || "?").trim().charAt(0).toUpperCase());
  const av = (e) => (e.icon || e.logo ? `<span class="ex-av ex-img"><img src="${E(e.icon || e.logo)}" alt="" loading="lazy" onerror="this.remove()"><i>${initial(e)}</i></span>` : `<span class="ex-av">${initial(e)}</span>`);
  const repos = () => LS.get("extRepos", []);
  const tab = () => (/^#\/fuentes\/(addons|ayuda)/.exec(location.hash) || [, "src"])[1];

  const tabs = () => `<nav class="ex-tabs" role="tablist">${[["src", "Fuentes", "#/fuentes"], ["addons", "Addons", "#/fuentes/addons"], ["ayuda", "Ayuda", "#/fuentes/ayuda"]].map(([k, l, h]) => `<a role="tab" href="${h}" class="${tab() === k ? "on" : ""}" aria-selected="${tab() === k}">${E(tu(l))}</a>`).join("")}</nav>`;
  const hero = () => `<div class="ex-hero"><span class="ex-ic">${icon("plug", 30)}</span><div class="ex-ht"><h1>${E(tu("Fuentes y add-ons"))}</h1><p>${E(tu("Añade fuentes de anime, películas, series y manga, o addons de vídeo, por enlace. Cada fuente funciona aislada: solo puede conectarse a sus propias webs y nunca ve tu cuenta."))}</p></div></div>`;
  // one installed source: Apple-style row with a switch; the sites it may reach fold out
  const srcRow = (e) => { const off = EXT.isOff(e.id), hs = e.hosts || [];
    return `<div class="ex-it ex-src${off ? " off" : ""}">${av(e)}<div class="ex-mid"><b>${E(e.name)}${e.builtin ? `<em class="ex-badge">${E(tu("Integrada"))}</em>` : ""}</b><span>${E(tu(KIND[e.type] || e.type))} · v${E(e.version)}${e.author ? " · " + E(String(e.author).replace(/\s*\(.*$/, "")) : ""}</span>
      ${hs.length ? `<details class="ex-dt"><summary>${E(tu("Se conecta a {n} webs").replace("{n}", hs.length))}</summary><div class="ex-hosts">${hs.map((h) => `<span>${E(h)}</span>`).join("")}</div></details>` : ""}</div>
      <div class="ex-end"><button type="button" role="switch" class="ex-sw" data-sw="${E(e.id)}" aria-checked="${!off}" aria-label="${E(e.name)}"><i></i></button>${e.builtin ? "" : `<button class="ex-rm" data-id="${E(e.id)}">${E(tu("Quitar"))}</button>`}</div></div>`; };

  // one source, previewed before it is added
  const card = (e, url) => `<div class="ex-card"><div class="ex-top">${av(e)}<div><b>${E(e.name)}</b><span>${E(tu(KIND[e.type] || e.type))} · v${E(e.version)}${e.author ? " · " + E(tu("por")) + " " + E(e.author) : ""}${e.installedVersion ? " · " + E(tu("instalada")) + " v" + E(e.installedVersion) : ""}</span></div></div>
    ${e.description ? `<p>${E(e.description)}</p>` : ""}
    <p>${E(tu(e.hostsFound ? "Se conectará a estas webs (encontradas en su código):" : "Se conectará a:"))}</p><div class="ex-hosts">${(e.hosts || []).map((h) => `<span>${E(h)}</span>`).join("")}</div>
    <div class="ex-warn">${icon("shield", 18)}<span>${E(tu("Las fuentes son de terceros. RE:OTAKU no controla su contenido."))}</span></div>
    <div class="ex-acts"><button class="btn white ex-yes" data-url="${E(url)}">${E(e.installedVersion ? tu("Actualizar") : tu("Añadir"))}</button><button class="ex-no">${E(tu("Cancelar"))}</button></div></div>`;

  const repoRow = (x) => `<button class="ex-ri${x.supported ? "" : " no"}" data-url="${E(x.manifestURI)}" ${x.supported ? "" : "disabled"}>${av(x)}<div><b>${E(x.name)}</b><span>${E(tu(KIND[x.type] || x.type || "?"))}${x.lang ? " · " + E(String(x.lang).toUpperCase()) : ""}${x.author ? " · " + E(x.author) : ""}</span>${x.supported ? (x.description ? `<small>${E(x.description)}</small>` : "") : `<small>${E(tu("Solo funciona en Seanime"))}</small>`}</div>${x.supported ? `<i>${E(tu("Ver"))}</i>` : ""}</button>`;

  async function renderSources(box, msg) {
    let list = []; try { list = await EXT.list(); } catch {}
    if (tab() !== "src") return;
    const rs = repos(), q = (box._q || "").toLowerCase().trim(), all = rs.flatMap((r) => r.items.map((x) => Object.assign({ repo: r.name }, x)));
    const hits = all.filter((x) => (box._all || x.supported) && (!q || (x.name + " " + x.author + " " + x.description + " " + x.lang).toLowerCase().includes(q))).slice(0, 80);
    box.innerHTML = `<div class="wrap page ex-page">${hero()}${tabs()}
      <form class="ex-add">${icon("link", 20)}<input type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="${E(tu("Enlace de una fuente o de una lista (.json)"))}" aria-label="${E(tu("Enlace de una fuente o de una lista (.json)"))}"><button class="btn white" type="submit">${E(tu("Revisar"))}</button></form>
      <div class="ex-prev">${msg || ""}</div>
      <h2 class="ex-h">${E(tu("Instaladas"))}<small>${list.length + 5}</small></h2>
      ${(() => {
        const reotaku_streamOn = LS.get("reotaku_streamBackup", true);
        const altSrcOn = LS.get("reotaku_altBackup", true);
        const esdubOn = LS.get("esdubBackup", true);
        const brdubOn = LS.get("brdubBackup", true);
        const rkMark = window.REOTAKU_MARK ? `<span class="ex-av ex-av-rk">${window.REOTAKU_MARK}</span>` : `<span class="ex-av">R</span>`;
        const axMark = `<span class="ex-av ex-av-ax"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 10-12h-7z"/></svg></span>`;
        const ktMark = `<span class="ex-av" style="background:linear-gradient(135deg,#ff6a00,#00d4ff);color:#090b10;font-weight:900">K</span>`;
        const esMark = `<span class="ex-av" style="background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font-weight:900">ES</span>`;
        const brMark = `<span class="ex-av" style="background:linear-gradient(135deg,#10b981,#facc15);color:#09140c;font-weight:900">BR</span>`;
        const privTag = `<em class="ex-badge">${E(tu("Privada · Solo app"))}</em>`;
        const builtinVideo = `
          <div class="ex-it ex-src">${rkMark}<div class="ex-mid"><b>RE:OTAKU TV${privTag}</b><span>${E(tu("Anime, Películas y Series · Multi-audio y 4K"))}</span></div><div class="ex-end"><button type="button" role="switch" class="ex-sw" aria-checked="true" disabled aria-label="RE:OTAKU TV"><i></i></button></div></div>
          <div class="ex-it ex-src${esdubOn ? "" : " off"}">${esMark}<div class="ex-mid"><b>Español Dub${privTag}</b><span>${E(tu("Anime en Español Latino y Castellano · Máximo bitrate"))}</span></div><div class="ex-end"><button type="button" role="switch" class="ex-sw ex-esdub-sw" aria-checked="${esdubOn}" aria-label="Español Dub"><i></i></button></div></div>
          <div class="ex-it ex-src${brdubOn ? "" : " off"}">${brMark}<div class="ex-mid"><b>Português (Brasil) Dub${privTag}</b><span>${E(tu("Anime en Portugués (Brasil) · Máximo bitrate"))}</span></div><div class="ex-end"><button type="button" role="switch" class="ex-sw ex-brdub-sw" aria-checked="${brdubOn}" aria-label="Português (Brasil) Dub"><i></i></button></div></div>
          <div class="ex-it ex-src${reotaku_streamOn ? "" : " off"}">${axMark}<div class="ex-mid"><b>reotaku_stream${privTag}</b><span>${E(tu("Servidor de respaldo para Anime"))}</span></div><div class="ex-end"><button type="button" role="switch" class="ex-sw ex-reotaku_stream-sw" aria-checked="${reotaku_streamOn}" aria-label="reotaku_stream (${E(tu("Respaldo"))})"><i></i></button></div></div>
          <div class="ex-it ex-src${altSrcOn ? "" : " off"}">${ktMark}<div class="ex-mid"><b>reotaku_alt${privTag}</b><span>${E(tu("Respaldo rápido de Anime (SUB/DUB + VTT)"))}</span></div><div class="ex-end"><button type="button" role="switch" class="ex-sw ex-altSrc-sw" aria-checked="${altSrcOn}" aria-label="reotaku_alt"><i></i></button></div></div>`;
        return `<div class="ex-list ex-group">${builtinVideo}${list.map(srcRow).join("")}</div>
          <form class="ex-addon-quick" style="margin-top:14px;padding:14px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;gap:9px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <b style="font-size:14.5px">${E(tu("Importar add-on de RE:OTAKU Add-on / Extensión"))}</b>
              <a href="#/fuentes/addons" style="font-size:12px;font-weight:700;color:#8cc4ff;text-decoration:none">${E(tu("Ver directorio"))} ›</a>
            </div>
            <span style="font-size:12.5px;color:rgba(255,255,255,.65);line-height:1.4">${E(tu("Pega un enlace manifest.json de RE:OTAKU Add-on (incluyendo fuentes 4K, AIOStreams o subtítulos). Las fuentes integradas de RE:OTAKU permanecen privadas."))}</span>
            <div style="display:flex;gap:8px">
              <input type="url" class="ex-sq-url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://…/manifest.json" style="flex:1;min-width:0;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.35);color:#fff;font-size:13.5px">
              <button type="submit" class="btn white sm" style="flex:none;height:40px;padding:0 16px;border-radius:12px;font-weight:700">${E(tu("Importar"))}</button>
            </div>
          </form>
          <p class="ex-foot">${E(tu("Las fuentes apagadas no se usan al buscar capítulos."))}</p>`;
      })()}
      <h2 class="ex-h">${E(tu("Explorar listas"))}<small>${rs.length || ""}</small></h2>
      ${rs.length ? `<div class="ex-repos">${rs.map((r, i) => `<span class="ex-rp">${icon("list", 16)}<b>${E(r.name)}</b><em>${r.items.filter((x) => x.supported).length}/${r.items.length}</em><button data-rr="${i}" aria-label="${E(tu("Quitar"))}">${icon("x", 14)}</button></span>`).join("")}</div>
        <label class="ex-search">${icon("search", 18)}<input type="search" value="${E(box._q || "")}" placeholder="${E(tu("Buscar en tus listas"))}" aria-label="${E(tu("Buscar en tus listas"))}"></label>
        <label class="ex-tg"><input type="checkbox" ${box._all ? "checked" : ""}> ${E(tu("Mostrar también las que no funcionan aquí"))}</label>
        <div class="ex-rl">${hits.length ? hits.map(repoRow).join("") : `<p class="ex-wait">${E(tu("Nada coincide."))}</p>`}</div>`
        : `<p class="ex-note">${E(tu("Pega el enlace de una lista de fuentes (un .json con varias) y quedará guardada aquí para buscar en ella."))}</p>`}
    </div>`;
    const form = box.querySelector(".ex-add"), inp = form.querySelector("input"), prev = box.querySelector(".ex-prev");
    const altSrcSw = box.querySelector(".ex-altSrc-sw");
    if (altSrcSw) altSrcSw.onclick = () => { const next = altSrcSw.getAttribute("aria-checked") !== "true"; LS.set("reotaku_altBackup", next); altSrcSw.setAttribute("aria-checked", String(next)); altSrcSw.closest(".ex-it")?.classList.toggle("off", !next); };
    const esdubSw = box.querySelector(".ex-esdub-sw");
    if (esdubSw) esdubSw.onclick = () => { const next = esdubSw.getAttribute("aria-checked") !== "true"; LS.set("esdubBackup", next); esdubSw.setAttribute("aria-checked", String(next)); esdubSw.closest(".ex-it")?.classList.toggle("off", !next); };
    const brdubSw = box.querySelector(".ex-brdub-sw");
    if (brdubSw) brdubSw.onclick = () => { const next = brdubSw.getAttribute("aria-checked") !== "true"; LS.set("brdubBackup", next); brdubSw.setAttribute("aria-checked", String(next)); brdubSw.closest(".ex-it")?.classList.toggle("off", !next); };
    const sqForm = box.querySelector(".ex-addon-quick");
    if (sqForm) sqForm.onsubmit = async (ev) => {
      ev.preventDefault();
      const uInp = sqForm.querySelector(".ex-sq-url");
      const rawUrl = String(uInp?.value || "").trim().replace(/^addon:\/\//i, "https://");
      if (!/^https?:\/\//i.test(rawUrl)) { prev.innerHTML = `<p class="ex-err">${E(errText("E_ADDON_URL"))}</p>`; return; }
      const btn = sqForm.querySelector("button[type=submit]");
      if (btn) btn.disabled = true;
      prev.innerHTML = `<p class="ex-wait">${E(tu("Importando add-on de RE:OTAKU Add-on…"))}</p>`;
      try {
        const a = await EXT.addons.add(rawUrl);
        LS.set("addonsOn", true);
        uInp.value = "";
        renderSources(box, `<p class="ex-ok">${E(tu("Addon añadido:"))} ${E(a.name)}</p>`);
      } catch (err) {
        if (btn) btn.disabled = false;
        prev.innerHTML = `<p class="ex-err">${E(errText(err))}</p>`;
      }
    };
    const preview = async (url) => {
      prev.innerHTML = `<p class="ex-wait">${E(tu("Leyendo la fuente…"))}</p>`; prev.scrollIntoView({ block: "nearest", behavior: "smooth" });
      try {
        const e = await EXT.preview(url);
        if (e.repo) {
          const name = (() => { try { const u = new URL(e.url); return u.pathname.split("/").filter(Boolean).slice(0, 2).join("/") || u.host; } catch { return "lista"; } })();
          LS.set("extRepos", [{ url: e.url, name, items: e.items, at: Date.now() }].concat(repos().filter((r) => r.url !== e.url)).slice(0, 12));
          inp.value = ""; renderSources(box, `<p class="ex-ok">${E(tu("Lista guardada:"))} ${e.items.filter((x) => x.supported).length} ${E(tu("fuentes que funcionan aquí."))}</p>`); return;
        }
        prev.innerHTML = card(e, url);
        prev.querySelector(".ex-no").onclick = () => { prev.innerHTML = ""; };
        prev.querySelector(".ex-yes").onclick = async (ev) => { ev.target.disabled = true; try { await EXT.install(url); inp.value = ""; renderSources(box, `<p class="ex-ok">${E(tu("Fuente añadida."))}</p>`); } catch (err) { prev.innerHTML = `<p class="ex-err">${E(errText(err))}</p>`; } };
      } catch (err) {
        if (/^E_ADDON/.test(err.message)) { box._addonUrl = url; location.hash = "#/fuentes/addons"; return; }
        prev.innerHTML = `<p class="ex-err">${E(errText(err))}</p>${/E_(TOO_BIG|NOT_JSON|MIHON|TYPE)/.test(err.message) ? `<a class="ex-more" href="#/fuentes/ayuda">${E(tu("¿Qué enlaces funcionan?"))}</a>` : ""}`;
      }
    };
    form.onsubmit = (ev) => { ev.preventDefault(); inp.blur(); const url = inp.value.trim(); if (!/^(https?|addon):\/\//i.test(url)) { prev.innerHTML = `<p class="ex-err">${E(errText("E_URL"))}</p>`; return; } preview(url); };
    box.querySelectorAll(".ex-rm").forEach((b) => (b.onclick = async () => { b.disabled = true; await EXT.remove(b.dataset.id).catch(() => {}); renderSources(box); }));
    box.querySelectorAll(".ex-sw").forEach((b) => (b.onclick = () => {
      if (b.disabled) return;
      const on = b.getAttribute("aria-checked") !== "true";
      b.setAttribute("aria-checked", on);
      b.closest(".ex-src").classList.toggle("off", !on);
      if (b.classList.contains("ex-reotaku_stream-sw")) { LS.set("reotaku_streamBackup", on); return; }
      EXT.setOff(b.dataset.sw, !on);
    }));
    box.querySelectorAll("[data-rr]").forEach((b) => (b.onclick = () => { const r = repos(); r.splice(+b.dataset.rr, 1); LS.set("extRepos", r); renderSources(box); }));
    box.querySelectorAll(".ex-ri:not(.no)").forEach((b) => (b.onclick = () => preview(b.dataset.url)));
    const s = box.querySelector(".ex-search input");
    if (s) { let t = 0; s.oninput = () => { clearTimeout(t); t = setTimeout(() => { box._q = s.value; const at = s.selectionStart; renderSources(box).then(() => { const n2 = box.querySelector(".ex-search input"); if (n2) { n2.focus(); n2.setSelectionRange(at, at); } }); }, 160); }; }
    const tg = box.querySelector(".ex-tg input"); if (tg) tg.onchange = () => { box._all = tg.checked; renderSources(box); };
  }

  // RE:OTAKU Add-on's own published addon collection (fetched on the phone, kept a day); only addons that bring videos or subtitles
  let dirCache = null;
  const directory = async () => {
    const kept = LS.get("addonDir", null); if (kept && Date.now() - kept.at < 864e5) return kept.items;
    if (!dirCache) dirCache = EXT.addons.directory().then((list) => {
      const items = (Array.isArray(list) ? list : []).map((x) => { const m = x.manifest || {}, res = (m.resources || []).map((r) => (typeof r === "string" ? r : r && r.name)); return { url: x.transportUrl, name: m.name, description: m.description || "", logo: m.logo || "", res, types: m.types || [], needsSetup: !!(m.behaviorHints && m.behaviorHints.configurationRequired) }; })
        .filter((a) => a.url && /^https:\/\//.test(a.url) && a.res.some((r) => r === "stream" || r === "subtitles"));
      LS.set("addonDir", { at: Date.now(), items }); return items;
    }).catch((e) => { dirCache = null; throw e; });
    return dirCache;
  };
  const RES = { stream: "Vídeos", subtitles: "Subtítulos", catalog: "Catálogos" };
  async function renderAddons(box, msg) {
    let list = []; try { list = await EXT.addons.list(); } catch {}
    if (tab() !== "addons") return;
    const have = new Set(list.map((a) => a.name));
    const first = LS.get("addonFirst", false), on = LS.get("addonsOn", false);
    box.innerHTML = `<div class="wrap page ex-page">${hero()}${tabs()}
      <label class="ex-switch"><span><b>${E(tu("Usar add-ons"))}</b><small>${E(tu("Desactivado: solo la fuente de RE:OTAKU, la más rápida. Activado: tus add-ons añaden vídeos y subtítulos."))}</small></span><input type="checkbox" role="switch" ${on ? "checked" : ""}><i></i></label>
      <h2 class="ex-h">${E(tu("Tus addons"))}<small>${list.length || ""}</small></h2>
      ${list.length ? `<div class="ex-list">${list.map((a) => `<div class="ex-it">${av(a)}<div><b>${E(a.name)}</b><span>${(a.resources || ["stream"]).filter((r) => RES[r]).map((r) => E(tu(RES[r]))).join(" · ")}${a.version ? " · v" + E(a.version) : ""}</span><small>${E(a.host)}</small></div><button class="ex-rm" data-key="${E(a.key)}">${E(tu("Quitar"))}</button></div>`).join("")}</div>
        <label class="ex-tg ex-first"><input type="checkbox" ${first ? "checked" : ""}> ${E(tu("Usar mis addons primero al reproducir"))}</label>`
        : `<div class="ex-empty">${icon("box", 30)}<span>${E(tu("Añade un addon y sus vídeos y subtítulos aparecerán en el reproductor de cada episodio."))}</span></div>`}
      <h2 class="ex-h">${E(tu("Añadir por enlace"))}</h2>
      <form class="ex-add">${icon("link", 20)}<input type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://…/manifest.json" aria-label="${E(tu("Enlace del manifiesto del addon"))}" value="${E(box._addonUrl || "")}"><button class="btn white" type="submit">${E(tu("Añadir"))}</button></form>
      <p class="ex-note">${E(tu("Para AIOStreams y otros addons que se configuran: configúralo en su web, copia tu enlace del manifiesto y pégalo aquí."))}</p>
      <div class="ex-prev">${msg || ""}</div>
      <h2 class="ex-h">${E(tu("Buscar addons"))}</h2>
      <label class="ex-search">${icon("search", 18)}<input type="search" value="${E(box._dq || "")}" placeholder="${E(tu("Buscar por nombre: subtítulos, YouTube…"))}" aria-label="${E(tu("Buscar addons"))}"></label>
      <div class="ex-rl ex-dir"><p class="ex-wait">${E(tu("Cargando el directorio…"))}</p></div>
      <div class="ex-warn">${icon("shield", 18)}<span>${E(tu("Tu enlace suele incluir tu configuración (y tus cuentas de servicios). Se guarda solo en este dispositivo y solo se envía a ese addon."))}</span></div>
    </div>`;
    box._addonUrl = "";
    const form = box.querySelector(".ex-add"), inp = form.querySelector("input"), prev = box.querySelector(".ex-prev");
    const add = async (url, btn) => {
      if (btn) btn.disabled = true; prev.innerHTML = `<p class="ex-wait">${E(tu("Leyendo el addon…"))}</p>`;
      try { const a = await EXT.addons.add(url); renderAddons(box, `<p class="ex-ok">${E(tu("Addon añadido:"))} ${E(a.name)}</p>`); }
      catch (err) { if (btn) btn.disabled = false; prev.innerHTML = `<p class="ex-err">${E(errText(err))}</p>`; prev.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    };
    form.onsubmit = (ev) => { ev.preventDefault(); inp.blur(); const url = inp.value.trim(); if (url) add(url); };
    box.querySelectorAll(".ex-rm").forEach((b) => (b.onclick = async () => { b.disabled = true; await EXT.addons.remove(b.dataset.key).catch(() => {}); renderAddons(box); }));
    const ft = box.querySelector(".ex-first input"); if (ft) ft.onchange = () => LS.set("addonFirst", ft.checked);
    const sw = box.querySelector(".ex-switch input"); sw.onchange = () => LS.set("addonsOn", sw.checked);
    const dirBox = box.querySelector(".ex-dir"), q = box.querySelector(".ex-search input");
    const draw = (items) => {
      const k = (box._dq || "").toLowerCase().trim();
      const hits = items.filter((a) => !k || (a.name + " " + a.description).toLowerCase().includes(k)).slice(0, 60);
      dirBox.innerHTML = hits.length ? hits.map((a, i) => `<div class="ex-ri ex-da">${av({ name: a.name, logo: a.logo })}<div><b>${E(a.name)}</b><span>${a.res.filter((r) => RES[r]).map((r) => E(tu(RES[r]))).join(" · ")}</span>${a.description ? `<small>${E(a.description)}</small>` : ""}</div>${have.has(a.name) ? `<i class="ex-on">${E(tu("Añadido"))}</i>` : a.needsSetup ? `<i class="ex-cfg">${E(tu("Necesita configuración"))}</i>` : `<button class="ex-get" data-i="${i}">${E(tu("Añadir"))}</button>`}</div>`).join("") : `<p class="ex-wait">${E(tu("Nada coincide."))}</p>`;
      dirBox.querySelectorAll(".ex-get").forEach((b) => (b.onclick = () => add(hits[+b.dataset.i].url, b)));
    };
    directory().then((items) => { if (!dirBox.isConnected) return; draw(items); let t = 0; q.oninput = () => { clearTimeout(t); t = setTimeout(() => { box._dq = q.value; draw(items); }, 120); }; },
      () => { if (dirBox.isConnected) dirBox.innerHTML = `<p class="ex-wait">${E(tu("No se pudo cargar el directorio. Puedes añadir addons por enlace."))}</p>`; });
  }

  function renderHelp(box) {
    const li = (xs) => `<ul>${xs.map((x) => `<li>${E(tu(x))}</li>`).join("")}</ul>`;
    box.innerHTML = `<div class="wrap page ex-page">${hero()}${tabs()}
      <section class="ex-help">
        <h2>${icon("help", 20)}${E(tu("Qué enlaces funcionan"))}</h2>
        ${li(["Fuentes de manga y de anime en formato Seanime: un archivo .json (el manifiesto) que apunta a su código en JavaScript o TypeScript.", "Listas de fuentes: un .json con varias fuentes dentro. Se guardan en Explorar listas para buscar en ellas.", "Addons de vídeo compatibles con RE:OTAKU Add-on, como AIOStreams: su enlace termina en /manifest.json. Van en la pestaña Addons."])}
        <h2>${icon("x", 20)}${E(tu("Qué enlaces no funcionan"))}</h2>
        ${li(["Repositorios de Mihon, Tachiyomi, Aniyomi o Cloudstream: sus fuentes son apps de Android y no se pueden ejecutar aquí.", "Plugins y fuentes de catálogo de Seanime: cambian la app de Seanime, no traen capítulos ni episodios.", "La página web de GitHub de una fuente. La app ya convierte esos enlaces, pero lo más seguro es abrir el archivo, pulsar Raw y copiar ese enlace."])}
        <h2>${icon("link", 20)}${E(tu("Cómo añadir una fuente"))}</h2>
        ${li(["Copia el enlace del archivo .json de la fuente (o de una lista).", "Pégalo en Fuentes y pulsa Revisar.", "Mira su nombre, su autor y las webs a las que se conectará, y pulsa Añadir.", "Las fuentes de manga aparecen en cada manga, en Capítulos. Las de vídeo, en Más fuentes de cada episodio."])}
        <h2>${icon("shield", 20)}${E(tu("Privacidad"))}</h2>
        ${li(["Cada fuente funciona en una página aislada, sin acceso a tu cuenta, tu biblioteca ni tus cookies.", "Solo puede conectarse a las webs que declara o que aparecen en su código, y lo ves antes de añadirla.", "WeebCentral viene incluido para leer manga; el resto de fuentes las eliges tú."])}
      </section></div>`;
  }

  const mine = () => /^#\/fuentes(\/(addons|ayuda))?\/?$/.test(location.hash);
  const render = (msg) => { const box = app(); if (!box || !mine()) return; root.classList.add("ex-on"); const t = tab(); if (t === "addons") renderAddons(box, msg); else if (t === "ayuda") renderHelp(box); else renderSources(box, msg); };
  addEventListener("hashchange", () => { if (mine()) setTimeout(() => render(), 0); else root.classList.remove("ex-on"); });
  if (mine()) setTimeout(() => render(), 60);

  /* ---------- "More sources" on an episode: every addon at once ---------- */
  const zip = new Map();
  const ids = (al) => { if (!zip.has(al)) zip.set(al, fetch("https://api.ani.zip/mappings?anilist_id=" + al, { signal: AbortSignal.timeout(9000) }).then((r) => (r.ok ? r.json() : null)).catch(() => (zip.delete(al), null))); return zip.get(al); };
  const fmtSize = (b) => (b > 1e9 ? (b / 1073741824).toFixed(1) + " GB" : b > 1e6 ? Math.round(b / 1048576) + " MB" : "");
  const playable = (s) => !!(s.url && /^https?:\/\//i.test(s.url) && !s.infoHash && !(s.behaviorHints && s.behaviorHints.proxyHeaders));
  EXT.addons.lookup = (al, ep) => streamsFor(al, ep);
  EXT.addons.ids = (al) => ids(al);
  EXT.addons.playable = (s) => playable(s);
  async function streamsFor(al, ep, opts = {}) {
    const rawId = String(al || "");
    const asks = [];
    if (/^catalog:(movie|tv):(\d+)/.test(rawId)) {
      const m = /^catalog:(movie|tv):(\d+)/.exec(rawId);
      const kind = m[1] === "tv" ? "series" : "movie";
      try {
        const d = await window.REOTAKU_MEDIA?.detail?.(rawId);
        const imdb = d && (d.imdbId || d.imdb_id || (d.external_ids && d.external_ids.imdb_id));
        if (imdb && /^tt\d+/.test(imdb)) {
          const sn = Number(opts.season || new URLSearchParams(location.hash.split("?")[1] || "").get("s") || 1) || 1;
          asks.push(kind === "movie" ? ["movie", imdb] : ["series", `${imdb}:${sn}:${ep || 1}`]);
        }
      } catch {}
    } else if (/^\d+$/.test(rawId)) {
      const z = await ids(rawId), mp = (z && z.mappings) || {}, e = z && z.episodes && z.episodes[String(ep)], movie = mp.type === "MOVIE" || (z && z.episodeCount === 1 && !e);
      if (mp.kitsu_id) asks.push(["series", "kitsu:" + mp.kitsu_id + (movie ? "" : ":" + ep)]);
      if (mp.imdb_id) asks.push(movie ? ["movie", mp.imdb_id] : e && e.seasonNumber != null && e.episodeNumber != null ? ["series", `${mp.imdb_id}:${e.seasonNumber}:${e.episodeNumber}`] : null);
      if (mp.mal_id) asks.push(["series", "mal:" + mp.mal_id + (movie ? "" : ":" + ep)]);
    }
    const res = await Promise.all(asks.filter(Boolean).map(([k, i]) => EXT.addons.streams(k, i).catch(() => [])));
    const by = new Map(), seen = new Set();
    res.flat().forEach((g) => { const row = by.get(g.key) || { addon: g.addon, streams: [], error: g.error }; (g.streams || []).forEach((s) => { const k = s.url || s.infoHash + ":" + s.fileIdx; if (k && !seen.has(k)) { seen.add(k); row.streams.push(s); } }); if (g.streams) row.error = null; by.set(g.key, row); });
    return [...by.values()];
  }
  const close = () => { const o = document.querySelector(".ad-sheet"); if (o) { const v = o.querySelector("video"); if (v) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch {} } if (o._hls) o._hls.destroy(); o.remove(); } root.classList.remove("ad-open"); if (window.__adClose === close) window.__adClose = null; };
  const sheetStreams = async (al, ep, title, lang) => {
    const groups = LS.get("addonsOn", false) ? await streamsFor(al, ep).catch(() => []) : [];
    const isAnime = /^\d+$/.test(String(al || ""));
    const builtInGroup = {
      addon: tu("Servidores integrados (Privados)"),
      streams: [
        { name: "RE:OTAKU TV (" + tu("Principal · Multi-audio") + ")", title: tu("Fuente principal directa"), _provider: "catalog", url: "https://reotaku.com/built-in/catalog" },
        ...(isAnime && LS.get("esdubBackup", true) ? [{ name: "Español Dub (Latino / Castellano)", title: tu("Doblaje en Español · Máximo bitrate HLS"), _provider: "esdub", url: "https://reotaku.com/built-in/esdub" }] : []),
        ...(isAnime && LS.get("brdubBackup", true) ? [{ name: "Português (Brasil) Dub", title: tu("Doblaje en Portugués (Brasil) · Máximo bitrate HLS"), _provider: "brdub", url: "https://reotaku.com/built-in/brdub" }] : []),
        ...(isAnime && LS.get("reotaku_streamBackup", true) ? [{ name: "reotaku_stream (" + tu("Servidor de respaldo") + ")", title: tu("Respaldo de anime (sub/dub)"), _provider: "reotaku_stream", url: "https://reotaku.com/built-in/reotaku_stream" }] : []),
        ...(isAnime && LS.get("reotaku_altBackup", true) ? [{ name: "reotaku_alt (MegaPlay)", title: tu("Respaldo rápido de Anime (SUB/DUB + VTT)"), _provider: "reotaku_alt", url: "https://reotaku.com/built-in/reotaku_alt" }] : []),
      ],
    };
    const extGroups = [];
    if (isAnime) {
      try {
        const installed = (await EXT.list()).filter((x) => x.enabled !== false && x.type === "onlinestream-provider");
        await Promise.all(installed.slice(0, 4).map(async (ext) => {
          try {
            const hits = await EXT.call(ext.id, "search", { query: title, dub: lang === "dub" });
            const first = Array.isArray(hits) && hits[0];
            if (!first || !first.id) return;
            const eps = await EXT.call(ext.id, "findEpisodes", first.id);
            const matchEp = Array.isArray(eps) && (eps.find((e) => Number(e.number) === Number(ep)) || eps[ep - 1]);
            if (!matchEp) return;
            const srv = await EXT.call(ext.id, "findEpisodeServer", matchEp, "default");
            const srcs = (srv && Array.isArray(srv.videoSources) ? srv.videoSources : []).filter((vs) => vs && /^https?:\/\//i.test(vs.url || ""));
            if (srcs.length) {
              extGroups.push({
                addon: ext.name || ext.id,
                streams: srcs.map((vs) => ({ name: `${ext.name || ext.id} · ${vs.quality || "Auto"}`, title: srv.server || "Extension", url: vs.url })),
              });
            }
          } catch {}
        }));
      } catch {}
    }
    return [builtInGroup, ...extGroups, ...groups];
  };
  function sheet(title, ep, al) {
    close(); root.classList.add("ad-open");
    const o = document.createElement("div"); o.className = "ad-sheet"; o.innerHTML = `<div class="ad-back"></div><div class="ad-box" role="dialog" aria-label="${E(tu("Más fuentes"))}"><header><div><b>${E(tu("Más fuentes"))}</b><span>${E(title)} · ${E(tu("Episodio"))} ${E(ep)}</span></div><button class="ad-x" aria-label="${E(tu("Cerrar"))}">${icon("x", 20)}</button></header><div class="ad-body"><p class="ex-wait">${E(tu("Preguntando a tus addons…"))}</p></div></div>`;
    document.body.appendChild(o); window.__adClose = close;
    o.querySelector(".ad-back").onclick = close; o.querySelector(".ad-x").onclick = close;
    const body = o.querySelector(".ad-body");
    sheetStreams(al, ep, title).then((groups) => {
      if (!o.isConnected) return;
      const total = groups.reduce((a, g) => a + g.streams.length, 0);
      if (!total) { body.innerHTML = `<p class="ex-wait">${E(tu("Tus addons no tienen este episodio."))}</p>${groups.filter((g) => g.error).map((g) => `<p class="ex-err">${E(g.addon)}: ${E(g.error)}</p>`).join("")}`; return; }
      body.innerHTML = groups.filter((g) => g.streams.length).map((g, gi) => `<h3>${E(g.addon)}<small>${g.streams.length}</small></h3>` + g.streams.map((s, i) => {
        const bh = s.behaviorHints || {}, lines = String(s.title || s.description || bh.filename || "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 3), ok = !!(s._provider || playable(s));
        return `<button class="ad-st${ok ? "" : " no"}" data-g="${gi}" data-i="${i}" ${ok ? "" : "disabled"}><b>${E(String(s.name || g.addon).replace(/\n/g, " · "))}</b>${lines.map((l) => `<span>${E(l)}</span>`).join("")}<em>${ok ? E(tu("Reproducir")) : s.infoHash ? E(tu("Torrent: no compatible")) : E(tu("No compatible"))}${bh.videoSize ? " · " + fmtSize(bh.videoSize) : ""}</em></button>`;
      }).join("")).join("");
      const flat = groups.filter((g) => g.streams.length);
      body.querySelectorAll(".ad-st:not(.no)").forEach((b) => (b.onclick = () => useInPlayer(al, ep, flat[+b.dataset.g].streams[+b.dataset.i], flat[+b.dataset.g].addon)));
    }, () => { if (o.isConnected) body.innerHTML = `<p class="ex-err">${E(tu("No se pudo preguntar a tus addons."))}</p>`; });
  }
  // the chosen stream goes into the episode's real player (full controls, subtitles, progress), not a preview
  function useInPlayer(al, ep, stream, addon) {
    close();
    if (stream && stream._provider) {
      window.__rpProviderOverride = { anime: +al, episode: +ep, provider: stream._provider, at: Date.now() };
      delete window.__rpForce;
    } else {
      delete window.__rpProviderOverride;
      window.__rpForce = { anime: +al, episode: +ep, stream, addon, at: Date.now() };
    }
    const lang = /\/dub(\?|$)/.test(location.hash) ? "dub" : "sub";
    if (typeof window.pageWatch === "function") window.pageWatch(+al, +ep, lang); else if (typeof window.route === "function") window.route();
  }
  // the button, on episode pages (shows built-in REOTAKU / reotaku_stream backup + any installed addons)
  const place = async () => {
    const m = /^#\/watch\/([^/]+)\/(\d+)/.exec(location.hash); const old = document.querySelector(".ad-btn");
    if (!m) { if (old) old.remove(); close(); return; }
    const host = document.querySelector("#app .wctrl106");
    if (!host || (old && old.dataset.k === m[1] + "/" + m[2] && host.contains(old))) return;
    if (old) old.remove();
    const b = document.createElement("button"); b.type = "button"; b.className = "wc106 ad-btn"; b.dataset.k = m[1] + "/" + m[2]; b.innerHTML = `${icon("plug", 15)} <span>${E(tu("Más fuentes"))}</span>`;
    b.onclick = () => { const c = /^#\/watch\/([^/]+)\/(\d+)/.exec(location.hash) || m; const rawId = decodeURIComponent(c[1]); const t = (document.querySelector('#app a[href^="#/title/"]') || document.querySelector("#app h1") || {}).textContent || ""; sheet(t.trim(), +c[2], /^\d+$/.test(rawId) ? +rawId : rawId); const o = document.querySelector(".ad-sheet"); if (o) { o._t = t.trim(); o._ep = +c[2]; o._al = rawId; } };
    host.prepend(b);
  };
  let pt = 0; const queue = () => { clearTimeout(pt); pt = setTimeout(place, 320); };
  addEventListener("hashchange", () => { close(); queue(); });
  // placed in the same frame the chip row is built (glOnChange runs before paint), so it never slides the row over
  if (window.glOnChange) window.glOnChange(() => { if (/^#\/watch\//.test(location.hash) && !document.querySelector(".ad-btn")) { if (document.querySelector("#app .wctrl106")) place(); else queue(); } });
  queue();

  /* ---------- addons inside the episode player (v104 rpSource → window.rpSourceHook) ----------
     1. a stream picked in "More sources" for this episode plays first;
     2. "Use my addons first": the best addon stream, built-in if none;
     3. otherwise the built-in source, and the addons when it has nothing.
     Every addon with subtitles adds its tracks to the player's own CC list. */
  window.__rpDirect = window.__rpDirect || new Set();
  const LANG3 = { eng: "en", spa: "es", por: "pt", pob: "pt", fre: "fr", fra: "fr", ita: "it", ger: "de", deu: "de", jpn: "ja", ara: "ar", rus: "ru", chi: "zh", zho: "zh", kor: "ko", pol: "pl", tur: "tr", ind: "id", vie: "vi", tha: "th", hin: "hi", dut: "nl", nld: "nl", swe: "sv", nor: "no", dan: "da", fin: "fi", gre: "el", ell: "el", heb: "he", hun: "hu", cze: "cs", ces: "cs", rum: "ro", ron: "ro", ukr: "uk", may: "ms", msa: "ms" };
  const langOf = (x) => { const v = String(x || "").toLowerCase().trim(); if (LANG3[v]) return LANG3[v]; if (/^[a-z]{2}$/.test(v)) return v; const m = /^([a-z]{2})[-_]/.exec(v); return m ? m[1] : ""; };
  const score = (s, lang) => {
    const t = ((s.name || "") + " " + (s.title || "") + " " + (s.description || "") + " " + ((s.behaviorHints || {}).filename || "")).toLowerCase();
    let n = 0;
    if (/2160|4k|uhd/.test(t)) n += 7; else if (/1080/.test(t)) n += 5; else if (/720/.test(t)) n += 3; else if (/480/.test(t)) n += 1;
    if (/\.m3u8|hls/.test(t + s.url)) n += 2; if (/\.mp4/.test(t + s.url)) n += 2; if (/av1|10.?bit/.test(t)) n -= 1;
    if ((s.behaviorHints || {}).cached) n += 2;
    if (lang === "dub" && /dub|eng(lish)?[ .-]?audio|dual/.test(t)) n += 4; if (lang !== "dub" && /\bsub|multi.?sub|jap|jpn/.test(t)) n += 1;
    return n;
  };
  const asSource = (stream, subs, lang, addon) => {
    const hls = /\.m3u8(\?|$)/i.test(stream.url);
    if (!hls) window.__rpDirect.add(stream.url);
    return { version: 1, kind: "hls", url: stream.url, subtitles: subs || [], audio: lang === "dub" ? "dub" : "sub", addon: addon || "" };
  };
  const subsFor = async (al, ep) => {
    let list = []; try { if (!(await EXT.addons.list()).some((a) => (a.resources || []).includes("subtitles"))) return []; } catch { return []; }
    const z = await EXT.addons.ids(al).catch(() => null), mp = (z && z.mappings) || {}, e = z && z.episodes && z.episodes[String(ep)];
    const asks = [];
    if (mp.kitsu_id) asks.push(["series", "kitsu:" + mp.kitsu_id + ":" + ep]);
    if (mp.imdb_id && e && e.seasonNumber != null) asks.push(["series", `${mp.imdb_id}:${e.seasonNumber}:${e.episodeNumber}`]);
    const res = await Promise.all(asks.map(([k, i]) => EXT.addons.subs(k, i).catch(() => [])));
    const ui = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es", seen = new Set();
    for (const s of res.flat()) { const lang = langOf(s.lang); if (!lang || !/^https:\/\//.test(s.url || "") || seen.has(s.url)) continue; seen.add(s.url); list.push({ lang, label: (s.addon ? s.addon + " · " : "") + lang.toUpperCase(), url: s.url }); }
    list.sort((a, b) => (b.lang === ui) - (a.lang === ui) || (b.lang === "en") - (a.lang === "en"));
    const per = {}; return list.filter((x) => (per[x.lang] = (per[x.lang] || 0) + 1) <= 2).slice(0, 16);
  };
  const best = async (al, ep, lang) => {
    const groups = await EXT.addons.lookup(al, ep).catch(() => []);
    const all = groups.flatMap((g) => g.streams.filter(EXT.addons.playable).map((s) => [s, g.addon]));
    all.sort((a, b) => score(b[0], lang) - score(a[0], lang));
    return all[0] || null;
  };
  const withTimeout = (p, ms, v) => Promise.race([p, new Promise((r) => setTimeout(() => r(v), ms))]);
  const baseHook = (o, signal, refresh, builtIn) => (!LS.get("addonsOn", false) ? builtIn(o, signal, refresh) /* default: the built-in source, untouched (it may be null) */ : (async () => {
    const al = +o.anime, ep = +(o.episode || 1), lang = o.lang === "dub" ? "dub" : "sub";
    let has = false; try { has = (await EXT.addons.list()).length > 0; } catch {}
    if (!has) return builtIn(o, signal, refresh);
    const subsP = withTimeout(subsFor(al, ep).catch(() => []), 1500, []);   // never hold the video back for subtitles
    const ov = window.__rpProviderOverride;
    if (ov && ov.anime === al && ov.episode === ep && Date.now() - ov.at < 600000) return builtIn(o, signal, refresh);
    const f = window.__rpForce;
    if (f && f.anime === al && f.episode === ep && Date.now() - f.at < 600000) return asSource(f.stream, await subsP, lang, f.addon);
    if (LS.get("addonFirst", false)) {
      const b = await withTimeout(best(al, ep, lang), 8000, null);
      if (b) return asSource(b[0], await subsP, lang, b[1]);
      return builtIn(o, signal, refresh);
    }
    const own = await builtIn(o, signal, refresh);
    if (own) { const extra = await subsP; if (extra.length) own.subtitles = (own.subtitles || []).concat(extra); return own; }
    const b = await withTimeout(best(al, ep, lang), 8000, null);
    return b ? asSource(b[0], await subsP, lang, b[1]) : null;
  })());

  /* ---------- dub in another language: onlinestream-provider extensions ----------
     Only when the viewer asked for DUB and chose a dub language other than English (Settings › Playback).
     Each installed provider is asked search → findEpisodes → findEpisodeServer; its answer is validated into the
     same source contract the built-in source uses, plus optional audioLang / audioTracks[]. Anything that fails
     validation is dropped, so a bad provider can never break playback: the normal chain runs next. */
  const https = (u) => typeof u === "string" && /^https:\/\/[^\s]+$/i.test(u) && u.length < 2048;
  const titles = new Map(), eps = new Map();
  const titleOf = (al) => titles.get(al) || (titles.set(al, fetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: "query($id:Int){Media(id:$id,type:ANIME){title{romaji english}seasonYear}}", variables: { id: al } }), signal: AbortSignal.timeout(7000) }).then((r) => r.json()).then((j) => { const m = j.data && j.data.Media; return m ? { query: m.title.english || m.title.romaji, alt: m.title.romaji, year: m.seasonYear } : null; }).catch(() => { titles.delete(al); return null; })), titles.get(al));
  // provider answer → contract. Returns null when it is not a safe, playable HLS stream.
  const fromProvider = (r, audio, name) => {
    const v = r && (Array.isArray(r.videoSources) ? r.videoSources.find((x) => x && /m3u8|hls/i.test((x.type || "") + x.url)) : r);
    const url = v && (v.url || (v.sources && v.sources[0] && v.sources[0].url));
    if (!https(url)) return null;
    // headers (Referer/Origin) need the native relay (/api/hls); until it accepts extension streams, skip them
    const h = (r && r.headers) || (v && v.headers);
    if (h && Object.keys(h).length) { console.warn("[provider] needs relay, skipped:", name); return null; }
    const subs = [], seen = new Set();
    for (const s of ((v && v.subtitles) || (r && r.subtitles) || []).slice(0, 24)) {
      const lang = langOf(s.language || s.lang || s.label), u = s.url;
      if (!lang || !https(u) || seen.has(lang + u)) continue; seen.add(lang + u);
      subs.push({ lang, label: String(s.label || s.language || lang).slice(0, 40), url: u, mimeType: "text/vtt" });
    }
    const tracks = [];
    for (const a of ((r && r.audioTracks) || []).slice(0, 8)) { const lang = langOf(a.lang || a.language || a.name); if (lang && https(a.url)) tracks.push({ lang, name: String(a.name || lang).slice(0, 40), url: a.url }); }
    return { version: 1, kind: "hls", url, subtitles: subs.slice(0, 16), audio: "dub", audioLang: audio, audioTracks: tracks, provider: String(name).slice(0, 40), addon: String(name).slice(0, 40), intro: null, outro: null };
  };
  const askProvider = async (ext, al, ep, audio, meta) => {
    const hit = (await EXT.call(ext.id, "search", { query: meta.query, dub: true, year: meta.year, anilistId: al, audio }))[0];
    if (!hit || !hit.id) return null;
    const key = ext.id + ":" + hit.id, list = await (eps.get(key) || (eps.set(key, EXT.call(ext.id, "findEpisodes", hit.id).catch((e) => { eps.delete(key); throw e; })), eps.get(key)));
    const e = (list || []).find((x) => +x.number === ep);
    return e ? fromProvider(await EXT.call(ext.id, "findEpisodeServer", e, "default"), audio, ext.name || ext.id) : null;
  };
  const providerStream = async (al, ep, audio) => {
    const list = await EXT.of("onlinestream-provider").catch(() => []);
    if (!list.length) return null;
    const meta = await titleOf(al).catch(() => null);
    if (!meta) return null;
    const answers = await Promise.all(list.slice(0, 4).map((x) => withTimeout(askProvider(x, al, ep, audio, meta).catch(() => null), 7000, null)));
    return answers.find(Boolean) || null;
  };
  window.rpSourceHook = async (o, signal, refresh, builtIn) => {
    let audio = "en"; try { audio = GL.get("dubLang") || "en"; } catch {}
    if (o.lang === "dub" && audio !== "en" && !signal?.aborted) {
      const s = await providerStream(+o.anime, +(o.episode || 1), audio).catch(() => null);
      if (s) return s;
    }
    return baseHook(o, signal, refresh, builtIn);
  };

  // Android Back closes the sheet first
  const backWas = window.__appBack;
  window.__appBack = function () { if (document.querySelector(".ad-sheet")) { close(); return true; } return typeof backWas === "function" ? backWas.apply(this, arguments) : false; };
})();
