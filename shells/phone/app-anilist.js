/* AniList authorization-code OAuth. The client secret stays in the server's encrypted environment.
   Connect → verify → bring the account's own list (private lists too: the request carries the user's token)
   into the library, watched episodes and Continue watching. Every text exists in the seven app languages. */
(() => {
  "use strict";
  const REDIRECT = "com.reotaku.app://anilist-callback";
  const CLIENT = "58230";
  let viewer = null, message = "", busy = false;
  const escText = text => String(text || "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const LANGS = ["es", "en", "ja", "pt", "fr", "it", "de"];
  const S = {
    title: ["Conecta AniList", "Connect AniList", "AniList と連携", "Conectar AniList", "Connecter AniList", "Collega AniList", "AniList verbinden"],
    lead: ["Inicia sesión y trae tu lista, tus episodios vistos y lo que estás viendo. Tu progreso se guarda en AniList mientras ves.", "Sign in to bring your list, watched episodes and what you are watching. Your progress is saved to AniList as you watch.", "ログインしてリスト・視聴済みエピソード・視聴中の作品を取り込みます。視聴の進行は AniList に保存されます。", "Entre para trazer sua lista, episódios assistidos e o que está assistindo. Seu progresso é salvo no AniList enquanto assiste.", "Connectez-vous pour récupérer votre liste, vos épisodes vus et vos séries en cours. Votre progression est enregistrée sur AniList.", "Accedi per portare la tua lista, gli episodi visti e ciò che stai guardando. I progressi vengono salvati su AniList.", "Melde dich an, um deine Liste, gesehene Folgen und laufende Serien zu übernehmen. Dein Fortschritt wird auf AniList gespeichert."],
    signin: ["Iniciar sesión con AniList", "Sign in with AniList", "AniList でログイン", "Entrar com AniList", "Se connecter avec AniList", "Accedi con AniList", "Mit AniList anmelden"],
    connect: ["Conectar AniList", "Connect AniList", "AniList と連携", "Conectar AniList", "Connecter AniList", "Collega AniList", "AniList verbinden"],
    connected: ["Conectado como", "Connected as", "連携中のアカウント", "Conectado como", "Connecté en tant que", "Collegato come", "Verbunden als"],
    import: ["Traer mi lista y progreso", "Import my list and progress", "リストと進行状況を取り込む", "Importar minha lista e progresso", "Importer ma liste et ma progression", "Importa lista e progressi", "Liste und Fortschritt übernehmen"],
    syncNow: ["Sincronizar ahora", "Sync now", "今すぐ同期", "Sincronizar agora", "Synchroniser", "Sincronizza ora", "Jetzt synchronisieren"],
    syncing: ["Sincronizando con AniList…", "Syncing with AniList…", "AniList と同期中…", "Sincronizando com AniList…", "Synchronisation avec AniList…", "Sincronizzazione con AniList…", "Synchronisiere mit AniList…"],
    synced: ["Sincronizado · {s} enviados · {n} de AniList.", "Synced · {s} pushed · {n} updated.", "同期完了 · 送信 {s}件 · 更新 {n}件", "Sincronizado · {s} enviados · {n} atualizados.", "Synchronisé · {s} envoyés · {n} mis à jour.", "Sincronizzato · {s} inviati · {n} aggiornati.", "Synchronisiert · {s} gesendet · {n} aktualisiert."],
    syncFailed: ["No se pudo sincronizar con AniList.", "Could not sync with AniList.", "AniList と同期できませんでした。", "Não foi possível sincronizar com o AniList.", "Impossible de synchroniser avec AniList.", "Impossibile sincronizzare con AniList.", "AniList-Synchronisierung fehlgeschlagen."],
    verify: ["Verificar cuenta", "Verify account", "アカウントを確認", "Verificar conta", "Vérifier le compte", "Verifica account", "Konto prüfen"],
    disconnect: ["Desconectar", "Disconnect", "連携を解除", "Desconectar", "Déconnecter", "Scollega", "Trennen"],
    sync: ["Sincronizar progreso y cambios de lista", "Sync progress and list changes", "進行状況とリストの変更を同期", "Sincronizar progresso e mudanças na lista", "Synchroniser la progression et la liste", "Sincronizza progressi e lista", "Fortschritt und Listenänderungen synchronisieren"],
    syncNote: ["Envía a AniList los episodios completados y los nuevos cambios de estado.", "Sends completed episodes and new list status changes to AniList.", "視聴を終えたエピソードとリストの変更を AniList に送信します。", "Envia ao AniList os episódios concluídos e as mudanças de status.", "Envoie à AniList les épisodes terminés et les changements de statut.", "Invia ad AniList gli episodi completati e i cambi di stato.", "Sendet abgeschlossene Folgen und Statusänderungen an AniList."],
    browser: ["Inicia sesión en la ventana de AniList.", "Sign in in the AniList window.", "AniList の画面でログインしてください。", "Entre na janela do AniList.", "Connectez-vous dans la fenêtre AniList.", "Accedi nella finestra di AniList.", "Melde dich im AniList-Fenster an."],
    closed: ["Has cerrado la ventana de AniList.", "You closed the AniList window.", "AniList の画面を閉じました。", "Você fechou a janela do AniList.", "Fenêtre AniList fermée.", "Hai chiuso la finestra di AniList.", "AniList-Fenster geschlossen."],
    cantOpen: ["No se pudo abrir AniList.", "Could not open AniList.", "AniList を開けませんでした。", "Não foi possível abrir o AniList.", "Impossible d’ouvrir AniList.", "Impossibile aprire AniList.", "AniList konnte nicht geöffnet werden."],
    cantVerify: ["No se pudo verificar la cuenta de AniList.", "Could not verify the AniList account.", "AniList アカウントを確認できませんでした。", "Não foi possível verificar a conta.", "Impossible de vérifier le compte.", "Impossibile verificare l’account.", "Das Konto konnte nicht geprüft werden."],
    cancelled: ["Inicio de sesión cancelado.", "Sign-in cancelled.", "ログインがキャンセルされました。", "Login cancelado.", "Connexion annulée.", "Accesso annullato.", "Anmeldung abgebrochen."],
    invalid: ["Respuesta de AniList inválida.", "Invalid AniList response.", "AniList の応答が無効です。", "Resposta inválida do AniList.", "Réponse AniList invalide.", "Risposta AniList non valida.", "Ungültige AniList-Antwort."],
    done: ["Cuenta conectada.", "Account connected.", "連携しました。", "Conta conectada.", "Compte connecté.", "Account collegato.", "Konto verbunden."],
    verified: ["Cuenta verificada.", "Account verified.", "確認しました。", "Conta verificada.", "Compte vérifié.", "Account verificato.", "Konto geprüft."],
    reading: ["Leyendo tu lista de AniList…", "Reading your AniList list…", "AniList のリストを読み込み中…", "Lendo sua lista do AniList…", "Lecture de votre liste AniList…", "Lettura della lista AniList…", "AniList-Liste wird gelesen…"],
    imported: ["Importadas {n} series · {c} para seguir viendo.", "Imported {n} series · {c} to continue.", "{n} 作品を取り込みました · 続きから {c}", "{n} séries importadas · {c} para continuar.", "{n} séries importées · {c} à reprendre.", "{n} serie importate · {c} da continuare.", "{n} Serien übernommen · {c} zum Weiterschauen."],
    empty: ["Tu lista de AniList está vacía.", "Your AniList list is empty.", "AniList のリストは空です。", "Sua lista do AniList está vazia.", "Votre liste AniList est vide.", "La tua lista AniList è vuota.", "Deine AniList-Liste ist leer."],
    failed: ["No se pudo importar la lista.", "Could not import the list.", "リストを取り込めませんでした。", "Não foi possível importar a lista.", "Impossible d’importer la liste.", "Impossibile importare la lista.", "Liste konnte nicht übernommen werden."],
    button: ["Conecta tu biblioteca de anime", "Connect your anime library", "アニメライブラリと連携", "Conecte sua biblioteca de anime", "Connectez votre bibliothèque", "Collega la tua libreria anime", "Verbinde deine Anime-Bibliothek"]
  };
  const lang = () => { const l = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es"; return LANGS.includes(l) ? l : "en"; };
  const t = (key, vars) => { let s = (S[key] || [key])[LANGS.indexOf(lang())] || S[key][1]; for (const k in vars || {}) s = s.replace("{" + k + "}", vars[k]); return s; };
  const AL_MAP = { watching: "CURRENT", planning: "PLANNING", planned: "PLANNING", completed: "COMPLETED", paused: "PAUSED", onhold: "PAUSED", dropped: "DROPPED" };
  const ACT_KEY = "reotaku:sync:activity";
  const QUEUE_KEY = "yoru:alQueue";
  const readRules = () => { try { return JSON.parse(localStorage.getItem("reotaku:sync:rules") || "null") || {}; } catch { return {}; } };
  const recordActivity = (title, detail, ok, poster = "") => {
    try {
      const list = JSON.parse(localStorage.getItem(ACT_KEY) || "[]");
      const arr = Array.isArray(list) ? list : [];
      arr.unshift({ id: Date.now() + Math.random().toString(36).slice(2, 6), provider: "anilist", title: String(title || "AniList"), detail: String(detail || ""), ok: !!ok, poster: poster || "", at: Date.now() });
      localStorage.setItem(ACT_KEY, JSON.stringify(arr.slice(0, 40)));
    } catch {}
  };
  const token = () => {
    const saved = store.get("alToken", null);
    return saved && saved.exp > Date.now() ? saved.t : null;
  };
  async function gql(accessToken, query, variables) {
    const response = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type":"application/json", Accept:"application/json", Authorization:"Bearer " + accessToken },
      body: JSON.stringify({ query, variables: variables || {} }),
      signal: AbortSignal.timeout(20000)
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) { store.set("alToken", null); viewer = null; }
    if (!response.ok || result.errors) {
      const msg = (result.errors && result.errors[0] && result.errors[0].message) || (response.status === 401 ? "401" : "HTTP " + response.status);
      const err = new Error(response.status === 401 ? t("cantVerify") : msg);
      err.status = response.status;
      throw err;
    }
    return result.data;
  }
  async function pushEntry(mediaId, vars, meta = {}) {
    const accessToken = token();
    const m = Number(mediaId);
    if (!accessToken || !Number.isFinite(m) || m <= 0) return false;
    const rules = readRules();
    const sendVars = { m };
    if (vars && Number.isFinite(Number(vars.p)) && Number(vars.p) >= 0) sendVars.p = Math.floor(Number(vars.p));
    if (vars && vars.s) sendVars.s = String(vars.s);
    if (rules.privateEntries) sendVars.pr = true;
    const scoreVal = Number(vars?.score ?? meta.score ?? 0);
    if (rules.sendScores !== false && scoreVal > 0 && scoreVal <= 10) sendVars.sc = Math.round(scoreVal * 10);
    const mutation = `mutation($m:Int,$p:Int,$s:MediaListStatus,$sc:Int,$pr:Boolean){SaveMediaListEntry(mediaId:$m,progress:$p,status:$s,scoreRaw:$sc,private:$pr){id status progress}}`;
    const label = meta.title || (typeof lib !== "undefined" && lib.get(String(m))?.title) || `AniList #${m}`;
    const poster = meta.poster || (typeof lib !== "undefined" && lib.get(String(m))?.poster) || "";
    const detail = sendVars.p != null ? `Ep. ${sendVars.p}` : (sendVars.s || "Updated");
    try {
      await gql(accessToken, mutation, sendVars);
      recordActivity(label, detail, true, poster);
      const q = store.get(QUEUE_KEY, {});
      if (q && q[m]) { delete q[m]; store.set(QUEUE_KEY, q); }
      return true;
    } catch (err) {
      if (err && err.status === 429) {
        await new Promise((r) => setTimeout(r, 1500));
        try {
          await gql(accessToken, mutation, sendVars);
          recordActivity(label, detail, true, poster);
          return true;
        } catch {}
      }
      if (!err || err.status !== 401) {
        const q = store.get(QUEUE_KEY, {});
        q[m] = { ...q[m], ...vars, at: Date.now() };
        store.set(QUEUE_KEY, q);
      }
      recordActivity(label, `${detail} (${err?.message || "err"})`, false, poster);
      throw err;
    }
  }
  async function requestViewer(accessToken) {
    const data = await gql(accessToken, "query{Viewer{id name avatar{medium}}}");
    if (!data || !data.Viewer || !data.Viewer.id) throw new Error(t("cantVerify"));
    store.set("alViewer", { id: data.Viewer.id, name: data.Viewer.name, avatar: data.Viewer.avatar && data.Viewer.avatar.medium });
    return data.Viewer;
  }
  /* The account's whole anime list → library status, watched episodes, Continue watching (next episode of what is in progress). */
  async function importList() {
    const accessToken = token(); if (!accessToken) return;
    busy = true; message = t("reading"); render();
    try {
      const me = viewer || await requestViewer(accessToken); viewer = me;
      const fields = "id title{english romaji} coverImage{large extraLarge} bannerImage format seasonYear genres episodes averageScore";
      const entries = [];
      let more = true;
      for (let chunk = 1; more && chunk <= 40; chunk++) {
        const data = await gql(accessToken, `query($u:Int,$c:Int){MediaListCollection(userId:$u,type:ANIME,chunk:$c,perChunk:500){hasNextChunk lists{entries{status progress updatedAt media{${fields}}}}}}`, { u: me.id, c: chunk });
        const col = data && data.MediaListCollection; if (!col) break;
        for (const l of col.lists || []) for (const e of l.entries || []) if (e.media && e.media.id) entries.push(e);
        more = !!col.hasNextChunk;
      }
      if (!entries.length) { message = t("empty"); return; }
      const map = { CURRENT:"watching", REPEATING:"watching", PLANNING:"planning", COMPLETED:"completed", PAUSED:"paused", DROPPED:"dropped" };
      const list = store.get("lib", {}), seen = store.get("seen", {}), hist = store.get("history", []), now = Date.now();
      const inHist = new Set(hist.map(h => String(h.id)));
      let count = 0, cont = 0; const add = [];
      for (const e of entries) {
        const m = e.media, id = m.id, status = map[e.status]; if (!status) continue;
        const title = (m.title && (m.title.english || m.title.romaji)) || "Anime " + id;
        const localSeen = seen[id] || [];
        const localMax = localSeen.length ? Math.max(...localSeen) : 0;
        const remoteProgress = Math.max(0, Math.min(10000, Math.floor(+e.progress || 0)));
        const existing = list[id];
        const keepLocal = existing && (existing.at || 0) > (e.updatedAt || 0) * 1000 && existing.status !== status;
        list[id] = { ...existing, id, status: keepLocal ? existing.status : status, title, poster: (m.coverImage && (m.coverImage.extraLarge || m.coverImage.large)) || (existing && existing.poster),
          genres: m.genres || [], format: m.format, year: m.seasonYear, score: m.averageScore ? m.averageScore / 10 : undefined, eps: m.episodes || null, at: keepLocal ? existing.at : now };
        count++;
        if (remoteProgress > localMax) {
          seen[id] = [...new Set([...localSeen, ...Array.from({ length: remoteProgress }, (_, i) => i + 1)])];
        }
        const effectiveMax = Math.max(remoteProgress, localMax);
        const next = effectiveMax + 1;
        if ((list[id].status === "watching") && effectiveMax > 0 && (!m.episodes || next <= m.episodes) && !inHist.has(String(id))) {
          add.push({ id, ep: next, lang: "sub", title, poster: m.coverImage && m.coverImage.large, banner: m.bannerImage || "", time: 0, duration: 0, at: (e.updatedAt || 0) * 1000 || now - add.length });
          cont++;
        }
      }
      add.sort((a, b) => b.at - a.at);
      store.set("lib", list); store.set("seen", seen);
      if (add.length) store.set("history", hist.concat(add).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 80));
      store.set("alImportedAt", now);
      message = t("imported", { n: count, c: cont });
      if (typeof queueSync === "function") { try { queueSync(); } catch {} }
    } catch (error) { message = t("failed") + " " + (error && error.message || ""); }
    finally { busy = false; render(); }
  }
  async function syncNow() {
    const accessToken = token();
    if (!accessToken) throw new Error(t("cantVerify"));
    busy = true; message = t("syncing"); render();
    try {
      const me = viewer || await requestViewer(accessToken); viewer = me;
      const fields = "id title{english romaji} coverImage{large extraLarge} bannerImage format seasonYear genres episodes averageScore";
      const remoteEntries = [];
      let more = true;
      for (let chunk = 1; more && chunk <= 40; chunk++) {
        const data = await gql(accessToken, `query($u:Int,$c:Int){MediaListCollection(userId:$u,type:ANIME,chunk:$c,perChunk:500){hasNextChunk lists{entries{status progress score(format:POINT_10) updatedAt media{${fields}}}}}}`, { u: me.id, c: chunk });
        const col = data && data.MediaListCollection; if (!col) break;
        for (const l of col.lists || []) for (const e of l.entries || []) if (e.media && e.media.id) remoteEntries.push(e);
        more = !!col.hasNextChunk;
      }
      const remoteMap = new Map();
      for (const e of remoteEntries) remoteMap.set(Number(e.media.id), e);

      const list = store.get("lib", {}), seen = store.get("seen", {}), hist = store.get("history", []), now = Date.now();
      const lastSyncAt = Number(store.get("alSyncedAt", 0) || store.get("alImportedAt", 0) || 0);
      const pendingQ = store.get(QUEUE_KEY, {}) || {};
      let sent = 0, pulled = 0;

      // 1. Push any queued offline updates first + local entries ahead of AniList
      const allPushIds = new Set([
        ...Object.keys(pendingQ).filter((k) => /^\d+$/.test(k)).map(Number),
        ...Object.keys(list).filter((k) => /^\d+$/.test(k)).map(Number),
        ...Object.keys(seen).filter((k) => /^\d+$/.test(k)).map(Number),
      ]);
      for (const mId of allPushIds) {
        const key = String(mId);
        const loc = list[key] || list[mId];
        const locSeen = seen[key] || seen[mId] || [];
        const locMax = locSeen.length ? Math.max(...locSeen) : 0;
        const total = Number(loc && (typeof loc.eps === "object" ? loc.eps?.total : loc.eps)) || Number(remoteMap.get(mId)?.media?.episodes) || 0;
        const rem = remoteMap.get(mId);
        const remProg = Math.max(0, Math.floor(+rem?.progress || 0));
        const remStatus = rem?.status || "";
        const wantStatus = (loc && AL_MAP[loc.status]) || (locMax > 0 ? (total > 0 && locMax >= total ? "COMPLETED" : "CURRENT") : "");
        const targetProg = Math.max(locMax, remProg);
        const qItem = pendingQ[mId] || pendingQ[key];
        const statusChangedLocally = !!(wantStatus && remStatus !== wantStatus && loc && ((loc.at || 0) > lastSyncAt || qItem));
        const needPush = !!(qItem || (!rem && (loc || locMax > 0)) || targetProg > remProg || statusChangedLocally);
        if (!needPush) continue;
        const vars = {};
        if (wantStatus) vars.s = wantStatus;
        else if (qItem?.s) vars.s = qItem.s;
        if (targetProg > 0) vars.p = targetProg;
        if (await pushEntry(mId, vars, { title: loc?.title, poster: loc?.poster, score: loc?.score })) {
          sent++;
          await new Promise((r) => setTimeout(r, 220));
        }
      }

      // 2. Pull any missing remote titles or newer remote progress down into local library
      const revMap = { CURRENT: "watching", REPEATING: "watching", PLANNING: "planning", COMPLETED: "completed", PAUSED: "paused", DROPPED: "dropped" };
      const inHist = new Set(hist.map((h) => String(h.id)));
      const addHist = [];
      for (const e of remoteEntries) {
        const m = e.media, id = m.id, st = revMap[e.status]; if (!st) continue;
        const title = (m.title && (m.title.english || m.title.romaji)) || "Anime " + id;
        const localSeen = seen[id] || [];
        const localMax = localSeen.length ? Math.max(...localSeen) : 0;
        const rProg = Math.max(0, Math.min(10000, Math.floor(+e.progress || 0)));
        const existing = list[id];
        if (!existing || ((e.updatedAt || 0) * 1000 > (existing.at || 0) && rProg >= localMax)) {
          list[id] = { ...existing, id, status: st, title, poster: (m.coverImage && (m.coverImage.extraLarge || m.coverImage.large)) || existing?.poster,
            genres: m.genres || [], format: m.format, year: m.seasonYear, score: m.averageScore ? m.averageScore / 10 : undefined, eps: m.episodes || null, at: existing?.at || now };
          pulled++;
        }
        if (rProg > localMax) {
          seen[id] = [...new Set([...localSeen, ...Array.from({ length: rProg }, (_, i) => i + 1)])];
        }
        const effMax = Math.max(rProg, localMax);
        const next = effMax + 1;
        if (list[id]?.status === "watching" && effMax > 0 && (!m.episodes || next <= m.episodes) && !inHist.has(String(id))) {
          addHist.push({ id, ep: next, lang: "sub", title, poster: m.coverImage && m.coverImage.large, banner: m.bannerImage || "", time: 0, duration: 0, at: (e.updatedAt || 0) * 1000 || now - addHist.length });
        }
      }
      store.set("lib", list); store.set("seen", seen);
      if (addHist.length) store.set("history", hist.concat(addHist).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 80));
      store.set("alSyncedAt", now);
      if (!store.get("alSync", false)) store.set("alSync", true);
      message = t("synced", { s: sent, n: pulled });
      if (typeof toast === "function") toast(message);
      if (typeof queueSync === "function") { try { queueSync(); } catch {} }
      window.dispatchEvent(new CustomEvent("reotaku-anilist-change", { detail: { sent, pulled, at: now } }));
      return { sent, pulled };
    } catch (error) {
      message = t("syncFailed") + " " + ((error && error.message) || "");
      throw error;
    } finally {
      busy = false; render();
    }
  }
  function render() {
    const host = document.querySelector("[data-anilist-view]");
    if (!host) return;
    const stamp = JSON.stringify([viewer, message, busy, !!token(), lang(), store.get("alSync", false)]);
    if (host.dataset.state === stamp) return;
    host.dataset.state = stamp;
    const v = viewer || (token() && store.get("alViewer", null));
    host.innerHTML = '<div class="gl-card al-card"><div style="padding:20px"><h2 style="display:flex;align-items:center;gap:10px"><img src="anilist-logo.png" width="28" height="28" alt="" style="border-radius:6px">' + escText(t("title")) + '</h2><p>' +
      escText(v && token() ? t("connected") + " " + v.name : t("lead")) +
      '</p><p role="status" aria-live="polite">' + escText(message) + '</p><div style="display:flex;flex-wrap:wrap;gap:10px">' +
      (token() ? '<button type="button" class="btn white" data-al-action="pushsync">' + escText(t("syncNow")) + '</button><button type="button" class="btn" data-al-action="import">' + escText(t("import")) + '</button><button type="button" class="btn" data-al-action="verify">' + escText(t("verify")) +
        '</button><button type="button" class="btn" data-al-action="disconnect">' + escText(t("disconnect")) + '</button>' :
        '<button type="button" class="btn white" data-al-action="connect">' + escText(t("signin")) + '</button>') +
      '</div></div></div>' +
      (token() ? '<button type="button" class="gl-tog" role="switch" aria-checked="' + !!store.get("alSync", false) +
        '" data-al-action="sync"><span>' + escText(t("sync")) + '<small>' + escText(t("syncNote")) + '</small></span><i></i></button>' : "");
    host.querySelectorAll("button").forEach(button => { button.disabled = busy; });
  }
  async function begin() {
    const state = crypto.randomUUID();
    sessionStorage.setItem("reotaku:anilist-pending", JSON.stringify({ state, at:Date.now() }));
    // localStorage survives Android recreating the WebView while the browser is open.
    localStorage.setItem("reotaku:anilist-pending", JSON.stringify({ state, at:Date.now() }));
    const url = new URL("https://anilist.co/api/v2/oauth/authorize");
    url.searchParams.set("client_id", CLIENT);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("redirect_uri", REDIRECT);
    url.searchParams.set("state", state);
    window.REOTAKU_APP.openAniListAuth(url.href);
    message = t("browser");
    render();
  }
  window.__appAniListClosed = () => { if (!token()) { message = t("closed"); render(); } };
  window.__appAniListCallback = async raw => {
    let url, pending;
    try {
      url = new URL(raw);
      if (url.protocol !== "com.reotaku.app:" || url.hostname !== "anilist-callback") return;
      pending = JSON.parse(localStorage.getItem("reotaku:anilist-pending") || "null");
    } catch { return; }
    const params = new URLSearchParams(url.hash.slice(1));
    const state = params.get("state") || url.searchParams.get("state");
    if (!pending || state !== pending.state || Date.now() - pending.at > 15 * 60000) return;
    localStorage.removeItem("reotaku:anilist-pending");
    sessionStorage.removeItem("reotaku:anilist-pending");
    location.hash = "#/settings?p=anilist";
    busy = true;
    let ok = false;
    try {
      if (params.has("error") || url.searchParams.has("error")) throw new Error(t("cancelled"));
      const code = url.searchParams.get("code");
      let result = null;
      if (code) {
        const response = await fetch("https://your-project.supabase.co/functions/v1/anilist-auth", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }), signal: AbortSignal.timeout(20000)
        });
        if (!response.ok) throw new Error(t("invalid"));
        result = await response.json();
      }
      const accessToken = result ? result.access_token : params.get("access_token");
      const expires = Number(result ? result.expires_in : params.get("expires_in") || 31536000);
      if (!accessToken || accessToken.length > 16000 || !Number.isFinite(expires) || expires <= 0) throw new Error(t("invalid"));
      const account = await requestViewer(accessToken);
      store.set("alToken", { t:accessToken, exp:Date.now() + Math.min(expires,31536000) * 1000 });
      store.set("alSync", true); // the reason people connect: progress follows them
      viewer = account;
      message = t("done");
      ok = true;
    } catch (error) { message = error.message; }
    finally { busy = false; render(); }
    if (ok) importList();
  };
  document.addEventListener("click", async event => {
    const button = event.target.closest("[data-al-action]");
    if (!button || busy) return;
    const action = button.dataset.alAction;
    if (action === "connect") { if (button.closest(".auth99")) { if (typeof closeModal === "function") closeModal(); location.hash = "#/settings?p=anilist"; } try { await begin(); } catch { message = t("cantOpen"); render(); } return; }
    if (action === "disconnect") {
      store.set("alSync", false); store.set("alToken", null); store.set("alViewer", null); viewer = null; message = ""; render(); return;
    }
    if (action === "sync") {
      const nextSync = !store.get("alSync", false);
      store.set("alSync", nextSync);
      render();
      if (nextSync && token()) syncNow().catch(() => {});
      return;
    }
    if (action === "pushsync") { syncNow().catch(() => {}); return; }
    if (action === "import") { importList(); return; }
    busy = true; render();
    try { viewer = await requestViewer(token()); message = t("verified"); }
    catch (error) { message = error.message; }
    finally { busy = false; render(); }
  });
  function accountButton() {
    const group = document.querySelector('.auth99-oa');
    if (!group || group.querySelector('[data-al-action="connect"]')) return;
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.alAction = 'connect';
    button.innerHTML = '<img src="anilist-logo.png" width="26" height="26" alt="" style="object-fit:contain;border-radius:5px">' + escText(t('connect'));
    button.title = t('button');
    group.insertBefore(button, group.querySelector('.gl-mail'));
  }
  window.REOTAKU_ANILIST = { syncNow, importList, pushEntry, isConnected: () => !!token(), viewer: () => viewer || (token() && store.get("alViewer", null)) || null };
  window.glOnChange(() => { render(); accountButton(); });
})();
