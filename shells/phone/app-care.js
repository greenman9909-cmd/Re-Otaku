/* Small owner-requested care fixes for the phone app.
   1. Continue watching: every card gets a remove button (beta feedback: finished shows kept coming back). */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const LANGS = ["es", "en", "ja", "pt", "fr", "it", "de"];
  const HEAD = ["Seguir viendo", "Continue watching", "続きを見る", "Continuar assistindo", "Reprendre la lecture", "Continua a guardare", "Weiterschauen"];
  const L = {
    rm: ["Quitar de Seguir viendo", "Remove from Continue watching", "「続きを見る」から削除", "Remover de Continuar assistindo", "Retirer de la reprise", "Rimuovi da Continua a guardare", "Aus Weiterschauen entfernen"],
    done: ["Quitado de Seguir viendo", "Removed from Continue watching", "削除しました", "Removido", "Retiré", "Rimosso", "Entfernt"],
    undo: ["Deshacer", "Undo", "元に戻す", "Desfazer", "Annuler", "Annulla", "Rückgängig"]
  };
  const lang = () => { const l = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es"; return LANGS.includes(l) ? LANGS.indexOf(l) : 1; };
  const say = (k) => L[k][lang()] || L[k][1];
  const X = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  const style = document.createElement("style");
  style.textContent = `
html.app-android:not(.app-tv) body #app .cw-x { position:absolute; top:8px; right:8px; z-index:3; display:grid; place-items:center; width:30px; height:30px; padding:0; border:0; border-radius:50%;
  background:rgb(10 10 12 / .72); color:#fff; box-shadow:0 0 0 .5px rgb(255 255 255 / .22) inset; opacity:.92; transition:transform .16s ease, opacity .16s ease; }
html.app-android:not(.app-tv) body #app .cw-x:active { transform:scale(.86); opacity:1; }
html.app-android:not(.app-tv) body #app .cw-x::after { content:""; position:absolute; inset:-8px; }
html.app-android:not(.app-tv) body #app a.cw-gone { opacity:0; transform:scale(.92); transition:opacity .22s ease, transform .22s ease; pointer-events:none; }
html.app-android:not(.app-tv) body .cw-toast { position:fixed; left:50%; bottom:calc(104px + env(safe-area-inset-bottom,0px)); z-index:9000; display:flex; align-items:center; gap:14px; transform:translateX(-50%);
  padding:10px 10px 10px 18px; border-radius:999px; background:rgb(28 28 32 / .94); color:#fff; font:500 14px/1.2 Geist, system-ui, sans-serif; box-shadow:0 10px 30px rgb(0 0 0 / .45); white-space:nowrap; animation:cwIn .22s cubic-bezier(.2,.8,.2,1) both; }
html.app-android:not(.app-tv) body .cw-toast button { border:0; border-radius:999px; padding:8px 14px; background:#fff; color:#000; font:600 13px/1 Geist, system-ui, sans-serif; }
@keyframes cwIn { from { opacity:0; transform:translate(-50%, 12px); } }`;
  document.head.appendChild(style);

  const sections = () => [...document.querySelectorAll("#app h2, #app h3")].filter((h) => HEAD.includes(h.textContent.trim()))
    .map((h) => { let s = h; for (let i = 0; i < 4 && s && !s.querySelector('a[href^="#/watch/"]'); i++) s = s.parentElement; return s; }).filter(Boolean);

  let toastEl = null, toastT = 0;
  const undoToast = (restore) => {
    if (toastEl) toastEl.remove(); clearTimeout(toastT);
    toastEl = Object.assign(document.createElement("div"), { className: "cw-toast", role: "status" });
    toastEl.innerHTML = `<span>${say("done")}</span><button type="button">${say("undo")}</button>`;
    toastEl.querySelector("button").onclick = () => { restore(); toastEl.remove(); toastEl = null; };
    document.body.appendChild(toastEl);
    toastT = setTimeout(() => { if (toastEl) { toastEl.remove(); toastEl = null; } }, 4500);
  };

  const remove = (card, id) => {
    const before = store.get("history", []), deleted = store.get("historyDeleted", {});
    const row = card.closest('[class*="row"], .rail, .scroller') || card.parentElement;
    lib.removeHistory(id);
    if (typeof queueSync === "function") { try { queueSync(); } catch {} }
    card.classList.add("cw-gone");
    setTimeout(() => { card.style.display = "none"; if (row && ![...row.querySelectorAll('a[href^="#/watch/"]')].some((a) => a.style.display !== "none")) { const s = sections().find((x) => x.contains(row)); if (s) s.style.display = "none"; } }, 230);
    undoToast(() => {
      // put back only the removed show: anything watched or added since the removal stays as it is
      const gone = before.filter((h) => String(h.id) === String(id)), now = store.get("history", []), dels = { ...store.get("historyDeleted", {}) };
      if (dels[id] && !(id in deleted)) delete dels[id]; else if (id in deleted) dels[id] = deleted[id];
      if (gone.length && !now.some((h) => String(h.id) === String(id))) { const at = before.indexOf(gone[0]), next = now.slice(); next.splice(Math.min(at, next.length), 0, ...gone); store.set("history", next.slice(0, 80)); }
      store.set("historyDeleted", dels);
      if (typeof queueSync === "function") { try { queueSync(); } catch {} }
      card.style.display = ""; card.classList.remove("cw-gone");
      const s = sections().find((x) => x.contains(card)); if (s) s.style.display = "";
    });
  };

  const dress = () => {
    // read every card first, then add the buttons: reading style between writes forced one layout per card
    const todo = [];
    for (const s of sections()) for (const a of s.querySelectorAll('a[href^="#/watch/"]:not([data-cwx])')) {
      const id = (/^#\/watch\/(\d+)/.exec(a.getAttribute("href")) || [])[1]; if (id) todo.push([a, id, getComputedStyle(a).position === "static"]);
    }
    for (const [a, id, flat] of todo) {
      a.dataset.cwx = "1"; if (a.querySelector(".cw-x")) continue;
      if (flat) a.style.position = "relative";
      const b = document.createElement("button");
      b.type = "button"; b.className = "cw-x"; b.innerHTML = X; b.setAttribute("aria-label", say("rm"));
      b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); remove(a, id); });
      a.appendChild(b);
    }
  };
  if (typeof window.glOnChange === "function") window.glOnChange(dress);
  else new MutationObserver(dress).observe(document.body, { childList: true, subtree: true });

  /* 2. Episode summary: TMDB and Kitsu miss many episodes of long series ("No summary for this episode yet" on
     Black Clover 55). AniZip carries the TVDB overview for most of them: it fills the empty line, in the app's
     language through the on-device translator (/api/es), English if that fails. One request per show, cached. */
  const zip = new Map();
  const zipOf = (id) => { if (!zip.has(id)) zip.set(id, fetch("https://api.ani.zip/mappings?anilist_id=" + id, { signal: AbortSignal.timeout(9000) }).then((r) => (r.ok ? r.json() : {})).then((j) => j.episodes || {}).catch(() => ({}))); return zip.get(id); };
  const code = () => LANGS[lang()];
  let busy = "";
  const summary = async () => {
    const el = document.getElementById("epab"), m = location.hash.match(/^#\/watch\/(\d+)\//);
    if (!el || !m || !el.dataset.episode) return;
    const empty = el.querySelector("p.muted"); if (!empty || empty.dataset.zip) return;
    const key = m[1] + ":" + el.dataset.episode; if (busy === key) return; busy = key;
    const eps = await zipOf(m[1]), e = eps[el.dataset.episode];
    let text = e && typeof e.overview === "string" ? e.overview.replace(/\s+/g, " ").trim() : "", series = false;
    // New episodes (simulcasts this week) have no overview anywhere yet: the series synopsis says what the show is about, marked as such.
    if (text.length < 30 && typeof al === "function") {
      try { const d = await al("query($id:Int){Media(id:$id){description(asHtml:false)}}", { id: +m[1] }, "desc:" + m[1]); text = String((d && d.Media && d.Media.description) || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\(Source:[\s\S]*$/i, "").replace(/\s+/g, " ").trim(); series = text.length >= 30; } catch {}
    }
    if (text.length < 30 || !empty.isConnected || el.dataset.episode !== key.split(":")[1]) { busy = ""; return; }
    if (code() !== "en") {
      try {
        const parts = text.match(/[^.!?]+[.!?]*/g).map((s) => s.trim()).filter(Boolean).slice(0, 12);
        const j = await fetch("/api/es?sl=en&to=" + code() + "&q=" + encodeURIComponent(parts.join("\n"))).then((r) => r.json());
        if (Array.isArray(j.out) && j.out.length === parts.length && j.out.every((x) => typeof x === "string" && x.trim())) text = j.out.join(" ");
      } catch {}
    }
    if (!empty.isConnected) { busy = ""; return; }
    empty.textContent = text; empty.classList.remove("muted"); empty.dataset.zip = "1"; busy = "";
    if (series) { empty.classList.add("ep-series"); empty.insertAdjacentHTML("afterbegin", `<span class="ep-series-k">${window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Sobre la serie") : "Sobre la serie"}</span>`); }
  };
  let st = 0; const queueSummary = () => { if (!location.hash.startsWith("#/watch/")) return; clearTimeout(st); st = setTimeout(summary, 500); };
  addEventListener("hashchange", queueSummary); setTimeout(queueSummary, 700);
})();

/* the watch controls row: drop its right-edge fade once it is scrolled to the end */
(() => {
  if (!document.documentElement.classList.contains("app-android") || document.documentElement.classList.contains("app-tv")) return;
  const mark = (row) => row.classList.toggle("at-end", row.scrollLeft + row.clientWidth >= row.scrollWidth - 4);
  document.addEventListener("scroll", (e) => { const r = e.target; if (r && r.classList && r.classList.contains("wctrl106")) mark(r); }, { capture: true, passive: true });
  const checkWatch = () => { if (!location.hash.startsWith("#/watch/")) return; const r = document.querySelector("#watch .wctrl106"); if (r && !r.dataset.endWatch) { r.dataset.endWatch = "1"; mark(r); } };
  addEventListener("hashchange", () => setTimeout(checkWatch, 350));
})();
