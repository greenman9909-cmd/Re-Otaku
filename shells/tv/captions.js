/* TV captions: source language, matched external files, then explicit automatic translation.
   Keep file times intact; never discard a failed translation batch or publish a stale result. */
(function (root) {
  "use strict";
  function language(track) {
    var code = String(track.lang || track.language || "").toLowerCase().split(/[-_]/)[0];
    return ({
      spa:"es",spl:"es",eng:"en",jpn:"ja",jp:"ja",por:"pt",pob:"pt",pb:"pt",fra:"fr",fre:"fr",deu:"de",ger:"de",ita:"it",
      vie:"vi",vn:"vi",kor:"ko",kr:"ko",tur:"tr",hin:"hi",zho:"zh",chi:"zh",cmn:"zh",zht:"zh",cn:"zh",
      tam:"ta",tel:"te",ara:"ar",pol:"pl",ind:"id",tha:"th",rus:"ru",ukr:"uk",nld:"nl",dut:"nl",ces:"cs",cze:"cs",hrv:"hr",ron:"ro",rum:"ro",hun:"hu",ell:"el",gre:"el"
    })[code] || code;
  }
  function isValidLanguageSample(cues, langCode) {
    if (langCode !== "vi" || !Array.isArray(cues) || !cues.length) return true;
    var sample = cues.slice(0, 30).map(function (c) { return c.text || ""; }).join(" ");
    // Reject mojibake / mislabelled community files lacking real Vietnamese Unicode (> U+00FF)
    return /[\u0102\u0103\u0110\u0111\u01A0\u01A1\u01AF\u01B0\u1EA0-\u1EF9]/.test(sample);
  }
  function season(title) {
    var match = String(title || "").match(/(?:season|temporada)\s*(\d{1,2})|\b(\d{1,2})(?:st|nd|rd|th)\s+season\b|\bS(\d{1,2})E\d+/i);
    return match ? Number(match[1] || match[2] || match[3]) : 0;
  }
  function batches(cues) {
    var out = [], group = [], length = 0;
    var jobs = [];
    cues.forEach(function (cue) {
      if (cue.src.length <= 1500) { jobs.push(cue); return; }
      var text = cue.src, parts = []; cue.parts = [];
      while (text.length) {
        var end = Math.min(1400,text.length), space = text.lastIndexOf(" ",end);
        if (end < text.length && space > 500) end = space;
        parts.push(text.slice(0,end)); text = text.slice(end).trim();
      }
      parts.forEach(function (part,index) { jobs.push({src:part,start:cue.start,end:cue.end,target:cue,part:index}); });
    });
    jobs.forEach(function (cue) {
      if (group.length && (group.length >= 16 || length + cue.src.length + 1 > 1400)) { out.push(group); group = []; length = 0; }
      group.push(cue); length += cue.src.length + 1;
    });
    if (group.length) out.push(group);
    return out;
  }
  function syncHitRate(refCues, targetCues, ratio, shift) {
    if (!Array.isArray(refCues) || refCues.length < 10 || !Array.isArray(targetCues) || !targetCues.length) return 1;
    var marks = Object.create(null);
    for (var i = 0; i < refCues.length; i++) {
      var b = Math.round((Number(refCues[i].start) || 0) * 2);
      for (var d = -1; d <= 1; d++) marks[b + d] = 1;
    }
    var hits = 0;
    for (var j = 0; j < targetCues.length; j++) {
      var t = (Number(targetCues[j].start) || 0) * ratio + shift;
      if (marks[Math.round(t * 2)]) hits++;
    }
    return hits / targetCues.length;
  }
  function cloneShift(cues, ratio, shift) {
    return cues.map(function (c) {
      var st = Math.max(0, (Number(c.start) || 0) * ratio + shift);
      var en = Math.max(st + 0.2, (Number(c.end) || st + 1.5) * ratio + shift);
      return { start: st, end: en, text: c.text, top: !!c.top };
    });
  }
  function verifyOrAlign(cues, refCues, duration, alignFn, isStreamNative) {
    if (!Array.isArray(cues) || !cues.length) return null;
    var hasDur = Number.isFinite(duration) && duration > 120;
    var firstStart = Number(cues[0].start) || 0;
    var lastStart = Number(cues[cues.length - 1].start) || 0;
    var durOk = !hasDur || lastStart <= duration + 25;
    // Reject truncated CD1 half-movie files on feature films (>30 min) unless stream-native
    if (!isStreamNative && hasDur && duration > 1800 && lastStart < duration * 0.55) return null;
    if (!Array.isArray(refCues) || refCues.length < 15) {
      return durOk ? cues : null;
    }
    var refLast = Number(refCues[refCues.length - 1].start) || 0;
    var spanOk = Math.abs(lastStart - refLast) <= 120;
    if (!isStreamNative && refLast > 1800 && lastStart < refLast * 0.65) return null;
    var rawRate = syncHitRate(refCues, cues, 1, 0);
    var minRaw = isStreamNative ? 0.25 : 0.40;
    if (rawRate >= minRaw && durOk) return cues;
    var fit = null;
    try {
      // Prefer o.align (rpSubs.align) which supports FPS ratio + confidence hits; fall back to Rust align
      var rpFit = typeof alignFn === "function" ? alignFn(refCues, cues) : null;
      if (rpFit && (rpFit.hits || 0) >= 5 && (Math.abs(rpFit.shift || 0) > 0.04 || Math.abs((rpFit.ratio || 1) - 1) > 0.001)) fit = rpFit;
      else fit = (root.TV_RUST && root.TV_RUST.align(refCues, cues)) || rpFit;
    } catch (e) {}
    if (fit && Number.isFinite(fit.ratio) && Number.isFinite(fit.shift) && fit.ratio >= 0.9 && fit.ratio <= 1.1) {
      var alignedRate = syncHitRate(refCues, cues, fit.ratio, fit.shift);
      var alignedLast = lastStart * fit.ratio + fit.shift;
      var minAligned = isStreamNative ? 0.25 : 0.34;
      if (alignedRate >= minAligned && (!hasDur || alignedLast <= duration + 35) && (spanOk || Math.abs(alignedLast - refLast) <= 120)) {
        return cloneShift(cues, fit.ratio, fit.shift);
      }
    }
    return null;
  }
  function start(o) {
    var stopped = false, controllers = [], delay = o.sleep || function (ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); };
    function active() { return !stopped && o.active(); }
    async function request(url, text) {
      if (!active()) throw new Error("cancelled");
      var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      if (controller) controllers.push(controller);
      var timeout = setTimeout(function () { if (controller) controller.abort(); }, 18000);
      try {
        var response = await o.fetch(url, controller ? {signal:controller.signal} : {});
        if (!response.ok) throw new Error("caption request failed");
        var body = text ? await response.text() : await response.json();
        if (!active()) throw new Error("cancelled");
        if (text && body.length > 1000000) throw new Error("caption file too large");
        return body;
      } finally { clearTimeout(timeout); if (controller) { var ci = controllers.indexOf(controller); if (ci >= 0) controllers.splice(ci, 1); } }
    }
    function file(entry) { return request(entry.url, true).then(o.parse); }
    function apply(cues, label) { if (!active() || !cues.length) return false; o.apply(cues, label); return true; }
    async function run() {
      var wantFull = String(o.language || "es").toLowerCase(), want = language({ lang: wantFull }), tracks = o.tracks || [], partial = null, t0 = Date.now();
      var lib = o.lib || (typeof rpSubs !== "undefined" ? rpSubs : null);
      var signs = function (x) { return (x.forced || /sign|song|letrero|cartel|forz|forced/i.test(x.label || "")) ? 1 : 0; };
      var mine = tracks.filter(function (t) { return language(t) === want; }).sort(function (a,b) {
        // Keep clean dialogue tracks ahead of forced/signs; never bias toward dubtitles/SDH
        var sdh = function (x) { return /\b(cc|sdh|dubtitle|closed)\b/i.test(x.label || "") ? 1 : 0; };
        return signs(a) - signs(b) || sdh(a) - sdh(b);
      });
      var english = tracks.filter(function (t) { return language(t) === "en"; }).sort(function (a, b) { return signs(a) - signs(b); });
      var isCatalogScreen = String(o.id || "").indexOf("catalog:") === 0;
      var isHentai = String(o.id || "").indexOf("hentai:") === 0;
      var refCache = null;
      async function getRefCues() {
        if (refCache !== null) return refCache;
        var reference = english[0] || mine[0];
        if (!reference) { refCache = []; return refCache; }
        try { refCache = await file(reference); } catch (e) { refCache = []; }
        return refCache;
      }
      var title = o.title || "";
      var searchLang = wantFull;
      async function findHuman() {
        var params = "anilist="+encodeURIComponent(o.id)+"&episode="+o.episode+"&season="+(o.season || season(title))+"&lang="+encodeURIComponent(searchLang)+"&title="+encodeURIComponent(title)+(o.imdbId ? "&imdb="+encodeURIComponent(o.imdbId) : "")+(o.mediaKind ? "&kind="+encodeURIComponent(o.mediaKind) : "");
        var search = await request("/api/subs/search?" + params), results = search.mapped === false && search.mirrorLookupAllowed === false ? [] : (search.results || []);
        results = results.filter(function (f) { return language(f) === want; });
        for (var k=0; k<Math.min(8,results.length) && active(); k++) {
          try {
            var cues = await file(results[k]); if (cues.length < 20 || !isValidLanguageSample(cues, want)) continue;
            var refCues = (english[0] || mine[0]) ? await getRefCues() : [];
            var synced = verifyOrAlign(cues, refCues, o.duration(), o.align, false);
            if (synced) return { cues: synced, label: results[k].name };
          } catch (e) {}
        }
        return null;
      }
      var humanP = isHentai ? null : findHuman().catch(function () { return null; });
      var nativeFallback = null;
      for (var i=0; i<mine.length && active(); i++) {
        try { var source = await file(mine[i]); if (!source.length) continue;
          var isSignsTrack = mine[i].forced || /sign|song|letrero|cartel|forz|forced/i.test(mine[i].label || "");
          var durVal = o.duration();
          if (!isSignsTrack && (source.length >= 25 || isHentai || (durVal > 0 && durVal <= 600))) {
            if (isCatalogScreen && want !== "en" && english.length > 0) {
              var ref0 = await getRefCues();
              var checked = verifyOrAlign(source, ref0, durVal, o.align, true);
              if (!checked) {
                if (!nativeFallback || source.length > nativeFallback.cues.length) nativeFallback = { cues: source, label: mine[i].label };
                continue;
              }
              return apply(checked, mine[i].label);
            }
            return apply(source, mine[i].label);
          }
          if (!partial || source.length > partial.cues.length) partial = {cues:source,label:mine[i].label};
        } catch (e) {}
      }
      if (!active()) return false;
      if (humanP) {
        // Human Spanish first, but never make the viewer wait more than ~2.5 s for it.
        var human = await Promise.race([humanP, delay(Math.max(400, 2600 - (Date.now() - t0))).then(function () { return null; })]);
        if (!active()) return false;
        if (human) return apply(human.cues, human.label);
      }
      if (nativeFallback && active()) return apply(nativeFallback.cues, nativeFallback.label);
      if (!active()) return false;
      var signsOnly = function (x) { return (x.forced || /sign|song|letrero|cartel|forz|forced/i.test(x.label || "")) ? 1 : 0; };
      var ORDER = ["en", "es", "pt", "fr", "it", "de", "tr", "ru", "id", "ar", "zh", "th", "ja", "ko", "pl", "vi", "hi"];
      var sources = tracks.filter(function (t) { return language(t) !== want && !signsOnly(t) && ORDER.indexOf(language(t)) >= 0; }).sort(function (a, b) { return signsOnly(a) - signsOnly(b) || ORDER.indexOf(language(a)) - ORDER.indexOf(language(b)); });
      var original = null, sl = "en";
      for (var si = 0; si < sources.length && si < 6 && active(); si++) { try { var got = await file(sources[si]); if (got.length >= 25) { original = got; sl = language(sources[si]); break; } } catch (e) {} }
      // Fallback: if stream has no sidecar subs (e.g. Brazil Dub / Turkish), pull English or Spanish from ReotakuSubtitles and translate live
      if (!original && !isHentai && active()) {
        for (var fi = 0; fi < 2 && !original && active(); fi++) {
          var fbLang = fi === 0 ? "en" : "es";
          if (fbLang === want) continue;
          try {
            var fbParams = "anilist="+encodeURIComponent(o.id)+"&episode="+o.episode+"&season="+(o.season || season(title))+"&lang="+fbLang+"&title="+encodeURIComponent(title)+(o.imdbId ? "&imdb="+encodeURIComponent(o.imdbId) : "")+(o.mediaKind ? "&kind="+encodeURIComponent(o.mediaKind) : "");
            var fbSearch = await request("/api/subs/search?" + fbParams);
            if (fbSearch.mapped === false && fbSearch.mirrorLookupAllowed === false) continue;
            var fbRes = (fbSearch.results || []).filter(function (f) { return language(f) === fbLang; });
            var fbDur = o.duration();
            for (var fri = 0; fri < Math.min(6, fbRes.length) && !original && active(); fri++) {
              try {
                var fbCues = await file(fbRes[fri]);
                if (!fbCues || fbCues.length < 20) continue;
                var fbLast = Number(fbCues[fbCues.length - 1].start) || 0;
                var fbDurOk = !(Number.isFinite(fbDur) && fbDur > 120) || fbLast <= fbDur + 40;
                var fbFullOk = !(Number.isFinite(fbDur) && fbDur > 1800) || fbLast >= fbDur * 0.55;
                if (fbDurOk && fbFullOk) { original = fbCues; sl = fbLang; }
              } catch (e) {}
            }
          } catch (e) {}
        }
      }
      if (!original) { if (partial) return apply(partial.cues, partial.label); throw new Error("no captions"); }
      if (want === "en" && sl === "en") return apply(original, "English");
      var translated = original.map(function (c) { return {start:c.start,end:c.end,top:c.top,src:String(c.text || "").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim(),text:""}; }).filter(function(c){return c.src;});
      var jobs = [].concat.apply([], batches(translated)), inflight = [], visible = false;
      var names = lib && lib.names ? lib.names(translated, [title].concat(o.characters || [])) : [];
      function setJob(c, text) {
        c.done = true;
        if (c.target) { c.target.parts[c.part] = text; c.target.text = c.target.parts.filter(Boolean).join(" "); }
        else c.text = text;
      }
      async function send(lines) {
        if (lib && lib.translate) {
          var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
          if (controller) controllers.push(controller);
          var timer = setTimeout(function () { if (controller) controller.abort(); }, 18000);
          try { return await lib.translate(lines, { sl: sl, to: wantFull, fetch: o.fetch, signal: controller ? controller.signal : undefined, names: names, episodeKey: o.id + ":" + o.episode }); }
          finally { clearTimeout(timer); if (controller) { var ci = controllers.indexOf(controller); if (ci >= 0) controllers.splice(ci, 1); } }
        }
        var answer = await request("/api/es?sl="+sl+"&to="+encodeURIComponent(wantFull)+"&q="+encodeURIComponent(lines.join("\n")));
        var out = answer && (answer.lines || answer.out);
        return Array.isArray(out) && out.length === lines.length ? out : null;
      }
      async function translateGroup(group) {
        if (!active() || !group.length) return 0;
        var output = null;
        for (var attempt = 0; attempt < 4 && active(); attempt++) {
          try { output = await send(group.map(function (c) { return c.src; })); break; }
          catch (e) { if (!e || !e.rate || !active()) break; await delay(Math.min(8000, 1200 * (attempt + 1))); } // back off only on 429
        }
        if (!active()) return 0;
        if (Array.isArray(output) && output.length === group.length && output.every(function (l) { return typeof l === "string" && l.trim(); })) {
          group.forEach(function (c, i) { setJob(c, output[i].trim()); });
          return group.length;
        }
        if (group.length > 1) {
          var half = Math.ceil(group.length / 2);
          var r = await Promise.all([translateGroup(group.slice(0, half)), translateGroup(group.slice(half))]);
          return r[0] + r[1];
        }
        if (visible) setJob(group[0], group[0].src);
        return 0;
      }
      function pick(from, n, wrap) {
        var out = [], i = jobs.findIndex(function (c) { return c.end >= from; }), k;
        if (i < 0) i = jobs.length;
        for (k = i; k < jobs.length && out.length < n; k++) if (!jobs[k].done && inflight.indexOf(jobs[k]) < 0) out.push(jobs[k]);
        if (!out.length && wrap) for (k = 0; k < jobs.length && out.length < n; k++) if (!jobs[k].done && inflight.indexOf(jobs[k]) < 0) out.push(jobs[k]);
        inflight.push.apply(inflight, out);
        return out;
      }
      async function lane(group) {
        try { return await translateGroup(group); }
        finally { group.forEach(function (c) { var x = inflight.indexOf(c); if (x >= 0) inflight.splice(x, 1); }); }
      }
      function repaint(group) { var t = o.now(); if (group.some(function (c) { return c.end >= t - 1 && c.start <= t + 15; }) && o.repaint) o.repaint(); }
      // Lane 0: the lines around the playhead first (first Spanish line in about a second).
      var first = await lane(pick(o.now() - 2, 10, true));
      if (!active()) return false;
      if (!first) {
        if (partial) return apply(partial.cues, partial.label);
        throw new Error("translation unavailable");
      }
      visible = apply(translated, o.autoLabel);
      if (o.repaint) o.repaint();
      // Seek preemption: a jump into untranslated lines gets an express batch right away.
      var lastNow = o.now(), watch = setInterval(function () {
        if (!active()) { clearInterval(watch); return; }
        var t = o.now(), jumped = Math.abs(t - lastNow) > 4; lastNow = t;
        if (!jumped) return;
        var c = jobs.find(function (x) { return x.end >= t; });
        if (!c || c.done || inflight.indexOf(c) >= 0) return;
        var g = pick(t - 1, 10, false);
        if (g.length) lane(g).then(function (h) { if (h && active()) repaint(g); }).catch(function () {});
      }, 300);
      // Lanes 1-3: three workers forward from the playhead, then what is left behind it.
      function left() { return jobs.some(function (c) { return !c.done; }); }
      async function worker() {
        while (active()) {
          var g = pick(o.now(), 22, true);
          if (!g.length) { if (!left()) return; await delay(120); continue; }
          var h = await lane(g);
          if (h && active()) repaint(g);
        }
      }
      try { await Promise.all([worker(), worker(), worker()]); } finally { clearInterval(watch); }
      return visible;
    }
    var promise = run().catch(function(error){if(active())o.error(error);return false;});
    return {promise:promise,cancel:function(){stopped=true;controllers.forEach(function(c){c.abort();});}};
  }
  root.TV_CAPTIONS = {start:start,language:language,season:season,batches:batches,verifyOrAlign:verifyOrAlign};
})(typeof window !== "undefined" ? window : globalThis);
