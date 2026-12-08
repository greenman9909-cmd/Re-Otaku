/* The app's own watch page: a compact description behind "Ver más" and the three shelves the catalogue
   shows ("A continuación", "Próxima temporada", "Similares"), filled from AniList and the app's own series
   endpoint. Runs in the app shell, not in the captured frame, so it follows the player rather than the page
   the capture draws. */
"use strict";
(() => {
  const route = () => {
    const m = location.hash.match(/^#\/watch\/(\d+)\/(\d+)\/(sub|dub)/);
    return m ? { id: m[1], episode: Number(m[2]) || 1, lang: m[3] } : null;
  };
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const img = (url) => {
    if (!url) return "";
    // Cards are 116 px wide: TMDB's w185 is the same picture at a tenth of the bytes.
    const sized = url.replace("/t/p/w780/", "/t/p/w185/").replace("/t/p/original/", "/t/p/w185/");
    if (/^\/api\//.test(sized)) return sized;
    return "/api/img?u=" + encodeURIComponent(sized);
  };
  const name = (node) => (node && node.title && (node.title.english || node.title.romaji)) || "";
  const loc = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
  const poster = (node) => node && node.coverImage && (node.coverImage.large || node.coverImage.medium);

  const QUERY = `query($id:Int){Media(id:$id,type:ANIME){id title{english romaji} episodes coverImage{large}
    relations{edges{relationType node{id title{english romaji} coverImage{large} format seasonYear episodes}}}
    recommendations(perPage:14,sort:RATING_DESC){nodes{mediaRecommendation{id title{english romaji} coverImage{large} format seasonYear episodes averageScore}}}}}`;

  async function anilist(id) {
    try {
      const params = new URLSearchParams({ q: QUERY, v: JSON.stringify({ id: Number(id) }) });
      const response = await fetch("/api/al?" + params);
      if (!response.ok) return null;
      const { data } = await response.json();
      return (data && data.Media) || null;
    } catch { return null; }
  }

  function card(item, options = {}) {
    const title = options.title || name(item);
    const art = img(options.poster || poster(item));
    return `<button type="button" class="rtk-card" data-rtk-id="${esc(item && item.id)}" data-rtk-episode="${options.episode || 1}"${options.series ? ' data-rtk-series="1"' : ""} aria-label="${esc(title)}${options.badge ? " · " + esc(options.badge) : ""}">
      <span class="rtk-card-art">${art ? `<img src="${esc(art)}" alt="" loading="lazy" decoding="async" onerror="this.removeAttribute('src')">` : ""}${options.badge ? `<span class="rtk-badge">${esc(options.badge)}</span>` : ""}</span>
      <b>${esc(title)}</b><small>${esc(options.meta || "")}</small></button>`;
  }

  function shelf(heading, items) {
    if (!items.length) return "";
    return `<section class="rtk-shelf" aria-label="${esc(heading)}"><div class="rtk-shelf__head"><h2>${esc(heading)}</h2></div>
      <div class="rtk-shelf__rail">${items.join("")}</div></section>`;
  }

  /* The page's own episode rail already holds a different TMDB still for each episode, so its still is the card
     art. Only one card may use a given image: an episode whose still is missing gets no picture instead of the
     series banner repeated on every card. */
  function nextFromPage(id, episode) {
    const found = new Map();
    const used = new Set();
    for (const link of document.querySelectorAll('#watch a[href^="#/watch/' + id + '/"]')) {
      const match = (link.getAttribute("href") || "").match(/\/watch\/\d+\/(\d+)\//);
      const number = match && Number(match[1]);
      if (!number || number <= episode || found.has(number)) continue;
      const still = link.querySelector(".th img, img");
      const src = still && (still.getAttribute("src") || still.dataset.src || "");
      const art = src.startsWith("http") && !used.has(src) ? src : "";
      if (art) used.add(src);
      found.set(number, card({ id }, {
        series: true, episode: number, title: loc("Episodio") + " " + number, poster: art, badge: "EP " + number
      }));
      if (found.size === 6) break;
    }
    return { cards: [...found.values()], distinct: used.size };
  }

  async function shelvesHtml(id, episode) {
    const media = await anilist(id);
    // Only the rail has a different still per episode. Every other source returns one banner for the whole
    // series, so without a rail the section waits (and repaints) instead of showing six identical posters.
    const rail = document.querySelectorAll('#watch a[href^="#/watch/' + id + '/"]').length;
    const fromRail = rail ? nextFromPage(id, episode) : { cards: [], distinct: 0 };
    const next = fromRail.cards;
    // Every still is the same placeholder until the rail's thumbnails resolve: one poster on five cards would be
    // a bug on screen, so that state is reported as unfinished and painted again in a moment.
    const stillsSettled = !next.length || fromRail.distinct === next.length;
    const related = [];
    for (const edge of ((media && media.relations && media.relations.edges) || [])) {
      if (!edge || edge.relationType !== "SEQUEL" || !edge.node) continue;
      related.push(card(edge.node, { meta: [edge.node.format, edge.node.seasonYear].filter(Boolean).join(" · ") }));
    }
    const similar = [];
    const seenSimilar = new Set();
    let pool = ((media && media.recommendations && media.recommendations.nodes) || []).map((node) => node && node.mediaRecommendation);
    if (window.glSimilar) try { pool = await window.glSimilar(id); } catch {}            // SIM-31 ranker: genre/tag fit, not raw votes
    for (const item of pool) {
      if (!item || seenSimilar.has(String(item.id))) continue;      // the same recommendation can come twice
      seenSimilar.add(String(item.id));
      similar.push(card(item, { meta: [item.format, item.seasonYear].filter(Boolean).join(" · ") }));
      if (similar.length === 12) break;
    }
    return {
      html: shelf(loc("A continuación"), next) + shelf(loc("Próxima temporada"), related) + shelf(loc("Similares"), similar),
      complete: rail > 0 && stillsSettled
    };
  }

  const cache = new Map();
  const firstSeen = new Map();                // when this route was first painted, to cap how long it retries
  async function paintShelves() {
    const now = route();
    const host = document.querySelector("#wi") || document.querySelector("#watch .dmain");
    if (!now || !host) return;
    const key = now.id + ":" + now.episode;
    let box = document.getElementById("rtk-shelves");
    if (box && box.dataset.key === key && !box.dataset.retry) return;

    if (!firstSeen.has(key)) firstSeen.set(key, Date.now());
    if (!cache.has(key)) cache.set(key, shelvesHtml(now.id, now.episode));
    const result = await cache.get(key).catch(() => null);
    if (!result || !result.html || !document.contains(host)) return;
    if (!result.complete && Date.now() - firstSeen.get(key) < 20000) {
      cache.delete(key);
      setTimeout(refresh, 1200);                      // the rail draws after the page settles, not on a mutation
    }
    const { html } = result;
    const latest = route();                                         // the route may have moved while loading
    if (!latest || latest.id + ":" + latest.episode !== key) return;
    box = document.getElementById("rtk-shelves");
    if (!box) {
      box = document.createElement("div");
      box.id = "rtk-shelves";
      const anchor = document.querySelector("#wi");
      if (anchor) anchor.after(box); else host.append(box);
    }
    box.dataset.key = key;
    box.dataset.retry = result.complete ? "" : "1";
    box.innerHTML = html;
  }

  /* ---------- compact description ---------- */
  function clampSynopsis() {
    const text = document.querySelector("#wt .wt-s");
    if (!text) return;
    if (text.dataset.rtkText === text.textContent) return;         // already handled this exact text
    text.dataset.rtkText = text.textContent;
    text.classList.remove("rtk-clamped", "open");
    text.removeAttribute("aria-expanded");
    text.parentElement.querySelectorAll(".rtk-desc-more").forEach((b) => b.remove());
    const line = parseFloat(getComputedStyle(text).lineHeight) || 22;
    if (text.scrollHeight < line * 3.6) return;                    // three lines or fewer: nothing to hide
    text.classList.add("rtk-clamped");
    text.setAttribute("aria-expanded", "false");
    const more = document.createElement("button");
    more.type = "button";
    more.className = "rtk-desc-more";
    more.textContent = loc("Ver más");
    more.addEventListener("click", () => {
      const collapsed = text.classList.toggle("rtk-clamped");
      text.classList.toggle("open", !collapsed);                  // v42.css clamps .wt-s until .open is set
      more.textContent = collapsed ? loc("Ver más") : loc("Ver menos");
      text.setAttribute("aria-expanded", String(!collapsed));
    });
    text.after(more);
  }

  /* ---------- wiring ---------- */
  document.addEventListener("click", (event) => {
    const item = event.target.closest && event.target.closest(".rtk-card");
    if (!item) return;
    event.preventDefault();
    event.stopPropagation();
    const id = item.dataset.rtkId;
    if (!id) return;
    if (item.dataset.rtkSeries === "1") {
      const now = route();
      const to = "#/watch/" + id + "/" + (Number(item.dataset.rtkEpisode) || 1) + "/" + (now ? now.lang : "sub");
      if (/^#\/watch\//.test(location.hash)) location.replace(to); else location.hash = to;
      return;
    }
    location.hash = "#/title/" + id;
  }, true);

  let queued = 0;
  const refresh = () => {
    if (queued) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      try { clampSynopsis(); paintShelves(); } catch (error) { console.warn("reotaku watch extras", error); }
    });
  };

  const start = () => {
    refresh();
    const root = document.getElementById("app") || document.body;
    new MutationObserver(refresh).observe(root, { childList: true, subtree: true, characterData: true });
    addEventListener("hashchange", refresh);
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
