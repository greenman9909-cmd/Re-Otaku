(() => {
  "use strict";

  const host = window.parent;
  const headerBottom = host.document.getElementById("hdr")?.getBoundingClientRect().bottom || 0;
  document.documentElement.style.setProperty("--reotaku-header-height", headerBottom + "px");
  const appFetch = host.fetch.bind(host);
  const nativeFetch = window.fetch.bind(window);
  const categories = ["general", "anime", "bugs", "suggestions"];
  const statusToReact = { planning: "plan", paused: "on_hold" };
  const statusToApp = { plan: "planning", on_hold: "paused" };
  const watchlistKey = "anipm:watchlist:v1";
  const topicKey = "t:forum";
  const json = (value, status = 200) => Response.json(value, { status });
  const send = (path, method, value) => appFetch(path, {
    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(value)
  });
  const bodyOf = async response => {
    if (!response.ok) throw response;
    return response.json();
  };
  const comments = async thread => (await bodyOf(await appFetch("/api/comments?thread=" + encodeURIComponent(thread)))).data;
  const idOf = item => String(item.anilistId || /^ani:([1-9]\d*)$/.exec(item.id || item.titleId)?.[1] || "");
  const validId = id => /^[1-9]\d{0,9}$/.test(id);
  const httpImage = value => typeof value === "string" && /^https:\/\//i.test(value) ? value : "";
  const store = host.REOTAKU_LIBRARY_PORT;
  window.REOTAKU_LIBRARY_ACTIONS = {
    importList: () => store.importList(() => { location.reload(); }),
    exportList: () => store.exportList(),
  };

  function watchlist() {
    return Object.values(store.read("lib", {})).filter(item => validId(String(item.id))).map(item => ({
      id: "ani:" + item.id, anilistId: String(item.id), title: item.title, cover: item.poster,
      status: statusToReact[item.status] || item.status, addedAt: item.at || 0, year: item.year,
      type: item.format, score: item.score, episodeCount: item.eps?.total,
      progress: (store.read("seen", {})[item.id] || []).length
    }));
  }

  localStorage.setItem(watchlistKey, JSON.stringify(watchlist()));
  const history = () => store.read("history", []).filter(item => validId(String(item.id))).map(item => ({
    id: "ani:" + item.id, anilistId: String(item.id), title: item.title, cover: item.poster,
    episode: item.ep, lang: item.lang, at: item.at, updatedAt: item.at
  }));
  localStorage.setItem("anipm:recent:v1", JSON.stringify(history()));
  const language = host.REOTAKU_LOCALE?.language() || "es";
  const locale = { es: "es-MX", en: "en-US", ja: "ja-JP", pt: "pt-BR", fr: "fr-FR", de: "de-DE", it: "it-IT" }[language] || "es-MX";
  localStorage.setItem("anipm:locale:v1", locale);
  const brandText = text => typeof text === "string" ? text.replace(/\b(?:ani\.pm|anipm\.com)\b/gi, "RE:OTAKU") : text;
  window.REOTAKU_BRAND_TEXT = brandText;
  const titleNode = document.querySelector("title");
  if (titleNode) new MutationObserver(() => {
    const branded = brandText(document.title);
    if (branded !== document.title) document.title = branded;
  }).observe(titleNode, { childList: true, characterData: true, subtree: true });
  window.REOTAKU_DETAILS_TEXT = text => {
    if (language !== "es") return text;
    if (text === " Episodes") return " episodios";
    return host.REOTAKU_DETAILS_PORT.genre(text);
  };
  const appSettingsKey = "anipm:app:v1";
  const theme = host.document.documentElement.dataset.appAppearance === "light" ? "light" : "obsidian";
  let reactSettings = {};
  try { reactSettings = JSON.parse(localStorage.getItem(appSettingsKey)) || {}; } catch {}
  localStorage.setItem(appSettingsKey, JSON.stringify({ ...reactSettings, theme }));

  function saveWatchlist(items) {
    const list = store.read("lib", {});
    const incoming = new Set();
    let changed = false;
    for (const item of items) {
      const id = idOf(item);
      if (!validId(id) || typeof item.title !== "string") continue;
      const status = statusToApp[item.status] || item.status || "planning";
      if (!["watching", "planning", "completed", "paused", "dropped"].includes(status)) continue;
      incoming.add(id);
      const old = list[id];
      if (old?.status === status) continue;
      changed = true;
      list[id] = { ...old, id: Number(id), title: item.title.slice(0, 300), status,
        poster: old?.poster || httpImage(item.cover), year: item.year || old?.year,
        format: item.type || old?.format, at: Date.now() };
    }
    const removed = [...displayedWatchlist].filter(id => !incoming.has(id) && list[id]);
    removed.forEach(id => { delete list[id]; });
    displayedWatchlist = incoming;
    if (changed || removed.length) store.save(list, removed);
  }

  let displayedWatchlist = new Set(watchlist().map(idOf));
  addEventListener("anipm:store", event => {
    if (event.detail !== watchlistKey) return;
    try {
      const items = JSON.parse(localStorage.getItem(watchlistKey));
      if (Array.isArray(items)) saveWatchlist(items);
    } catch {}
  });

  const author = item => ({
    username: item.username, name: item.name, displayName: item.name,
    avatarColor: item.hue, avatarUrl: item.avatar, level: 1
  });
  const toNumber = id => Number.parseInt(id, 16);
  const threadId = number => {
    const n = Number(number);
    return Number.isSafeInteger(n) && n >= 0 && n < 2 ** 48 ? n.toString(16).padStart(12, "0") : "";
  };
  const categoryOf = item => categories.includes(item.ctx?.id) ? item.ctx.id : "general";
  // AniPM's ChatWidget consumes a nested public user object. The app chat RPC deliberately
  // returns public profile fields flat (never the private auth UUID), so adapt that shape here.
  const chatUserId = item => {
    const key = String(item.username || item.name || "deleted:" + item.id);
    let hash = 2166136261;
    for (let i = 0; i < key.length; i++) hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
    return hash >>> 0;
  };
  const chatMessage = (item, username) => {
    if (!item) return null;
    const hue = Number.isFinite(Number(item.hue)) ? Number(item.hue) : 0;
    const name = item.name || "Cuenta eliminada";
    const avatar = item.avatar || null;
    const user = {
      id: chatUserId(item), username: item.username || "", name, displayName: name,
      avatar, avatarUrl: avatar, hue, avatarColor: hue,
      level: null, isAdmin: false, isVip: false, role: "user"
    };
    return {
      ...author(item), id: item.id, body: item.text, createdAt: item.at,
      mine: !!username && username === item.username, level: null, user
    };
  };
  const topic = (item, replies = []) => ({
    id: toNumber(item.id), title: item.ctx.title, body: item.text, category: categoryOf(item),
    createdAt: item.at, lastActivityAt: Math.max(item.at, ...replies.map(reply => reply.at)),
    replies: replies.length, author: author(item), pinned: false, locked: false
  });
  const topics = async () => (await comments(topicKey)).filter(item => /^[a-f0-9]{12}$/.test(item.id) && item.ctx?.title);
  const recent = async () => (await bodyOf(await appFetch("/api/comments/recent?limit=100"))).data || [];
  const forumReplyPrefix = "t:forum-";
  const forTopic = (activity, item) => activity.filter(reply => reply.thread === forumReplyPrefix + item.id);
  function paginate(items, page, size = 20) {
    const n = Math.max(1, Number.parseInt(page, 10) || 1);
    return { items: items.slice((n - 1) * size, n * size), page: n, hasNextPage: items.length > n * size };
  }
  async function forum(path, q, method, input) {
    if (path === "/api/forum/categories") {
      const [all, activity] = await Promise.all([topics(), recent()]);
      return json({ categories: categories.map(id => {
        const list = all.filter(item => categoryOf(item) === id);
        const replies = list.flatMap(item => forTopic(activity, item));
        return { id, threads: list.length, posts: replies.length, lastActivityAt: Math.max(0, ...list.concat(replies).map(item => item.at)) };
      }) });
    }
    if (path === "/api/forum/threads" && method === "GET") {
      const [all, activity] = await Promise.all([topics(), recent()]);
      const items = all.filter(item => !q.has("category") || q.get("category") === categoryOf(item))
        .map(item => topic(item, forTopic(activity, item)));
      if (q.get("sort") === "replies") items.sort((a,b) => b.replies - a.replies || b.lastActivityAt - a.lastActivityAt);
      else if (q.get("sort") !== "new") items.sort((a,b) => b.lastActivityAt - a.lastActivityAt);
      return json(paginate(items, q.get("page")));
    }
    if (path === "/api/forum/threads" && method === "POST") {
      const title = String(input.title || "").trim(), text = String(input.body || "").trim();
      if (title.length < 3 || title.length > 120 || text.length < 2 || text.length > 1000 || !categories.includes(input.category)) {
        return json({ error: "El título debe tener entre 3 y 120 caracteres y el mensaje entre 2 y 1000." }, 400);
      }
      const { data } = await bodyOf(await send("/api/comments", "POST", { thread: topicKey, text, ctx: { title, id: input.category } }));
      return json({ thread: topic(data) }, 201);
    }
    const match = /^\/api\/forum\/threads\/(\d+)(\/posts)?$/.exec(path);
    if (!match) return json({ error: "Esta acción no está disponible." }, 501);
    const id = threadId(match[1]);
    const root = (await topics()).find(item => item.id === id);
    if (!root) return json({ error: "No se encontró el debate." }, 404);
    const replyThread = forumReplyPrefix + id;
    if (match[2] && method === "POST") {
      const text = String(input.body || "").trim();
      if (text.length < 2 || text.length > 1000) return json({ error: "El mensaje debe tener entre 2 y 1000 caracteres." }, 400);
      const { data } = await bodyOf(await send("/api/comments", "POST", { thread: replyThread, text }));
      return json({ post: { id: toNumber(data.id), body: data.text, createdAt: data.at, author: author(data) } }, 201);
    }
    if (!match[2] && method === "GET") {
      const replies = await comments(replyThread);
      const list = [root, ...replies.slice().reverse()].map(item => ({ id: toNumber(item.id), body: item.text, createdAt: item.at, author: author(item) }));
      const page = paginate(list, q.get("page"));
      return json({ thread: topic(root, replies), posts: page.items, page: page.page, hasNextPage: page.hasNextPage });
    }
    return json({ error: "Esta acción no está disponible." }, 501);
  }

  const titleRequests = new Map();
  function detailRecord(id, full) {
    const key = id + ":" + full;
    if (titleRequests.has(key)) return titleRequests.get(key);
    const promise = host.REOTAKU_DETAILS_PORT.load(id, full).then(data => {
      if (!data) titleRequests.delete(key);
      return data;
    }).catch(error => {
      titleRequests.delete(key);
      throw error;
    });
    titleRequests.set(key, promise);
    return promise;
  }
  function linkedTitle(media) {
    return {
      id: 1000000 + media.id, anilistId: String(media.id), source: "anilist",
      title: media.title.english || media.title.romaji, native: media.title.native || null,
      poster: media.coverImage?.large, year: media.seasonYear, type: media.format,
      score: media.averageScore ? media.averageScore / 10 : null,
    };
  }
  function detailResponse({ title, artwork, info, stills, badges, cast, last }) {
    const seriesArtwork = new Set([artwork?.backdrop, artwork?.poster, artwork?.posterClean, title.banner, title.poster].filter(Boolean));
    const episodes = (title.episodeList || []).map(item => ({
      number: item.number, sourceNumber: item.number,
      title: stills[item.number]?.title || item.title || (language === "es" ? "Episodio " : "Episode ") + item.number,
      runtimeSeconds: item.runtimeSeconds,
      // Never use a series banner/poster as an episode still: one repeated image makes the whole list misleading.
      reotakuStill: [stills[item.number]?.thumb, item.thumbnail]
        .find(url => httpImage(url) && !seriesArtwork.has(url)) || null,
      description: stills[item.number]?.syn,
      aired: item.aired,
      sub: Boolean(item.available?.sub || item.available?.subHard),
      dub: Boolean(item.available?.dub || item.available?.dubHard), subExact: true, dubExact: true,
    }));
    return {
      id: 1000000 + +title.anilistId, anilistId: String(title.anilistId), source: "anilist", malId: title.malId,
      title: title.title, native: title.nativeTitle, poster: title.poster,
      // artwork.backdropW is the image WIDTH (a number), never a URL: using it as the banner left the detail
      // hero with an empty <img src> on every title that has TMDB art.
      banner: artwork?.backdrop || title.banner || info?.bannerImage,
      backdrop: artwork?.backdrop || title.banner || info?.bannerImage,
      backdropW: artwork?.backdrop || title.banner || info?.bannerImage,
      logo: artwork?.logo,
      year: title.year, season: title.season, score: title.score, rating: title.rating, duration: title.durationMinutes,
      status: title.status, type: title.format, genres: title.genres || [], studios: title.studios || [],
      synopsis: title.synopsis || "", description: title.synopsis || "",
      episodeCount: title.episodes?.total || episodes.length, subCount: title.episodes?.sub || 0,
      dubCount: title.episodes?.dub || 0, hasDub: Boolean(title.episodes?.dub), episodes, tags: [],
      nextAiringEpisode: info?.nextAiringEpisode,
      relations: (info?.relations?.edges || []).filter(edge => edge.node?.type === "ANIME").map(edge => ({
        ...linkedTitle(edge.node), relationType: edge.relationType, relation: edge.relationType,
      })),
      recommendations: (info?.recommendations?.nodes || []).map(node => node.mediaRecommendation)
        .filter(media => media?.type === "ANIME").map(linkedTitle),
      reotakuExtras: badges + cast,
      reotakuResumeEpisode: last?.ep,
      reotakuResumeLanguage: last?.lang,
    };
  }
  function catalogId(value) {
    const id = String(value || "").replace(/^ani:/, "");
    if (!validId(id)) return "";
    return Number(id) >= 1000000 ? String(Number(id) - 1000000) : id;
  }
  window.REOTAKU_DETAILS_PLAY = (url, episode, id, language) => {
    const target = new URL(url, location.href);
    host.REOTAKU_DETAILS_PORT.play(id, episode, language || target.searchParams.get("lang"));
  };
  const commentView = item => ({
    ...author(item), id: item.id, author: author(item), createdAt: item.at,
    body: item.text, likes: item.likes || 0, likedByMe: false, dislikedByMe: false,
    spoiler: Boolean(item.spoiler), episode: item.ctx?.ep,
    parentId: /^[0-9a-f]{12}$/.test(item.ctx?.id || "") ? item.ctx.id : null,
  });
  async function detailComments(id, query) {
    const ep = query.get("episode");
    if (ep && /^\d{1,5}$/.test(ep)) return json({ comments: (await comments(`t:${id}:e:${ep}`)).map(commentView) });
    const [base, latest] = await Promise.all([comments("t:" + id), recent()]);
    const from = Number(query.get("from")) || 1;
    const to = Number(query.get("to")) || Infinity;
    const related = latest.filter(item => {
      const match = new RegExp("^t:" + id + ":e:([0-9]+)$").exec(item.thread);
      return match && Number(match[1]) >= from && Number(match[1]) <= to;
    });
    return json({ comments: (query.has("from") ? related : base.concat(related)).map(commentView) });
  }

  let username = "";
  function profileResponse(profile) {
    username = profile.user?.username || "";
    const hex = String(profile.user?.id || "").replace(/-/g, "");
    const id = /^[a-f0-9]{32}$/i.test(hex) ? Number.parseInt(hex.slice(0, 12), 16) + 1 : null;
    return { ...profile, user: profile.user && { ...profile.user, ...author(profile.user), id, role: "user" } };
  }
  window.fetch = async (resource, init) => {
    const request = new Request(resource, init);
    const url = new URL(request.url);
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) return nativeFetch(request);
    const p = url.pathname, q = url.searchParams, method = request.method;
    try {
      const detail = /^\/api\/anime\/ani\/([1-9][0-9]{0,9})$/.exec(p);
      if (detail && method === "GET") {
        const data = await detailRecord(catalogId(detail[1]), q.get("phase") !== "core");
        return data ? json(detailResponse(data)) : json({ error: "No se encontró el anime." }, 404);
      }
      if (p === "/api/anime/art" && method === "GET") {
        const id = catalogId(q.get("anilistId") || /^\/ani\/([0-9]+)$/.exec(location.pathname)?.[1]);
        const data = id ? await detailRecord(id, true) : null;
        return json({ backdrop: data?.artwork?.backdrop || data?.title.banner || null, logo: data?.artwork?.logo || null });
      }
      if (p === "/api/comments" && q.has("titleId") && method === "GET") {
        const id = catalogId(q.get("titleId"));
        return id ? await detailComments(id, q) : json({ error: "Título inválido." }, 400);
      }
      if (p === "/api/comments" && method === "POST") {
        const input = await request.json();
        const id = catalogId(input.titleId);
        if (!id) return json({ error: "Título inválido." }, 400);
        const ep = Number(input.episode);
        const thread = Number.isInteger(ep) && ep > 0 ? `t:${id}:e:${ep}` : "t:" + id;
        const ctx = { title: input.title, poster: input.cover, id: /^[0-9a-f]{12}$/.test(input.parentId || "") ? input.parentId : id, ep: ep || null };
        const { data } = await bodyOf(await send(p, "POST", { thread, text: input.body, spoiler: input.spoiler, ctx }));
        return json({ comment: commentView(data) }, 201);
      }
      if (/^\/api\/comments\/[0-9a-f]{12}\/like$/.test(p) && method === "POST") return send(p, "POST", {});
      if (p === "/api/auth/me") {
        return json(profileResponse(await bodyOf(await appFetch(p))));
      }
      if ((p === "/api/auth/login" || p === "/api/auth/signup") && method === "POST") {
        const response = await appFetch(p, { method, body: await request.text(), headers: request.headers });
        if (!response.ok) return response;
        const result = profileResponse(await response.json());
        await host.loadMe();
        host.drawHeader();
        return json(result, response.status);
      }
      if (p === "/api/auth/providers") return json({ google: false, discord: false, providers: [] });
      if (p.startsWith("/api/auth/")) return appFetch(p, { method, body: method === "GET" ? undefined : await request.text(), headers: request.headers });
      if (p.startsWith("/api/forum/")) return await forum(p, q, method, method === "POST" ? await request.json() : {});
      if (p === "/api/leaderboard") return json({ entries: [] });
      if (p === "/api/watchlist" && method === "GET") return json({ items: watchlist() });
      if (/^\/api\/watchlist(?:\/|$)/.test(p) && method !== "GET") return json({ ok: true });
      if (p === "/api/sync/snapshot") return json({ watchlist: { items: watchlist() }, progress: { items: [] },
        recent: { items: history() }, settings: { settings: {} }, ratings: { items: [] } });
      if (p === "/api/chat" && method === "POST") {
        const { body } = await request.json();
        const { data } = await bodyOf(await send("/api/chat", "POST", { room: "lobby", text: body }));
        return json({ message: chatMessage(data, username) }, 201);
      }
      if (p === "/api/chat" || p === "/api/chat/latest" || p === "/api/site/activity") {
        const { data } = await bodyOf(await appFetch("/api/chat/history?room=lobby"));
        const messages = data.map(item => chatMessage(item, username));
        const index = messages.findIndex(item => item.id === q.get("after"));
        return json({ messages: index === -1 ? messages : messages.slice(index + 1),
          latestMessage: messages.at(-1) || null, hasMore: false, total: messages.length });
      }
      const deletion = /^\/api\/chat\/([\w-]+)$/.exec(p);
      if (deletion && method === "DELETE") return send("/api/chat/delete", "POST", { id: deletion[1] });
      if (p === "/api/chat/ignores" && method === "GET") return json({ ignores: [] });
      if (p === "/api/anime/meta" && q.get("ids")) {
        const keys = q.get("ids").split(",").slice(0, 250);
        const local = store.read("lib", {});
        return json({ meta: Object.fromEntries(keys.flatMap(key => {
          const id = idOf({ id: key }), item = local[id];
          return item ? [[key, { anilistId: id, title: item.title, cover: item.poster, episodeCount: item.eps?.total }]] : [];
        })) });
      }
      if (p === "/api/client-error") return new Response(null, { status: 204 });
      if (p === "/api/comments/recent" || p === "/api/anime/cover" || p === "/api/anime/poster") return appFetch(url.href);
      return json({ error: "Esta función aún no está conectada en la app." }, 501);
    } catch (error) {
      if (error instanceof host.Response) return error;
      return json({ error: "No se pudo conectar con RE:OTAKU." }, 502);
    }
  };

  // The primary app controls its own origin. Avoid registering the older site's service worker here.
  if (navigator.serviceWorker) navigator.serviceWorker.register = async () => undefined;

  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || event.defaultPrevented) return;
    const url = new URL(link.href);
    const oldSite = /^(?:www\.)?(?:ani\.pm|anipm\.com)$/i.test(url.hostname);
    if (url.origin !== location.origin && !oldSite) return;
    if (oldSite) {
      event.preventDefault();
      event.stopPropagation();
      host.location.hash = url.pathname.startsWith("/library") ? "#/library" :
        url.pathname.startsWith("/community") ? "#/social" :
        url.pathname.startsWith("/anime") ? "#/browse" : "#/";
      return;
    }
    if (/^\/(?:library|community|leaderboard)(?:\/|$)/.test(url.pathname)) return;
    const title = /^\/ani\/(?:.*-)?(\d+)(?:\/episode-(\d+))?\/?$/.exec(url.pathname);
    const profile = /^\/user\/([a-z0-9_]{3,20})\/?$/.exec(url.pathname);
    const routes = { "/": "#/", "/anime": "#/browse", "/latest": "#/latest", "/settings": "#/settings", "/sync": "#/profile" };
    const hash = title ? (title[2] ? "#/watch/" + title[1] + "/" + title[2] + "/sub" : "#/title/" + title[1]) :
      profile ? "#/u/" + profile[1] : routes[url.pathname];
    if (hash) {
      event.preventDefault();
      event.stopPropagation();
      host.location.hash = hash;
    }
  }, true);

  let y = 0, delta = 0;
  addEventListener("scroll", () => {
    const change = scrollY - y;
    y = scrollY;
    delta = Math.sign(change) === Math.sign(delta) ? delta + change : change;
    const bar = host.document.getElementById("tabbar");
    if (delta > 60 && y > 200) bar?.classList.add("hide");
    else if (delta < -30 || y < 120) bar?.classList.remove("hide");
  }, { passive: true });
})();

