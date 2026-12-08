// MangaDex source for RE:OTAKU. Official public REST API only (https://api.mangadex.org/docs/); no HTML scraping.
const API = "https://api.mangadex.org";
// Languages asked for; the app chooses per chapter number by its own language.
const LANGS = ["en", "es-la", "es", "pt-br", "fr", "it", "de", "ja"];
// MangaDex sends browser-like user agents to an anti-bot page; its API rules ask apps to identify themselves.
const UA = { "User-Agent": "RE-OTAKU/1.0 (+https://reotaku.com)" };
// "suggestive" is where MangaDex files most action manga (Akame ga Kill, Chainsaw Man…). Erotica and pornographic only when
// the person turned on Settings › Privacy › Show 18+ content and confirmed their age (the app sends adult: true) (owner, 3 Dec 2026)
const SAFE = "&contentRating[]=safe&contentRating[]=suggestive";
const rating = (adult) => SAFE + (adult === true ? "&contentRating[]=erotica&contentRating[]=pornographic" : "");

async function get(path) {
  const r = await fetch(API + path, { headers: { Accept: "application/json", ...UA } });
  if (!r.ok) throw new Error("MangaDex " + r.status);
  return r.json();
}
const normalize = (value) => String(value || "").normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu, "").replace(/[^\p{Letter}\p{Number}]/gu, "");
const titleOf = (a) => a.title.en || Object.values(a.title)[0] || (a.altTitles || []).map((t) => Object.values(t)[0])[0] || "";

class Provider {
  getSettings() { return { supportsMultiLanguage: true, supportsMultiScanlator: false }; }

  // Safe titles only. Source metadata also stands on its own when a title lacks an AniList link.
  async search({ query, year, readable, langs, id, adult }) {
    const RATING = rating(adult);
    const only = readable ? "&hasAvailableChapters=true" + (langs || ["en"]).map((l) => "&availableTranslatedLanguage[]=" + encodeURIComponent(l)).join("") : "";
    const j = id
      ? await get(`/manga?ids[]=${encodeURIComponent(id)}&limit=1&includes[]=cover_art${RATING}`)
      : await get(`/manga?title=${encodeURIComponent(query)}&limit=${readable ? 30 : 10}&includes[]=cover_art&order[relevance]=desc${only}${RATING}`);
    const out = j.data.map((m) => {
      const a = m.attributes, cover = (m.relationships || []).find((x) => x.type === "cover_art");
      return {
        id: m.id,
        title: titleOf(a),
        year: a.year || undefined,
        image: cover?.attributes ? `https://uploads.mangadex.org/covers/${m.id}/${cover.attributes.fileName}.512.jpg` : undefined,
        al: +(a.links?.al || 0),
        origin: a.originalLanguage,
        description: id ? a.description?.en || "" : undefined,
        names: [...Object.values(a.title), ...(a.altTitles || []).flatMap((t) => Object.values(t))],
      };
    });
    const q = normalize(query);
    const score = (m) => (m.names.some(n => normalize(n) === q) ? 4 : 0) +
      (/\(.*\)/.test(m.title) ? 0 : 2) + (year && m.year === +year ? 1 : 0);
    return out.sort((a, b) => score(b) - score(a));
  }

  // the app's Manga rows: series with readable chapters, ordered by MangaDex (followedCount, latestUploadedChapter, rating…)
  async browse({ order = "followedCount", origin, tag, langs, limit = 24, adult } = {}) {
    const RATING = rating(adult);
    let q = `/manga?limit=${limit}&order[${order}]=desc&hasAvailableChapters=true&includes[]=cover_art${RATING}` + (langs || ["en"]).map((l) => "&availableTranslatedLanguage[]=" + l).join("");
    if (origin) q += "&originalLanguage[]=" + origin;
    if (tag) q += "&includedTags[]=" + tag;
    const j = await get(q);
    return j.data.map((m) => ({ id: m.id, al: m.attributes.links && m.attributes.links.al ? +m.attributes.links.al : 0, title: titleOf(m.attributes), year: m.attributes.year || undefined }));
  }

  async findChapters(request) {
    const id = typeof request === "string" ? request : request.id;
    const RATING = rating(typeof request === "object" && request.adult);
    const requested = typeof request === "string" ? LANGS : (request.langs || LANGS).filter(l => LANGS.includes(l));
    const languages = requested.length ? requested : LANGS;
    const size = 500, maxOffset = 10000;
    const readFeed = async (codes) => {
      const langs = codes.map((l) => "&translatedLanguage[]=" + l).join("");
      const page = (offset) => get(`/manga/${encodeURIComponent(id)}/feed?limit=${size}&offset=${offset}&order[chapter]=asc&includes[]=scanlation_group${langs}${RATING}`);
      const first = await page(0);
      if (first.total > maxOffset) {
        if (codes.length === 1) throw new Error("MangaDex feed exceeds the pagination limit");
        const rows = [];
        for (const code of codes) rows.push(...await readFeed([code]));
        return rows;
      }
      const pages = [first.data];
      for (let offset = size; offset < first.total; offset += size * 2) {
        const batch = [page(offset)];
        if (offset + size < first.total) batch.push(page(offset + size));
        for (const result of await Promise.all(batch)) pages.push(result.data);
      }
      return pages.flat();
    };
    let feed = await readFeed(languages);
    if (!feed.length && languages.length < LANGS.length) {
      feed = await readFeed(LANGS);
    }
    const all = [...new Map(feed.map(c => [c.id, c])).values()];
    return all
      .filter((c) => c.attributes.externalUrl || c.attributes.pages)
      .sort((x, y) => parseFloat(x.attributes.chapter || 0) - parseFloat(y.attributes.chapter || 0))
      .map((c, index) => {
        const a = c.attributes, g = (c.relationships || []).find((x) => x.type === "scanlation_group");
        return {
          id: c.id,
          url: a.externalUrl || "https://mangadex.org/chapter/" + c.id,
          external: a.externalUrl || undefined,
          title: a.title || "",
          chapter: a.chapter ?? "",
          index,
          scanlator: g && g.attributes ? g.attributes.name : undefined,
          language: a.translatedLanguage,
          updatedAt: a.publishAt || a.updatedAt,
        };
      });
  }

  async findChapterPages(chapterId) {
    const j = await get(`/at-home/server/${chapterId}`);
    return j.chapter.data.map((file, index) => ({ url: `${j.baseUrl}/data/${j.chapter.hash}/${file}`, index, headers: UA }));
  }
}
