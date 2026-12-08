// Flattens CSS nesting (`&`, nested rules, @media/@supports inside rules) into plain CSS for WebViews older than
// Chromium 112, which drop nested rules silently (old Android tablets, HarmonyOS, TV boxes). No dependencies.
// usage: node flatten-css.mjs <in.css> [out.css]      (no out: prints)     node flatten-css.mjs --test
import fs from 'node:fs';

const RAW_AT = /^@(-webkit-)?(keyframes|font-face|property|page|counter-style|font-feature-values)\b/i;

// parse a block body into items: {decl:string} | {sel, items} | {at, items} | {raw}
function parse(src) {
  let i = 0;
  const skipComment = () => { if (src[i] === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; return true; } return false; };
  function block() {
    const items = []; let buf = '', paren = 0, quote = null;
    while (i < src.length) {
      const c = src[i];
      if (quote) { buf += c; if (c === '\\') { buf += src[i + 1] || ''; i += 2; continue; } if (c === quote) quote = null; i++; continue; }
      if (c === '"' || c === "'") { quote = c; buf += c; i++; continue; }
      if (skipComment()) continue;
      if (c === '(') paren++; else if (c === ')') paren--;
      if (paren > 0) { buf += c; i++; continue; }
      if (c === ';') { const d = buf.trim(); if (d) items.push(/^@/.test(d) ? { raw: d + ';' } : { decl: d }); buf = ''; i++; continue; }
      if (c === '{') {
        const pre = buf.trim(); buf = ''; i++;
        if (RAW_AT.test(pre)) { // copy the whole block verbatim
          let depth = 1, start = i; while (i < src.length && depth) { if (skipComment()) continue; if (src[i] === '{') depth++; else if (src[i] === '}') depth--; i++; }
          items.push({ raw: pre + '{' + src.slice(start, i - 1) + '}' }); continue;
        }
        const inner = block(); items.push(/^@/.test(pre) ? { at: pre, items: inner } : { sel: pre, items: inner }); continue;
      }
      if (c === '}') { const d = buf.trim(); if (d) items.push({ decl: d }); i++; return items; }
      buf += c; i++;
    }
    const d = buf.trim(); if (d) items.push({ decl: d }); return items;
  }
  return block();
}