/* Auth dialogs inside the captured sections: RE:OTAKU identity, and only the providers this app can sign in with.
   The capture ships its own lockup (ani.pm mark plus wordmark) and Apple/AniList/MyAnimeList buttons that have no
   backend here; both are replaced or hidden wherever the dialog appears. */
(() => {
  "use strict";
  const UNSUPPORTED = /\b(?:apple|anilist|myanimelist)\b/i;
  const brand = () => {
    for (const lockup of document.querySelectorAll(".auth-inter .brand-lockup")) {
      if (lockup.dataset.reotakuBrand) continue;
      lockup.dataset.reotakuBrand = "1";
      lockup.setAttribute("aria-label", "RE:OTAKU");
      lockup.innerHTML = '<b class="auth-brand">RE:OTAKU</b>';
    }
    for (const button of document.querySelectorAll(".auth-inter button")) {
      if (button.dataset.reotakuProvider) continue;
      button.dataset.reotakuProvider = "1";
      if (UNSUPPORTED.test((button.textContent || "").trim())) button.style.display = "none";
    }
  };
  // The captured section re-renders constantly; only look for the dialog once per frame, and only when it exists.
  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      if (document.querySelector(".auth-inter")) brand();
    });
  };
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  if (document.querySelector(".auth-inter")) brand();
})();
