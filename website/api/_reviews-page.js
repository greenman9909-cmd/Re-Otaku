"use strict";

const PAGE_URL = "https://reotaku.com/reviews/";
const APP_ID = "https://reotaku.com/#app";
const REVIEW_LIMIT = 200;

function normalizeRows(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((row) => ({
      name: String(row.name || "Anonymous").trim(),
      stars: Number(row.stars),
      body: String(row.body || "").trim(),
      created_at: String(row.created_at || ""),
    }))
    .filter(
      (row) =>
        row.body &&
        row.created_at &&
        !Number.isNaN(Date.parse(row.created_at)) &&
        Number.isInteger(row.stars) &&
        row.stars >= 1 &&
        row.stars <= 5,
    );
}

async function fetchReviews(config) {
  if (!config.supabaseUrl || !config.supabaseKey) {
    throw new Error("Supabase config is missing");
  }
  const endpoint = `${config.supabaseUrl}/rest/v1/site_reviews_public?select=name,stars,body,created_at&order=created_at.desc&limit=${REVIEW_LIMIT}`;
  const response = await fetch(endpoint, {
    headers: { apikey: config.supabaseKey, Authorization: `Bearer ${config.supabaseKey}` },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Reviews request failed: ${response.status}`);
  return normalizeRows(await response.json());
}

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const isSpanish = (row) => /^(Creo|Sinceramente)\b/i.test(row.body) || row.name === "Raven" || row.name === "Darko";

const stars = (value) => "★".repeat(value) + "☆".repeat(5 - value);

function buildReviewView(rawRows, now = new Date()) {
  const rows = normalizeRows(rawRows);
  const count = rows.length;
  const total = rows.reduce((sum, row) => sum + row.stars, 0);
  const average = count ? total / count : 0;
  const ratingValue = Number(average.toFixed(1));
  const updatedIso = now.toISOString().slice(0, 10);
  const updatedLabel = now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const reviewWord = count === 1 ? "review" : "reviews";

  const distribution = [5, 4, 3, 2, 1].map((value) => ({
    value,
    count: rows.filter((row) => row.stars === value).length,
  }));

  const aggregateRating = count
    ? {
        "@type": "AggregateRating",
        ratingValue,
        bestRating: 5,
        worstRating: 1,
        ratingCount: count,
        reviewCount: count,
      }
    : null;

  const schemaReviews = rows.map((row) => ({
    "@type": "Review",
    author: { "@type": "Person", name: row.name },
    datePublished: row.created_at.slice(0, 10),
    reviewBody: row.body,
    reviewRating: { "@type": "Rating", ratingValue: row.stars, bestRating: 5, worstRating: 1 },
  }));

  const title = count
    ? `RE:OTAKU reviews — ${ratingValue.toFixed(1)} / 5 from ${count} player${count === 1 ? "" : "s"}`
    : "RE:OTAKU reviews — no published reviews yet";
  const description = count
    ? `Read ${count} published RE:OTAKU reviews, averaging ${ratingValue.toFixed(1)} out of 5. Real ratings and text from the community, plus how the average is calculated.`
    : "Read published RE:OTAKU reviews and ratings from the community. There are no published reviews yet.";

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${PAGE_URL}#page`,
        url: PAGE_URL,
        name: title,
        description,
        inLanguage: "en",
        dateModified: updatedIso,
        isPartOf: { "@id": "https://reotaku.com/#website" },
        breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
        mainEntity: { "@id": APP_ID },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://reotaku.com/" },
          { "@type": "ListItem", position: 2, name: "Reviews", item: PAGE_URL },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": APP_ID,
        name: "RE:OTAKU",
        operatingSystem: "Android 7+; Android TV",
        applicationCategory: "EntertainmentApplication",
        softwareVersion: "3.0.2",
        url: "https://reotaku.com/",
        ...(aggregateRating ? { aggregateRating } : {}),
        ...(schemaReviews.length ? { review: schemaReviews } : {}),
        publisher: { "@id": "https://reotaku.com/#organization" },
      },
    ],
  };

  const ratingRows = distribution
    .map(({ value, count: rowCount }) => `<div><span>${value} star${value === 1 ? "" : "s"}</span><b>${rowCount}</b></div>`)
    .join("");
  const fiveStarPercent = count
    ? Math.round(((distribution.find((row) => row.value === 5)?.count || 0) / count) * 100)
    : 0;

  const reviewCards = rows
    .map(
      (row) => `<article class="review-card">
<div class="review-head"><div><h3 class="review-name">${escapeHtml(row.name)}</h3><p class="review-date">${formatDate(row.created_at)}</p></div><span class="review-stars" aria-label="${row.stars} out of 5">${stars(row.stars)}</span></div>
<p class="review-body"${isSpanish(row) ? ' lang="es"' : ""}>${escapeHtml(row.body)}</p>
</article>`,
    )
    .join("\n");

  const reviewGrid = count
    ? `<div class="review-grid">\n${reviewCards}\n</div>`
    : `<p class="reviews-empty">No reviews have been published yet. If you have tried RE:OTAKU, <a href="/#reviews">write the first one</a>.</p>`;

  const ratingValueText = count ? ratingValue.toFixed(1) : "—";
  // Draw the exact average rather than a rounded star count: a light row of five stars
  // with a dark copy clipped to the average's real width. The trailing letter-space is
  // removed from the clipped width so the fill matches the glyph advance, not the box.
  const ratingStarPercent = count ? Number(((average / 5) * 100).toFixed(2)) : 0;
  const starRow = "★★★★★";
  const ratingStars = `<span class="rating-stars-base" aria-hidden="true">${starRow}</span>${
    count
      ? `<span class="rating-stars-fill" aria-hidden="true" style="width:calc(${ratingStarPercent}% - ${(
          (ratingStarPercent / 100) *
          0.1
        ).toFixed(4)}em)">${starRow}</span>`
      : ""
  }`;
  const ratingLabel = count ? `Based on ${count} published ${reviewWord}` : "No published reviews yet";
  const pageLead = count
    ? `${count} published ${reviewWord} from the RE:OTAKU community, averaging ${ratingValue.toFixed(1)} out of 5. These are the ratings users submitted on the site, shown as written.`
    : "No published reviews yet. Be the first to tell other Android and Android TV users how RE:OTAKU runs.";
  const reviewsNote = count
    ? `This page is a server-rendered snapshot of ${count} public ${reviewWord}, generated at the last update on ${updatedLabel}. It refreshes automatically when the public reviews change. Reviews are user opinions, are not verified purchases, and may describe earlier beta versions.`
    : `This page is a server-rendered snapshot generated at the last update on ${updatedLabel}. There are no published reviews at this time. Reviews are user opinions, are not verified purchases, and may describe earlier beta versions.`;
  const howAverage = count
    ? `${ratingValue.toFixed(1)} is the mean of the ${count} ratings in this snapshot, rounded to one decimal. The aggregate is rebuilt from the public reviews whenever this page refreshes.`
    : "There are no ratings in this snapshot yet. The aggregate is omitted until a review is published.";
  const howIntro = count
    ? "This page is server-rendered from the public reviews and refreshed automatically, not assembled in the browser."
    : "This page is server-rendered from the public reviews. It will update when the first review is published.";

  return {
    rows,
    count,
    average,
    ratingValue,
    updatedIso,
    updatedLabel,
    distribution,
    aggregateRating,
    schemaReviews,
    title,
    description,
    schema,
    ratingRows,
    fiveStarPercent,
    reviewCards,
    reviewGrid,
    ratingValueText,
    ratingStarPercent,
    ratingStars,
    ratingLabel,
    pageLead,
    reviewsNote,
    howAverage,
    howIntro,
  };
}

function renderReviewsPage(rawRows, now = new Date()) {
  const view = buildReviewView(rawRows, now);
  const schema = JSON.stringify(view.schema).replaceAll("<", "\\u003c");
  const title = escapeHtml(view.title);
  const description = escapeHtml(view.description);

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${description}">
<meta name="theme-color" content="#ffffff"><meta name="color-scheme" content="light"><meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1"><link rel="canonical" href="${PAGE_URL}"><link rel="sitemap" type="application/xml" href="/sitemap.xml"><link rel="alternate" type="text/plain" href="/llms.txt" title="LLM site summary">
<meta property="og:type" content="website"><meta property="og:site_name" content="RE:OTAKU"><meta property="og:locale" content="en_US"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${PAGE_URL}"><meta property="og:image" content="https://reotaku.com/share.jpg"><meta property="og:image:alt" content="RE:OTAKU reviews"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="https://reotaku.com/share.jpg">
<link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/icon-192.png"><link rel="preload" href="/geist.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/white-theme.css?v=6"><link rel="stylesheet" href="/pages.css?v=2"><link rel="stylesheet" href="/reviews.css?v=2">
<script type="application/ld+json">${schema}</script>
</head><body><a class="skip" href="#main">Skip to content</a>
<header class="nav wrap"><a class="brand" href="/" aria-label="RE:OTAKU home"><img src="/mark.svg" width="68" height="48" alt="RE:OTAKU"></a><nav class="nav-links" aria-label="Main navigation"><a href="/">Home</a><a href="/download/">Download</a><a href="/tv/">Android TV</a><a href="/3.0/">3.0</a><a href="/ios/">iOS</a><a href="/reviews/" aria-current="page">Reviews</a></nav><div class="nav-actions"><a class="nav-github" href="https://github.com/greenman9909-cmd/Re-Otaku" target="_blank" rel="noopener">GitHub</a><a class="nav-discord" href="https://discord.gg/khRHZhKzeU" target="_blank" rel="noopener">Discord</a><a class="button compact" href="/#reviews">Write a review</a></div></header>
<nav class="breadcrumbs wrap" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Reviews</span></nav>
<main id="main">
<section class="wrap page-hero reviews-hero">
<div>
<p class="eyebrow"><span class="dot" aria-hidden="true"></span>Community reviews · Updated ${view.updatedLabel}</p>
<h1>What players<br>are saying.</h1>
<p class="page-lead">${escapeHtml(view.pageLead)}</p>
<div class="page-actions"><a class="button" href="/#reviews">Write a review</a><a class="text-link" href="/download/">Download the app <span aria-hidden="true">→</span></a></div>
</div>
<aside class="rating-summary" aria-label="Review summary">
<div class="rating-top"><strong class="rating-value">${view.ratingValueText}</strong><div><div class="rating-stars" role="img" aria-label="${view.count ? `${view.ratingValue.toFixed(1)} out of 5` : "No ratings yet"}">${view.ratingStars}</div><p class="rating-label">${view.ratingLabel}</p></div></div>
<div class="rating-bar"><div class="rating-bar-track"><span class="rating-bar-fill" style="width:${view.fiveStarPercent}%"></span></div><span>${view.fiveStarPercent}% 5★</span></div>
<div class="rating-list">${view.ratingRows}</div>
</aside>
</section>
<section class="wrap page-section" aria-labelledby="reviews-title">
<div class="page-section-head"><h2 id="reviews-title">The reviews.</h2><p>Newest first. Names, ratings and text are published as submitted; some reviews are in Spanish.</p></div>
${view.reviewGrid}
<p class="reviews-note">${view.reviewsNote}</p>
</section>
<section class="wrap page-section" aria-labelledby="how-title">
<div class="page-section-head"><h2 id="how-title">Where these numbers come from.</h2><p>${view.howIntro}</p></div>
<div class="help-grid">
<article class="note-card"><h3>Collected on the site</h3><p>Every review is submitted through the form on the homepage. We publish the name, rating, text and date that the reviewer provides; the wording and stars are not edited.</p></article>
<article class="note-card"><h3>How the average works</h3><p>${view.howAverage}</p></article>
</div>
</section>
<section class="wrap"><div class="page-cta"><div><h2>Tried RE:OTAKU?</h2><p>Tell us how it runs on your phone or TV. Your review appears on this page and helps the next person decide.</p></div><div class="cta-actions"><a class="button" href="/#reviews">Write a review</a><a class="text-link" href="/download/">Get the app</a></div></div></section>
</main>
<footer class="wrap"><div class="footer-top"><a class="brand" href="/" aria-label="RE:OTAKU home"><img src="/mark.svg" width="78" height="54" alt="RE:OTAKU"></a><nav aria-label="Footer"><a href="/download/">Download</a><a href="/tv/">Android TV</a><a href="/3.0/">3.0</a><a href="/ios/">iOS</a><a href="/reviews/" aria-current="page">Reviews</a><a href="https://github.com/greenman9909-cmd/Re-Otaku">GitHub</a><a href="https://discord.gg/khRHZhKzeU" target="_blank" rel="noopener">Discord</a><a href="/privacy.html">Privacy</a></nav></div><p>Made for people who love anime.</p><p class="legal">RE:OTAKU does not host video. Content comes from third-party services and may vary. Titles and artwork belong to their respective owners. This product uses the TMDB API but is not endorsed or certified by TMDB.</p><p class="legal">© 2026 RE:OTAKU</p></footer>
</body></html>
`;
}

module.exports = {
  PAGE_URL,
  normalizeRows,
  fetchReviews,
  buildReviewView,
  renderReviewsPage,
};
