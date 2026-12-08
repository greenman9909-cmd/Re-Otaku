/* Android interaction polish. Shared website code is bundled before this runs. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android")) return;

  // Keep ranked rows readable while a cached request is refreshed.
  const renderFill = fill;
  const wireRange = wireSelector;
  const ranked = new Map();
  const jobs = new WeakMap();
  wireSelector = function (id, options, value, onChange) {
    if (id !== "topSel") return wireRange(id, options, value, onChange);
    return wireRange(id, options, value, selected => {
      document.getElementById(id).dataset.v = selected;
      onChange(selected);
    });
  };
  fill = async function (selector, load, render, layout = "rail") {
    const container = document.querySelector(selector);
    if (!container) return;
    const range = selector === "#rTop" && document.getElementById("topSel")?.dataset.v;
    const cached = range && ranked.get(range);
    const job = {};
    jobs.set(container, job);
    const current = () => container.isConnected && jobs.get(container) === job;
    const draw = rows => {
      container.innerHTML = '<div class="rail">' + rows.map(render).join("") + '</div>';
    };
    container.toggleAttribute("data-cached", Boolean(cached));
    if (cached) draw(cached);
    else {
      container.setAttribute("aria-busy", "true");
      if (!container.childElementCount) {
        container.innerHTML = layout.includes("wide") ? skWide(3) : skPosters(6, layout);
      }
    }
    try {
      if (!range) return await renderFill(selector, load, render, layout);
      const rows = await load();
      if (!current()) return;
      if (rows.length) ranked.set(range, rows);
      else ranked.delete(range);
      if (!rows.length) container.innerHTML = emptyBox("Todavía no hay nada aquí", "Vuelve a intentarlo más tarde.");
      else if (!cached || (!container.contains(document.activeElement) && JSON.stringify(cached) !== JSON.stringify(rows))) draw(rows);
    } catch (error) {
      if (!current()) return;
      if (!cached) container.innerHTML = errBox(error);
      else container.insertAdjacentHTML("beforeend", '<small class="app-cache-note" role="status">Mostrando resultados guardados</small>');
    } finally {
      if (current()) container.removeAttribute("aria-busy");
    }
  };

  // Library writes already paint locally and queue remote sync. Restore the
  // full saved entry, including metadata, through that same store on Undo.
  const setLibrary = lib.set;
  let undo;
  lib.set = function (title, status) {
    const id = idOf(title);
    const previous = !status && lib.get(id);
    const result = setLibrary.call(this, title, status);
    if (undo?.id === id) undo.dismiss();
    if (!previous) return result;
    undo?.dismiss();
    const message = document.createElement("div");
    message.className = "app-undo";
    message.innerHTML = '<span role="status">Eliminado de tu lista</span><button type="button">Deshacer</button>';
    document.body.append(message);
    const button = message.querySelector("button");
    let timer;
    const dismiss = () => {
      clearTimeout(timer);
      message.remove();
      if (undo?.id === id) undo = null;
    };
    const expire = () => { clearTimeout(timer); timer = setTimeout(dismiss, 9000); };
    undo = { id, dismiss };
    button.onclick = () => {
      const entries = lib.all();
      if (entries[id]) return dismiss();
      entries[id] = previous;
      store.set("lib", entries);
      for (const control of document.querySelectorAll("[data-qa]")) {
        if (String(control.dataset.qa) !== String(id)) continue;
        const option = STATUSES.find(([key]) => key === previous.status);
        if (!option) continue;
        control.classList.add("on");
        control.innerHTML = ic(option[2], 17);
        control.title = option[1];
        control.setAttribute("aria-label", option[1]);
      }
      if (["title", "watch", "library"].includes(routeName())) route();
      dismiss();
      toast("Restaurado en tu lista");
    };
    message.addEventListener("focusin", () => clearTimeout(timer));
    message.addEventListener("focusout", expire);
    expire();
    return result;
  };

  // Keep the original anime-only search palette from v2.js.

  let themeFrame;
  function setPalette(id) {
    if (root.dataset.appPalette === id) return;
    root.classList.add("app-theme-changing");
    cancelAnimationFrame(themeFrame);
    window.REOTAKU_APP.setPalette(id);
    themeFrame = requestAnimationFrame(() => {
      themeFrame = requestAnimationFrame(() => root.classList.remove("app-theme-changing"));
    });
  }

  function mountAppearance() {
    const section = document.getElementById("s-look");
    if (!section || section.querySelector(".app-appearance")) return;
    const header = section.querySelector("header");
    if (!header) return;
    const group = (title, mode) => `<div class="app-palette-group"><small>${title}</small><div class="app-appearance-options">${
      window.REOTAKU_APP.palettes.filter((p) => p.mode === mode).map((p) => `<label>
        <input name="app-palette" type="radio" value="${p.id}">
        <span class="app-theme-preview" style="background:linear-gradient(90deg,${p.swatch[0]} 40%,${p.swatch[1]} 40% 72%,${p.swatch[2]} 72% 100%)"></span>
        <span>${p.name}</span></label>`).join("")}</div></div>`;
    header.insertAdjacentHTML("afterend", `<fieldset class="app-appearance">
      <legend>Tema</legend>${group("Oscuros", "dark")}${group("Claros", "light")}
    </fieldset>`);
    const picker = section.querySelector(".app-appearance");
    const chosen = picker.querySelector(`[value="${root.dataset.appPalette}"]`);
    if (chosen) chosen.checked = true;
    picker.addEventListener("change", (event) => {
      if (event.target.name === "app-palette") setPalette(event.target.value);
    });
  }
  const renderSettings = pageSettings;
  pageSettings = window.pageSettings = async function (...args) {
    const result = await renderSettings.apply(this, args);
    mountAppearance();
    return result;
  };
  mountAppearance();

  // Keep native scrolling and momentum. Only translate the rail when the
  // finger pulls beyond an edge, then settle the visual offset on release.
  const main = document.getElementById("app");
  const loadingRoute = (label, markup) => `<div class="wrap page app-route-skeleton" role="status" aria-label="${label}">${markup}</div>`;
  const renderTitle = pageTitle;
  pageTitle = window.pageTitle = function (...args) {
    const pending = renderTitle.apply(this, args);
    const dg = main?.querySelector(".dpage .dgrid");
    const skeleton = dg && dg.querySelector(".sk") ? dg : null;
    if (skeleton) {
      skeleton.classList.add("app-detail-skeleton");
      skeleton.setAttribute("role", "status");
      skeleton.setAttribute("aria-label", "Cargando ficha");
      skeleton.insertAdjacentHTML("afterend", `<div class="app-detail-loading-episodes" aria-hidden="true">${skWide(3)}</div>`);
    }
    return Promise.resolve(pending).then(result => {
      const current = location.hash.match(/^#\/title\/(\d+)(?:$|[/?])/);
      if (current?.[1] === String(args[0])) {
        const details = main?.querySelector(".dpage .dmain");
        const actions = details?.querySelector(".acts");
        if (actions) details.querySelector(":scope > .chips")?.before(actions);
        if (details) {
          const keepCastUp = () => {
            const cast = details.querySelector(":scope > .cast106");
            const synopsis = details.querySelector(":scope > .syn");
            if (!cast || !synopsis) return;
            if (cast.nextElementSibling !== synopsis) synopsis.before(cast);
            castOrder.disconnect();
          };
          const castOrder = new MutationObserver(keepCastUp);
          castOrder.observe(details, { childList: true });
          onLeave(() => castOrder.disconnect());
          keepCastUp();
        }
      }
      return result;
    });
  };
  const renderProfile = pageProfile;
  pageProfile = window.pageProfile = function (...args) {
    if (main) main.innerHTML = loadingRoute("Cargando perfil", '<div class="app-profile-skeleton" aria-hidden="true"><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>');
    return renderProfile.apply(this, args);
  };
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const phone = matchMedia("(max-width: 760px)");
  const settlingRails = new WeakMap();
  let touchDrag;
  function endRailDrag() {
    if (!touchDrag) return;
    const { rail, offset, lastMove, speed } = touchDrag;
    touchDrag = undefined;
    rail.style.removeProperty("translate");
    if (!offset || !motion.matches || !rail.isConnected) return;
    let position = offset;
    let velocity = performance.now() - lastMove < 65 ? speed : 0;
    const frames = [{ translate: position + "px" }];
    const step = 12;
    // Precompute a damped spring in CSS pixels and milliseconds. The
    // compositor can play the result without a per-frame JavaScript callback.
    while (frames.length < 34 && (Math.abs(position) > .2 || Math.abs(velocity) > .02)) {
      velocity += (-.0008 * position - .039 * velocity) * step;
      position += velocity * step;
      frames.push({ translate: Math.max(-24, Math.min(24, position)) + "px" });
    }
    frames.push({ translate: "0px" });
    const spring = rail.animate(frames, { duration: (frames.length - 1) * step, easing: "linear" });
    settlingRails.set(rail, spring);
  }
  main?.addEventListener("touchstart", event => {
    endRailDrag();
    return; // Native compositor horizontal scroll avoids per-touchmove layout reads and 34-frame edge spring shake
    if (!phone.matches || !motion.matches || root.classList.contains("app-tv") || event.touches.length !== 1) return;
    const rail = event.target.closest(".sec .rail");
    if (!rail || rail.scrollWidth <= rail.clientWidth + 2 || getComputedStyle(rail).direction !== "ltr") return;
    const { clientX: x, clientY: y } = event.touches[0];
    const settling = settlingRails.get(rail);
    const residual = settling?.playState === "running" ? (parseFloat(getComputedStyle(rail).translate) || 0) : 0;
    settling?.cancel();
    touchDrag = { rail, x, y, previousX: x, offset: residual, pull: residual, direction: null, speed: 0, lastMove: performance.now() };
    if (residual) rail.style.translate = residual + "px";
  }, { passive: true });
  main?.addEventListener("touchmove", event => {
    if (!touchDrag || event.touches.length !== 1) return;
    const drag = touchDrag, rail = drag.rail;
    const { clientX: x, clientY: y } = event.touches[0];
    const dx = x - drag.x, dy = y - drag.y;
    if (!drag.direction && Math.max(Math.abs(dx), Math.abs(dy)) > 6) {
      drag.direction = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    const delta = x - drag.previousX;
    drag.previousX = x;
    if (drag.direction !== "x") return;
    const left = rail.scrollLeft <= 1;
    const right = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
    if (left) drag.pull = Math.max(0, drag.pull + delta);
    else if (right) drag.pull = Math.min(0, drag.pull + delta);
    else drag.pull = 0;
    const now = performance.now();
    const offset = 17 * drag.pull / (Math.abs(drag.pull) + 54);
    drag.speed = Math.max(-.45, Math.min(.45, (offset - drag.offset) / Math.max(12, now - drag.lastMove)));
    drag.lastMove = now;
    drag.offset = offset;
    rail.style.translate = offset ? offset + "px" : "";
  }, { passive: true });
  main?.addEventListener("touchend", endRailDrag, { passive: true });
  main?.addEventListener("touchcancel", endRailDrag, { passive: true });
  motion.addEventListener("change", endRailDrag);

  const openSheet = sheet102;
  sheet102 = function (title, body, ready) {
    const opener = document.activeElement;
    return openSheet(title, body, (sheet, close) => {
      const grab = sheet.querySelector(".sh102-grab");
      const card = sheet.querySelector(".sh102-card");
      const closeButton = sheet.querySelector(".sh102-x");
      let drag;
      let y = 0;
      const reset = () => {
        drag = undefined;
        card.classList.remove("app-sheet-dragging");
        card.style.removeProperty("--app-sheet-drag");
      };
      grab.onpointerdown = event => {
        if (drag || !event.isPrimary || event.button !== 0) return;
        y = 0;
        drag = { id: event.pointerId, start: event.clientY, at: performance.now() };
        grab.setPointerCapture(event.pointerId);
        card.classList.add("app-sheet-dragging");
      };
      grab.onpointermove = event => {
        if (event.pointerId !== drag?.id) return;
        y = Math.max(0, event.clientY - drag.start);
        card.style.setProperty("--app-sheet-drag", y + "px");
      };
      grab.onpointerup = event => {
        if (event.pointerId !== drag?.id) return;
        const commit = y > 88 || (y > 34 && y / Math.max(1, performance.now() - drag.at) > .48);
        reset();
        if (commit) closeButton.click();
      };
      grab.onlostpointercapture = reset;
      grab.onpointercancel = reset;
      closeButton.addEventListener("click", () => opener?.focus({ preventScroll: true }), { once: true });
      closeButton.focus({ preventScroll: true });
      ready?.(sheet, close);
    });
  };

  // Single-pass card artwork reveal across every view & menu/sheet:
  // hold shadow skeleton until image is decoded, never paint half-loaded frames.
  const CARD_IMG_SEL = ".pc > img, .xpc > img, .xf > img, .le-art > img, .lx-art > img, .gh-hist img, .gh-r img, .gc-t img, .gc-shows img, .ch-r img, .sg-item img";
  const trackImg = (im) => {
    if (!im || im.hasAttribute("data-banner-state") || im.dataset.sk === "ready") return;
    const src = im.getAttribute("src") || "";
    if (!src) { im.dataset.sk = "wait"; return; }
    if (im.complete && im.naturalWidth > 0) { im.dataset.sk = "ready"; return; }
    im.dataset.sk = "wait";
  };
  document.addEventListener("load", (e) => {
    const t = e.target;
    if (t instanceof HTMLImageElement && t.matches(CARD_IMG_SEL) && !t.hasAttribute("data-banner-state")) {
      t.dataset.sk = "ready";
    }
  }, true);
  document.addEventListener("error", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLImageElement) || !t.matches(CARD_IMG_SEL) || t.hasAttribute("data-banner-state")) return;
    const fb = t.dataset.fb;
    if (fb && t.dataset.fbUsed !== "1") {
      t.dataset.fbUsed = "1";
      t.dataset.sk = "wait";
      t.src = fb;
    } else {
      t.dataset.sk = "empty";
    }
  }, true);
  new MutationObserver((records) => {
    for (const r of records) {
      for (const n of r.addedNodes) {
        if (!(n instanceof Element)) continue;
        if (n.matches(CARD_IMG_SEL)) trackImg(n);
        else if (n.querySelector) n.querySelectorAll(CARD_IMG_SEL).forEach(trackImg);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll(CARD_IMG_SEL).forEach(trackImg);
})();
