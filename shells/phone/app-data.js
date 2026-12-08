/* RE:OTAKU data engine. Everything the pages know about a series comes through here.
   1. One line to AniList: questions are batched, ordered by what is on screen, retried, and kept on the device.
   2. Cast, relations and similar series: AniList first, MyAnimeList behind it, the saved copy behind both.
   3. Episode names: every source at once, merged by the Rust core (rust/subtitle-sync/src/catalog.rs), which cannot
      return an episode without a name. Pages never invent names of their own. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const ui = () => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), limit = (p, ms, v) => Promise.race([p, sleep(ms).then(() => v)]);

  /* ---------- kept on the device ---------- */
  const DB = new Promise((ok) => { try { const r = indexedDB.open("reotaku-data", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); r.onblocked = () => ok(null); } catch { ok(null); } });
  const MEM = new Map();
  const load = async (k) => { if (MEM.has(k)) return MEM.get(k); const db = await DB; if (!db) return null; return new Promise((ok) => { try { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => { if (q.result) MEM.set(k, q.result); ok(q.result || null); }; q.onerror = () => ok(null); } catch { ok(null); } }); };
  const save = async (k, d) => { const v = { t: Date.now(), d }; MEM.set(k, v); if (MEM.size > 400) MEM.delete(MEM.keys().next().value); const db = await DB; try { db && db.transaction("kv", "readwrite").objectStore("kv").put(v, k); } catch {} };
  setTimeout(async () => { const db = await DB; if (!db) return; try { const s = db.transaction("kv", "readwrite").objectStore("kv"), old = Date.now() - 45 * 864e5; s.count().onsuccess = (e) => { if (e.target.result < 1500) return; s.openCursor().onsuccess = (c) => { const x = c.target.result; if (!x) return; if (x.value.t < old) x.delete(); x.continue(); }; }; } catch {} }, 20000);

  /* ---------- 1. AniList ---------- */
  const ONE = /^\s*query\s*\(\s*\$id\s*:\s*Int!?\s*\)\s*\{\s*Media\s*\(([^)]*)\)\s*(\{[\s\S]*\})\s*\}\s*$/;
  const queue = []; let busy = false, hold = 0, sent = [];
  const here = () => (/^#\/(?:title|watch)\/(\d+)/.exec(location.hash) || [])[1] || "";
  const weight = (q) => { const k = q.key || "", id = String((q.vars && q.vars.id) || ""); if (id && id === here()) return 0; if (/^(glqv|glf2:|glfm:|mg-q|glav:|cal:)/.test(k)) return 0; /* cal: a Schedule week the person is looking at as a skeleton, which waited behind the cards' own artwork lookups */ /* search: someone is typing and waiting; glav: the first-run avatar picker, which otherwise waited ~1.5 min behind Home's prefetch (LOC31-08) */ /* "Surprise me": the person is waiting on it */ if (/^(d:|glt|st:|cast|stream)/.test(k)) return 1; if (/^(nm:|glMood|rec)/.test(k)) return 5; if (/^(meta:|gl)/.test(k)) return 2; return 3; };
  const raw = async (query, vars) => { const r = await fetch(`/api/al?q=${encodeURIComponent(query.replace(/\s+/g, " ").trim())}&v=${encodeURIComponent(JSON.stringify(vars || {}))}`); const j = await r.json().catch(() => null); if (r.status === 503 || r.status === 429) throw Object.assign(new Error("busy"), { busy: 1 }); if (!r.ok || !j || j.errors || !j.data) throw new Error("AniList: " + ((j && j.errors && j.errors[0] && j.errors[0].message) || r.status)); return j.data; };
  const pump = async () => {
    if (busy) return; busy = true;
    while (queue.length) {
      const now = Date.now(); sent = sent.filter((t) => now - t < 60000);
      const wait = Math.max(hold - now, sent.length >= 28 ? 60000 - (now - sent[0]) : sent.length > 14 ? 700 : 0); if (wait > 0) await sleep(Math.min(wait, 4000)); if (hold > Date.now()) continue;
      for (const q of queue) q.w = weight(q); queue.sort((a, b) => a.w - b.w || a.n - b.n);
      if (queue[0].w >= 4 && sent.length > 16) { await sleep(700); continue; } // what nobody is looking at waits for a quiet minute
      if (queue[0].w >= 1 && sent.length >= 22) { await sleep(500); continue; } // six of the minute's calls are kept for the page that is open
      const head = queue.shift(), m = ONE.exec(head.query), job = [head];
      if (m && Object.keys(head.vars || {}).length === 1) for (let i = 0; i < queue.length && job.length < 4; ) { const q = queue[i], k = ONE.exec(q.query); if (k && Object.keys(q.vars || {}).length === 1 && q.w < 5) { job.push(q); queue.splice(i, 1); } else i++; }
      sent.push(Date.now());
      const run = (async () => {
        try {
          if (job.length === 1) head.ok(await raw(head.query, head.vars));
          else { const d = await raw("query{" + job.map((q, i) => { const k = ONE.exec(q.query); return `m${i}:Media(${k[1].replace(/\$id/g, +q.vars.id)})${k[2]}`; }).join(" ") + "}", {}); job.forEach((q, i) => (d["m" + i] ? q.ok({ Media: d["m" + i] }) : q.bad(new Error("AniList: empty")))); }
        } catch (e) {
          if (e.busy || !navigator.onLine) hold = Math.max(hold, Date.now() + 2600);
          for (const q of job) { if (++q.tries > (q.w <= 2 ? 6 : 2)) q.bad(e); else if (e.busy || /fetch|network/i.test(e.message)) queue.push(q); else if (job.length > 1) { q.solo = 1; raw(q.query, q.vars).then(q.ok, q.bad); } else q.bad(e); }
          if (queue.length && !busy) setTimeout(pump, 25);
        }
      })();
      await limit(run, 1400);
    }
    busy = false;
  };
  let seq = 0; const ask = (query, vars, key) => new Promise((ok, bad) => { queue.push({ query, vars, key, ok, bad, tries: 0, n: seq++ }); setTimeout(pump, 25); });
  const LIVE = new Map(), FRESH = (k) => (/^(d:|glt|st:)/.test(k) ? 6 * 36e5 : /^(meta|nm:|cast|rel)/.test(k) ? 24 * 36e5 : 2 * 36e5);
  // every small question about a show is answered by its one big answer
  const FULL = new Set("id idMal type title format status season episodes duration seasonYear genres synonyms bannerImage coverImage trailer nextAiringEpisode popularity favourites averageScore description streamingEpisodes characters relations tags".split(" "));
  const inside = (query, vars) => {
    const m = ONE.exec(query); if (!m || Object.keys(vars || {}).length !== 1 || !(+vars.id > 0)) return false;
    let d = 0, w = ""; for (const ch of m[2].trim().slice(1, -1)) { if (ch === "{" || ch === "(") d++; else if (ch === "}" || ch === ")") d--; else if (!d) w += ch; }
    const names = w.trim().split(/\s+/).filter(Boolean); return names.length > 0 && names.every((n) => FULL.has(n)) && !/perPage:\s*(?:19|[2-9]\d)|language:(?!JAPANESE|ENGLISH)/.test(m[2]);
  };
  const al2 = async (query, vars, key) => {
    if (/\bMediaListCollection\s*\(/.test(query)) {
      const response = await fetch("https://graphql.anilist.co", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: vars }), signal: AbortSignal.timeout(20000)
      });
      const result = await response.json();
      if (!response.ok || result.errors || !result.data) throw new Error(result.errors?.[0]?.message || "AniList " + response.status);
      return result.data;
    }
    if (key !== "d:" + (vars && vars.id) && inside(query, vars)) return { Media: await detail(+vars.id) };
    const id = "al:" + (key || "") + "|" + (key ? "" : query) + JSON.stringify(vars || {}), old = await load(id);
    const go = () => { if (LIVE.has(id)) return LIVE.get(id); const p = ask(query, vars, key).then((d) => { save(id, d); return d; }).finally(() => LIVE.delete(id)); LIVE.set(id, p); return p; };
    if (old && Date.now() - old.t < FRESH(key || "")) return old.d;
    if (old) { go().catch(() => {}); return old.d; } // shown now, renewed behind it
    return go();
  };
  try { al = window.al = al2; } catch (e) { console.warn("data", e); }

  /* ---------- 2. what a series page needs ---------- */
  const meta = async (u, quick) => { for (let n = 0; n < 3; n++) { const r = await fetch(`/api/meta?u=${encodeURIComponent(u)}${quick ? "&quick=1" : ""}`); if (r.ok) return r.json(); await sleep(1500 + n * 1500); } throw new Error("busy"); };
  const series = async (id) => (await api(`/series/${id}`)).data;
  const DETAIL = `query($id:Int){Media(id:$id,type:ANIME){id idMal type title{english romaji native} format status season episodes duration seasonYear genres synonyms bannerImage coverImage{extraLarge large color} trailer{id site} nextAiringEpisode{episode airingAt} popularity favourites averageScore description(asHtml:false) tags{name rank isMediaSpoiler isAdult} streamingEpisodes{title thumbnail} characters(sort:[ROLE,RELEVANCE],perPage:18){edges{role node{id name{full native} image{medium large}} voiceActors(language:JAPANESE,sort:RELEVANCE){name{full} image{medium large}} en:voiceActors(language:ENGLISH,sort:RELEVANCE){name{full} image{large}}}} relations{edges{relationType(version:2) node{id type format status episodes title{english romaji native} coverImage{large extraLarge} seasonYear season averageScore}}} recommendations(perPage:18,sort:RATING_DESC){nodes{mediaRecommendation{id type format title{english romaji} coverImage{large} seasonYear averageScore}}}}}`;
  const detail = (id) => al2(DETAIL, { id: +id }, "d:" + id).then((d) => d.Media);
  window.glDetail = detail; window.glTitle = detail;
  /* SIM-31 (owner: "the suggestions almost remain the same even if the genres differ"): AniList's top-voted
     recommendations lean on the same blockbusters for every action show. One ranker for every "Similar" list:
     community picks plus a genre/tag search, scored by how much of this show's genres and strong tags they share,
     the show's own franchise left out, megahits nudged down, and (if the person asked) what is already saved hidden. */
  const SIM = new Map();
  const SIMQ = `query($ids:[Int],$g:String,$t:[String],$not:[Int]){a:Page(perPage:50){media(id_in:$ids,type:ANIME){id genres tags{name rank} popularity}} b:Page(perPage:40){media(type:ANIME,isAdult:false,genre:$g,tag_in:$t,id_not_in:$not,sort:[SCORE_DESC],popularity_greater:3000){id type format seasonYear episodes averageScore popularity genres tags{name rank} title{english romaji} coverImage{large extraLarge}}}}`;
  window.glSimilar = (id) => {
    id = String(id); if (SIM.has(id)) return SIM.get(id).then(hideSaved);
    const p = (async () => {
      const d = await detail(id), G = new Set(d.genres || []);
      const T = new Map((d.tags || []).filter((t) => !t.isMediaSpoiler && !t.isAdult && t.rank >= 60).sort((a, b) => b.rank - a.rank).slice(0, 8).map((t) => [t.name, t.rank]));
      const fam = new Set([+id, ...(((d.relations || {}).edges) || []).map((e) => e.node && e.node.id)]);
      const recs = (((d.recommendations || {}).nodes) || []).map((n) => n.mediaRecommendation).filter((m) => m && m.type === "ANIME" && !fam.has(m.id));
      let x = null; try { x = await al2(SIMQ, { ids: recs.map((m) => m.id), g: (d.genres || [])[0] || null, t: [...T.keys()].slice(0, 3), not: [...fam].filter(Boolean) }, "sim1:" + id); } catch {}
      const extra = new Map((((x || {}).a || {}).media || []).map((m) => [m.id, m]));
      const fit = (m) => { const e = extra.get(m.id) || m, g = e.genres || []; const gi = g.filter((v) => G.has(v)).length, gu = new Set([...g, ...G]).size || 1; let tg = 0; for (const t of e.tags || []) if (T.has(t.name)) tg += Math.min(t.rank, T.get(t.name)) / 100; return { s: (gi / gu) * 3 + Math.min(tg, 4) * 0.7 - ((e.popularity || 0) > 500000 ? 0.45 : 0), gi, tg }; };
      const out = new Map();
      recs.forEach((m, i) => { const f = fit(m); out.set(m.id, { m, s: f.s + 1.1 * (1 - i / Math.max(1, recs.length)) }); });
      for (const m of (((x || {}).b || {}).media || [])) { if (out.has(m.id) || fam.has(m.id)) continue; const f = fit(m); if (f.gi >= 2 || f.tg >= 0.9) out.set(m.id, { m: { ...m, type: "ANIME" }, s: f.s }); }
      // one entry per franchise, and never this show's own franchise (relations only list the direct neighbours)
      const fk = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]+/g, " ").trim().split(/\s+/).filter((w, i, a) => i === 0 || a[0].length < 5).slice(0, 2).join(" "); // "naruto" / "naruto shippuden" → one key
      const keys = (m) => [m.title && m.title.romaji, m.title && m.title.english].map(fk).filter((k) => k.length >= 4);
      const own = new Set(keys(d)), seenK = new Set();
      return [...out.values()].sort((a, b) => b.s - a.s).map((v) => v.m).filter((m) => { const k = keys(m); if (k.some((x) => own.has(x) || seenK.has(x))) return false; k.forEach((x) => seenK.add(x)); return true; }).slice(0, 24);
    })();
    SIM.set(id, p); p.catch(() => SIM.delete(id)); if (SIM.size > 40) SIM.delete(SIM.keys().next().value);
    return p.then(hideSaved);
  };
  // "Ocultar lo que ya tengo" (store hideSaved): a title already in the list or watched needs no suggesting.
  const hideSaved = (xs) => { let on = false; try { on = JSON.parse(localStorage.getItem("yoru:hideSaved") || "false"); } catch {} if (!on) return xs; let L = {}; try { L = JSON.parse(localStorage.getItem("yoru:lib") || "{}") || {}; } catch {} return xs.filter((m) => !L[m.id] && !L[String(m.id)]); };
  window.glHideSaved = hideSaved;
  const CAST = new Map();
  window.glCast = (id) => {
    if (CAST.has(String(id))) return CAST.get(String(id));
    const p = (async () => {
      const key = "castv:" + id, old = await load(key);
      const good = (u) => u && !/default\.(jpg|png)|questionmark/.test(u);
      const first = detail(id).then((d) => d.characters.edges.filter((e) => e.node && good(e.node.image && e.node.image.large)).map((e) => ({ name: e.node.name.full, native: e.node.name.native || "", img: e.node.image.large, main: e.role === "MAIN", jp: e.voiceActors[0] ? { name: e.voiceActors[0].name.full, img: e.voiceActors[0].image && e.voiceActors[0].image.large } : null, en: e.en && e.en[0] ? { name: e.en[0].name.full, img: e.en[0].image && e.en[0].image.large } : null })));
      const second = async () => { const s = await series(id); if (!s.malId) return []; const j = await meta(`https://api.jikan.moe/v4/anime/${s.malId}/characters`); return (j.data || []).map((x) => { const v = (l) => { const a = (x.voice_actors || []).find((y) => y.language === l); return a ? { name: a.person.name.split(", ").reverse().join(" "), img: a.person.images && a.person.images.jpg && a.person.images.jpg.image_url } : null; }; return { name: x.character.name.split(", ").reverse().join(" "), native: "", img: x.character.images && x.character.images.jpg && x.character.images.jpg.image_url, main: x.role === "Main", jp: v("Japanese"), en: v("English") }; }).filter((x) => good(x.img)).sort((a, b) => b.main - a.main).slice(0, 18); };
      if (old && Date.now() - old.t < 7 * 864e5) { first.then((x) => x.length && save(key, x)).catch(() => {}); return old.d; }
      // AniList has two seconds of advantage; then MyAnimeList is asked too and the first full answer wins
      const full = (p) => p.then((x) => (x.length ? x : Promise.reject(new Error("empty")))); let xs = []; try { xs = await limit(Promise.any([full(first), sleep(2000).then(() => full(second()))]), 20000, []); } catch {}
      if (xs.length) save(key, xs); else if (old) xs = old.d; return xs;
    })();
    CAST.set(String(id), p); p.then((xs) => { if (!xs.length) CAST.delete(String(id)); }, () => CAST.delete(String(id))); return p;
  };

  /* ---------- 3. episode names ---------- */
  const WORD = { es: "Episodio", en: "Episode", ja: "エピソード", pt: "Episódio", fr: "Épisode", it: "Episodio", de: "Folge" };
  let core = null; const engine = () => (core ||= (async () => { try { const x = typeof rpLoadMediaEngine === "function" ? await rpLoadMediaEngine() : null; return x && x.merge_episodes ? x : null; } catch { return null; } })());
  const one = (s) => String(s == null ? "" : s).replace(/[\t\r\n]+/g, " ").trim();
  const merge = async (from, to, rows) => {
    rows = rows.map(([rank, n, title, syn]) => [rank, n, generic(title) ? "" : title, syn]);
    const text = `${from}\t${to}\t${WORD[ui()] || "Episode"}\n` + rows.map((r) => `${r[0]}\t${r[1]}\t${one(r[2])}\t${one(r[3])}`).join("\n"), x = await engine(), out = new Map();
    if (x) { const b = new TextEncoder().encode(text), p = x.text_reserve(b.length); if (p) { new Uint8Array(x.memory.buffer, p, b.length).set(b); const n = x.merge_episodes(), s = new TextDecoder().decode(new Uint8Array(x.memory.buffer, x.text_out(), n)); for (const l of s.split("\n")) { const [k, kind, t] = l.split("\t"); if (t) out.set(+k, { kind, title: t }); } return out; } }
    // the same rules without the core (a build without Rust)
    const bad = /^\s*(?:episod(?:e|io)|épisode|episódio|folge|ep\.?|第?)?\s*\d{0,4}\s*話?\s*$|^(tba|tbd|untitled)$/i;
    for (let n = from; n <= to; n++) { const r = rows.filter((q) => +q[1] === n && q[2] && !bad.test(q[2])).sort((a, b) => a[0] - b[0])[0]; out.set(n, r ? { kind: "t", title: one(r[2]) } : { kind: "n", title: `${WORD[ui()]} ${n}` }); }
    return out;
  };
  const generic = (t) => !t || /^\s*(?:episod(?:e|io)|épisode|episódio|folge|ep\.?|第)?\s*\d*\s*話?\s*$|^(?:tba|tbd|untitled|title to be announced|título por anunciar|to be announced|title pending)$/i.test(String(t).trim());
  window.glGeneric = generic;
  const translate = async (lines, sl) => { const to = ui(); if (to === sl || !lines.length) return lines; const out = []; for (let i = 0; i < lines.length; i += 20) { const part = lines.slice(i, i + 20); try { const j = await limit(fetch(`/api/es?to=${to}&sl=${sl}&q=${encodeURIComponent(part.join("\n").slice(0, 1750))}`).then((r) => r.json()), 9000, null); out.push(...(j && j.out && j.out.length === part.length ? j.out.map((x, q) => (x = x.charAt(0).toUpperCase() + x.slice(1), sl !== "en" && x.endsWith(sl) && !part[q].endsWith(sl) ? x.slice(0, -sl.length) : x)) : part.map(() => ""))); } catch { out.push(...part.map(() => "")); } } return out; };
  // names that pass by in the "latest episodes" feed
  const FEED = "feedt"; const feed = store.get(FEED, {}) || {};
  window.glFeed = (id, ep, title) => { if (!id || !ep || generic(title) || (ui() !== "ja" && /[\u3040-\u30ff\u3400-\u9fff]/.test(title))) return; const k = id + ":" + ep; if (feed[k] === title) return; feed[k] = title; const ks = Object.keys(feed); if (ks.length > 900) ks.slice(0, 300).forEach((x) => delete feed[x]); clearTimeout(feed.__t); Object.defineProperty(feed, "__t", { value: setTimeout(() => store.set(FEED, feed), 900), writable: true, enumerable: false, configurable: true }); };
  const kitsuId = async (id) => { const m = await meta(`https://kitsu.io/api/edge/mappings?filter[externalSite]=anilist/anime&filter[externalId]=${id}&include=item`, 1); return m.included && m.included[0] && m.included[0].id; };
  // ani.zip: names in several languages, a summary and a picture for every aired episode
  const ZIP = new Map(), zip = (id) => { if (!ZIP.has(id)) { const p = meta(`https://api.ani.zip/mappings?anilist_id=${id}`, 1); ZIP.set(id, p); p.then(() => setTimeout(() => ZIP.delete(id), 6e5), () => ZIP.delete(id)); } return ZIP.get(id); };
  window.glZip = async (id) => { const j = await zip(String(id)), o = {}; for (const k in j.episodes || {}) if (/^\d+$/.test(k)) { const e = j.episodes[k]; o[k] = { title: e.title?.[ui()] || e.title?.en || "", thumb: e.image || "", air: e.airDate || "" }; } return o; };
  const SRC = {
    zip: async (id, lo) => { const j = await zip(String(id)), rows = [], ja = [], jat = [], own = []; for (const k in j.episodes || {}) { if (!/^\d+$/.test(k) || +k < lo || +k > lo + 23) continue; const e = j.episodes[k], t = e.title || {}; rows.push([+k, t.en || "", e.overview || e.summary || ""]); if (t.ja && /[぀-ヿ㐀-鿿]/.test(t.ja)) ja.push([+k, t.ja]); /* a "ja" field holding Latin capitals ("GOD OF THUNDER") was translated as Japanese into nonsense */ if (t["x-jat"]) jat.push([+k, t["x-jat"]]); if (t[ui()] && ui() !== "en") own.push([+k, t[ui()]]); } return { lang: "en", rows, ja, jat, own }; },
    tmdb: async (id, lo) => {
      const st = window.glSeasonEps ? await window.glSeasonEps(id, lo) : null, rows = [];
      for (const k in st || {}) {
        const item = st[k];
        rows.push([+k, item.title || "", item.lang === ui() ? item.syn || "" : ""]);
      }
      return { lang: ui(), rows };
    },
    kitsu: async (id, lo) => { const k = await kitsuId(id), rows = []; if (!k) return { lang: "en", rows }; for (const off of [lo - 1, lo + 19]) { const e = await meta(`https://kitsu.io/api/edge/anime/${k}/episodes?page[limit]=20&page[offset]=${off}&sort=number`, 1); for (const x of e.data || []) { const a = x.attributes; rows.push([a.number, (a.titles && (a.titles.en_us || a.titles.en)) || (/^[\x20-\x7e’“”…–—]+$/.test(a.canonicalTitle || "") ? a.canonicalTitle : ""), a.synopsis || ""]); } if ((e.data || []).length < 20) break; } return { lang: "en", rows }; },
    mal: async (id, lo) => { const s = await series(id); if (!s.malId) return { lang: "en", rows: [] }; const j = await (await fetch(`/api/eptitles?mal=${s.malId}&page=${Math.ceil(lo / 100)}`)).json(); return { lang: "en", rows: Object.entries(j.eps || {}).map(([k, t]) => [+k, t, ""]), ja: Object.entries(j.ja || {}).map(([k, t]) => [+k, t]) }; },
    anilist: async (id) => { const d = await detail(id), rows = []; (d.streamingEpisodes || []).forEach((e) => { const m = /Episode\s+(\d+)\s*[-–:]\s*(.+)$/i.exec(e.title || ""); if (m) rows.push([+m[1], m[2], ""]); }); const max = d.episodes || (d.nextAiringEpisode && d.nextAiringEpisode.episode) || 9999; return { lang: "en", rows: rows.filter((r) => r[0] <= max) }; },
    anipm: async (id) => { const s = await series(id); return { lang: "en", rows: (s.episodeList || []).map((e) => [e.number, e.title || "", ""]).concat(Object.keys(feed).filter((k) => k.startsWith(id + ":")).map((k) => [+k.split(":")[1], feed[k], ""])) }; },
  };
  const RANK = { zip: 0, tmdb: 1, kitsu: 2, anipm: 3, mal: 4, anilist: 5 };
  const JOB = new Map();
  /* glEps(id, number) → Map(number → {title, kind}) for the block of 24 that holds it */
  // A card only asks the fast index; the page of the series asks everybody.
  window.glEps = (id, n) => {
    const light = here() !== String(id), lo = Math.floor((Math.max(1, +n) - 1) / 24) * 24 + 1, hi = lo + 23, key = `${light ? "el15" : "ep15"}:${ui()}:${id}:${lo}`;
    if (JOB.has(key)) return JOB.get(key);
    const p = (async () => {
      const old = await load(key), whole = old && old.d.every((r) => r[1] === "t");
      if (old && Date.now() - old.t < (whole ? 14 * 864e5 : 2 * 6e4)) return new Map(old.d.map((r) => [r[0], { kind: r[1], title: r[2] }]));
      const L = ui(), rows = [], en = new Map(), es = new Map(), ja = new Map();
      const best = light ? await load(`ep15:${ui()}:${id}:${lo}`) : null; if (best && Date.now() - best.t < 120000 && best.d.some(r => r[1] === "t")) return new Map(best.d.map((r) => [r[0], { kind: r[1], title: r[2] }]));
      const want = light ? ["zip", "anipm"] : Object.keys(SRC), got = [], cjk = /[\u3040-\u30ff\u3400-\u9fff]/;
      await new Promise((ok) => { let open = want.length, t = 0; const good = () => {
        const z = got.find(g => g[0] === "zip")?.[1];
        return z && Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
          .every(number => z.rows.some(row => row[0] === number && !generic(row[1])));
      }; const soon = () => { if (L === "en" && good()) ok(); else if (good() && !t) t = setTimeout(ok, 2600); }; setTimeout(ok, 7000); for (const k of want) Promise.resolve().then(() => SRC[k](String(id), lo)).catch(() => null).then((r) => { got.push([k, r]); if (!--open) ok(); else soon(); }); });
      for (const [k, r] of got) { if (!r) continue; for (const [num, t0, syn] of r.rows) { if (num < lo || num > hi) continue; const t = L !== "ja" && cjk.test(t0 || "") ? "" : t0; const own = r.lang === L; rows.push([own ? RANK[k] : 60 + RANK[k], num, own || L === "en" && r.lang === "en" ? t : "", own ? syn : ""]); if (!generic(t)) { const m = r.lang === "es" ? es : en; if (!m.has(num)) m.set(num, t); } } for (const [num, t] of r.en || []) if (num >= lo && num <= hi && !generic(t)) { if (L === "en") rows.push([6, num, t, ""]); if (!en.has(num)) en.set(num, t); } for (const [num, t] of r.own || []) rows.push([3, num, t, ""]); for (const [num, t] of r.jat || []) rows.push([70, num, t, ""]); for (const [num, t] of r.ja || []) if (num >= lo && num <= hi && !generic(t) && cjk.test(t)) ja.set(num, t); }
      const known = new Set(rows.filter((r) => r[0] < 20 && !generic(r[2])).map((r) => r[1])), fill = async (map, sl, rank) => { if (sl === L) return; const ks = [...map.keys()].filter((k) => !known.has(k)); const t = await translate(ks.map((k) => map.get(k)), sl); ks.forEach((k, i) => { if (t[i] && t[i].trim().toLowerCase() !== map.get(k).trim().toLowerCase() && !generic(t[i]) && !(L !== "ja" && cjk.test(t[i]))) { rows.push([rank, k, t[i], ""]); known.add(k); }  }); };
      // a Spanish title is only ever shown in Spanish: machine translation of short titles fails silently and left Spanish in English
      const sources = [["en", en, 20], ["es", es, 24], ["ja", ja, 28]].filter(([language]) => language !== "es" || L === "es");
      const claimed = new Set(known);
      const jobs = sources.filter(([language]) => language !== L).map(([language, titles, rank]) => {
        const pending = new Map([...titles].filter(([n]) => !claimed.has(n)));
        for (const n of pending.keys()) claimed.add(n);
        return fill(pending, language, rank);
      });
      await Promise.all(jobs);
      // nothing in the app language and no translation: the original title beats a bare "Episode N" (owner, 2 Dec 2026)
      for (const [titles, rank] of [[en, 40], [ja, 44]]) for (const [n, t] of titles) if (!known.has(n) && !generic(t)) { rows.push([rank, n, t, ""]); known.add(n); }
      const out = await merge(lo, hi, rows); await save(key, [...out].map(([k, v]) => [k, v.kind, v.title]));
      return out;
    })();
    JOB.set(key, p); p.then((m) => { if ([...m.values()].some((v) => v.kind !== "t")) setTimeout(() => JOB.delete(key), 2 * 6e4); }, () => JOB.delete(key)); return p;
  };
  window.glEpName = async (id, n) => { const m = await window.glEps(id, n), x = m.get(+n); return x || { kind: "n", title: `${WORD[ui()]} ${n}` }; };
  window.glData = { load, save, meta, series, queue: () => queue.length };
})();
