/* RE:OTAKU TV Rust WASM Media Engine — loads compiled reotaku_subtitle_sync.wasm for O(log n)
   subtitle interval lookup, sub-ms ReotakuSubtitles alignment, and rendition selection with zero GC pressure. */
(function (root) {
  "use strict";
  var engine = {
    ready: false,
    wasm: null,
    error: "",
    createTimeline: function (cues) {
      var list = Array.isArray(cues) ? cues : [];
      var w = engine.wasm;
      if (w && w.reserve && w.index_cues && w.active_cues && w.active_cue_ids && list.length > 0 && list.length <= 12000) {
        try {
          var ptr = w.reserve(list.length * 2);
          if (ptr) {
            var view = new Float64Array(w.memory.buffer, ptr, list.length * 2);
            for (var i = 0; i < list.length; i++) {
              view[i * 2] = Number(list[i].start) || 0;
              view[i * 2 + 1] = Number(list[i].end) || 0;
            }
            var handle = w.index_cues();
            if (handle) {
              var released = false;
              return {
                rust: true,
                at: function (timeSec) {
                  if (released || !engine.wasm) return [];
                  var count = w.active_cues(handle, timeSec);
                  if (!count) return [];
                  var idsPtr = w.active_cue_ids(handle);
                  var ids = new Uint32Array(w.memory.buffer, idsPtr, count);
                  var out = [];
                  for (var j = 0; j < count; j++) {
                    var c = list[ids[j]];
                    if (c) out.push(c);
                  }
                  return out;
                },
                release: function () {
                  if (!released) {
                    released = true;
                    try { w.release_cues(handle); } catch (e) {}
                  }
                }
              };
            }
          }
        } catch (e) {}
      }
      // Clean JS binary-search fallback with prefix maxEnd so long overlapping cues never drop
      var maxEnd = new Float64Array(list.length);
      var mx = -1;
      for (var mi = 0; mi < list.length; mi++) {
        var ev = Number(list[mi].end) || 0;
        if (ev > mx) mx = ev;
        maxEnd[mi] = mx;
      }
      return {
        rust: false,
        at: function (timeSec) {
          var lo = 0, hi = list.length;
          while (lo < hi) {
            var mid = (lo + hi) >> 1;
            if (list[mid].start <= timeSec) lo = mid + 1;
            else hi = mid;
          }
          var out = [];
          for (var k = lo - 1; k >= 0 && maxEnd[k] >= timeSec; k--) {
            if (list[k].end >= timeSec) out.unshift(list[k]);
          }
          return out;
        },
        release: function () {}
      };
    },
    align: function (refCues, targetCues) {
      var w = engine.wasm;
      if (!w || !w.reserve || !w.align || !Array.isArray(refCues) || !Array.isArray(targetCues)) return null;
      var nRef = Math.min(refCues.length, 4000), nTar = Math.min(targetCues.length, 4000);
      if (nRef < 10 || !nTar) return null;
      try {
        var ptr = w.reserve(nRef + nTar);
        if (!ptr) return null;
        var buf = new Float64Array(w.memory.buffer, ptr, nRef + nTar);
        for (var i = 0; i < nRef; i++) buf[i] = Number(refCues[i].start) || 0;
        for (var j = 0; j < nTar; j++) buf[nRef + j] = Number(targetCues[j].start) || 0;
        var shift = w.align(nRef);
        return Number.isFinite(shift) ? { ratio: 1, shift: shift } : null;
      } catch (e) { return null; }
    },
    selectRendition: function (heights, cap) {
      var w = engine.wasm;
      if (!w || !w.reserve || !w.select_rendition || !Array.isArray(heights) || !heights.length) return -1;
      try {
        var ptr = w.reserve(heights.length);
        if (!ptr) return -1;
        var buf = new Float64Array(w.memory.buffer, ptr, heights.length);
        for (var i = 0; i < heights.length; i++) buf[i] = Number(heights[i]) || 0;
        return w.select_rendition(Number(cap) || 2160);
      } catch (e) { return -1; }
    }
  };
  root.TV_RUST = engine;

  if (typeof WebAssembly === "object" && typeof fetch === "function") {
    var wasmUrl = "/tv/subtitle-sync.wasm";
    fetch(wasmUrl).then(function (r) {
      if (!r.ok) throw new Error("wasm " + r.status);
      return r.arrayBuffer();
    }).then(function (bytes) {
      return WebAssembly.instantiate(bytes, {});
    }).then(function (res) {
      engine.wasm = res.instance.exports;
      engine.ready = true;
    }).catch(function (err) {
      engine.error = String(err && err.message || err || "wasm");
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
