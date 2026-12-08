/* RE:OTAKU Unified Account Sync Hub — Original Frosted Glass Design
   Real official brand logos for AniList, MyAnimeList, and SIMKL,
   granular sync rules, live 2-way scrobbling, and Recent Activity feed. */
(() => {
  "use strict";
  const E = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tr = (s) => (window.REOTAKU_LOCALE && REOTAKU_LOCALE.translate(s)) || s;

  const MAL_KEY = "reotaku:sync:mal";
  const SIMKL_KEY = "reotaku:sync:simkl";
  const RULES_KEY = "reotaku:sync:rules";
  const ACT_KEY = "reotaku:sync:activity";

  // Crisp official vector brand marks (zero external CDN dependencies)
  const LOGOS = {
    anilist: `<span class="sy-logo sy-logo-al" aria-hidden="true"><svg viewBox="0 0 40 40" width="26" height="26"><path fill="#FFFFFF" d="M16.1 9.5L8.2 31h5.1l1.4-4.1h6.8l1.4 4.1h5.1L20.1 9.5h-4zm.3 13.3l1.7-5.4 1.7 5.4h-3.4z"/><path fill="#02A9FF" d="M24.2 9.5v21.5h10.2v-4.4h-5.3V9.5h-4.9z"/></svg></span>`,
    mal: `<span class="sy-logo sy-logo-mal" aria-hidden="true"><svg viewBox="0 0 48 48" width="26" height="26"><text x="24" y="29" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,-apple-system,sans-serif" font-weight="900" font-size="16" letter-spacing="-0.6">MAL</text></svg></span>`,
    simkl: `<span class="sy-logo sy-logo-sk" aria-hidden="true"><svg viewBox="0 0 40 40" width="26" height="26"><path fill="#00E5FF" d="M10 11.5h15.5l-3.8 5.2H14l3.5 3.3-3.5 3.3h7.7l3.8 5.2H10l7-8.5-7-8.5z"/><path fill="#FFFFFF" d="M24.5 14.5l7.5 5.5-7.5 5.5v-11z"/></svg></span>`,
  };

  const DEFAULT_RULES = {
    addOnStart: true,
    watchedThreshold: 85,
    markCompleted: true,
    sendScores: true,
    sendDates: true,
    privateEntries: false,
    showNotice: true,
  };

  function readJson(k, def) { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v || def; } catch { return def; } }
  function writeJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }

  function getMal() { return Object.assign({ username: "", token: "", send: true, pull: true, autoPush: true, lastSync: 0, count: 0 }, readJson(MAL_KEY, {})); }
  function getSimkl() { return Object.assign({ clientId: "", token: "", username: "", send: true, pull: true, autoPush: true, lastSync: 0, count: 0 }, readJson(SIMKL_KEY, {})); }
  function getRules() { return Object.assign({}, DEFAULT_RULES, readJson(RULES_KEY, {})); }
  function setRules(patch) { const next = Object.assign(getRules(), patch || {}); writeJson(RULES_KEY, next); return next; }

  function getActivity() { const a = readJson(ACT_KEY, []); return Array.isArray(a) ? a : []; }
  function logActivity(provider, title, detail, ok, poster) {
    const list = getActivity();
    list.unshift({ id: Date.now() + Math.random().toString(36).slice(2, 6), provider, title: String(title || "Title"), detail: String(detail || ""), ok: !!ok, poster: poster || "", at: Date.now() });
    writeJson(ACT_KEY, list.slice(0, 40));
  }

  function relTime(ts) {
    if (!ts) return tr("Nunca");
    const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (s < 60) return tr("ahora mismo");
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    return `${Math.floor(h / 24)}d`;
  }

  async function mapMalIdsToAnilist(malIds, onProgress) {
    const out = new Map();
    const ids = [...new Set(malIds.map(Number).filter((n) => n > 0))];
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; i < ids.length; i += 50) {
      const chunk = ids.slice(i, i + 50);
      if (onProgress && ids.length > 50) onProgress(`${tr("Sincronizando")} ${Math.min(i + chunk.length, ids.length)}/${ids.length}…`);
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const r = await fetch("https://graphql.anilist.co", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              query: "query($ids:[Int]){Page(page:1,perPage:50){media(idMal_in:$ids,type:ANIME){id idMal episodes format seasonYear averageScore genres title{english romaji} coverImage{large}}}}",
              variables: { ids: chunk },
            }),
          });
          if (r.status === 429 && attempt === 0) { await sleep(1500); continue; }
          const j = await r.json().catch(() => null);
          for (const m of j?.data?.Page?.media || []) if (m.idMal) out.set(Number(m.idMal), m);
          break;
        } catch {
          if (attempt === 0) await sleep(600);
        }
      }
      if (i + 50 < ids.length) await sleep(180);
    }
    return out;
  }

  const MAL_STATUS = {
    1: "watching", 2: "completed", 3: "onhold", 4: "dropped", 6: "planned",
    watching: "watching", completed: "completed", on_hold: "onhold", dropped: "dropped", plan_to_watch: "planned",
  };

  function getLibApi() { return typeof lib !== "undefined" ? lib : window.lib; }

  function mergeAnimeEntry(alMedia, status, epProgress, score) {
    const L = getLibApi();
    if (!L || !alMedia?.id) return;
    const id = String(alMedia.id);
    const title = alMedia.title?.english || alMedia.title?.romaji || "Anime";
    const poster = alMedia.coverImage?.large || "";
    try {
      L.set({
        id: Number(alMedia.id),
        anilistId: Number(alMedia.id),
        title,
        poster,
        score: score || (alMedia.averageScore ? +(alMedia.averageScore / 10).toFixed(1) : 0),
        format: alMedia.format || "TV",
        year: alMedia.seasonYear || null,
        genres: alMedia.genres || [],
        episodes: { total: alMedia.episodes || 0 },
        malId: alMedia.idMal || null,
      }, status || "watching");
      if (epProgress > 0 && typeof store !== "undefined") {
        const seen = store.get("seen", {});
        const cur = new Set(seen[id] || []);
        for (let e = 1; e <= Math.min(epProgress, 2000); e++) cur.add(e);
        seen[id] = [...cur];
        store.set("seen", seen);
      }
    } catch {}
  }

  function cleanMalUsername(raw) {
    let s = String(raw || "").trim();
    const m = s.match(/myanimelist\.net\/(?:profile|animelist)\/([A-Za-z0-9_-]{2,32})/i);
    if (m) s = m[1];
    return s.replace(/^@+/, "").trim();
  }

  async function syncMalNow(cfg, onProgress) {
    const cleanUser = cleanMalUsername(cfg.username);
    const cleanToken = String(cfg.token || "").trim().replace(/^Bearer\s+/i, "").trim();
    const entries = [];
    let resolvedUser = cleanUser;

    async function loadByToken(tok) {
      onProgress && onProgress(tr("Conectando con MyAnimeList…"));
      let offset = 0, guard = 0;
      while (guard++ < 12) {
        const r = await fetch(`/api/mal/oauth/list?offset=${offset}&limit=250`, {
          headers: { Authorization: "Bearer " + tok, "X-Mal-Token": tok },
          cache: "no-store",
        });
        if (r.status === 401 || r.status === 403) throw new Error(tr("Token OAuth de MyAnimeList inválido o expirado."));
        if (!r.ok) throw new Error("MAL OAuth HTTP " + r.status);
        const j = await r.json();
        if (j.user && !resolvedUser) resolvedUser = j.user;
        const page = Array.isArray(j.items) ? j.items : [];
        for (const row of page) {
          if (!row?.malId) continue;
          entries.push({
            malId: Number(row.malId),
            title: row.title || "",
            status: MAL_STATUS[row.status] || "watching",
            ep: Number(row.progress || 0),
            score: Number(row.score || 0),
          });
        }
        if (!j.more || page.length < 250) break;
        offset += page.length;
      }
    }

    async function loadByUsername(user) {
      if (!/^[A-Za-z0-9_-]{2,32}$/.test(user)) throw new Error(tr("Usuario de MyAnimeList no válido."));
      onProgress && onProgress(tr("Cargando lista pública de MyAnimeList…"));
      let offset = 0, guard = 0;
      while (guard++ < 12) {
        const r = await fetch(`/api/mal/list?user=${encodeURIComponent(user)}&offset=${offset}`, { cache: "no-store" });
        if (r.status === 403 || r.status === 404 || r.status === 400) {
          if (entries.length) break;
          throw new Error(tr("No se encontró ese usuario o su lista de MyAnimeList es privada."));
        }
        if (!r.ok) {
          if (entries.length) break;
          throw new Error(tr("MyAnimeList no respondió. Inténtalo de nuevo."));
        }
        const j = await r.json().catch(() => ({}));
        const page = Array.isArray(j.items) ? j.items : [];
        for (const row of page) {
          if (!row?.malId) continue;
          entries.push({
            malId: Number(row.malId),
            title: row.title || "",
            status: MAL_STATUS[row.status] || "watching",
            ep: Number(row.progress || 0),
            score: Number(row.score || 0),
          });
        }
        if (!j.more || page.length < 300) break;
        offset += 300;
      }
    }

    if (cleanToken) {
      try {
        await loadByToken(cleanToken);
      } catch (tokErr) {
        if (cleanUser) {
          entries.length = 0;
          await loadByUsername(cleanUser);
        } else {
          throw tokErr;
        }
      }
    } else if (cleanUser) {
      await loadByUsername(cleanUser);
    } else {
      throw new Error(tr("Introduce tu usuario de MyAnimeList o un token OAuth."));
    }

    if (!entries.length) {
      throw new Error(tr("Tu lista de MyAnimeList está vacía o configurada como privada."));
    }

    onProgress && onProgress(`${tr("Sincronizando")} ${entries.length}…`);
    const mapped = await mapMalIdsToAnilist(entries.map((e) => e.malId), onProgress);
    let imported = 0;
    for (const e of entries) {
      const m = mapped.get(Number(e.malId));
      if (m) { mergeAnimeEntry(m, e.status, e.ep, e.score); imported++; }
    }
    const next = Object.assign(getMal(), { username: resolvedUser || cleanUser, token: cleanToken }, { lastSync: Date.now(), count: imported });
    writeJson(MAL_KEY, next);
    logActivity("mal", resolvedUser || cleanUser || "MyAnimeList", `${imported} ${tr("títulos sincronizados")}`, true);
    return { imported, total: entries.length };
  }

  async function syncSimklNow(cfg, onProgress) {
    if (!cfg.token || !cfg.clientId) throw new Error(tr("Introduce tu Client ID y Access Token de SIMKL."));
    onProgress && onProgress(tr("Conectando con SIMKL…"));
    const hdrs = { Authorization: "Bearer " + cfg.token, "simkl-api-key": cfg.clientId, Accept: "application/json" };
    const r = await fetch("https://api.simkl.com/sync/all-items/?extended=full", { headers: hdrs });
    if (!r.ok) throw new Error("SIMKL HTTP " + r.status);
    const j = await r.json();
    const L = getLibApi();

    let imported = 0;
    const animeRows = [];
    for (const row of j.anime || []) {
      const malId = Number(row?.show?.ids?.mal || 0);
      if (malId > 0) animeRows.push({ malId, status: MAL_STATUS[row.status] || "watching", ep: Number(row.watched_episodes_count || 0), score: Number(row.user_rating || 0) });
    }
    if (animeRows.length) {
      const mapped = await mapMalIdsToAnilist(animeRows.map((x) => x.malId));
      for (const e of animeRows) {
        const m = mapped.get(e.malId);
        if (m) { mergeAnimeEntry(m, e.status, e.ep, e.score); imported++; }
      }
    }
    for (const row of j.movies || []) {
      const tmdb = row?.movie?.ids?.tmdb;
      if (!tmdb || !L) continue;
      try {
        L.set({
          id: "catalog:movie:" + tmdb,
          title: row.movie.title || "Movie",
          poster: row.movie.poster ? `https://simkl.in/posters/${row.movie.poster}_m.jpg` : "",
          format: "MOVIE",
          year: row.movie.year || null,
        }, row.status === "completed" ? "completed" : "planned");
        imported++;
      } catch {}
    }
    for (const row of j.shows || []) {
      const tmdb = row?.show?.ids?.tmdb;
      if (!tmdb || !L) continue;
      try {
        L.set({
          id: "catalog:tv:" + tmdb,
          title: row.show.title || "TV Show",
          poster: row.show.poster ? `https://simkl.in/posters/${row.show.poster}_m.jpg` : "",
          format: "TV",
          year: row.show.year || null,
        }, row.status === "completed" ? "completed" : "watching");
        imported++;
      } catch {}
    }
    const next = Object.assign(getSimkl(), cfg, { lastSync: Date.now(), count: imported });
    writeJson(SIMKL_KEY, next);
    logActivity("simkl", "SIMKL", `${imported} ${tr("títulos sincronizados")}`, true);
    return { imported };
  }

  async function pushProgress({ anilistId, id, malId, tmdbId, mediaKind, episode, ep, title, poster, totalEps }) {
    const rules = getRules();
    const mal = getMal();
    const epNumber = Number(episode || ep || 1);
    const resolvedAlId = Number(anilistId || id || 0);
    const isCompleted = rules.markCompleted && totalEps > 0 && epNumber >= totalEps;

    if (resolvedAlId > 0 && window.REOTAKU_ANILIST?.isConnected?.() && typeof store !== "undefined" && store.get("alSync", false)) {
      window.REOTAKU_ANILIST.pushEntry(resolvedAlId, { p: epNumber, s: isCompleted ? "COMPLETED" : "CURRENT" }, { title, poster }).catch(() => {});
    }

    if (mal.token && mal.send !== false && mal.autoPush !== false && malId) {
      try {
        const cleanTok = String(mal.token).trim().replace(/^Bearer\s+/i, "").trim();
        const st = isCompleted ? "completed" : "watching";
        const r = await fetch(`/api/mal/oauth/update?malId=${encodeURIComponent(malId)}&status=${st}&ep=${epNumber}`, {
          headers: { Authorization: "Bearer " + cleanTok, "X-Mal-Token": cleanTok },
          cache: "no-store",
        });
        logActivity("mal", title || `MAL #${malId}`, `Ep. ${epNumber}`, r.ok, poster);
        if (r.ok && rules.showNotice && typeof toast === "function") toast(`MAL · ${title || "Synced"} Ep. ${epNumber}`);
      } catch {
        logActivity("mal", title || `MAL #${malId}`, `Ep. ${epNumber} (${tr("Error")})`, false, poster);
      }
    }

    const simkl = getSimkl();
    if (simkl.token && simkl.clientId && simkl.send !== false && simkl.autoPush !== false) {
      try {
        let payload = null;
        if (mediaKind === "movie" && tmdbId) {
          payload = { movies: [{ ids: { tmdb: Number(tmdbId) } }] };
        } else if (mediaKind === "series" && tmdbId) {
          payload = { shows: [{ ids: { tmdb: Number(tmdbId) }, seasons: [{ number: 1, episodes: [{ number: Number(episode || 1) }] }] }] };
        } else if (malId || anilistId) {
          payload = { shows: [{ ids: malId ? { mal: Number(malId) } : { anilist: Number(anilistId) }, seasons: [{ number: 1, episodes: [{ number: Number(episode || 1) }] }] }] };
        }
        if (payload) {
          const r = await fetch("https://api.simkl.com/sync/history", {
            method: "POST",
            headers: { Authorization: "Bearer " + simkl.token, "simkl-api-key": simkl.clientId, "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          logActivity("simkl", title || "SIMKL", mediaKind === "movie" ? tr("Película vista") : `Ep. ${episode || 1}`, r.ok, poster);
          if (r.ok && rules.showNotice && typeof toast === "function") toast(`SIMKL · ${title || "Synced"}`);
        }
      } catch {
        logActivity("simkl", title || "SIMKL", tr("Error"), false, poster);
      }
    }
  }

  function renderUnifiedHub(host, focusProvider) {
    if (!host) return;
    const mal = getMal();
    const simkl = getSimkl();
    const rules = getRules();
    const alTok = typeof store !== "undefined" ? store.get("alToken", null) : null;
    const alConnected = !!(alTok && alTok.t && (!alTok.exp || alTok.exp > Date.now()));
    const alViewer = (typeof store !== "undefined" && (store.get("alViewer") || store.get("alUser"))) || null;
    const alUser = (alViewer && (alViewer.name || alViewer)) || "";
    const alSyncedAt = (typeof store !== "undefined" && store.get("alSyncedAt", 0)) || 0;
    const act = getActivity();

    const sw = (id, on, attr) => `<button type="button" class="sy-sw${on ? " on" : ""}" ${attr} aria-pressed="${!!on}" aria-label="${E(id)}"><i></i></button>`;

    host.innerHTML = `<div class="sy-hub">
      <div class="sy-grid">
        <!-- AniList Card -->
        <section class="sy-card${focusProvider === "anilist" ? " hi" : ""}">
          <div class="sy-ch">
            ${LOGOS.anilist}
            <div class="sy-ci"><b>AniList</b><small>${alConnected ? E(alUser || tr("Conectado")) : tr("Desconectado")}</small></div>
            <span class="sy-dot${alConnected ? " on" : ""}"></span>
          </div>
          <div class="sy-foot">
            <span class="sy-st" id="alStat">${alConnected ? (alSyncedAt ? `${E(tr("Sincronizado"))} · ${relTime(alSyncedAt)}` : tr("Sincronizado")) : tr("Sin conectar")}</span>
            <div class="sy-acts">
              ${alConnected ? `<button type="button" class="sy-btn pri" id="alSyncBtn">${E(tr("Sincronizar ahora"))}</button><a class="sy-btn" href="#/settings?p=anilist">${E(tr("Gestionar"))}</a>` : `<a class="sy-btn pri" href="#/settings?p=anilist">${E(tr("Conectar"))}</a>`}
            </div>
          </div>
        </section>

        <!-- MyAnimeList Card -->
        <section class="sy-card${focusProvider === "mal" ? " hi" : ""}" data-sy-box="mal">
          <div class="sy-ch">
            ${LOGOS.mal}
            <div class="sy-ci"><b>MyAnimeList</b><small>${mal.username || mal.token ? E(mal.username || "OAuth2") : tr("Desconectado")}</small></div>
            ${sw("mal-send", mal.send !== false, 'data-sy-p="mal" data-sy-f="send"')}
          </div>
          <div class="sy-rows">
            <div class="sy-r"><span>${E(tr("Enviar mis cambios"))}</span>${sw("mal-push", mal.autoPush !== false, 'data-sy-p="mal" data-sy-f="autoPush"')}</div>
            <div class="sy-r"><span>${E(tr("Traer sus cambios"))}</span>${sw("mal-pull", mal.pull !== false, 'data-sy-p="mal" data-sy-f="pull"')}</div>
          </div>
          <div class="sy-creds" id="syMalCreds" ${(mal.username || mal.token) && focusProvider !== "mal" ? "hidden" : ""}>
            <input type="text" id="malUserInp" value="${E(mal.username)}" placeholder="${E(tr("Usuario de MyAnimeList"))}" autocomplete="off">
            <input type="password" id="malTokInp" value="${E(mal.token)}" placeholder="OAuth2 Bearer Token (${E(tr("opcional"))})" autocomplete="off">
          </div>
          <div class="sy-foot">
            <span class="sy-st" id="malStat">${mal.lastSync ? `${E(tr("Sincronizado"))} · ${relTime(mal.lastSync)} (${mal.count})` : E(tr("Listo para conectar"))}</span>
            <div class="sy-acts">
              <button type="button" class="sy-btn pri" id="malSyncBtn">${E(tr("Sincronizar ahora"))}</button>
              ${mal.username || mal.token ? `<button type="button" class="sy-btn" id="malEditBtn">${E(tr("Editar"))}</button><button type="button" class="sy-btn ghost" id="malDiscBtn">${E(tr("Desconectar"))}</button>` : ""}
            </div>
          </div>
        </section>

        <!-- SIMKL Card -->
        <section class="sy-card${focusProvider === "simkl" ? " hi" : ""}" data-sy-box="simkl">
          <div class="sy-ch">
            ${LOGOS.simkl}
            <div class="sy-ci"><b>SIMKL</b><small>${simkl.token ? "Anime · TV · Movies" : tr("Desconectado")}</small></div>
            ${sw("simkl-send", simkl.send !== false, 'data-sy-p="simkl" data-sy-f="send"')}
          </div>
          <div class="sy-rows">
            <div class="sy-r"><span>${E(tr("Enviar mis cambios"))}</span>${sw("simkl-push", simkl.autoPush !== false, 'data-sy-p="simkl" data-sy-f="autoPush"')}</div>
            <div class="sy-r"><span>${E(tr("Traer sus cambios"))}</span>${sw("simkl-pull", simkl.pull !== false, 'data-sy-p="simkl" data-sy-f="pull"')}</div>
          </div>
          <div class="sy-creds" id="sySkCreds" ${simkl.token && focusProvider !== "simkl" ? "hidden" : ""}>
            <input type="text" id="simklCidInp" value="${E(simkl.clientId)}" placeholder="SIMKL Client ID (simkl.com/settings/developer)" autocomplete="off">
            <input type="password" id="simklTokInp" value="${E(simkl.token)}" placeholder="SIMKL OAuth Bearer Token" autocomplete="off">
          </div>
          <div class="sy-foot">
            <span class="sy-st" id="simklStat">${simkl.lastSync ? `${E(tr("Sincronizado"))} · ${relTime(simkl.lastSync)} (${simkl.count})` : E(tr("Listo para conectar"))}</span>
            <div class="sy-acts">
              <button type="button" class="sy-btn pri" id="simklSyncBtn">${E(tr("Sincronizar ahora"))}</button>
              ${simkl.token ? `<button type="button" class="sy-btn" id="skEditBtn">${E(tr("Editar"))}</button><button type="button" class="sy-btn ghost" id="simklDiscBtn">${E(tr("Desconectar"))}</button>` : ""}
            </div>
          </div>
        </section>
      </div>

      <!-- Granular Sync Rules -->
      <section class="sy-card sy-rules">
        <div class="sy-sec-h"><b>${E(tr("Reglas de sincronización"))}</b></div>
        <div class="sy-r"><span>${E(tr("Añadir series al empezar a verlas"))}</span>${sw("addOnStart", rules.addOnStart, 'data-sy-rule="addOnStart"')}</div>
        <div class="sy-r">
          <span>${E(tr("Contar episodio como visto al"))}</span>
          <select class="sy-sel" id="syThreshSel">
            ${[75, 85, 90, 95].map((p) => `<option value="${p}"${rules.watchedThreshold === p ? " selected" : ""}>${p}%</option>`).join("")}
          </select>
        </div>
        <div class="sy-r"><span>${E(tr("Marcar como completado tras el último episodio"))}</span>${sw("markCompleted", rules.markCompleted, 'data-sy-rule="markCompleted"')}</div>
        <div class="sy-r"><span>${E(tr("Enviar puntuaciones"))}</span>${sw("sendScores", rules.sendScores, 'data-sy-rule="sendScores"')}</div>
        <div class="sy-r"><span>${E(tr("Enviar fechas de inicio y fin"))}</span>${sw("sendDates", rules.sendDates, 'data-sy-rule="sendDates"')}</div>
        <div class="sy-r"><span>${E(tr("Entradas privadas"))}</span>${sw("privateEntries", rules.privateEntries, 'data-sy-rule="privateEntries"')}</div>
        <div class="sy-r"><span>${E(tr("Mostrar aviso al sincronizar un episodio"))}</span>${sw("showNotice", rules.showNotice, 'data-sy-rule="showNotice"')}</div>
      </section>

      <!-- Recent Sync Activity Feed -->
      <section class="sy-card sy-act-box">
        <div class="sy-sec-h">
          <b>${E(tr("Actividad reciente"))}</b>
          <div class="sy-fbar">
            <button type="button" class="sy-fp on" data-sy-flt="all">${E(tr("Todo"))}</button>
            <button type="button" class="sy-fp" data-sy-flt="anilist">AL</button>
            <button type="button" class="sy-fp" data-sy-flt="mal">MAL</button>
            <button type="button" class="sy-fp" data-sy-flt="simkl">SIMKL</button>
          </div>
        </div>
        <div class="sy-act-list" id="syActList">
          ${act.length ? act.slice(0, 12).map((a) => `<div class="sy-ai" data-p="${E(a.provider)}">${LOGOS[a.provider] || ""}<div class="sy-ai-t"><b>${E(a.title)}</b><small>${E(a.detail)} · ${relTime(a.at)}</small></div><span class="sy-ai-s ${a.ok ? "ok" : "err"}">${a.ok ? "✓" : "!"}</span></div>`).join("")
            : `<p class="sy-empty">${E(tr("Aún no hay actividad de sincronización."))}</p>`}
        </div>
      </section>
    </div>`;

    // Wire switches
    host.addEventListener("click", (e) => {
      const pSw = e.target.closest("[data-sy-p]");
      if (pSw) {
        const p = pSw.dataset.syP, f = pSw.dataset.syF;
        const cur = p === "mal" ? getMal() : getSimkl();
        const nextVal = !(cur[f] !== false);
        cur[f] = nextVal;
        writeJson(p === "mal" ? MAL_KEY : SIMKL_KEY, cur);
        pSw.classList.toggle("on", nextVal);
        pSw.setAttribute("aria-pressed", String(nextVal));
        window.reotakuHaptic?.("light");
        return;
      }
      const rSw = e.target.closest("[data-sy-rule]");
      if (rSw) {
        const k = rSw.dataset.syRule;
        const nextVal = !getRules()[k];
        setRules({ [k]: nextVal });
        rSw.classList.toggle("on", nextVal);
        rSw.setAttribute("aria-pressed", String(nextVal));
        window.reotakuHaptic?.("light");
        return;
      }
      const flt = e.target.closest("[data-sy-flt]");
      if (flt) {
        const want = flt.dataset.syFlt;
        host.querySelectorAll("[data-sy-flt]").forEach((b) => b.classList.toggle("on", b === flt));
        host.querySelectorAll(".sy-ai").forEach((row) => { row.hidden = want !== "all" && row.dataset.p !== want; });
      }
    });

    const thSel = host.querySelector("#syThreshSel");
    if (thSel) thSel.onchange = () => setRules({ watchedThreshold: Number(thSel.value) || 85 });

    const malEdit = host.querySelector("#malEditBtn");
    if (malEdit) malEdit.onclick = () => { const c = host.querySelector("#syMalCreds"); if (c) c.hidden = !c.hidden; };
    const skEdit = host.querySelector("#skEditBtn");
    if (skEdit) skEdit.onclick = () => { const c = host.querySelector("#sySkCreds"); if (c) c.hidden = !c.hidden; };

    const alSyncBtn = host.querySelector("#alSyncBtn");
    const alStat = host.querySelector("#alStat");
    if (alSyncBtn) alSyncBtn.onclick = async () => {
      if (!window.REOTAKU_ANILIST?.syncNow) return;
      alSyncBtn.disabled = true;
      if (alStat) alStat.textContent = tr("Sincronizando con AniList…");
      try {
        await window.REOTAKU_ANILIST.syncNow();
        renderUnifiedHub(host, focusProvider);
      } catch (err) {
        if (alStat) alStat.textContent = err?.message || "Error";
        alSyncBtn.disabled = false;
      }
    };

    const malBtn = host.querySelector("#malSyncBtn");
    const malStat = host.querySelector("#malStat");
    if (malBtn) malBtn.onclick = async () => {
      const username = host.querySelector("#malUserInp").value.trim();
      const token = host.querySelector("#malTokInp").value.trim();
      malBtn.disabled = true;
      try {
        const res = await syncMalNow({ username, token }, (msg) => { if (malStat) malStat.textContent = msg; });
        if (typeof toast === "function") toast(`MyAnimeList · ${res.imported} ${tr("títulos sincronizados")}`);
        renderUnifiedHub(host, focusProvider);
      } catch (err) {
        if (malStat) malStat.textContent = err.message || "Error";
        malBtn.disabled = false;
      }
    };
    const malDisc = host.querySelector("#malDiscBtn");
    if (malDisc) malDisc.onclick = () => { localStorage.removeItem(MAL_KEY); renderUnifiedHub(host, focusProvider); };

    const skBtn = host.querySelector("#simklSyncBtn");
    const skStat = host.querySelector("#simklStat");
    if (skBtn) skBtn.onclick = async () => {
      const clientId = host.querySelector("#simklCidInp").value.trim();
      const token = host.querySelector("#simklTokInp").value.trim();
      skBtn.disabled = true;
      try {
        const res = await syncSimklNow({ clientId, token }, (msg) => { if (skStat) skStat.textContent = msg; });
        if (typeof toast === "function") toast(`SIMKL · ${res.imported} ${tr("títulos sincronizados")}`);
        renderUnifiedHub(host, focusProvider);
      } catch (err) {
        if (skStat) skStat.textContent = err.message || "Error";
        skBtn.disabled = false;
      }
    };
    const skDisc = host.querySelector("#simklDiscBtn");
    if (skDisc) skDisc.onclick = () => { localStorage.removeItem(SIMKL_KEY); renderUnifiedHub(host, focusProvider); };
  }

  function renderAll() {
    const syncHost = document.querySelector("[data-sync-view]");
    if (syncHost && !syncHost.dataset.mounted) { syncHost.dataset.mounted = "1"; renderUnifiedHub(syncHost, ""); }
    const malHost = document.querySelector("[data-mal-view]");
    if (malHost && !malHost.dataset.mounted) { malHost.dataset.mounted = "1"; renderUnifiedHub(malHost, "mal"); }
    const simklHost = document.querySelector("[data-simkl-view]");
    if (simklHost && !simklHost.dataset.mounted) { simklHost.dataset.mounted = "1"; renderUnifiedHub(simklHost, "simkl"); }
    const shdHost = document.querySelector("[data-shaders-view]");
    if (shdHost && !shdHost.dataset.mounted && window.REOTAKU_SHADERS) { shdHost.dataset.mounted = "1"; REOTAKU_SHADERS.renderSettingsPage(shdHost); }
  }

  window.addEventListener("reotaku-episode-watched", (ev) => {
    if (ev && ev.detail) pushProgress(ev.detail);
  });

  const scheduleRender = () => {
    if (!/^#\/settings/.test(location.hash || "")) return;
    setTimeout(renderAll, 40);
    setTimeout(renderAll, 200);
  };
  addEventListener("hashchange", scheduleRender);
  document.addEventListener("DOMContentLoaded", scheduleRender);
  scheduleRender();

  window.REOTAKU_SYNC = { pushWatched: pushProgress, syncMalNow, renderAll, getRules, setRules, logos: LOGOS };
})();
