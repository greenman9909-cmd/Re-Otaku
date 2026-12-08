/* RE:OTAKU search, shared by the phone and the television (plain ES5: old WebViews).
   The catalogues match exact spellings only. This keeps the most watched series with all their names, so short names (AOT),
   Spanish names and misspellings ("one pice") find them too, and every list is put in one sensible order. */
(function () {
  "use strict";
  var KEY = "rpFindIndex2", index = null, loading = null;
  function norm(s) { s = String(s || "").toLowerCase(); if (s.normalize) s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); return s.replace(/×/g, "x").replace(/[^a-z0-9぀-ヿ一-鿿]+/g, " ").replace(/^\s+|\s+$/g, ""); }
  function tight(s) { return s.replace(/ /g, ""); }
  // edits between two words; swapped neighbours count once
  function edits(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1; var p = [], q = [], pp, i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { q = [i]; var low = i; for (j = 1; j <= b.length; j++) { var c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1; q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + c); if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], pp[j - 2] + 1); if (q[j] < low) low = q[j]; } if (low > max) return max + 1; pp = p; p = q; }
    return p[b.length];
  }
  // 0 = no match; higher is better
  function one(q, name) {
    var n = norm(name); if (!n) return 0; var tq = tight(q), tn = tight(n);
    if (n === q || tn === tq) return 100; if (n.indexOf(q + " ") === 0) return 92; if (tn.indexOf(tq) === 0) return 88; if ((" " + n).indexOf(" " + q) >= 0) return 80;
    var qw = q.split(" "), nw = n.split(" "), hit = 0, soft = 0, i, j;
    for (i = 0; i < qw.length; i++) { var w = qw[i], best = 0; for (j = 0; j < nw.length; j++) { var m = nw[j]; if (m === w) { best = 1; break; } if (w.length > 1 && m.indexOf(w) === 0) best = Math.max(best, 0.9); else if (w.length > 3) { var lim = w.length > 6 ? 2 : 1; if (edits(w, m, lim) <= lim) best = Math.max(best, 0.7); else if (m.length > w.length && edits(w, m.slice(0, w.length), 1) <= 1) best = Math.max(best, 0.62); } } if (best >= 0.9) hit++; else if (best) soft++; }
    if (hit === qw.length) return 72; if (hit + soft === qw.length) return 58 + hit * 2; if (tn.indexOf(tq) >= 0 && tq.length > 3) return 55;
    if (tq.length > 4) { var lim2 = tq.length > 9 ? 3 : tq.length > 6 ? 2 : 1; if (edits(tq, tn, lim2) <= lim2) return 56; if (tn.length > tq.length && edits(tq, tn.slice(0, tq.length), lim2) <= lim2) return 50; }
    return qw.length > 2 && hit + soft >= qw.length - 1 && hit > 0 ? 40 : 0;
  }
  function fame(p) { return Math.max(0, Math.min(20, (Math.log((p || 0) + 1) - 7) * 3)); }
  function score(q, names) { var b = 0, i, s; for (i = 0; i < names.length; i++) { s = one(q, names[i]); if (i > 1 && s) s -= 3; if (s > b) b = s; } return b; }
  // al(query, variables, key) → Promise of data
  function load(al) {
    if (index) return Promise.resolve(index); if (loading) return loading;
    try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && Date.now() - o.t < 6048e5) { index = o.x; return Promise.resolve(index); } } catch (e) {}
    var q = function (p, sort) { return "query{Page(page:" + p + ",perPage:50){media(type:ANIME,isAdult:false,sort:" + sort + "){id popularity title{romaji english} synonyms}}}"; }, jobs = [], i;
    var get = function (p, sort) { return al(q(p, sort), {}, "rpf:" + p + sort).then(function (d) { return d.Page.media; }, function () { return []; }); };
    for (i = 1; i <= 8; i++) jobs.push(get(i, "POPULARITY_DESC")); jobs.push(get(1, "TRENDING_DESC"));
    loading = Promise.all(jobs).then(function (l) { var seen = {}, x = []; [].concat.apply([], l).forEach(function (m) { if (seen[m.id]) return; seen[m.id] = 1; x.push([m.id, m.popularity || 0, [m.title.english || "", m.title.romaji || ""].concat((m.synonyms || []).filter(function (s) { return s && s.length < 60; }).slice(0, 8))]); }); loading = null; if (x.length > 100) { index = x; try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), x: x })); } catch (e) {} } return x; });
    return loading;
  }
  // ids of well-known series that match, best first. extra: {id: localized name}
  function match(text, extra, max) { var q = norm(text); if (q.length < 2 || !index) return []; return index.map(function (m) { var s = score(q, m[2]), e = extra && extra[m[0]]; if (e) s = Math.max(s, one(q, e)); return [m[0], s + (s ? Math.min(7, Math.log(m[1] + 1) / 2.2) : 0)]; }).filter(function (m) { return m[1] > 44; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, max || 14).map(function (m) { return m[0]; }); }
  // the same order for every list. get(x) → {id, names, pop}
  function rank(text, xs, get) { var q = norm(text), by = {}; (index || []).forEach(function (m) { by[m[0]] = m; }); return xs.map(function (x, i) { var g = get(x), k = by[g.id], names = g.names.filter(Boolean); if (k) names = names.concat(k[2]); return { x: x, s: score(q, names) + fame(g.pop || (k && k[1])) - i * 0.15 }; }).sort(function (a, b) { return b.s - a.s; }).map(function (r) { return r.x; }); }
  window.rpFind = { load: load, match: match, rank: rank, norm: norm, score: score };
})();
