/* Sample a tiny color palette from the visible Home rail and light the nav rim. */
(() => {
  "use strict";
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const transparency = matchMedia("(prefers-reduced-transparency: reduce)");
  const quiet = () => root.dataset.appAppearance === "dark" || transparency.matches || root.classList.contains("flat-glass") || root.classList.contains("app-tv") || document.body.classList.contains("calm");
  const workerUrl = document.currentScript?.dataset.paletteWorker;
  let worker, job, workerUnavailable = false;
  const settle = (palette = []) => {
    if (!job) return;
    clearTimeout(job.timer);
    const { resolve } = job;
    job = null;
    resolve(palette);
  };
  const sample = (id, sources) => {
    settle();
    if (!sources.some(Boolean)) {
      worker?.postMessage({ id });
      return Promise.resolve([]);
    }
    if (workerUnavailable || !workerUrl || typeof Worker !== "function") return Promise.resolve([]);
    if (!worker) {
      try { worker = new Worker(workerUrl); }
      catch { workerUnavailable = true; return Promise.resolve([]); }
      worker.onmessage = ({ data }) => { if (data.id === job?.id) settle(data.palette); };
      worker.onerror = () => {
        workerUnavailable = true;
        worker.terminate();
        worker = null;
        settle();
      };
    }
    return new Promise((resolve) => {
      job = { id, resolve, timer: setTimeout(() => settle(), 1600) };
      worker.postMessage({ id, sources });
    });
  };

  const sampleUrl = (source) => {
    const url = new URL(source, location.href);
    if (url.hostname === "image.tmdb.org") {
      url.pathname = url.pathname.replace(/\/t\/p\/(?:w\d+|original)\//, "/t/p/w92/");
      return proxied(url.href);
    }
    if (url.hostname === "s4.anilist.co") return proxied(url.href);
    return url.origin === location.origin ? url.href : null;
  };

  const fallback = ["126 180 204", "195 151 128", "133 134 197"];
  const hexRgb = (hex) => /^#[0-9a-f]{6}$/i.test(hex)
    ? hex.match(/[0-9a-f]{2}/gi).map((v) => parseInt(v, 16)).join(" ") : null;
  const cardId = (image) => Number(image.closest("a.pc,a.lc")?.getAttribute("href")?.match(/#\/(?:title|watch)\/(\d+)/)?.[1] || 0);
  let timer = 0, revision = 0, front = 0, current = "", pending = "", previousRail, previousPalette;
  const nav = document.getElementById("tabbar");
  const app = document.getElementById("app");
  const catalogRoutes = new Set(["home", "movies", "browse", "genres"]);
  if (!nav) return;
  const layers = Array.from({ length: 2 }, () => {
    const layer = document.createElement("i");
    layer.className = "frost-rim";
    layer.setAttribute("aria-hidden", "true");
    nav.prepend(layer);
    return layer;
  });

  async function update() {
    timer = 0;
    const home = document.getElementById("hero");
    if (quiet() || !catalogRoutes.has(root.dataset.r105)) {
      app?.style.removeProperty("--catalog-light");
      revision++;
      worker?.postMessage({ id: revision });
      settle();
      layers.forEach((layer) => layer.classList.remove("lit"));
      current = pending = "";
      previousRail = previousPalette = null;
      return;
    }
    const onScreen = (rail) => {
      const bounds = rail.getBoundingClientRect();
      return bounds.bottom > 0 && bounds.top < innerHeight - 68 && rail.querySelector("img");
    };
    const rail = previousRail?.isConnected && onScreen(previousRail) ? previousRail :
      [...document.querySelectorAll("#app .sec .rail")].findLast(onScreen);
    const heroImage = home?.querySelector(".hx105-l.in:last-child")?.style.backgroundImage;
    const heroSource = heroImage?.match(/^url\("(.+)"\)$/)?.[1];
    const featureInView = heroSource && home.getBoundingClientRect().bottom > innerHeight * .42;
    const images = !featureInView && rail ? [...rail.querySelectorAll("img")].filter((image) => {
      const box = image.getBoundingClientRect();
      return image.complete && image.naturalWidth && box.right > 16 && box.left < innerWidth - 16;
    }) : [];
    const visible = images.length ? [images[0], images[Math.floor(images.length / 2)], images.at(-1)] : [];
    const sources = visible.length ? visible.map((image) => image.currentSrc) : heroSource ? [heroSource] : [];
    const tint = root.style.getPropertyValue("--tint").trim();
    const key = [root.dataset.r105, ...sources, tint].join("|");
    if (key === pending || (!pending && key === current)) return;
    pending = key;
    const ticket = ++revision;
    const palette = await sample(ticket, sources.map(sampleUrl));
    if (ticket !== revision) return;
    const missing = visible.map((image, i) => palette[i] ? 0 : cardId(image));
    if (missing.some(Boolean) && typeof alMeta === "function") {
      const lookup = await alMeta(missing);
      missing.forEach((id, i) => { if (id) palette[i] = hexRgb(lookup(id)?.coverImage?.color); });
    }
    if (ticket !== revision) return;
    pending = "";
    // Keep the last valid palette when the next visible posters are still loading.
    if (visible.length && !palette.some(Boolean) && previousPalette) return;
    current = key;
    const accent = hexRgb(tint);
    const next = layers[1 - front];
    const colors = fallback.map((value, index) => palette[index] || (index === 1 && accent) || value);
    app?.style.setProperty("--catalog-light", `rgb(${palette.find(Boolean) || accent || fallback[0]})`);
    colors.forEach((value, index) => next.style.setProperty("--rim-" + index, value));
    next.classList.add("lit");
    layers[front].classList.remove("lit");
    front = 1 - front;
    previousPalette = palette.some(Boolean) ? colors : null;
  }

  const schedule = () => { if (!timer) timer = setTimeout(update, 110); };
  document.addEventListener("scroll", (event) => {
    const t = event.target;
    if (t instanceof Element && t.matches("#app .rail")) return;
    schedule();
  }, { capture: true, passive: true });
  document.getElementById("app")?.addEventListener("load", schedule, true);
  const heroChanges = new MutationObserver((records) => {
    if (records.some(record => record.target.matches(".hx105,.hx105-l"))) schedule();
  });
  let observedHero;
  const watchHero = () => {
    const hero = document.getElementById("hero");
    if (observedHero === hero) return;
    observedHero = hero;
    heroChanges.disconnect();
    if (hero) heroChanges.observe(hero, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  };
  if (app) new MutationObserver(watchHero).observe(app, { childList: true });
  watchHero();
  addEventListener("hashchange", schedule);
  addEventListener("resize", schedule, { passive: true });
  reduce.addEventListener("change", schedule);
  transparency.addEventListener("change", schedule);
  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ["style", "class", "data-r105", "data-app-appearance"] });
  schedule();
})();
