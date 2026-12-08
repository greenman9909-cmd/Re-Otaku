// Packs the RE:OTAKU front-end into the APK's assets so the app never loads reotaku.com.
//   node bundle-web.mjs <reotaku-local dir> <android assets/site dir>
// 1. runs the website's own build (build-vercel.js) to get the exact shipped files (merged app.css, hashed refs)
// 2. copies them into the app
// 3. downloads every CDN stylesheet/script/font the page needs (cached in tools/vendor-cache) and points the
//    page at the local copies, so the interface draws with no network at all
// 4. injects the app shell (app-shell.js first, app-shell.css last). The website's own files are not modified.
import { flatten } from "./flatten-css.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { bundleCapturedFrontend } from "./bundle-captured-frontend.mjs";
import { bundleLegacySections } from "./bundle-legacy-sections.mjs";
import { brandMark } from "./brand-mark.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const [webDir, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
if (!webDir || !outDir) { console.error("usage: node bundle-web.mjs <web dir> <assets/site dir>"); process.exit(2); }
const cacheDir = path.join(here, "vendor-cache");
const shellDir = path.join(here, "..", "web-shell");
fs.mkdirSync(cacheDir, { recursive: true });

// 1. the website's own production build
const expectedOutput = path.resolve(here, "../android/app/src/main/assets/site");
if (outDir !== expectedOutput || fs.realpathSync(path.dirname(outDir)) !== path.dirname(expectedOutput)) {
  throw new Error("Web bundle output must be the Android app's assets/site directory.");
}
fs.rmSync(outDir, { recursive: true, force: true });
execFileSync(process.execPath, ["subs.test.cjs"], { cwd: webDir, stdio: "inherit" }); // subtitles must stay readable
execFileSync(process.execPath, ["build-vercel.js", outDir, "--android"], { cwd: webDir, stdio: "inherit" });

