/* Runs before every other script. Android 12 and older (stock WebView 91-115) and many TV boxes lack these APIs;
   one missing function made every subtitle and metadata request throw before it was sent. Native versions win. */
(function () {
  var A = window.AbortSignal, C = window.AbortController;
  if (A && C && typeof A.timeout !== "function") A.timeout = function (ms) {
    var c = new C(); setTimeout(function () { try { c.abort(new DOMException("signal timed out", "TimeoutError")); } catch (e) { c.abort(); } }, ms); return c.signal;
  };
  if (A && C && typeof A.any !== "function") A.any = function (list) {
    var c = new C(), done = function () { if (!c.signal.aborted) c.abort(); };
    for (var i = 0; i < list.length; i++) { if (list[i].aborted) { done(); break; } list[i].addEventListener("abort", done, { once: true }); }
    return c.signal;
  };
  var def = function (o, k, f) { if (!o[k]) Object.defineProperty(o, k, { value: f, writable: true, configurable: true }); };
  def(Array.prototype, "findLast", function (f, t) { for (var i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return this[i]; });
  def(Array.prototype, "findLastIndex", function (f, t) { for (var i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return i; return -1; });
  def(Array.prototype, "at", function (n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return this[n]; });
  def(String.prototype, "at", function (n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return this.charAt(n) || undefined; });
  def(Object, "hasOwn", function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
  // Popover API (Chromium 114). Without it a [popover] sheet sat open inside the page and `matches(":popover-open")`
  // threw, so the sheet could neither open nor close. Open state is the .popover-open class; the CSS build copies
  // every :popover-open rule onto that class for these engines (tools/flatten-css.mjs).
  if (!HTMLElement.prototype.hasOwnProperty("popover")) (function () {
    var css = document.createElement("style");
    css.textContent = "[popover]:not(.popover-open){display:none!important}[popover].popover-open{z-index:2147483000}";
    (document.head || document.documentElement).appendChild(css);
    var fix = function (s) { return typeof s === "string" ? s.replace(/:popover-open/g, ".popover-open") : s; };
    ["matches", "closest", "querySelector", "querySelectorAll"].forEach(function (k) {
      [Element.prototype, Document.prototype, DocumentFragment.prototype].forEach(function (p) {
        var f = p[k]; if (f && !f.__pop) { var g = function (s) { return f.call(this, fix(s)); }; g.__pop = 1; p[k] = g; }
      });
    });
    var open = function (el) { return el.classList.contains("popover-open"); };
    var fire = function (el, a, b) { try { var e = new Event("toggle"); e.oldState = a; e.newState = b; el.dispatchEvent(e); } catch (x) {} };
    var hide = function (el) { if (!open(el)) return; el.classList.remove("popover-open"); fire(el, "open", "closed"); };
    var show = function (el) {
      if (open(el)) return;
      if (el.getAttribute("popover") !== "manual") document.querySelectorAll("[popover].popover-open").forEach(function (o) { if (o !== el && o.getAttribute("popover") !== "manual" && !o.contains(el)) hide(o); });
      el.classList.add("popover-open"); fire(el, "closed", "open");
    };
    def(HTMLElement.prototype, "showPopover", function () { show(this); });
    def(HTMLElement.prototype, "hidePopover", function () { hide(this); });
    def(HTMLElement.prototype, "togglePopover", function (force) { var want = force === undefined ? !open(this) : !!force; want ? show(this) : hide(this); return want; });
    Object.defineProperty(HTMLElement.prototype, "popover", { configurable: true, get: function () { return this.getAttribute("popover"); }, set: function (v) { v == null ? this.removeAttribute("popover") : this.setAttribute("popover", v); } });
    // popovertarget buttons, light dismiss (outside press, Escape) for "auto" popovers
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[popovertarget]"); if (!b) return;
      var el = document.getElementById(b.getAttribute("popovertarget")); if (!el) return;
      var act = b.getAttribute("popovertargetaction") || "toggle";
      act === "hide" ? hide(el) : act === "show" ? show(el) : (open(el) ? hide(el) : show(el));
    });
    document.addEventListener("pointerdown", function (e) {
      document.querySelectorAll("[popover].popover-open").forEach(function (o) {
        if (o.getAttribute("popover") === "manual" || o.contains(e.target)) return;
        var t = e.target.closest && e.target.closest("[popovertarget],[aria-controls]");
        if (t && (t.getAttribute("popovertarget") === o.id || t.getAttribute("aria-controls") === o.id)) return;
        hide(o);
      });
    }, true);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") document.querySelectorAll("[popover].popover-open").forEach(function (o) { if (o.getAttribute("popover") !== "manual") hide(o); }); });
  })();
  if (!window.requestIdleCallback) { window.requestIdleCallback = function (f) { return setTimeout(function () { f({ didTimeout: false, timeRemaining: function () { return 8; } }); }, 1); }; window.cancelIdleCallback = clearTimeout; }
})();
