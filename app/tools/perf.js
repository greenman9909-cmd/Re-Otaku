// Load a route in the app and report what makes it slow: long main-thread tasks, DOM size, images, blur layers,
// running animations, and how busy the page stays while scrolling.   node tools/cdp.mjs "@tools/perf.js"  (route via PERF_ROUTE)
(async () => {
  const route = window.__perfRoute || "#/";
  const long = [];
  const po = new PerformanceObserver((l) => l.getEntries().forEach((e) => long.push(Math.round(e.duration))));
  try { po.observe({ type: "longtask", buffered: false }); } catch {}
  const t0 = performance.now();
  location.hash = "#/__blank"; await new Promise((r) => setTimeout(r, 400));
  location.hash = route;
  // time until the page stops changing for 600 ms
  let last = performance.now();
  const mo = new MutationObserver(() => (last = performance.now()));
  mo.observe(document.body, { childList: true, subtree: true, attributes: true });
  let muts = 0; const mc = new MutationObserver((m) => (muts += m.length)); mc.observe(document.body, { childList: true, subtree: true, attributes: true });
  while (performance.now() - last < 600 && performance.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 100));
  const settled = Math.round(last - t0 - 400);
  const loadLong = long.splice(0);
  // scroll test: frames over 1.5 s of smooth scrolling
  let frames = 0, worst = 0, prev = performance.now(); const end = prev + 1500;
  await new Promise((done) => { const step = (t) => { frames++; worst = Math.max(worst, t - prev); prev = t; scrollBy(0, 14); t < end ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); });
  scrollTo(0, 0);
  mo.disconnect(); mc.disconnect(); po.disconnect();
  const all = [...document.querySelectorAll("*")];
  const blur = all.filter((e) => { const c = getComputedStyle(e); return (c.backdropFilter && c.backdropFilter !== "none") || (c.webkitBackdropFilter && c.webkitBackdropFilter !== "none"); });
  const anims = document.getAnimations ? document.getAnimations().filter((a) => a.playState === "running") : [];
  return {
    route, settledMs: settled, mutationsDuringLoad: muts,
    longTasksLoad: { count: loadLong.length, totalMs: loadLong.reduce((a, b) => a + b, 0), worst: Math.max(0, ...loadLong) },
    scroll: { fps: Math.round(frames / 1.5), worstFrameMs: Math.round(worst), longTasks: long.length },
    domNodes: all.length, images: document.images.length, iframes: document.querySelectorAll("iframe").length,
    blurLayers: blur.length, blurSample: blur.slice(0, 6).map((e) => e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0]),
    runningAnimations: anims.length, animSample: [...new Set(anims.map((a) => (a.animationName || a.constructor.name) + "@" + (a.effect && a.effect.target ? String(a.effect.target.className).split(" ")[0] : "")))].slice(0, 8),
  };
})()
