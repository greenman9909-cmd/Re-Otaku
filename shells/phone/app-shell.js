/* RE:OTAKU Android app shell. Loaded before every other script of the bundled site.
   The website talks to its own server under /api/*. Inside the app there is no such server: this file answers the
   account, sync and comment endpoints itself, straight against Supabase with the publishable key (Row Level Security
   and audited RPCs decide what each user may do). The native layer answers the remaining read-only /api endpoints
   (AniList, images, fillers, translation…) and serves the bundled files. Nothing is requested from reotaku.com. */
(() => {
  "use strict";
  const CFG = window.REOTAKU_APP_CONFIG || {};
  const NATIVE = window.ReotakuNative || null; // origin-restricted message channel from WebActivity
  document.documentElement.classList.add("app-android");
  if (window.REOTAKU_SUBTITLE_WASM) document.documentElement.classList.add("rust-media");
  if (/\bREOTAKU-TV\b/.test(navigator.userAgent)) document.documentElement.classList.add("app-tv");
  const nativeVersion = NATIVE && navigator.userAgent.match(/\bRE-OTAKU-Android\/([\w.+-]+)/)?.[1];
  window.REOTAKU_APP = { version: nativeVersion || CFG.version, native: !!NATIVE };
  // The tablet viewport can be scaled to fit. Convert the native dp inset to the page's CSS pixels.
  let gestureInset = 0;
  const viewport = window.visualViewport;
  const updateGestureInset = () => {
    const inset = Math.ceil(gestureInset / (viewport?.scale || 1));
    document.documentElement.style.setProperty("--sab", inset + "px");
  };
  window.REOTAKU_APP.setGestureInset = (dp) => {
    gestureInset = dp;
    updateGestureInset();
  };
  viewport?.addEventListener("resize", updateGestureInset);
  // The APK already serves its own assets offline. Retire the old website worker.
  navigator.serviceWorker?.getRegistration("/").then((registration) => registration?.unregister()).catch(() => {});

  /* ---------- native channel ---------- */
  const post = (msg) => { try { NATIVE && NATIVE.postMessage(JSON.stringify(msg)); } catch {} };
  const appearance = (mode) => {
    const light = mode === "light";
    document.documentElement.dataset.appAppearance = light ? "light" : "dark";
    try { localStorage.setItem("reotaku:appearance", light ? "light" : "dark"); } catch {}
    post({ type: "appearance", light });
  };
  window.REOTAKU_APP.setAppearance = appearance;
  let storedAppearance;
  try { storedAppearance = localStorage.getItem("reotaku:appearance"); } catch {}
  appearance(storedAppearance);

  /* ---------- palettes: each one only overrides the shared colour roles ---------- */
  const ROLE = { canvas: "--app-canvas", surface: "--app-surface", raised: "--app-surface-raised", ink: "--app-ink",
    sec: "--app-secondary-ink", muted: "--app-muted", outline: "--app-outline", fill: "--app-fill", action: "--app-action",
    actionInk: "--app-action-ink", brand: "--app-brand", brandInk: "--app-brand-ink", selected: "--app-selected",
    stage: "--app-stage", stageRaised: "--app-stage-raised", glow: "--app-glow" };
  const dark = (canvas, surface, raised, ink, sec, muted, brand, brandInk, glow) => ({
    canvas, surface, raised, ink, sec, muted, brand, brandInk, glow, outline: "#ffffff22", fill: "#ffffff0d",
    action: ink, actionInk: canvas, selected: brand + "2e", stage: surface, stageRaised: raised });
  const PALETTES = [
    { id: "medianoche", name: "Medianoche", mode: "dark", swatch: ["#080b12", "#1a2233", "#8fb4ff"],
      t: dark("#080b12", "#121824", "#1a2233", "#eef2fa", "#b8c2d6", "#8f9ab2", "#8fb4ff", "#cfe0ff", "#17223a") },
    { id: "grafito", name: "Grafito", mode: "dark", swatch: ["#0a0a0a", "#222222", "#d8d8d8"] },
    { id: "negro", name: "Negro", mode: "dark", swatch: ["#000000", "#2a2a2d", "#4da3ff"],
      t: dark("#000000", "#1a1a1c", "#2a2a2d", "#ffffff", "#d2d2d6", "#9c9ca3", "#4da3ff", "#b8dbff", "#000000") },
    { id: "abismo", name: "Abismo", mode: "dark", swatch: ["#08111a", "#182838", "#6cb4e4"],
      t: dark("#08111a", "#101c29", "#182838", "#e4eef7", "#b4c6d6", "#8fa4b8", "#6cb4e4", "#b9e0f7", "#16314a") },
    { id: "bosque", name: "Bosque", mode: "dark", swatch: ["#0a110d", "#1c2a21", "#7fc29a"],
      t: dark("#0a110d", "#131d17", "#1c2a21", "#e6f0e9", "#b6c9bc", "#8ea496", "#7fc29a", "#bfe8cf", "#17301f") },
    { id: "granate", name: "Granate", mode: "dark", swatch: ["#110a0d", "#28191f", "#e0828f"],
      t: dark("#110a0d", "#1c1115", "#28191f", "#f3e6e8", "#cdb2b8", "#a58b92", "#e0828f", "#f7c4cb", "#3a1721") },
    { id: "violeta", name: "Violeta", mode: "dark", swatch: ["#0d0a14", "#231c31", "#a98df0"],
      t: dark("#0d0a14", "#181322", "#231c31", "#ece7f5", "#c0b6d6", "#9a90b3", "#a98df0", "#d6c8fa", "#2a1d4a") },
    { id: "ambar", name: "Ámbar", mode: "dark", swatch: ["#100d08", "#281f16", "#e8b45a"],
      t: dark("#100d08", "#1b1610", "#281f16", "#f4ece0", "#d0c1a8", "#a89a82", "#e8b45a", "#f8d9a0", "#3a2a12") },
    { id: "papel", name: "Papel", mode: "light", swatch: ["#f6f4ef", "#ebe7df", "#81513d"] },
    { id: "niebla", name: "Niebla", mode: "light", swatch: ["#eef1f5", "#e1e6ee", "#36607f"],
      t: { canvas: "#eef1f5", surface: "#fbfcfe", raised: "#e1e6ee", ink: "#1d2430", sec: "#3f4a5c", muted: "#566175",
        outline: "rgb(20 30 50 / .16)", fill: "rgb(20 30 50 / .06)", action: "#243044", actionInk: "#f6f9fc",
        brand: "#36607f", brandInk: "#2a4b64", selected: "#36607f1f", stage: "#fbfcfe", stageRaised: "#e1e6ee", glow: "#ffffff" } }
  ];
  const setPalette = (id) => {
    const p = PALETTES.find((x) => x.id === id) || PALETTES[0];
    const root = document.documentElement;
    for (const v of Object.values(ROLE)) root.style.removeProperty(v);
    for (const [k, val] of Object.entries(p.t || {})) root.style.setProperty(ROLE[k], val);
    root.dataset.appPalette = p.id;
    appearance(p.mode);
    try { localStorage.setItem("reotaku:palette", p.id); } catch {}
    return p.id;
  };
  window.REOTAKU_APP.palettes = PALETTES;
  window.REOTAKU_APP.setPalette = setPalette;
  let storedPalette;
  try { storedPalette = localStorage.getItem("reotaku:palette"); } catch {}
  if (storedPalette && PALETTES.some((p) => p.id === storedPalette)) setPalette(storedPalette);
  else setPalette(storedAppearance === "light" ? "papel" : "negro");
  if (NATIVE) window.REOTAKU_APP.setPlayerFullscreen = active => post({ type: "playerFullscreen", active: !!active, rotate: !window.GL || GL.get("rotate") });
  if (NATIVE) window.REOTAKU_APP.saveLibraryBackup = (name, data) => post({ type: "saveLibraryBackup", name, data, lang: window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es" });
  window.REOTAKU_APP.openAniListAuth = url => {
    const parsed = new URL(url);
    if (parsed.origin !== "https://anilist.co" || parsed.pathname !== "/api/v2/oauth/authorize") throw new Error("Invalid AniList URL");
    post({ type:"openAuth", url:parsed.href });
  };
  const handlers = {
    tvSignInClosed: () => window.__appAniListClosed && window.__appAniListClosed(),
    update: (m) => window.glUpdate && window.glUpdate(m),
    updateState: (m) => window.glUpdateState && window.glUpdateState(m),
    castState: (m) => window.dispatchEvent(new CustomEvent("reotaku-cast", { detail: m })),
    deviceMedia: (m) => window.dispatchEvent(new CustomEvent("reotaku-device-media", { detail: m })),
    pipState: (m) => {
      document.documentElement.classList.toggle("app-pip", !!(m && m.active));
      window.dispatchEvent(new CustomEvent("reotaku-pip", { detail: m }));
    },
  };
  if (NATIVE) window.REOTAKU_APP.update = (type) => post({ type });
  if (NATIVE) window.REOTAKU_APP.haptic = (style = "light", strength = "normal") => post({ type: "haptic", style, strength });
  if (NATIVE) window.REOTAKU_APP.cast = (type, payload) => post(Object.assign({ type }, payload || {}));
  if (NATIVE) window.REOTAKU_APP.setBrightness = (value) => post({ type: "setBrightness", value });
  if (NATIVE) window.REOTAKU_APP.setVolume = (value) => post({ type: "setVolume", value });
  if (NATIVE) window.REOTAKU_APP.getDeviceMedia = () => post({ type: "getDeviceMedia" });
  if (NATIVE) window.REOTAKU_APP.setPlaying = (playing, autoPip = true) => post({ type: "playerPlaying", playing: !!playing, autoPip: !!autoPip });
  if (NATIVE) window.REOTAKU_APP.enterPip = () => post({ type: "enterPip" });
  handlers.ext = (m) => window.__extReply && window.__extReply(m);
  if (NATIVE) window.REOTAKU_APP.ext = (m) => post(Object.assign({ type: "ext" }, m));
  if (NATIVE) NATIVE.onmessage = (e) => {
    let m; try { m = JSON.parse(e.data); } catch { return; }
    if (m && (m.type === "tv" || m.type === "tvState" || m.type === "tvTracks" || m.type === "tvError" || m.type === "tvMergeFallback")) {
      try { window.__reotakuExoMsg && window.__reotakuExoMsg(m); } catch {}
    }
    (handlers[m.type] || (() => {}))(m);
  };
  if (NATIVE && !document.documentElement.classList.contains("app-tv")) {
    const pendingTranslations = new Map();
    handlers.captionTranslation = ({ id, out }) => pendingTranslations.get(id)?.(out);
    window.REOTAKU_APP.translateCaptions = (lines, signal, to) => new Promise(resolve => {
      if (signal.aborted || pendingTranslations.size) return resolve(null);
      const id = crypto.randomUUID();
      const finish = out => {
        clearTimeout(timeout);
        signal.removeEventListener("abort", cancel);
        pendingTranslations.delete(id);
        resolve(out);
      };
      const cancel = () => {
        post({ type: "captionTranslateCancel", id });
        finish(null);
      };
      const timeout = setTimeout(cancel, 180000);
      signal.addEventListener("abort", cancel, { once: true });
      pendingTranslations.set(id, finish);
      post({ type: "captionTranslate", id, lines, to: to || "es" });
    });
  }
  post({ type: "hello" }); // opens the reply channel; the native side answers with the connection state

  /* ---------- Supabase (public client only) ---------- */
  let sb = null;
  try {
    if (window.supabase && CFG.supabaseUrl && CFG.supabaseKey) {
      sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
        auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "reotaku-app-auth" },
        global: { headers: { "x-client-info": "reotaku-android/" + CFG.version } },
      });
    }
  } catch (e) { console.warn("[app] supabase init failed", e); }

  /* ---------- helpers ---------- */
  const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });
  const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u0008\u000B-\u001F]/g, "").trim().slice(0, n);
  const PENDING = "Las cuentas de RE:OTAKU en la app se están activando. Tu biblioteca e historial se guardan en este teléfono mientras tanto.";
  const OFFLINE = "Sin conexión. Vuelve a intentarlo cuando tengas internet.";
  const STYLE_DECO = ["none", "halo", "orbit", "eclipse", "aurora", "frost", "ember", "sakura", "neon", "crystal", "gold", "cat", "crown"], STYLE_FX = ["solid", "gradient", "shimmer", "glow", "aurora"];
  const pubStyle = (v) => { try { const o = typeof v === "string" ? JSON.parse(v) : v || {}; return { deco: STYLE_DECO.includes(o.deco) ? o.deco : "none", fx: STYLE_FX.includes(o.fx) ? o.fx : "solid" }; } catch { return { deco: "none", fx: "solid" }; } };
  const pubUser = (u) => u && ({ id: u.id, username: u.username, name: u.name, bio: u.bio || "", hue: u.hue || 0, avatar: u.avatar || null, banner: u.banner || null, style: pubStyle(u.style), provider: u.provider, joined: u.joined });
  const ME_KEY = "reotaku-app:me", PEND_KEY = "reotaku-app:sync-pending";
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  let nativeOnline;
  const online = () => nativeOnline ?? (navigator.onLine !== false);
  // an RPC that does not exist yet (migration not applied) → accounts are pending, not broken
  const missing = (err) => err && (err.code === "PGRST202" || err.code === "42883" || err.code === "PGRST205" || /could not find the function|does not exist/i.test(err.message || ""));
  async function rpc(name, args) {
    if (!sb) throw Object.assign(new Error("no client"), { code: "NOCLIENT" });
    const { data, error } = await sb.rpc(name, args || {});
    if (error) throw error;
    return data;
  }
  async function session() { if (!sb) return null; try { const { data } = await sb.auth.getSession(); return data.session || null; } catch { return null; } }
  const accountsOff = () => !CFG.accountsEnabled || !sb;
  const googleOn = () => !accountsOff() && !!CFG.googleSignIn;
  window.REOTAKU_APP.watchRooms = {
    accountId: async () => accountsOff() ? null : (await session())?.user.id,
    request: (action, data = {}) => rpc("reotaku_watch_room", { p_action: action, p_data: data }),
    subscribe(id, update, connected) {
      const channel = sb.channel("reotaku-watch:" + id, { config: { private: true } });
      channel.on("broadcast", { event: "changed" }, update).subscribe(connected);
      return () => sb.removeChannel(channel);
    },
  };

  /* ---------- auth ---------- */
  async function meFromServer() {
    const s = await session(); if (!s) { ls.set(ME_KEY, null); return null; }
    if (!online()) return ls.get(ME_KEY); // offline: stay signed in with the last known profile
    try { const u = pubUser(await rpc("yoru_app_me")); ls.set(ME_KEY, u); return u; }
    catch (e) { if (missing(e)) return null; return ls.get(ME_KEY); }
  }
  async function ensureProfile(preferred, name) { return pubUser(await rpc("yoru_app_ensure_profile", { preferred: preferred || null, display_name: name || null })); }
  const authError = (e, invalidMsg) => {
    const st = e && (e.status || 0), code = e && e.code;
    if (!online()) return json(503, { error: OFFLINE });
    if (st === 429 || code === "over_request_rate_limit") return json(429, { error: "Demasiados intentos. Vuelve a probar más tarde." });
    if (code === "email_not_confirmed") return json(403, { error: "Confirma tu cuenta desde el correo y vuelve a iniciar sesión." });
    if (missing(e)) return json(503, { error: PENDING });
    if (st >= 500 || e instanceof TypeError || code === "request_timeout") return json(503, { error: "No se pudo conectar. Inténtalo de nuevo." });
    return json(401, { error: invalidMsg });
  };
  async function login(b) {
    if (accountsOff()) return json(503, { error: PENDING });
    const loginId = clean(b.login, 120).toLowerCase(), pw = String(b.password || "");
    const invalid = "El usuario o correo y la contraseña no coinciden.";
    if (!loginId || !pw) return json(401, { error: invalid });
    try {
      if (loginId.includes("@")) {
        const { error } = await sb.auth.signInWithPassword({ email: loginId, password: pw }); if (error) throw error;
      } else if (CFG.usernameLoginFunction) {
        // username → email is resolved inside the Edge Function, so no email address is ever exposed to clients
        const r = await fetch(CFG.supabaseUrl + "/functions/v1/app-login", { method: "POST", headers: { apikey: CFG.supabaseKey, "Content-Type": "application/json" }, body: JSON.stringify({ login: loginId, password: pw }) });
        const data = await r.json().catch(() => ({}));
        if (!r.ok || !data.access_token) throw Object.assign(new Error(data.error || "invalid"), { status: r.status });
        const { error: e2 } = await sb.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token }); if (e2) throw e2;
      } else return json(400, { error: "En la app, inicia sesión con tu correo electrónico.", field: "login" });
      const u = await ensureProfile(); ls.set(ME_KEY, u);
      return json(200, { user: u });
    } catch (e) {
      if (missing(e)) { try { await sb.auth.signOut({ scope: "local" }); } catch {} }
      if (e && e.code === "email_not_confirmed" && loginId.includes("@") && online()) {
        try { await sb.auth.resend({ type: "signup", email: loginId, options: { emailRedirectTo: CFG.emailConfirmRedirect || CFG.authRedirect } }); } catch {}
        return json(403, { error: "Tu cuenta aún no está activada. Te enviamos un correo nuevo: ábrelo en este teléfono y toca Abrir RE:OTAKU." });
      }
      return authError(e, invalid);
    }
  }
  async function signup(b) {
    if (accountsOff()) return json(503, { error: PENDING });
    const email = clean(b.email, 120).toLowerCase(), username = clean(b.username, 20).toLowerCase(), pw = String(b.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "Introduce un correo electrónico válido.", field: "email" });
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return json(400, { error: "El usuario debe tener entre 3 y 20 letras, números o guiones bajos.", field: "username" });
    if (pw.length < 8) return json(400, { error: "Usa al menos 8 caracteres.", field: "password" });
    try {
      if (!(await rpc("yoru_app_username_free", { uname: username }))) return json(409, { error: "Ese nombre de usuario ya está en uso.", field: "username" });
      const { data, error } = await sb.auth.signUp({ email, password: pw, options: { emailRedirectTo: CFG.emailConfirmRedirect || CFG.authRedirect, data: { yoru_username: username, name: clean(b.name, 32) } } });
      if (error) {
        if (["user_already_exists", "email_exists"].includes(error.code)) return json(409, { error: "Ya existe una cuenta con ese correo.", field: "email" });
        if (error.code === "weak_password") return json(400, { error: "Elige una contraseña más segura.", field: "password" });
        throw error;
      }
      if (!data.session) return json(403, { error: "Te enviamos un correo. Ábrelo en este teléfono y toca Abrir RE:OTAKU para activar tu cuenta." });
      const u = await ensureProfile(username, b.name); ls.set(ME_KEY, u);
      return json(201, { user: u });
    } catch (e) { return authError(e, "No se pudo crear la cuenta. Vuelve a intentarlo."); }
  }
  async function logout() {
    try { if (sb) await sb.auth.signOut({ scope: "local" }); } catch {}
    ls.set(ME_KEY, null); ls.set(PEND_KEY, null);
    return json(200, { ok: true });
  }
  async function patchMe(b) {
    if (!(await session())) return json(401, { error: "Inicia sesión primero." });
    try { const u = pubUser(await rpc("yoru_app_update_profile", { patch: b || {} })); ls.set(ME_KEY, u); return json(200, { user: u }); }
    catch (e) { return json(online() ? (missing(e) ? 503 : 400) : 503, { error: online() ? (missing(e) ? PENDING : "No se pudo guardar el perfil.") : OFFLINE }); }
  }
  // Google (or another provider) in the system browser: the WebView never shows a provider login page
  async function startOAuth(provider) {
    if (!googleOn()) { (typeof toast === "function" ? toast : alert)("El acceso con Google llegará pronto a la app. Usa tu correo por ahora."); return; }
    if (!online()) { (typeof toast === "function" ? toast : alert)(OFFLINE); return; }
    try {
      const { data, error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: CFG.authRedirect, skipBrowserRedirect: true } });
      if (error || !data?.url) throw error || new Error("Missing OAuth URL");
      post({ type: "openAuth", url: data.url });
    } catch {
      (typeof toast === "function" ? toast : alert)("No se pudo abrir el inicio de sesión.");
    }
  }
  window.__appOAuth = (p) => { startOAuth(p); };
  async function finishAuth(url) {
    let u; try { u = new URL(url); } catch { return; }
    const q = new URLSearchParams(u.search), h = new URLSearchParams(u.hash.replace(/^#/, ""));
    const code = q.get("code"), err = q.get("error_description") || h.get("error_description");
    const say = (m) => (typeof toast === "function" ? toast(m) : 0);
    if (err) { say(/expired|invalid|otp/i.test(err) ? "El enlace del correo ha caducado. Inicia sesión con tu correo y contraseña y te enviaremos uno nuevo." : "No se pudo iniciar sesión: " + err); return; }
    if (!code || !sb) return;
    if (finishAuth.done === code) return;
    finishAuth.done = code;
    try {
      const { error } = await sb.auth.exchangeCodeForSession(code);
      if (error && !(await session())) throw error;
      const s = await session(); const md = (s && s.user && s.user.user_metadata) || {};
      ls.set(ME_KEY, await ensureProfile(md.yoru_username || null, md.name || null));
      if (typeof loadMe === "function") await loadMe();
      if (typeof drawHeader === "function") drawHeader();
      if (/^#\/together(?:\?|$)/.test(location.hash) && typeof route === "function") route();
      else location.hash = "#/profile";
      say("Sesión iniciada");
    } catch (e) { say(missing(e) ? PENDING : "El inicio de sesión ha caducado. Vuelve a intentarlo."); }
  }
  handlers.authCallback = (m) => finishAuth(m.url);
  window.__appAuthCallback = finishAuth;

  /* ---------- library sync (local first) ---------- */
  async function getData() {
    const s = await session(); if (!s) return json(401, { error: "Inicia sesión primero." });
    if (!online()) return json(503, { error: OFFLINE });
    const { data, error } = await sb.from("yoru_user_data").select("data").eq("user_id", s.user.id).maybeSingle();
    if (error) return json(missing(error) ? 503 : 502, { error: error.message });
    return json(200, { data: data ? data.data : null });
  }
  async function putData(b) {
    const s = await session(); if (!s) return json(401, { error: "Inicia sesión primero." });
    if (!b || typeof b.data !== "object") return json(400, { error: "bad data" });
    if (!online()) { ls.set(PEND_KEY, Date.now()); return json(202, { ok: true, queued: true }); }
    const { error } = await sb.from("yoru_user_data").upsert({ user_id: s.user.id, data: b.data }, { onConflict: "user_id" });
    if (error) { ls.set(PEND_KEY, Date.now()); return json(202, { ok: true, queued: true }); }
    ls.set(PEND_KEY, null);
    return json(200, { ok: true });
  }
  // back online: pull the cloud copy, merge it with what changed on the phone (the site's own merge in loadMe keeps
  // whatever is newer locally) and push the result — local changes are never dropped
  let resyncing = false;
  async function resync() {
    if (resyncing || !online() || !(await session())) return;
    resyncing = true;
    try { if (typeof loadMe === "function") await loadMe(); if (typeof drawHeader === "function") drawHeader(); } catch {} finally { resyncing = false; }
  }

  /* ---------- profiles, comments, uploads ---------- */
  const viaRpc = async (name, args, wrap) => {
    if (!sb) return json(503, { error: PENDING });
    if (!online()) return json(503, { error: OFFLINE });
    try { return json(200, wrap(await rpc(name, args))); }
    catch (e) { return json(missing(e) ? 503 : e.code === "P0002" ? 404 : 400, { error: missing(e) ? PENDING : (e.message || "error") }); }
  };
  async function postComment(b) {
    if (!(await session())) return json(401, { error: "Inicia sesión para comentar." });
    if (!online()) return json(503, { error: OFFLINE });
    try { return json(201, { data: await rpc("yoru_app_post_comment", { thread: clean(b.thread, 80), body: clean(b.text, 1000), spoiler: !!b.spoiler, ctx: b.ctx && typeof b.ctx === "object" ? b.ctx : null }) }); }
    catch (e) { return json(missing(e) ? 503 : /slow|rate/i.test(e.message) ? 429 : 400, { error: missing(e) ? PENDING : e.message }); }
  }
  async function likeComment(id, b) {
    if (!(await session())) return json(401, { error: "Inicia sesión para dar me gusta." });
    try { return json(200, { data: await rpc("yoru_app_like_comment", { comment_id: id, undo: !!(b && b.undo) }) }); }
    catch (e) { return json(missing(e) ? 503 : 404, { error: missing(e) ? PENDING : "not found" }); }
  }
  function sniff(b) {
    const s = (i, n) => String.fromCharCode(...b.slice(i, i + n));
    if (b.length < 12) return null;
    if (s(0, 6) === "GIF87a" || s(0, 6) === "GIF89a") return ["image/gif", "gif"];
    if (b[0] === 0x89 && s(1, 3) === "PNG") return ["image/png", "png"];
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ["image/jpeg", "jpg"];
    if (s(0, 4) === "RIFF" && s(8, 4) === "WEBP") return ["image/webp", "webp"];
    return null;
  }
  let lastUpload = 0;
  async function upload(body) {
    const s = await session(); if (!s) return json(401, { error: "Inicia sesión para subir imágenes." });
    if (Date.now() - lastUpload < 8000) return json(429, { error: "Espera unos segundos entre subidas." });
    const buf = new Uint8Array(await new Response(body).arrayBuffer());
    if (buf.length > 4 * 1024 * 1024) return json(413, { error: "La imagen supera los 4 MB." });
    const kind = sniff(buf); if (!kind) return json(415, { error: "Solo imágenes GIF, PNG, JPG o WEBP." });
    const rnd = [...crypto.getRandomValues(new Uint8Array(9))].map((x) => x.toString(16).padStart(2, "0")).join("");
    const name = `app/${s.user.id}/${rnd}.${kind[1]}`; // storage policy: users may only write under app/<their id>/
    const { error } = await sb.storage.from("yoru-media").upload(name, buf, { contentType: kind[0], cacheControl: "31536000", upsert: false });
    if (error) return json(missing(error) || /policy|row-level/i.test(error.message) ? 503 : 502, { error: /policy|row-level/i.test(error.message) ? PENDING : "No se pudo subir la imagen." });
    lastUpload = Date.now();
    return json(201, { url: sb.storage.from("yoru-media").getPublicUrl(name).data.publicUrl, type: kind[0] });
  }

  /* ---------- live chat (Supabase: audited RPCs + Realtime) ----------
     The site's chat UI listens to an EventSource on /api/chat/stream and posts to /api/chat. In the app the history
     comes from yoru_app_chat_history, new and deleted messages arrive on the public broadcast topic "chat:<room>"
     (only the database sends there), and "who is here" is Realtime presence on the same topic. */
  const ROOM_RX = /^[A-Za-z0-9_:-]{1,60}$/;
  const presenceMe = () => { const u = ls.get(ME_KEY); return u ? { name: u.name, hue: u.hue || 0, avatar: u.avatar || null, username: u.username } : null; };
  const members = (ch) => { const seen = new Map(); Object.values(ch.presenceState()).flat().forEach((p) => p && p.name && seen.set(p.username || p.name, { name: p.name, hue: p.hue, avatar: p.avatar })); return [...seen.values()]; };
  class ChatStream extends EventTarget {
    constructor(url) {
      super(); this.url = url; this.readyState = 0; this.withCredentials = false; this.onmessage = this.onerror = this.onopen = null;
      const q = new URL(url, location.href).searchParams; this.room = q.get("room") || "lobby";
      setTimeout(() => this._start(), 0);
    }
    _emit(type, data) { if (this.readyState === 2) return; const e = new MessageEvent(type, { data: JSON.stringify(data) }); this.dispatchEvent(e); }
    async _start() {
      if (this.readyState === 2) return;
      if (!sb || !ROOM_RX.test(this.room)) { this.readyState = 2; this.dispatchEvent(new Event("error")); return; }
      this.readyState = 1; this.dispatchEvent(new Event("open"));
      let msgs = [];
      try { msgs = (await rpc("yoru_app_chat_history", { room: this.room, n: 100 })) || []; } catch {}
      if (this.readyState === 2) return; // closed while the history was loading: never open a channel
      const ch = (this.ch = sb.channel("chat:" + this.room, { config: { presence: { key: Math.random().toString(36).slice(2) } } }));
      const hello = () => { const m = members(ch); this._emit("hello", { msgs, total: Math.max(1, m.length), members: m, pins: [] }); };
      ch.on("broadcast", { event: "msg" }, (e) => this._emit("msg", e.payload))
        .on("broadcast", { event: "del" }, (e) => this._emit("del", { id: e.payload.id }))
        .on("presence", { event: "sync" }, () => { const m = members(ch); this._emit("presence", { total: Math.max(1, m.length), members: m }); })
        .subscribe((s) => { if (s === "SUBSCRIBED") { const me = presenceMe(); if (me) ch.track(me).catch(() => {}); } });
      hello();
    }
    close() { this.readyState = 2; if (this.ch && sb) sb.removeChannel(this.ch).catch(() => {}); this.ch = null; }
  }
  const RealES = window.EventSource;
  window.EventSource = function (url, opts) {
    let u; try { u = new URL(url, location.href); } catch { return new RealES(url, opts); }
    if (u.origin === location.origin && u.pathname === "/api/chat/stream") return new ChatStream(u.href);
    if (u.origin === location.origin && u.pathname.startsWith("/api/")) { const fake = new ChatStream("about:blank?room=%00"); return fake; } // other live streams (voice rooms) are not in the app yet
    return new RealES(url, opts);
  };
  window.EventSource.prototype = RealES ? RealES.prototype : EventTarget.prototype;
  Object.assign(window.EventSource, { CONNECTING: 0, OPEN: 1, CLOSED: 2 });
  // app-wide "people online": presence on one shared topic, joined the first time something asks
  let lobby = null;
  const onlineTotal = async () => {
    if (!sb) return 0;
    if (!lobby) {
      lobby = sb.channel("presence:app", { config: { presence: { key: Math.random().toString(36).slice(2) } } });
      await new Promise((ok) => { lobby.subscribe((s) => { if (s === "SUBSCRIBED") { lobby.track({ at: Date.now() }).finally(ok); } }); setTimeout(ok, 4000); });
    }
    return Math.max(1, Object.keys(lobby.presenceState()).length);
  };
  async function chatPost(b) {
    if (!(await session())) return json(401, { error: "Inicia sesión para escribir en el chat." });
    if (!online()) return json(503, { error: OFFLINE });
    const room = clean(b.room, 60) || "lobby", text = clean(b.text, 400);
    if (!text) return json(400, { error: "Mensaje vacío." });
    try { return json(201, { data: await rpc("yoru_app_chat_post", { room, body: text }) }); }
    catch (e) { return e.code === "53400" ? json(429, { error: "Más despacio, un momento." }) : e.code === "28000" ? json(401, { error: "Inicia sesión para escribir en el chat." }) : json(missing(e) ? 503 : 400, { error: missing(e) ? PENDING : "No se pudo enviar el mensaje." }); }
  }
  async function chatDelete(b) {
    if (!(await session())) return json(401, { error: "Inicia sesión." });
    try { return (await rpc("yoru_app_chat_delete", { msg_id: clean(b.id, 40) })) ? json(200, { ok: true }) : json(403, { error: "Solo puedes borrar tus mensajes." }); }
    catch { return json(400, { error: "No se pudo borrar." }); }
  }
  async function chatRooms(ids) {
    const list = [...new Set(ids.filter((x) => ROOM_RX.test(x)))].slice(0, 20);
    const last = await Promise.all(list.map((id) => rpc("yoru_app_chat_history", { room: id, n: 1 }).then((d) => (d && d[0]) || null).catch(() => null)));
    return json(200, { rooms: Object.fromEntries(list.map((id, i) => [id, { last: last[i], count: last[i] ? 1 : 0, online: 0 }])), total: await onlineTotal() });
  }
  const SOON = "Los audios y las salas de voz llegarán pronto a la app.";
  // touch screens have no hover: a tap on a message shows its actions, a tap elsewhere hides them
  document.addEventListener("click", (e) => {
    if (e.target.closest(".cr53-act")) return;
    const row = e.target.closest(".cr53"), open = document.querySelector(".cr53.act-open");
    if (open && open !== row) open.classList.remove("act-open");
    if (row && !e.target.closest("a, audio, video, button")) row.classList.toggle("act-open");
  });

  /* ---------- the /api router ---------- */
  const realFetch = window.fetch.bind(window);
  async function readJson(input, init) {
    try { if (init && init.body != null) return typeof init.body === "string" ? JSON.parse(init.body) : init.body; if (input instanceof Request) return await input.clone().json(); } catch {}
    return {};
  }
  async function route(url, method, input, init) {
    const p = url.pathname, q = url.searchParams;
    if (p === "/api/config") return json(200, { serverless: false, app: true, chatGuests: false, tmdb: !!CFG.tmdbFunction, anilistClient: null, giphyPublicKey: CFG.giphyPublicKey, google: googleOn(), discord: false, realtime: null, redirect: {} });
    if (p === "/api/auth/me" && method === "GET") return json(200, { user: await meFromServer(), providers: { google: googleOn(), discord: false } });
    if (p === "/api/auth/me" && method === "PATCH") return patchMe(await readJson(input, init));
    if (p === "/api/auth/login" && method === "POST") return login(await readJson(input, init));
    if (p === "/api/auth/signup" && method === "POST") return signup(await readJson(input, init));
    if (p === "/api/auth/logout" && method === "POST") return logout();
    // the sign-in sheet probes the provider first, then navigates to it; the navigation is turned into a
    // system-browser sign-in by the native layer (never a provider page inside the WebView)
    const om = p.match(/^\/api\/auth\/oauth\/(google|discord)\/start$/);
    if (om) return om[1] === "google" && googleOn() ? new Response(null, { status: 302 }) : new Response("Este acceso aún no está disponible (not enabled)", { status: 200, headers: { "Content-Type": "text/plain" } });
    if (p === "/api/me/data" && method === "GET") return getData();
    if (p === "/api/me/data" && method === "PUT") return putData(await readJson(input, init));
    const um = p.match(/^\/api\/users\/([a-z0-9_]{3,20})$/);
    if (um) return viaRpc("yoru_app_public_user", { uname: um[1] }, (d) => (d ? { ...d, user: pubUser(d.user) } : d));
    if (p === "/api/comments" && method === "GET") return viaRpc("yoru_app_comments", { thread: q.get("thread") || "" }, (d) => ({ data: d || [] }));
    if (p === "/api/comments/recent") return viaRpc("yoru_app_recent_comments", { n: Math.max(0, Math.min(100, Math.trunc(+q.get("limit") || 30))), by_user: q.get("user") || null }, (d) => { d = d || { data: [], total: 0 }; if (Array.isArray(d.data)) { const n = d.data.length; d.data = d.data.filter((c) => !/^t:x18-/.test(String(c && c.thread || ""))); if (typeof d.total === "number") d.total -= n - d.data.length; } return d; }); // 18+ threads never reach public lists
    if (p === "/api/comments" && method === "POST") return postComment(await readJson(input, init));
    const lm = p.match(/^\/api\/comments\/([a-f0-9]{12})\/like$/);
    if (lm && method === "POST") return likeComment(lm[1], await readJson(input, init));
    if (p === "/api/upload" && method === "POST") return upload(init ? init.body : input instanceof Request ? input.body : null);
    if (p === "/api/chat/history" && method === "GET") {
      const room = q.get("room") || "lobby";
      if (!ROOM_RX.test(room)) return json(400, { error: "Canal no válido." });
      return viaRpc("yoru_app_chat_history", { room, n: 100 }, (d) => ({ data: d || [] }));
    }
    if (p === "/api/chat" && method === "POST") return chatPost(await readJson(input, init));
    if (p === "/api/chat/delete" && method === "POST") return chatDelete(await readJson(input, init));
    if (p === "/api/chat/pins") return json(200, { pins: [] });
    if (p === "/api/chat/pin") return json(403, { error: "Fijar mensajes es cosa de moderación." });
    if (p === "/api/chat/rooms") return chatRooms((q.get("ids") || "").split(","));
    if (p === "/api/presence") return json(200, { total: await onlineTotal() });
    if (p === "/api/voice" || p.startsWith("/api/vc/")) return p === "/api/vc/rooms" ? json(200, { rooms: {} }) : json(503, { error: SOON });
    return null; // everything else: the native layer answers (AniList, images, fillers, watch-together…)
  }
  window.fetch = function (input, init) {
    let url;
    try { url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, location.href); } catch { return realFetch(input, init); }
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) return realFetch(input, init);
    const method = ((init && init.method) || (input instanceof Request && input.method) || "GET").toUpperCase();
    return route(url, method, input, init).then((r) => r || realFetch(input, init)).catch((e) => json(500, { error: (e && e.message) || "error" }));
  };

  /* ---------- connectivity ---------- */
  function netState(isOnline) {
    document.documentElement.classList.toggle("app-offline", !isOnline);
    try { dispatchEvent(new CustomEvent("reotaku-net", { detail: { online: !!isOnline } })); } catch {}
    if (isOnline) resync();
  }
  handlers.net = (message) => {
    nativeOnline = !!message.online;
    netState(nativeOnline);
  };
  addEventListener("online", () => { if (nativeOnline == null) netState(true); });
  addEventListener("offline", () => { if (nativeOnline == null) netState(false); });
  if (!online()) netState(false);

  /* ---------- Android back: close what is open first ---------- */
  const OPEN = ["#sheet:not([hidden])", "#modal:not([hidden])", '[role="dialog"][aria-modal="true"]:not([hidden])', ".pal", "[data-open='true']"];
  const NOT_LAYER = /^(hdr|tabbar|lights|toasts|splash|bh|app-net)$/;
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05; };
  // any panel the site opens over the page (search, menus, quick views, sheets): a fixed, interactive element that
  // covers a good part of the screen — the backdrop canvas, header and tab bar are not layers
  const covering = () => [...document.body.children].concat([...document.querySelectorAll("body > * > [role='dialog'], #app [role='dialog']")]).filter((el) => {
    if (el.tagName === "CANVAS" || el.tagName === "SCRIPT" || NOT_LAYER.test(el.id) || /\b(hdr|tabbar|app-net|lights|foot)\b/.test(el.className || "")) return false;
    const cs = getComputedStyle(el); if (cs.position !== "fixed" || cs.pointerEvents === "none" || !visible(el)) return false;
    const r = el.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.25;
  });
  const openLayers = () => [...new Set(OPEN.flatMap((s) => { try { return [...document.querySelectorAll(s)]; } catch { return []; } }).filter(visible).concat(covering()))];
  window.__appBack = () => {
    if (document.querySelector(".qmenu") && typeof closeQMenu === "function") {
      closeQMenu(true);
      return true;
    }
    // a downloaded episode playing full screen: back turns it upright again before anything closes
    const dlFull = document.querySelector(".dl107-play.dl107-fs .dl107-fsb");
    if (dlFull) { dlFull.click(); return true; }
    const expandedPlayer = document.querySelector(".rp-expanded");
    if (expandedPlayer) {
      const close = expandedPlayer.querySelector(".rp-panel:not([hidden]) [data-close]") || expandedPlayer.querySelector(".rp-fs");
      close?.click();
      return true;
    }
    const welcome = document.querySelector("dialog.app-welcome[open]");
    if (welcome) {
      if (!welcome.classList.contains("choosing-language")) return false;
      welcome.querySelector(".welcome-back").click();
      return true;
    }
    const before = openLayers();
    if (!before.length) return false;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true }));
    // anything the Escape key did not close gets hidden directly
    setTimeout(() => before.filter((el) => el.isConnected && visible(el)).forEach((el) => {
      const close = el.querySelector('[aria-label="Cerrar"], .close, .x, [data-close]'); if (close) close.click(); else if (el.id === "sheet" || el.id === "modal") el.hidden = true;
    }), 60);
    return true;
  };

  /* ---------- website-only items are removed in the app ----------
     (the app blocks pop-ups itself, so there is no ad-blocker extension to suggest; it has no address to copy) */
  const WEB_ONLY = ".st2-ab, #homeCopyDomain, .home-domain-glass";
  const prune = () => document.querySelectorAll(WEB_ONLY).forEach((el) => el.remove());
  addEventListener("DOMContentLoaded", () => { prune(); addEventListener("hashchange", () => setTimeout(prune, 250)); });

  /* ---------- system share sheet ---------- */
  if (NATIVE) navigator.share = (d) => { post({ type: "share", title: (d && d.title) || "", text: (d && d.text) || "", url: (d && d.url) || "" }); return Promise.resolve(); };
  // links opened with target=_blank or window.open go to the system browser (the native layer filters ad pop-ups)
  window.__appExternal = (u) => post({ type: "external", url: u });

  /* ---------- Spanish subtitles for episodes that ship none ----------
     The player translates its English cues through /api/es. The native request is TLS-fingerprint blocked by Google
     (HTTP 429 with any user agent), while this page's own request to the same service is answered normally, so the
     translation happens here and the native endpoint stays as the fallback and as its 30-day cache. */
  const translateEndpoint = (sl, to) => `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(sl || "en")}&tl=${encodeURIComponent(to || "es")}&q=`;
  const translateChunk = async (text, sl, to, sig) => {
    const signal = sig ? AbortSignal.any([sig, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000);
    const response = await fetch(translateEndpoint(sl, to) + encodeURIComponent(text), { signal });
    if (!response.ok) throw new Error("translate " + response.status);
    const data = await response.json();
    const parts = [];
    const walk = (value) => {
      if (typeof value === "string") parts.push(value);
      else if (Array.isArray(value)) value.forEach(walk);
    };
    walk(data);
    return parts.join("");
  };
  const translateLines = async (lines, sl, to, sig) => {
    const out = [];
    for (let i = 0; i < lines.length; i += 8) {
      if (sig?.aborted) throw new DOMException("Aborted", "AbortError");
      const batch = lines.slice(i, i + 8);
      try {
        const text = await translateChunk(batch.join("\n"), sl, to, sig);
        const parts = text.split("\n").map((line) => line.trim());
        if (parts.length === batch.length) { out.push(...parts); continue; }
      } catch (e) { if (sig?.aborted) throw e; }
      // One cue at a time when the service merged or dropped lines: the count must match the player's cues.
      for (const line of batch) {
        if (sig?.aborted) throw new DOMException("Aborted", "AbortError");
        try { out.push((await translateChunk(line, sl, to, sig)).trim()); } catch { out.push(null); }
      }
    }
    return out;
  };
  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    let target = null;
    try { target = new URL(typeof input === "string" ? input : input && input.url, location.href); } catch {}
    const method = (init && init.method) || (input instanceof Request ? input.method : "GET");
    if (!target || target.origin !== location.origin || target.pathname !== "/api/es" || String(method).toUpperCase() !== "GET") {
      return nativeFetch(input, init);
    }
    const lines = String(target.searchParams.get("q") || "").split("\n").map((line) => line.trim()).filter(Boolean).slice(0, 40);
    if (!lines.length) return nativeFetch(input, init);
    const rawTo = String(target.searchParams.get("to") || "").trim().toLowerCase();
    const rawSl = String(target.searchParams.get("sl") || "").trim().toLowerCase();
    const to = /^[a-z]{2,3}(?:-[a-z]{2,4})?$/.test(rawTo) ? rawTo : "es";
    const sl = /^([a-z]{2,3}|auto)$/.test(rawSl) ? rawSl : "en";
    if (sl === to) return new Response(JSON.stringify({ out: lines }), { status: 200, headers: { "Content-Type": "application/json" } });
    // Prefer LocalOrigin's native 30-day cache + on-device ML Kit first; fall back to browser endpoint only if native fails.
    try {
      const nativeRes = await nativeFetch(input, init);
      if (nativeRes.ok) {
        const cloned = await nativeRes.clone().json().catch(() => null);
        if (cloned && Array.isArray(cloned.out) && cloned.out.length === lines.length && cloned.out.every((x) => typeof x === "string" && x.trim())) {
          return nativeRes;
        }
      }
    } catch (e) {
      if (init?.signal?.aborted) throw e;
    }
    const out = await translateLines(lines, sl, to, init?.signal);
    if (out.some((line) => line == null)) return new Response(JSON.stringify({ out }), { status: 502, headers: { "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ out }), { status: 200, headers: { "Content-Type": "application/json" } });
  };

  /* ---------- the native launch cover leaves when the first page can be seen ---------- */
  let covered = true;
  const uncover = () => { if (!covered) return; covered = false; marks.uncover = Math.round(performance.now()); requestAnimationFrame(() => requestAnimationFrame(() => post({ type: "appReady" }))); };
  const firstPage = () => {
    if (document.querySelector("dialog.app-welcome[open], .gs")) return true;
    const page = document.getElementById("app");
    if (!page || !page.children.length) return false;
    const hero = document.getElementById("hero");
    return hero ? hero.classList.contains("ready") : !page.querySelector(":scope > .wrap.page > .sk:only-child");
  };
  const started = performance.now(), marks = window.__glBoot = {};
  const look = () => { if (!covered) return; const now = Math.round(performance.now()), hb = document.getElementById("hero"); if (hb && !marks.hero) marks.hero = now; if (hb && hb.querySelector(".hx105-l, #hc .cta") && !marks.heroContent) marks.heroContent = now; if (hb && hb.classList.contains("ready") && !marks.heroReady) marks.heroReady = now; if (document.readyState !== "loading" && !marks.dom) marks.dom = now; if (document.querySelector("#app .sec .rail a") && !marks.rail) marks.rail = now; if (document.documentElement.classList.contains("app-tv") || (document.readyState !== "loading" && firstPage()) || performance.now() - started > 4200) uncover(); else setTimeout(look, 60); };
  look();
})();
