/* RE:OTAKU pages: header drawer, Ajustes as a grouped list, character / actor / AniList / MyAnimeList pop-ups. Last script. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const E = (s) => esc(String(s ?? ""));
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    chat: '<path d="M12 4.5c4.9 0 8.5 3.1 8.5 7s-3.6 7-8.5 7c-1 0-2-.1-2.9-.4L4.5 20l1.2-3.6c-1.4-1.3-2.2-3-2.2-4.9 0-3.9 3.6-7 8.5-7z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
    arrow: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>', dots: '<circle cx="5.5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="18.5" cy="12" r="1.5" fill="currentColor"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M19.4 14.6a1.6 1.6 0 0 0 .32 1.77l.05.05a2 2 0 1 1-2.8 2.8l-.06-.05a1.6 1.6 0 0 0-2.72 1.14V20.5a2 2 0 1 1-4 0v-.09a1.6 1.6 0 0 0-2.74-1.12l-.05.05a2 2 0 1 1-2.8-2.8l.05-.06a1.6 1.6 0 0 0-1.14-2.72H3.5a2 2 0 1 1 0-4h.09a1.6 1.6 0 0 0 1.12-2.74l-.05-.05a2 2 0 1 1 2.8-2.8l.06.05a1.6 1.6 0 0 0 1.77.32h.08a1.6 1.6 0 0 0 .97-1.46V3.5a2 2 0 1 1 4 0v.09a1.6 1.6 0 0 0 2.72 1.12l.05-.05a2 2 0 1 1 2.8 2.8l-.05.06a1.6 1.6 0 0 0-.32 1.77v.08a1.6 1.6 0 0 0 1.46.97h.14a2 2 0 1 1 0 4h-.09a1.6 1.6 0 0 0-1.46.97z"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>', cc: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M10.4 10.4a2.2 2.2 0 1 0 0 3.2M16.6 10.4a2.2 2.2 0 1 0 0 3.2"/>', down: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    look: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>', home: '<path d="M4 11 12 4.5 20 11v8.5h-5.5V14h-5v5.5H4z"/>', globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z"/>',
    bell: '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>', heart: '<path d="M12 19.5S4.5 15 4.5 9.7A4 4 0 0 1 12 7.8a4 4 0 0 1 7.5 1.9c0 5.3-7.5 9.8-7.5 9.8z"/>', eye: '<path d="M2.8 12S6 6 12 6s9.2 6 9.2 6S18 18 12 18s-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.7"/>',
    disk: '<ellipse cx="12" cy="6.5" rx="7.5" ry="3"/><path d="M4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>', data: '<path d="M12 3.5v10M8 7.5l4-4 4 4M5 13.5v6h14v-6"/>', flag: '<path d="M5 21V4.5h10.5l-1.5 3.5 1.5 3.5H5"/>', plus: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2v7.6M8.2 12h7.6"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', sliders: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="8.5" cy="17" r="2.3"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>', user: '<circle cx="12" cy="8.5" r="3.7"/><path d="M5 19.5c.7-3.6 3.5-5.6 7-5.6s6.3 2 7 5.6"/>', chev: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>', ext: '<path d="M14 4.5h5.5V10M19.5 4.5 11 13M17 13.5v5.5H5V7h5.5"/>',
  };

  /* ---------- Back: one page at a time. The WebView skips entries it thinks nobody touched, so the app keeps its own list. ---------- */
  const norm = (h) => (h && h !== "#" ? h : "#/");
  const trail = [norm(location.hash)];
  addEventListener("hashchange", () => {
    const h = norm(location.hash);
    if (trail[trail.length - 1] === h) return;
    const show = (x) => (x.match(/^#\/watch\/([^/]+)\//) || [])[1];
    if (trail[trail.length - 2] === h) trail.pop();
    else if (show(h) && show(h) === show(trail[trail.length - 1])) trail[trail.length - 1] = h; // another episode or Sub/Dub of the same show: one Back step
    else { trail.push(h); if (trail.length > 60) trail.shift(); }
  });
  const places = new Map();
  let saveScrollT = 0;
  addEventListener("scroll", () => {
    if (saveScrollT) return;
    saveScrollT = setTimeout(() => { saveScrollT = 0; places.set(norm(location.hash), scrollY); }, 120);
  }, { passive: true });
  const restore = (to) => {
    const y = places.get(to); if (!y || y < 60) return;
    const pageEl = document.getElementById("app") || document.documentElement;
    let done = false, timer = 0;
    const quit = () => { if (done) return; done = true; clearTimeout(timer); ro.disconnect(); };
    const apply = () => {
      if (done || norm(location.hash) !== to) return quit();
      if (document.documentElement.scrollHeight >= y + innerHeight * 0.9) {
        if (Math.abs(scrollY - y) > 3) scrollTo(0, y);
        quit();
      }
    };
    const ro = new ResizeObserver(apply);
    ro.observe(pageEl);
    addEventListener("touchstart", quit, { once: true, passive: true });
    timer = setTimeout(quit, 2600);
    requestAnimationFrame(apply);
  };
  const goBack = () => {
    const here = norm(location.hash), sub = /^#\/settings\?[sp]=/.test(here);
    if (trail.length > 1) trail.pop();
    let to = sub ? "#/settings" : trail[trail.length - 1];
    if (to === here) to = "#/";
    if (sub && trail[trail.length - 1] !== to) trail.push(to);
    if (!trail.length || trail[trail.length - 1] !== to) trail.splice(0, trail.length, to);
    if (to === here) return false;
    window.glBackTo = to;
    const y0 = places.get(to);
    location.replace(to);
    addEventListener("hashchange", () => { if (y0) places.set(to, y0); restore(to); setTimeout(() => { window.glBackTo = ""; }, 1500); }, { once: true });
    return true;
  };
  const closeLayers = window.__appBack;
  window.__appBack = () => {
    const hdr = document.getElementById("hdr");
    if (hdr && hdr.classList.contains("gl-open")) { hdr.querySelector(".gl-arrow").click(); return true; }
    if (window.glThemeBack) return window.glThemeBack(); const sb = window.glStudioBack && window.glStudioBack(); if (sb) return sb;
    if (!document.querySelector(".sh102, body > .qmenu") && window.glHubBack && window.glHubBack()) return true;
    if (window.glNotifBack && window.glNotifBack()) return true;
    if (typeof chat !== "undefined" && chat.open && window.__rgToggleChat) { window.__rgToggleChat(false); return true; }
    if (closeLayers && closeLayers()) return true;
    return goBack() ? true : "leave";
  };
  window.glBack = goBack;

  /* ---------- header: arrow that opens Ajustes and ⋯ ---------- */
  const header = () => {
    const hdr = document.getElementById("hdr"), acts = hdr && hdr.querySelector(".sitebar__actions"), bell = hdr && hdr.querySelector("#hBell");
    if (!acts || !bell) return;
    let box = hdr.querySelector(".gl-drawer");
    if (!box) {
      box = document.createElement("div"); box.className = "gl-drawer";
      box.innerHTML = `<button type="button" class="gl-arrow" aria-label="Más" aria-expanded="false">${svg(I.arrow)}</button><div class="gl-tray"><button type="button" data-h="chat" aria-label="Chat">${svg(I.chat)}</button><button type="button" data-h="set" aria-label="Ajustes">${svg(I.gear)}</button><button type="button" data-h="dots" aria-label="Más opciones">${svg(I.dots)}</button></div>`;
      box.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        const open = (v) => { hdr.classList.toggle("gl-open", v); box.querySelector(".gl-arrow").setAttribute("aria-expanded", v); box.querySelector(".gl-tray").inert = !v; };
        if (b.classList.contains("gl-arrow")) return open(!hdr.classList.contains("gl-open"));
        open(false);
        if (b.dataset.h === "chat") { const t = window.__rgToggleChat || window.toggleChat; t && t(true); } else if (b.dataset.h === "set") location.hash = "#/settings"; else document.getElementById("menuBtn")?.click();
      });
      box.querySelector(".gl-tray").inert = true;
      hdr.append(box);
      addEventListener("hashchange", () => { hdr.classList.remove("gl-open"); box.querySelector(".gl-arrow").setAttribute("aria-expanded", "false"); box.querySelector(".gl-tray").inert = true; });
    }
    let av = hdr.querySelector(".gl-me");
    if (!av) {
      av = document.createElement("button"); av.type = "button"; av.className = "gl-me"; av.setAttribute("aria-label", "Tu cuenta");
      av.innerHTML = svg(I.user); av.onclick = () => account105(); hdr.append(av);
    }
    // visual order: brand · arrow drawer · bell · avatar
    if (box.nextElementSibling !== acts) acts.before(box);
    if (acts.nextElementSibling !== av) acts.after(av);
  };

  /* ---------- Ajustes ---------- */
  const look = () => (window.REOTAKU_APP.palettes.find((p) => p.id === root.dataset.appPalette) || {}).name || "";
  const GROUPS = [
    ["Reproducción", [["play", "Reproducción", "play", ["s-play", "s-q106"]], ["subs", "Subtítulos", "cc", []], ["shaders", "Shaders e imagen", "look", []], ["!sources", "Extensiones y fuentes", "sliders", []], ["downloads", "Descargas", "down", ["s-downloads"]]]],
    ["La app", [["look", "Apariencia", "look", ["s-look"], look], ["general", "General", "sliders", ["s-general"]], ["lang", "Idiomas", "globe", ["s-lang"]], ["network", "Red y DNS (Anti-bloqueo)", "globe", []], ["notif", "Notificaciones", "bell", ["s-notif"]]]],
    ["Contenido", [["home", "Página de inicio", "home", []], ["taste", "Preferencias", "heart", ["s-taste"]], ["content", "Contenido", "eye", ["s-content"]], ["privacy", "Privacidad y spoilers", "lock", []]]],
    ["Tus datos", [["sync", "Sincronización (AniList · MAL · SIMKL)", "list", []], ["anilist", "AniList", "user", []], ["mal", "MyAnimeList", "list", []], ["simkl", "SIMKL", "clock", []], ["storage", "Almacenamiento", "disk", ["s-st106"]], ["data", "Importar, exportar y borrar", "data", ["s-data"]]]],
    ["Ayuda", [["!request", "Pedir un anime", "plus", []], ["!report", "Informar de un problema", "flag", []], ["!about", "Acerca de RE:OTAKU", "info", []], ["!privacy", "Política de privacidad", "lock", []]]],
  ];
  const ALL = GROUPS.flatMap((g) => g[1]);
  const seg = (src, key, opts, cur) => `<div class="gl-seg" data-src="${src}" data-key="${key}">${opts.map(([v, n]) => `<button type="button" data-v="${E(v)}" aria-pressed="${String(v) === String(cur)}">${E(n)}</button>`).join("")}</div>`;
  // src: gl = our preferences, st = the site's store, se = the site's settings object
  const val = (src, key, def) => src === "gl" ? GL.get(key) : src === "se" ? settings[key] ?? def : store.get(key, def);
  const opt = (src, key, name, opts, def) => `<div class="gl-opt"><label>${name}</label>${seg(src, key, opts, val(src, key, def))}</div>`;
  const tog = (src, key, name, note, def) => `<button type="button" role="switch" class="gl-tog" data-src="${src}" data-key="${key}" aria-checked="${!!val(src, key, def)}"><span>${name}${note ? `<small>${note}</small>` : ""}</span><i></i></button>`;
  const card = (...rows) => `<div class="gl-card">${rows.join("")}</div>`;
  const cap = (t) => `<p class="gl-cap">${t}</p>`;
  const PAGES = {
    sync: () => '<div data-sync-view></div>',
    shaders: () => '<div data-shaders-view></div>',
    anilist: () => '<div data-anilist-view></div>',
    mal: () => '<div data-mal-view></div>',
    simkl: () => '<div data-simkl-view></div>',
    play: () => card(opt("se", "lang", "Versión preferida", [["sub", "Subtitulado"], ["dub", "Doblaje"]], "sub"), opt("gl", "dubLang", "Idioma del doblaje", [["en", "Inglés"], ["es", "Español"], ["pt", "Portugués"], ["fr", "Francés"], ["de", "Alemán"], ["it", "Italiano"], ["hi", "Hindi"], ["ko", "Coreano"], ["tr", "Turco"]]), opt("gl", "speed", "Velocidad inicial", [[.75, "0,75"], [1, "1"], [1.25, "1,25"], [1.5, "1,5"], [1.75, "1,75"], [2, "2"]]), opt("gl", "skip", "Segundos por salto", [[5, "5 s"], [10, "10 s"], [15, "15 s"], [30, "30 s"]])) +
      cap("Controles y TV") + card(tog("gl", "doubleTap", "Doble toque para saltar", "Toca dos veces a un lado del vídeo."), tog("gl", "gestures", "Gestos en el reproductor", "Desliza izquierda para brillo, derecha para volumen o mantén pulsado para velocidad 2×."), tog("gl", "autoPip", "Imagen en imagen automática (PiP)", "Minimiza el vídeo en una ventana flotante al salir al inicio mientras reproduce."), tog("gl", "autoSkip", "Saltar intro y outro automáticamente", "Salta la apertura y el cierre en cuanto aparecen."), tog("gl", "askResume", "Preguntar antes de continuar", "Si lo apagas, sigue directamente donde lo dejaste."), tog("gl", "rotate", "Girar en pantalla completa", "Pone el teléfono en horizontal."), tog("gl", "tvCast", "Enviar a TV (Cast)", "Muestra el botón de Cast en el reproductor para enviar a Smart TV o Chromecast.")) +
      cap("Ambiente") + card(tog("st", "watchAmbient", "Modo ambiente", "Luz del vídeo alrededor del reproductor.", false), tog("st", "theater", "Modo cine", "", false), tog("st", "hideFiller", "Ocultar episodios de relleno", "", false)),
    general: () => cap("Vibración y respuesta háptica") + card(
      tog("gl", "haptics", "Respuesta háptica y vibraciones", "Vibración táctil suave al tocar pestañas, botones y controles del reproductor."),
      opt("gl", "hapticStrength", "Intensidad de vibración", [["subtle", "Suave"], ["normal", "Normal"], ["strong", "Fuerte"]])
    ),
    network: () => `<div class="gl-dns-panel" data-dns-view>
      <div class="gl-card">
        <button type="button" role="switch" class="gl-tog" data-dns-toggle aria-checked="false">
          <span>DNS Anti-bloqueo (custom-dns)<small>Resuelve IPs alternativas de Cloudflare sin VPN (evita bloqueos de operadoras y fútbol en España). Si falla, vuelve automáticamente al DNS normal del teléfono.</small></span><i></i>
        </button>
        <button type="button" class="gl-row" data-dns-test><span>Probar conexión DNS</span><em data-dns-st>Desactivado</em></button>
      </div>
      <p class="gl-foot" data-dns-detail>Opcional (desactivado por defecto). Solo afecta a RE:OTAKU; nunca toca otras apps.</p>
    </div>`,
    subs: () => `<div class="gl-subs-demo" data-pos="${GL.get("subPos")}"><span data-sz="${store.get("rpSubSize", 1)}" data-sty="${E(store.get("rpSubSty", "outline"))}" data-col="${E(store.get("rpSubCol", "w"))}">Así se ven los subtítulos</span></div>` +
      card(tog("gl", "hardsub", "Hardsub (subtítulos integrados)", "Graba los subtítulos directamente sobre el vídeo en anime, películas y series."), opt("st", "rpSubSize", "Tamaño", [[0, "Pequeño"], [1, "Normal"], [2, "Grande"], [3, "Enorme"]], 1), opt("st", "rpSubCol", "Color", [["w", "Blanco"], ["y", "Amarillo"], ["c", "Cian"], ["g", "Verde"]], "w"), opt("st", "rpSubSty", "Borde", [["outline", "Contorno"], ["shadow", "Sombra"], ["box", "Caja"]], "outline"), opt("gl", "subBg", "Fondo", [["auto", "Auto"], ["none", "Sin"], ["soft", "Suave"], ["medium", "Medio"], ["strong", "Fuerte"], ["solid", "Sólido"]]), opt("gl", "subPos", "Posición", [["low", "Abajo"], ["mid", "Más alta"], ["top", "Arriba"]]), tog("gl", "subBold", "Letra en negrita")) +
      cap("Imagen") + card(opt("st", "rpFit", "Formato de imagen", [["contain", "Ajustar"], ["cover", "Rellenar"], ["fill", "Estirar"]], "contain")) + '<p class="gl-foot">El tamaño, el color, el borde y el formato se aplican al abrir el siguiente episodio. El resto, al momento.</p>',
    downloads: () => card(opt("se", "dlQuality", "Calidad de descarga", [[1080, "1080p"], [720, "720p"], [480, "480p"]], 720)),
    look: () => card(opt("gl", "cards", "Tamaño de las tarjetas", [["compact", "Compacto"], ["cozy", "Cómodo"], ["large", "Grande"]]), opt("gl", "text", "Tamaño del texto", [[90, "Pequeño"], [100, "Normal"], [112, "Grande"], [125, "Enorme"]]), tog("gl", "bounce", "Rebote al llegar al final")) +
      cap("Banner y etiquetas") + card(tog("gl", "heroAuto", "Pasar el banner solo", "Se nota al volver a abrir Inicio."), tog("gl", "heroSyn", "Sinopsis en el banner"), tog("gl", "topBadges", "Etiquetas «Top» en los más vistos")),
    home: () => card(tog("gl", "hHist", "Seguir viendo"), tog("gl", "hNew", "Últimos episodios"), tog("gl", "hTop", "Anime más visto"), tog("gl", "hMov", "Películas más vistas"), tog("gl", "hAir", "Estrenos de hoy"), tog("gl", "hPick", "Elegido para ti"), tog("gl", "hMore", "Más colecciones", "Temporada, doblaje, joyas, maratones y clásicos."), tog("gl", "hGen", "Explorar por género"), tog("gl", "hCom", "De la comunidad")) +
      cap("Explorar") + card(opt("gl", "sort", "Orden al abrir Explorar", [["TRENDING_DESC", "Tendencia"], ["POPULARITY_DESC", "Popular"], ["SCORE_DESC", "Nota"], ["START_DATE_DESC", "Nuevo"]])),
    privacy: () => ""  /* spoiler options removed (owner, 2 Dec 2026) */ +
      cap("Navegación discreta") + card(tog("gl", "blurPosters", "Difuminar los pósteres", "Por si alguien mira tu pantalla.")) +
      cap("Contenido para adultos") + card(tog("gl", "adult", "Mostrar contenido +18", "Manga y manhwa para adultos en Manga y en la búsqueda. Solo para mayores de 18 años.")),
    data: () => card('<button type="button" class="gl-tog gl-danger" data-act="hist">Borrar historial de reproducción</button>', '<button type="button" class="gl-tog gl-danger" data-act="prefs">Restablecer estas opciones nuevas</button>') + '<p class="gl-foot">Restablecer no toca tu lista, tu historial ni tu cuenta.</p>',
  };
  const ask = (title, text, go, label) => sheet102(title, `<div class="gl-pop"><p class="gl-ask">${text}</p><button type="button" class="gl-yes">${label}</button><button type="button" class="gl-retry">Cancelar</button></div>`, (sheet, close) => { sheet.classList.add("gl-popup"); sheet.querySelector(".gl-yes").onclick = () => { close(); go(); }; sheet.querySelector(".gl-retry").onclick = close; });
  const settingsPage = () => {
    if (root.dataset.r105 !== "settings" && !/^#\/settings/.test(location.hash)) return;
    const body = document.querySelector("#app .sbody"); if (!body) return;
    const grid = body.parentElement, qs = new URLSearchParams(location.hash.split("?")[1] || ""), want = qs.get("p") || qs.get("s") || "";
    const key = ALL.some((x) => x[0] === want) ? want : "";
    const item = ALL.find((x) => x[0] === key);
    let box = document.querySelector("#app .gl-set");
    if (!box) {
      box = document.createElement("div"); box.className = "gl-set"; grid.before(box);
      box.addEventListener("click", (e) => {
        const r = e.target.closest("[data-go]");
        if (r) {
          const k = r.dataset.go;
          if (k === "!request" || k === "!report") return askSheet102(k.slice(1));
          if (k === "!about") { location.hash = "#/about"; return; }
          if (k === "!sources") { location.hash = "#/fuentes"; return; }
          if (k === "!privacy") { location.hash = "#/privacy"; return; }
          if (k === "!me") { location.hash = "#/profile"; return; }
          if (k === "!out") return ask("Cerrar sesión", "Tu lista seguirá guardada en tu cuenta.", () => signOut102(), "Cerrar sesión");
          if (k === "!in") return loginModal99("login");
          location.hash = "#/settings?p=" + k; return;
        }
        const write = (el, v) => {
          const k = el.dataset.key;
          if (el.dataset.src === "gl") GL.set(k, v);
          else if (el.dataset.src === "se") { settings[k] = v; saveSettings(); }
          else store.set(k, v);
        };
        const t = e.target.closest(".gl-tog[data-key]");
        if (t) {
          const v = t.getAttribute("aria-checked") !== "true", apply = () => { t.setAttribute("aria-checked", v); write(t, v); if (t.dataset.key === "haptics" && v) window.reotakuHaptic?.("success", true); };
          // 18+: turning it on asks the person to confirm their age first
          if (t.dataset.key === "adult" && v) return ask("¿Tienes 18 años o más?", "Se mostrarán manga y manhwa con contenido sexual explícito en Manga y en la búsqueda. Puedes apagarlo cuando quieras.", apply, "Tengo 18 años o más");
          apply(); return;
        }
        const act = e.target.closest("[data-act]");
        if (act && act.dataset.act === "hist") return ask("Borrar historial", "Se borrará todo lo que has visto y «Seguir viendo» quedará vacío. No se puede deshacer.", () => { lib.removeHistory(); if (typeof queueSync === "function") queueSync(); toast("Historial borrado"); }, "Borrar historial");
        if (act && act.dataset.act === "prefs") return ask("Restablecer opciones", "Las opciones de reproducción, tarjetas, Inicio y privacidad vuelven a como venían.", () => { GL.reset(); toast("Opciones restablecidas"); box.dataset.key = ""; settingsPage(); }, "Restablecer");
        const o = e.target.closest(".gl-seg button");
        if (o) {
          const s = o.parentElement, raw = o.dataset.v, def = s.dataset.src === "gl" ? typeof GL.get(s.dataset.key) : s.dataset.key === "rpSubSize" ? "number" : "string";
          write(s, def === "number" ? +raw : raw); s.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === o));
          if (s.dataset.key === "hapticStrength") window.reotakuHaptic?.("medium", true);
        }
        const demo = box.querySelector(".gl-subs-demo");
        if (demo) { const d = demo.querySelector("span"); demo.dataset.pos = GL.get("subPos"); d.dataset.sz = store.get("rpSubSize", 1); d.dataset.sty = store.get("rpSubSty", "shadow"); d.dataset.col = store.get("rpSubCol", "w"); }
      });
      box.addEventListener("input", (e) => {
        if (!e.target.matches(".gl-find input")) return;
        const n = e.target.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
        box.querySelectorAll(".gl-row[data-find]").forEach((r) => { r.hidden = !!n && !r.dataset.find.includes(n); });
        box.querySelectorAll(".gl-group").forEach((g) => { g.hidden = ![...g.querySelectorAll(".gl-row")].some((r) => !r.hidden); });
      });
    }
    grid.classList.add("gl-sgrid");
    if (box.dataset.key === "k:" + key) { show(); return; }
    box.dataset.key = "k:" + key;
    const name = profileName(), signed = typeof me !== "undefined" && me;
    if (!key) {
      const words = (ids) => ids.map((id) => document.getElementById(id)?.textContent || "").join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").slice(0, 1500);
      box.innerHTML = `<h1>Ajustes</h1><label class="gl-find">${svg('<circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.7 4.7"/>')}<input type="search" placeholder="Buscar en ajustes" autocomplete="off" aria-label="Buscar en ajustes"></label>
        <button type="button" class="gl-mecard" data-go="!me"><span class="gl-mecard-av"></span><span><b>${E(name || "Invitado")}</b><small>${signed ? "@" + E(me.username || "") : "Perfil, foto y logros"}</small></span>${svg(I.chev)}</button>
        ${signed ? "" : '<button type="button" class="gl-signin" data-go="!in">Iniciar sesión o crear cuenta</button>'}
        ${GROUPS.map(([t, rows]) => `<section class="gl-group"><h2>${t}</h2><div class="gl-card">${rows.map(([k, n, ic, ids, val]) => `<button type="button" class="gl-row" data-go="${k}" data-find="${E((n + " " + ((PAGES[k] ? PAGES[k]().replace(/<[^>]+>/g, " ") : "") + " " + words(ids))).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""))}">${svg(I[ic])}<span>${n}</span>${val ? `<em>${E(val())}</em>` : ""}${svg(I.chev)}</button>`).join("")}</div></section>`).join("")}
        ${signed ? '<section class="gl-group"><div class="gl-card"><button type="button" class="gl-row gl-danger" data-go="!out">Cerrar sesión</button></div></section>' : ""}
        <p class="gl-ver">RE:OTAKU ${E(window.REOTAKU_APP.version || "")}</p>`;
    } else box.innerHTML = `<h1>${item[1]}</h1>${PAGES[key] ? `<div class="gl-extra">${PAGES[key]()}</div>` : ""}`;
    if (key === "network") {
      const dnsView = box.querySelector("[data-dns-view]");
      if (dnsView) {
        const tg = dnsView.querySelector("[data-dns-toggle]");
        const st = dnsView.querySelector("[data-dns-st]");
        const dt = dnsView.querySelector("[data-dns-detail]");
        const trN = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
        const paintDns = (j) => {
          if (!j) return;
          tg.setAttribute("aria-checked", String(!!j.enabled));
          st.textContent = j.enabled ? (j.cooldown ? "DNS" : trN("Activo") + " · custom-dns") : trN("Desactivado");
          if (j.testOk !== undefined) dt.textContent = j.testOk ? `custom-dns OK · ${j.testIp} (${j.testMs} ms)` : trN("Opcional (desactivado por defecto). Solo afecta a RE:OTAKU; nunca toca otras apps.");
          else if (j.lastIp) dt.textContent = `custom-dns · ${j.lastHost} → ${j.lastIp}`;
        };
        fetch("/api/app/dns").then((r) => r.json()).then(paintDns).catch(() => {});
        tg.onclick = () => {
          const next = tg.getAttribute("aria-checked") !== "true";
          fetch("/api/app/dns?enabled=" + (next ? "1" : "0")).then((r) => r.json()).then(paintDns).catch(() => {});
        };
        dnsView.querySelector("[data-dns-test]").onclick = () => {
          st.textContent = "Probando…";
          fetch("/api/app/dns?test=1").then((r) => r.json()).then(paintDns).catch(() => { st.textContent = "DNS sistema"; });
        };
      }
    }
    show();
    function show() {
      const ids = item ? item[3] : [];
      for (const s of body.children) { const on = ids.includes(s.id); s.classList.toggle("gl-on", on); if (on) s.classList.add("s66-in"); }
    }
  };

  /* ---------- pop-ups ---------- */
  const es = async (text) => {
    const lang = window.REOTAKU_LOCALE && window.REOTAKU_LOCALE.language ? window.REOTAKU_LOCALE.language() : "es";
    if (!text || lang === "en") return text;
    const paras = text.split(/\n+/).map((x) => x.trim()).filter(Boolean), out = [];
    for (const para of paras) {
      const parts = para.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [para]; let chunk = [], n = 0; const got = [];
      const flush = async () => { if (!chunk.length) return; try { const j = await (await fetch("/api/es?to=" + lang + "&q=" + encodeURIComponent(chunk.join("\n")), { signal: AbortSignal.timeout(9000) })).json(); got.push(...(Array.isArray(j.out) && j.out.length === chunk.length ? j.out : chunk)); } catch { got.push(...chunk); } chunk = []; n = 0; };
      for (const s of parts.map((x) => x.trim()).filter(Boolean)) { if (n + s.length > 1600 || chunk.length > 30) await flush(); chunk.push(s); n += s.length + 1; }
      await flush(); out.push(got.join(" "));
    }
    return out.join("\n");
  };
  const clean = (t) => String(t || "").replace(/~![\s\S]*?!~/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/(\*\*|__)/g, "").replace(/^[-*]\s+/gm, "").replace(/^.{0,90}\b(twitter|instagram|youtube|RE:OTAKU|blog|website|facebook)\b.{0,60}$/gim, "").replace(/\n{3,}/g, "\n\n").trim();
  const ROLE = { MAIN: "Principal", SUPPORTING: "Secundario", BACKGROUND: "De fondo" };
  const GENDER = { Male: "Masculino", Female: "Femenino" };
  const MONTH = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const num = (n) => Number(n || 0).toLocaleString("es");
  const pop = (title, load) => sheet102(E(title), '<div class="gl-pop"><div class="gl-pop-load" role="status" aria-label="Cargando"></div></div>', (sheet, close) => {
    sheet.classList.add("gl-popup");
    const box = sheet.querySelector(".gl-pop");
    sheet.addEventListener("click", (e) => {
      const a = e.target.closest("a[href^='#/']"); if (a) { close(); return; }
      const ch = e.target.closest("[data-char]"); if (ch) { close(); setTimeout(() => character(+ch.dataset.char), 60); return; }
      const st = e.target.closest("[data-staff]"); if (st) { close(); setTimeout(() => actor(+st.dataset.staff), 60); return; }
      if (e.target.closest(".gl-more")) { const d = e.target.closest(".gl-desc"); d.classList.toggle("open"); e.target.textContent = d.classList.contains("open") ? "Menos" : "Más"; }
    });
    const run = () => load(box).catch(() => { if (!box.isConnected) return; box.innerHTML = '<p class="gl-err">No se ha podido cargar.</p><button type="button" class="gl-retry">Reintentar</button>'; box.querySelector(".gl-retry").onclick = () => { box.innerHTML = '<div class="gl-pop-load"></div>'; run(); }; });
    run();
  });
  const facts = (rows) => { const r = rows.filter((x) => x[1]); return r.length ? `<dl class="gl-facts">${r.map(([k, v]) => `<div><dt>${k}</dt><dd>${E(v)}</dd></div>`).join("")}</dl>` : ""; };
  const desc = (box, text) => {
    const host = box.querySelector(".gl-desc"); if (!host) return;
    if (!text) { host.innerHTML = `<p class="gl-note">${E(window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("AniList todavía no tiene biografía para este perfil.") : "AniList todavía no tiene biografía para este perfil.")}</p>`; return; }
    es(text).then((t) => { if (!host.isConnected) return; host.innerHTML = `<p>${E(t).replace(/\n/g, "<br>")}</p>${t.length > 260 ? '<button type="button" class="gl-more">Más</button>' : ""}`; });
  };
  const head = (img, name, native, line) => `<div class="gl-ph"><img src="${E(proxied(img))}" alt=""><div><h3>${E(name)}</h3>${native ? `<small>${E(native)}</small>` : ""}${line ? `<p>${E(line)}</p>` : ""}</div></div>`;
  const tile = (m, sub) => `<a class="gl-tile" href="#/title/${m.id}"><img src="${E(proxied(m.coverImage?.large || ""))}" alt="" loading="lazy"><b>${E((typeof spanishTitles !== "undefined" && spanishTitles.get(String(m.id))) || m.title.romaji)}</b><small>${E(sub || "")}</small></a>`;

  // One AniList call per person, started on touch-down so the sheet usually opens already filled; a rate-limited answer (429) gets one quiet retry.
  const once = (q, v, k) => al(q, v, k).catch(() => new Promise((ok) => setTimeout(ok, 1200)).then(() => al(q, v, k)));
  const CHAR_Q = "query($id:Int){Character(id:$id){name{full native alternative} image{large} description(asHtml:false) gender age bloodType dateOfBirth{month day} favourites media(type:ANIME,sort:POPULARITY_DESC,perPage:14){edges{characterRole voiceActors(language:JAPANESE){id name{full native} image{large}} node{id title{romaji} coverImage{large} isAdult}}}}}";
  const STAFF_Q = "query($id:Int){Staff(id:$id){name{full native} image{large} description(asHtml:false) age homeTown yearsActive gender favourites characterMedia(sort:POPULARITY_DESC,perPage:25){edges{characters{id name{full}} node{id type isAdult format seasonYear title{romaji} coverImage{large}}}}}}";
  const WARM = new Map();
  const charData = (id) => { const k = "c" + id; if (!WARM.has(k)) { const p = once(CHAR_Q, { id }, "glchar:" + id); p.catch(() => WARM.delete(k)); WARM.set(k, p); } return WARM.get(k); };
  const staffData = (id) => { const k = "s" + id; if (!WARM.has(k)) { const p = once(STAFF_Q, { id }, "glstaff:" + id); p.catch(() => WARM.delete(k)); WARM.set(k, p); } return WARM.get(k); };
  const firstPaint = (box, hint) => { if (hint && hint.img) box.innerHTML = head(hint.img, hint.name || "", "", "") + '<div class="gl-desc"><div class="gl-lines"></div></div>'; };
  function character(id, hint) {
    pop("Personaje", async (box) => {
      firstPaint(box, hint);
      const d = await charData(id);
      const c = d.Character, edges = (c.media.edges || []).filter((e) => !e.node.isAdult), va = new Map();
      for (const e of edges) for (const v of e.voiceActors || []) if (!va.has(v.id)) va.set(v.id, v);
      const b = c.dateOfBirth;
      box.innerHTML = head(c.image.large, c.name.full, c.name.native, "♥ " + num(c.favourites)) + facts([["Edad", c.age], ["Sexo", GENDER[c.gender] || c.gender], ["Cumpleaños", b && b.day && b.month ? `${b.day} de ${MONTH[b.month - 1]}` : ""], ["Sangre", c.bloodType]]) +
        '<div class="gl-desc"><div class="gl-lines"></div></div>' +
        (va.size ? `<h4>Actor de voz</h4><div class="gl-people">${[...va.values()].slice(0, 4).map((v) => `<button type="button" data-staff="${v.id}"><img src="${E(proxied(v.image.large))}" alt=""><span><b>${E(v.name.full)}</b><small>Voz japonesa</small></span>${svg(I.chev)}</button>`).join("")}</div>` : "") +
        (edges.length ? `<h4>Aparece en</h4><div class="gl-tiles">${edges.map((e) => tile(e.node, ROLE[e.characterRole])).join("")}</div>` : "");
      desc(box, clean(c.description));
    });
  }
  function actor(id, hint) {
    pop("Actor de voz", async (box) => {
      firstPaint(box, hint);
      const d = await staffData(id);
      const s = d.Staff, seen = new Set(), edges = (s.characterMedia.edges || []).filter((e) => e.node.type === "ANIME" && !e.node.isAdult && !seen.has(e.node.id) && seen.add(e.node.id));
      const films = edges.filter((e) => e.node.format === "MOVIE"), series = edges.filter((e) => e.node.format !== "MOVIE");
      const row = (t, list) => list.length ? `<h4>${t}</h4><div class="gl-tiles">${list.map((e) => tile(e.node, (e.characters || []).filter(Boolean).map((c) => c.name.full)[0] || e.node.seasonYear)).join("")}</div>` : "";
      box.innerHTML = head(s.image.large, s.name.full, s.name.native, "♥ " + num(s.favourites)) + facts([["Edad", s.age], ["Origen", s.homeTown], ["En activo desde", (s.yearsActive || [])[0]]]) + '<div class="gl-desc"><div class="gl-lines"></div></div>' + row("Series", series) + row("Películas", films);
      desc(box, clean(s.description));
    });
  }
  const open = (href, label) => `<a class="gl-open" href="${E(href)}" target="_blank" rel="noopener">${label}${svg(I.ext)}</a>`;
  const stat = (n, l) => `<div><b>${n || "—"}</b><small>${l}</small></div>`;
  function anilist(id, href) {
    pop("AniList", async (box) => {
      const d = await al("query($id:Int){Media(id:$id){title{romaji native} averageScore meanScore popularity favourites rankings{rank type allTime season year} stats{statusDistribution{status amount}} tags{name rank isMediaSpoiler} studios(isMain:true){nodes{name}} source duration}}", { id }, "glal:" + id);
      const m = d.Media, total = m.stats.statusDistribution.reduce((a, x) => a + x.amount, 0) || 1;
      const NAME = { CURRENT: "Viendo", PLANNING: "Pendiente", COMPLETED: "Completada", DROPPED: "Abandonada", PAUSED: "En pausa" }, COL = { CURRENT: "#4da3ff", PLANNING: "#b48cff", COMPLETED: "#4cd07d", DROPPED: "#ff6961", PAUSED: "#ffd45e" };
      const ranks = (m.rankings || []).filter((r) => r.allTime).map((r) => `#${r.rank} ${r.type === "RATED" ? "mejor valorada" : "más popular"} de siempre`);
      box.innerHTML = `<div class="gl-stats">${stat(m.averageScore && m.averageScore + " %", "Puntuación")}${stat(num(m.popularity), "Usuarios")}${stat(num(m.favourites), "Favoritos")}</div>` +
        (ranks.length ? `<div class="gl-ranks">${ranks.map((r) => `<span>${r}</span>`).join("")}</div>` : "") +
        `<h4>Cómo la sigue la gente</h4><div class="gl-dist">${m.stats.statusDistribution.map((x) => `<i style="flex:${x.amount};background:${COL[x.status] || "#777"}"></i>`).join("")}</div><ul class="gl-legend">${m.stats.statusDistribution.map((x) => `<li><i style="background:${COL[x.status] || "#777"}"></i>${NAME[x.status] || E(x.status)}<b>${Math.round(x.amount / total * 100)} %</b></li>`).join("")}</ul>` +
        facts([["Estudio", m.studios.nodes.map((x) => x.name).join(", ")], ["Duración", m.duration && m.duration + " min por episodio"]]) + open(href, "Abrir en AniList");
    });
  }
  function myanimelist(mal, href) {
    pop("MyAnimeList", async (box) => {
      const j = await fetch("/api/mal?id=" + mal, { signal: AbortSignal.timeout(6000) }).then((r) => r.json()).catch(() => null), m = j && j.data;
      if (!m) {
        // The public MyAnimeList service is often down: the catalogue's own copy of the score, and the way out.
        const id = (location.hash.match(/^#\/title\/(\d+)/) || [])[1], x = await api("/titles/" + id, 36e5).then((r) => r?.data || r).catch(() => null);
        box.innerHTML = `<div class="gl-stats">${stat(x && x.score, "Puntuación")}${stat(x && x.episodes && x.episodes.total, "Episodios")}${stat(x && x.year, "Año")}</div><p class="gl-note">MyAnimeList no responde ahora mismo, así que faltan el ranking y los miembros.</p>` + open(href, "Abrir en MyAnimeList");
        return;
      }
      box.innerHTML = `<div class="gl-stats">${stat(m.score, "Puntuación")}${stat(m.rank && "#" + num(m.rank), "Ranking")}${stat(m.popularity && "#" + num(m.popularity), "Popularidad")}</div><div class="gl-stats">${stat(num(m.scored_by), "Votos")}${stat(num(m.members), "Miembros")}${stat(num(m.favorites), "Favoritos")}</div>` +
        facts([["Título", m.title], ["Japonés", m.title_japanese], ["Emisión", m.aired && m.aired.from ? new Date(m.aired.from).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }) : ""], ["Estudio", (m.studios || []).map((x) => x.name).join(", ")]]) + open(href, "Abrir en MyAnimeList");
    });
  }
  function catalogActorSheet(hint) {
    const nm = String(hint?.name || "").trim();
    if (!nm) return;
    const role = String(hint?.role || "").trim();
    const img = String(hint?.img || "").trim();
    const trp = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
    pop(nm, async (box) => {
      box.innerHTML = head(img, nm, role ? `${trp("Personaje")}: ${role}` : trp("Actor"), "") + '<div class="gl-desc"><div class="gl-lines"></div></div><div class="gl-catalog-cred"></div>';
      const credits = (window.REOTAKU_MEDIA?.creditsFor?.(nm) || []);
      const credEl = box.querySelector(".gl-catalog-cred");
      const paintCreds = (list, staffNode) => {
        if (!credEl.isConnected) return;
        const catalogHtml = list.length ? `<h4>${E(trp("Aparece en"))}</h4><div class="gl-tiles">${list.map((x) => `<a class="gl-tile" href="#/title/${E(x.id)}"><img src="${E(x.poster || "")}" alt="" loading="lazy"><b>${E(x.title)}</b><small>${E([x.character, x.year].filter(Boolean).join(" · "))}</small></a>`).join("")}</div>` : "";
        const alEdges = ((staffNode?.characterMedia?.edges || []).filter((e) => e.node && !e.node.isAdult)).slice(0, 12);
        const alHtml = alEdges.length ? `<h4>Anime</h4><div class="gl-tiles">${alEdges.map((e) => tile(e.node, (e.characters || []).filter(Boolean).map((c) => c.name.full)[0] || e.node.seasonYear)).join("")}</div>` : "";
        credEl.innerHTML = catalogHtml + alHtml;
      };
      paintCreds(credits, null);
      const staff = await al("query($s:String){Staff(search:$s){id name{full native} image{large} description(asHtml:false) characterMedia(sort:POPULARITY_DESC,perPage:12){edges{characters{name{full}} node{id isAdult format seasonYear title{romaji} coverImage{large}}}}}}", { s: nm }, "catalogactor:" + nm.toLowerCase()).then((d) => d?.Staff || null).catch(() => null);
      if (!box.isConnected) return;
      if (staff && clean(staff.description)) desc(box, clean(staff.description));
      else { const d = box.querySelector(".gl-desc"); if (d) d.innerHTML = role ? `<p>${E(trp("Personaje"))}: <b>${E(role)}</b></p>` : ""; }
      paintCreds(credits, staff);
    });
  }
  addEventListener("click", (e) => {
    const t = e.target; if (!t.closest) return;
    const mark = t.closest("#app .dpage a.bm-al, #app .dpage a.bm-mal");
    if (mark) {
      const id = (mark.href.match(/anime\/(\d+)/) || [])[1]; if (!id) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (mark.classList.contains("bm-al")) anilist(+id, mark.href); else myanimelist(+id, mark.href);
      return;
    }
    const catalogFig = t.closest("#app .cast106 figure[data-catalog-name], #app .dpage .person[data-catalog-name]");
    if (catalogFig) {
      e.preventDefault(); e.stopPropagation();
      catalogActorSheet({ name: catalogFig.dataset.catalogName, role: catalogFig.dataset.catalogRole, img: catalogFig.dataset.catalogImg });
      return;
    }
    const fig = t.closest("#app .cast106 figure");
    if (fig) {
      const src = (im) => ((im?.getAttribute("src") || "").match(/\/(?:b|n)?(\d+)-/) || (im?.getAttribute("src") || "").match(/\/(?:b|n)?(\d+)\./) || [])[1];
      const va = t.closest(".cast106-va"), id = src(va || fig.querySelector("img")); if (!id) return;
      const im = va || fig.querySelector("img"), nm = ((va ? fig.querySelector("small") : fig.querySelector("b")) || {}).textContent || "";
      e.preventDefault(); e.stopPropagation(); const hint = { img: im && im.currentSrc, name: String(nm).trim() }; if (va) actor(+id, hint); else character(+id, hint);
    }
  }, true);
  addEventListener("pointerdown", (e) => {
    const fig = e.target.closest && e.target.closest("#app .cast106 figure"); if (!fig) return;
    const src = (im) => ((im?.getAttribute("src") || "").match(/\/(?:b|n)?(\d+)-/) || (im?.getAttribute("src") || "").match(/\/(?:b|n)?(\d+)\./) || [])[1];
    const va = e.target.closest(".cast106-va"), id = src(va || fig.querySelector("img")); if (id) (va ? staffData : charData)(+id).catch(() => {});
  }, { capture: true, passive: true });

  /* ---------- title page touches ---------- */
  const titlePage = () => {
    if (root.dataset.r105 !== "title") return;
    for (const f of document.querySelectorAll("#app .cast106 figure:not([role])")) { f.setAttribute("role", "button"); f.tabIndex = 0; f.onkeydown = (e) => { if (e.key === "Enter") f.click(); }; }
  };
  window.glOnChange(() => { header(); settingsPage(); titlePage(); });
})();
