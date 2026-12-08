/* RE:OTAKU player: the timeline, the preview under the finger, and the gestures. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const T = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s), E = (s) => esc(String(s == null ? "" : s));
  const D = window.glData; if (!D) return;
  const tap = (n) => { try { navigator.vibrate && navigator.vibrate(n || 8); } catch {} };
  const KIND = { intro: "Intro", outro: "Créditos" };
  // what the colour painting of an earlier build left on the device
  try { if (localStorage.getItem("reotaku:noink") !== "1") { store.set("inked", {}); localStorage.setItem("reotaku:noink", "1"); } } catch {}

  /* ---------- where the opening and the credits are, when the stream does not say ---------- */
  const ranges = async (rp, id, ep) => {
    const v = rp.v; if (rp.o.sourceIntro && rp.o.sourceOutro) return;
    if (!/^\d+$/.test(String(id || "")) || rp.o.mediaKind === "movie") return;
    for (let i = 0; i < 160 && !(v.duration > 180); i++) { await new Promise((r) => setTimeout(r, 250)); if (rp._destroyed || !rp.el.isConnected) return; }
    if (!(v.duration > 180)) return;
    const s = await D.series(id).catch(() => null);
    let mal = +((rp.o && (rp.o.malId || rp.o.idMal)) || (s && (s.malId || s.idMal || s.mal)) || 0);
    if (!mal && typeof al === "function") {
      try { const a0 = await al("query($id:Int){Media(id:$id){idMal}}", { id: +id }, "malid:" + id); mal = +(a0?.Media?.idMal || 0); } catch {}
    }
    if (!mal || rp._destroyed) return;
    const dur = Math.round(v.duration);
    const j = await D.meta(`https://api.aniskip.com/v2/skip-times/${mal}/${ep}?types=op&types=ed&types=mixed-op&types=mixed-ed&episodeLength=${dur}`, 1).catch(() => null);
    if (!j || !Array.isArray(j.results) || rp._destroyed || !rp.el.isConnected) return;
    const pick = (re, isOut) => {
      const x = j.results.find((r) => {
        if (!r || !re.test(r.skipType || "") || !r.interval) return false;
        const elen = +r.episodeLength || 0;
        if (elen > 60 && Math.abs(elen - v.duration) > 25) return false;
        const a = r.interval.startTime, b = Math.min(r.interval.endTime, v.duration - 1);
        const len = b - a;
        if (len < 15 || len > 165) return false;
        return isOut ? a >= v.duration * 0.55 : a <= v.duration * 0.45;
      });
      return x ? { start: x.interval.startTime, end: Math.min(x.interval.endTime, v.duration - 1) } : null;
    };
    const a = pick(/op$/, false), b = pick(/ed$/, true);
    if (!rp._range(rp.o.sourceIntro, v.duration, false) && a) rp.o.sourceIntro = a;
    if (!rp._range(rp.o.sourceOutro, v.duration, true) && b) rp.o.sourceOutro = b;
    if (a || b) { rp.o.sourceRanges = true; rp._marks(); }
  };

  /* ---------- the timeline: one piece per part of the episode ---------- */
  const timeline = (st) => {
    const { el, v, rp } = st, bar = el.querySelector(".rp-bar"); if (!bar) return;
    const line = document.createElement("div"); line.className = "rp-line"; line.setAttribute("aria-hidden", "true"); bar.prepend(line); bar.classList.add("rp-pro");
    const peek = document.createElement("div"); peek.className = "rp-peek"; peek.setAttribute("aria-hidden", "true"); peek.innerHTML = `<canvas width="320" height="180"></canvas><span><b></b><i hidden></i><small hidden></small></span>`; bar.append(peek);
    const cv = peek.querySelector("canvas"), cx = cv.getContext("2d", { alpha: false }), pt = peek.querySelector("b"), pk = peek.querySelector("i"), ps = peek.querySelector("small");
    let segs = [], sig = "", grab = -1, hot = null;
    const build = () => {
      const d = v.duration; if (!(d > 0) || !Number.isFinite(d)) return; const a = rp._range(rp.o.sourceIntro, d), b = rp._range(rp.o.sourceOutro, d);
      const s = [a && a.start, a && a.end, b && b.start, b && b.end, Math.round(d)].join(); if (s === sig) return; sig = s;
      const near = d * 0.006, at = (x) => (x < near ? 0 : d - x < near ? d : x), cuts = [0]; for (const x of [a, b].flatMap((r) => (r ? [at(r.start), at(r.end)] : [])).concat(d).sort((x, y) => x - y)) if (x - cuts[cuts.length - 1] > near) cuts.push(x);
      segs = []; line.textContent = "";
      for (let i = 0; i < cuts.length - 1; i++) {
        const s0 = cuts[i], s1 = cuts[i + 1], m = (s0 + s1) / 2, kind = a && m > a.start && m < a.end ? "intro" : b && m > b.start && m < b.end ? "outro" : "", n = document.createElement("span"), l = i ? 1.5 : 0, r = i < cuts.length - 2 ? 1.5 : 0;
        n.className = "rp-seg" + (kind ? " " + kind : ""); n.style.left = `calc(${(s0 / d) * 100}% + ${l}px)`; n.style.width = `calc(${((s1 - s0) / d) * 100}% - ${l + r}px)`; n.innerHTML = `<u class="b"></u><u class="p"></u>`; line.append(n);
        if (kind) { const t = document.createElement("em"); t.className = "rp-lab " + kind; t.textContent = T(KIND[kind]); t.style.left = `clamp(30px, ${(m / d) * 100}%, calc(100% - 30px))`; line.append(t); }
        segs.push({ s0, s1, kind, n, b: n.firstChild, p: n.lastChild, vb: -1, vp: -1 });
      }
      draw();
    };
    const fit = (t, s) => Math.max(0, Math.min(1, (t - s.s0) / (s.s1 - s.s0)));
    const draw = () => {
      const d = v.duration; if (!segs.length || !(d > 0)) return; const t = grab >= 0 ? grab * d : v.currentTime, bf = v.buffered; let end = 0; for (let i = 0; i < bf.length; i++) if (bf.start(i) <= v.currentTime + 1 && bf.end(i) > end) end = bf.end(i);
      for (const s of segs) { const p = +fit(t, s).toFixed(4), b = +fit(end, s).toFixed(3); if (p !== s.vp) s.p.style.transform = `scaleX(${(s.vp = p)})`; if (b !== s.vb) s.b.style.transform = `scaleX(${(s.vb = b)})`; }
    };
    const off = new AbortController(), o = { signal: off.signal };
    for (const e of ["timeupdate", "progress", "seeked"]) v.addEventListener(e, draw, o);
    for (const e of ["durationchange", "loadedmetadata"]) v.addEventListener(e, build, o);
    const marks = rp._marks; rp._marks = function () { marks.call(this); build(); }; build();

    /* ----- the picture under the finger: a small second stream, only while it is needed ----- */
    let h2 = null, v2 = null, shut = 0, want = -1, busy = 0; const seen = new Map();
    // one picture per piece of the stream, taken at its first frame: the only place a decoder can jump to at once
    const frags = () => { const lv = (h2 && h2.levels && h2.levels[0] && h2.levels[0].details) || (rp.hls && rp.hls.levels && rp.hls.levels[0] && rp.hls.levels[0].details); return (lv && lv.fragments) || []; };
    const piece = (t) => { const f = frags(); let a = 0, b = f.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (f[m].start <= t) a = m; else b = m - 1; } return f.length ? a : -1; };
    const slot = piece;
    const show = (k) => { const f = seen.get(k); if (!f) return false; cx.drawImage(f, 0, 0, 320, 180); peek.classList.add("pic"); return true; };
    const open = () => {
      clearTimeout(shut); if (v2 || !window.Hls || !rp.hls || !rp.hls.url || !window.rpOneLoader || window.GL_LITE) return;
      v2 = document.createElement("video"); v2.muted = true; v2.playsInline = true; v2.preload = "auto"; h2 = new Hls({ pLoader: rpOneLoader(360), maxBufferLength: 0.5, maxMaxBufferLength: 1, backBufferLength: 0, maxBufferSize: 4e6, startPosition: Math.max(0, want), capLevelToPlayerSize: false });
      h2.on(Hls.Events.ERROR, (_, e) => { if (e.fatal) close(); }); v2.addEventListener("seeked", got); v2.addEventListener("loadeddata", got); h2.loadSource(rp.hls.url); h2.attachMedia(v2);
    };
    const close = () => {
      clearTimeout(shut);
      if (h2) try { h2.destroy(); } catch {}
      if (v2) try { v2.pause(); v2.removeAttribute("src"); v2.load(); } catch {}
      h2 = v2 = null; busy = 0; asked = -1;
    };
    const got = () => { if (!v2 || v2.readyState < 2 || !v2.videoWidth || v2.seeking) return; busy = 0; try { const f = document.createElement("canvas"); f.width = 320; f.height = 180; f.getContext("2d", { alpha: false }).drawImage(v2, 0, 0, 320, 180); const k = piece(v2.currentTime + 0.02); if (k >= 0) seen.set(k, f); if (seen.size > 90) seen.delete(seen.keys().next().value); if (grab >= 0 && Math.abs(k - piece(grab * v.duration)) < 2) show(k); } catch {} next(); };
    let asked = -1, scrubTick = 0, barW = 0, peekHalf = 88;
    const stopTick = () => { if (scrubTick) { clearInterval(scrubTick); scrubTick = 0; } };
    const next = () => { if (!v2 || want < 0 || v2.readyState < 1) return; const now = performance.now(), k = piece(want); if (k < 0 || seen.has(k) || (busy && (k === asked ? now - busy < 4500 : now - busy < 180))) return; busy = now; asked = k; v2.currentTime = Math.min(frags()[k].start + 0.03, (v2.duration || 1e9) - 0.5); };
    rp.once?.("destroy", () => { stopTick(); off.abort(); close(); });

    const drag = (e) => {
      const { p, on, fine } = e.detail, d = v.duration || 0; if (!(d > 0)) return;
      if (!on) {
        grab = -1; hot = null; stopTick();
        bar.classList.remove("rp-grab");
        for (const s of segs) s.n.classList.remove("hot");
        shut = setTimeout(close, 9000);
        return draw();
      }
      grab = p; const t = p * d, s = segs.find((x) => t >= x.s0 && t <= x.s1) || null;
      if (!bar.classList.contains("rp-grab")) {
        bar.classList.add("rp-grab");
        barW = bar.clientWidth || 1;
        peekHalf = (peek.offsetWidth / 2) || 88;
        if (!scrubTick) scrubTick = setInterval(() => { if (!el.isConnected || rp._destroyed || grab < 0) { stopTick(); return; } next(); }, 100);
        // Paint immediate current-frame preview so the scrub card is never blank while the target keyframe decodes
        if (v.readyState >= 2 && v.videoWidth > 0) {
          try { cx.drawImage(v, 0, 0, 320, 180); peek.classList.add("pic"); } catch { peek.classList.remove("pic"); }
        } else peek.classList.remove("pic");
        tap(8); hot = s;
      } else if (s !== hot) { hot = s; tap(10); }
      for (const x of segs) x.n.classList.toggle("hot", x === s);
      pt.textContent = rpClock(t); pk.hidden = !(s && s.kind); if (s && s.kind) { pk.className = s.kind; pk.textContent = T(KIND[s.kind]); } ps.hidden = fine === 1; if (fine !== 1) ps.textContent = fine === 0.5 ? "½" : "¼";
      const w = barW || bar.clientWidth || 1, half = peekHalf || 88;
      peek.style.left = `${Math.max(half, Math.min(w - half, p * w))}px`;
      want = t; if (!show(slot(t))) { open(); next(); } draw();
    };
    el.addEventListener("rp-scrub", drag);
    st.preview = { seen, live: () => !!v2, close };
  };

  // it goes on where it was; the beginning is one touch away
  const again = (st) => {
    const { el, v, rp } = st, start = +rp.o.start || 0; if (start < 20 || rp.o.resumeImmediately || (window.GL && GL.get("askResume"))) return;
    const go = () => { const b = document.createElement("button"); b.type = "button"; b.className = "rp-again"; b.textContent = T("Empezar desde el principio"); b.onclick = (e) => { e.stopPropagation(); rp.seek(0); b.remove(); }; el.append(b); setTimeout(() => b.classList.add("off"), 6000); setTimeout(() => b.remove(), 6400); };
    v.addEventListener("playing", go, { once: true });
  };

  const attach = () => {
    const rp = window.__rp, el = rp && rp.el; if (!el || !el.isConnected || el._cine || !rp.v) return; el._cine = 1;
    const m = /^#\/watch\/([^/]+)\/(\d+)/.exec(location.hash), id = String(rp.o.anime || (m && m[1]) || ""), ep = +(rp.o.episode || (m && m[2]) || 1);
    const st = (window.__cine = { id, ep, v: rp.v, el, rp }); timeline(st); gestures(st); again(st); if (id) ranges(rp, id, ep).catch(() => {});
  };

  /* ---------- pinch-to-fill gesture only (v104.js owns hold-2x & brightness/volume so they never conflict) ---------- */
  const gestures = (st) => {
    const { el } = st; let pin = 0, pill = null;
    const full = () => el.classList.contains("fs") || el.classList.contains("rp-expanded") || root.classList.contains("rp-expanded") || el.getBoundingClientRect().height > innerHeight * 0.7;
    const say = (html, on) => { if (!pill) { pill = document.createElement("div"); pill.className = "rp-hud"; el.append(pill); } pill.innerHTML = html; pill.classList.toggle("wide", true); pill.classList.toggle("on", on); clearTimeout(pill._t); if (on) pill._t = setTimeout(() => pill.classList.remove("on"), 800); };
    const ui = (t) => t.closest(".rp-bot, .rp-panel, .rp-mid button, .rp-intro, .rp-nextep, .rp-up, .rp-resume, .gl-audm, button, a, .rp-bar");
    el.addEventListener("touchstart", (e) => {
      if (ui(e.target) || el.classList.contains("locked") || el.classList.contains("gl-locked")) return;
      if (e.touches.length === 2) pin = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    }, { passive: true });
    el.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2 && pin) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (Math.abs(d - pin) > 46 && full()) {
          const fill = d > pin;
          el.classList.toggle("rp-cover", fill);
          say(`<b>${E(T(fill ? "Rellenar" : "Ajustar"))}</b>`, true);
          pin = 0;
        }
      }
    }, { passive: true });
    const end = () => { pin = 0; };
    el.addEventListener("touchend", end, { passive: true });
    el.addEventListener("touchcancel", end, { passive: true });
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  };
  if (window.glOnChange) window.glOnChange(attach);
  addEventListener("hashchange", () => setTimeout(attach, 180));
  window.addEventListener("reotaku-player-ready", attach);
})();
