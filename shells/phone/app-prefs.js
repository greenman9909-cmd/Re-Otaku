/* RE:OTAKU preferences. Runs before the site: one object, saved on the device, painted as data-gl-* on <html>. */
(() => {
  "use strict";
  const root = document.documentElement, KEY = "reotaku:prefs";
  window.REOTAKU_START = true;
  const DEF = {
    speed: 1, skip: 10, doubleTap: true, gestures: true, autoPip: true, autoSkip: false, askResume: false, rotate: true, tvCast: true, // player
    subBg: "auto", subPos: "low", subBold: true, hardsub: true,                        // subtitles
    cards: "cozy", text: 100, bounce: true, topBadges: true, heroSyn: true, heroAuto: true, perf: "auto", // look
    haptics: true, hapticStrength: "normal",                                           // feedback
    dubLang: "en",                                                                     // dub audio language: en | hi | ta | te
    sort: "TRENDING_DESC",                                                             // explore
    hHist: true, hNew: true, hTop: true, hMov: true, hAir: true, hPick: true, hMore: true, hGen: true, hCom: true, // home rows
    blurPosters: false, spoilThumbs: false, spoilText: false,                          // privacy
    adult: false,                                                                      // 18+ manga/manhwa: off until an adult turns it on (owner, 3 Dec 2026)
  };
  let data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch {}
  const get = (k) => (k in data && typeof data[k] === typeof DEF[k] ? data[k] : DEF[k]);
  /* Light mode: the same app without the costly effects (never blurrier art: only "original" is capped at w1280). A slow spell lasts one session. "auto" turns it on for weak phones, or after the phone has shown it cannot keep up. */
  const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.connection && navigator.connection.saveData);
  const slow = () => { try { return sessionStorage.getItem("reotaku:slow") === "1"; } catch { return false; } };
  const light = () => slow(); // full look for everyone (owner, 2 Dec 2026); only a device the scroll watchdog below measured stuttering steps down, by itself, for that session (owner, 3 Dec 2026: "automatically adjusts to your device", smoothness first)
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  Object.defineProperty(HTMLImageElement.prototype, "src", { ...src, set(v) { src.set.call(this, window.GL_LITE && typeof v === "string" ? v.replace(/(image\.tmdb\.org\/t\/p\/)original\//, "$1w1280/") : v); } });
  const POS = ["low", "mid", "top"];
  addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".rp-panel [data-sp], .rp-panel [data-sw]"); if (!b || !window.GL) return; if (b.dataset.sp != null) window.GL.set("subPos", POS[+b.dataset.sp] || "low"); else window.GL.set("subBold", +b.dataset.sw > 0); }, true);
  const on = (k, v) => { if (v) root.dataset[k] = "1"; else delete root.dataset[k]; };
  const paint = () => {
    window.GL_LITE = light(); root.classList.toggle("gl-lite", window.GL_LITE);
    root.dataset.glCards = get("cards"); root.dataset.glSubbg = get("subBg"); root.dataset.glSubpos = get("subPos");
    // SUB-SYNC: one caption position, weight, and burned-in hardsub preference for Settings › Subtitles and the player.
    try { localStorage.setItem("yoru:rpSubPos", String(Math.max(0, POS.indexOf(get("subPos"))))); const w = +(localStorage.getItem("yoru:rpSubW") || 1); if ((w > 0) !== get("subBold")) localStorage.setItem("yoru:rpSubW", get("subBold") ? "1" : "0"); localStorage.setItem("yoru:rpHardsubV2", JSON.stringify(!!get("hardsub"))); } catch {}
    on("glSubthin", !get("subBold")); on("glNotop", !get("topBadges")); on("glNosyn", !get("heroSyn")); on("glBlur", get("blurPosters")); on("glSpoil", false); on("glSpoiltext", false); on("glNocast", !get("tvCast"));
    root.dataset.glHide = Object.keys(DEF).filter((k) => /^h[A-Z]/.test(k) && !k.startsWith("hero") && !k.startsWith("hapt") && !k.startsWith("hard") && !get(k)).join(" ");
    try { window.ReotakuNative && window.ReotakuNative.postMessage(JSON.stringify({ type: "textZoom", value: get("text") })); } catch {}
  };
  let lastHapticAt = 0;
  window.reotakuHaptic = (style = "light", force = false) => {
    if (!force && !get("haptics")) return;
    if (root.classList.contains("app-tv")) return;
    const now = performance.now();
    if (!force && now - lastHapticAt < 28) return;
    lastHapticAt = now;
    const strength = get("hapticStrength") || "normal";
    try {
      if (window.REOTAKU_APP && window.REOTAKU_APP.haptic) { window.REOTAKU_APP.haptic(style, strength); return; }
      if (window.ReotakuNative) { window.ReotakuNative.postMessage(JSON.stringify({ type: "haptic", style, strength })); return; }
    } catch {}
    try {
      const mul = strength === "subtle" ? 0.6 : strength === "strong" ? 1.5 : 1;
      const ms = style === "tick" ? 6 : style === "heavy" ? 26 : style === "medium" ? 15 : 9;
      if (navigator.vibrate) navigator.vibrate(style === "success" ? [10, 35, 18] : style === "error" ? [20, 35, 24] : Math.round(ms * mul));
    } catch {}
  };
  // Crisp tactile clicks across tabs, switches, chips, and key buttons
  addEventListener("click", (e) => {
    const t = e.target && e.target.closest && e.target.closest("#tabbar a, #tabbar button, .gl-tog, .gl-seg button, .xp-quick button, .xp-sorts button, .xp-tile, .pal-mode button, .gn-seg button, .rp-b, .rp-intro, .rp-nextep, .wx106-seg button, .mg-18btn, .ex-sw");
    if (!t || t.disabled) return;
    window.reotakuHaptic(t.matches(".gl-tog, .ex-sw, .rp-pp") ? "medium" : "light");
  }, { capture: true, passive: true });
  window.GL = { get, set(k, v) { if (!(k in DEF)) return; if (k === "perf") { try { sessionStorage.removeItem("reotaku:slow"); } catch {} } data[k] = v; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} paint(); }, reset() { data = {}; try { localStorage.removeItem(KEY); } catch {} paint(); }, defaults: DEF };
  paint();
  /* Scrolling measured on the phone itself: three slow scrolls in a row and "auto" goes light. */
  let n = 0, t0 = 0, last = 0, raf = 0, bad = 0, idle = 0, started = performance.now();
  const frame = (t) => { if (last && t - last < 400) n++; last = t; if (t - t0 > 1500) { judge(); n = 0; t0 = t; } raf = requestAnimationFrame(frame); };
  const judge = () => { const ms = last - t0, fps = n / (ms / 1000); if (ms > 450 && n > 4) { bad = fps < 34 ? bad + 1 : 0; if (bad >= 3) { try { sessionStorage.setItem("reotaku:slow", "1"); } catch {} paint(); removeEventListener("scroll", scroll); dispatchEvent(new CustomEvent("gl-light")); } } };
  const end = () => { cancelAnimationFrame(raf); raf = 0; judge(); };
  const scroll = () => { if (get("perf") !== "auto" || window.GL_LITE || document.hidden || performance.now() - started < 12000) return; if (!raf) { n = 0; last = 0; t0 = performance.now(); raf = requestAnimationFrame(frame); } clearTimeout(idle); idle = setTimeout(end, 280); };
})();
