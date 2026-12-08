// Runs the "tmdb" Edge Function's code (supabase/functions/tmdb/core.js, same routing as index.ts) on this PC, so a
// debug build can be tested end to end before the function is deployed. The emulator reaches it at 10.0.2.2.
//   node tmdb-local-function.mjs <config.json holding tmdbKey> [port]
import http from "node:http";
import fs from "node:fs";
import { createTmdbCore } from "../supabase/functions/tmdb/core.js";

const key = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).tmdbKey;
const port = +(process.argv[3] || 8787);
const core = createTmdbCore(() => key);
let served = 0;
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://local");
  if (req.method !== "GET" || !url.pathname.startsWith("/functions/v1/tmdb/")) { res.writeHead(404); return res.end(); }
  const route = url.pathname.split("/").filter(Boolean).pop();
  const r = await core.handle(route, url.searchParams);
  served++;
  console.log(`${r.status} ${route} ${url.search.slice(0, 80)} apikey=${req.headers.apikey ? "sent" : "missing"} (#${served})`);
  res.writeHead(r.status, { "Content-Type": "application/json", "Cache-Control": r.cache });
  res.end(JSON.stringify(r.body));
}).listen(port, () => console.log(`tmdb function (local) on :${port}`));
