// WeebCentral source for RE:OTAKU. Parsing adapted from Synthetiq-HQ's synthetiq-manga-sources "weebcentral-v2" module
// (v4.1.7), rewritten for RE:OTAKU's add-on contract: search / findChapters / findChapterPages. English, complete chapter
// lists for series MangaDex cannot carry. Adult listings stay out (the site's own adult=False filter).
const BASE = "https://weebcentral.com";
const H = { Accept: "text/html,application/xhtml+xml", Referer: BASE + "/" };

async function page(url) {
  let last = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1200 * attempt));
    try {
      const r = await fetch(url, { headers: H });
      if (r.ok) { const t = await r.text(); if (t) return t; last = new Error("WeebCentral empty"); continue; }
      last = new Error("WeebCentral " + r.status);
      if (![403, 408, 425, 429, 500, 502, 503, 504].includes(r.status)) break;
    } catch (e) { last = e; }
  }
  throw last || new Error("WeebCentral failed");
}
const ent = (v) => String(v || "").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#([0-9]+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(amp|apos|gt|lt|nbsp|quot);/gi, (_, n) => ({ amp: "&", apos: "'", gt: ">", lt: "<", nbsp: " ", quot: '"' })[n.toLowerCase()]);
const strip = (v) => ent(String(v || "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ")).replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
const attr = (tag, name) => { const m = String(tag || "").match(new RegExp(`\\b${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i")); return m ? ent(m[2].trim()) : ""; };
const seriesId = (v) => { const m = String(v || "").match(/series\/([A-Z0-9]+)/i) || String(v || "").match(/^([A-Z0-9]{20,})$/i); if (!m) throw new Error("Invalid WeebCentral series"); return m[1]; };
const chapterId = (v) => { const m = String(v || "").match(/chapters\/([A-Z0-9]+)/i) || String(v || "").match(/^([A-Z0-9]{20,})$/i); if (!m) throw new Error("Invalid WeebCentral chapter"); return m[1]; };

function parseSearch(html) {
  const src = String(html || "");
  if (/<title\b[^>]*>\s*400\s*\|\s*Weeb Central/i.test(src)) return [];
  let chunks = src.split(/<article\b[^>]*class=["'][^"']*\bbg-base-300\b[^"']*["'][^>]*>/i).slice(1);
  if (!chunks.length) chunks = src.split(/(?=<a\b[^>]*href=(["'])[^"']*\/series\/[^"']+\1)/i).slice(1);
  const seen = new Set(), out = [];
  for (const chunk of chunks) {
    const hm = chunk.match(/<a\b[^>]*href=(["'])([^"']*\/series\/[^"']+)\1/i); if (!hm) continue;
    const href = ent(hm[2]); if (/\/series\/random/i.test(href)) continue;
    let id; try { id = seriesId(href); } catch { continue; } if (seen.has(id)) continue;
    const t = chunk.match(/<a\b[^>]*class=["'][^"']*line-clamp[^"']*["'][^>]*>([\s\S]*?)<\/a>/i) || chunk.match(/<div\b[^>]*class=["'][^"']*text-ellipsis[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)
      || chunk.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
    const alt = chunk.match(/<img\b[^>]*alt=(["'])(.*?)\s+cover\1/i);
    const title = strip(t?.[1] || alt?.[2] || ""); if (!title || /^cover$/i.test(title)) continue;
    const cover = chunk.match(/https:\/\/[^"'\s]+\/cover\/normal\/[^"'\s]+/i)?.[0] || "";
    const year = +(chunk.match(/<strong>\s*Year:?\s*<\/strong>\s*<span>\s*(\d{4})/i)?.[1] || 0) || undefined;
    seen.add(id); out.push({ id, title, image: ent(cover) || undefined, year, names: [title] });
  }
  return out;
}

class Provider {
  getSettings() { return { supportsMultiLanguage: false, supportsMultiScanlator: false }; }

  // adult: true only when the person turned on Settings › Privacy › Show 18+ content (owner, 3 Dec 2026)
  async search({ query, adult }) {
    const rawBase = String(query || "").trim();
    const base = rawBase.replace(/[!#:(),-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
    if (!base) return [];
    const ask = async (q) => {
      const params = [["text", q], ["sort", "Best Match"], ["order", "Descending"], ["official", "Any"], ["anime", "Any"], ["adult", adult === true ? "Any" : "False"], ["limit", "32"], ["offset", "0"], ["display_mode", "Full Display"]];
      return parseSearch(await page(BASE + "/search/data?" + params.map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&")));
    };
    // WeebCentral finds nothing for titles with apostrophes ("A Returner's Magic…", "I'm the Max-Level Newbie"):
    // try the apostrophe as a space, colon-stripped subtitle, and without leading words until something comes back
    const tries = [base];
    const noSub = rawBase.replace(/\s*[:(\[].*$/, "").replace(/[!#,]+/g, " ").replace(/\s+/g, " ").trim();
    if (noSub && noSub.length >= 4 && !tries.includes(noSub)) tries.push(noSub);
    if (/['’`]/.test(base)) {
      const spaced = base.replace(/['’`]/g, " ").replace(/\s+/g, " ").trim(), words = spaced.split(" ");
      if (!tries.includes(spaced)) tries.push(spaced);
      for (let i = 1; i <= 3 && words.length - i >= 2; i++) tries.push(words.slice(i).join(" "));
    }
    for (const q of tries) { const hits = await ask(q); if (hits.length) return hits; }
    return [];
  }

  async findChapters(request) {
    const id = seriesId(typeof request === "string" ? request : request.id);
    const html = await page(`${BASE}/series/${id}/full-chapter-list`);
    const seen = new Set(), rows = [];
    const re = /<a\b([^>]*href=(["'])([^"']*\/chapters\/[^"']+)\2[^>]*)>([\s\S]*?)<\/a>/gi; let m;
    while ((m = re.exec(html)) !== null) {
      let cid; try { cid = chapterId(ent(m[3])); } catch { continue; } if (seen.has(cid)) continue; seen.add(cid);
      const body = m[4];
      const nested = body.match(/<span\b[^>]*class=["'][^"']*\bflex\b[^"']*["'][^>]*>\s*<span\b[^>]*>([\s\S]*?)<\/span>/i) || body.match(/<span\b[^>]*class=["'][^"']*\bgrow\b[^"']*["'][^>]*>\s*<span\b[^>]*>([\s\S]*?)<\/span>/i);
      const label = strip(nested?.[1] || body).split("\n")[0].trim(); if (!label) continue;
      const no = label.match(/(?:chapter|ch\.?|episode|ep\.?)[\s#:-]*([0-9]+(?:\.[0-9]+)?)/i)?.[1] || label.match(/#\s*([0-9]+(?:\.[0-9]+)?)/i)?.[1] || label.match(/([0-9]+(?:\.[0-9]+)?)\s*$/)?.[1] || "";
      const date = attr(body.match(/<time\b[^>]*>/i)?.[0], "datetime");
      rows.push({ id: cid, url: `${BASE}/chapters/${cid}`, title: no ? "" : label, chapter: no, language: "en", updatedAt: date || undefined });
    }
    return rows.sort((a, b) => parseFloat(a.chapter || 0) - parseFloat(b.chapter || 0)).map((c, index) => ({ ...c, index }));
  }

  async findChapterPages(id) {
    const html = await page(`${BASE}/chapters/${chapterId(id)}/images?is_prev=False&reading_style=long_strip`);
    const section = html.match(/<section\b[^>]*x-data=(["'])[^"']*scroll[^"']*\1[^>]*>([\s\S]*?)<\/section>/i)?.[2] || html;
    const seen = new Set(), pages = [];
    for (const tag of section.match(/<img\b[^>]*>/gi) || []) {
      const url = [attr(tag, "src"), attr(tag, "data-src")].find((u) => u.startsWith("https://")) || "";
      if (!url || seen.has(url) || /broken_image|\/cover\/normal\//i.test(url)) continue;
      seen.add(url); pages.push({ url, index: pages.length, headers: { Referer: BASE + "/" } });
    }
    if (!pages.length) throw new Error("WeebCentral returned no pages");
    return pages;
  }
}
