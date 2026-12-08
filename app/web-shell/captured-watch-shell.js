(() => {
  "use strict";

  const originalWatch = window.pageWatch;
  if (typeof originalWatch !== "function") return;

  window.pageWatch = function (id, episode, language) {
    if (!/^\d+$/.test(id) || !/^[1-9]\d{0,3}$/.test(episode) || document.documentElement.classList.contains("app-tv")) {
      return originalWatch.apply(this, arguments);
    }

    const host = document.getElementById("app");
    const frame = document.createElement("iframe");
    frame.className = "captured-episode-frame";
    frame.title = "Reproductor de episodios de RE:OTAKU";
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    const mode = language === "dub" ? "dub" : "sub";
    frame.src = "/ani/" + id + "/episode-" + episode + "?lang=" + mode;
    host.replaceChildren(frame);
    const header = document.getElementById("hdr");
    const tabbar = document.getElementById("tabbar");
    const positionFrame = () => {
      const top = header?.getBoundingClientRect().height || 0;
      const tabTop = tabbar?.getBoundingClientRect().top || 0;
      const bottom = tabTop > top ? tabTop - 8 : innerHeight;
      frame.style.setProperty("--captured-header-height", top + "px");
      frame.style.setProperty("--captured-frame-height", Math.max(0, bottom - top) + "px");
    };
    positionFrame();
    addEventListener("resize", positionFrame);
    const chromeObserver = new ResizeObserver(positionFrame);
    if (header) chromeObserver.observe(header);
    if (tabbar) chromeObserver.observe(tabbar);

    const sync = (event) => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow || !frame.isConnected) return;
      const data = event.data;
      if (data?.type === "reotaku:watch-details" && /^\d+$/.test(data.id)) {
        location.hash = "#/title/" + data.id;
        return;
      }
      if (data?.type === "reotaku:open-app-page" && ["settings", "library", "profile", "login", "community", "together"].includes(data.page)) {
        location.hash = "#/" + data.page;
        return;
      }
      if (data?.type !== "reotaku:watch-progress" || !/^\d+$/.test(data.id) || typeof lib === "undefined") return;
      const { id, episode, lang, time, duration, title, poster } = data;
      if (!Number.isSafeInteger(episode) || episode < 1 || !Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0) return;
      lib.progress({ id, ep: episode, lang: lang === "dub" ? "dub" : "sub", time, duration, title, poster });
      if (time >= duration * 0.92) lib.markSeen(id, episode);
      if (typeof queueSync === "function") queueSync();
    };
    addEventListener("message", sync);
    onLeave(() => {
      chromeObserver.disconnect();
      removeEventListener("message", sync);
      removeEventListener("resize", positionFrame);
    });
  };
})();
