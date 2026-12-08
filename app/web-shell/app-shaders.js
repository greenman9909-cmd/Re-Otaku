/* RE:OTAKU Unified Player FX Engine (Looks + Anime4K Upscaler + WebAudio Sound/EQ + Quality/Data Saver + Subtitle Appearance)
   Lives natively inside .rp-panel (zero standalone modal popups, zero heavy blurs). */
(function () {
  const LS_LOOK = "reotaku:fx:look:v2";
  const LS_UP = "reotaku:fx:upscaler:v1";
  const LS_SND = "reotaku:fx:sound:v1";
  const LS_SAVER = "reotaku:fx:datasaver:v1";

  const LOOK_PRESETS = [
    { id: "standard", name: "Standard", b: 100, c: 100, s: 100, sh: 0, w: 0, t: 0, h: 0 },
    { id: "vivid", name: "Vivid", b: 104, c: 118, s: 132, sh: 22, w: 0, t: 0, h: 0 },
    { id: "cinema", name: "Cinema", b: 96, c: 112, s: 94, sh: 10, w: 18, t: -4, h: 0 },
    { id: "warm", name: "Warm", b: 100, c: 103, s: 106, sh: 0, w: 30, t: 2, h: 0 },
    { id: "cool", name: "Cool", b: 102, c: 106, s: 104, sh: 8, w: -24, t: -6, h: -6 },
    { id: "bright", name: "Bright", b: 118, c: 106, s: 108, sh: 10, w: 0, t: 0, h: 0 },
    { id: "night", name: "Night", b: 86, c: 108, s: 90, sh: 0, w: 24, t: 0, h: 0 },
    { id: "mono", name: "Mono", b: 102, c: 120, s: 0, sh: 15, w: 0, t: 0, h: 0 },
  ];

  const UPSCALE_MODES = [
    { id: "off", name: "Off", desc: "", amt: 0, c: 1, s: 1 },
    { id: "auto", name: "Auto", desc: "A for 1080p, else B", amt: 0.42, c: 1.04, s: 1.04 },
    { id: "a", name: "Mode A", desc: "For most 1080p", amt: 0.45, c: 1.05, s: 1.05 },
    { id: "b", name: "Mode B", desc: "For most 720p", amt: 0.36, c: 1.03, s: 1.03 },
    { id: "c", name: "Mode C", desc: "For 480p, softest", amt: 0.24, c: 1.02, s: 1.02 },
    { id: "aa", name: "Mode A+A", desc: "Sharpest, slower", amt: 0.72, c: 1.08, s: 1.07, sep: true },
    { id: "bb", name: "Mode B+B", desc: "Sharper, slower", amt: 0.58, c: 1.06, s: 1.05 },
    { id: "ca", name: "Mode C+A", desc: "A bit sharper, slower", amt: 0.48, c: 1.04, s: 1.04 },
  ];

  const EQ_FREQS = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  const EQ_PRESETS = {
    Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    "Bass+": [6, 5, 4, 2, 0, 0, 0, 0, 0, 0],
    "Mid+": [-1, -1, 0, 2, 4, 5, 4, 2, 0, -1],
    "Treble+": [0, 0, 0, 0, 0, 1, 3, 5, 6, 6],
    Loudness: [5, 4, 2, 0, -1, 0, 1, 3, 5, 4],
  };

  const SOUND_PRESETS = [
    { id: "standard", name: "Standard", night: 0, voice: 0, level: 0, bass: 0, treble: 0, eqName: "Flat" },
    { id: "night", name: "Night", night: 75, voice: 35, level: 65, bass: -4, treble: -2, eqName: "Flat" },
    { id: "voices", name: "Voices", night: 20, voice: 80, level: 40, bass: -2, treble: 2, eqName: "Mid+" },
    { id: "bass", name: "Bass", night: 0, voice: 0, level: 20, bass: 6, treble: 1, eqName: "Bass+" },
  ];

  const SUB_PRESETS = [
    { id: "standard", name: "Standard", sty: "box", col: "w", sw: 1, ss: 1, bg: "dark", font: "Inter, regular" },
    { id: "outline", name: "Outline", sty: "outline", col: "w", sw: 1, ss: 1, bg: "none", font: "Inter, regular" },
    { id: "shadow", name: "Shadow", sty: "shadow", col: "w", sw: 1, ss: 1, bg: "none", font: "Inter, regular" },
    { id: "yellow", name: "Yellow", sty: "outline", col: "y", sw: 1, ss: 1, bg: "none", font: "Inter, regular" },
    { id: "thick", name: "Thick", sty: "outline", col: "w", sw: 2, ss: 2, bg: "none", font: "Inter, bold" },
  ];

  const loadJson = (k, def) => { try { return { ...def, ...JSON.parse(localStorage.getItem(k) || "{}") }; } catch { return { ...def }; } };
  const saveJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  let look = loadJson(LS_LOOK, { preset: "standard", b: 100, c: 100, s: 100, sh: 0, w: 0, t: 0, h: 0 });
  let upscaleId = (() => { try { return localStorage.getItem(LS_UP) || "off"; } catch { return "off"; } })();
  let sound = loadJson(LS_SND, { preset: "standard", night: 0, voice: 0, level: 0, bass: 0, treble: 0, eqName: "Flat", bands: [...EQ_PRESETS.Flat] });
  let dataSaver = (() => { try { return localStorage.getItem(LS_SAVER) === "1"; } catch { return false; } })();

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  function ensureSvgSharpen(amt) {
    let svg = document.getElementById("rk-fx-svg");
    if (!svg && document.body) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.id = "rk-fx-svg";
      svg.setAttribute("aria-hidden", "true");
      svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
      svg.innerHTML = `<defs><filter id="rk-fx-sharp"><feConvolveMatrix id="rk-fx-mat" order="3" preserveAlpha="true" kernelMatrix="0 0 0 0 1 0 0 0 0"/></filter></defs>`;
      document.body.appendChild(svg);
    }
    const mat = document.getElementById("rk-fx-mat");
    if (mat) {
      const k = Math.max(0, Math.min(1.6, Number(amt) || 0));
      const c = (1 + 4 * k).toFixed(3);
      const n = (-k).toFixed(3);
      mat.setAttribute("kernelMatrix", `0 ${n} 0 ${n} ${c} ${n} 0 ${n} 0`);
    }
  }

  function cssFilterForLook(st, upAmt = 0, upC = 1, upS = 1, includeSvg = true) {
    const parts = [];
    const totalSharp = (Math.max(0, Number(st.sh) || 0) / 100) * 0.7 + upAmt;
    if (includeSvg && totalSharp > 0.02) {
      ensureSvgSharpen(totalSharp);
      parts.push("url(#rk-fx-sharp)");
    }
    const br = (st.b != null ? Number(st.b) : 100) / 100;
    const ct = ((st.c != null ? Number(st.c) : 100) / 100) * upC;
    const sa = ((st.s != null ? Number(st.s) : 100) / 100) * upS;
    if (Math.abs(br - 1) > 0.005) parts.push(`brightness(${br.toFixed(2)})`);
    if (Math.abs(ct - 1) > 0.005) parts.push(`contrast(${ct.toFixed(2)})`);
    if (Math.abs(sa - 1) > 0.005) parts.push(`saturate(${sa.toFixed(2)})`);
    const warm = Number(st.w) || 0;
    if (warm > 0) parts.push(`sepia(${(warm / 110).toFixed(2)})`);
    const hue = (Number(st.h) || 0) + (warm < 0 ? warm * 0.5 : 0) + (Number(st.t) || 0) * 0.6;
    if (Math.abs(hue) > 0.5) parts.push(`hue-rotate(${hue.toFixed(1)}deg)`);
    return parts.length ? parts.join(" ") : "none";
  }

  function resolveUpscale(video) {
    let m = UPSCALE_MODES.find((x) => x.id === upscaleId) || UPSCALE_MODES[0];
    if (m.id === "auto") {
      const vh = video?.videoHeight || 1080;
      m = vh >= 900 ? UPSCALE_MODES[2] : vh >= 640 ? UPSCALE_MODES[3] : UPSCALE_MODES[4];
    }
    return m;
  }

  function applyVideoFx(video) {
    const up = resolveUpscale(video);
    const f = cssFilterForLook(look, up.amt, up.c, up.s, true);
    document.documentElement.style.setProperty("--rp-vfilter", f);
    if (video) video.style.filter = f;
  }

  /* ---- WebAudio DSP (lazy attached only when non-flat so zero overhead by default) ---- */
  const audioGraphs = new WeakMap();
  function isSoundFlat() {
    return sound.night === 0 && sound.voice === 0 && sound.level === 0 && sound.bass === 0 && sound.treble === 0 && (sound.bands || []).every((v) => !v);
  }
  function applySoundFx(video) {
    if (!video) return;
    if (isSoundFlat() && !audioGraphs.has(video)) return;
    let g = audioGraphs.get(video);
    if (!g) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        const ctx = new AC();
        const src = ctx.createMediaElementSource(video);
        const comp = ctx.createDynamicsCompressor();
        const bass = ctx.createBiquadFilter(); bass.type = "lowshelf"; bass.frequency.value = 110;
        const treble = ctx.createBiquadFilter(); treble.type = "highshelf"; treble.frequency.value = 6000;
        const voice = ctx.createBiquadFilter(); voice.type = "peaking"; voice.frequency.value = 2500; voice.Q.value = 1.1;
        const bands = EQ_FREQS.map((freq) => {
          const n = ctx.createBiquadFilter();
          n.type = "peaking";
          n.frequency.value = freq;
          n.Q.value = 1.4;
          return n;
        });
        const gain = ctx.createGain();
        let cur = src;
        cur.connect(comp); cur = comp;
        cur.connect(bass); cur = bass;
        cur.connect(treble); cur = treble;
        cur.connect(voice); cur = voice;
        for (const b of bands) { cur.connect(b); cur = b; }
        cur.connect(gain);
        gain.connect(ctx.destination);
        g = { ctx, comp, bass, treble, voice, bands, gain };
        audioGraphs.set(video, g);
      } catch { return; }
    }
    try {
      if (g.ctx.state === "suspended") g.ctx.resume().catch(() => {});
      const compAmt = Math.max(sound.night || 0, sound.level || 0) / 100;
      g.comp.threshold.value = -6 - compAmt * 34;
      g.comp.ratio.value = 1 + compAmt * 11;
      g.comp.knee.value = 18;
      g.comp.attack.value = 0.005;
      g.comp.release.value = 0.2;
      g.bass.gain.value = Number(sound.bass) || 0;
      g.treble.gain.value = Number(sound.treble) || 0;
      g.voice.gain.value = ((Number(sound.voice) || 0) / 100) * 7.5;
      g.gain.gain.value = 1 + ((Number(sound.level) || 0) / 100) * 0.35;
      (sound.bands || []).forEach((db, i) => { if (g.bands[i]) g.bands[i].gain.value = Number(db) || 0; });
    } catch {}
  }

  function stdHeight(w, h) {
    const ww = Number(w) || 0, hh = Number(h) || 0;
    if (ww >= 3200 || hh >= 2000) return 2160;
    if (ww >= 2200 || hh >= 1350) return 1440;
    if (ww >= 1700 || hh >= 950) return 1080;
    if (ww >= 1150 || hh >= 650) return 720;
    if (ww >= 760 || hh >= 440) return 480;
    if (ww >= 560 || hh >= 320) return 360;
    return hh || 0;
  }

  function applyDataSaver(player, rebuild = false) {
    if (!player) return;
    if (player._nativeExo) {
      if (rebuild && player._autoPick !== false && typeof player._exoPost === "function") {
        player._height = dataSaver ? 720 : 0;
        player._exoPost({ type: "tvQuality", height: player._height, groupIndex: -1, trackIndex: -1 });
      }
      return;
    }
    if (player.hls) {
      if (dataSaver) {
        const levels = player.hls.levels || [];
        let cap = -1;
        levels.forEach((l, i) => { if ((stdHeight(l.width, l.height) || l.height || 0) <= 720) cap = i; });
        if (cap >= 0) player.hls.autoLevelCapping = cap;
      } else {
        player.hls.autoLevelCapping = -1;
      }
    }
    if (rebuild && player._autoPick !== false && typeof player._rebuild === "function") {
      const curStd = stdHeight(player.v?.videoWidth, player.v?.videoHeight) || player.v?.videoHeight || 0;
      if (dataSaver && curStd > 720) player._rebuild(0, true);
      else if (!dataSaver && curStd <= 720 && (player._all || []).some((l) => stdHeight(l.width, l.height) > 720)) player._rebuild(0, true);
    }
  }

  function captureVideoThumb(video, fallbackUrl) {
    if (video && video.videoWidth > 0 && video.readyState >= 2) {
      try {
        const cv = document.createElement("canvas");
        cv.width = 160; cv.height = 90;
        cv.getContext("2d").drawImage(video, 0, 0, 160, 90);
        return cv.toDataURL("image/jpeg", 0.72);
      } catch {}
    }
    return fallbackUrl || "";
  }

  /* ---- Panel Subview Renderers (Matching Images 5–9) ---- */
  function renderLooks(p, player, tr, head) {
    const thumb = captureVideoThumb(player.v, player.o?.startArtwork || "");
    const activeName = LOOK_PRESETS.find((x) => x.id === look.preset)?.name || "Custom";
    const isEs = window.REOTAKU_LOCALE?.language?.() === "es";
    const sliders = [
      ["b", isEs ? "Brillo" : "Brightness", 50, 150, 1, (v) => `${v}%`],
      ["c", isEs ? "Contraste" : "Contrast", 50, 150, 1, (v) => `${v}%`],
      ["s", isEs ? "Saturación" : "Saturation", 0, 200, 1, (v) => `${v}%`],
      ["sh", isEs ? "Nitidez" : "Sharpness", 0, 100, 1, (v) => `${v}`],
      ["w", isEs ? "Calidez" : "Warmth", -50, 50, 1, (v) => (v > 0 ? `+${v}` : `${v}`), true],
      ["t", isEs ? "Matiz" : "Tint", -50, 50, 1, (v) => (v > 0 ? `+${v}` : `${v}`)],
      ["h", isEs ? "Tono" : "Hue", -180, 180, 1, (v) => `${v}°`],
    ];
    p.innerHTML = head("Looks", 1) + `<div class="fx-body">
      <div class="fx-look-grid">${LOOK_PRESETS.map((pr) => {
        const pf = cssFilterForLook(pr, 0, 1, 1, false);
        return `<button type="button" class="fx-look-tile${look.preset === pr.id ? " on" : ""}" data-fx-look="${pr.id}">
          <span class="fx-look-th" style="${thumb ? `background-image:url('${esc(thumb)}')` : ""};filter:${pf}"></span>
          <small>${esc(tr(pr.name) || pr.name)}</small>
        </button>`;
      }).join("")}</div>
      <div class="fx-sliders">${sliders.map(([k, lbl, min, max, step, fmt, sep]) => `
        ${sep ? '<div class="fx-sep"></div>' : ""}
        <label class="fx-sl">
          <span><b>${esc(lbl)}</b><em data-fx-val="${k}">${fmt(look[k])}</em></span>
          <input type="range" min="${min}" max="${max}" step="${step}" value="${look[k]}" data-fx-sl="${k}">
        </label>`).join("")}
      </div>
      <button type="button" class="fx-reset-link" data-fx-look-reset>${esc(tr("Restablecer") || "Reset to defaults")}</button>
    </div>`;

    p.querySelectorAll("[data-fx-look]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const pr = LOOK_PRESETS.find((x) => x.id === btn.dataset.fxLook);
        if (!pr) return;
        look = { preset: pr.id, b: pr.b, c: pr.c, s: pr.s, sh: pr.sh, w: pr.w, t: pr.t, h: pr.h };
        saveJson(LS_LOOK, look);
        applyVideoFx(player.v);
        renderLooks(p, player, tr, head);
      };
    });
    p.querySelectorAll("[data-fx-sl]").forEach((inp) => {
      inp.oninput = (e) => {
        e.stopPropagation();
        const k = inp.dataset.fxSl;
        look[k] = Number(inp.value);
        look.preset = "custom";
        saveJson(LS_LOOK, look);
        applyVideoFx(player.v);
        const sDef = sliders.find((x) => x[0] === k);
        const em = p.querySelector(`[data-fx-val="${k}"]`);
        if (em && sDef) em.textContent = sDef[5](look[k]);
        p.querySelectorAll(".fx-look-tile.on").forEach((t) => t.classList.remove("on"));
      };
    });
    const rst = p.querySelector("[data-fx-look-reset]");
    if (rst) rst.onclick = (e) => {
      e.stopPropagation();
      const pr = LOOK_PRESETS[0];
      look = { preset: pr.id, b: pr.b, c: pr.c, s: pr.s, sh: pr.sh, w: pr.w, t: pr.t, h: pr.h };
      saveJson(LS_LOOK, look);
      applyVideoFx(player.v);
      renderLooks(p, player, tr, head);
    };
    return activeName;
  }

  function renderUpscaler(p, player, tr, head) {
    p.innerHTML = head("Upscaler", 1) + `<div class="fx-body fx-up">
      <div class="fx-up-list">${UPSCALE_MODES.map((m) => `
        ${m.sep ? '<div class="fx-sep"></div>' : ""}
        <button type="button" class="fx-up-row${upscaleId === m.id ? " on" : ""}" data-fx-up="${m.id}">
          <b>${esc(m.name)}</b>
          <span>${esc(m.desc)}</span>
          ${upscaleId === m.id ? '<i class="fx-chk">✓</i>' : ""}
        </button>`).join("")}
      </div>
      <p class="fx-note">${esc((window.REOTAKU_LOCALE?.language?.() === "es") ? "Anime4K en la GPU de tu dispositivo, renderizado al tamaño de pantalla, hasta 4K. Normalmente el modo adecuado es el que mejor se ve." : "Anime4K on this device's GPU, drawn at the picture's size on screen, up to 4K. Usually the right mode is the one that looks best.")}</p>
    </div>`;
    p.querySelectorAll("[data-fx-up]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        upscaleId = btn.dataset.fxUp;
        try { localStorage.setItem(LS_UP, upscaleId); } catch {}
        applyVideoFx(player.v);
        renderUpscaler(p, player, tr, head);
      };
    });
  }

  function renderSound(p, player, tr, head) {
    const pctOrOff = (v) => (Number(v) <= 0 ? (tr("Desactivado") || "Off") : `${v}%`);
    const dbFmt = (v) => `${Number(v) > 0 ? "+" : ""}${v} dB`;
    p.innerHTML = head("Sound", 1) + `<div class="fx-body">
      <div class="fx-pills">${SOUND_PRESETS.map((pr) => `<button type="button" class="fx-pill${sound.preset === pr.id ? " on" : ""}" data-fx-sp="${pr.id}">${esc(pr.name)}</button>`).join("")}</div>
      <div class="fx-sliders">
        <label class="fx-sl"><span><b>Night mode</b><em data-fx-sv="night">${pctOrOff(sound.night)}</em></span><input type="range" min="0" max="100" step="5" value="${sound.night}" data-fx-snd="night"></label>
        <label class="fx-sl"><span><b>Dialogue boost</b><em data-fx-sv="voice">${pctOrOff(sound.voice)}</em></span><input type="range" min="0" max="100" step="5" value="${sound.voice}" data-fx-snd="voice"></label>
        <label class="fx-sl"><span><b>Volume levelling</b><em data-fx-sv="level">${pctOrOff(sound.level)}</em></span><input type="range" min="0" max="100" step="5" value="${sound.level}" data-fx-snd="level"></label>
        <div class="fx-sep"></div>
        <label class="fx-sl"><span><b>Bass</b><em data-fx-sv="bass">${dbFmt(sound.bass)}</em></span><input type="range" min="-12" max="12" step="1" value="${sound.bass}" data-fx-snd="bass"></label>
        <label class="fx-sl"><span><b>Treble</b><em data-fx-sv="treble">${dbFmt(sound.treble)}</em></span><input type="range" min="-12" max="12" step="1" value="${sound.treble}" data-fx-snd="treble"></label>
      </div>
      <div class="fx-sep"></div>
      <div class="fx-eq-head"><b>Equaliser</b><em data-fx-eqname>${esc(sound.eqName || "Flat")}</em></div>
      <div class="fx-pills fx-eq-pills">${Object.keys(EQ_PRESETS).map((k) => `<button type="button" class="fx-pill${sound.eqName === k ? " on" : ""}" data-fx-eqp="${k}">${esc(k)}</button>`).join("")}</div>
      <div class="fx-eq-bars">${EQ_FREQS.map((f, i) => `
        <div class="fx-eq-col">
          <input type="range" min="-12" max="12" step="1" value="${(sound.bands || [])[i] || 0}" data-fx-eqb="${i}" aria-label="${f} Hz">
        </div>`).join("")}</div>
    </div>`;

    p.querySelectorAll("[data-fx-sp]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const pr = SOUND_PRESETS.find((x) => x.id === btn.dataset.fxSp);
        if (!pr) return;
        sound = { preset: pr.id, night: pr.night, voice: pr.voice, level: pr.level, bass: pr.bass, treble: pr.treble, eqName: pr.eqName, bands: [...(EQ_PRESETS[pr.eqName] || EQ_PRESETS.Flat)] };
        saveJson(LS_SND, sound);
        applySoundFx(player.v);
        renderSound(p, player, tr, head);
      };
    });
    p.querySelectorAll("[data-fx-snd]").forEach((inp) => {
      inp.oninput = (e) => {
        e.stopPropagation();
        const k = inp.dataset.fxSnd;
        sound[k] = Number(inp.value);
        sound.preset = "custom";
        saveJson(LS_SND, sound);
        applySoundFx(player.v);
        const em = p.querySelector(`[data-fx-sv="${k}"]`);
        if (em) em.textContent = (k === "bass" || k === "treble") ? dbFmt(sound[k]) : pctOrOff(sound[k]);
        p.querySelectorAll("[data-fx-sp].on").forEach((b) => b.classList.remove("on"));
      };
    });
    p.querySelectorAll("[data-fx-eqp]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const k = btn.dataset.fxEqp;
        if (!EQ_PRESETS[k]) return;
        sound.eqName = k;
        sound.bands = [...EQ_PRESETS[k]];
        saveJson(LS_SND, sound);
        applySoundFx(player.v);
        renderSound(p, player, tr, head);
      };
    });
    p.querySelectorAll("[data-fx-eqb]").forEach((inp) => {
      inp.oninput = (e) => {
        e.stopPropagation();
        const i = Number(inp.dataset.fxEqb);
        if (!Array.isArray(sound.bands)) sound.bands = [...EQ_PRESETS.Flat];
        sound.bands[i] = Number(inp.value);
        sound.eqName = "Custom";
        saveJson(LS_SND, sound);
        applySoundFx(player.v);
        const nm = p.querySelector("[data-fx-eqname]");
        if (nm) nm.textContent = "Custom";
        p.querySelectorAll("[data-fx-eqp].on").forEach((b) => b.classList.remove("on"));
      };
    });
  }

  function renderQuality(p, player, tr, head, lv, live, auto, selected) {
    const estGb = (bps) => bps ? `${((bps * 3600) / 8 / 1e9).toFixed(1)} GB/h` : "";
    const fmtMbps = (bps) => bps ? `${(bps / 1e6).toFixed(1)} Mbps` : "";
    const liveStd = stdHeight(live?.width || player.v?.videoWidth, live?.height || player.v?.videoHeight);
    const curRes = liveStd >= 2160 ? "4K" : (liveStd ? `${liveStd}p` : "HD");
    const wantH = Number(player._height) || 0;
    const rows = (lv || []).map((l, i) => ({ l, i })).reverse().map(({ l, i }) => {
      const sh = l.std || stdHeight(l.width, l.height) || l.height || 0;
      const is4k = sh >= 2000;
      const isHd = sh >= 720;
      const label = is4k ? "2160p" : (sh ? `${sh}p` : "Auto");
      const meta = l.bitrate
        ? `${fmtMbps(l.bitrate)} · ${estGb(l.bitrate)}`
        : (is4k ? "Ultra HD" : isHd ? tr("Alta definición") : tr("Estándar"));
      const on = !auto && (selected === i || (wantH > 0 && (sh === wantH || l.height === wantH)));
      return `<button type="button" class="fx-q-row${on ? " on" : ""}" data-q="${i}">
        <div><b>${esc(label)}${is4k ? ' <i class="fx-q-bdg">4K</i>' : isHd ? ' <i class="fx-q-bdg">HD</i>' : ""}</b><small>${esc(meta)}</small></div>
        ${on ? '<i class="fx-chk">✓</i>' : ""}
      </button>`;
    }).join("");

    p.innerHTML = head("Calidad", 1) + `<div class="fx-body fx-q">
      <button type="button" class="fx-q-row${auto ? " on" : ""}" data-q="-1">
        <div><b>${esc(tr("Automática"))}</b><small>${esc(curRes)} · ${esc(tr("Se ajusta a tu conexión"))}</small></div>
        ${auto ? '<i class="fx-chk">✓</i>' : ""}
      </button>
      ${rows}
      <div class="fx-sep"></div>
      <div class="fx-saver-row">
        <i class="fx-saver-ic"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg></i>
        <div><b>${esc(tr("Ahorro de datos"))}</b><small>${esc(tr("Mantiene Auto en 720p o menos"))}</small></div>
        <button type="button" class="fx-switch${dataSaver ? " on" : ""}" role="switch" aria-checked="${dataSaver}" data-fx-saver><span></span></button>
      </div>
    </div>`;

    const sw = p.querySelector("[data-fx-saver]");
    if (sw) sw.onclick = (e) => {
      e.stopPropagation();
      dataSaver = !dataSaver;
      try { localStorage.setItem(LS_SAVER, dataSaver ? "1" : "0"); } catch {}
      applyDataSaver(player, true);
      renderQuality(p, player, tr, head, lv, live, auto, selected);
    };
  }

  function renderSubAppearance(p, player, tr, head, storeObj) {
    const thumb = captureVideoThumb(player.v, player.o?.startArtwork || "");
    const ss = Number(storeObj.get("rpSubSize", 1));
    const sty = storeObj.get("rpSubSty", "outline");
    const col = storeObj.get("rpSubCol", "w");
    const sw = Number(storeObj.get("rpSubW", 1));
    const sp = Number(storeObj.get("rpSubPos", 0));

    const sizeLbl = ["70%", "85%", "100%", "120%"][ss] || "85%";
    const colMap = { w: ["White", "#ffffff"], y: ["Yellow", "#ffe45c"], c: ["Cyan", "#86ecff"], g: ["Green", "#a6ff8f"] };
    const colInfo = colMap[col] || colMap.w;
    const edgeLbl = { box: "None", outline: "Outline", shadow: "Drop shadow" }[sty] || "Outline";
    const bgLbl = sty === "box" ? "Dark" : "None";
    const posLbl = ["Standard", "Raised", "High"][sp] || "Standard";
    const offLbl = !player.offset ? "In sync" : `${player.offset > 0 ? "+" : ""}${player.offset.toFixed(1)} s`;

    const activePreset = SUB_PRESETS.find((pr) => pr.sty === sty && pr.col === col && pr.sw === sw && pr.ss === ss)?.id || "";
    const prevSpanStyle = [
      `color:${colInfo[1]}`,
      `font-weight:${[500, 650, 800][sw] || 650}`,
      `font-size:${[11.5, 13, 15, 17][ss] || 13}px`,
      sty === "box" ? "background:rgba(10,12,16,.84);padding:3px 9px;border-radius:6px;text-shadow:none"
        : sty === "outline" ? "background:none;-webkit-text-stroke:2.2px #000;paint-order:stroke fill;text-shadow:0 1px 4px rgba(0,0,0,.7)"
        : "background:none;text-shadow:0 2px 6px #000,0 0 3px #000",
    ].join(";");

    p.innerHTML = head("Subtitle appearance", 1) + `<div class="fx-body fx-sub">
      <div class="fx-sub-prev" style="${thumb ? `background-image:url('${esc(thumb)}')` : ""}">
        <span style="${prevSpanStyle}">Did you hear that?<br><i>Stay very quiet.</i></span>
      </div>
      <div class="fx-sub-tiles">${SUB_PRESETS.map((pr) => {
        const cls = `fx-aa-${pr.id}`;
        return `<button type="button" class="fx-sub-tile${activePreset === pr.id ? " on" : ""}" data-fx-subp="${pr.id}">
          <span class="${cls}">Aa</span>
          <small>${esc(pr.name)}</small>
        </button>`;
      }).join("")}</div>
      <div class="fx-rows">
        <button type="button" class="fx-row" data-fx-cycle="ss"><span>Size</span><em>${esc(sizeLbl)}</em><i>›</i></button>
        <button type="button" class="fx-row" data-fx-cycle="col"><span>Colour</span><em><b class="fx-dot" style="background:${colInfo[1]}"></b>${esc(colInfo[0])}</em><i>›</i></button>
        <button type="button" class="fx-row" data-fx-cycle="sty"><span>Edge</span><em>${esc(edgeLbl)}</em><i>›</i></button>
        <button type="button" class="fx-row" data-fx-cycle="bg"><span>Background</span><em>${esc(bgLbl)}</em><i>›</i></button>
        <button type="button" class="fx-row" data-fx-cycle="sp"><span>Position</span><em>${esc(posLbl)}</em><i>›</i></button>
        <button type="button" class="fx-row" data-go="subs"><span>Timing</span><em>${esc(offLbl)}</em><i>›</i></button>
      </div>
      <button type="button" class="fx-reset-link" data-fx-sub-reset>Reset to defaults</button>
    </div>`;

    p.querySelectorAll("[data-fx-subp]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const pr = SUB_PRESETS.find((x) => x.id === btn.dataset.fxSubp);
        if (!pr) return;
        storeObj.set("rpSubSty", pr.sty);
        storeObj.set("rpSubCol", pr.col);
        storeObj.set("rpSubW", pr.sw);
        storeObj.set("rpSubSize", pr.ss);
        player._style();
        renderSubAppearance(p, player, tr, head, storeObj);
      };
    });
    p.querySelectorAll("[data-fx-cycle]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const k = btn.dataset.fxCycle;
        if (k === "ss") storeObj.set("rpSubSize", (ss + 1) % 4);
        else if (k === "col") {
          const order = ["w", "y", "c", "g"];
          storeObj.set("rpSubCol", order[(order.indexOf(col) + 1) % order.length]);
        } else if (k === "sty") {
          const order = ["outline", "shadow", "box"];
          storeObj.set("rpSubSty", order[(order.indexOf(sty) + 1) % order.length]);
        } else if (k === "bg") {
          storeObj.set("rpSubSty", sty === "box" ? "outline" : "box");
        } else if (k === "sp") storeObj.set("rpSubPos", (sp + 1) % 3);
        player._style();
        renderSubAppearance(p, player, tr, head, storeObj);
      };
    });
    const rst = p.querySelector("[data-fx-sub-reset]");
    if (rst) rst.onclick = (e) => {
      e.stopPropagation();
      storeObj.set("rpSubSty", "outline");
      storeObj.set("rpSubCol", "w");
      storeObj.set("rpSubW", 1);
      storeObj.set("rpSubSize", 1);
      storeObj.set("rpSubPos", 0);
      player._style();
      renderSubAppearance(p, player, tr, head, storeObj);
    };
  }

  /* ---- Public API for v104.js & Settings page ---- */
  window.REOTAKU_PLAYER_FX = {
    apply: (video, player) => { applyVideoFx(video); applySoundFx(video); if (player) applyDataSaver(player); },
    lookLabel: () => LOOK_PRESETS.find((x) => x.id === look.preset)?.name || "Custom",
    upscalerLabel: () => UPSCALE_MODES.find((x) => x.id === upscaleId)?.name || "Off",
    soundLabel: () => SOUND_PRESETS.find((x) => x.id === sound.preset)?.name || "Custom",
    subStyleLabel: (storeObj) => {
      const sty = storeObj.get("rpSubSty", "outline"), col = storeObj.get("rpSubCol", "w"), sw = Number(storeObj.get("rpSubW", 1));
      if (col === "y") return "Yellow";
      if (sw === 2) return "Thick";
      if (sty === "box") return "Standard";
      if (sty === "shadow") return "Shadow";
      return "Outline";
    },
    renderLooks,
    renderUpscaler,
    renderSound,
    renderQuality,
    renderSubAppearance,
    isDataSaver: () => dataSaver,
  };

  /* Keep backwards-compat shim for Settings -> Shaders route without creating any modal popup */
  window.REOTAKU_SHADERS = {
    getState: () => ({ ...look, upscaler: upscaleId }),
    apply: () => applyVideoFx(document.querySelector(".rp video")),
    openModal: () => { if (window.__rp) window.__rp._panel("looks"); },
    renderSettingsSection: (container) => {
      if (!container) return;
      const tr = (s) => window.REOTAKU_LOCALE?.translate(s) || s;
      container.innerHTML = `<div class="shd-settings"><div class="shd-card"><div class="shd-card-h"><b>${esc(tr("Looks & Upscaler"))}</b></div><div class="fx-pills">${LOOK_PRESETS.map((pr) => `<button type="button" class="fx-pill${look.preset === pr.id ? " on" : ""}" data-s-look="${pr.id}">${esc(pr.name)}</button>`).join("")}</div><div class="fx-sep"></div><div class="fx-pills">${UPSCALE_MODES.slice(0, 5).map((m) => `<button type="button" class="fx-pill${upscaleId === m.id ? " on" : ""}" data-s-up="${m.id}">${esc(m.name)}</button>`).join("")}</div></div></div>`;
      container.querySelectorAll("[data-s-look]").forEach((b) => b.onclick = () => {
        const pr = LOOK_PRESETS.find((x) => x.id === b.dataset.sLook); if (!pr) return;
        look = { preset: pr.id, b: pr.b, c: pr.c, s: pr.s, sh: pr.sh, w: pr.w, t: pr.t, h: pr.h };
        saveJson(LS_LOOK, look); applyVideoFx(document.querySelector(".rp video"));
        window.REOTAKU_SHADERS.renderSettingsSection(container);
      });
      container.querySelectorAll("[data-s-up]").forEach((b) => b.onclick = () => {
        upscaleId = b.dataset.sUp; try { localStorage.setItem(LS_UP, upscaleId); } catch {}
        applyVideoFx(document.querySelector(".rp video"));
        window.REOTAKU_SHADERS.renderSettingsSection(container);
      });
    },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => applyVideoFx(null), { once: true });
  else applyVideoFx(null);
})();
