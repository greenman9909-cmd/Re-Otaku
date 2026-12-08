/* 3.0.6: pinned what's-new section with a scroll-scrubbed phone, odometer counters. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---- what's new: the section pins, and the phone screen scrubs with the scroll ---- */
  const band = document.querySelector('.phone-scrub');
  if (band && !reduce) {
    const steps = [...band.querySelectorAll('.ps-steps li')], shots = [...band.querySelectorAll('.ps-phone img')], dots = [...band.querySelectorAll('.ps-dots i')];
    const N = shots.length, ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    let target = 0, shown = -1, cur = -1, running = false, inView = false;
    band.classList.add('is-live');
    shots.forEach((s) => { s.loading = 'eager'; });
    const read = () => {
      const r = band.getBoundingClientRect(), span = r.height - innerHeight;
      target = clamp(-r.top / (span || 1), 0, 1) * (N - 1);
      inView = r.top < innerHeight && r.bottom > 0;
      if (inView && !running) { running = true; requestAnimationFrame(frame); }
    };
    const paint = (f) => {
      const base = Math.min(N - 1, Math.floor(f)), t = ease(0.5, 0.95, f - base);
      shots.forEach((s, k) => {
        let o = 0, y = 0, sc = 1;
        if (k < base) o = 0;
        else if (k === base) { o = 1; sc = 1 - t * 0.025; }
        else if (k === base + 1) { o = t; y = (1 - t) * 28; sc = 0.97 + t * 0.03; }
        s.style.opacity = o.toFixed(3);
        s.style.transform = o ? `translate3d(0,${y.toFixed(1)}px,0) scale(${sc.toFixed(4)})` : '';
      });
      const c = base + (t > 0.5 ? 1 : 0);
      if (c !== cur) {
        cur = c;
        steps.forEach((s, k) => { s.classList.toggle('is-cur', k === c); s.classList.toggle('is-past', k < c); });
        dots.forEach((d, k) => d.classList.toggle('is-cur', k === c));
      }
    };
    const frame = () => {
      shown = shown < 0 ? target : shown + (target - shown) * 0.18;
      if (Math.abs(target - shown) < 0.001) shown = target;
      paint(shown);
      if (shown !== target) requestAnimationFrame(frame); else running = false;
    };
    addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
    read(); paint(Math.max(0, target));
  }

  /* ---- odometer: download counters roll into place, digit by digit ---- */
  const roll = (el) => {
    const text = el.textContent.trim(); if (!/\d/.test(text) || el.dataset.odo === text) return;
    el.dataset.odo = text; el.setAttribute('aria-label', text);
    const wrap = document.createElement('span'); wrap.className = 'odo'; wrap.setAttribute('aria-hidden', 'true');
    const cols = [];
    [...text].forEach((ch, i) => {
      if (!/\d/.test(ch)) { const s = document.createElement('span'); s.className = 'odo-sep'; s.textContent = ch; wrap.append(s); return; }
      const col = document.createElement('span'); col.className = 'odo-col';
      const strip = document.createElement('span'); strip.innerHTML = '<i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i>';
      strip.style.setProperty('--d', (text.length - i) * 60 + 'ms'); col.append(strip); wrap.append(col); cols.push([strip, +ch]);
    });
    obs.disconnect(); el.replaceChildren(wrap); watch();
    if (reduce) cols.forEach(([s, n]) => s.style.setProperty('--n', n));
    else requestAnimationFrame(() => requestAnimationFrame(() => cols.forEach(([s, n]) => s.style.setProperty('--n', n))));
  };
  const counters = [...document.querySelectorAll('[data-total-downloads],[data-phone-downloads],[data-tv-downloads],[data-today-downloads]')];
  const obs = new MutationObserver(() => counters.forEach(roll));
  const watch = () => counters.forEach((c) => obs.observe(c, { childList: true, characterData: true, subtree: true }));
  if (counters.length) { watch(); counters.forEach(roll); }

})();
