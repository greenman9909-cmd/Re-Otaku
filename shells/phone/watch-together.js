(() => {
  "use strict";
  const service = window.REOTAKU_APP.watchRooms;
  const routeFor = code => "#/together?r=" + code;
  const validCode = value => /^[a-f0-9]{16}$/i.test(value);
  const inviteCode = input => {
    const value = input.trim();
    if (validCode(value)) return value.toLowerCase();
    try {
      const url = new URL(value);
      const [page, query] = url.hash.split("?");
      const code = new URLSearchParams(query).get("r") || "";
      if (url.origin === location.origin && page === "#/together" && validCode(code)) return code.toLowerCase();
    } catch {}
    return "";
  };
  const CATALOG_MOVIE_BASE = 1000000000;
  const CATALOG_TV_BASE = 1500000000;
  const encodeMediaId = (raw) => {
    const s = String(raw || "");
    const mm = /^catalog:movie:(\d+)$/.exec(s);
    if (mm) return CATALOG_MOVIE_BASE + Number(mm[1]);
    const tm = /^catalog:tv:(\d+)$/.exec(s);
    if (tm) return CATALOG_TV_BASE + Number(tm[1]);
    return Number(s);
  };
  const decodeMediaId = (num) => {
    const n = Number(num);
    if (n >= CATALOG_TV_BASE) return { anime: "catalog:tv:" + (n - CATALOG_TV_BASE), mediaKind: "series" };
    if (n >= CATALOG_MOVIE_BASE) return { anime: "catalog:movie:" + (n - CATALOG_MOVIE_BASE), mediaKind: "movie" };
    return { anime: n, mediaKind: "anime" };
  };
  const statusFor = error => error?.code === "P0002" ? "La sala ha terminado o no está disponible."
    : error?.code === "42501" ? "Inicia sesión para acceder a la sala."
    : "El servicio de salas no está disponible. Inténtalo más tarde.";

  async function lobby(view, query, recentKey) {
    view.innerHTML = `<header class="rt-watch-hero"><h1>Ver juntos</h1><p>Mira anime, películas o series en sincronía con tus amigos.</p></header>
      <div class="rt-watch-grid">
        <section><h2>Crear sala</h2><label>Buscar título<input type="search" data-anime autocomplete="off" placeholder="Anime, película o serie…"></label>
          <div data-results aria-live="polite"></div><form data-create hidden>
          <label>Nombre de la sala<input name="name" required maxlength="60"></label>
          <label data-ep-wrap>Episodio<input name="episode" type="number" required min="1" max="9999" value="1"></label>
          <label>Audio<select name="audio"><option value="sub">Original</option><option value="dub">Doblaje</option></select></label>
          <label class="rt-watch-check"><input name="listed" type="checkbox"> Sala pública</label>
          <button class="btn white">Crear sala</button></form></section>
        <section><h2>Unirse a una sala</h2><form data-join>
          <label>Código o enlace<input name="code" required autocomplete="off" spellcheck="false" maxlength="250"></label>
          <button class="btn white">Unirse</button></form></section>
      </div>
      <section><h2>Salas activas</h2><div data-live></div></section>
      <section><h2>Salas recientes</h2><div data-recent></div></section>
      <p role="status" data-status></p>`;
    const from = selector => view.querySelector(selector);
    const search = from("[data-anime]"), results = from("[data-results]");
    const form = from("[data-create]"), status = from("[data-status]");
    const epWrap = from("[data-ep-wrap]");
    let selected, searchRevision = 0, searchTimer;
    onLeave(() => clearTimeout(searchTimer));
    const choose = title => {
      selected = title;
      const isMovie = title.mediaKind === "movie" || /^catalog:movie:/.test(String(idOf(title) || ""));
      form.hidden = false;
      form.elements.name.value = String(title.title || "").slice(0, 60);
      form.elements.episode.value = isMovie ? 1 : Math.max(1, Number(query.get("episode")) || 1);
      if (epWrap) epWrap.hidden = isMovie;
      const hasDub = isMovie || title.mediaKind === "series" || !!title.episodes?.dub;
      form.elements.audio.value = query.get("audio") === "dub" && hasDub ? "dub" : "sub";
      form.elements.audio.options[1].disabled = !hasDub;
      search.value = title.title;
      results.replaceChildren();
    };
    const links = rooms => rooms.map(room => `<a class="rt-watch-room-link" href="${routeFor(room.code)}"><b>${esc(room.name)}</b>
      <span>Episodio ${room.episode}${room.watching == null ? "" : " · " + room.watching + " viendo"}</span></a>`).join("");
    from("[data-recent]").innerHTML = links(store.get(recentKey, [])) || "<p>Todavía no hay salas recientes.</p>";
    try {
      const data = await service.request("list");
      if (!view.isConnected) return;
      from("[data-live]").innerHTML = links(data.rooms) || "<p>Ahora mismo no hay salas públicas.</p>";
    } catch (error) {
      if (view.isConnected) {
        status.textContent = statusFor(error);
        view.querySelectorAll("input, button").forEach(el => { el.disabled = true; });
      }
      return;
    }
    const refreshRooms = setInterval(async () => {
      try {
        const data = await service.request("list");
        if (view.isConnected) from("[data-live]").innerHTML = links(data.rooms) || "<p>Ahora mismo no hay salas públicas.</p>";
      } catch {}
    }, 15000);
    onLeave(() => clearInterval(refreshRooms));
    search.addEventListener("input", () => {
      clearTimeout(searchTimer);
      selected = null;
      form.hidden = true;
      const value = search.value.trim(), revision = ++searchRevision;
      results.replaceChildren();
      if (value.length < 2) return;
      searchTimer = setTimeout(async () => {
        try {
          const [animeRes, catalogRes] = await Promise.all([
            api("/titles?q=" + encodeURIComponent(value) + "&limit=4").catch(() => null),
            window.REOTAKU_MEDIA?.search ? window.REOTAKU_MEDIA.search(value, 4).catch(() => []) : Promise.resolve([])
          ]);
          if (!view.isConnected || revision !== searchRevision) return;
          const merged = [
            ...list(animeRes).slice(0, 4),
            ...(Array.isArray(catalogRes) ? catalogRes.slice(0, 4) : [])
          ];
          merged.forEach(title => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "btn sm";
            const tag = title.mediaKind === "movie" ? " · Película" : title.mediaKind === "series" ? " · Serie" : "";
            button.textContent = title.title + tag;
            button.onclick = () => choose(title);
            results.append(button);
          });
        } catch { if (revision === searchRevision) status.textContent = "No se pudo buscar el título."; }
      }, 240);
    });
    form.onsubmit = async event => {
      event.preventDefault();
      if (!selected) return;
      const button = form.querySelector("button"), input = new FormData(form);
      button.disabled = true;
      try {
        const data = await service.request("create", { name: input.get("name"), anime: encodeMediaId(idOf(selected)),
          episode: Number(input.get("episode")) || 1, audio: input.get("audio"), listed: input.has("listed") });
        if (view.isConnected) location.hash = routeFor(data.room.code);
      } catch (error) {
        status.textContent = statusFor(error);
      } finally { button.disabled = false; }
    };
    from("[data-join]").onsubmit = event => {
      event.preventDefault();
      const code = inviteCode(new FormData(event.currentTarget).get("code"));
      if (code) location.hash = routeFor(code);
      else status.textContent = "Introduce un código o enlace de invitación válido.";
    };
    const anime = query.get("anime");
    if (/^catalog:(?:movie|tv):\d{1,10}$/.test(anime || "") && window.REOTAKU_MEDIA?.meta) {
      window.REOTAKU_MEDIA.meta(anime).then((data) => {
        if (data && view.isConnected && !search.value) choose(data);
      }).catch(() => {});
    } else if (/^[1-9]\d{0,9}$/.test(anime || "")) {
      api("/series/" + anime).then(({ data }) => {
        if (data && view.isConnected && !search.value) choose(data);
      }).catch(() => {});
    }
  }

  async function roomView(view, code, recentKey) {
    const first = await service.request("join", { code });
    if (!view.isConnected) return;
    const { room } = first;
    const recent = store.get(recentKey, []);
    store.set(recentKey, [{ code, name: room.name, episode: room.episode },
      ...recent.filter(item => item.code !== code)].slice(0, 8));
    view.innerHTML = `<a href="#/together">Ver juntos</a><header class="rt-watch-hero"><h1>${esc(room.name)}</h1>
      <p data-room-info></p><div class="rt-watch-actions"><button class="btn white" data-invite>Invitar</button>
      <a class="btn sm" href="#/together">Salir</a>
      ${room.host ? '<button class="btn sm" data-close>Cerrar sala</button>' : ""}</div></header>
      <div class="rt-watch-room-layout"><div><div class="rt-watch-player" data-player></div>
      <p role="status" data-status></p></div>
      <section><h2>Chat de la sala</h2><div class="rt-watch-chat" data-messages></div>
      <form data-say><label>Mensaje<input name="body" required maxlength="400"></label>
      <button class="btn sm">Enviar</button></form></section></div>`;
    const from = selector => view.querySelector(selector);
    const root = from("[data-player]"), status = from("[data-status]");
    let state = first, networkBusy = false, refreshQueued = false, commandQueued, mount, stopSync;
    let lastCorrection = -Infinity, retryTimer, updateTimer, stopped = false;
    const target = data => {
      const elapsed = (Date.parse(data.serverTime) - Date.parse(data.room.changedAt)) / 1000;
      return data.room.position + (data.room.playing ? Math.max(0, elapsed) : 0);
    };
    const stop = () => {
      if (stopped) return;
      stopped = true;
      clearTimeout(updateTimer); clearTimeout(retryTimer); clearInterval(stopSync);
      unsubscribe();
      if (mount) {
        mount.player.exitFullscreen();
        mount.player.destroy();
        if (player === mount.player) player = null;
        mount = null;
      }
    };
    const pending = (values = {}) => {
      if (stopped || !room.host || !view.isConnected) return;
      commandQueued = { ...commandQueued, ...values };
      clearTimeout(updateTimer);
      updateTimer = setTimeout(run, 140);
    };
    const render = () => {
      const current = state.room;
      const decoded = decodeMediaId(current.anime);
      const epLabel = decoded.mediaKind === "movie" ? "Película" : `Episodio ${current.episode}`;
      from("[data-room-info]").textContent = `${epLabel} · ${state.watching} viendo · ${current.host ? "Eres el anfitrión" : "Sincronizado con el anfitrión"}`;
      const box = from("[data-messages]");
      const lastId = state.messages.at(-1)?.id || 0;
      if (box.dataset.last !== String(lastId)) {
        box.dataset.last = String(lastId);
        box.innerHTML = state.messages.map(item => `<p><b>${item.mine ? "Tú" : item.host ? "Anfitrión" : "Participante"}</b> ${esc(item.body)}</p>`).join("");
        box.scrollTop = box.scrollHeight;
      }
      if (mount?.episode !== current.episode || mount?.audio !== current.audio) {
        const previous = mount;
        mount = null;
        previous?.player.exitFullscreen();
        previous?.player.destroy();
        const instance = new RPFacade(root, { anime: decoded.anime, mediaKind: decoded.mediaKind, episode: current.episode, lang: current.audio,
          start: target(state), autoplay: false, resumeImmediately: true, autoSkip: false,
          autoNext: decoded.mediaKind !== "movie" && current.host && settings.autoNext, seriesTitle: current.name,
          onRoomEpisode: (episode, audio) => {
            const nextEpisode = episode !== current.episode;
            const time = mount?.player.impl?.v?.currentTime || 0;
            pending({ episode, audio, position: nextEpisode ? 0 : time, ...(nextEpisode ? { playing: true } : {}) });
          } });
        mount = { player: instance, episode: current.episode, audio: current.audio };
        player = instance;
        instance.on("ready", () => applyPlayback(true));
        instance.on("error", () => { status.textContent = "No se pudo cargar el episodio."; });
        if (current.host) ["play", "pause", "seeked", "ended"].forEach(event => {
          instance.on(event, () => { if (mount?.player === instance && !mount.applying) pending(); });
        });
      } else if (!current.host) applyPlayback();
    };
    async function applyPlayback(initial = false) {
      const active = mount;
      const video = active?.player.impl?.v;
      if (!video || video.readyState < 1 || active.applying) return;
      active.applying = true;
      try {
        const desired = Math.min(target(state), Number.isFinite(video.duration) ? video.duration : Infinity);
        if (Math.abs(video.currentTime - desired) > (state.room.playing ? 1.8 : .45) &&
            (initial || performance.now() - lastCorrection > 2200)) {
          video.currentTime = desired;
          lastCorrection = performance.now();
        }
        if (state.room.playing && video.paused) await video.play().catch(() => {
          status.textContent = "Pulsa Reproducir para sincronizar el vídeo.";
        });
        if (!state.room.playing && !video.paused) video.pause();
      } finally { active.applying = false; }
    }
    async function run() {
      if (stopped || networkBusy || !view.isConnected) return;
      networkBusy = true;
      try {
        if (commandQueued) {
          const video = mount?.player.impl?.v, values = commandQueued;
          commandQueued = null;
          state = await service.request("state", { code, version: state.room.version, episode: state.room.episode,
            audio: state.room.audio, position: video?.currentTime || 0, playing: !!video && !video.paused && !video.ended, ...values });
        } else {
          refreshQueued = false;
          state = await service.request("snapshot", { code });
        }
        if (!stopped && view.isConnected) render();
      } catch (error) {
        if (view.isConnected) status.textContent = error?.code === "40001" ? "Se actualizó la sala desde otro dispositivo." : statusFor(error);
        if (error?.code === "P0002") stop();
        if (error?.code === "40001") refreshQueued = true;
      } finally {
        networkBusy = false;
        if (!stopped && (refreshQueued || commandQueued)) {
          clearTimeout(retryTimer);
          retryTimer = setTimeout(run, 100);
        }
      }
    }
    const refresh = () => { refreshQueued = true; void run(); };
    const unsubscribe = service.subscribe(room.id, refresh, event => {
      if (event === "SUBSCRIBED") refresh();
    });
    stopSync = setInterval(refresh, 10000);
    onLeave(() => { stop(); service.request("leave", { code }).catch(() => {}); });
    from("[data-invite]").onclick = async () => {
      const url = location.origin + "/" + routeFor(code);
      try { await navigator.clipboard.writeText(url); status.textContent = "Enlace copiado."; }
      catch { status.textContent = "Código de invitación: " + code; }
    };
    const close = from("[data-close]");
    if (close) close.onclick = async () => {
      try { await service.request("close", { code }); if (view.isConnected) location.hash = "#/together"; }
      catch (error) { status.textContent = statusFor(error); }
    };
    from("[data-say]").onsubmit = async event => {
      event.preventDefault();
      const field = event.currentTarget.elements.body;
      try { await service.request("say", { code, body: field.value }); field.value = ""; refresh(); }
      catch (error) { status.textContent = error?.code === "22023" ? "Espera antes de enviar otro mensaje." : statusFor(error); }
    };
    render();
  }

  window.REOTAKU_WATCH_TOGETHER = async query => {
    query ||= new URLSearchParams();
    const code = query.get("r") || "";
    const view = document.createElement("div");
    view.className = "wrap page rt-watch";
    app.replaceChildren(view);
    document.title = "Ver juntos — RE:OTAKU";
    view.innerHTML = '<h1>Ver juntos</h1><p role="status">Consultando salas…</p>';
    try {
      const account = await service.accountId();
      if (!account) {
        if (view.isConnected) {
          const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
          view.innerHTML = '<div class="gl-tg"><span class="gl-tg-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16 14.2c2.4-.2 4.1 1.4 4.6 4.3"/></svg></span><h1>Ver juntos</h1><p>Mira un episodio a la vez que tus amigos.</p><ul>' + ["Crea una sala y comparte el código", "Play, pausa y saltos para todos a la vez", "Chat mientras veis el episodio"].map((t) => "<li>" + tick + t + "</li>").join("") + '</ul><button type="button">Iniciar sesión</button></div>';
          view.querySelector("button").onclick = () => loginModal99("login");
        }
        return;
      }
      if (!view.isConnected) return;
      if (code && !validCode(code)) throw { code: "P0002" };
      const recentKey = "watch-room-recent:" + account;
      await (code ? roomView(view, code.toLowerCase(), recentKey) : lobby(view, query, recentKey));
    } catch (error) {
      if (view.isConnected) view.innerHTML = `<h1>Ver juntos</h1><p role="status">${statusFor(error)}</p>
        <a class="btn sm" href="${code ? "#/together" : "#/"}">Volver</a>`;
    }
  };
})();