// 3. vendor CDN assets
const UA = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36";
async function fetchCached(url) {
  const key = crypto.createHash("sha1").update(url).digest("hex");
  const file = path.join(cacheDir, key);
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const r = await fetch(url, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`download failed ${r.status} ${url}`);
  const buf = Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(file, buf);
  return buf;
}
const localName = (url) => {
  const u = new URL(url);
  const ext = (path.extname(u.pathname) || (u.hostname === "fonts.googleapis.com" ? ".css" : "")).split("?")[0];
  return "vendor/" + crypto.createHash("sha1").update(url).digest("hex").slice(0, 16) + ext;
};
async function vendorFile(url) {
  const name = localName(url);
  let buf = await fetchCached(url);
  if (name.endsWith(".css")) {
    let css = buf.toString("utf8");
    // Keep every needed font subset/weight in WOFF2, but skip heavy CJK webfont slices
    // ('Zen Kaku Gothic New' adds 200+ woff2 files / ~3.3 MB; Android already ships Noto Sans CJK).
    css = css.replace(/@font-face\s*\{[^}]*\}/g, (face) => {
      if (/font-family:\s*['"]?Zen Kaku Gothic New['"]?/i.test(face)) return "";
      return face.replace(
        /src:\s*([^;]+);/g, (src, sources) => {
          const woff2 = sources.match(/url\([^)]*\)\s*format\(["']woff2["']\)/i);
          return woff2 ? "src: " + woff2[0] + ";" : src;
        });
    });
    const refs = [...css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)].map((m) => m[1]).filter((r) => !r.startsWith("data:"));
    for (const ref of new Set(refs)) {
      const abs = new URL(ref, url).href;
      const sub = await vendorFile(abs);
      css = css.split(ref).join(sub.replace(/^vendor\//, ""));
    }
    buf = Buffer.from(css);
  }
  fs.mkdirSync(path.join(outDir, "vendor"), { recursive: true });
  fs.writeFileSync(path.join(outDir, name), buf);
  return name;
}

const indexFile = path.join(outDir, "index.html");
let html = fs.readFileSync(indexFile, "utf8");
const subtitleModule = process.argv[4];
let subtitleBootstrap = "";
if (subtitleModule) {
  const wasm = fs.readFileSync(subtitleModule);
  const hash = crypto.createHash("sha256").update(wasm).digest("hex").slice(0, 12);
  const asset = `subtitle-sync-${hash}.wasm`;
  fs.writeFileSync(path.join(outDir, asset), wasm);
  subtitleBootstrap = `\n<script>window.REOTAKU_SUBTITLE_WASM=${JSON.stringify("/" + asset)}</script>`;
}
const CDN = /(?:href|src)="(https:\/\/(?:unpkg\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com)\/[^"]+)"/g;
for (const m of [...html.matchAll(CDN)]) {
  const url = m[1].replace(/&amp;/g, "&");
  const local = await vendorFile(url);
  html = html.split(m[1]).join(local);
}
// the page loads supabase-js on demand from jsDelivr; the app shell uses the same version locally
const SUPA = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
const supaLocal = await vendorFile(SUPA);
// hls.js for the RE:OTAKU player (v104), loaded on demand from the app instead of jsDelivr
const hlsLocal = await vendorFile("https://cdn.jsdelivr.net/npm/hls.js@1.5.18/dist/hls.min.js");
// preconnect hints for CDNs the app no longer uses
html = html.replace(/<link rel="(?:preconnect|dns-prefetch)" href="https:\/\/(?:unpkg\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)"[^>]*>\r?\n?/g, "");

// 4. app shell
// Older WebViews don't expose the bottom inset reliably. On gesture tablets the native host supplies it.
const withBottomInset = (css) => css.replace(/env\(\s*safe-area-inset-bottom(?:\s*,\s*[^()]+)?\)/g,
  (value) => `var(--sab, ${value})`);
const appCss = path.join(outDir, "app.css");
// the website stylesheet gets the same old-WebView fallbacks as the app shell (svh, color-mix, :popover-open, nesting)
fs.writeFileSync(appCss, flatten(withBottomInset(fs.readFileSync(appCss, "utf8"))));
for (const f of fs.readdirSync(shellDir)) {
  const source = path.join(shellDir, f), target = path.join(outDir, f);
  if (fs.statSync(source).isDirectory()) fs.cpSync(source, target, { recursive: true });
  // nested CSS is flattened and `scale` gets a transform fallback for older WebViews (Chromium < 112 / < 104): see tools/flatten-css.mjs
  else if (f.endsWith(".css")) {
    const css = withBottomInset(fs.readFileSync(source, "utf8"));
    fs.writeFileSync(target, /(^|[{;\s])&|[^-a-z]scale\s*:|\d[sdl]vh\b|color-mix\(|:popover-open/i.test(css) ? flatten(css) : css);
  }
  else fs.copyFileSync(source, target);
}
const v = (f) => crypto.createHash("sha1").update(fs.readFileSync(path.join(outDir, f))).digest("hex").slice(0, 10);
html = html.replace(/app\.css\?v=[a-f0-9]+/, `app.css?v=${v("app.css")}`);
html = html.replace(/<meta charset="utf-8">/i, (m) => `${m}
<script src="app-compat.js?v=${v("app-compat.js")}"></script>${subtitleBootstrap}\n<script>window.REOTAKU_HLS_JS=${JSON.stringify(hlsLocal)}</script>\n<script src="app-config.js?v=${v("app-config.js")}"></script>\n<script src="app-locale.js?v=${v("app-locale.js")}"></script>\n<script src="app-prefs.js?v=${v("app-prefs.js")}"></script>\n<script src="${supaLocal}"></script>\n<script src="app-shell.js?v=${v("app-shell.js")}"></script>\n<script src="app-backup.js?v=${v("app-backup.js")}"></script>
<script src="app-media.js?v=${v("app-media.js")}"></script>`);
const capture = process.env.REOTAKU_FRONTEND_CAPTURE;
const sections = process.env.REOTAKU_SECTION_FRONTEND;
if (sections && capture && path.resolve(sections) !== path.resolve(capture)) throw new Error("The player and Library/Community captures must use the same AniPM source directory.");
if (sections) {
  bundleLegacySections(sections, outDir);
  html = html.replace(/<script\s+src="listas\.js(?:\?[^"]*)?"><\/script>\s*/i, "");
  fs.rmSync(path.join(outDir, "listas.js"), { force: true });
}
// The catalogue iframe requires captured-watch.html. Without it, /anime loads the app shell again.
// HERO-31: start downloading the art the home hero showed last time before any script loads (it paints in the first frame)
html = html.replace(/<meta charset="utf-8">/i, (m) => `${m}
<script>try{var h=(location.hash||"#/").replace(/[?].*$/,"");if(h==="#/"||h==="#"||h===""){var a=JSON.parse(localStorage.getItem("yoru:heroArt31")||"null");if(a){var l=document.createElement("link");l.rel="preload";l.as="image";l.href=a;l.setAttribute("fetchpriority","high");document.head.appendChild(l)}}}catch(e){}</script>`);
const capturedPages = capture ? `<link rel="stylesheet" href="captured-pages.css?v=${v("captured-pages.css")}">\n<script defer src="captured-pages.js?v=${v("captured-pages.js")}"></script>\n` : "";
// Coalesce all static web-shell CSS files into one ordered, minified stylesheet (cuts 25 render-blocking <link> tags down to 1).
const shellCssBeforeCapture = ["app-shell.css", "app-frost.css"];
const shellCssAfterCapture = [
  "app-identity.css", "app-graphite.css", "watch-together.css",
  "app-glass.css", "app-home.css", "app-explore.css", "app-player.css",
  "app-pages.css", "app-library.css", "app-more.css", "app-prefs.css",
  "app-start.css", "app-notify.css", "app-subs.css", "app-social.css",
  "app-hub.css", "app-stage.css", "app-cinema.css", "app-manga.css",
  "app-turkish.css", "app-shaders.css", "app-sync.css", "app-perf.css",
];
const mergeShellCss = (outName, list) => {
  const parts = [];
  for (const name of list) {
    const p = path.join(outDir, name);
    if (!fs.existsSync(p)) continue;
    parts.push(`/* ${name} */\n` + fs.readFileSync(p, "utf8"));
    fs.rmSync(p, { force: true });
  }
  const merged = parts.join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/[ \t\r\n]+/g, " ")
    .replace(/\s*([{};])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
  fs.writeFileSync(path.join(outDir, outName), merged);
  return `${outName}?v=${v(outName)}`;
};
let shellCssTags = "";
if (capture || sections) {
  const preRef = mergeShellCss("app-shell-pre.css", shellCssBeforeCapture);
  const postRef = mergeShellCss("app-shell-bundle.css", shellCssAfterCapture);
  shellCssTags = `<link rel="stylesheet" href="${preRef}">\n`
    + (capture ? `<link rel="stylesheet" href="captured-pages.css?v=${v("captured-pages.css")}">\n` : "")
    + (sections ? `<link rel="stylesheet" href="/legacy-sections-host.css?v=${v("legacy-sections-host.css")}">\n` : "")
    + `<link rel="stylesheet" href="${postRef}">\n`;
} else {
  const allRef = mergeShellCss("app-shell-bundle.css", [...shellCssBeforeCapture, ...shellCssAfterCapture]);
  shellCssTags = `<link rel="stylesheet" href="${allRef}">\n`;
}
const capturedScript = capture ? `<script defer src="captured-pages.js?v=${v("captured-pages.js")}"></script>\n` : "";
const sectionsScript = sections ? `<script src="/legacy-sections-host.js?v=${v("legacy-sections-host.js")}"></script>\n` : "";
// Brand mark on the launch screen, and the coalesced shell stylesheet after app.css.
html = html.replace(/(<div id="splash"[^>]*>)[\s\S]*?(?=<a class="skip")/, (_, open) => `${open}<div class="s40">${brandMark}</div></div>\n`);
html = html.replace(/<\/head>/i, () => `<script>window.REOTAKU_MARK=${JSON.stringify(brandMark)}</script>\n${shellCssTags}<script defer data-palette-worker="artwork-palette.js?v=${v("artwork-palette.js")}" src="app-frost.js?v=${v("app-frost.js")}"></script>\n<script defer src="app-polish.js?v=${v("app-polish.js")}"></script>\n${capturedScript}<script defer src="app-identity.js?v=${v("app-identity.js")}"></script>\n${sectionsScript}<script src="watch-together.js?v=${v("watch-together.js")}"></script>\n<script defer src="app-glass.js?v=${v("app-glass.js")}"></script>\n<script defer src="app-explore.js?v=${v("app-explore.js")}"></script>\n<script defer src="app-player.js?v=${v("app-player.js")}"></script>\n<script defer src="app-pages.js?v=${v("app-pages.js")}"></script>\n<script defer src="app-library.js?v=${v("app-library.js")}"></script>\n<script defer src="app-start.js?v=${v("app-start.js")}"></script>\n<script defer src="app-notify.js?v=${v("app-notify.js")}"></script>\n<script defer src="app-social.js?v=${v("app-social.js")}"></script>\n<script defer src="app-find.js?v=${v("app-find.js")}"></script>\n<script defer src="app-data.js?v=${v("app-data.js")}"></script>\n<script defer src="app-hub.js?v=${v("app-hub.js")}"></script>\n<script defer src="app-stage.js?v=${v("app-stage.js")}"></script>\n<script defer src="app-cinema.js?v=${v("app-cinema.js")}"></script>\n<script defer src="app-hygiene.js?v=${v("app-hygiene.js")}"></script>\n<script defer src="app-shaders.js?v=${v("app-shaders.js")}"></script>\n<script defer src="app-anilist.js?v=${v("app-anilist.js")}"></script>\n<script defer src="app-sync.js?v=${v("app-sync.js")}"></script>\n<script defer src="app-care.js?v=${v("app-care.js")}"></script>\n<script defer src="app-manga.js?v=${v("app-manga.js")}"></script>\n<script defer src="app-turkish.js?v=${v("app-turkish.js")}"></script>\n<script defer src="app-ext.js?v=${v("app-ext.js")}"></script>\n</head>`);
fs.writeFileSync(indexFile, html);
if (capture) bundleCapturedFrontend(capture, outDir, ["app-config.js", supaLocal, "app-shell.js"], { copyShared: !sections });

const bundledIndex = capture ? fs.readFileSync(indexFile, "utf8") : html;
const left = [...bundledIndex.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)].map((m) => m[1]).filter((u) => !/^https:\/\/reotaku\.com\//.test(u));
const { bundleTv } = await import("./bundle-tv.mjs");
const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
bundleTv({ shell: path.join(rootDir, "tv-shell"), webDir, outDir, tvOnlyDir: path.join(rootDir, "android/app/src/tv-assets"), version: "4.0.0", subtitleModule });
fs.writeFileSync(path.join(outDir, "bundle-manifest.json"), JSON.stringify({ builtAt: new Date().toISOString(), files: fs.readdirSync(outDir).length, externalRefsInIndex: left }, null, 2));
console.log(`Bundled ${fs.readdirSync(outDir).length} entries into ${outDir}`);
if (left.length) console.log("External references left in index.html:", left);
