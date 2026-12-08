// Packs the television interface (tv-shell/) next to the phone site, and alone into src/tv-assets for the TV-only APK.
import fs from "node:fs";
import path from "node:path";
import { brandMark } from "./brand-mark.mjs";

export function bundleTv({ shell, webDir, outDir, tvOnlyDir, version, subtitleModule }) {
  const src = fs.readFileSync(path.join(shell, "tv.js"), "utf8");
  // translations: 7 core languages + 5 extended languages (ko, tr, hi, vi, zh) from web-shell/app-locale.js
  const appLocaleSrc = fs.readFileSync(path.join(shell, "../web-shell/app-locale.js"), "utf8");
  const locale = appLocaleSrc + "\n" + (fs.existsSync(path.join(shell, "i18n.txt")) ? fs.readFileSync(path.join(shell, "i18n.txt"), "utf8") : "");
  const rows = {}; for (const line of locale.split(/\r?\n/)) { const p = line.replace(/^.*Map\(`/, "").replace(/`\.split.*$/, "").split("|"); if (p.length === 7) rows[p[0].trim()] = p.slice(1).map((x) => x.trim()); }
  const extDict = {};
  for (const m of appLocaleSrc.matchAll(/\["([^"\\]+)",\s*\{([^}]+)\}\]/g)) {
    const key = m[1].trim();
    if (!src.includes('"' + key + '"')) continue;
    const entry = extDict[key] || (extDict[key] = {});
    for (const pair of m[2].matchAll(/(ko|tr|hi|vi|zh):\s*"((?:[^"\\]|\\.)*)"/g)) {
      entry[pair[1]] = pair[2].replace(/\\"/g, '"');
    }
  }
  const used = new Set([...src.matchAll(/(?:T\(|\[|, |empty: |toast\()"([^"\\]+)"/g)].map((m) => m[1])), dict = {}, missing = [];
  for (const k of Object.keys(rows)) if (src.includes('"' + k + '"')) dict[k] = rows[k];
  for (const s of used) if (!dict[s] && /^[A-ZÁÉÍÓÚÑ¿¡][a-záéíóúñ]+( [a-záéíóúñA-Z]+)*[.]?$/.test(s) && !/English|Portugu|Fran|Italiano|Deutsch|Accept|Content|Episode/.test(s)) missing.push(s);
  const out = path.join(outDir, "tv"); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const write = (n, t) => fs.writeFileSync(path.join(out, n), t);
  fs.copyFileSync(path.join(shell, "../web-shell/welcome-clover.jpg"), path.join(out, "welcome-clover.jpg")); fs.copyFileSync(path.join(shell, "../web-shell/anilist-logo.png"), path.join(out, "anilist.png"));
  // Subtitle face (Asap Condensed 500/600/700, latin + latin-ext) for the hardsub canvas, same as the phone.
  const fontDir = path.join(out, "fonts"); fs.mkdirSync(fontDir, { recursive: true });
  for (const w of [500, 600, 700]) for (const set of ["latin", "latin-ext"]) { const f = `asap-condensed-${set}-${w}.woff2`, from = path.join(shell, "../web-shell/fonts", f); if (fs.existsSync(from)) fs.copyFileSync(from, path.join(fontDir, f)); }
  for (const f of ["geist-sans.woff2", "geist-sans-ext.woff2"]) { const src = [path.join(webDir, f), path.join(shell, "../../reotaku-local", f)].find((x) => fs.existsSync(x)); if (src) fs.copyFileSync(src, path.join(out, f)); }
  if (subtitleModule && fs.existsSync(subtitleModule)) {
    fs.copyFileSync(subtitleModule, path.join(out, "subtitle-sync.wasm"));
  }
  write("captions.js", fs.readFileSync(path.join(shell, "captions.js"), "utf8"));
  write("rust-media.js", fs.readFileSync(path.join(shell, "rust-media.js"), "utf8"));
  write("tv.js", src); write("tv.css", fs.readFileSync(path.join(shell, "tv.css"), "utf8")); write("tv-modern.css", fs.readFileSync(path.join(shell, "tv-modern.css"), "utf8")); if (fs.existsSync(path.join(shell, "tv-cinema.css"))) write("tv-cinema.css", fs.readFileSync(path.join(shell, "tv-cinema.css"), "utf8")); write("find.js", fs.readFileSync(path.join(shell, "../web-shell/app-find.js"), "utf8")); write("backup.js", fs.readFileSync(path.join(shell, "../web-shell/app-backup.js"), "utf8")); write("subs.js", fs.readFileSync(path.join(webDir, "subs.js"), "utf8"));
  write("i18n.js", "window.TV_I18N=" + JSON.stringify(dict) + ";window.TV_I18N_EXT=" + JSON.stringify(extDict) + ";");
  write("config.js", "window.TV_MARK=" + JSON.stringify(brandMark) + ";window.TV_VERSION=" + JSON.stringify(version) + ";");
  write("index.html", fs.readFileSync(path.join(shell, "index.html"), "utf8").replace("<!--MARK-->", brandMark));
  if (tvOnlyDir) {
    const d = path.join(tvOnlyDir, "site"); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    fs.cpSync(out, path.join(d, "tv"), { recursive: true });
    for (const f of ["app-config.js"]) fs.copyFileSync(path.join(outDir, f), path.join(d, f));
    fs.writeFileSync(path.join(d, "index.html"), '<!doctype html><meta charset="utf-8"><script>location.replace("/tv/")</script>');
  }
  // Phone bundle already carries welcome-clover.jpg and geist-sans*.woff2 at site root; avoid duplicate copies in site/tv/.
  const tvCssPath = path.join(out, "tv.css");
  if (fs.existsSync(tvCssPath)) {
    let tc = fs.readFileSync(tvCssPath, "utf8");
    tc = tc.replace(/(["'(])welcome-clover\.jpg\1/g, "$1../welcome-clover.jpg$1")
           .replace(/url\((['"]?)welcome-clover\.jpg\1\)/g, "url($1../welcome-clover.jpg$1)")
           .replace(/url\((['"]?)(geist-sans(?:-ext)?\.woff2)\1\)/g, "url($1../$2$1)");
    fs.writeFileSync(tvCssPath, tc);
    for (const dup of ["welcome-clover.jpg", "geist-sans.woff2", "geist-sans-ext.woff2"]) {
      if (fs.existsSync(path.join(outDir, dup))) fs.rmSync(path.join(out, dup), { force: true });
    }
  }
  console.log(`TV: ${Object.keys(dict).length} translated texts${missing.length ? ", without translation: " + missing.join(" | ") : ""}`);
}
