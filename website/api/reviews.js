"use strict";

const { fetchReviews, renderReviewsPage } = require("./_reviews-page");

let site = null;
try {
  site = require("../public/config.js");
} catch (error) {
  console.error("Reviews config unavailable:", error.message);
}

const config = site
  ? {
      supabaseUrl: process.env.SUPABASE_URL || site.supabaseUrl,
      supabaseKey: process.env.SUPABASE_ANON_KEY || site.supabaseKey,
    }
  : null;

async function staticFallback() {
  const response = await fetch("https://reotaku.com/reviews-snapshot.html", {
    headers: { "Cache-Control": "no-cache" },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Static fallback failed: ${response.status}`);
  return response.text();
}

module.exports = async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).send("Method Not Allowed");
    return;
  }

  let html;
  let source = "live";

  try {
    if (!config) throw new Error("Supabase config is missing");
    const rows = await fetchReviews(config);
    html = renderReviewsPage(rows);
  } catch (error) {
    console.error("Reviews refresh failed:", error.message);
    try {
      html = await staticFallback();
      source = "fallback";
    } catch (fallbackError) {
      console.error("Reviews fallback failed:", fallbackError.message);
      res.setHeader("Cache-Control", "no-store");
      res.status(503).send("Reviews are temporarily unavailable.");
      return;
    }
  }

  const cdnCache = source === "live" ? "public, s-maxage=30" : "public, s-maxage=15";

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("X-Reviews-Source", source);
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("CDN-Cache-Control", cdnCache);
  res.setHeader("Vercel-CDN-Cache-Control", cdnCache);

  if (req.method === "HEAD") {
    res.status(200).end();
    return;
  }
  res.status(200).send(html);
};
