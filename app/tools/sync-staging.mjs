// Sync the build tree (staging) from the checkout, the source of truth for every agent.
// web-shell/* → staging web-shell + assets/site (CSS flattened for old WebViews); reotaku-local/*.js|css → assets/site
// when that file ships; extensions/<id>/<id>.js|json → assets/ext; Java sources mirrored. Changed files get a
// content-hash cache key in index.html. Prints what changed. usage: node sync-staging.mjs <checkoutRoot> <stagingRoot> [--dry]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { flatten } from './flatten-css.mjs';
const [, , CO, ST, dry] = process.argv;
const site = path.join(ST, 'android/app/src/main/assets/site'), ext = path.join(ST, 'android/app/src/main/assets/ext');
const changed = [];
const put = (dst, buf, label) => { if (fs.existsSync(dst) && Buffer.compare(fs.readFileSync(dst), buf) === 0) return false; if (!dry) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, buf); } changed.push(label); return true; };
const needsFlat = (t) => /(^|[{;\s])&|[^-a-z]scale\s*:|\d[sdl]vh\b|color-mix\(/i.test(t);
const siteBuf = (f, buf) => f.endsWith('.css') && needsFlat(buf.toString('utf8')) ? Buffer.from(flatten(buf.toString('utf8'))) : buf;
const touched = new Set();
// app-specific copies that differ on purpose from the website's file of the same name
const KEEP = new Set(['feature-pause.js']);
// 1. web-shell
const ws = path.join(CO, 'reotaku-android/web-shell');
for (const f of fs.readdirSync(ws)) {
  const src = path.join(ws, f); if (!fs.statSync(src).isFile() || !/\.(js|css)$/.test(f) || /\.bak/.test(f)) continue;
  const buf = fs.readFileSync(src);
  put(path.join(ST, 'web-shell', f), buf, 'web-shell/' + f);
  if (fs.existsSync(path.join(site, f)) && put(path.join(site, f), siteBuf(f, buf), 'site/' + f)) touched.add(f);
}
// 2. reotaku-local (only files the app already ships)
const rl = path.join(CO, 'reotaku-local');
for (const f of fs.readdirSync(rl)) {
  if (!/\.(js|css)$/.test(f) || !fs.existsSync(path.join(site, f)) || KEEP.has(f)) continue;
  if (put(path.join(site, f), siteBuf(f, fs.readFileSync(path.join(rl, f))), 'site/' + f)) touched.add(f);
}
// 3. built-in sources
for (const id of fs.readdirSync(path.join(CO, 'reotaku-android/extensions'))) for (const e of ['.js', '.json']) {
  const src = path.join(CO, 'reotaku-android/extensions', id, id + e); if (fs.existsSync(src)) put(path.join(ext, id + e), fs.readFileSync(src), 'ext/' + id + e);
}
// 4. Java (app + streamCore)
for (const mod of ['android/app/src/main/java/com/reotaku/app', 'android/streamCore/src/main/java/com/reotaku/app']) {
  const d = path.join(CO, 'reotaku-android', mod); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d)) if (f.endsWith('.java')) put(path.join(ST, mod, f), fs.readFileSync(path.join(d, f)), mod.split('/')[1] + '/' + f);
}
// 5. cache keys for changed site files
if (touched.size) {
  const ix = path.join(site, 'index.html'); let html = fs.readFileSync(ix, 'utf8');
  for (const f of touched) {
    const v = crypto.createHash('sha1').update(fs.readFileSync(dry ? path.join(ws, f) : path.join(site, f))).digest('hex').slice(0, 10);
    html = html.replace(new RegExp('(["/]' + f.replace(/[.]/g, '\\.') + '\\?v=)[^"]+', 'g'), '$1' + v);
  }
  if (!dry) fs.writeFileSync(ix, html);
}
console.log((dry ? '[dry] ' : '') + changed.length + ' changed:\n  ' + changed.join('\n  '));