// split a selector list on top-level commas
function split(sel) { const out = []; let depth = 0, cur = ''; for (const c of sel) { if (c === '(' || c === '[') depth++; else if (c === ')' || c === ']') depth--; if (c === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; }
function resolve(sel, parents) {
  if (!parents) return split(sel);
  const out = [];
  for (const p of parents) for (const s of split(sel)) out.push(s.includes('&') ? s.replace(/&/g, p) : p + ' ' + s);
  return out;
}


// first colour of a color-mix() (the second when the first is transparent): close enough for engines without it
function unmix(d) {
  let i; while ((i = d.search(/color-mix\(/i)) >= 0) {
    let j = i + 10, depth = 1; while (j < d.length && depth) { if (d[j] === '(') depth++; else if (d[j] === ')') depth--; j++; }
    const args = split(d.slice(i + 10, j - 1)).map((a) => a.replace(/\s+\d+(\.\d+)?%\s*$/, '').trim());
    const pick = args[1] && !/^transparent$/i.test(args[1]) ? args[1] : args[2] || 'transparent';
    d = d.slice(0, i) + pick + d.slice(j);
  }
  return d;
}
const VU = /(\d)[sdl]vh\b/g, VT = /\d[sdl]vh\b/, MT = /color-mix\(/i, MV = (d) => unmix(d.replace(VU, '$1vh'));
const COMPAT = [[VT, MV, '(height:1svh)'], [MT, MV, '(color:color-mix(in srgb,red,red))']];

// emit flat CSS for items under parent selectors (array) or none
function emit(items, parents) {
  let out = '';
  const decls = items.filter((x) => x.decl).map((x) => x.decl + ';').join('');
  if (decls && parents) out += parents.join(',') + '{' + decls + '}\n';
  else if (decls) out += decls; // declarations at top level of an at-rule with no selector (rare): keep
  // `scale` needs Chromium 104: older engines get the same size through transform (only they read @supports not)
  const sc = parents && items.map((x) => x.decl && /^scale\s*:\s*([^!]+?)\s*(!important)?$/i.exec(x.decl)).find(Boolean);
  if (sc) out += '@supports not (scale:1){' + parents.join(',') + '{transform:scale(' + sc[1].trim().replace(/\s+/g, ',') + ')' + (sc[2] ? ' !important' : '') + '}}\n';
  // svh/dvh/lvh need Chromium 108 and color-mix() 111: older engines (Android 12 phones, TV boxes on WebView 91-107)
  // drop those declarations, so they get a vh / plain-colour copy that only they read
  // :popover-open needs Chromium 114: an older engine drops the whole rule, so it gets a copy on the .popover-open
  // class that app-compat.js puts on an open popover there
  if (decls && parents && parents.some((p) => p.includes(":popover-open"))) out += '@supports not selector(:popover-open){' + parents.map((p) => p.replace(/:popover-open/g, '.popover-open')).join(',') + '{' + decls + '}}\n';
  if (parents) for (const [test, fix, sup] of COMPAT) { const fb = items.filter((x) => x.decl && test.test(x.decl)).map((x) => fix(x.decl) + ';').join(''); if (fb) out += '@supports not ' + sup + '{' + parents.join(',') + '{' + fb + '}}\n'; }
  for (const x of items) {
    if (x.raw) out += x.raw + '\n';
    else if (x.sel != null) out += emit(x.items, resolve(x.sel, parents));
    else if (x.at) { const body = emit(x.items, parents); if (body.trim()) out += x.at + '{\n' + body + '}\n'; }
  }
  return out;
}

export function flatten(css) { return emit(parse(css), null); }

const direct = /flatten-css\.mjs$/i.test(String(process.argv[1] || ''));
if (!direct) { /* imported: library only */ } else if (process.argv[2] === '--test') {
  const eq = (a, b) => { const n = (s) => s.replace(/\s+/g, ' ').trim(); if (n(a) !== n(b)) { console.error('FAIL\n' + a + '\n---\n' + b); process.exit(1); } };
  eq(flatten('.a{color:red;& > .b{x:1}&.on{y:2}}'), '.a{color:red;} .a > .b{x:1;} .a.on{y:2;}');
  eq(flatten('.a,.b{& .c{z:3}}'), '.a .c,.b .c{z:3;}');
  eq(flatten('.a{.c{z:3}}'), '.a .c{z:3;}');
  eq(flatten('.a{@media (max-width:5px){color:blue;& b{q:1}}}'), '@media (max-width:5px){ .a{color:blue;} .a b{q:1;} }');
  eq(flatten('@keyframes k{from{a:1}to{a:2}}.x{a:url("a;b{")}'), '@keyframes k{from{a:1}to{a:2}} .x{a:url("a;b{");}');
  eq(flatten('/*c{*/.p{a:1/* x;y */;b:2}'), '.p{a:1;b:2;}');
  eq(flatten('@media (hover:hover){.a{&:hover{c:1}}}'), '@media (hover:hover){ .a:hover{c:1;} }');
  eq(flatten('html.x body #a{& > .acts .b.b{w:1 !important}}'), 'html.x body #a > .acts .b.b{w:1 !important;}');
  eq(flatten('.m span{scale:0;color:red}.m b{scale:1 !important}'), '.m span{scale:0;color:red;} @supports not (scale:1){.m span{transform:scale(0)}} .m b{scale:1 !important;} @supports not (scale:1){.m b{transform:scale(1) !important}}');
  eq(flatten('.h{height:min(80svh,7px) !important;color:red}'), '.h{height:min(80svh,7px) !important;color:red;} @supports not (height:1svh){.h{height:min(80vh,7px) !important;}}');
  eq(flatten('.g{background:color-mix(in srgb, var(--a) 80%, transparent)}'), '.g{background:color-mix(in srgb, var(--a) 80%, transparent);} @supports not (color:color-mix(in srgb,red,red)){.g{background:var(--a);}}');
  eq(flatten('.s:popover-open{display:flex}'), '.s:popover-open{display:flex;} @supports not selector(:popover-open){.s.popover-open{display:flex;}}');
  console.log('flatten-css: all tests passed');
} else if (process.argv[2]) {
  const out = flatten(fs.readFileSync(process.argv[2], 'utf8'));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], out); else process.stdout.write(out);
}
