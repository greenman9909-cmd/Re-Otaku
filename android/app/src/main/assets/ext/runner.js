/* Runs inside each source's sandbox page, before the source's own code.
   fetch goes through the app (declared websites only); everything else that could reach the network is removed.
   The helpers mirror what Seanime sources expect (fetch with text()/json() usable with or without await,
   LoadDoc returning a cheerio-style $, $store, $sleep, $getUserPreference), re-implemented here. */
(function () {
  var P = {}, n = 0;
  // a value that works both directly (r.text().trim()) and with await / .then
  function both(v) {
    if (v === null || typeof v !== "object") {
      if (typeof v !== "string") return v;
      var s = new String(v); Object.defineProperty(s, "then", { value: function (ok) { ok(String(s)); }, configurable: true }); return s;
    }
    Object.defineProperty(v, "then", { value: function (ok) { delete v.then; ok(v); }, configurable: true, writable: true });
    return v;
  }
  window.fetch = function (u, o) {
    o = o || {};
    var body = o.body == null ? null : typeof o.body === "string" ? o.body : JSON.stringify(o.body);
    return new Promise(function (ok, no) {
      var i = ++n; P[i] = [ok, no];
      __H.fetch(i, JSON.stringify({ url: String((u && u.url) || u), method: String(o.method || "GET").toUpperCase(), headers: o.headers || {}, body: body }));
    });
  };
  window.__res = function (i, ok, s) {
    var p = P[i]; delete P[i]; if (!p) return;
    if (!ok) return p[1](new Error(s));
    var r = JSON.parse(s), h = {};
    for (var k in r.headers) h[k] = r.headers[k];
    Object.defineProperty(h, "get", { value: function (k) { return r.headers[String(k).toLowerCase()] || null; } });
    p[0]({
      status: r.status, statusText: String(r.status), ok: r.status >= 200 && r.status < 300, url: r.url, redirected: false,
      headers: h, rawHeaders: h, contentType: r.headers["content-type"] || "", contentLength: (r.body || "").length,
      text: function () { return both(r.body); },
      json: function () { var v = JSON.parse(r.body); return both(v); }
    });
  };

  /* ---------- LoadDoc: a small cheerio-like selection over the browser's own HTML parser ---------- */
  function Sel(nodes) { this.nodes = nodes.filter(Boolean); this.length = this.nodes.length; for (var i = 0; i < this.length; i++) this[i] = this.nodes[i]; }
  var S = Sel.prototype;
  function wrap(x) { return x instanceof Sel ? x : new Sel(x == null ? [] : x.nodeType ? [x] : Array.prototype.slice.call(x)); }
  S.find = function (q) { var out = []; this.nodes.forEach(function (n) { if (n.querySelectorAll) out.push.apply(out, n.querySelectorAll(q)); }); return new Sel(out.filter(function (v, i, a) { return a.indexOf(v) === i; })); };
  S.children = function (q) { var out = []; this.nodes.forEach(function (n) { Array.prototype.forEach.call(n.children || [], function (c) { if (!q || c.matches(q)) out.push(c); }); }); return new Sel(out); };
  S.parent = function () { return new Sel(this.nodes.map(function (n) { return n.parentElement; })); };
  S.closest = function (q) { return new Sel(this.nodes.map(function (n) { return n.closest ? n.closest(q) : null; })); };
  S.next = function () { return new Sel(this.nodes.map(function (n) { return n.nextElementSibling; })); };
  S.prev = function () { return new Sel(this.nodes.map(function (n) { return n.previousElementSibling; })); };
  S.siblings = function () { var out = []; this.nodes.forEach(function (n) { Array.prototype.forEach.call((n.parentElement || {}).children || [], function (c) { if (c !== n) out.push(c); }); }); return new Sel(out); };
  S.first = function () { return new Sel(this.nodes.slice(0, 1)); };
  S.last = function () { return new Sel(this.nodes.slice(-1)); };
  S.eq = function (i) { return new Sel([this.nodes[i < 0 ? this.length + i : i]]); };
  S.get = function (i) { return i == null ? this.nodes.slice() : this.nodes[i]; };
  S.toArray = function () { return this.nodes.slice(); };
  S.filter = function (f) { return new Sel(this.nodes.filter(function (n, i) { return typeof f === "string" ? n.matches && n.matches(f) : f.call(n, i, wrap(n)); })); };
  S.not = function (q) { return new Sel(this.nodes.filter(function (n) { return !(n.matches && n.matches(q)); })); };
  S.is = function (q) { return this.nodes.some(function (n) { return n.matches && n.matches(q); }); };
  S.has = function (q) { return new Sel(this.nodes.filter(function (n) { return n.querySelector && n.querySelector(q); })); };
  S.each = function (f) { for (var i = 0; i < this.length; i++) if (f.call(this.nodes[i], i, wrap(this.nodes[i])) === false) break; return this; };
  S.map = function (f) { var out = []; for (var i = 0; i < this.length; i++) { var v = f.call(this.nodes[i], i, wrap(this.nodes[i])); if (v != null) out.push(v); } var r = new Sel([]); r.vals = out; r.get = function (i) { return i == null ? out.slice() : out[i]; }; r.toArray = function () { return out.slice(); }; r.length = out.length; return r; };
  S.text = function () { return this.nodes.map(function (n) { return n.textContent || ""; }).join(""); };
  S.html = function () { return this.nodes[0] ? this.nodes[0].innerHTML : null; };
  S.outerHtml = function () { return this.nodes[0] ? this.nodes[0].outerHTML : null; };
  S.attr = function (k) { var n = this.nodes[0]; return n && n.getAttribute ? (n.getAttribute(k) == null ? undefined : n.getAttribute(k)) : undefined; };
  S.attrs = function () { var n = this.nodes[0], o = {}; if (n && n.attributes) for (var i = 0; i < n.attributes.length; i++) o[n.attributes[i].name] = n.attributes[i].value; return o; };
  S.data = function (k) { var n = this.nodes[0]; if (!n || !n.dataset) return undefined; return k == null ? Object.assign({}, n.dataset) : n.getAttribute("data-" + k) == null ? undefined : n.getAttribute("data-" + k); };
  S.hasClass = function (c) { return this.nodes.some(function (n) { return n.classList && n.classList.contains(c); }); };
  S.val = function () { var n = this.nodes[0]; return n ? n.value : undefined; };
  window.LoadDoc = function (h) {
    var doc = new DOMParser().parseFromString(String(h), "text/html");
    var $ = function (q, ctx) { if (q instanceof Sel) return q; if (q && q.nodeType) return wrap(q); if (ctx) return wrap(ctx).find(q); return new Sel(Array.prototype.slice.call(doc.querySelectorAll(q))); };
    $.root = function () { return wrap(doc.documentElement); };
    $.html = function () { return doc.documentElement.outerHTML; };
    $.text = function () { return doc.body ? doc.body.textContent : ""; };
    $.document = doc;
    return $;
  };

  /* ---------- small helpers sources use ---------- */
  var store = {};
  window.$store = {
    get: function (k) { return store[k]; }, set: function (k, v) { store[k] = v; }, has: function (k) { return k in store; },
    getOrSet: function (k, f) { if (!(k in store)) store[k] = typeof f === "function" ? f() : f; return store[k]; },
    remove: function (k) { delete store[k]; }, reset: function () { store = {}; }, values: function () { return Object.keys(store).map(function (k) { return store[k]; }); }, getAll: function () { return Object.assign({}, store); }
  };
  window.$sleep = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  window.__prefs = window.__prefs || {};
  window.$getUserPreference = function (k) { return window.__prefs[k]; };
  window.__isOffline__ = false;
  window.$toString = function (v) { return typeof v === "string" ? v : JSON.stringify(v); };

  ["XMLHttpRequest", "WebSocket", "EventSource", "Worker", "SharedWorker", "RTCPeerConnection", "importScripts"].forEach(function (k) { try { window[k] = undefined; } catch (e) {} });
  try { navigator.sendBeacon = function () { return false; }; } catch (e) {}

  window.__call = function (cb, m, a) {
    Promise.resolve().then(function () {
      if (window.__perr) throw new Error(window.__perr);
      var p = window.__P; if (!p || typeof p[m] !== "function") throw new Error("the source has no " + m);
      return p[m].apply(p, a);
    }).then(function (v) { if (v && typeof v === "object" && "then" in v) { try { delete v.then; } catch (e) {} } __H.done(cb, true, JSON.stringify(v === undefined ? null : v)); },
      function (e) { __H.done(cb, false, String((e && e.message) || e)); });
  };
})();
