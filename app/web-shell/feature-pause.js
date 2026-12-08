/* APK-specific feature gates. Watch Together checks its room service on entry. */
(() => {
  "use strict";
  const together = NAV.find(entry => entry[0] === "together");
  if (together) together[1] = "Ver juntos";
  const more = MORE43.find(entry => entry[1] === "together");
  if (more) more[3] = "Ver juntos";
  try { if (typeof VC !== "undefined" && VC.room && typeof vcLeave === "function") vcLeave(); } catch {}

  const pausedPage = (heading, message) => {
    document.title = heading + " — RE:OTAKU";
    app.innerHTML = `<section class="wrap page fade-in">
      <div role="status" style="max-width:720px;margin:clamp(42px,9vh,100px) auto;padding:clamp(26px,5vw,48px);border:1px solid var(--line,rgba(255,255,255,.12));border-radius:26px;background:rgba(255,255,255,.035);text-align:center">
        <span class="as-lbl">Próximamente en la app</span>
        <h1 style="margin:12px 0;font-size:clamp(28px,5vw,42px)">${heading}</h1>
        <p class="muted" style="max-width:540px;margin:0 auto 24px;line-height:1.7">${message}</p>
        <a class="btn white" href="#/community">Ir al chat</a>
      </div>
    </section>`;
  };
  pageTogether = window.pageTogether = function (query) {
    if (window.REOTAKU_WATCH_TOGETHER) return window.REOTAKU_WATCH_TOGETHER(query);
    pausedPage("Ver juntos", "No se pudo abrir el servicio de salas.");
  };

  // watch-together endpoints stay off; chat, presence and voice are answered by app-shell.js
  const blocked = /^\/api\/wt(?:\/|$)/;
  const originalFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    const raw = typeof input === "string" ? input : input && input.url;
    if (raw) {
      try {
        const u = new URL(raw, location.href);
        if (u.origin === location.origin && blocked.test(u.pathname)) {
          return Promise.resolve(new Response(JSON.stringify({ error: "Ver en grupo llegará pronto a la app." }), { status: 503, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } }));
        }
      } catch {}
    }
    return originalFetch(input, init);
  };

  // voice rooms are not in the app yet: hide their channel list and the record-a-voice-note button
  const style = document.createElement("style");
  style.textContent = '.wt-voice,#tabbar a[href^="#/together"],.cm53-vg,.cm53-side h6:has(+ .cm53-vg),.c51-mic{display:none!important}';
  (document.head || document.documentElement).appendChild(style);
})();
