// Watch the phone home hero through one slide change and report every frame: how many image layers are visible,
// their opacity, and whether any already-visible layer changed its picture (that is what reads as a flick).
(async () => {
  const h = document.getElementById("hero"); if (!h) return "no hero";
  const next = h.querySelector('.dots button.on + button, .dots button:not(.on)');
  const snap = () => [...h.querySelectorAll(".hx105-l, .ph37, .still")].map((e) => {
    const c = getComputedStyle(e); return { el: e, cls: e.className.split(" ")[0], op: +c.opacity, bg: (c.backgroundImage.match(/\/([^/"')]+)["')]*$/) || [])[1] || (c.getPropertyValue("--hero-art").match(/\/([^/"')]+)["')]*$/) || [])[1] || "" };
  });
  const seen = new Map(); let swapsWhileVisible = 0, frames = 0, minCover = 1;
  const t0 = performance.now();
  if (next) next.click();
  await new Promise((done) => {
    const step = () => {
      frames++;
      const s = snap(); let cover = 0;
      s.forEach((x) => { const prev = seen.get(x.el); if (prev && prev.bg && x.bg && prev.bg !== x.bg && prev.op > 0.05 && x.op > 0.05) { swapsWhileVisible++; (window.__swapWho ||= []).push(x.cls + " op=" + x.op.toFixed(2) + " at " + Math.round(performance.now() - t0) + "ms"); } seen.set(x.el, x); if (x.op > cover) cover = x.op; });
      minCover = Math.min(minCover, cover);
      performance.now() - t0 < 2600 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  });
  const who = (window.__swapWho || []).splice(0);
  return { frames, swapsWhileVisible, who, lowestTopOpacity: +minCover.toFixed(2), layersNow: h.querySelectorAll(".hx105-l").length, hx105: h.classList.contains("hx105-on") };
})()
