/* Captured ani.pm pages inside the RE:OTAKU app shell.
   The APK already bundles the ani.pm frontend (React) and iframes it for the player
   (captured-watch-shell.js). This layer reuses that exact frontend for the catalogue
   pages, so they look and behave like ani.pm instead of a rewritten copy.
   The RE:OTAKU header and tab bar stay on top; the frame fills the space between them. */
(() => {
  "use strict";

  if (document.documentElement.classList.contains("app-tv")) return;

  const host = () => document.getElementById("app");

  function hideCapturedChrome(frame, keepSitebar) {
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      const style = doc.getElementById("reotaku-captured-pages") || doc.createElement("style");
      style.id = "reotaku-captured-pages";
      style.textContent = [
        ".backup-server-chip,.adfree-banner,footer,.app-footer{display:none!important}",
        keepSitebar ? [
          "html.reotaku-watch-frame .sitebar,html.reotaku-watch-frame .sitebar__inner{display:flex!important;background:#0b0b0e!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}",
          "html.reotaku-watch-frame body #root main{padding-block-start:56px!important;padding-top:56px!important}",
          "html.reotaku-watch-frame .anime-topbar{flex-wrap:wrap!important;row-gap:10px!important;align-items:center}"
        ].join(" ") : ".sitebar,.sitebar__inner{display:none!important}",
        "body{padding-bottom:0!important}",
        "main{padding-top:16px!important;padding-bottom:104px!important}",
        ".phone-tabbar{display:none!important}",
        "html{scrollbar-width:none}",
        "::-webkit-scrollbar{display:none}"
      ].join("\n");
      doc.head.appendChild(style);
      // The embedded catalogue runs the complete RE:OTAKU shell too. Keep only
      // the outer app's header and floating navigation visible.
      const hideChrome = (element) => {
        if (!element) return;
        element.style.setProperty("display", "none", "important");
        element.style.setProperty("visibility", "hidden", "important");
        element.style.setProperty("pointer-events", "none", "important");
      };
      hideChrome(doc.getElementById("hdr"));
      hideChrome(doc.getElementById("tabbar"));
      doc.querySelectorAll(".sitebar,.sitebar__inner,.tabbar,.phone-tabbar").forEach(hideChrome);
    } catch {}
  }

  /* Opening a title inside the frame would show ani.pm's own details page and lose the
     RE:OTAKU one, which keeps Reparto and the language chips. Hand those links back
     to the app's #/title/<id> route instead. */
  function routeTitleLinks(frame) {
    try {
      const doc = frame.contentDocument;
      if (!doc || doc.documentElement.dataset.reotakuTitles === "1") return;
      doc.documentElement.dataset.reotakuTitles = "1";
      doc.addEventListener("click", (event) => {
        const link = event.target.closest?.("a[href]");
        if (!link) return;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin) return;
        const match = /^\/ani\/(?:.*-)?(\d+)\/?$/i.exec(url.pathname);
        if (!match) return;
        event.preventDefault();
        event.stopPropagation();
        location.hash = "#/title/" + match[1];
      }, true);
    } catch {}
  }

  /* ani.pm's catalogue stops at a "Mostrar 30 más" button. Turn that into infinite scrolling:
     the button is clicked whenever it comes near the viewport, so pages keep appending while
     the reader scrolls. */
  function infiniteScroll(frame) {
    try {
      const doc = frame.contentDocument;
      if (!doc || doc.documentElement.dataset.reotakuInfinite === "1") return;
      doc.documentElement.dataset.reotakuInfinite = "1";
      const more = /Mostrar\s+\d+\s+m[áa]s|Ver\s+m[áa]s|Cargar\s+m[áa]s|Load\s+more/i;
      const observer = new frame.contentWindow.IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const button = entry.target;
          if (button.disabled || !button.isConnected) continue;
          button.click();
        }
      }, { rootMargin: "1200px 0px" });
      const scan = () => {
        for (const button of doc.querySelectorAll("button")) {
          if (button.dataset.reotakuMore === "1" || !more.test(button.textContent)) continue;
          button.dataset.reotakuMore = "1";
          observer.observe(button);
        }
      };
      new frame.contentWindow.MutationObserver(scan).observe(doc.body, { childList: true, subtree: true });
      scan();
    } catch {}
  }

  function embed(route, title, options) {
    const page = host();
    if (!page) return;
    const ownNav = Boolean(options && options.ownNav);
    document.documentElement.classList.toggle("captured-own-nav", ownNav);
    const frame = document.createElement("iframe");
    frame.className = "captured-page-frame";
    frame.title = title || "RE:OTAKU";
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.src = route;
    page.replaceChildren(frame);
    frame.addEventListener("load", () => {
      // The outer RE:ANIME shell already owns the header. Keeping the captured
      // catalogue's sitebar here creates the duplicate top navigation seen on
      // Explorar and Géneros, so the iframe must use the shell chrome only.
      hideCapturedChrome(frame, false);
      routeTitleLinks(frame);
      infiniteScroll(frame);
      try { frame.contentWindow.scrollTo(0, 0); } catch {}
    });

    const header = document.getElementById("hdr");
    const tabbar = document.getElementById("tabbar");
    const place = () => {
      const top = header?.getBoundingClientRect().height || 0;
      const tabTop = tabbar?.getBoundingClientRect().top || 0;
      const bottom = innerHeight; // content runs under the glass tab bar
      frame.style.setProperty("--captured-header-height", top + "px");
      frame.style.setProperty("--captured-frame-height", Math.max(0, bottom - top) + "px");
    };
    place();
    addEventListener("resize", place);
    const observer = new ResizeObserver(place);
    if (header) observer.observe(header);
    if (tabbar) observer.observe(tabbar);
    if (typeof onLeave === "function") onLeave(() => {
      observer.disconnect();
      removeEventListener("resize", place);
    });
  }

  addEventListener("hashchange", () => {
    if (!/^#\/(browse|genres)/.test(location.hash)) document.documentElement.classList.remove("captured-own-nav");
  });

  /* Explorar → ani.pm "Explorar anime" (catalogue, filters and dense poster grid). */
  if (typeof window.pageBrowse === "function") {
    window.pageBrowse = function (q) {
      const genre = q?.get ? q.get("genre") || "" : "";
      const format = q?.get ? q.get("format") || "" : "";
      const params = new URLSearchParams();
      if (genre) params.set("genre", genre);
      if (format) params.set("format", format);
      const query = params.toString();
      embed("/anime" + (query ? "?" + query : ""), "Explorar anime", { ownNav: true });
    };
  }

  /* Géneros → the same catalogue, which is where ani.pm keeps genre browsing.
     It has no /genres route of its own. */
  if (typeof window.pageGenres === "function") {
    window.pageGenres = function () {
      embed("/anime", "Géneros", { ownNav: true });
    };
  }
})();
