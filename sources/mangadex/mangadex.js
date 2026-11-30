// MangaDex source for RE:OTAKU. Official public REST API only (https://api.mangadex.org/docs/); no HTML scraping.
const API = "https://api.mangadex.org";
// One entry per chapter number, in this order of preference; RE:OTAKU's reader has no language filter.
const LANGS = ["en", "es-la", "es", "pt-br", "fr", "it", "de", "ja"];
// MangaDex sends browser-like user agents to an anti-bot page; its API rules ask apps to identify themselves.
const UA = { "User-Agent": "RE-OTAKU/1.0 (+https://reotaku.com)" };
const RATING = "&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica";

async function get(path) {
  const r = await fetch(API + path, { headers: { Accept: "application/json", ...UA } });
  if (!r.ok) throw new Error("MangaDex " + r.status);
  return r.json();
}
const titleOf = (a) => a.title.en || Object.values(a.title)[0] || (a.altTitles || []).map((t) => Object.values(t)[0])[0] || "";

class Provider {
  getSettings() { return { supportsMultiLanguage: true, supportsMultiScanlator: false }; }

  async search({ query, year }) {
    const j = await get(`/manga?title=${encodeURIComponent(query)}&limit=10&includes[]=cover_art&order[relevance]=desc${RATING}`);
    const out = j.data.map((m) => {
      const cover = (m.relationships || []).find((x) => x.type === "cover_art");
      return {
        id: m.id,
        title: titleOf(m.attributes),
        year: m.attributes.year || undefined,
        image: cover && cover.attributes ? `https://uploads.mangadex.org/covers/${m.id}/${cover.attributes.fileName}.512.jpg` : undefined,
        names: [...Object.values(m.attributes.title), ...(m.attributes.altTitles || []).flatMap((t) => Object.values(t))].map((n) => String(n).trim().toLowerCase()),
      };
    });
    // the app uses the first result: an exact title match wins, then a same-year one (side editions such as "Official Colored" sink)
    const q = String(query).trim().toLowerCase(), score = (m) => (m.names.includes(q) ? 4 : 0) + (/\(.*\)/.test(m.title) ? 0 : 2) + (year && m.year === +year ? 1 : 0);
    out.sort((a, b) => score(b) - score(a));
    return out.map(({ names, ...m }) => m);
  }

  async findChapters(id) {
    const langs = LANGS.map((l) => "&translatedLanguage[]=" + l).join("");
    const all = [];
    for (let offset = 0; offset < 5000; offset += 500) {
      const j = await get(`/manga/${id}/feed?limit=500&offset=${offset}&order[chapter]=asc&includes[]=scanlation_group${langs}${RATING}`);
      all.push(...j.data);
      if (offset + 500 >= j.total) break;
    }
    const best = new Map();
    for (const c of all) {
      const a = c.attributes;
      if (a.externalUrl || !a.pages) continue; // hosted elsewhere: no pages here
      const no = a.chapter || "0";
      const rank = LANGS.indexOf(a.translatedLanguage);
      const cur = best.get(no);
      if (!cur || rank < cur.rank) best.set(no, { c, rank });
    }
    return [...best.values()]
      .sort((x, y) => parseFloat(x.c.attributes.chapter || 0) - parseFloat(y.c.attributes.chapter || 0))
      .map(({ c }, index) => {
        const a = c.attributes, g = (c.relationships || []).find((x) => x.type === "scanlation_group");
        return {
          id: c.id,
          url: "https://mangadex.org/chapter/" + c.id,
          title: a.title || "",
          chapter: a.chapter || String(index + 1),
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
