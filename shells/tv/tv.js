/* RE:OTAKU TV. One small file for old WebViews (no optional chaining, no modules). The remote arrives as tvKey() from Android;
   the DOM is never measured: every position comes from indexes. Rows and cards exist only near the focus. */
(function () {
  "use strict";
  // async/await without the keywords: old TV-box WebViews (before Chrome 55) refuse a whole file over one `async`
  function tvCo(gen) {
    return function () {
      var it = gen.apply(this, arguments);
      return new Promise(function (resolve, reject) {
        function step(fn, arg) {
          var r;
          try { r = it[fn](arg); } catch (e) { reject(e); return; }
          if (r.done) { resolve(r.value); return; }
          Promise.resolve(r.value).then(function (v) { step("next", v); }, function (e) { step("throw", e); });
        }
        step("next");
      });
    };
  }
  var root = document.documentElement, view = document.getElementById("view"), rail = document.getElementById("rail"), bgEl = document.getElementById("bg");
  function calcU() {
    var w = window.innerWidth || screen.width || 1920;
    var h = window.innerHeight || screen.height || 1080;
    return Math.min(w / 1920, h / 1080);
  }
  var U = calcU(); // aspect-locked design units → css px (1920×1080 reference)
  root.style.fontSize = (U * 10).toFixed(4) + "px";
  var LANGS = ["es", "en", "ja", "pt", "fr", "it", "de", "ko", "tr", "hi", "vi", "zh"];
  var LANGN = ["Español", "English", "日本語", "Português (Brasil)", "Français", "Italiano", "Deutsch", "한국어", "Türkçe", "हिन्दी", "Tiếng Việt", "中文"];
  // Subtitle languages: Spain and Latin American Spanish are separate choices (LANGS stays the 12 UI languages).
  var SUBLANGS = ["es", "es-419"].concat(LANGS.slice(1)), SUBLANGN = ["Español (España)", "Español (Latino)"].concat(LANGN.slice(1));
  function subLangName(c) { var i = SUBLANGS.indexOf(c); return i >= 0 ? SUBLANGN[i] : (LANGN[LANGS.indexOf(c)] || c); }
  var store = { get: function (k, d) { try { var v = localStorage.getItem("yoru:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem("yoru:" + k, JSON.stringify(v)); } catch (e) {} } };
  var cfg = store.get("tv", {}); function opt(k, d) { return cfg[k] === undefined ? d : cfg[k]; } function setOpt(k, v) { cfg[k] = v; store.set("tv", cfg); }
  var sys = (navigator.language || "es").slice(0, 2), lang = opt("ui", "es");
  function T(s) {
    if (lang === "es") return s;
    var ext = window.TV_I18N_EXT && window.TV_I18N_EXT[s];
    if (ext && ext[lang]) return ext[lang];
    var r = window.TV_I18N && window.TV_I18N[s];
    var i = LANGS.indexOf(lang);
    if (i > 0 && i < 7 && r && r[i - 1]) return r[i - 1];
    if (r && r[0] && i >= 7) return r[0];
    return s;
  }
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function el(cls, html) { var d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html; return d; }
  function clamp(n, a, b) { return n < a ? a : n > b ? b : n; }
  var P = { play: "M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z", pause: "M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z", plus: "M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z", check: "M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z", search: "M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z", gear: "M128,76a52,52,0,1,0,52,52A52.06,52.06,0,0,0,128,76Zm0,80a28,28,0,1,1,28-28A28,28,0,0,1,128,156Zm113.86-49.57A12,12,0,0,0,236,98.34L208.21,82.49l-.11-31.31a12,12,0,0,0-4.25-9.12,116,116,0,0,0-38-21.41,12,12,0,0,0-9.68.89L128,37.27,99.83,21.53a12,12,0,0,0-9.7-.9,116.06,116.06,0,0,0-38,21.47,12,12,0,0,0-4.24,9.1l-.14,31.34L20,98.35a12,12,0,0,0-5.85,8.11,110.7,110.7,0,0,0,0,43.11A12,12,0,0,0,20,157.66l27.82,15.85.11,31.31a12,12,0,0,0,4.25,9.12,116,116,0,0,0,38,21.41,12,12,0,0,0,9.68-.89L128,218.73l28.14,15.74a12,12,0,0,0,9.7.9,116.06,116.06,0,0,0,38-21.47,12,12,0,0,0,4.24-9.1l.14-31.34,27.81-15.81a12,12,0,0,0,5.85-8.11A110.7,110.7,0,0,0,241.86,106.43Zm-22.63,33.18-26.88,15.28a11.94,11.94,0,0,0-4.55,4.59c-.54,1-1.11,1.93-1.7,2.88a12,12,0,0,0-1.83,6.31L184.13,199a91.83,91.83,0,0,1-21.07,11.87l-27.15-15.19a12,12,0,0,0-5.86-1.53h-.29c-1.14,0-2.3,0-3.44,0a12.08,12.08,0,0,0-6.14,1.51L93,210.82A92.27,92.27,0,0,1,71.88,199l-.11-30.24a12,12,0,0,0-1.83-6.32c-.58-.94-1.16-1.91-1.7-2.88A11.92,11.92,0,0,0,63.7,155L36.8,139.63a86.53,86.53,0,0,1,0-23.24l26.88-15.28a12,12,0,0,0,4.55-4.58c.54-1,1.11-1.94,1.7-2.89a12,12,0,0,0,1.83-6.31L71.87,57A91.83,91.83,0,0,1,92.94,45.17l27.15,15.19a11.92,11.92,0,0,0,6.15,1.52c1.14,0,2.3,0,3.44,0a12.08,12.08,0,0,0,6.14-1.51L163,45.18A92.27,92.27,0,0,1,184.12,57l.11,30.24a12,12,0,0,0,1.83,6.32c.58.94,1.16,1.91,1.7,2.88A11.92,11.92,0,0,0,192.3,101l26.9,15.33A86.53,86.53,0,0,1,219.23,139.61Z", list: "M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z", back10: "M228,128a100,100,0,0,1-98.66,100H128a99.39,99.39,0,0,1-68.62-27.29,12,12,0,0,1,16.48-17.45,76,76,0,1,0-1.57-109c-.13.13-.25.25-.39.37L54.89,92H72a12,12,0,0,1,0,24H24a12,12,0,0,1-12-12V56a12,12,0,0,1,24,0V76.72L57.48,57.06A100,100,0,0,1,228,128Z", fwd10: "M244,56v48a12,12,0,0,1-12,12H184a12,12,0,1,1,0-24H201.1l-19-17.38c-.13-.12-.26-.24-.38-.37A76,76,0,1,0,127,204h1a75.53,75.53,0,0,0,52.15-20.72,12,12,0,0,1,16.49,17.45A99.45,99.45,0,0,1,128,228h-1.37A100,100,0,1,1,198.51,57.06L220,76.72V56a12,12,0,0,1,24,0Z", next: "M208,40V216a8,8,0,0,1-16,0V146.77L72.43,221.55A15.95,15.95,0,0,1,48,208.12V47.88A15.95,15.95,0,0,1,72.43,34.45L192,109.23V40a8,8,0,0,1,16,0Z", cc: "M224,44H32A20,20,0,0,0,12,64V192a20,20,0,0,0,20,20H224a20,20,0,0,0,20-20V64A20,20,0,0,0,224,44Zm-4,144H36V68H220ZM52,128a44,44,0,0,1,66-38.11,12,12,0,0,1-12,20.78,20,20,0,1,0,0,34.66,12,12,0,1,1,12,20.77A44,44,0,0,1,52,128Zm80,0a44,44,0,0,1,66-38.11,12,12,0,0,1-12,20.78,20,20,0,1,0,0,34.66,12,12,0,1,1,12,20.77A44,44,0,0,1,132,128Z", hd: "M180,68H156a12,12,0,0,0-12,12v96a12,12,0,0,0,12,12h24a60,60,0,0,0,0-120Zm0,96H168V92h12a36,36,0,0,1,0,72Zm-76,12V140H56v36a12,12,0,0,1-24,0V80a12,12,0,0,1,24,0v36h48V80a12,12,0,0,1,24,0v96a12,12,0,0,1-24,0ZM20,44A12,12,0,0,1,32,32H224a12,12,0,0,1,0,24H32A12,12,0,0,1,20,44ZM236,212a12,12,0,0,1-12,12H32a12,12,0,0,1,0-24H224A12,12,0,0,1,236,212Z", eps: "M28,64A12,12,0,0,1,40,52H216a12,12,0,0,1,0,24H40A12,12,0,0,1,28,64Zm104,52H40a12,12,0,0,0,0,24h92a12,12,0,0,0,0-24Zm0,64H40a12,12,0,0,0,0,24h92a12,12,0,0,0,0-24Zm120-20a12,12,0,0,1-5.64,10.18l-64,40A12,12,0,0,1,164,200V120a12,12,0,0,1,18.36-10.18l64,40A12,12,0,0,1,252,160Zm-34.64,0L188,141.65v36.7Z", info: "M108,84a16,16,0,1,1,16,16A16,16,0,0,1,108,84Zm128,44A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Zm-72,36.68V132a20,20,0,0,0-20-20,12,12,0,0,0-4,23.32V168a20,20,0,0,0,20,20,12,12,0,0,0,4-23.32Z", back: "M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z", mic: "M128,180a52.06,52.06,0,0,0,52-52V64A52,52,0,0,0,76,64v64A52.06,52.06,0,0,0,128,180ZM100,64a28,28,0,0,1,56,0v64a28,28,0,0,1-56,0Zm40,155.22V240a12,12,0,0,1-24,0V219.22A92.14,92.14,0,0,1,36,128a12,12,0,0,1,24,0,68,68,0,0,0,136,0,12,12,0,0,1,24,0A92.14,92.14,0,0,1,140,219.22Z" }; // Phosphor Icons, MIT
  P.home = "M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z";
  P.spark = "M128,20C135,86,170,121,236,128C170,135,135,170,128,236C121,170,86,135,20,128C86,121,121,86,128,20Z";
  P.grid = "M56,36h48a20,20,0,0,1,20,20v48a20,20,0,0,1-20,20H56a20,20,0,0,1-20-20V56A20,20,0,0,1,56,36ZM152,36h48a20,20,0,0,1,20,20v48a20,20,0,0,1-20,20H152a20,20,0,0,1-20-20V56A20,20,0,0,1,152,36ZM56,132h48a20,20,0,0,1,20,20v48a20,20,0,0,1-20,20H56a20,20,0,0,1-20-20V152A20,20,0,0,1,56,132ZM152,132h48a20,20,0,0,1,20,20v48a20,20,0,0,1-20,20H152a20,20,0,0,1-20-20V152A20,20,0,0,1,152,132Z";
  P.film = "M44,40H212a20,20,0,0,1,20,20V196a20,20,0,0,1-20,20H44a20,20,0,0,1-20-20V60A20,20,0,0,1,44,40ZM44,62v26h26V62ZM44,115v26h26V115ZM44,168v26h26V168ZM186,62v26h26V62ZM186,115v26h26V115ZM186,168v26h26V168ZM90,62V194h76V62Z";
  P.skipi = "M28,60l84,68-84,68ZM132,60l84,68-84,68Z";
  P.compass = "M128,24a104,104,0,1,0,104,104A104.11,104.11,0,0,0,128,24Zm0,184a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,208ZM172.42,83.58,148,148l-64.42,24.42L108,108Z";
  P.bolt = "M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17Z";
  P.books = "M231.65,194.55,198.46,36.75a16,16,0,0,0-19-12.39L132.65,34.42a16.08,16.08,0,0,0-12.3,19l33.19,157.8A16,16,0,0,0,169.16,224a16.25,16.25,0,0,0,3.38-.36l46.81-10.06A16.09,16.09,0,0,0,231.65,194.55ZM104,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32Z";
  P.cal = "M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM48,48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48ZM208,208H48V96H208Z";
  P.tv = "M216,64H147.31l34.35-34.34a8,8,0,1,0-11.32-11.32L128,60.69,85.66,18.34A8,8,0,0,0,74.34,29.66L108.69,64H40A16,16,0,0,0,24,80V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm0,136H40V80H216Z";
  P.plug = "M237.66,77.66,203.31,112l18.35,18.34a8,8,0,0,1-11.32,11.32L198,129.31l-47.06,47.06a48,48,0,0,1-67.88,0l-3.4-3.4-45.32,45.32a8,8,0,0,1-11.32-11.32L68.34,161.66l-3.4-3.4a48,48,0,0,1,0-67.88L112,43.31,99.66,31A8,8,0,0,1,111,19.66L129.31,38l34.35-34.35A8,8,0,0,1,175,15L140.69,49.31l51.31,51.31L226.34,66.34a8,8,0,0,1,11.32,11.32Z";
  P.stats = "M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z";
  P.user = "M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z";
  var EO = { film: 1, compass: 1 };
  function svg(n) { return '<svg viewBox="0 0 256 256" fill="currentColor"' + (EO[n] ? ' fill-rule="evenodd"' : "") + '><path d="' + (P[n] || P.info) + '"/></svg>'; }

  /* ---------- Android ---------- */
  var native = window.ReotakuNative || null;
  function post(o) { if (native) native.postMessage(JSON.stringify(o)); }
  var info = { weak: false, sdk: 30 };
  function lite() { var m = opt("perf", "auto"); return m === "lite" || (m === "auto" && (info.weak || !!opt("autoLite", 0))); }
  // calm: no glass blur (solid tinted panels instead), only on very old WebViews or a set the watchdog below caught stuttering; every other TV keeps the full glass look (owner, 3 Dec 2026)
  function calm() { var m = opt("perf", "auto"); if (m === "full") return false; var wv = +((/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1] || 999); return lite() || wv < 90 || !!opt("autoCalm", 0); }
  /* ---------- crisp inline SVG language / country flags (zero network, 4K sharp) ---------- */
  function flagSvg(raw) {
    var k = String(raw || "").toLowerCase().trim();
    if (!k || /^(und|unk|unknown|track\s*\d*|audio\s*\d*|original|default|stereo|surround|aac|ac3|eac3|opus|flac|pcm|dts)$/i.test(k)) {
      k = "";
    } else if (/(^|[-_\s])(es-419|es-la|es-mx|mx)($|[-_\s])|latino|latam/.test(k)) k = "mx";
    else if (/(^|[-_\s])(es-es|es|spa)($|[-_\s])|castellano|español|espanol|spanish/.test(k)) k = "es";
    else if (/(^|[-_\s])(pt-br|pt|por|pob|br)($|[-_\s])|brasil|brazil|dublado|portugu/.test(k)) k = "br";
    else if (/(^|[-_\s])(ja|jpn|jp)($|[-_\s])|japan|nihon|日本語/.test(k)) k = "jp";
    else if (/(^|[-_\s])(en|eng|us|gb|uk)($|[-_\s])|english|ingl[eé]s/.test(k)) k = "us";
    else if (/(^|[-_\s])(fr|fre|fra)($|[-_\s])|french|fran[cç]/.test(k)) k = "fr";
    else if (/(^|[-_\s])(de|ger|deu)($|[-_\s])|german|deutsch|alem[aá]n/.test(k)) k = "de";
    else if (/(^|[-_\s])(it|ita)($|[-_\s])|italian/.test(k)) k = "it";
    else if (/(^|[-_\s])(hi|hin|in)($|[-_\s])|hindi|हिन्दी/.test(k)) k = "in";
    else if (/(^|[-_\s])(ko|kor|kr)($|[-_\s])|korean|corean|한국/.test(k)) k = "kr";
    else if (/(^|[-_\s])(tr|tur)($|[-_\s])|turk|t[uü]rk/.test(k)) k = "tr";
    else if (/(^|[-_\s])(vi|vie|vn)($|[-_\s])|viet|ti[eế]ng\s*vi[eệ]t/.test(k)) k = "vn";
    else if (/(^|[-_\s])(zh|chi|zho|cmn|zht|zhs|cn)($|[-_\s])|chin|mandarin|cantonese|中文/.test(k)) k = "cn";
    else if (/(^|[-_\s])(ru|rus)($|[-_\s])|russ|ruso/.test(k)) k = "ru";
    else if (/(^|[-_\s])(ar|ara|sa)($|[-_\s])|arab|[aá]rabe/.test(k)) k = "sa";
    else if (/(^|[-_\s])(pl|pol)($|[-_\s])|polish|polaco|polski/.test(k)) k = "pl";
    else if (/(^|[-_\s])(id|ind)($|[-_\s])|indon/.test(k)) k = "id";
    else k = "";
    var m = {
      jp: '<rect width="28" height="20" fill="#fff"/><circle cx="14" cy="10" r="5.2" fill="#bc002d"/>',
      us: '<rect width="28" height="20" fill="#b22234"/><path d="M0 3h28M0 7h28M0 11h28M0 15h28M0 19h28" stroke="#fff" stroke-width="1.8"/><rect width="12" height="10.5" fill="#3c3b6e"/>',
      fr: '<rect width="9.4" height="20" fill="#002395"/><rect x="9.3" width="9.4" height="20" fill="#fff"/><rect x="18.6" width="9.4" height="20" fill="#ed2939"/>',
      mx: '<rect width="9.4" height="20" fill="#006847"/><rect x="9.3" width="9.4" height="20" fill="#fff"/><rect x="18.6" width="9.4" height="20" fill="#ce1126"/><circle cx="14" cy="10" r="2.1" fill="#8b5a2b"/>',
      es: '<rect width="28" height="20" fill="#aa151b"/><rect y="5" width="28" height="10" fill="#f1bf00"/><rect x="6" y="7.2" width="3.2" height="5.4" rx=".8" fill="#aa151b"/>',
      br: '<rect width="28" height="20" fill="#009c3b"/><polygon points="14,2.4 25,10 14,17.6 3,10" fill="#ffdf00"/><circle cx="14" cy="10" r="4" fill="#002776"/><path d="M10.4 9.6q3.6-1.2 7.2 1.2" stroke="#fff" stroke-width="1" fill="none"/>',
      "in": '<rect width="28" height="6.7" fill="#ff9933"/><rect y="6.6" width="28" height="6.8" fill="#fff"/><rect y="13.3" width="28" height="6.7" fill="#138808"/><circle cx="14" cy="10" r="2.3" fill="none" stroke="#000080" stroke-width="1"/>',
      de: '<rect width="28" height="6.7" fill="#111"/><rect y="6.6" width="28" height="6.8" fill="#dd0000"/><rect y="13.3" width="28" height="6.7" fill="#ffce00"/>',
      it: '<rect width="9.4" height="20" fill="#009246"/><rect x="9.3" width="9.4" height="20" fill="#fff"/><rect x="18.6" width="9.4" height="20" fill="#ce2b37"/>',
      kr: '<rect width="28" height="20" fill="#fff"/><path d="M14 5a5 5 0 0 1 0 10 2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 0 0-5z" fill="#cd2e3a"/><path d="M14 15a5 5 0 0 1 0-10 2.5 2.5 0 0 1 0 5 2.5 2.5 0 0 0 0 5z" fill="#0047a0"/>',
      tr: '<rect width="28" height="20" fill="#e30a17"/><circle cx="11.5" cy="10" r="4.6" fill="#fff"/><circle cx="13" cy="10" r="3.6" fill="#e30a17"/><circle cx="17.5" cy="10" r="1.4" fill="#fff"/>',
      vn: '<rect width="28" height="20" fill="#da251d"/><polygon points="14,4.2 15.6,8.8 20.5,8.8 16.5,11.6 18,16.2 14,13.4 10,16.2 11.5,11.6 7.5,8.8 12.4,8.8" fill="#ffff00"/>',
      cn: '<rect width="28" height="20" fill="#de2910"/><polygon points="6.5,3.5 7.5,6.5 10.5,6.5 8,8.3 9,11.3 6.5,9.5 4,11.3 5,8.3 2.5,6.5 5.5,6.5" fill="#ffde00"/>',
      ru: '<rect width="28" height="6.7" fill="#fff"/><rect y="6.6" width="28" height="6.8" fill="#0039a6"/><rect y="13.3" width="28" height="6.7" fill="#d52b1e"/>',
      sa: '<rect width="28" height="20" fill="#006c35"/><rect x="6" y="13.5" width="16" height="1.5" fill="#fff"/><rect x="7" y="7" width="14" height="3.5" rx="1" fill="#fff"/>',
      pl: '<rect width="28" height="10" fill="#fff"/><rect y="10" width="28" height="10" fill="#dc143c"/>',
      id: '<rect width="28" height="10" fill="#ce1126"/><rect y="10" width="28" height="10" fill="#fff"/>'
    };
    var body = m[k];
    if (!body) return '<span class="fl-ic"><svg viewBox="0 0 28 20"><rect width="28" height="20" fill="#222a3a"/><circle cx="14" cy="10" r="5.5" fill="none" stroke="#9ec5ff" stroke-width="1.6"/></svg></span>';
    return '<span class="fl-ic"><svg viewBox="0 0 28 20">' + body + "</svg></span>";
  }
  function cleanAudioName(lbl, code) {
    var s = String(lbl || "").replace(/\s*\[[^\]]+\]\s*/g, " ").replace(/\s*\([^)]*rip[^)]*\)/gi, "").replace(/\s+/g, " ").trim();
    if (!s || s.toLowerCase() === String(code || "").toLowerCase()) {
      var c = String(code || "").toLowerCase();
      if (/es-419|es-la|es-mx/.test(c)) return "Español Latino";
      if (/es-es/.test(c)) return T("Español (España)");
      if (/pt-br/.test(c)) return "Português (Brasil)";
      var base = c.slice(0, 2);
      try { var dn = new Intl.DisplayNames([lang], { type: "language" }).of(base === "jp" ? "ja" : base === "sp" ? "es" : c); if (dn) return dn.charAt(0).toUpperCase() + dn.slice(1); } catch (e) {}
      return s || code || T("Audio");
    }
    return s;
  }
  if (!opt("tv403", 0)) { setOpt("tv403", 1); setOpt("statsHud", false); }
  if (!opt("tv405", 0)) { setOpt("tv405", 1); if (opt("layout", "") === "cinema" || !opt("layout", "")) setOpt("layout", "top"); }
  function hardsubOn() { return opt("hardsub", true) !== false; }
  try { if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 24px "Asap Condensed"'), document.fonts.load('italic 700 24px "Asap Condensed"')]).then(function () { var c = document.querySelectorAll("canvas"); for (var i = 0; i < c.length; i++) c[i]._sig = ""; if (cur && cur.frame) cur.frame(); }).catch(function () {}); } catch (e) {}
  function hsStyleSig() {
    return [opt("size", 1), opt("ol", 1), opt("box", false) ? 1 : 0, opt("sf", 0), opt("sc", 0), opt("sw", 1), opt("sp", 0), lite() ? 1 : 0].join(":");
  }
  function paintHardsubCanvas(cv, bottomTexts, topTexts, opts) {
    if (!cv) return;
    opts = opts || {};
    var wCss = opts.w || window.innerWidth || 1920, hCss = opts.h || window.innerHeight || 1080;
    // Cap canvas backing store at 1080p (max 1920x1080) so 4K TVs never stall GPU with 33MB full-frame clears
    var rawDpr = Math.min(window.devicePixelRatio || 1, lite() ? 1.0 : 1.5);
    var dpr = Math.min(rawDpr, 1920 / Math.max(1, wCss), 1080 / Math.max(1, hCss));
    if (dpr < 0.75) dpr = Math.min(rawDpr, 1.0);
    var cw = Math.max(1, Math.round(wCss * dpr)), ch = Math.max(1, Math.round(hCss * dpr));
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; cv._sig = ""; }
    var vw = opts.vw || 16, vh = opts.vh || 9;
    var uiOpen = opts.uiOpen ? 1 : 0;
    var forceBox = opts.forceBox ? 1 : 0;
    var botStr = bottomTexts.join("\u001e"), topStr = topTexts.join("\u001e");
    var sig = cw + "x" + ch + "|" + vw + "x" + vh + "|" + uiOpen + "|" + forceBox + "|" + hsStyleSig() + "|" + botStr + "|" + topStr;
    if (cv._sig === sig) return;
    cv._sig = sig;
    var ctx = cv._ctx || (cv._ctx = cv.getContext("2d"));
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);
    if (!bottomTexts.length && !topTexts.length) return;
    var scale = Math.min(cw / vw, ch / vh);
    var rw = vw * scale, rh = vh * scale, rx = (cw - rw) / 2, ry = (ch - rh) / 2;
    var sizeScales = [0.84, 1.0, 1.22, 1.46];
    var sizeScale = sizeScales[opt("size", 1)] || 1.0;
    var weights = ["500", "700", "800"];
    var weight = weights[opt("sw", 1)] || "700";
    var colors = ["#ffffff", "#ffe46b", "#7ce8ff", "#7bf5a5"];
    var col = colors[opt("sc", 0)] || "#ffffff";
    var fonts = [
      '"Asap Condensed", "Noto Sans", "Geist", Roboto, system-ui, sans-serif',
      '"Trebuchet MS", "Noto Sans", Roboto, sans-serif',
      'Georgia, "Noto Serif", serif',
      '"Noto Sans", "Geist", Roboto, sans-serif'
    ];
    var fontFam = fonts[opt("sf", 0)] || fonts[0];
    var smallCaps = opt("sf", 0) === 3;
    var outlineMults = [0.13, 0.185, 0.24];
    var olMult = outlineMults[opt("ol", 1)] || 0.185;
    var posShifts = [0, 0.08, 0.16];
    var posShift = posShifts[opt("sp", 0)] || 0;
    var drawBox = !!opt("box", false) || !!forceBox;

    var fontPx = Math.max(16 * dpr, Math.round(rh * 0.048 * sizeScale));
    var lineH = Math.round(fontPx * 1.32);
    var maxW = Math.max(160, rw * 0.86);
    var baseFont = weight + " " + fontPx + "px " + fontFam;
    var italicFont = "italic " + weight + " " + fontPx + "px " + fontFam;
    ctx.font = baseFont;
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.miterLimit = 2;

    var wrap = function (rawLines, fromTop) {
      var out = [];
      for (var r = 0; r < rawLines.length; r++) {
        var raw = String(rawLines[r] || "");
        var isItalic = /<i\b/i.test(raw);
        var clean = raw.replace(/<[^>]+>/g, "").trim();
        if (!clean) continue;
        if (smallCaps) clean = clean.toUpperCase();
        ctx.font = isItalic ? italicFont : baseFont;
        var paras = clean.split(/\r?\n/);
        for (var p = 0; p < paras.length; p++) {
          var words = paras[p].trim().split(/\s+/).filter(Boolean);
          var line = "";
          var pushBroken = function (word) { // a token wider than the line (CJK runs, URLs) is cut by characters
            var chunk = "", chars = Array.from ? Array.from(word) : word.split("");
            for (var ci = 0; ci < chars.length; ci++) {
              if (chunk && ctx.measureText(chunk + chars[ci]).width > maxW) { out.push({ text: chunk, italic: isItalic }); chunk = ""; }
              chunk += chars[ci];
            }
            return chunk;
          };
          for (var wi = 0; wi < words.length; wi++) {
            var test = line ? line + " " + words[wi] : words[wi];
            if (line && ctx.measureText(test).width > maxW) { out.push({ text: line, italic: isItalic }); line = words[wi]; }
            else line = test;
            if (ctx.measureText(line).width > maxW) line = pushBroken(line);
          }
          if (line) out.push({ text: line, italic: isItalic });
        }
      }
      return fromTop ? out.slice(0, 4) : out.slice(-4);
    };

    var drawBlock = function (lines, anchorY, fromTop) {
      if (!lines.length) return;
      ctx.textBaseline = fromTop ? "top" : "bottom";
      var cx = rx + rw / 2;
      var outlineW = Math.max(3.5 * dpr, Math.round(fontPx * olMult));
      var dropY = Math.max(1.5, fontPx * 0.055);
      for (var i = 0; i < lines.length; i++) {
        var ln = lines[i], txt = ln.text;
        var y = fromTop ? (anchorY + i * lineH) : (anchorY - (lines.length - 1 - i) * lineH);
        ctx.font = ln.italic ? italicFont : baseFont;
        try { ctx.direction = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(txt) ? "rtl" : "ltr"; } catch (e) {}
        if (drawBox) {
          var tw = ctx.measureText(txt).width;
          var padX = Math.round(fontPx * 0.42), padY = Math.round(fontPx * 0.14);
          var by = fromTop ? y - padY : y - fontPx - padY;
          ctx.fillStyle = forceBox ? "rgba(0, 0, 0, 0.92)" : "rgba(9, 11, 16, 0.80)";
          ctx.fillRect(cx - tw / 2 - padX, by, tw + padX * 2, fontPx + padY * 2);
        } else {
          // Crisp offset shadow pass with shadowBlur=0 avoids expensive GPU Gaussian blur per cue
          ctx.lineWidth = outlineW;
          ctx.strokeStyle = "rgba(0, 0, 0, 0.82)";
          ctx.strokeText(txt, cx, y + dropY);
          ctx.lineWidth = outlineW;
          ctx.strokeStyle = "#000000";
          ctx.strokeText(txt, cx, y);
        }
        ctx.fillStyle = col;
        ctx.fillText(txt, cx, y);
      }
    };

    var bottomAnchor = ry + rh * (0.935 - posShift);
    if (uiOpen) {
      var safeY = ch - Math.round(ch * 0.37);
      bottomAnchor = Math.min(bottomAnchor, Math.max(ry + rh * 0.48, safeY));
    }
    drawBlock(wrap(bottomTexts, false), bottomAnchor, false);
    drawBlock(wrap(topTexts, true), ry + rh * 0.055, true);
  }
  function paintPerf() { if (rail) rail.lg = ""; root.classList.toggle("lite", lite()); root.classList.toggle("calm", calm()); root.className = root.className.replace(/\bs[0-3]\b/g, "").trim() + " s" + opt("size", 1); root.classList.toggle("sbox", !!opt("box", false)); root.classList.toggle("nozoom", !opt("zoom", false)); root.className = root.className.replace(/\bs[wpfco]\d\b/g, "").trim() + " sw" + opt("sw", 1) + " sp" + opt("sp", 0) + " sf" + opt("sf", 0) + " sc" + opt("sc", 0) + " so" + opt("ol", 1); if (cur && cur.refreshHardsub) cur.refreshHardsub(); }
  if (native) native.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.type === "tvInfo") { info = m; paintPerf(); if (cur && cur.deviceReady) cur.deviceReady(); } else if (m.type === "ext") extReply(m); else if (m.type === "update") updAsk(m); else if (m.type === "updateState") updState(m); else if (m.type && m.type.indexOf("tv") === 0) { if (m.type === "tvVideoOut") videoOutChanged(m); if (cur && cur.native) cur.native(m); } };
  function fitName(f) { return f === "cover" ? T("Rellenar") : f === "fill" ? T("Estirar") : T("Ajustar"); }
  function voutName() { var p = info.videoOut || "auto"; return p === "compat" || p === "compat-auto" ? T("Compatibilidad (proyector)") : p === "direct" ? T("Directa (HDR)") : T("Automática") + (info.compatOut ? " · " + T("Compatibilidad (proyector)") : ""); }
  function videoOutChanged(m) {
    if (m.auto) { info.videoOut = "compat-auto"; info.compatOut = true; toast("No llegaba imagen: se activó la salida compatible."); return; }
    if (m.pref) info.videoOut = m.pref;
    info.compatOut = m.mode === "compat";
  }

  /* ---------- data ---------- */
  var API = "https://ani.pm/api/partner/v1", mem = {};
  function sourceBusy(e) { return /^(429|503)$/.test(String(e && e.message)); }
  function json(url, o, ms) {
    var c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, ms || 15000);
    var q = o || {}; if (c) q.signal = c.signal;
    return fetch(url, q).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (txt) {
          var err = new Error(String(r.status));
          err.status = r.status;
          try {
            var body = JSON.parse(txt);
            if (body && typeof body === "object") {
              err.code = body.code || body.error || "";
              err.detail = body.message || body.reason || "";
              err.notAired = !!(body.notAired || err.code === "NOT_AIRED" || /not[_\s-]?aired/i.test(String(err.code) + " " + String(err.detail)));
              err.nextAiringAt = Number(body.nextAiringAt) || 0;
              err.nextAiringEpisode = Number(body.nextAiringEpisode) || 0;
            }
          } catch (x) {}
          throw err;
        }, function () { var err = new Error(String(r.status)); err.status = r.status; throw err; });
      }
      return r.json();
    }).then(function (value) { clearTimeout(t); return value; }, function (e) { clearTimeout(t); throw e; });
  }
  function kept(k, age) { try { var x = JSON.parse(localStorage.getItem("tvc:" + k) || "null"); return x && Date.now() - x.t < age ? x.v : null; } catch (e) { return null; } }
  var keepWrites = 0, keepSweepAt = 0;
  function keep(k, v) {
    try {
      localStorage.setItem("tvc:" + k, JSON.stringify({ t: Date.now(), v: v }));
      var now = Date.now();
      if (++keepWrites < 18 && now - keepSweepAt < 30000) return;
      keepWrites = 0; keepSweepAt = now;
      var ks = [];
      for (var i = 0; i < localStorage.length; i++) { var kn = localStorage.key(i); if (kn && kn.indexOf("tvc:") === 0) ks.push(kn); }
      if (ks.length > 90) {
        ks.map(function (kn) { try { return [kn, JSON.parse(localStorage.getItem(kn) || "{}").t || 0]; } catch (e) { return [kn, 0]; } })
          .sort(function (a, b) { return a[1] - b[1]; })
          .slice(0, ks.length - 75)
          .forEach(function (pair) { localStorage.removeItem(pair[0]); });
      }
    } catch (e) {
      try { Object.keys(localStorage).forEach(function (x) { if (x.indexOf("tvc:") === 0) localStorage.removeItem(x); }); } catch (f) {}
    }
  }
  function al(query, vars, key, age) {
    var old = key && kept(key, age || 6 * 36e5); if (old) return Promise.resolve(old);
    if (key && mem[key]) return mem[key];
    var go = function (n) { return json("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ query: query, variables: vars || {} }) }).then(function (j) { if (j.errors) throw new Error("al"); if (key) keep(key, j.data); return j.data; }, function (e) { if (n < 2) return new Promise(function (r) { setTimeout(r, 1500 * (n + 1)); }).then(function () { return go(n + 1); }); var stale = key && kept(key, 30 * 864e5); if (stale) return stale; throw e; }); };
    var p = go(0); if (key) { mem[key] = p; p.then(function () { delete mem[key]; }, function () { delete mem[key]; }); } return p;
  }
  var F = "id idMal title{romaji english} coverImage{large extraLarge color} bannerImage format episodes season seasonYear averageScore genres status description(asHtml:false) nextAiringEpisode{episode airingAt}";
  var G = { Action: "Acción", Adventure: "Aventura", Comedy: "Comedia", Drama: "Drama", Fantasy: "Fantasía", Horror: "Terror", Mystery: "Misterio", Romance: "Romance", "Sci-Fi": "Ciencia ficción", "Slice of Life": "Vida cotidiana", Sports: "Deportes", Supernatural: "Sobrenatural", Thriller: "Suspense", Psychological: "Psicológico", Music: "Música", Mecha: "Mecha", "Mahou Shoujo": "Chicas mágicas" };
  var FM = { TV: "Serie", TV_SHORT: "Corto", MOVIE: "Película", SPECIAL: "Especial", OVA: "OVA", ONA: "ONA" };
  var names = store.get("tvnames", {}), asked = {};
  // TMDB files sequels and split cours under one show: "Bleach" for every part of Thousand-Year Blood War. Such a broader
  // parent name (or its synopsis, or its backdrop on a sibling card) must never stand in for the entry's own.
  function rawTitleOf(m) {
    if (!m) return "";
    if (typeof m.title === "string") return m.title;
    return (m.title && (m.title.english || m.title.romaji)) || "";
  }
  function broad(m, n) { var c = function (t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, ""); }, t = c(rawTitleOf(m)), p = c(n); return !!p && t.length > p.length + 3 && t.indexOf(p) === 0; }
  function nameOf(m) { if (!m) return ""; var own = rawTitleOf(m), pick = nameOf0(m); return own && broad(m, pick) ? own : pick; }
  function nameOf0(m) { if (!m) return ""; var es = lang === "es" && names[m.id]; if (es && m.title && typeof m.title === "object") { var t = (m.title.english || "") + " " + (m.title.romaji || ""), s = t.match(/Season (\d+)|(\d+)(?:st|nd|rd|th) Season/i); s = s && (s[1] || s[2]); if (s && !/\d/.test(es)) es += " · T" + s; } return es || names[lang + m.id] || m.name || rawTitleOf(m) || ""; }
  function item(m) { return { id: m.id, mal: m.idMal, title: m.title, name: "", poster: m.coverImage.large, big: m.coverImage.extraLarge, color: m.coverImage.color, banner: m.bannerImage, format: m.format, eps: m.episodes, year: m.seasonYear, season: m.season, score: m.averageScore, genres: m.genres || [], status: m.status, desc: String(m.description || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\(Source:[\s\S]*/i, "").replace(/\s+/g, " ").trim(), next: m.nextAiringEpisode }; }
  function rename(l) { if (!l || !l.rows) return; l.rows.forEach(function (r) { if (!r.el || !r.cards || r.k === "g" || (r.o && r.o.render)) return; for (var k in r.cards) { var c = r.cards[k], x = r.items[k]; if (!c || !x) continue; var n = nameOf(x), t = c.querySelector(".tt"); if (t && t.firstChild && t.firstChild.nodeType === 3 && t.firstChild.nodeValue !== n) t.firstChild.nodeValue = n; var b = c.querySelector(".pt:not(.lgo) > b, .im > b"); if (b && !b.firstElementChild && b.textContent !== n) b.textContent = n; } }); }
  function askNames(xs, done) { if (lang !== "es") return; var need = xs.map(function (x) { return x.id; }).filter(function (i) { return /^\d+$/.test(String(i)) && !(i in names) && !asked[i]; }).slice(0, 24); if (!need.length) return; need.forEach(function (i) { asked[i] = 1; }); json("/api/es-titles?ids=" + need.join(",")).then(function (j) { var t = j.titles || {}; Object.keys(t).forEach(function (k) { var v = t[k]; v = typeof v === "string" ? v : v && (v.title || v.t); if (v) names[k] = v; }); need.forEach(function (i) { delete asked[i]; }); store.set("tvnames", names); if (done) done(); }, function () { need.forEach(function (i) { delete asked[i]; }); }); }
  /* ---------- unified multi-source adapters (REOTAKU 4K Movies/TV, Turkish, 18+ Hentai) ---------- */
  function srcKind(id) {
    var s = String(id == null ? "" : id);
    if (s.indexOf("catalog:") === 0) return "catalog";
    if (s.indexOf("turkish:") === 0) return "turkish";
    if (s.indexOf("hentai:") === 0) return "hentai";
    return "anime";
  }
  function isAdultId(id) { return srcKind(id) === "hentai"; }
  function proxyImg(u) { if (!u) return ""; return /^https?:\/\//i.test(u) && u.indexOf("/api/") !== 0 ? "/api/img?u=" + encodeURIComponent(u) : u; }
  function catalogItem(raw, kind) {
    if (!raw || raw.id == null) return null;
    var nk = (kind === "tv" || kind === "series" || raw.mediaType === "tv" || raw.type === "tv" || raw.type === "series") ? "tv" : "movie";
    var id = "catalog:" + nk + ":" + raw.id;
    var sc = raw.rating != null && isFinite(+raw.rating) ? Math.round(+raw.rating * 10) : 0;
    var b = raw.backdrop ? proxyImg(raw.backdrop) : "";
    var p = raw.poster ? proxyImg(raw.poster) : b;
    var lg = raw.logo ? proxyImg(raw.logo) : "";
    var is4k = kind === "4k" || !!raw.has4k;
    return {
      id: id, catalogId: String(raw.id), catalogKind: nk, mediaKind: nk === "tv" ? "series" : "movie",
      title: { english: String(raw.title || ""), romaji: String(raw.title || "") },
      name: String(raw.title || ""),
      poster: p, big: p, banner: b || p, backdrop: b || p, logo: lg,
      format: nk === "tv" ? "TV" : "MOVIE",
      year: raw.year ? +raw.year : null, score: sc,
      genres: Array.isArray(raw.genres) ? raw.genres : [],
      desc: String(raw.overview || raw.synopsis || "").trim(),
      badge: is4k ? "4K UHD" : (nk === "tv" ? "TV" : ""),
      badgeCls: is4k ? "uhd" : "",
      has4k: is4k
    };
  }
  var catalogMem = {};
  function catalogBrowse(type, page, opts) {
    opts = opts || {};
    var p = Math.max(0, (page || 1) - 1);
    var qs = "type=" + encodeURIComponent(type || "movie") + "&page=" + p + "&limit=" + (opts.limit || 24);
    if (opts.q) qs += "&q=" + encodeURIComponent(opts.q);
    if (opts.genre) qs += "&genre=" + encodeURIComponent(opts.genre);
    if (opts.sort) qs += "&sort=" + encodeURIComponent(opts.sort);
    if (catalogMem[qs]) return catalogMem[qs];
    return (catalogMem[qs] = json("/api/reotaku-media/browse?" + qs, null, 15000).then(function (d) {
      return (d.items || []).map(function (r) {
        var mk = (type === "4k" || type === "all") ? (r.mediaType === "tv" ? "tv" : "movie") : type;
        var it = catalogItem(r, mk);
        if (it && type === "4k") { it.has4k = true; it.badge = "4K UHD"; it.badgeCls = "uhd"; }
        return it;
      }).filter(Boolean);
    }, function (e) { delete catalogMem[qs]; throw e; }));
  }
  function trItem(raw, isEp) {
    if (!raw || !raw.slug) return null;
    var slug = isEp ? (raw.seriesSlug || String(raw.slug).replace(/-episode-\d+.*$/i, "")) : raw.slug;
    var p = raw.poster || "";
    return {
      id: "turkish:" + slug, trSlug: slug, mediaKind: "series",
      title: { english: String(raw.title || slug), romaji: String(raw.title || slug) },
      name: String(raw.title || slug),
      poster: p, big: p, banner: p, backdrop: p,
      format: "TV", year: raw.year ? +raw.year : null, score: 0,
      genres: Array.isArray(raw.genres) ? raw.genres : ["Drama"],
      desc: String(raw.description || "").trim(),
      ep: isEp && raw.episode ? +raw.episode : 0,
      badge: isEp && raw.episode ? "E" + raw.episode : "TR",
      badgeCls: "tr"
    };
  }
  function trBrowse(tabName, page, genre, q) {
    var qs = "tab=" + encodeURIComponent(tabName || "series") + "&page=" + Math.max(1, page || 1);
    if (genre) qs += "&genre=" + encodeURIComponent(genre);
    if (q) qs += "&q=" + encodeURIComponent(q);
    return json("/api/reotaku-series/browse?" + qs, null, 15000).then(function (d) {
      var isEp = tabName === "episodes";
      return (d.items || []).map(function (r) { return trItem(r, isEp); }).filter(Boolean);
    });
  }
  function hItem(raw) {
    if (!raw || !raw.slug) return null;
    var p = raw.poster || "", b = raw.backdrop || p;
    return {
      id: "hentai:" + raw.slug, hSlug: raw.slug, mediaKind: "hentai", adult: true,
      title: { english: String(raw.title || raw.slug), romaji: String(raw.title || raw.slug) },
      name: String(raw.title || raw.slug),
      poster: p, big: p, banner: b, backdrop: b,
      format: "18+", year: raw.year ? +raw.year : null, score: 0,
      genres: Array.isArray(raw.genres) ? raw.genres : ["18+"],
      desc: String(raw.synopsis || "").trim(),
      badge: "18+", badgeCls: "ad18"
    };
  }
  function hBrowse(page, q) {
    var u = q ? "/api/reotaku-private/search?q=" + encodeURIComponent(q) : "/api/reotaku-private/browse?page=" + Math.max(1, page || 1);
    return json(u, null, 18000).then(function (d) { return (d.items || []).map(hItem).filter(Boolean); });
  }
  var hentaiVerified = false;

  var artMem = {}, catalogArtQ = [], catalogArtBusy = 0;
  function pumpCatalogArt() {
    while (catalogArtBusy < 4 && catalogArtQ.length) {
      var job = catalogArtQ.shift();
      catalogArtBusy++;
      job(function () { catalogArtBusy--; pumpCatalogArt(); });
    }
  }
  function catalogArt(x) {
    var parts = String(x.id || "").split(":"), ck = parts[1] === "tv" ? "tv" : "movie", cid = parts[2] || x.catalogId;
    var base = { b: x.backdrop || x.banner || x.poster || "", l: x.logo || "", s: x.desc || "", n: x.name || "", tmdb: +cid || 0, kind: ck };
    if (!cid || x.logo) return Promise.resolve(base);
    var mk = "catalog:" + x.id;
    if (artMem[mk]) return artMem[mk];
    var old = kept("catalogart8:" + x.id, 7 * 864e5);
    if (old) {
      if (old.l) x.logo = old.l;
      if (old.b && !x.backdrop) x.backdrop = x.banner = old.b;
      return (artMem[mk] = Promise.resolve({ b: old.b || base.b, l: old.l || "", s: old.s || base.s, n: old.n || base.n, tmdb: +cid || 0, kind: ck }));
    }
    var epUrl = ck === "movie" ? "/api/reotaku-media/movie?id=" + encodeURIComponent(cid) : "/api/reotaku-media/show?id=" + encodeURIComponent(cid) + "&lite=1";
    var fullUrl = ck === "movie" ? epUrl : "/api/reotaku-media/show?id=" + encodeURIComponent(cid);
    var hitDet = catalogDetailCache[fullUrl] || catalogDetailCache[epUrl];
    if (hitDet && Date.now() - hitDet.at < 600000 && hitDet.d) {
      var rd = hitDet.d;
      var v0 = { b: rd.backdrop ? proxyImg(rd.backdrop) : base.b, l: rd.logo ? proxyImg(rd.logo) : "", s: String(rd.overview || base.s || "").trim(), n: rd.title || base.n, tmdb: +cid || 0, kind: ck };
      if (v0.l) x.logo = v0.l;
      if (v0.b) x.backdrop = x.banner = v0.b;
      keep("catalogart8:" + x.id, v0);
      return (artMem[mk] = Promise.resolve(v0));
    }
    return (artMem[mk] = new Promise(function (resolve) {
      catalogArtQ.push(function (done) {
        json(epUrl, null, 14000).then(function (rd) {
          if (rd && !rd.error) {
            catalogDetailCache[epUrl] = { at: Date.now(), d: rd };
            var v = { b: rd.backdrop ? proxyImg(rd.backdrop) : base.b, l: rd.logo ? proxyImg(rd.logo) : "", s: String(rd.overview || base.s || "").trim(), n: rd.title || base.n, tmdb: +cid || 0, kind: ck };
            if (v.l) x.logo = v.l;
            if (v.b) x.backdrop = x.banner = v.b;
            keep("catalogart8:" + x.id, v);
            done(); resolve(v);
          } else {
            delete artMem[mk]; done(); resolve(base);
          }
        }, function () {
          delete artMem[mk]; done(); resolve(base);
        });
      });
      pumpCatalogArt();
    }));
  }
  function art(x) {
    if (!x) return Promise.resolve({ b: "", l: "", s: "", n: "" });
    if (x.isSaga) return Promise.resolve({ b: x.backdrop || x.banner || x.poster || "", l: x.logo || "", s: x.desc || "", n: x.name || "", tmdb: 0, kind: "saga" });
    var sk = srcKind(x.id);
    if (sk === "catalog") return catalogArt(x);
    if (sk !== "anime") {
      return Promise.resolve({ b: x.backdrop || x.banner || x.poster || "", l: x.logo || "", s: x.desc || "", n: x.name || "", tmdb: 0, kind: x.catalogKind || "tv" });
    }
    var mk = lang + x.id; if (artMem[mk]) return artMem[mk]; var old = kept("art6:" + lang + x.id, 7 * 864e5) || kept("artx6:" + lang + x.id, 3 * 36e5); if (old) return (artMem[mk] = Promise.resolve(old));
    return (artMem[mk] = raw(x).then(function (v) {
      if ((v.b && v.l) || v.err) return v;
      return al("query($id:Int){Media(id:$id){relations{edges{relationType(version:2) node{id type format title{romaji english}}}}}}", { id: x.id }, "rel:" + x.id, 7 * 864e5).then(function (d) {
        var e = d.Media.relations.edges.filter(function (r) { return r.node.type === "ANIME" && /PREQUEL|PARENT|SOURCE|ALTERNATIVE/.test(r.relationType); }).sort(function (a, b) { return (a.relationType === "PARENT" ? 0 : a.relationType === "PREQUEL" ? 1 : 2) - (b.relationType === "PARENT" ? 0 : b.relationType === "PREQUEL" ? 1 : 2); })[0]; if (!e) return v;
        return raw({ id: e.node.id, title: e.node.title }).then(function (w) { return { b: v.b || w.b, l: v.l || w.l, s: v.s, n: v.n, tmdb: v.tmdb || w.tmdb, kind: v.tmdb ? v.kind : w.kind }; });
      }, function () { return v; });
    }).then(function (v) { if (v.err) delete artMem[mk]; else if (v.b || v.l || v.s) keep((v.b && v.l ? "art6:" : "artx6:") + mk, v); return v; }, function (e) { delete artMem[mk]; throw e; }));
  }
  var rawMem = {}; function raw(x) { var rk = lang + x.id; return rawMem[rk] || (rawMem[rk] = art0(x).then(function (v) { if (v.err) delete rawMem[rk]; return v; })); } // TMDB's own answer, without waiting for anything else
  function sameName(n, x) { var c = function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, ""); }, a = c(n); return [x.title && x.title.english, x.title && x.title.romaji, x.name].some(function (t) { t = c(t); return t && a && (t.indexOf(a) >= 0 || a.indexOf(t) >= 0); }); }
  function ref(x) { return raw(x).then(function (a) { return a.tmdb ? a : art(x); }); } // which TMDB show this is, or the one its first season belongs to
  function art0(x, again) { return json("/api/art?id=" + "000".slice(0, again || 0) + x.id + "&artwork=art-6&lang=" + lang + "&title=" + encodeURIComponent((x.title && (x.title.english || x.title.romaji)) || x.name || "") + "&romaji=" + encodeURIComponent((x.title && x.title.romaji) || "") + (x.year ? "&year=" + x.year : "") + (x.format ? "&format=" + x.format : "") + (again ? "&r=" + again : ""), null, 22000).then(function (a) { if (a.reason) throw 0; if (a.none && (again || 0) < 2) throw 1; var v = { b: a.backdrop || "", l: a.logo || "", s: a.localizedSynopsis || "", n: a.localizedTitle || "", tmdb: a.tmdbId || 0, kind: a.kind || "" }; if (lang !== "es" && a.lang !== lang) { if (v.n && !sameName(v.n, x)) v.l = ""; v.s = v.n = ""; } if (a.lang === lang && lang !== "es" && a.localizedTitle) names[lang + x.id] = a.localizedTitle; if (v.n && lang === "es" && !names[x.id]) names[x.id] = v.n; return v; }).catch(function (e) { var n = (again || 0) + 1; if (n <= (e === 1 ? 2 : 1)) return new Promise(function (r) { setTimeout(r, e === 1 ? 350 : 2500); }).then(function () { return art0(x, n); }); delete artMem[x.id]; return { b: "", l: "", s: "", n: "", err: 1 }; }); }
  // the whole screen: TMDB's original (up to 4K) when the set can take it
  // Backdrops: the original file is often 3840 px and several MB. Decoding that for every hero slide and title page is what made
  // weak sets stutter and "pop" (automatic light mode never reached this check, only a manual "Lite" did). 1280 px on light/calm
  // sets and screens up to 1280 px wide; the original only where the screen and the chip can use it.
  function full(u) { if (!u) return ""; var px = Math.round((screen.width || innerWidth) * (window.devicePixelRatio || 1)); return lite() || calm() || px <= 1280 ? size(u, 1280) : u.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/original/"); }
  // Pictures and names of episodes lo..hi of THIS season. TMDB often counts straight through all seasons: when the dates do not
  // belong to this season, the episodes of the earlier ones are skipped; pictures of another season are never shown.
  var stMem = {};
  function stills(x, tmdb, year, lo, hi, more) { // asked once, kept three days
    var k = "st2:" + lang + x.id + ":" + lo, old = kept(k, 3 * 864e5); if (old) { var thin = true; for (var q0 in old) if (old[q0].syn || old[q0].rt) { thin = false; break; } if (thin && !stMem["z" + k]) { stMem["z" + k] = 1; epNames(x, old, lo, hi).then(function (w) { if (w) { keep(k, old); if (more) more(old); } }, function () {}); } return Promise.resolve(old); } if (stMem[k]) return stMem[k];
    return (stMem[k] = stills0(x, tmdb, year, lo, hi).then(function (st) { var n = 0; for (var q in st) if (st[q].thumb || st[q].title) n++; if (n) keep(k, st); else delete stMem[k]; epNames(x, st, lo, hi).then(function (w) { if (w) { keep(k, st); if (more) more(st); } }, function () {}); return st; }, function (e) { delete stMem[k]; throw e; }));
  }
  function warm(x) { if (!x || srcKind(x.id) !== "anime" || x.format === "MOVIE" || !x.year) return; var l = lib.last(x.id), lo = l ? Math.floor((l.ep - 1) / 24) * 24 + 1 : 1; ref(x).then(function (a) { if (!a.err) stills(x, a.kind === "tv" ? a.tmdb : 0, x.year, lo, lo + 23).catch(function () {}); }); }
  function stills0(x, tmdb, year, lo, hi) {
    var get = function (a, b) {
      return json("/api/stills?lang=" + lang + "&tmdb=" + tmdb + "&year=" + (year || "") + "&from=" + a + "&to=" + b + "&episodeLang=1", null, 22000).then(function (j) {
        var st = j.stills || {};
        for (var k in st) {
          var e = st[k], il = String(e.lang || j.lang || "").toLowerCase().split("-")[0];
          var titleLang = String(e.titleLang || il).toLowerCase().split("-")[0];
          if (titleLang !== lang) e.title = "";
          if (!il || (il !== lang && il !== "en" && il !== j.originalLanguage)) e.syn = "";
        }
        return st;
      });
    };
    var ok = function (st) { var d = ""; for (var k in st) if (st[k].air) { d = String(st[k].air); break; } if (!year || !d) return true; var y = +d.slice(0, 4); return y === year || y === year + 1 || (y === year - 1 && d.slice(5, 7) === "12"); };
    return (tmdb ? get(lo, hi) : Promise.resolve({})).then(function (st) {
      if (ok(st)) return st;
      return prior(x.id, 0).then(function (n) { if (!n) return {}; return get(lo + n, hi + n).then(function (w) { var o = {}; if (ok(w)) for (var k in w) o[k - n] = w[k]; return o; }); }, function () { return {}; });
    }, function () { return {}; });
  }
  // what TMDB does not name, Kitsu and MyAnimeList do (in English, translated once)
  function kitsu(x, lo) {
    var u = "https://kitsu.io/api/edge/", out = {};
    return json(u + "mappings?filter[externalSite]=anilist/anime&filter[externalId]=" + x.id + "&include=item", null, 7000).then(function (m) {
      var id = m.included && m.included[0] && m.included[0].id; if (!id) return out;
      var page = function (off) { return json(u + "anime/" + id + "/episodes?page[limit]=20&page[offset]=" + off + "&sort=number", null, 7000).then(function (e) { (e.data || []).forEach(function (q) { var a = q.attributes, t = (a.titles && (a.titles.en_us || a.titles.en)) || a.canonicalTitle; if (t && !/^(episode|untitled)\s*\d*$/i.test(t.trim())) out[a.number] = t; }); return out; }); };
      return page(lo - 1).then(function () { return x.eps && x.eps < lo + 19 ? out : page(lo + 19); }).then(function () { return out; }, function () { return out; });
    }).catch(function () { return out; });
  }
  function epNames(x, st, lo, hi) {
    var miss = [], bare = 0; for (var k = lo; k <= hi; k++) { if (!st[k] || !st[k].title) miss.push(k); if (!st[k] || !st[k].syn || !st[k].rt) bare++; } if ((!miss.length && !bare) || (x.eps && lo > x.eps)) return Promise.resolve(0);
    var got = 0, zip = json("/api/meta?quick=1&u=" + encodeURIComponent("https://api.ani.zip/mappings?anilist_id=" + x.id), null, 7000).then(function (j) { var o = {}; for (var k in j.episodes || {}) { var z = j.episodes[k], t = z.title || {}; if (!/^\d+$/.test(k)) continue; if (t.en) o[k] = t.en.replace(/[`´]/g, "’");
        if (+k >= lo && +k <= hi) { var e = st[k] = st[k] || {}, rt = z.runtime || z.length; if (!e.rt && rt) { e.rt = rt; got = 1; } if (!e.air && (z.airDate || z.airdate)) { e.air = z.airDate || z.airdate; got = 1; } if (!e.thumb && z.image) { e.thumb = z.image; got = 1; } } } return o; }, function () { return {}; });
    return zip.then(function (o) { return miss.every(function (n) { return o[n]; }) ? o : kitsu(x, lo).then(function (w) { for (var k in w) if (!o[k]) o[k] = w[k]; return o; }); }).then(function (o) { if (miss.some(function (n) { return o[n]; }) || !x.mal) return { eps: o }; return json("/api/eptitles?mal=" + x.mal + "&page=" + Math.ceil(lo / 100), null, 7000); }).then(function (j) {
      var e = j.eps || {}, has = miss.filter(function (n) { return e[n]; }); if (!has.length) return 0; var put = function (t) { has.forEach(function (n, q) { st[n] = st[n] || {}; st[n].title = t[q] || e[n]; }); return 1; }, en = has.map(function (n) { return e[n]; });
      if (lang === "en") return put(en); return json("/api/es?to=" + lang + "&q=" + encodeURIComponent(en.join("\n").slice(0, 1800)), null, 9000).then(function (r) { return put(r && r.out && r.out.length === en.length ? r.out : en); }, function () { return put(en); });
    }, function () { return 0; }).then(function (r) { return r || got; });
  }
  var SEASONQ = "query($id:Int){Media(id:$id){id relations{edges{relationType(version:2) node{type " + F + "}}}}}";
  var WATCH_ORDER_Q = "query($id:Int){Media(id:$id){id startDate{year month day} relations{edges{relationType(version:2) node{type isAdult startDate{year month day} " + F + "}}}}}";
  function seasonsOf(x) {
    var tv = function (m) { return m && m.type === "ANIME" && /^(TV|TV_SHORT|ONA)$/.test(m.format) && m.episodes !== 1; };   // a one-episode special is no season
    var step = function (id, rel) { return al(SEASONQ, { id: id }, "ssn:" + id, 7 * 864e5).then(function (d) { var e = (d.Media.relations.edges || []).filter(function (r) { return r.relationType === rel && tv(r.node); })[0]; return e ? e.node : null; }, function () { return null; }); };
    var back = function (id, n, acc) { return n > 8 ? Promise.resolve(acc) : step(id, "PREQUEL").then(function (p) { return p ? back(p.id, n + 1, [p].concat(acc)) : acc; }); };
    var fwd = function (id, n, acc) { return n > 8 ? Promise.resolve(acc) : step(id, "SEQUEL").then(function (q) { return q ? fwd(q.id, n + 1, acc.concat([q])) : acc; }); };
    return Promise.all([back(x.id, 0, []), fwd(x.id, 0, [])]).then(function (r) { return r[0].map(item).concat([x], r[1].map(item)); });
  }

  /* ---------- Curated Franchise Sagas & Chronological Watch Order ---------- */
  var SAGAS = [
    {
      id: "saga:marvel", name: "Marvel Saga (MCU)", sub: "Orden cronológico · 13 películas",
      desc: "El Universo Cinematográfico de Marvel en orden cronológico de la historia, desde Capitán América hasta Endgame y No Way Home.",
      lead: "catalog:movie:24428",
      entries: [
        { id: "catalog:movie:1771", name: "Captain America: The First Avenger", year: 2011 },
        { id: "catalog:movie:1726", name: "Iron Man", year: 2008 },
        { id: "catalog:movie:10138", name: "Iron Man 2", year: 2010 },
        { id: "catalog:movie:10195", name: "Thor", year: 2011 },
        { id: "catalog:movie:24428", name: "The Avengers", year: 2012 },
        { id: "catalog:movie:100402", name: "Captain America: The Winter Soldier", year: 2014 },
        { id: "catalog:movie:118340", name: "Guardians of the Galaxy", year: 2014 },
        { id: "catalog:movie:99861", name: "Avengers: Age of Ultron", year: 2015 },
        { id: "catalog:movie:271110", name: "Captain America: Civil War", year: 2016 },
        { id: "catalog:movie:284053", name: "Thor: Ragnarok", year: 2017 },
        { id: "catalog:movie:299536", name: "Avengers: Infinity War", year: 2018 },
        { id: "catalog:movie:299534", name: "Avengers: Endgame", year: 2019 },
        { id: "catalog:movie:634649", name: "Spider-Man: No Way Home", year: 2021 }
      ]
    },
    {
      id: "saga:batman", name: "Batman & Arkham Saga", sub: "Dark Knight · Arkham · Gotham · 10 películas",
      desc: "La colección definitiva del Caballero Oscuro: la trilogía Dark Knight, The Batman, Joker, Assault on Arkham, Under the Red Hood y los clásicos de Gotham.",
      lead: "catalog:movie:414906",
      entries: [
        { id: "catalog:movie:268", name: "Batman", year: 1989 },
        { id: "catalog:movie:364", name: "Batman Returns", year: 1992 },
        { id: "catalog:movie:14919", name: "Batman: Mask of the Phantasm", year: 1993 },
        { id: "catalog:movie:272", name: "Batman Begins", year: 2005 },
        { id: "catalog:movie:155", name: "The Dark Knight", year: 2008 },
        { id: "catalog:movie:40662", name: "Batman: Under the Red Hood", year: 2010 },
        { id: "catalog:movie:49026", name: "The Dark Knight Rises", year: 2012 },
        { id: "catalog:movie:242643", name: "Batman: Assault on Arkham", year: 2014 },
        { id: "catalog:movie:475557", name: "Joker", year: 2019 },
        { id: "catalog:movie:414906", name: "The Batman", year: 2022 }
      ]
    },
    {
      id: "saga:ironman", name: "Iron Man Trilogy", sub: "Trilogía Tony Stark · 3 películas",
      desc: "La trilogía completa de Tony Stark desde la cueva en Afganistán hasta Extremis y el legado de Iron Man.",
      lead: "catalog:movie:1726",
      entries: [
        { id: "catalog:movie:1726", name: "Iron Man", year: 2008 },
        { id: "catalog:movie:10138", name: "Iron Man 2", year: 2010 },
        { id: "catalog:movie:68721", name: "Iron Man 3", year: 2013 }
      ]
    },
    {
      id: "saga:bleach", name: "Bleach Saga", sub: "Serie original + Guerra Sangrienta · 5 entregas",
      desc: "El recorrido completo de Ichigo Kurosaki en orden cronológico: la serie clásica y las cuatro partes de Thousand-Year Blood War.",
      lead: 185874,
      entries: [
        { id: 269, name: "BLEACH", year: 2004 },
        { id: 116674, name: "BLEACH: Thousand-Year Blood War", year: 2022 },
        { id: 159322, name: "BLEACH: TYBW - The Separation", year: 2023 },
        { id: 169755, name: "BLEACH: TYBW - The Conflict", year: 2024 },
        { id: 185874, name: "BLEACH: TYBW - The Calamity", year: 2026 }
      ]
    },
    {
      id: "saga:spiderman", name: "Spider-Man Saga", sub: "Raimi · Amazing · MCU · Spider-Verse · 10 películas",
      desc: "Todas las eras del trepamuros en orden: la trilogía de Sam Raimi, The Amazing Spider-Man, la trilogía del MCU y el Spider-Verse.",
      lead: "catalog:movie:634649",
      entries: [
        { id: "catalog:movie:557", name: "Spider-Man", year: 2002 },
        { id: "catalog:movie:558", name: "Spider-Man 2", year: 2004 },
        { id: "catalog:movie:559", name: "Spider-Man 3", year: 2007 },
        { id: "catalog:movie:1930", name: "The Amazing Spider-Man", year: 2012 },
        { id: "catalog:movie:102382", name: "The Amazing Spider-Man 2", year: 2014 },
        { id: "catalog:movie:315635", name: "Spider-Man: Homecoming", year: 2017 },
        { id: "catalog:movie:324857", name: "Spider-Man: Into the Spider-Verse", year: 2018 },
        { id: "catalog:movie:429617", name: "Spider-Man: Far From Home", year: 2019 },
        { id: "catalog:movie:634649", name: "Spider-Man: No Way Home", year: 2021 },
        { id: "catalog:movie:569094", name: "Spider-Man: Across the Spider-Verse", year: 2023 }
      ]
    },
    {
      id: "saga:dc", name: "DC Universe Saga", sub: "Liga de la Justicia · Superman · 8 películas",
      desc: "El arco cinematográfico de DC: Man of Steel, Batman v Superman, el corte de Zack Snyder y la era Gotham.",
      lead: "catalog:movie:791373",
      entries: [
        { id: "catalog:movie:49521", name: "Man of Steel", year: 2013 },
        { id: "catalog:movie:209112", name: "Batman v Superman", year: 2016 },
        { id: "catalog:movie:791373", name: "Zack Snyder's Justice League", year: 2021 },
        { id: "catalog:movie:272", name: "Batman Begins", year: 2005 },
        { id: "catalog:movie:155", name: "The Dark Knight", year: 2008 },
        { id: "catalog:movie:49026", name: "The Dark Knight Rises", year: 2012 },
        { id: "catalog:movie:475557", name: "Joker", year: 2019 },
        { id: "catalog:movie:414906", name: "The Batman", year: 2022 }
      ]
    },
    {
      id: "saga:starwars", name: "Star Wars Saga", sub: "Orden cronológico galáctico · 8 títulos",
      desc: "La galaxia muy, muy lejana en orden cronológico de la historia: precuelas, Rogue One, trilogía original y The Mandalorian.",
      lead: "catalog:movie:11",
      entries: [
        { id: "catalog:movie:1893", name: "Episode I: The Phantom Menace", year: 1999 },
        { id: "catalog:movie:1894", name: "Episode II: Attack of the Clones", year: 2002 },
        { id: "catalog:movie:1895", name: "Episode III: Revenge of the Sith", year: 2005 },
        { id: "catalog:movie:330459", name: "Rogue One: A Star Wars Story", year: 2016 },
        { id: "catalog:movie:11", name: "Episode IV: A New Hope", year: 1977 },
        { id: "catalog:movie:1891", name: "Episode V: The Empire Strikes Back", year: 1980 },
        { id: "catalog:movie:1892", name: "Episode VI: Return of the Jedi", year: 1983 },
        { id: "catalog:tv:82856", name: "The Mandalorian", year: 2019 }
      ]
    },
    {
      id: "saga:aot", name: "Attack on Titan Saga", sub: "Línea temporal completa · 7 arcos",
      desc: "Shingeki no Kyojin en orden exacto de visualización desde la caída de Shiganshina hasta los capítulos finales.",
      lead: 16498,
      entries: [
        { id: 16498, name: "Attack on Titan", year: 2013 },
        { id: 20958, name: "Attack on Titan Season 2", year: 2017 },
        { id: 99147, name: "Attack on Titan Season 3", year: 2018 },
        { id: 104578, name: "Attack on Titan Season 3 Part 2", year: 2019 },
        { id: 110277, name: "Attack on Titan Final Season", year: 2020 },
        { id: 131681, name: "Attack on Titan Final Season Part 2", year: 2022 },
        { id: 146984, name: "Attack on Titan: The Final Chapters", year: 2023 }
      ]
    },
    {
      id: "saga:demonslayer", name: "Demon Slayer Saga", sub: "Kimetsu no Yaiba · 5 arcos",
      desc: "El viaje completo de Tanjiro Kamado: desde la Selección Final y el Tren Infinito hasta el Entrenamiento de los Pilares.",
      lead: 101922,
      entries: [
        { id: 101922, name: "Demon Slayer: Kimetsu no Yaiba", year: 2019 },
        { id: 112151, name: "Demon Slayer: Mugen Train", year: 2020 },
        { id: 142329, name: "Entertainment District Arc", year: 2021 },
        { id: 145139, name: "Swordsmith Village Arc", year: 2023 },
        { id: 166240, name: "Hashira Training Arc", year: 2024 }
      ]
    },
    {
      id: "saga:jjk", name: "Jujutsu Kaisen Saga", sub: "Orden cronológico · 3 entregas",
      desc: "La historia de hechicería desde la precuela Jujutsu Kaisen 0 y la temporada 1 hasta el Incidente de Shibuya.",
      lead: 113415,
      entries: [
        { id: 131573, name: "JUJUTSU KAISEN 0", year: 2021 },
        { id: 113415, name: "JUJUTSU KAISEN", year: 2020 },
        { id: 145064, name: "JUJUTSU KAISEN Season 2", year: 2023 }
      ]
    },
    {
      id: "saga:dragonball", name: "Dragon Ball Saga", sub: "DB · Z · Super · Broly · 4 entregas",
      desc: "El camino completo de Goku desde la búsqueda original de las Bolas de Dragón hasta Dragon Ball Super y Broly.",
      lead: 813,
      entries: [
        { id: 223, name: "Dragon Ball", year: 1986 },
        { id: 813, name: "Dragon Ball Z", year: 1989 },
        { id: 21175, name: "Dragon Ball Super", year: 2015 },
        { id: 101302, name: "Dragon Ball Super: Broly", year: 2018 }
      ]
    },
    {
      id: "saga:naruto", name: "Naruto Saga", sub: "Naruto + Shippuden · 2 series",
      desc: "La historia completa de Naruto Uzumaki desde la Academia Ninja hasta la Cuarta Gran Guerra Ninja.",
      lead: 1735,
      entries: [
        { id: 20, name: "Naruto", year: 2002 },
        { id: 1735, name: "Naruto: Shippuden", year: 2007 }
      ]
    },
    {
      id: "saga:mha", name: "My Hero Academia Saga", sub: "Temporadas 1 a 7 · 7 entregas",
      desc: "El ascenso de Izuku Midoriya en la Academia U.A. ordenado temporada por temporada hasta la guerra final.",
      lead: 21459,
      entries: [
        { id: 21459, name: "My Hero Academia", year: 2016 },
        { id: 21856, name: "My Hero Academia Season 2", year: 2017 },
        { id: 100166, name: "My Hero Academia Season 3", year: 2018 },
        { id: 104276, name: "My Hero Academia Season 4", year: 2019 },
        { id: 117193, name: "My Hero Academia Season 5", year: 2021 },
        { id: 139630, name: "My Hero Academia Season 6", year: 2022 },
        { id: 163139, name: "My Hero Academia Season 7", year: 2024 }
      ]
    },
    {
      id: "saga:johnwick", name: "John Wick Saga", sub: "Capítulos 1 a 4 · 4 películas",
      desc: "La tetralogía de acción implacable de Baba Yaga contra la Alta Mesa en orden exacto.",
      lead: "catalog:movie:245891",
      entries: [
        { id: "catalog:movie:245891", name: "John Wick", year: 2014 },
        { id: "catalog:movie:324552", name: "John Wick: Chapter 2", year: 2017 },
        { id: "catalog:movie:458156", name: "John Wick: Chapter 3 - Parabellum", year: 2019 },
        { id: "catalog:movie:603692", name: "John Wick: Chapter 4", year: 2023 }
      ]
    },
    {
      id: "saga:fastfurious", name: "Fast & Furious Saga", sub: "Familia y velocidad · 10 películas",
      desc: "La saga completa de Dominic Toretto y Brian O'Conner en orden cronológico, incluyendo Tokyo Drift en su punto real.",
      lead: "catalog:movie:168259",
      entries: [
        { id: "catalog:movie:9799", name: "The Fast and the Furious", year: 2001 },
        { id: "catalog:movie:584", name: "2 Fast 2 Furious", year: 2003 },
        { id: "catalog:movie:13804", name: "Fast & Furious", year: 2009 },
        { id: "catalog:movie:51497", name: "Fast Five", year: 2011 },
        { id: "catalog:movie:82992", name: "Fast & Furious 6", year: 2013 },
        { id: "catalog:movie:9615", name: "The Fast and the Furious: Tokyo Drift", year: 2006 },
        { id: "catalog:movie:168259", name: "Furious 7", year: 2015 },
        { id: "catalog:movie:337339", name: "The Fate of the Furious", year: 2017 },
        { id: "catalog:movie:385128", name: "F9", year: 2021 },
        { id: "catalog:movie:385687", name: "Fast X", year: 2023 }
      ]
    },
    {
      id: "saga:mi", name: "Mission: Impossible Saga", sub: "Ethan Hunt · 7 películas",
      desc: "Todas las misiones de Ethan Hunt y la FMI en orden de estreno, hasta Sentencia Mortal.",
      lead: "catalog:movie:353081",
      entries: [
        { id: "catalog:movie:954", name: "Mission: Impossible", year: 1996 },
        { id: "catalog:movie:955", name: "Mission: Impossible II", year: 2000 },
        { id: "catalog:movie:956", name: "Mission: Impossible III", year: 2006 },
        { id: "catalog:movie:56292", name: "Mission: Impossible - Ghost Protocol", year: 2011 },
        { id: "catalog:movie:177677", name: "Mission: Impossible - Rogue Nation", year: 2015 },
        { id: "catalog:movie:353081", name: "Mission: Impossible - Fallout", year: 2018 },
        { id: "catalog:movie:575264", name: "Mission: Impossible - Dead Reckoning Part One", year: 2023 }
      ]
    },
    {
      id: "saga:jurassic", name: "Jurassic Park & World", sub: "Isla Nublar · 6 películas",
      desc: "Desde el parque original de Steven Spielberg hasta la trilogía de Jurassic World en orden cronológico.",
      lead: "catalog:movie:329",
      entries: [
        { id: "catalog:movie:329", name: "Jurassic Park", year: 1993 },
        { id: "catalog:movie:330", name: "The Lost World: Jurassic Park", year: 1997 },
        { id: "catalog:movie:331", name: "Jurassic Park III", year: 2001 },
        { id: "catalog:movie:135397", name: "Jurassic World", year: 2015 },
        { id: "catalog:movie:351286", name: "Jurassic World: Fallen Kingdom", year: 2018 },
        { id: "catalog:movie:507086", name: "Jurassic World Dominion", year: 2022 }
      ]
    },
    {
      id: "saga:pirates", name: "Pirates of the Caribbean", sub: "Jack Sparrow · 5 películas",
      desc: "Las cinco travesías del capitán Jack Sparrow a bordo de la Perla Negra.",
      lead: "catalog:movie:22",
      entries: [
        { id: "catalog:movie:22", name: "The Curse of the Black Pearl", year: 2003 },
        { id: "catalog:movie:58", name: "Dead Man's Chest", year: 2006 },
        { id: "catalog:movie:285", name: "At World's End", year: 2007 },
        { id: "catalog:movie:1865", name: "On Stranger Tides", year: 2011 },
        { id: "catalog:movie:166426", name: "Dead Men Tell No Tales", year: 2017 }
      ]
    },
    {
      id: "saga:disney", name: "Disney & Pixar Saga", sub: "Clásicos esenciales · 10 películas",
      desc: "Las obras maestras imprescindibles de Pixar y Disney Animation en orden de estreno, de Toy Story a Inside Out 2.",
      lead: "catalog:movie:354912",
      entries: [
        { id: "catalog:movie:862", name: "Toy Story", year: 1995 },
        { id: "catalog:movie:12", name: "Finding Nemo", year: 2003 },
        { id: "catalog:movie:9806", name: "The Incredibles", year: 2004 },
        { id: "catalog:movie:10681", name: "WALL·E", year: 2008 },
        { id: "catalog:movie:14160", name: "Up", year: 2009 },
        { id: "catalog:movie:109445", name: "Frozen", year: 2013 },
        { id: "catalog:movie:150540", name: "Inside Out", year: 2015 },
        { id: "catalog:movie:354912", name: "Coco", year: 2017 },
        { id: "catalog:movie:508442", name: "Soul", year: 2020 },
        { id: "catalog:movie:1022789", name: "Inside Out 2", year: 2024 }
      ]
    },
    {
      id: "saga:lotr", name: "Lord of the Rings Saga", sub: "Tierra Media cronológica · 6 películas",
      desc: "El viaje completo por la Tierra Media: la trilogía de El Hobbit seguida por El Señor de los Anillos.",
      lead: "catalog:movie:120",
      entries: [
        { id: "catalog:movie:49051", name: "The Hobbit: An Unexpected Journey", year: 2012 },
        { id: "catalog:movie:57158", name: "The Hobbit: The Desolation of Smaug", year: 2013 },
        { id: "catalog:movie:122917", name: "The Hobbit: The Battle of the Five Armies", year: 2014 },
        { id: "catalog:movie:120", name: "The Fellowship of the Ring", year: 2001 },
        { id: "catalog:movie:121", name: "The Two Towers", year: 2002 },
        { id: "catalog:movie:122", name: "The Return of the King", year: 2003 }
      ]
    },
    {
      id: "saga:harrypotter", name: "Harry Potter Saga", sub: "Hogwarts completo · 8 películas",
      desc: "Los ocho capítulos completos en Hogwarts, desde la Piedra Filosofal hasta la Batalla de Hogwarts.",
      lead: "catalog:movie:671",
      entries: [
        { id: "catalog:movie:671", name: "Philosopher's Stone", year: 2001 },
        { id: "catalog:movie:672", name: "Chamber of Secrets", year: 2002 },
        { id: "catalog:movie:673", name: "Prisoner of Azkaban", year: 2004 },
        { id: "catalog:movie:674", name: "Goblet of Fire", year: 2005 },
        { id: "catalog:movie:675", name: "Order of the Phoenix", year: 2007 },
        { id: "catalog:movie:767", name: "Half-Blood Prince", year: 2009 },
        { id: "catalog:movie:12444", name: "Deathly Hallows: Part 1", year: 2010 },
        { id: "catalog:movie:12445", name: "Deathly Hallows: Part 2", year: 2011 }
      ]
    },
    {
      id: "saga:ghibli", name: "Studio Ghibli Saga", sub: "Colección esencial · 7 películas",
      desc: "El catálogo imprescindible de Hayao Miyazaki y Studio Ghibli: Totoro, Mononoke, El viaje de Chihiro, Howl y más.",
      lead: 199,
      entries: [
        { id: 523, name: "My Neighbor Totoro", year: 1988 },
        { id: 164, name: "Princess Mononoke", year: 1997 },
        { id: 199, name: "Spirited Away", year: 2001 },
        { id: 431, name: "Howl's Moving Castle", year: 2004 },
        { id: 2890, name: "Ponyo", year: 2008 },
        { id: 16662, name: "The Wind Rises", year: 2013 },
        { id: 100978, name: "The Boy and the Heron", year: 2023 }
      ]
    }
  ];
  function searchSagas(q) {
    var s = String(q || "").toLowerCase().trim();
    if (s.length < 2) return [];
    return SAGAS.filter(function (sg) {
      if ((sg.name + " " + sg.sub + " " + sg.desc).toLowerCase().indexOf(s) >= 0) return true;
      return sg.entries.some(function (e) { return String(e.name || "").toLowerCase().indexOf(s) >= 0; });
    }).map(function (sg) {
      return {
        id: sg.id, isSaga: true, saga: sg,
        name: sg.name, title: { english: sg.name, romaji: sg.name },
        sub: sg.sub, desc: sg.desc, badge: T("Saga") + " · " + sg.entries.length,
        poster: "", big: "", banner: "", backdrop: "",
        leadId: sg.lead
      };
    });
  }
  function findSagaFor(id) {
    var s = String(id == null ? "" : id);
    for (var i = 0; i < SAGAS.length; i++) {
      var sg = SAGAS[i];
      for (var j = 0; j < sg.entries.length; j++) {
        if (String(sg.entries[j].id) === s) return sg;
      }
    }
    return null;
  }
  function sagaStub(entry) {
    var s = String(entry.id), sk = srcKind(s);
    if (sk === "catalog") {
      var parts = s.split(":"), ck = parts[1] === "tv" ? "tv" : "movie", cid = parts[2] || "";
      return { id: s, catalogId: cid, catalogKind: ck, mediaKind: ck === "tv" ? "series" : "movie", format: ck === "tv" ? "TV" : "MOVIE", title: { english: entry.name, romaji: entry.name }, name: entry.name, year: entry.year, poster: "", big: "", banner: "", backdrop: "", genres: [] };
    }
    return { id: +entry.id, title: { english: entry.name, romaji: entry.name }, name: entry.name, year: entry.year, poster: "", big: "", banner: "", backdrop: "", format: "TV", genres: [] };
  }
  var sagaHydrateMem = {};
  function hydrateSagaEntries(saga) {
    if (!saga) return Promise.resolve([]);
    if (sagaHydrateMem[saga.id]) return sagaHydrateMem[saga.id];
    var animeIds = [], catalogEntries = [];
    saga.entries.forEach(function (e) {
      if (srcKind(e.id) === "anime") animeIds.push(+e.id);
      else catalogEntries.push(e);
    });
    var pAl = animeIds.length
      ? al("query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:ANIME){" + F + "}}}", { ids: animeIds }, "sagaal:" + saga.id, 7 * 864e5)
          .then(function (d) { var map = {}; (d.Page && d.Page.media || []).forEach(function (m) { map[String(m.id)] = item(m); }); return map; }, function () { return {}; })
      : Promise.resolve({});
    var pCatalog = catalogEntries.length
      ? Promise.all(catalogEntries.map(function (e) {
          var parts = String(e.id).split(":"), ck = parts[1] === "tv" ? "tv" : "movie", cid = parts[2];
          var epUrl = ck === "movie" ? "/api/reotaku-media/movie?id=" + encodeURIComponent(cid) : "/api/reotaku-media/show?id=" + encodeURIComponent(cid) + "&lite=1";
          var hit = catalogDetailCache[epUrl];
          var req = (hit && Date.now() - hit.at < 600000) ? Promise.resolve(hit.d) : json(epUrl, null, 14000).then(function (rd) { if (rd && !rd.error) catalogDetailCache[epUrl] = { at: Date.now(), d: rd }; return rd; }, function () { return null; });
          return req.then(function (rd) {
            if (!rd || rd.error) return [String(e.id), sagaStub(e)];
            var it = catalogItem({ id: cid, title: rd.title || e.name, year: rd.year || e.year, rating: rd.rating, poster: rd.poster, backdrop: rd.backdrop, logo: rd.logo, genres: rd.genres, overview: rd.overview, type: ck }, ck);
            return [String(e.id), it || sagaStub(e)];
          });
        })).then(function (pairs) { var map = {}; pairs.forEach(function (p) { map[p[0]] = p[1]; }); return map; })
      : Promise.resolve({});
    return (sagaHydrateMem[saga.id] = Promise.all([pAl, pCatalog]).then(function (maps) {
      var alMap = maps[0], catalogMap = maps[1];
      return saga.entries.map(function (e, idx) {
        var k = String(e.id), x = alMap[k] || catalogMap[k] || sagaStub(e);
        var copy = {}; for (var q in x) copy[q] = x[q];
        copy.orderNum = idx + 1;
        copy.badge = "#" + (idx + 1) + (copy.year ? " · " + copy.year : "");
        return copy;
      });
    }, function () { delete sagaHydrateMem[saga.id]; return saga.entries.map(sagaStub); }));
  }
  function sagaCards() {
    return SAGAS.map(function (sg) {
      return {
        id: sg.id, isSaga: true, saga: sg,
        name: sg.name, title: { english: sg.name, romaji: sg.name },
        sub: sg.sub, desc: sg.desc, badge: sg.entries.length + " " + T("títulos"),
        poster: "", big: "", banner: "", backdrop: "",
        leadId: sg.lead
      };
    });
  }
  function hydrateSagaCardArt(cardItem, done) {
    if (!cardItem || !cardItem.saga) return;
    if (cardItem.backdrop) { if (done) done(cardItem); return; }
    var lead = cardItem.leadId, sk = srcKind(lead);
    if (sk === "catalog") {
      var stub = sagaStub({ id: lead, name: cardItem.name, year: 0 });
      catalogArt(stub).then(function (a) {
        var u = a.b || stub.poster || "";
        if (u) { cardItem.backdrop = cardItem.banner = cardItem.poster = cardItem.big = u; }
        if (a.l) cardItem.logo = a.l;
        if (done) done(cardItem);
      });
    } else {
      al("query($id:Int){Media(id:$id){" + F + "}}", { id: +lead }, "sglead:" + lead, 7 * 864e5).then(function (d) {
        if (d && d.Media) {
          var m = item(d.Media);
          cardItem.poster = m.big || m.poster; cardItem.big = m.big; cardItem.banner = m.banner || m.big; cardItem.backdrop = m.banner || m.big;
          art(m).then(function (a) {
            if (a.b) cardItem.backdrop = cardItem.banner = a.b;
            if (a.l) cardItem.logo = a.l;
            if (done) done(cardItem);
          }, function () { if (done) done(cardItem); });
        } else if (done) done(cardItem);
      }, function () { if (done) done(cardItem); });
    }
  }
  function watchOrderOf(x) {
    var curSaga = findSagaFor(x.id);
    if (curSaga) {
      return hydrateSagaEntries(curSaga).then(function (items) {
        return items.map(function (it, idx) {
          var z = {}; for (var q in it) z[q] = it[q];
          z.cur = sameId(z.id, x.id);
          z.badge = z.cur ? ("#" + (idx + 1) + " · " + T("Actual")) : ("#" + (idx + 1) + (z.year ? " · " + z.year : ""));
          return z;
        });
      });
    }
    var okNode = function (m) { return m && m.type === "ANIME" && !m.isAdult && /^(TV|TV_SHORT|MOVIE|OVA|ONA|SPECIAL)$/.test(m.format); };
    var seen = {}, list = [], queue = [x.id], hops = 0;
    var dateScore = function (m) {
      var sd = m.startDate || {};
      var y = sd.year || m.seasonYear || m.year || 9999;
      var mo = sd.month || 6;
      var d = sd.day || 15;
      return y * 10000 + mo * 100 + d;
    };
    function step() {
      if (!queue.length || hops >= 6 || list.length >= 14) {
        list.sort(function (a, b) { return a._ds - b._ds || (a.id - b.id); });
        return Promise.resolve(list.map(function (it, idx) {
          var z = {}; for (var q in it) if (q !== "_ds") z[q] = it[q];
          z.orderNum = idx + 1;
          z.cur = sameId(z.id, x.id);
          z.badge = z.cur ? ("#" + (idx + 1) + " · " + T("Actual")) : ("#" + (idx + 1) + (z.year ? " · " + z.year : ""));
          return z;
        }));
      }
      var id = queue.shift();
      if (seen[id]) return step();
      seen[id] = 1; hops++;
      return al(WATCH_ORDER_Q, { id: id }, "wo2:" + id, 7 * 864e5).then(function (d) {
        var md = d && d.Media;
        if (!md) return step();
        if (sameId(md.id, x.id) && !list.some(function (q) { return sameId(q.id, x.id); })) {
          var selfIt = {}; for (var q0 in x) selfIt[q0] = x[q0];
          selfIt._ds = dateScore({ startDate: md.startDate, year: x.year });
          list.push(selfIt);
        }
        var edges = (md.relations && md.relations.edges) || [];
        edges.forEach(function (e) {
          if (!e || !okNode(e.node)) return;
          if (!/^(PREQUEL|SEQUEL|PARENT|SIDE_STORY|SUMMARY)$/.test(e.relationType)) return;
          if (!list.some(function (q) { return sameId(q.id, e.node.id); })) {
            var ni = item(e.node);
            ni._ds = dateScore(e.node);
            list.push(ni);
          }
          if (/^(PREQUEL|SEQUEL|PARENT)$/.test(e.relationType) && !seen[e.node.id] && queue.length < 8) {
            queue.push(e.node.id);
          }
        });
        return step();
      }, function () { return step(); });
    }
    return step();
  }
  function epNums(id) {
    var out = [], key = "epn:" + id, old = kept(key, 3 * 36e5); if (old) return Promise.resolve(old);
    var page = function (off) { return json(API + "/titles/" + id + "/episodes?page[limit]=100&page[offset]=" + off).then(function (j) { var d = j.data || []; d.forEach(function (e) { if (e.available && (e.available.sub || e.available.dub)) out.push(+e.number); }); return d.length === 100 && off < 3000 ? page(off + 100) : out; }); };
    return page(0).then(function (ns) { ns.sort(function (a, b) { return a - b; }); keep(key, ns); return ns; }, function () { return []; });
  }
  function prior(id, deep) { if (deep > 6) return Promise.resolve(0); return al("query($id:Int){Media(id:$id){relations{edges{relationType(version:2) node{id type format episodes}}}}}", { id: id }, "pri:" + id, 7 * 864e5).then(function (d) { var e = d.Media.relations.edges.filter(function (r) { return r.relationType === "PREQUEL" && r.node.type === "ANIME" && /^(TV|ONA|TV_SHORT)$/.test(r.node.format); })[0]; return e ? prior(e.node.id, deep + 1).then(function (n) { return n + (e.node.episodes || 0); }) : 0; }); }
  // Card pictures: the smallest TMDB width that still fills a focused (scaled-up) card on THIS screen. A 720p set showed 780 px
  // files in 320 px cards: six times the pixels to decode on every row change, which is what stalled weak sets (3 Dec 2026).
  // artwork width for a card: the smallest TMDB size that still covers every physical pixel the card shows (sharp, never a 4x oversized decode)
  // skeleton placeholders laid out exactly where the real cards will land, so content arrives without a jump.
  // "p": poster grid (6 x 2), "l": landscape cards (4 x 2). Kept in me.sp, so the code that removes the spinner removes it too.
  function skel(kind) { var l = kind === "l" || kind === "e", n = kind === "e" ? 4 : l ? 8 : 12, h = ""; for (var i = 0; i < n; i++) h += "<i style=\"animation-delay:" + (i % (l ? 4 : 6)) * 70 + "ms\"><b></b><u></u></i>"; return el("skel " + (kind === "e" ? "sk-l sk-e" : l ? "sk-l" : "sk-p"), h); }
  var CW = {}; function cw(units) { units = units || 480; if (!CW[units]) { var px = units * U * (window.devicePixelRatio || 1), lad = lite() ? [300, 500, 780] : [300, 500, 780, 1280], i = 0; while (i < lad.length - 1 && lad[i] < px * 0.98) i++; CW[units] = lad[i]; } return CW[units]; }
  function size(u, w) { return u ? u.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/w" + w + "/").replace(/\.svg$/, ".png") : ""; }
  function syn(x) { return art(x).then(function (a) { if (a.s && !broad(x, a.n || a.localizedTitle)) return a.s; if (lang === "en" || !x.desc) return x.desc; var lines = (x.desc.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [x.desc]).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 14); var adult = isAdultId(x.id); var k = "syn:" + lang + x.id, o = adult ? null : kept(k, 30 * 864e5); if (o) return o; return json("/api/es?to=" + lang + "&q=" + encodeURIComponent(lines.join("\n").slice(0, 1700))).then(function (j) { var s = j && j.out && j.out.length ? j.out.join(" ") : x.desc; if (!adult) keep(k, s); return s; }, function () { return x.desc; }); }); }
  function meta(x) { var a = []; if (x.score) a.push("<i>★ " + (x.score / 10).toFixed(1) + "</i>"); if (x.year) a.push(x.year); if (FM[x.format]) a.push(E(T(FM[x.format]))); if (x.eps > 1) a.push(x.eps + " " + T("episodios")); (x.genres || []).slice(0, 2).forEach(function (g) { a.push(E(T(G[g] || g))); }); return a.join(" &nbsp;·&nbsp; "); }

  /* ---------- library, same shape as the phone (supports anime + catalog + turkish; 18+ strictly isolated) ---------- */
  function validLibId(id) { var s = String(id == null ? "" : id); return (/^\d+$/.test(s) && +s > 0) || s.indexOf("catalog:") === 0 || s.indexOf("turkish:") === 0; }
  function sameId(a, b) { return String(a) === String(b); }
  var lib = {
    all: function () { return store.get("lib", {}); },
    get: function (id) { return isAdultId(id) ? null : lib.all()[String(id)]; },
    set: function (x, s) { if (!x || isAdultId(x.id)) return; var l = lib.all(), k = String(x.id); if (!s) delete l[k]; else l[k] = { id: x.id, title: nameOf(x), poster: x.big || x.poster, banner: x.banner || x.backdrop || "", genres: x.genres, format: x.format, year: x.year, eps: x.eps, score: x.score ? x.score / 10 : undefined, status: s, at: Date.now() }; store.set("lib", l); },
    hist: function () { return store.get("history", []).filter(function (h) { return h && validLibId(h.id) && !isAdultId(h.id); }); },
    last: function (id) { return isAdultId(id) ? null : lib.hist().filter(function (h) { return sameId(h.id, id); })[0]; },
    progress: function (h) { if (!h || !validLibId(h.id) || isAdultId(h.id)) return; var l = lib.hist().filter(function (x) { return !sameId(x.id, h.id); }); h.at = Date.now(); l.unshift(h); store.set("history", l.slice(0, 80)); },
    seen: function (id) { return isAdultId(id) ? [] : (store.get("seen", {})[String(id)] || []); },
    mark: function (id, ep) { if (isAdultId(id)) return; var s = store.get("seen", {}), k = String(id), a = s[k] || []; if (a.indexOf(ep) < 0) a.push(ep); s[k] = a; store.set("seen", s); }
  };

  /* ---------- backdrop and toast ---------- */
  var pics = bgEl.querySelectorAll(".pic"), pi = 0, bgUrl = "", bgT = 0;
  /* ambient light: while you browse rows and grids, the focused title's artwork glows behind everything, blurred.
     It costs almost nothing: a 300px copy is blurred at that size, then scaled up 8x on the GPU. */
  var amb = null, ambI = 0, ambUrl = "";
  function ambient(url) {
    if (lite() || !url) { ambUrl = ""; ambient.revision = (ambient.revision || 0) + 1; if (amb) Array.prototype.forEach.call(amb.children, function (im) { im.onload = im.onerror = null; im.className = ""; im.removeAttribute("src"); }); return; } if (url === ambUrl) return; ambUrl = url; var revision = ambient.revision = (ambient.revision || 0) + 1;
    if (!amb) { amb = el("amb", "<img alt=\"\"><img alt=\"\">"); bgEl.insertBefore(amb, bgEl.querySelector(".sh")); }
    var small = /image\.tmdb\.org/.test(url) ? size(url, 300) : url, im = amb.children[1 - ambI], old = amb.children[ambI];
    var fresh = new Image(); fresh.alt = ""; amb.replaceChild(fresh, im); im = fresh;
    im.onload = function () { if (ambUrl !== url || ambient.revision !== revision) return; im.className = "on"; old.className = ""; ambI = 1 - ambI; };
    im.onerror = function () { if (ambient.revision === revision) ambUrl = ""; }; im.src = small;
  }
  function backdrop(url, deep) { bgEl.classList.toggle("deep", deep === true); bgEl.classList.remove("dim"); bgEl.classList.toggle("wide", deep === "wide"); bgEl.classList.toggle("off", !url); ambient(url); if (!url) { bgUrl = ""; backdrop.revision = (backdrop.revision || 0) + 1; return; } if (url === bgUrl) return; bgUrl = url; var revision = backdrop.revision = (backdrop.revision || 0) + 1; var im = new Image(); im.decoding = "async"; im.onload = function () { if (bgUrl !== url || backdrop.revision !== revision) return; var put = function () { if (bgUrl !== url || backdrop.revision !== revision) return; var n = 1 - pi; pics[n].innerHTML = ""; pics[n].appendChild(im); pics[n].classList.add("on"); var o = pi; pics[o].classList.remove("on"); pi = n; setTimeout(function () { if (pi !== o) pics[o].innerHTML = ""; }, 700); }; if (im.decode) im.decode().then(put, put); else put(); }; im.onerror = function () { if (backdrop.revision === revision) bgUrl = ""; }; im.src = url; }
  function tint(c) { var m = /^#(..)(..)(..)$/.exec(c || ""), v = [0, 0, 0]; if (m) v = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]; var hi = Math.max(v[0], v[1], v[2], 1), k = 26 / hi; bgEl.style.setProperty("--t", v.map(function (n) { return Math.round(n * k * 0.5); }).join(",")); bgEl.style.setProperty("--g", v.join(",")); }
  var COLORS = { app: ["Predeterminado", "#4da3ff"], blue: ["Azul", "#6da9ff"], mint: ["Menta", "#6ce1b8"], rose: ["Rosa", "#ff95b4"], violet: ["Violeta", "#b6a0ff"], amber: ["Ámbar", "#ffd17b"] };
  function paintAppearance() {
    var color = COLORS[opt("accent", "app")] || COLORS.app;
    root.style.setProperty("--tv-accent", color[1]);
    root.classList.toggle("oled", opt("theme", "cinema") === "oled");
    if (!opt("look2", 0)) { setOpt("look2", 1); setOpt("ground", "black"); }   // the new look starts on black for everyone, once
    root.setAttribute("data-ground", opt("ground", "black"));
  }
  var GROUNDS = { black: "Negro", slate: "Pizarra", midnight: "Medianoche", ocean: "Océano", forest: "Bosque", ember: "Brasa", sakura: "Sakura", aurora: "Aurora" };
  function toast(t) { var d = document.getElementById("toast"); d.textContent = T(t); d.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { d.classList.remove("on"); }, 2600); }

  /* ---------- card rows ---------- */
  var KIND = { sl: [404, 227, 48], s: [880, 420, 40], gp: [262, 393, 38], p: [262, 393, 26], w: [480, 270, 64], e: [432, 243, 32], n: [392, 336, 24], l: [480, 270, 64], g: [416, 234, 32], c: [184, 184, 48] };
  function Row(title, items, kind, o) { this.title = title; this.items = items; this.k = KIND[kind] ? kind : "p"; this.o = o || {}; this.i = 0; this.cards = {}; this.w = KIND[this.k][0]; this.h = KIND[this.k][1]; this.gap = KIND[this.k][2]; this.cap = this.k === "c" || this.k === "e" || this.k === "w" || this.k === "l" || this.k === "sl" || this.o.cap || this.o.grid; this.height = (title ? 66 : 0) + this.h + (this.cap ? 80 : 0) + 64; }
  Row.prototype.mount = function () {
    if (this.el) return this.el; var e = this.el = el("row", this.title ? "<h2>" + E(T(this.o.label || this.title)) + "</h2>" : ""); this.trk = el("trk"); if (!this.title) this.trk.style.top = "0"; e.appendChild(this.trk); this.draw(); return e;
  };
  Row.prototype.unmount = function () { if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el); this.el = null; this.cards = {}; };
  Row.prototype.draw = function () {
    if (!this.el) return; var fit = Math.ceil((this.o.width || 1840) / (this.w + this.gap)), a = Math.max(0, Math.min(this.i, this.items.length - fit) - 3), b = Math.min(this.items.length - 1, this.i + fit + 3), k;
    // cards are made three ahead (ready before they slide in) and dropped only well behind, so a quick back-and-forth reuses them
    for (k in this.cards) if (+k < a - 4 || +k > b + 4) { this.trk.removeChild(this.cards[k]); delete this.cards[k]; }
    var f = document.createDocumentFragment();
    for (k = a; k <= b; k++) if (!this.cards[k]) { var c = this.card(this.items[k], k); c.style.width = this.w * U + "px"; c.style.height = this.h * U + "px"; c.style.left = k * (this.w + this.gap) * U + "px"; c._row = this; c._k = k; this.cards[k] = c; f.appendChild(c); }
    this.trk.appendChild(f); this.slide();
  };
  Row.prototype.slide = function () { var max = Math.max(0, this.items.length * (this.w + this.gap) - this.gap - (this.o.width || 1760)), x = Math.min(max, this.o.grid ? 0 : this.i * (this.w + this.gap)); this.trk.style.transform = "translate3d(" + -x * U + "px,0,0)"; };
  Row.prototype.focus = function (on) { if (!this.el) return; this.el.classList.toggle("f", on); for (var k in this.cards) this.cards[k].classList.toggle("f", on && +k === this.i); };
  Row.prototype.move = function (d) { var n = clamp(this.i + d, 0, this.items.length - 1); if (n === this.i) return false; this.i = n; this.draw(); this.focus(true); if (this.o.more && n > this.items.length - 8) this.o.more(this); return true; };
  function dupArt(row, b, x) { var u = row.arts || (row.arts = {}), o = u[b]; if (o == null || o === x.id) { u[b] = x.id; return false; } return !!(x.banner || x.big || x.poster); }
  Row.prototype.card = function (x, k) { var W = this.w;
    if (this.o.render) return this.o.render(x, k);
    if (this.k === "g") { var g = el("cd gn", '<div class="im"><b>' + E(T(x.name)) + "</b>" + "</div>"); g.firstChild.style.background = x.c[1]; if (x.m) art(x.m).then(function (a) { var u = size(a.b, cw(W)) || x.m.banner || x.poster; if (!u) return; var im = new Image(); im.decoding = "async"; im.src = u; g.firstChild.appendChild(im); }); return g; }
    if (this.k === "l" || this.k === "w" || this.k === "s" || this.k === "sl") { // the picture of the series with its own lettering on it
      var R = this, spot = this.k === "s", lc = el("cd lc cw" + (spot ? " sp" : "") + (x.rank ? " rk" : ""), (x.rank ? '<div class="rkn">' + x.rank + "</div>" : "") + '<div class="im">' + pic([x.banner, x.big, x.poster]) + '<div class="sd"></div>' + (this.k === "w" ? "" : newTag(x, this)) + '<b>' + E(nameOf(x)) + "</b>" + ('<div class="mt"><i class="pl"></i>' + (this.k === "w" && x.dur ? '<span class="pb"><u style="width:' + Math.min(100, (x.time / x.dur) * 100) + '%"></u></span>' : "") + "<span>" + E(this.k === "w" ? "E" + x.ep + (x.dur && x.time ? " · " + Math.max(1, Math.round((x.dur - x.time) / 60)) + " min" : "") : (x.badge || (x.ep ? "E" + x.ep : ""))) + "</span></div>") + "</div>"), im = lc.querySelector(".im"); if (x.color) im.style.background = x.color;
      if (spot) { var info = el("spi", '<div class="m">' + (x.genres ? meta(x) : "") + '</div><p></p>'); im.appendChild(info); syn(x).then(function (t) { info.querySelector("p").textContent = t || ""; }); }
      art(x).then(function (a) { if (!lc.parentNode) return; if (a.b && !dupArt(R, a.b, x)) { var p = new Image(); p.decoding = "async"; p.onload = function () { var o = im.querySelector("img"); if (o) im.replaceChild(p, o); else im.insertBefore(p, im.firstChild); }; p.src = size(a.b, cw(W)); } if (a.l) logo(size(a.l, 300), function (g) { var b = im.querySelector("b"); if (b) im.replaceChild(g, b); }); });
      if (x.isSaga) {
        hydrateSagaCardArt(x, function (sg) {
          if (!lc.parentNode) return;
          if (sg.backdrop) {
            var p = new Image(); p.decoding = "async";
            p.onload = function () { var o = im.querySelector("img"); if (o) im.replaceChild(p, o); else im.insertBefore(p, im.firstChild); };
            p.src = size(sg.backdrop, cw(W));
          }
        });
      }
      if (this.cap) { lc.classList.add("cap"); var pct = x.dur ? x.time / x.dur : 0, left = x.dur ? Math.max(1, Math.round((x.dur - x.time) / 60)) : 0, sub = this.k === "w" ? (x.time > 30 && pct < 0.92 ? T("Episodio") + " " + x.ep + " · " + T("te quedan %s min").replace("%s", left) : T("Sigue con el episodio") + " " + (pct >= 0.92 ? x.ep + 1 : x.ep)) : (x.badge || [x.year, x.genres && x.genres[0] ? T(G[x.genres[0]] || x.genres[0]) : ""].filter(Boolean).join(" · "));
        lc.appendChild(el("tt", E(nameOf(x)) + (sub ? '<span class="st">' + E(sub) + "</span>" : ""))); if (this.k === "w" && pct > 0.02 && pct < 0.92) im.appendChild(el("pg", '<u style="width:' + Math.round(pct * 100) + '%"></u>')); }
      return lc;
    }
    var src = this.k === "w" || this.k === "e" ? x.still || x.banner || x.poster : x.big || x.poster, pg = x.dur ? Math.min(100, (x.time / x.dur) * 100) : 0, nm = nameOf(x);
    var c = el("cd" + (this.k === "n" ? " tn" : "") + (x.cur ? " cur" : ""), (this.k === "n" ? '<div class="nb' + (k > 8 ? " two" : "") + '">' + (k + 1) + "</div>" : "") + '<div class="im">' + pic([src, x.big, x.poster, x.banner]) + (x.badge ? '<div class="bd' + (x.badgeCls ? " " + x.badgeCls : "") + '">' + E(x.badge) + "</div>" : "") + newTag(x, this) + (x.next ? '<i class="dot"></i>' : "") + (!this.cap && this.k === "p" ? '<div class="pt"><b>' + E(nm) + "</b></div>" : "") + (pg ? '<div class="pg"><u style="width:' + pg + '%"></u></div>' : "") + "</div>" + (this.cap ? '<div class="tt">' + E(nm) + (x.sub || (this.o.grid && x.year) ? '<span class="st">' + E(x.sub ? T(x.sub) : x.year) + "</span>" : "") + "</div>" : "")); if (x.color) c.querySelector(".im").style.background = x.color;
    // the title the way key art carries it: the show's own logo low on the poster; a printed name only when no logo exists
    var pt = c.querySelector(".pt");
    if (pt) {
      pt.className = "pt wait"; var shown = false, reveal = function () { if (!shown) { shown = true; pt.className = "pt"; } };
      var t0 = setTimeout(reveal, 1600);
      if (!/^g/.test(String(x.id))) art(x).then(function (a) { if (!a.l || !c.parentNode && !c._row) { clearTimeout(t0); reveal(); return; } logo(size(a.l, 400), function (im) { clearTimeout(t0); pt.innerHTML = ""; pt.appendChild(im); pt.classList.add("lgo"); shown = true; pt.className = "pt lgo"; }); }, function () { clearTimeout(t0); reveal(); });
    }
    return c;
  };

  /* ---------- vertical list of rows ---------- */
  function VList(host, o) { this.o = o; this.rows = []; this.r = 0; this.el = el("rows"); this.box = el("clip"); this.up = o.raise || 0; this.scale = U; this.box.style.top = (o.top - 30) * U + "px"; this.box.style.height = (1110 - o.top + this.up) * U + "px"; this.box.appendChild(this.el); host.appendChild(this.box); }
  VList.prototype.resize = function () { if (this.scale === U) return; this.scale = U; this.box.style.top = (this.o.top - 30) * U + "px"; this.box.style.height = (1110 - this.o.top + this.up) * U + "px"; this.ly = null; this.rows.forEach(function (r) { if (r.el) r.unmount(); }); this.place(); };
  VList.prototype.lift = function (y) { if (this.ly === y) return; this.ly = y; this.box.style.transform = "translate3d(0," + y * U + "px,0)"; };
  VList.prototype.add = function (row) { this.rows.push(row); this.layout(); };
  VList.prototype.layout = function () { var y = 0, me = this; this.rows.forEach(function (r) { r.y = y; y += r.height; }); this.place(); };
  VList.prototype.place = function () { if (this.o.onRow) this.o.onRow(this.r); if (this.up) { var hi = this.r > 0 || !!this.forceUp; this.lift(hi ? -this.up : 0); if (this.o.onRise) this.o.onRise(hi); } var me = this, base = 30, ry = this.rows[this.r] ? this.rows[this.r].y : 0, view = 1080 - this.o.top + this.up; this.el.style.transform = "translate3d(0," + (base - ry) * U + "px,0)"; // rows are built a full row before they scroll in (their pictures are ready instead of popping in) and kept a while after
    // they leave (going back does not rebuild them): build window and keep window differ so a row never flickers in and out
    var now = Date.now(), fast = now - (this.lastPlace || 0) < 170; this.lastPlace = now;
    // a held key flies past rows: build only what is on screen, then build ahead once the remote rests
    if (fast) { clearTimeout(this.restT); this.restT = setTimeout(function () { me.lastPlace = 0; me.place(); }, 240); }
    var ahead = fast ? 300 : 800, behind = fast ? 700 : 900;
    this.rows.forEach(function (r) { var near = r.y + r.height > ry - behind && r.y < ry + view + ahead, keep = r.y + r.height > ry - 2200 && r.y < ry + view + 1800; if (near || (keep && r.el)) { if (!r.el) { me.el.appendChild(r.mount()); } r.el.style.top = r.y * U + "px"; } else if (r.el) r.unmount(); }); };
  VList.prototype.focus = function (on) { var me = this; this.rows.forEach(function (r, k) { r.focus(on && k === me.r); }); if (on && this.o.onFocus && this.cur()) this.o.onFocus(this.cur(), this.rows[this.r]); };
  VList.prototype.cur = function () { var r = this.rows[this.r]; return r && r.items[r.i]; };
  VList.prototype.key = function (k) {
    var r = this.rows[this.r]; if (!r) return false;
    if (k === "left" || k === "right") { var ok = r.move(k === "left" ? -1 : 1); if (ok && this.o.onFocus) this.o.onFocus(this.cur(), r); return ok; }
    if (k === "up" || k === "down") { var n = this.r + (k === "up" ? -1 : 1); if (n < 0 || n >= this.rows.length) return false; r.focus(false); if (this.o.keepCol) this.rows[n].i = clamp(r.i, 0, this.rows[n].items.length - 1); this.r = n; this.place(); if (this.o.keepCol) this.rows[n].draw(); this.focus(true); if (this.o.more && n >= this.rows.length - 4) this.o.more(); return true; }
    if (k === "ok") { var x = this.cur(); if (x) { (r.o.open || openItem)(x, r); } return true; }
    return false;
  };
  function openItem(x) { if (x && x.isSaga && x.saga) { push(new SagaScreen(x.saga)); return; } push(new Detail(x)); }

  /* ---------- screens ---------- */
  var cur = null, stack = [], tab = 1, inRail = false;
  var TABS = [["search", "Buscar"], ["home", "Inicio"], ["cal", "Nuevos"], ["compass", "Anime"], ["film", "Cine y TV"], ["books", "Biblioteca"], ["gear", "Ajustes"], ["al", "AniList"], ["plug", "Fuentes"]];
  function show(s) { risen(false); if (cur) { cur.el.classList.remove("on"); if (cur.hide) cur.hide(); } cur = s; if (!s.el.parentNode) view.appendChild(s.el); s.el.classList.add("on"); root.classList.toggle("in-stack", stack.length > 0); if (s.list instanceof VList) s.list.resize(); if (s.show) s.show(); bk(); }
  function push(s) { inRail = false; stack.push(cur); show(s); drawRail(); }
  function pop() { var old = cur, s = stack.pop(); if (!s) return false; show(s); drawRail(); if (old.drop) old.drop(); if (old.el.parentNode) old.el.parentNode.removeChild(old.el); return true; }
  function go(t) { tab = t; var abandoned = stack; stack = []; abandoned.forEach(function (s) { if (!s || s === cur) return; if (s.drop) s.drop(); if (s.el.parentNode) s.el.parentNode.removeChild(s.el); }); inRail = false; root.classList.remove("railo"); var old = cur; var s = [Search, Home, News, Explore, Movies, Mine, Settings, AniScreen, Sources][t] || Home; s = new s(); show(s); if (old && old !== s) { if (old.drop) old.drop(); if (old.el.parentNode) old.el.parentNode.removeChild(old.el); } drawRail(); }
  var rf = 1, VIS = [7, 0, 1, 3, 4, 2, 5, 8, 6], ICONS = { 0: 1, 5: 1, 6: 1 };
  function railLi(i) { return rail.querySelector('li[data-t="' + i + '"]'); }
  var SBI = { 1: "home", 3: "compass", 2: "cal", 4: "film", 5: "books", 0: "search", 6: "gear", 8: "plug" };
  var TOPN = [1, 3, 4, 2, 5, 0, 8, 6, 7];
  var SBN = [7, 0, 1, 3, 4, 2, 5, 8, 6];
  var CVIS = [0, 1, 3, 4, 2, 5, 8, 6];   // the Classic bar's order
  function layoutMode() { var l = opt("layout", ""); if (l === "top" || l === "side" || l === "classic") return l; if (l === "cinema") return "top"; return opt("classic", false) === true ? "classic" : "top"; }
  function classic() { return layoutMode() === "classic"; }
  function isCinema() { return layoutMode() !== "classic"; }
  function isSideRail() { return layoutMode() === "side"; }
  function applyLayout() {
    var m = layoutMode(), lkM = document.getElementById("tvModern");
    root.classList.toggle("classic", m === "classic");
    root.classList.toggle("cinema", m !== "classic");
    root.classList.toggle("nav-top", m === "top");
    root.classList.toggle("nav-side", m === "side");
    if (lkM) lkM.disabled = (m === "classic");
    if (rail) { rail.lg = ""; rail.innerHTML = ""; drawRail(); }
  }
  function applyClassic() { applyLayout(); }
  function drawRail() {
    var mode = layoutMode();
    root.classList.toggle("cinema", mode !== "classic");
    root.classList.toggle("nav-top", mode === "top");
    root.classList.toggle("nav-side", mode === "side");
    root.classList.toggle("classic", mode === "classic");
    var lkM0 = document.getElementById("tvModern"); if (lkM0) lkM0.disabled = (mode === "classic");
    if (mode === "side") {
      if (!rail.firstChild || rail.lg !== lang + ":side") {
        rail.lg = lang + ":side";
        var me = AL.me(), malU = store.get("malUser", ""), av = (me && me.avatar) || store.get("avatar", "");
        var pfName = (me && me.name) || malU || T("Tu perfil");
        rail.innerHTML = '<ul class="sb-list">' +
          SBN.map(function (k) {
            var sep = k === 8 ? '<li class="sb-div" aria-hidden="true"><span>RE:OTAKU</span></li>' : "";
            if (k === 7) {
              var avEl = av ? '<img class="sb-av" src="' + E(av) + '" alt="">' : '<span class="sb-av sb-av-mk">' + svg("user") + "</span>";
              return '<li data-t="7" class="pf">' + avEl + '<span class="sb-pf-name">' + E(pfName) + '</span><span class="sb-pf-ck ck"></span></li>';
            }
            return sep + '<li data-t="' + k + '">' + svg(SBI[k] || "home") + "<span>" + E(T(TABS[k][1])) + "</span></li>";
          }).join("") +
          '</ul><div class="sb-foot"><div class="sb-mk">' + (window.TV_MARK || "RE:OTAKU") + '</div><span class="sb-ck ck"></span><span class="sb-ver">v' + E(window.TV_VERSION || "4.0") + "</span></div>";
      }
      rail.className = "side" + (inRail ? " open" : "");
      root.classList.toggle("railo", inRail);
      rail.style.display = stack.length ? "none" : "";
      for (var k = 0; k < TABS.length; k++) {
        var li = railLi(k);
        if (li) li.className = (k === 7 ? "pf " : "") + (k === tab ? "cur " : "") + (inRail && k === rf ? "f" : "");
      }
      tick(); bk();
      return;
    }
    if (mode === "classic") {
      if (!rail.firstChild || rail.lg !== lang + ":classic") { rail.lg = lang + ":classic"; rail.innerHTML = '<div class="mk">' + (window.TV_MARK || "") + '</div><ul><b class="ln"></b>' + CVIS.map(function (k) { var only = k === 0 || k === 6 || k === 8; return '<li data-t="' + k + '"' + (only ? ' class="ic"' : "") + ">" + (only ? svg(TABS[k][0]) : E(T(({ 2: "Novedades", 5: "Mi lista" })[k] || TABS[k][1]))) + "</li>"; }).join("") + '</ul><div class="ck"></div>'; glass(); }
      rail.className = inRail ? "open" : ""; rail.style.display = stack.length ? "none" : ""; var f = inRail ? rf : tab; for (var k2 = 0; k2 < TABS.length; k2++) if (railLi(k2)) railLi(k2).className = (k2 === 0 || k2 === 6 || k2 === 8 ? "ic " : "") + (k2 === tab ? "cur " : "") + (k2 === f ? "f" : "");
      lens(); tick(); bk();
      return;
    }
    if (!rail.firstChild || rail.lg !== lang + ":top") {
      rail.lg = lang + ":top";
      var meT = AL.me(), malT = store.get("malUser", ""), avT = (meT && meT.avatar) || store.get("avatar", "");
      var pfT = (meT && meT.name) || malT || T("Tu perfil");
      var avElT = avT ? '<img class="tp-av" src="' + E(avT) + '" alt="">' : '<span class="tp-av tp-av-mk">' + svg("user") + "</span>";
      rail.innerHTML = '<div class="tp-brand">' + (window.TV_MARK || "RE:OTAKU") + '</div><ul class="tp-nav">' +
        [1, 3, 4, 2, 5].map(function (k) { return '<li data-t="' + k + '">' + svg(SBI[k] || "home") + "<span>" + E(T(TABS[k][1])) + "</span></li>"; }).join("") +
        '</ul><div class="tp-right"><ul class="tp-util">' +
        [0, 8, 6].map(function (k) { return '<li data-t="' + k + '" class="ic">' + svg(SBI[k]) + "</li>"; }).join("") +
        '<li data-t="7" class="pf">' + avElT + '<span class="tp-pf-name">' + E(pfT) + '</span></li></ul><span class="tp-sep" aria-hidden="true"></span><span class="tp-ck ck"></span></div>';
    }
    rail.className = "top-pill" + (inRail ? " open" : ""); root.classList.toggle("railo", inRail); rail.style.display = stack.length ? "none" : "";
    for (var k3 = 0; k3 < TABS.length; k3++) if (railLi(k3)) railLi(k3).className = (k3 === 7 ? "pf " : k3 === 0 || k3 === 6 || k3 === 8 ? "ic " : "") + (k3 === tab ? "cur " : "") + (inRail && k3 === rf ? "f" : "");
    tick(); bk();
  }
  // AniList in the bar: the logo and "Connect AniList" until signed in, then the account's avatar and name
  function alChip() { var me = AL.me(); if (classic()) return '<li data-t="7">' + (me && me.avatar ? '<img class="av" src="' + E(me.avatar) + '" alt="">' : '<img src="/tv/anilist.png" alt="">') + "<span>" + E(me ? me.name : AW("connect")) + "</span></li>"; return '<li data-t="7" class="pf">' + (me && me.avatar ? '<img class="av" src="' + E(me.avatar) + '" alt="">' : store.get("avatar", "") ? '<img class="av" src="' + E(store.get("avatar", "")) + '" alt="">' : '<img src="/tv/anilist.png" alt="">') + "<span><b>" + E(me ? me.name : AW("connect")) + "</b><small>AniList</small></span></li>"; }
  function lens() { var a = railLi(inRail ? rf : tab), n = rail.querySelector(".ln"); if (a && n && a.offsetWidth) { n.style.width = a.offsetWidth + "px"; n.style.transform = "translate3d(" + a.offsetLeft + "px,0,0)"; } }
  // real refraction at the rim of the bar: a displacement map of its exact size (strong sets only)
  function glass() {
    var ul = rail.querySelector("ul"); if (lite() || calm() || !ul || !window.CSS || !CSS.supports("backdrop-filter", "blur(1px)")) return;
    var w = ul.offsetWidth, h = ul.offsetHeight; if (!w) return; var r = h / 2, e = Math.round(h * 0.2);
    var map = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><defs><linearGradient id="x" x1="1" x2="0"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient></defs><rect width="' + w + '" height="' + h + '"/><rect width="' + w + '" height="' + h + '" rx="' + r + '" fill="url(#x)"/><rect width="' + w + '" height="' + h + '" rx="' + r + '" fill="url(#y)" style="mix-blend-mode:difference"/><rect x="' + e + '" y="' + e + '" width="' + (w - 2 * e) + '" height="' + (h - 2 * e) + '" rx="' + (r - e) + '" fill="#808080" style="filter:blur(' + e * 0.7 + 'px)"/></svg>';
    var box = document.getElementById("lensf"); if (!box) { box = el(""); box.id = "lensf"; box.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; document.body.appendChild(box); }
    box.innerHTML = '<svg width="0" height="0"><filter id="lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="data:image/svg+xml,' + encodeURIComponent(map) + '" x="0" y="0" width="' + w + '" height="' + h + '" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="-' + Math.round(h * 0.95) + '" xChannelSelector="R" yChannelSelector="B"/></filter></svg>';
    ul.style.webkitBackdropFilter = ul.style.backdropFilter = "blur(2px) url(#lens) blur(3px) saturate(1.7) brightness(1.12)";
  }
  // a visible way back for a mouse, an air remote or a finger
  var bkEl = el("bk", svg("back")); document.body.appendChild(bkEl); bkEl.addEventListener("click", function (e) { e.stopPropagation(); window.tvBack(); });
  function bk() { bkEl.className = "bk" + (stack.length && (root.classList.contains("ptr") || root.classList.contains("tch")) ? " on" : ""); }
  function tick() { if (cur instanceof Player) return; var cs = rail.querySelectorAll(".ck"), d = new Date(), s = d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes(); for (var i = 0; i < cs.length; i++) cs[i].textContent = s; } setInterval(tick, 20000);
  function railOn(v) { inRail = v; root.classList.remove("risen"); if (v) rf = railLi(tab) ? tab : 1; drawRail(); /* a page with no button in this bar (Profile in Classic) lights Home, never nothing */ if (cur.focus) cur.focus(!v); }
  function risen(v) { root.classList.toggle("risen", !!v); }

  function Hero(host) { this.el = el("hero", '<div class="in"></div>'); host.appendChild(this.el); this.n = 0; this.t = 0; }
  // a dark logo on a dark picture becomes white
  // The dark-logo check reads pixels, which forces a decode and (on a GPU canvas) a readback on the main thread. It ran for every
  // card logo on every row move and stalled weak sets (3 Dec 2026 trace). Now: one CPU canvas, a 24x10 sample, and the verdict
  // remembered per logo for good, so each logo is measured once ever.
  var LGW = null, lgC = null, lgG = null;
  function logo(url, done) { if (!LGW) LGW = kept("lgw", 60 * 864e5) || {}; var key = String(url).replace(/^https?:\/\/[^/]+/, "").replace(/\/t\/p\/\w+\//, "/"), known = LGW[key]; var im = new Image(); im.className = known === 1 ? "lg wh" : "lg"; im.decoding = "async"; if (known !== undefined) { im.onload = function () { done(im); }; im.onerror = function () { done(im); }; im.src = url; return; } im.crossOrigin = "anonymous"; im.onload = function () { var v = 0; try { if (!lgC) { lgC = document.createElement("canvas"); lgC.width = 24; lgC.height = 10; lgG = lgC.getContext("2d", { willReadFrequently: true }); } var w = 24, h = 10; lgG.clearRect(0, 0, w, h); lgG.drawImage(im, 0, 0, w, h); var d = lgG.getImageData(0, 0, w, h).data, n = 0, l = 0; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 120) { n++; var hi = Math.max(d[i], d[i + 1], d[i + 2]), lo = Math.min(d[i], d[i + 1], d[i + 2]); if (hi < 90 && hi - lo < 40) l++; } if (n && l / n > 0.75) { im.className = "lg wh"; v = 1; } LGW[key] = v; clearTimeout(logo.t); logo.t = setTimeout(function () { keep("lgw", LGW); }, 4000); } catch (e) {} done(im); }; im.onerror = function () { var p = new Image(); p.className = "lg"; p.onload = function () { done(p); }; p.src = url; }; im.src = url; }
  Hero.prototype.set = function (x, row, big) {
    var me = this, n = ++this.n; clearTimeout(this.t);
    this.t = setTimeout(function () {
      if (n !== me.n) return; var SN = { WINTER: "Invierno", SPRING: "Primavera", SUMMER: "Verano", FALL: "Otoño" }, kick = big && x.season && x.year ? T(SN[x.season]) + " " + x.year : (x.k || (row && T(row.title)) || ""); var box = el("in pend" + (lite() ? "" : " sw"), '<div class="k">' + E(kick) + "</div><h1>" + E(nameOf(x)) + '</h1><div class="m">' + (x.genres ? meta(x) : E(x.sub ? T(x.sub) : "")) + "</div><p></p>" + (big ? '<div class="act"></div>' : "")); me.el.innerHTML = ""; me.el.className = "hero" + (big ? " big" : ""); me.el.appendChild(box); if (big) { big(box); warm(x); }
      // text, backdrop and logo land together: the new slide stays hidden until its backdrop is decoded and its logo is
      // known (1.2 s at most), so a slow TV never shows a title over the previous slide art, or a title that turns into a logo
      var shown = false, bgOk = false, wait = 2, reveal = function () { if (shown || n !== me.n) return; shown = true; if (!bgOk && cur && cur.hero === me) { tint(x.color); backdrop("", big ? "wide" : false); } box.classList.remove("pend"); }, done = function () { if (--wait <= 0) reveal(); }; setTimeout(reveal, 1800); // past the limit the previous show's art is cleared, never shown under this title
      art(x).then(function (a) { if (n !== me.n || !cur || cur.hero !== me) return; tint(x.color); var u = full(a.b) || x.banner || x.poster || "", pre = new Image(); pre.decoding = "async"; pre.onload = pre.onerror = function () { if (n !== me.n || !cur || cur.hero !== me) return; bgOk = true; backdrop(u, big ? "wide" : false); done(); }; if (u) pre.src = u; else pre.onload(); if (a.l) logo(lite() ? size(a.l, 500) : a.l, function (im) { var h = box.querySelector("h1"); if (n === me.n && h) { im.alt = nameOf(x); box.replaceChild(im, h); } done(); }); else done(); }, reveal);
      syn(x).then(function (s) { if (n === me.n) box.querySelector("p").textContent = s || ""; });
    }, big ? 0 : 170);
  };
  function homeRows(d) {
    var rows = [], used = {}; function take(list) { return list.filter(function (x) { if (used[x.id]) return false; used[x.id] = 1; return true; }); }
    [["Tendencias", "a"], ["Nuevas esta temporada", "b"], ["Películas para esta noche", "c"], ["Mejor valoradas", "d"], ["Acción", "e"], ["Romance", "f"], ["Joyas ocultas", "g"], ["Comedia", "h"], ["Fantasía", "i"], ["Para un maratón corto", "k"], ["Clásicos que no fallan", "l"], ["Próximamente", "j"]].forEach(function (r) { var p = d[r[1]]; if (!p) return; var xs = take(p.media.map(item)); var SHAPE = { a: "l", b: "p", c: "p", d: "p", e: "p", f: "p", g: "p", h: "p", i: "p", j: "l", k: "l", l: "p" };
      if (xs.length > 3) rows.push(r[1] === "a" ? new Row("Top 10", xs.slice(0, 10).map(function (x, k) { var y = {}; for (var q in x) y[q] = x[q]; y.rank = k + 1; return y; }), "l") : new Row(r[0], xs, SHAPE[r[1]] || "p")); if (r[1] === "c") rows.push(genreRow(d)); });
    // Spanish names arrive in batches: the rows on screen are redrawn once
    var all = []; rows.forEach(function (r) { all = all.concat(r.items); }); for (var i = 0; i < all.length && i < 120; i += 24) askNames(all.slice(i, i + 24), function () { var l = cur && cur.list; if (!l || !l.rows) return; clearTimeout(homeRows.t); homeRows.t = setTimeout(function () { rename(l); }, 400); });
    return rows;
  }
  var GC = { Action: ["#e5383b", "#7a0f1f"], Adventure: ["#f48c06", "#8a3b00"], Comedy: ["#e0a100", "#7c4a00"], Drama: ["#4361ee", "#1b1f6b"], Fantasy: ["#7b2cbf", "#2f0a5c"], Romance: ["#ef476f", "#7d1440"], "Sci-Fi": ["#00a6c7", "#03435c"], Mystery: ["#3d5a80", "#16233a"], Sports: ["#2a9d55", "#0c4526"], Horror: ["#6b1d1d", "#1c0808"], Supernatural: ["#5a4fcf", "#231a66"], "Slice of Life": ["#2ab7a0", "#0b4f47"] };
  function genreRow(d) { var all = []; "abcdefghi".split("").forEach(function (k) { if (d[k]) all = all.concat(d[k].media); }); var used = {}; return new Row("Géneros", Object.keys(GC).map(function (g) { var m = all.filter(function (x) { return x.genres && x.genres[0] === g && !used[x.id]; })[0] || all.filter(function (x) { return x.genres && x.genres.indexOf(g) >= 0 && !used[x.id]; })[0]; if (m) used[m.id] = 1; return { id: "g" + g, g: g, name: G[g] || g, c: GC[g], poster: m ? m.coverImage.large : "", m: m ? item(m) : null, still: 1 }; }), "g", { quiet: true, open: function (x) { startGenre = x.g; go(3); } }); }
  var startGenre = "", NEWEP = {};
  function newTag(x, row) { return !x.badge && !x.rank && NEWEP[x.id] && !(row && row.o.quiet) ? '<div class="nw">' + E(T("Nuevo episodio")) + "</div>" : ""; }
  function season() { var d = new Date(), s = ["WINTER", "SPRING", "SUMMER", "FALL"][Math.floor(d.getMonth() / 3)]; return "season:" + s + ",seasonYear:" + d.getFullYear(); }
  function homeQuery() { var b = "type:ANIME,isAdult:false,"; function p(a, s, n) { return a + ":Page(perPage:" + (n || 24) + "){media(" + b + s + "){" + F + "}}"; } return "query{" + [p("a", "sort:TRENDING_DESC"), p("b", season() + ",sort:POPULARITY_DESC"), p("c", "format:MOVIE,sort:TRENDING_DESC"), p("d", "sort:SCORE_DESC,popularity_greater:60000"), p("e", 'genre:"Action",sort:TRENDING_DESC,format:TV'), p("f", 'genre:"Romance",sort:TRENDING_DESC'), p("g", "sort:SCORE_DESC,popularity_greater:15000,popularity_lesser:60000,averageScore_greater:78"), p("h", 'genre:"Comedy",sort:POPULARITY_DESC,format:TV'), p("i", 'genre:"Fantasy",sort:TRENDING_DESC'), p("j", "status:NOT_YET_RELEASED,sort:POPULARITY_DESC", 18), p("k", "format:TV,episodes_lesser:14,averageScore_greater:76,sort:POPULARITY_DESC"), p("l", "startDate_lesser:20060101,averageScore_greater:78,sort:POPULARITY_DESC")].join(" ") + "}"; }
  function contRow() {
    var h = lib.hist().slice(0, 20);
    if (!h.length) return null;
    return new Row("A continuación", h.map(function (x) {
      var sid = x.id, sk = srcKind(sid);
      return {
        id: sid, catalogId: x.catalogId || (sk === "catalog" ? String(sid).split(":")[2] : ""), catalogKind: x.catalogKind || (sk === "catalog" ? String(sid).split(":")[1] : ""),
        trSlug: x.trSlug || (sk === "turkish" ? String(sid).slice(8) : ""), epSlug: x.epSlug || "",
        mediaKind: x.mediaKind || (sk === "catalog" && String(sid).indexOf("catalog:movie:") === 0 ? "movie" : "series"),
        format: x.format || (sk === "catalog" && String(sid).indexOf("catalog:movie:") === 0 ? "MOVIE" : "TV"),
        name: x.title, poster: x.poster, still: x.still, banner: x.banner, backdrop: x.banner,
        time: x.time, dur: x.duration, ep: x.ep, season: x.season || 1, epNum: x.epNum || x.ep,
        lang: x.lang, sub: (x.format === "MOVIE" ? T("Película") : T("Episodio") + " " + x.ep),
        k: T("Seguir viendo"), title: { english: x.title, romaji: x.title }
      };
    }), "w", { label: "Seguir viendo", open: function (x) { push(new Player(x, x.ep || 1, opt("audio", x.lang || "sub"))); } });
  }
  function recent(n) { return json(API + "/recent?limit=" + n + "&adult=0").then(function (j) { var seen = {}, out = []; (j.data || []).forEach(function (e) { if (seen[e.anilistId] || out.length > 40) return; seen[e.anilistId] = 1; out.push(e); }); var ids = out.map(function (e) { return +e.anilistId; }); return al("query($ids:[Int]){Page(perPage:50){media(id_in:$ids){" + F + "}}}", { ids: ids }, "rec:" + ids.slice(0, 5).join("-") + ids.length, 36e5).then(function (d) { var by = {}; d.Page.media.forEach(function (m) { by[m.id] = m; }); return out.map(function (e) { var m = by[e.anilistId]; if (!m) return null; var x = item(m); x.badge = "E" + e.episode + (e.dub ? " · " + DUBL() : ""); x.ep = e.episode; x.k = T("Nuevo episodio"); x.at = e.addedAt; return x; }).filter(Boolean); }); }); }
  function recordVerified4k(x) {
    if (!x || !validLibId(x.id) || isAdultId(x.id)) return;
    try {
      var list = store.get("verified4k", []);
      if (!Array.isArray(list)) list = [];
      if (list.some(function (q) { return sameId(q.id, x.id); })) return;
      list.unshift({ id: x.id, title: nameOf(x), poster: x.big || x.poster || "", backdrop: x.backdrop || x.banner || "", year: x.year || null, score: x.score ? x.score / 10 : null, format: x.format || "", mediaKind: x.mediaKind || "", genres: x.genres || [], at: Date.now() });
      store.set("verified4k", list.slice(0, 40));
    } catch (e) {}
  }

  function Home() {
    var me = this; this.el = el("scr home2"); this.hero = new Hero(this.el); this.zone = "top"; this.b = 0; this.si = 0; this.slides = [];
    this.list = new VList(this.el, { top: 142, onFocus: function (x, r) { if (me.zone !== "list") return; if (r.o.quiet) { backdrop("", true); return; } backdropLater(x, true); }, onRow: function (n) { risen(me.zone === "list" && me.on && !isSideRail()); } });
    var c = contRow(); if (c) this.list.add(c);
    var insertRow = function (row, preferredIdx) {
      if (me.gone || !row || !row.items || !row.items.length) return;
      if (me.list.rows.some(function (q) { return q.title === row.title; })) return;
      var at = clamp(preferredIdx, 0, me.list.rows.length);
      me.list.rows.splice(at, 0, row);
      if (me.list.r >= at && me.moved) me.list.r++;
      me.list.layout();
      if (me.zone === "list") me.list.focus(!inRail);
    };
    // Owner flagship Hero lineup: Bleach TYBW #1, The Batman #2, then mixed 4K Cinema Movies/TV + Top Anime (strictly deduplicated by franchise & banner)
    var isEsUi = lang === "es";
    var HERO_BLEACH = {
      id: 185874, mal: 56784, format: "TV", year: 2026, score: 87, color: "#e85d2a",
      name: "BLEACH: Thousand-Year Blood War", title: { english: "BLEACH: Thousand-Year Blood War - The Calamity", romaji: "BLEACH: Sennen Kessen-hen - Kashintan" },
      poster: proxyImg("https://image.tmdb.org/t/p/w780/o8J1HvqO6QF1hMTY0eQq7itnUn4.jpg"),
      big: proxyImg("https://image.tmdb.org/t/p/w780/o8J1HvqO6QF1hMTY0eQq7itnUn4.jpg"),
      banner: proxyImg("https://image.tmdb.org/t/p/w1280/fwdosqd1BW1tDlvaF9qhMuERQGY.jpg"),
      backdrop: proxyImg("https://image.tmdb.org/t/p/w1280/fwdosqd1BW1tDlvaF9qhMuERQGY.jpg"),
      logo: proxyImg("https://image.tmdb.org/t/p/w500/7VDfmz4cG2UZ52h3AzH577SPnpe.png"),
      genres: ["Action", "Adventure", "Supernatural"],
      desc: T("La batalla definitiva de la Guerra de Sangre de los Mil Años entre los Segadores de Almas y los Quincy.")
    };
    var HERO_BATMAN = {
      id: "catalog:movie:414906", catalogId: "414906", catalogKind: "movie", mediaKind: "movie", format: "MOVIE", has4k: true, year: 2022, score: 77, color: "#c93b2b",
      name: "The Batman", title: { english: "The Batman", romaji: "The Batman" },
      poster: proxyImg("https://image.tmdb.org/t/p/w780/74xTEgt7R36Fpooo50r9T25onhq.jpg"),
      big: proxyImg("https://image.tmdb.org/t/p/w780/74xTEgt7R36Fpooo50r9T25onhq.jpg"),
      banner: proxyImg("https://image.tmdb.org/t/p/w1280/rvtdN5XkWAfGX6xDuPL6yYS2seK.jpg"),
      backdrop: proxyImg("https://image.tmdb.org/t/p/w1280/rvtdN5XkWAfGX6xDuPL6yYS2seK.jpg"),
      logo: proxyImg("https://image.tmdb.org/t/p/w500/haibnO2TycgulXD1Fj7b94L9m9E.png"),
      genres: ["Crime", "Mystery", "Thriller"],
      desc: T("En su segundo año combatiendo el crimen, Batman descubre la corrupción en Gotham mientras persigue a un asesino en serie conocido como Enigma.")
    };
    me.catalogSlides = [HERO_BATMAN];
    var heroFranchiseKey = function (x) {
      return String(nameOf(x) || rawTitleOf(x) || "").toLowerCase()
        .replace(/\b(season|temporada|part|parte|cour|final|the\s+calamity|the\s+conflict|the\s+separation)\b[\s\d:-]*/g, "")
        .replace(/[:\-–—].*$/, "").replace(/[^a-z0-9]+/g, "").slice(0, 24);
    };
    var dedupeHero = function (arr) {
      var seenId = {}, seenFk = {}, seenBg = {}, out = [];
      (arr || []).forEach(function (x) {
        if (!x || x.id == null) return;
        var k = String(x.id), fk = heroFranchiseKey(x), bg = String(x.backdrop || x.banner || "").replace(/[?&](?:l|cb)=[^&]*/g, "");
        if (seenId[k]) return;
        if (fk && fk.length >= 4 && seenFk[fk]) return;
        if (bg && seenBg[bg]) return;
        seenId[k] = 1;
        if (fk && fk.length >= 4) seenFk[fk] = 1;
        if (bg) seenBg[bg] = 1;
        out.push(x);
      });
      return out.slice(0, 7);
    };
    var contentMode = opt("contentMode", "all");
    var showAnimeHome = contentMode !== "cinema";
    var showCinemaHome = contentMode !== "anime";
    var paint = function (d) { if (me.full) return; me.full = true; var pool = d.b.media.slice(0, 8).concat(d.a.media.slice(0, 10)), seen = {}; var animePool = pool.filter(function (m) { if (seen[m.id] || !m.bannerImage) return false; seen[m.id] = 1; return true; }).map(item);
      if (showAnimeHome) {
        me.slides = dedupeHero((showCinemaHome ? [HERO_BLEACH, HERO_BATMAN].concat(me.catalogSlides.slice(1, 3)) : [HERO_BLEACH]).concat(animePool.slice(0, 5)));
        // Rank remaining anime candidates by verified TMDB artwork + logo while locking Bleach #1 and Batman #2
        Promise.all(animePool.slice(0, 7).map(function (x) { return art(x).then(function (a) { return (a.b ? 2 : 0) + (a.l ? 1 : 0); }, function () { return 0; }); })).then(function (sc) {
          if (me.gone) return; var ord = animePool.slice(0, 7).map(function (x, k) { return { x: x, s: sc[k], k: k }; }).sort(function (a, b) { return b.s - a.s || a.k - b.k; });
          var good = ord.filter(function (o) { return o.s >= 3; }); var pickedAnime = (good.length >= 3 ? good : ord).slice(0, 5).map(function (o) { return o.x; });
          var extraCatalog = showCinemaHome ? (me.catalogSlides || []).filter(function (s) { return !sameId(s.id, HERO_BATMAN.id); }) : [];
          me.slides = dedupeHero(showCinemaHome
            ? [HERO_BLEACH, HERO_BATMAN, pickedAnime[0], extraCatalog[0], pickedAnime[1], extraCatalog[1], pickedAnime[2]].filter(Boolean)
            : [HERO_BLEACH].concat(pickedAnime).filter(Boolean));
          if (me.zone === "top" && me.si === 0) me.slide(0);
        });
        askNames(me.slides, function () { if (me.zone === "top") me.slide(0); });
        homeRows(d).forEach(function (r) { me.list.add(r); });
      } else {
        me.slides = dedupeHero(me.catalogSlides.slice(0, 6));
        var c0 = contRow();
        if (c0) me.list.add(c0);
      }
      if (me.zone === "top") me.slide(0); me.place(); me.list.focus(!inRail && me.zone === "list"); boot(); };
    var old = kept("home3", 24 * 36e5); if (old) paint(old);
    if (showAnimeHome) {
      al(homeQuery(), {}, old ? "homefresh3" : "home3", 3 * 36e5).then(function (d) { keep("home3", d); paint(d); }, function () { if (!me.full) me.fail(); });
      recent(60).then(function (xs) { if (!xs.length || me.gone) return; var wk = Date.now() / 1000 - 6 * 864e2; xs.forEach(function (x) { var t = typeof x.at === "number" ? (x.at > 1e12 ? x.at / 1000 : x.at) : Date.parse(x.at) / 1000; if (!NEWEP[x.id] && (!t || t > wk)) NEWEP[x.id] = x.ep; }); me.list.rows.forEach(function (q) { if (q.el) q.unmount(); }); var r = new Row("Últimos episodios", xs, "l", { open: function (x) { push(new Detail(x)); } }); var at = me.list.rows[0] && me.list.rows[0].title === "A continuación" ? 1 : 0; me.list.rows.splice(at, 0, r); if (me.list.r >= at && me.moved) me.list.r++; me.list.layout(); if (me.zone === "list") me.list.focus(!inRail); boot(); }, function () {});
    } else if (!old) {
      paint({ a: { media: [] }, b: { media: [] } });
    }
    // Multi-source cinema rails (4K UHD Movies+TV, Popular Movies, Popular TV, Turkish Series) — non-blocking, strictly SFW
    var mixHeroSlides = function (extras) {
      if (!showCinemaHome || !extras || !extras.length) return;
      me.catalogSlides = [HERO_BATMAN].concat((me.catalogSlides || []).slice(1), extras.filter(function (x) { return x && x.backdrop; }));
      var seenC = {}, uniqC = [];
      me.catalogSlides.forEach(function (s) { if (!seenC[String(s.id)]) { seenC[String(s.id)] = 1; uniqC.push(s); } });
      me.catalogSlides = uniqC.slice(0, 6);
      var animeS = showAnimeHome ? (me.slides || []).filter(function (s) { return srcKind(s.id) === "anime" && !sameId(s.id, HERO_BLEACH.id); }) : [];
      var extraCatalog = me.catalogSlides.filter(function (s) { return !sameId(s.id, HERO_BATMAN.id); });
      var out = dedupeHero(showAnimeHome
        ? [HERO_BLEACH, HERO_BATMAN, animeS[0], extraCatalog[0], animeS[1], extraCatalog[1], animeS[2]].filter(Boolean)
        : [HERO_BATMAN].concat(extraCatalog).filter(Boolean));
      if (out.length) {
        me.slides = out;
        me.catalogSlides.forEach(function (cs) {
          art(cs).then(function (a) {
            if (!me.gone && cur === me && me.zone === "top" && me.slides[me.si] && sameId(me.slides[me.si].id, cs.id) && a.l) {
              var h = me.hero.el.querySelector(".in h1");
              if (h) logo(lite() ? size(a.l, 500) : a.l, function (im) { var h0 = me.hero.el.querySelector(".in h1"); if (h0 && !me.gone) { im.alt = nameOf(cs); h0.parentNode.replaceChild(im, h0); } });
            }
          });
        });
        if (me.zone === "top") me.acts();
      }
    };
    if (showCinemaHome) {
      catalogBrowse("4k", 1, { limit: 24 }).then(function (xs) {
        if (me.gone || !xs.length) return;
        mixHeroSlides(xs.slice(0, 2));
        var hasC = me.list.rows[0] && me.list.rows[0].title === "A continuación" ? 1 : 0;
        var hasNew = me.list.rows[hasC] && me.list.rows[hasC].title === "Últimos episodios" ? 1 : 0;
        insertRow(new Row("4K UHD Cinema", xs, "l", { cap: true }), hasC + hasNew);
        boot();
      }, function () {});
      catalogBrowse("movie", 1, { limit: 24 }).then(function (xs) {
        if (me.gone || !xs.length) return;
        mixHeroSlides(xs.slice(0, 2));
        insertRow(new Row("Películas populares", xs, "p", { cap: true }), showAnimeHome ? 4 : 2);
      }, function () {});
      catalogBrowse("tv", 1, { limit: 24 }).then(function (xs) {
        if (me.gone || !xs.length) return;
        mixHeroSlides(xs.slice(0, 2));
        insertRow(new Row("Series de TV populares", xs, "p", { cap: true }), showAnimeHome ? 5 : 3);
      }, function () {});
      insertRow(new Row("Sagas y Colecciones", sagaCards(), "l", { cap: true, open: function (x) { if (x && x.saga) push(new SagaScreen(x.saga)); } }), showAnimeHome ? 6 : 4);
      trBrowse("series", 1).then(function (xs) {
        if (me.gone || !xs.length) return;
        insertRow(new Row("Series turcas", xs.slice(0, 24), "p", { cap: true }), showAnimeHome ? 8 : 5);
      }, function () {});
    }
    this.place(); this.loop = setInterval(function () { if (cur === me && me.zone === "top" && !lite() && !document.hidden && Date.now() - (me.last || 0) > 9000 && me.slides.length > 1) me.slide(1); }, 1000);
  }
  Home.prototype = {
    holdOk: function (rep) {
      var l = this.list, r = l && l.rows[l.r], me = this; if (!r || r.title !== "A continuación") return false;
      if (rep > 0) { if (this.held) return true; clearTimeout(this.okT); clearTimeout(this.holdT); this.okDown = false; this.held = true; var x = r.items[r.i]; if (!x) return true;
        store.set("history", lib.hist().filter(function (h) { return !sameId(h.id, x.id); })); sfx("back"); toast("Quitado de A continuación");
        var c = contRow(); r.unmount(); if (c) { c.i = Math.min(r.i, c.items.length - 1); l.rows[l.r] = c; } else { l.rows.splice(l.r, 1); l.r = Math.min(l.r, l.rows.length - 1); } l.layout(); this.focus(true); return true; }
      this.held = false; clearTimeout(this.okT); clearTimeout(this.holdT); this.okDown = true;
      // OK released quickly plays; kept down 600 ms removes (works with and without key repeat)
      this.holdT = setTimeout(function () { if (me.okDown && !me.held && cur === me) me.holdOk(1); }, 600);
      return true;
    },
    place: function () { this.list.lift(this.zone === "top" ? 744 : 0); this.el.classList.toggle("top", this.zone === "top"); risen(this.zone === "list" && !isSideRail()); },
    slide: function (d) { var me = this, n = this.slides.length; if (!n) return; this.last = Date.now(); this.si = (this.si + d + n) % n; var x = this.slides[this.si]; this.hero.set(x, { title: x.has4k ? "4K UHD" : "Destacado" }, function () { me.acts(); }); var nx = this.slides[(this.si + 1) % n]; art(nx).then(function (a) { if (a.b) new Image().src = full(a.b); if (a.l) new Image().src = lite() ? size(a.l, 500) : a.l; }); },
    acts: function () { var me = this, x = this.slides[this.si], h = this.hero.el.querySelector(".act"); if (!h || !x) return; var last = lib.last(x.id), on = !!lib.get(x.id); this.btn = [["play", last ? (x.format === "MOVIE" ? T("Continuar") : T("Continuar episodio") + " " + last.ep) : T("Reproducir"), function () { push(new Player(x, last ? last.ep : 1, opt("audio", last && last.lang || "sub"))); }], ["info", "", function () { push(new Detail(x)); }], [on ? "check" : "plus", "", function () { lib.set(x, on ? null : "planning"); toast(on ? "Quitado de tu lista" : "Añadido a tu lista"); me.acts(); }]]; h.innerHTML = this.btn.map(function (b, k) { return '<span class="bt' + (b[1] ? "" : " ic") + (me.on && me.zone === "top" && k === me.b ? " f" : "") + '">' + svg(b[0]) + E(b[1]) + "</span>"; }).join("") + '<div class="dots">' + this.slides.map(function (q, k) { return "<i" + (k === me.si ? ' class="on"' : "") + "></i>"; }).join("") + "</div>"; },
    show: function () { bgEl.style.display = ""; var l = this.list, c = contRow(); if (c && l.rows[0] && l.rows[0].title === "A continuación") { l.rows[0].unmount(); l.rows[0] = c; l.layout(); } else if (c && (!l.rows[0] || l.rows[0].title !== "A continuación")) { l.rows.unshift(c); l.layout(); } if (this.zone === "top" && this.slides.length) this.slide(0); this.place(); this.focus(!inRail); },
    focus: function (v) { this.on = v; this.last = Date.now(); if (this.zone === "top") this.acts(); this.list.focus(v && this.zone === "list"); },
    toTop: function () { if (this.zone === "top") return false; clearTimeout(bgT); risen(false); this.zone = "top"; this.list.r = 0; this.list.place(); this.place(); this.slide(0); this.focus(true); return true; },
    tap: function (t) { var b = at(t, "bt"); if (b >= 0) { this.zone = "top"; this.b = b; this.acts(); this.btn[b][2](); return true; } },
    key: function (k, rep) {
      this.last = Date.now();
      if (k === "okup") { if (this.okDown) { this.okDown = false; clearTimeout(this.holdT); if (!this.held && this.zone === "list" && cur === this) this.list.key("ok"); } return true; }
      if (k === "ok" && this.zone === "list" && this.holdOk(rep || 0)) return true;
      if (this.zone === "top") {
        if (k === "left") { if (this.b) { this.b--; this.acts(); return true; } if (isSideRail()) return false; this.slide(-1); return true; }
        if (k === "right") { if (this.b < 2) { this.b++; this.acts(); } else this.slide(1); return true; }
        if (k === "ok") { if (this.btn) this.btn[this.b][2](); return true; }
        if (k === "down") { if (this.list.rows.length) { this.moved = true; this.zone = "list"; this.place(); this.focus(true); } return true; }
        return false;
      }
      if (k === "down" || k === "up") this.moved = true;
      if (this.list.key(k)) return true;
      if (k === "up") { this.toTop(); return true; }
      if (isSideRail() && k === "left") return false;
      return true;
    },
    drop: function () { this.gone = true; clearInterval(this.loop); }, fail: function () { boot(); var e = el("msg", E(T("No se pudo cargar. Comprueba tu conexión."))); this.el.appendChild(e); var me = this; setTimeout(function () { if (cur === me) go(1); }, 8000); } };

  /* a page that is a grid of posters, with optional chips on top */
  function Grid(title, o) {
    var me = this; this.el = el("scr grd", '<header class="catalog-heading"><h1>' + E(T(title)) + '</h1><span></span></header>'); this.o = o; this.sel = o.start || 0; this.zone = o.chips ? "chips" : "list"; this.ci = this.sel; this.run = 0;
    if (o.chips) { this.ch = el("chips"); this.ch.style.top = "24rem"; this.el.appendChild(this.ch); this.paintChips(); }
    this.load();
  }
  Grid.prototype = {
    paintChips: function () { var me = this, ch = this.ch, markup = this.o.chips.map(function (c) { return '<span class="bt">' + E(T(c[0])) + "</span>"; }).join(""); if (ch._markup !== markup) { ch.innerHTML = markup; ch._markup = markup; } var selected = ch.children[this.sel], focused = ch.children[this.ci], prev = ch.querySelector(".on"), oldFocus = ch.querySelector(".f"), target = this.zone === "chips" && this.act ? focused : null; if (prev && prev !== selected) prev.classList.remove("on"); if (selected && prev !== selected) selected.classList.add("on"); if (oldFocus && oldFocus !== target) oldFocus.classList.remove("f"); if (target && oldFocus !== target) target.classList.add("f"); if (!focused) return; var last = ch.lastElementChild, width = ch.clientWidth || innerWidth - 16 * U * 10, max = Math.max(0, last.offsetLeft + last.offsetWidth - width), offset = clamp(focused.offsetLeft + focused.offsetWidth / 2 - width / 2, 0, max); ch.style.transform = "translate3d(" + -offset + "px,0,0)"; },
    load: function () { var me = this, n = ++this.run; if (this.sp) { if (this.sp.parentNode) this.sp.parentNode.removeChild(this.sp); this.sp = null; } if (this.list) this.list.box.parentNode.removeChild(this.list.box); this.list = new VList(this.el, { top: isSideRail() ? 225 : (isCinema() ? 295 : 350), raise: isSideRail() ? 135 : (isCinema() ? 200 : 250), onRise: function (v) { if (cur === me) risen(v && me.act && me.zone === "list"); }, keepCol: true, onFocus: function (x) { me.el.querySelector(".catalog-heading span").textContent = nameOf(x); backdropLater(x, true); }, more: function () { me.more(); } }); this.page = 0; this.done = false; this.busy = false; this.seenIds = {}; this.emptyPages = 0; if (this.zone === "retry") this.zone = this.ch ? "chips" : "list"; var m = this.el.querySelector(".msg"); if (m) m.parentNode.removeChild(m); this.sp = skel("p"); this.el.appendChild(this.sp); this.more(n); },
    more: function (retry) { var me = this, n = this.run; if (this.busy || this.done) return; var failed = this.el.querySelector(".retry-state"); if (failed && failed.classList.contains("retry-later") && retry !== true) return; this.busy = true; if (failed) { failed.parentNode.removeChild(failed); if (!this.sp && !this.list.rows.length) { this.sp = skel("p"); this.el.appendChild(this.sp); } } var page = this.page + 1; this.o.load(this.o.chips ? this.o.chips[this.sel] : null, page).then(function (rawXs) { if (n !== me.run) return; me.page = page; me.busy = false; if (me.zone === "retry") me.zone = me.list.rows.length ? "list" : me.ch ? "chips" : "list"; var message = me.el.querySelector(".msg"); if (message) message.parentNode.removeChild(message); if (me.sp) { me.el.removeChild(me.sp); me.sp = null; } var rawArr = Array.isArray(rawXs) ? rawXs : []; var xs = rawArr.filter(function (x) { if (!x || x.id == null) return false; var k = String(x.id); if (me.seenIds[k]) return false; me.seenIds[k] = 1; return true; }); if (!rawArr.length || !me.o.paged) me.done = true; else if (!xs.length) { me.emptyPages = (me.emptyPages || 0) + 1; if (me.emptyPages >= 2) me.done = true; } else me.emptyPages = 0; if (!xs.length && !me.list.rows.length) me.el.appendChild(el("msg emp", '<div class="emp-ic">' + svg("list") + '</div><b>' + E(T(me.o.empty || "Nada por aquí todavía.")) + "</b>" + (me.o.hint ? "<span>" + E(T(me.o.hint)) + "</span>" : ""))); for (var i = 0; i < xs.length; i += 6) { var r = new Row("", xs.slice(i, i + 6), "gp", { grid: true, open: me.o.open }); r.height = 393 + 92 + 52; me.list.add(r); } askNames(xs, function () { if (n === me.run) rename(me.list); }); me.focus(me.act); boot(); if (me.o.paged && !me.done && me.list.rows.length <= 2) me.more(); }, function () { if (n !== me.run) return; me.busy = false; if (me.sp) { me.el.removeChild(me.sp); me.sp = null; } { var oldMessage = me.el.querySelector(".msg"); if (oldMessage) oldMessage.parentNode.removeChild(oldMessage); var labels = ["Reintentar", "Retry", "\u518d\u8a66\u884c", "Tentar novamente", "R\u00e9essayer", "Riprova", "Erneut versuchen", "다시 시도", "Tekrar dene", "फिर से कोशिश करें", "Thử lại", "重试"]; me.el.appendChild(el("msg retry-state" + (me.list.rows.length ? " retry-later" : ""), '<div>' + E(T("No se pudo cargar. Comprueba tu conexi\u00f3n.")) + '</div><button class="bt retry" type="button">' + E(labels[LANGS.indexOf(lang)] || labels[0]) + "</button>")); me.focus(me.act); } }); },
    show: function () { if (this.zone === "chips") { tint(""); backdrop("", true); } this.focus(!inRail); this.list.place(); }, hide: function () { clearTimeout(bgT); }, tap: function (t) { if (t.closest(".retry-state .retry")) { this.zone = "retry"; this.focus(true); this.more(true); return true; } var b = t.closest(".chips") ? at(t, "bt") : -1; if (b >= 0) { var ch = this.o.chips && this.o.chips[b]; if (ch && ch[1] === "hentai:browse" && !hentaiVerified) { var me0 = this; open18Gate(function (ok) { if (ok) { me0.zone = "chips"; me0.ci = me0.sel = b; me0.focus(true); me0.load(); } }); return true; } this.zone = "chips"; this.ci = this.sel = b; this.focus(true); this.load(); return true; } },
    paintRetry: function () { var msg = this.el.querySelector(".retry-state"); if (!msg) return; var retry = msg.querySelector(".retry"); retry.classList.toggle("f", !!this.act && this.zone === "retry"); if (msg.classList.contains("retry-later")) msg.classList.toggle("retry-ready", this.zone === "retry" || (this.zone === "list" && this.list.r === this.list.rows.length - 1)); },
    focus: function (v) { this.act = v; if (this.ch) this.paintChips(); this.paintRetry(); if (this.zone === "retry") { this.list.focus(false); return; } if (this.zone === "chips" && this.list.rows.length === 0) { this.list.focus(false); return; } this.list.focus(v && this.zone === "list"); },
    key: function (k) {
      if (this.zone === "retry") { if (k === "ok") { this.more(true); return true; } if (k === "up" && !this.busy) { this.zone = this.list.rows.length ? "list" : this.ch ? "chips" : "list"; this.focus(true); return !!(this.ch || this.list.rows.length); } return true; }
      if (this.zone === "chips") { if (k === "down" && this.el.querySelector(".retry-state .retry")) { this.zone = "retry"; this.focus(true); return true; } if (k === "left") { if (!this.ci) return isSideRail() ? false : true; this.ci--; this.paintChips(); return true; } if (k === "right") { this.ci = Math.min(this.o.chips.length - 1, this.ci + 1); this.paintChips(); return true; } if (k === "down" && this.list.rows.length) { this.zone = "list"; this.focus(true); return true; } if (k === "ok") { var ch = this.o.chips[this.ci]; if (ch && ch[1] === "hentai:browse" && !hentaiVerified) { var me0 = this, idx0 = this.ci; open18Gate(function (ok) { if (ok) { me0.sel = idx0; me0.paintChips(); me0.load(); } }); return true; } this.sel = this.ci; this.paintChips(); this.load(); return true; } return isSideRail() ? true : k !== "up"; }
      if (k === "down" && this.list.r === this.list.rows.length - 1 && this.el.querySelector(".retry-later")) { this.zone = "retry"; this.focus(true); return true; } if (this.list.key(k)) { this.paintRetry(); return true; } if (k === "up" && this.ch) { this.zone = "chips"; this.ci = this.sel; this.list.r = 0; this.list.place(); this.focus(true); return true; } return isSideRail() ? k !== "left" : k !== "up";
    },
  };
  var ad18Modal = null;
  function open18Gate(done) {
    if (ad18Modal) return;
    var pick = 1;
    var box = el("ad18-gate", '<div class="ad18-box"><div class="ad18-pill">18+</div><h2>' + E(T("Contenido solo para adultos")) + "</h2><p>" + E(T("Esta sección está aislada del inicio, la búsqueda, tu biblioteca y el historial. Confirma que tienes 18 años o más para continuar.")) + '</p><div class="ad18-acts"></div></div>');
    function draw() {
      box.querySelector(".ad18-acts").innerHTML = [T("Confirmar 18+"), T("Cancelar")].map(function (t, i) {
        return '<span class="bt' + (i === pick ? " f" : "") + '" data-g="' + i + '">' + E(t) + "</span>";
      }).join("");
    }
    function close(ok) {
      if (!ad18Modal) return;
      ad18Modal = null;
      if (box.parentNode) box.parentNode.removeChild(box);
      if (ok) hentaiVerified = true;
      if (done) done(!!ok);
    }
    box.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest ? e.target.closest("[data-g]") : null; if (b) close(+b.getAttribute("data-g") === 0); });
    ad18Modal = {
      key: function (k) { if (k === "left" || k === "right") { pick = k === "right" ? 1 : 0; sfx("move"); draw(); } else if (k === "ok") { sfx(pick === 0 ? "ok" : "back"); close(pick === 0); } },
      back: function () { sfx("back"); close(false); }
    };
    draw();
    document.body.appendChild(box);
  }
  function backdropLater(x, deep) { var revision = backdropLater.revision = (backdropLater.revision || 0) + 1; clearTimeout(bgT); if (lite() || !opt("dynBg", true)) { backdrop("", deep); return; } tint(x.color); var at = cur; bgT = setTimeout(function () { art(x).then(function (a) { if (cur !== at || backdropLater.revision !== revision) return; backdrop(size(a.b, 1280) || x.banner || "", deep); }); }, 350); }
  var GEN = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Romance", "Sci-Fi", "Slice of Life", "Mystery", "Supernatural", "Sports", "Horror", "Psychological", "Mecha"];
  function pageOf(args, key) { return function (c, p) { var a = (args || "") + (c && c[1] ? "," + c[1] : ""); if (!/sort:/.test(a)) a += ",sort:TRENDING_DESC"; return al("query{Page(page:" + p + ",perPage:28){media(type:ANIME,isAdult:false" + (a.charAt(0) === "," ? a : "," + a) + "){" + F + "}}}", {}, key + a + p, 3 * 36e5).then(function (d) { return d.Page.media.map(item); }); }; }
  function airingSchedule() {
    var now = Math.floor(Date.now() / 1000), from = now - 6 * 3600, to = now + 7 * 86400;
    return al("query($a:Int,$b:Int){Page(page:1,perPage:50){airingSchedules(airingAt_greater:$a,airingAt_lesser:$b,sort:TIME){episode airingAt media{isAdult " + F + "}}}}", { a: from, b: to }, "cal:" + Math.floor(now / 3600), 36e5).then(function (d) {
      var seen = {}, out = [];
      (d.Page && d.Page.airingSchedules || []).forEach(function (s) {
        if (!s || !s.media || s.media.isAdult || seen[s.media.id]) return;
        seen[s.media.id] = 1;
        var x = item(s.media), dt = new Date(s.airingAt * 1000), wd = "";
        try { wd = new Intl.DateTimeFormat(lang, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(dt); } catch (e) { wd = "E" + s.episode; }
        x.badge = "E" + s.episode + " · " + wd;
        x.ep = s.episode;
        out.push(x);
      });
      return out;
    });
  }
  function Explore() {
    var chips = [
      ["Tendencias Anime", "sort:TRENDING_DESC"],
      ["Últimos episodios", "anime:recent"],
      ["Español Latino", "anime:esdub"],
      ["Populares", "sort:POPULARITY_DESC"],
      ["Esta temporada", season() + ",sort:POPULARITY_DESC"],
      ["Top MAL / Valoradas", "sort:SCORE_DESC,popularity_greater:20000"],
      ["Sagas de Anime", "sagas:anime"],
      ["Maratón corto", "format:TV,episodes_lesser:14,averageScore_greater:75,sort:POPULARITY_DESC"],
      ["Clásicos", "startDate_lesser:20080101,averageScore_greater:76,sort:POPULARITY_DESC"],
      ["Próximamente", "status:NOT_YET_RELEASED,sort:POPULARITY_DESC"]
    ].concat(GEN.map(function (g) { return [G[g] || g, 'genre:"' + g + '"']; })).concat([["18+ (Aislado)", "hentai:browse"]]);
    var startIdx = 0;
    if (startGenre) startIdx = 10 + Math.max(0, GEN.indexOf(startGenre));
    else if (typeof startExploreChip === "string" && startExploreChip) {
      var found = chips.findIndex(function (c) { return c[1] === startExploreChip; });
      if (found >= 0) startIdx = found;
    } else if (typeof startExploreChip === "number" && startExploreChip >= 0) startIdx = clamp(startExploreChip, 0, chips.length - 1);
    startGenre = ""; startExploreChip = -1;
    Grid.call(this, "Anime", {
      paged: true, chips: chips, start: startIdx,
      load: function (c, p) {
        var v = c && c[1] || "";
        if (v === "anime:recent") {
          if (p > 1) return Promise.resolve([]);
          return recent(36).catch(function () { return []; });
        }
        if (v === "anime:esdub") {
          return fetch("/api/reotaku-es/browse?page=" + (p || 1)).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
            var arr = (d && (d.items || d.results || d.data)) || [];
            if (!arr.length && p === 1) return pageOf("sort:POPULARITY_DESC", "ex")(c, 1);
            // Only real AniList ids open an anime page (a bare slug would reach AniList as $id: Int).
            return arr.map(function (x) {
              var aid = +(x.anilistId || x.anilist || (/^\d+$/.test(String(x.id || "")) ? x.id : 0)) || 0;
              var t = String((x.title && typeof x.title === "object" ? (x.title.english || x.title.romaji) : x.title) || x.name || "");
              if (!(aid > 0) || !t) return null;
              return {
                id: aid,
                name: t,
                title: { english: t, romaji: t },
                poster: x.poster || x.cover || x.image || "",
                banner: x.banner || x.poster || x.cover || "",
                year: x.year || "",
                score: x.score || 0
              };
            }).filter(Boolean);
          }).catch(function () { return p === 1 ? pageOf("sort:POPULARITY_DESC", "ex")(c, 1) : []; });
        }
        if (v === "sagas:anime" || v === "sagas:all") {
          if (p > 1) return Promise.resolve([]);
          var cards = sagaCards().filter(function (sc) { return v === "sagas:all" || srcKind(sc.leadId) === "anime"; });
          return Promise.all(cards.map(function (sc) { return new Promise(function (res) { hydrateSagaCardArt(sc, function () { res(sc); }); }); }));
        }
        if (v === "catalog:4k") return catalogBrowse("4k", p, { limit: 24 });
        if (v === "catalog:movie") return catalogBrowse("movie", p, { limit: 24 });
        if (v === "catalog:tv") return catalogBrowse("tv", p, { limit: 24 });
        if (v === "tr:series") return trBrowse("series", p);
        if (v === "hentai:browse") return hentaiVerified ? hBrowse(p) : Promise.resolve([]);
        return pageOf("", "ex")(c, p);
      }
    });
  } Explore.prototype = Object.create(Grid.prototype);
  var startExploreChip = -1;
  function Movies() {
    Grid.call(this, "Cine y TV", {
      paged: true,
      chips: [
        ["Películas populares", "catalog:movie"], ["Series TV", "catalog:tv"], ["4K UHD", "catalog:4k"],
        ["Sagas de Cine", "sagas:cinema"], ["Todas las Sagas", "sagas:all"],
        ["Series turcas", "tr:series"], ["Acción", "catalog:movie:Action"], ["Ciencia ficción", "catalog:movie:Sci-Fi"],
        ["Drama", "catalog:movie:Drama"], ["Comedia", "catalog:movie:Comedy"], ["Suspense", "catalog:movie:Thriller"],
        ["Terror", "catalog:movie:Horror"], ["Fantasía", "catalog:movie:Fantasy"], ["Romance", "catalog:movie:Romance"],
        ["Animación", "catalog:movie:Animation"], ["Aventura", "catalog:movie:Adventure"],
        ["Películas de anime", "anime:movie"], ["Anime top", "anime:top"]
      ],
      load: function (c, p) {
        var v = c && c[1] || "catalog:movie";
        if (v === "sagas:cinema" || v === "sagas:all") {
          if (p > 1) return Promise.resolve([]);
          var cards = sagaCards().filter(function (sc) { return v === "sagas:all" || srcKind(sc.leadId) === "catalog"; });
          return Promise.all(cards.map(function (sc) { return new Promise(function (res) { hydrateSagaCardArt(sc, function () { res(sc); }); }); }));
        }
        if (v === "catalog:4k") return catalogBrowse("4k", p, { limit: 24 });
        if (v === "catalog:movie") return catalogBrowse("movie", p, { limit: 24 });
        if (v === "catalog:tv") return catalogBrowse("tv", p, { limit: 24 });
        if (v === "tr:series") return trBrowse("series", p);
        if (v.indexOf("catalog:movie:") === 0) return catalogBrowse("movie", p, { genre: v.slice(10), limit: 24 });
        if (v === "anime:top") return pageOf("format:MOVIE,sort:SCORE_DESC,popularity_greater:20000", "mvt")(null, p);
        return pageOf("format:MOVIE,sort:TRENDING_DESC", "mv")(null, p);
      }
    });
  } Movies.prototype = Object.create(Grid.prototype);

  /* ---------- Franchise Saga Timeline Screen ---------- */
  function SagaScreen(saga) {
    var me = this;
    this.saga = saga;
    this.zone = "list";
    this.el = el("scr dt2 saga-scr", '<div class="detail-veil" aria-hidden="true"></div><div class="dt"><div class="saga-kicker">' + E(T("Orden de visualización")) + " · " + saga.entries.length + " " + E(T("títulos")) + '</div><h1>' + E(T(saga.name)) + '</h1><div class="m">' + E(T(saga.sub)) + '</div><p>' + E(T(saga.desc)) + '</p></div>');
    this.list = new VList(this.el, {
      top: 495, raise: 360,
      onRise: function (v) { me.el.classList.toggle("low", v); bgEl.classList.toggle("dim", v); },
      onFocus: function (x) {
        if (!x) return;
        if (x.color) tint(x.color);
        art(x).then(function (a) {
          if (cur !== me || me.gone) return;
          var u = full(a.b) || x.backdrop || x.banner || "";
          if (u) backdrop(u, "wide");
        });
      }
    });
    this.sp = skel("p");
    this.el.appendChild(this.sp);
    hydrateSagaEntries(saga).then(function (items) {
      if (me.gone) return;
      if (me.sp && me.sp.parentNode) me.sp.parentNode.removeChild(me.sp);
      me.items = items;
      var row = new Row("Orden cronológico", items, "p", {
        cap: true,
        open: function (x) { push(new Detail(x)); }
      });
      me.list.add(row);
      var lead = items[0];
      if (lead) {
        var b0 = lead.backdrop || lead.banner || lead.poster || "";
        if (b0 && cur === me) backdrop(full(b0), "wide");
        art(lead).then(function (a) {
          if (!me.gone && cur === me && a.b) backdrop(full(a.b), "wide");
        });
      }
      me.focus(true);
    }, function () {
      if (me.gone) return;
      if (me.sp && me.sp.parentNode) me.sp.parentNode.removeChild(me.sp);
    });
  }
  SagaScreen.prototype = {
    show: function () { rail.style.display = "none"; this.focus(true); },
    focus: function (v) { this.list.focus(v); },
    key: function (k) { return this.list.key(k) || true; },
    tap: function () { return false; },
    drop: function () { this.gone = true; }
  };
  function News() {
    Grid.call(this, "Nuevos", {
      chips: [["Todo lo nuevo", "all"], ["Últimos episodios", "r"], ["Nuevas películas", "nm"], ["Nuevas series TV", "ntv"], ["Anime nuevo", "n"], ["Esta semana", "cal"], ["Series turcas hoy", "tr"], ["Próximamente", "s"], ["De tu lista", "m"]],
      load: function (c) {
        if (c[1] === "all") {
          return Promise.all([
            recent(24).catch(function () { return []; }),
            catalogBrowse("movie", 1, { sort: "newest", limit: 12 }).catch(function () { return []; }),
            catalogBrowse("tv", 1, { sort: "newest", limit: 12 }).catch(function () { return []; }),
            pageOf("status:NOT_YET_RELEASED,sort:POPULARITY_DESC", "sn")(null, 1).catch(function () { return []; })
          ]).then(function (res) {
            var out = [], seen = {}, add = function (arr) { (arr || []).forEach(function (x) { if (!x || seen[String(x.id)]) return; seen[String(x.id)] = 1; out.push(x); }); };
            var max = Math.max(res[0].length, res[1].length, res[2].length);
            for (var i = 0; i < max; i++) {
              if (res[0][i]) add([res[0][i]]);
              if (res[1][i]) add([res[1][i]]);
              if (res[2][i]) add([res[2][i]]);
            }
            add(res[3].slice(0, 12));
            return out;
          });
        }
        if (c[1] === "nm") return catalogBrowse("movie", 1, { sort: "newest", limit: 30 });
        if (c[1] === "ntv") return catalogBrowse("tv", 1, { sort: "newest", limit: 30 });
        if (c[1] === "cal") return airingSchedule();
        if (c[1] === "r") return recent(100);
        if (c[1] === "n") return pageOf(season() + ",sort:START_DATE_DESC,popularity_greater:1500", "nw")(null, 1);
        if (c[1] === "tr") return trBrowse("episodes", 1);
        if (c[1] === "s") return pageOf("status:NOT_YET_RELEASED,sort:POPULARITY_DESC", "sn")(null, 1);
        return recent(100).then(function (xs) { var l = lib.all(); return xs.filter(function (x) { return l[String(x.id)]; }); });
      },
      empty: "Los episodios nuevos de tus series aparecerán aquí."
    });
  } News.prototype = Object.create(Grid.prototype);
  function Mine() {
    Grid.call(this, "Biblioteca", {
      chips: [["Todo", ""], ["Viendo", "watching"], ["Pendientes", "planning"], ["Completados", "completed"], ["Pausados", "paused"], ["Historial", "h"], ["4K Verificado", "4k"]],
      empty: "Tu lista está vacía",
      hint: "Pulsa + en cualquier serie o película para guardarla, o importa desde AniList o MyAnimeList.",
      load: function (c) {
        if (c[1] === "4k") {
          var v4 = store.get("verified4k", []);
          return Promise.resolve((Array.isArray(v4) ? v4 : []).filter(function (x) { return x && validLibId(x.id) && !isAdultId(x.id); }).map(function (x) {
            var sid = x.id, sk = srcKind(sid);
            return { id: sid, catalogId: sk === "catalog" ? String(sid).split(":")[2] : "", catalogKind: sk === "catalog" ? String(sid).split(":")[1] : "", name: x.title, poster: x.poster, banner: x.backdrop || x.poster, backdrop: x.backdrop || x.poster, year: x.year, badge: "4K UHD", badgeCls: "uhd", format: x.format, genres: x.genres || [], title: { english: x.title, romaji: x.title } };
          }));
        }
        if (c[1] === "h") return Promise.resolve(lib.hist().map(function (h) {
          var sid = h.id, sk = srcKind(sid);
          return { id: sid, catalogId: sk === "catalog" ? String(sid).split(":")[2] : "", catalogKind: sk === "catalog" ? String(sid).split(":")[1] : "", trSlug: sk === "turkish" ? String(sid).slice(8) : "", name: h.title, poster: h.poster, banner: h.banner, badge: h.format === "MOVIE" ? T("Película") : "E" + h.ep, title: { english: h.title, romaji: h.title } };
        }));
        var l = lib.all();
        return Promise.resolve(Object.keys(l).filter(function (k) { return validLibId(k) && !isAdultId(k); }).map(function (k) {
          var x = l[k], sid = /^\d+$/.test(k) ? +k : k, sk = srcKind(sid);
          return { id: sid, catalogId: sk === "catalog" ? String(sid).split(":")[2] : "", catalogKind: sk === "catalog" ? String(sid).split(":")[1] : "", trSlug: sk === "turkish" ? String(sid).slice(8) : "", name: x.title, poster: x.poster, banner: x.banner || "", genres: x.genres || [], format: x.format, year: x.year, st: x.status, at: x.at || 0, badge: sk === "turkish" ? "TR" : "", badgeCls: sk === "turkish" ? "tr" : "", title: { english: x.title, romaji: x.title } };
        }).filter(function (x) { return !c[1] || x.st === c[1]; }).sort(function (a, b) { return b.at - a.at; }));
      }
    });
  } Mine.prototype = Object.create(Grid.prototype);

  /* ---------- choose an avatar: characters grouped by series ---------- */
  var AVS = [21, 113415, 154587, 101922, 140960, 171018, 127230, 20, 16498, 166531];
  function Avatars() {
    var me = this; this.el = el("scr grd avs", '<header class="catalog-heading"><h1>' + E(T("Elige un avatar")) + "</h1><span></span></header>");
    this.list = new VList(this.el, { top: 250, raise: 200, onRise: function (v) { me.el.classList.toggle("low", v); } }); this.sp = skel("l"); this.el.appendChild(this.sp);
    var q = "query{" + AVS.map(function (id) { return "m" + id + ":Media(id:" + id + "){title{romaji english} characters(sort:[ROLE,RELEVANCE,ID],perPage:12){nodes{id name{full} image{large}}}}"; }).join(" ") + "}";
    al(q, {}, "avatars", 7 * 864e5).then(function (d) { if (me.gone) return; if (me.sp.parentNode) me.el.removeChild(me.sp); var mine = store.get("avatar", "");
      AVS.forEach(function (id) { var m = d["m" + id]; if (!m) return; var xs = m.characters.nodes.filter(function (c) { return c.image && c.image.large && !/default\.jpg/.test(c.image.large); }).map(function (c) { return { id: "a" + c.id, name: c.name.full, pic: c.image.large }; }); if (xs.length < 3) return;
        me.list.add(new Row(m.title.english || m.title.romaji, xs, "c", { render: function (x) { return el("cd ch" + (x.pic === mine ? " mine" : ""), '<div class="im"><img src="' + E(x.pic) + '" decoding="async"></div><div class="tt">' + E(x.name) + "</div>"); }, open: function (x) { store.set("avatar", x.pic); rail.lg = ""; drawRail(); toast("Avatar actualizado"); pop(); } })); });
      me.focus(true); boot(); }, function () { if (me.sp.parentNode) me.el.removeChild(me.sp); me.el.appendChild(el("msg", E(T("No se pudo cargar. Comprueba tu conexión.")))); });
  }
  Avatars.prototype = { show: function () { tint(""); backdrop("", true); this.focus(true); }, focus: function (v) { this.list.focus(v); }, key: function (k) { this.list.key(k); return true; }, drop: function () { this.gone = true; } };

  /* ---------- search (unified: Anime + REOTAKU 4K Movies/TV + Turkish; 18+ strictly excluded) ---------- */
  var KEYS = "abcdefghijklmnñopqrstuvwxyz0123456789_-".split("").concat(["␣", "⌫", "✕"]), ROW1 = 27;
  var SCH = [["Todo", ""], ["Anime", "ANIME"], ["Películas", "CATALOG_MOVIE"], ["Series TV", "CATALOG_TV"], ["4K UHD", "CATALOG_4K"], ["Series turcas", "TURKISH"], ["Acción", "Action"], ["Comedia", "Comedy"], ["Romance", "Romance"], ["Fantasía", "Fantasy"], ["Drama", "Drama"], ["Ciencia ficción", "Sci-Fi"]];
  function Search() { var me = this; this.q = ""; this.k = 0; this.zone = "kb"; this.run = 0; this.gs = 0; this.ci = 0; this.el = el("scr srch", '<div class="kb"><div class="q"></div><div class="ks"></div></div><div class="chips sch"></div><div class="res"></div>'); this.res = this.el.querySelector(".res"); this.draw(); this.find(); }
  /* The TV's own keyboard (Gboard / the system keyboard, with voice and the phone as keyboard): the field is a real
     input; OK asks Android to show the keyboard over it. A set whose keyboard never shows gets the old on-screen grid. */
  var imeFor = null, imeTimer = 0;
  window.__imeShown = function () { clearTimeout(imeTimer); imeTimer = 0; };
  function imeGrid(s) { if (!s || s.grid) return; s.grid = true; s.draw(); }
  window.__imeDone = function (seen) { var s = imeFor; imeFor = null; clearTimeout(imeTimer); imeTimer = 0; if (!s) return; if (s.inp) s.inp.blur(); if (!seen) { s.grid = true; } s.draw(); };
  Search.prototype.field = function () {
    var me = this, q = this.el.querySelector(".q");
    if (!this.inp) {
      q.innerHTML = '<span class="qi">' + svg("search") + '</span><input type="search" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><span class="qh"></span>';
      this.inp = q.querySelector("input");
      this.inp.addEventListener("input", function () { clearTimeout(imeTimer); imeTimer = 0; me.q = me.inp.value.slice(0, 40); if (me.inp.value !== me.q) me.inp.value = me.q; me.find(); });
      this.inp.addEventListener("keydown", function (e) {
        clearTimeout(imeTimer); imeTimer = 0;
        if (e.key === "Enter" || e.key === "Escape" || e.key === "GoBack" || e.key === "BrowserBack") { e.preventDefault(); e.stopPropagation(); me.closeIme(); return; }
        if (e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); me.closeIme(); if (me.list && me.list.rows.length) { me.zone = "res"; me.focus(true); } return; }
        e.stopPropagation();
      });
    }
    this.inp.placeholder = T("Escribe un título");
    if ((this.grid || document.activeElement !== this.inp) && this.inp.value !== this.q) this.inp.value = this.q;
    q.querySelector(".qh").textContent = imeFor === this || this.grid ? "" : T("Pulsa OK para escribir");
    q.className = "q" + (this.q ? " v" : "") + (this.zone === "kb" && this.act ? " f" : "");
    this.el.classList.toggle("grid", !!this.grid);
  };
  Search.prototype.openIme = function () {
    clearTimeout(imeTimer); imeTimer = 0;
    if (this.grid) { this.grid = false; this.draw(); }
    if (!native) { imeGrid(this); return; }
    var me = this; imeFor = this; this.inp.focus(); post({ type: "ime", on: true }); this.field();
    // Only fall back to on-screen grid if native IME never focused AND user hasn't typed
    imeTimer = setTimeout(function () { if (imeFor === me && document.activeElement !== me.inp) { post({ type: "ime", on: false }); imeFor = null; imeGrid(me); } }, 3500);
  };
  Search.prototype.closeIme = function () {
    clearTimeout(imeTimer); imeTimer = 0;
    if (this.inp && document.activeElement === this.inp) try { this.inp.blur(); } catch (e) {}
    if (imeFor === this) { post({ type: "ime", on: false }); if (typeof window.__imeDone === "function") window.__imeDone(true); else imeFor = null; }
    else if (this.grid) { this.grid = false; this.draw(); }
  };
  Search.prototype.back = function () {
    if (imeFor === this || (this.inp && document.activeElement === this.inp)) { this.closeIme(); return true; }
    if (this.grid) { this.grid = false; this.draw(); return true; }
    if (this.zone === "res") { this.zone = "kb"; this.focus(true); return true; }
    return false;
  };
  Search.prototype.drop = function () { clearTimeout(this.t); this.run++; this.closeIme(); };
  Search.prototype = Object.assign(Search.prototype, {
    draw: function () { var me = this; this.field(); var key = function (c, k) { return '<div class="k' + (k > 36 ? " w" : "") + (me.zone === "kb" && me.act && k === me.k ? " f" : "") + '" data-k="' + k + '">' + (c === "␣" ? E(T("Espacio")) : c === "⌫" ? E(T("Borrar")) : c === "✕" ? E(T("Limpiar")) : c) + "</div>"; }; this.el.querySelector(".ks").innerHTML = '<div class="kr">' + KEYS.slice(0, ROW1).map(function (c, k) { return key(c, k); }).join("") + '</div><div class="kr">' + KEYS.slice(ROW1).map(function (c, k) { return key(c, k + ROW1); }).join("") + "</div>"; },
    fetchPage: function (page, q, g) {
      var me = this;
      if (q.length < 2) {
        if (g === "CATALOG_4K") return catalogBrowse("4k", page, { limit: 24 });
        if (g === "CATALOG_MOVIE") return catalogBrowse("movie", page, { limit: 24 });
        if (g === "CATALOG_TV") return catalogBrowse("tv", page, { limit: 24 });
        if (g === "TURKISH") return trBrowse("series", page);
        var f = !g || g === "ANIME" ? "" : ',genre:"' + g + '"';
        var pAl = al("query($p:Int){Page(page:$p,perPage:24){media(type:ANIME,isAdult:false,sort:TRENDING_DESC" + f + "){" + F + "}}}", { p: page }, "strend:" + g + ":" + page, 6 * 36e5).then(function (d) { return (d && d.Page && d.Page.media || []).map(item); }, function () { return []; });
        var pCatalog = !g ? catalogBrowse("4k", page, { limit: 8 }).catch(function () { return []; }) : Promise.resolve([]);
        return Promise.all([pAl, pCatalog]).then(function (res) {
          return page === 1 ? res[1].slice(0, 4).concat(res[0]) : res[0].concat(res[1]);
        });
      }
      // A genre chip narrows every catalogue to that genre; it never drops movies, TV, Turkish series or sagas.
      var isGenre = !!g && g !== "ANIME" && g !== "CATALOG_MOVIE" && g !== "CATALOG_TV" && g !== "CATALOG_4K" && g !== "TURKISH";
      var wantAnime = !g || g === "ANIME" || isGenre;
      var wantCatalog = !g || isGenre || g === "CATALOG_MOVIE" || g === "CATALOG_TV" || g === "CATALOG_4K";
      var wantTr = (!g || isGenre || g === "TURKISH") && page === 1;
      var S = F.replace("title{romaji english}", "title{romaji english} synonyms popularity"), known = me.known();
      var gArg = isGenre ? ',genre:"' + g + '"' : "";
      var pAnime = wantAnime ? al("query($q:String,$p:Int){Page(page:$p,perPage:24){media(search:$q,type:ANIME,isAdult:false" + gArg + ",sort:SEARCH_MATCH){" + S + "}}}", { q: q, p: page }, "s3:" + q + ":" + (isGenre ? g + ":" : "") + page, 36e5).then(function (d) {
        var list = (d && d.Page && d.Page.media) || [];
        var ranked = page === 1 && rpFind && rpFind.rank ? rpFind.rank(q, list, function (x) { return { id: x.id, names: [x.title.english, x.title.romaji].concat(x.synonyms || [], known[x.id] || []), pop: x.popularity }; }) : list;
        return ranked.map(item);
      }, function () { return []; }) : Promise.resolve([]);
      var catalogType = g === "CATALOG_MOVIE" ? "movie" : g === "CATALOG_TV" ? "tv" : g === "CATALOG_4K" ? "4k" : "all";
      var pCatalogSearch = wantCatalog ? catalogBrowse(catalogType, page, isGenre ? { q: q, genre: g, limit: 20 } : { q: q, limit: 20 }).catch(function () { return []; }) : Promise.resolve([]);
      var pTrSearch = wantTr ? trBrowse("series", 1, isGenre ? g.toLowerCase() : "", q).catch(function () { return []; }) : Promise.resolve([]);
      var sagaMatches = (page === 1 && g !== "TURKISH") ? searchSagas(q).filter(function (sg) {
        var lk = srcKind(sg.leadId);
        if (g === "ANIME") return lk === "anime";
        if (g === "CATALOG_MOVIE" || g === "CATALOG_TV" || g === "CATALOG_4K") return lk === "catalog";
        return true;
      }) : [];
      return Promise.all([pCatalogSearch, pAnime, pTrSearch]).then(function (res) {
        var out = [], seen = {};
        sagaMatches.forEach(function (sg) { seen[String(sg.id)] = 1; out.push(sg); });
        var add = function (arr) { (arr || []).forEach(function (x) { if (!x || isAdultId(x.id) || seen[String(x.id)]) return; seen[String(x.id)] = 1; out.push(x); }); };
        if (g === "CATALOG_MOVIE" || g === "CATALOG_TV" || g === "CATALOG_4K") { add(res[0]); }
        else if (g === "TURKISH") { add(res[2]); }
        else if (g === "ANIME") { add(res[1]); }
        else { add(res[1].slice(0, 12)); add(res[0].slice(0, 12)); add(res[2].slice(0, 8)); add(res[1].slice(12)); }
        return out;
      });
    },
    find: function () {
      var me = this, n = ++this.run, q = this.q.trim(); clearTimeout(this.t);
      this.page = 1; this.done = false; this.busy = false; this.seenIds = {}; this.emptyPages = 0;
      this.t = setTimeout(function () {
        var g = SCH[me.gs || 0][1];
        var label = q.length >= 2 ? "Resultados" : (g === "CATALOG_4K" ? "4K UHD" : g === "CATALOG_MOVIE" ? "Películas" : g === "CATALOG_TV" ? "Series TV" : g === "TURKISH" ? "Series turcas" : "Tendencias");
        me.busy = true;
        me.fetchPage(1, q, g).then(function (xs) {
          if (n !== me.run) return;
          me.busy = false;
          if (!xs.length && !navigator.onLine) return me.bad(n);
          me.put(n, xs, label, q, g);
        }, function () { me.busy = false; me.bad(n); });
      }, q ? 110 : 0);
    },
    more: function (n) {
      if (n !== this.run || this.busy || this.done || !this.list) return;
      var me = this, nextP = (this.page || 1) + 1;
      if (nextP > 15) { this.done = true; return; }
      this.busy = true;
      var q = this.curQ || "", g = this.curG || "";
      this.fetchPage(nextP, q, g).then(function (xs) {
        if (n !== me.run || !me.list) return;
        me.busy = false;
        me.page = nextP;
        var gf = SCH[me.gs || 0][1];
        if (gf && q.length >= 2 && !/^(ANIME|CATALOG_|TURKISH)/.test(gf)) xs = xs.filter(function (x) { return (x.genres || []).indexOf(gf) >= 0; });
        var fresh = (xs || []).filter(function (x) {
          if (!x || isAdultId(x.id)) return false;
          var k = String(x.id);
          if (me.seenIds[k]) return false;
          me.seenIds[k] = 1;
          return true;
        });
        if (!fresh.length) {
          me.emptyPages = (me.emptyPages || 0) + 1;
          if (me.emptyPages >= 2) me.done = true;
          return;
        }
        me.emptyPages = 0;
        for (var i = 0; i < fresh.length; i += 4) {
          var r = new Row("", fresh.slice(i, i + 4), "sl", { grid: true });
          r.height = 227 + 96 + 44;
          me.list.add(r);
        }
        askNames(fresh, function () { if (n === me.run && me.list) rename(me.list); });
      }, function () { me.busy = false; });
    },
    known: function () { var o = {}, k; if (lang === "es") for (k in names) if (names[k]) o[k] = names[k]; var l = lib.all(); for (k in l) if (l[k].title && !o[k]) o[k] = l[k].title; return o; },
    bad: function (n) { if (n !== this.run) return; this.list = null; this.res.innerHTML = '<div class="msg">' + E(T("No se pudo cargar. Comprueba tu conexión.")) + "</div>"; if (this.zone === "res") { this.zone = "kb"; this.focus(this.act); } this.el.classList.remove("low"); if (cur === this) { bgEl.classList.remove("dim"); risen(false); } },
    put: function (n, xs, title, q, g) {
      if (n !== this.run) return; var me = this; this.curQ = q || ""; this.curG = g || ""; this.seenIds = {}; this.res.innerHTML = "";
      this.list = new VList(this.res, { top: isSideRail() ? (this.grid ? 345 : 245) : (isCinema() ? (this.grid ? 425 : 318) : (this.grid ? 330 : 380)), raise: isSideRail() ? 160 : (isCinema() ? 220 : 260), onRise: function (v) { var on = v && me.zone === "res"; me.el.classList.toggle("low", on); bgEl.classList.toggle("dim", on); if (cur === me) risen(on); }, keepCol: true, onFocus: function (x) { if (me.zone === "res") backdropLater(x, true); }, more: function () { me.more(n); } });
      var gf = SCH[this.gs || 0][1];
      if (gf && title === "Resultados" && !/^(ANIME|CATALOG_|TURKISH)/.test(gf)) xs = (xs || []).filter(function (x) { return (x.genres || []).indexOf(gf) >= 0; });
      xs = (xs || []).filter(function (x) { if (!x || isAdultId(x.id)) return false; var k = String(x.id); if (me.seenIds[k]) return false; me.seenIds[k] = 1; return true; });
      if (!xs.length) { this.done = true; this.res.appendChild(el("msg", E(T("No hay resultados.")))); if (this.zone === "res") { this.zone = "kb"; this.focus(this.act); } return; }
      for (var i = 0; i < xs.length; i += 4) { var r = new Row(i ? "" : title, xs.slice(i, i + 4), "sl", { grid: true }); r.height = (i ? 0 : 70) + 227 + 96 + 44; this.list.add(r); }
      askNames(xs, function () { if (n === me.run) rename(me.list); }); this.focus(this.act);
    },
    type: function (c) { if (c === "⌫") this.q = this.q.slice(0, -1); else if (c === "✕") this.q = ""; else if (this.q.length < 40) this.q += c === "␣" ? " " : c; this.draw(); this.find(); },
    show: function () { boot(); tint(""); backdrop("", true); this.focus(!inRail); }, focus: function (v) { this.act = v; this.draw(); if (this.list) this.list.focus(v && this.zone === "res"); if (v && this.zone === "kb") { tint(""); backdrop("", true); } },
    tap: function (t) { var b = t.closest(".k"); if (b) { this.zone = "kb"; this.k = +b.getAttribute("data-k"); this.type(KEYS[this.k]); return true; } },
    char: function (c) { this.type(c === " " ? "␣" : c); },
    key: function (k) {
      if (this.zone === "res") { if (this.list.key(k)) return true; if (k === "up") { this.zone = "kb"; this.focus(true); } return true; }
      var i = this.k, two = i >= ROW1, last = KEYS.length - 1; if (k === "up") { if (!two) return false; this.k = Math.round((i - ROW1) / (last - ROW1) * (ROW1 - 1)); } else if (k === "down") { if (!two) this.k = ROW1 + Math.round(i / (ROW1 - 1) * (last - ROW1)); else { if (this.list && this.list.rows.length) { this.zone = "res"; this.focus(true); } return true; } } else if (k === "left") this.k = two ? Math.max(ROW1, i - 1) : Math.max(0, i - 1); else if (k === "right") this.k = two ? Math.min(last, i + 1) : Math.min(ROW1 - 1, i + 1); else if (k === "ok") { this.type(KEYS[i]); return true; }
      this.draw(); return true;
    },
  });
  // the field first: OK opens the keyboard, down goes to the results; the old grid only on sets without a keyboard
  (function () {
    var gridKey = Search.prototype.key;
    Search.prototype.chips = function () { var me = this, c = this.el.querySelector(".sch"); if (!c) return; c.style.display = this.grid ? "none" : ""; c.style.top = "27rem"; var markup = SCH.map(function (g) { return '<span class="bt">' + E(T(g[0])) + "</span>"; }).join(""); if (c._markup !== markup) { c.innerHTML = markup; c._markup = markup; } var selected = c.children[this.gs], focused = this.zone === "chips" && this.act ? c.children[this.ci] : null, oldSelected = c.querySelector(".on"), oldFocus = c.querySelector(".f"); if (oldSelected && oldSelected !== selected) oldSelected.classList.remove("on"); if (selected && oldSelected !== selected) selected.classList.add("on"); if (oldFocus && oldFocus !== focused) oldFocus.classList.remove("f"); if (focused && oldFocus !== focused) focused.classList.add("f"); c.style.transform = "translate3d(" + -Math.max(0, this.ci - 5) * 16 + "rem,0,0)"; };
    var drawWas = Search.prototype.draw; Search.prototype.draw = function () { drawWas.call(this); this.chips(); };
    Search.prototype.key = function (k) {
      if (this.zone === "chips") {
        if (k === "left") { if (!this.ci) return isSideRail() ? false : true; this.ci--; this.chips(); return true; } if (k === "right") { this.ci = Math.min(SCH.length - 1, this.ci + 1); this.chips(); return true; }
        if (k === "ok") { this.gs = this.ci; this.chips(); this.find(); return true; } if (k === "up") { this.zone = "kb"; this.focus(true); return true; }
        if (k === "down") { if (this.list && this.list.rows.length) { this.zone = "res"; this.focus(true); } return true; } return true;
      }
      if (this.zone === "res" && !this.grid) { if (isSideRail() && k === "left" && this.list && this.list.rows[this.list.r] && this.list.rows[this.list.r].i === 0) return false; var r0 = gridKey.call(this, k); if (k === "up" && this.zone === "kb") { this.zone = "chips"; this.ci = this.gs; this.focus(true); } return r0; }
      if (imeFor === this) { post({ type: "ime", on: false }); window.__imeDone(false); if (k === "ok") return true; }   // a remote key reaching the page while the keyboard is up means it took no input: fall back to the grid
      if (this.grid || this.zone === "res") { if (isSideRail() && k === "left" && (this.zone === "res" ? (this.list && this.list.rows[this.list.r] && this.list.rows[this.list.r].i === 0) : (this.k === 0 || this.k === ROW1))) return false; return gridKey.call(this, k); }
      if (k === "left" && isSideRail()) return false;
      if (k === "ok") { this.openIme(); return true; }
      if (k === "down") { this.zone = "chips"; this.ci = this.gs; this.focus(true); return true; }
      if (k === "up") return isSideRail() ? true : false;
      return true;
    };
    var tapWas = Search.prototype.tap;
    Search.prototype.tap = function (t) { var gb = t.closest(".sch") ? at(t, "bt") : -1; if (gb >= 0) { this.zone = "chips"; this.ci = this.gs = gb; this.focus(true); this.find(); return true; } if (t.closest(".q")) { this.zone = "kb"; this.openIme(); return true; } return tapWas.call(this, t); };
    Search.prototype.char = function (c) { if (imeFor === this) return; this.q = (this.q + c).slice(0, 40); this.draw(); this.find(); };
  })();

  /* Public AniList lists, public MyAnimeList usernames, and MAL XML exports. */
  function LibraryImport(initialProvider) {
    this.provider = initialProvider || "anilist"; this.action = 0; this.message = ""; this.pending = false;
    Search.call(this);
    this.res.className = "res import-actions";
  }
  LibraryImport.prototype = Object.create(Search.prototype);
  LibraryImport.prototype.find = function () {};
  LibraryImport.prototype.chips = function () { var c = this.el.querySelector(".sch"); if (c) { c.style.display = "none"; c.innerHTML = ""; } };
  LibraryImport.prototype.draw = function () {
    Search.prototype.draw.call(this);
    if (this.inp) this.inp.placeholder = this.provider === "maluser" ? T("Usuario público de MyAnimeList") : T("Escribe el nombre de usuario.");
    if (!this.res) return;
    var me = this;
    var actions = [
      ["AniList", this.provider === "anilist"],
      ["MyAnimeList", this.provider === "maluser"],
      ["MAL XML", this.provider === "malxml"],
      [T("Importar"), false],
      [T("Volver"), false]
    ];
    var subDesc = this.provider === "anilist"
      ? T("Escribe el usuario de una lista pública de AniList.")
      : this.provider === "maluser"
        ? T("Escribe un usuario público de MyAnimeList para buscar e importar su lista.")
        : T("Elige la exportación XML de MyAnimeList.");
    this.res.innerHTML = "<h1>" + E(T("Traer mi biblioteca")) + "</h1><p>" + E(subDesc) +
      "</p><div>" + actions.map(function (a, index) { return '<span class="bt' + (a[1] ? " on" : "") + (me.zone === "actions" && index === me.action ? " f" : "") + '" data-import-action="' + index + '">' + E(a[0]) + "</span>"; }).join("") +
      '</div><p role="status">' + E(this.message) + '</p><input type="file" accept=".xml,.gz,application/xml,text/xml,application/gzip" hidden>';
    this.res.querySelector("input").onchange = function (event) { if (event.target.files[0]) me.importFile(event.target.files[0]); };
    var oldScene = this.el.querySelector(".import-scene"); if (oldScene) oldScene.parentNode.removeChild(oldScene);
    if (this.pending || this.complete) {
      this.el.appendChild(el("import-scene", '<div class="welcome-scene"><p class="welcome-eyebrow">RE:OTAKU · ' + (this.provider === "anilist" ? "AniList" : "MyAnimeList") + '</p><h1>' + (this.pending ? E(T("Reuniendo tus historias…")) : E(T("Tu biblioteca está lista"))) + '</h1><p class="welcome-copy" role="status">' + E(this.message) + '</p>' + (this.pending ? '<div class="import-pulse"></div>' : '<div class="welcome-actions"><button class="bt f" data-import-done>' + E(T("Ver mi biblioteca")) + '</button></div>') + '</div>'));
    }
  };
  LibraryImport.prototype.key = function (key) {
    if (this.complete) { if (key === "ok") go(5); return true; }
    if (this.pending) return true;
    if (this.zone === "actions") {
      if (key === "up") { this.zone = "kb"; this.draw(); }
      else if (key === "left" || key === "right") { this.action = clamp(this.action + (key === "left" ? -1 : 1), 0, 4); this.draw(); }
      else if (key === "ok") this.pickAction(this.action);
      return true;
    }
    if (key === "down" && (!this.grid || this.k >= ROW1)) { this.zone = "actions"; this.draw(); return true; }
    return Search.prototype.key.call(this, key);
  };
  LibraryImport.prototype.tap = function (target) {
    if (target.closest("[data-import-done]")) { go(5); return true; }
    if (this.pending) return true;
    var button = target.closest("[data-import-action]");
    if (button) { this.zone = "actions"; this.action = +button.getAttribute("data-import-action"); this.pickAction(this.action); return true; }
    return Search.prototype.tap.call(this, target);
  };
  LibraryImport.prototype.pickAction = function (index) {
    if (index === 4) return pop();
    if (index < 3) { this.provider = ["anilist", "maluser", "malxml"][index]; this.message = ""; this.draw(); return; }
    if (this.provider === "malxml") this.res.querySelector("input").click();
    else if (this.provider === "maluser") this.importMalUsername();
    else this.importUsername();
  };
  LibraryImport.prototype.commit = function (entries) {
    if (!entries.length) throw new Error(T("No hay resultados."));
    var list = lib.all(), seen = store.get("seen", {}), status = {CURRENT:"watching",REPEATING:"watching",PLANNING:"planning",COMPLETED:"completed",PAUSED:"paused",DROPPED:"dropped"};
    entries.forEach(function (row) {
      var media = row.media, id = media && media.id;
      if (!id || !status[row.status]) return;
      var x = item(media);
      list[id] = {id:id,title:nameOf(x),poster:x.big || x.poster,genres:x.genres,format:x.format,year:x.year,status:status[row.status],at:Date.now(),eps:{total:media.episodes || 0}};
      var progress = Math.max(0, Math.min(10000, Math.floor(Number(row.progress) || 0))), episodes = seen[id] || [];
      for (var n = 1; n <= progress; n++) if (episodes.indexOf(n) < 0) episodes.push(n);
      seen[id] = episodes;
    });
    store.set("lib", list); store.set("seen", seen);
    this.complete = true;
    this.message = T("Importadas") + " " + entries.length;
    var pics = entries.map(function (r) { return r.media && r.media.coverImage && r.media.coverImage.large; }).filter(Boolean); setTimeout(function () { importScene(pics, entries.length, function () { go(5); }); }, 200);
  };
  LibraryImport.prototype.importMalUsername = tvCo(function* () {
    var username = this.q.trim();
    if (!username) { this.message = T("Escribe el nombre de usuario."); this.draw(); return; }
    this.complete = false; this.pending = true; this.message = T("Leyendo biblioteca…"); this.draw();
    try {
      var source = {}, stMap = { 1: "CURRENT", 2: "COMPLETED", 3: "PAUSED", 4: "DROPPED", 6: "PLANNING" };
      var offset = 0, more = true, pages = 0;
      while (more && pages < 6) {
        var res = yield json("/api/mal/list?user=" + encodeURIComponent(username) + "&offset=" + offset, { cache: "no-store" }, 18000);
        var items = (res && res.items) || [];
        items.forEach(function (it) {
          var st = stMap[it.status];
          if (it.malId > 0 && st) source[it.malId] = { status: st, progress: Number(it.progress) || 0 };
        });
        more = !!(res && res.more && items.length);
        offset += items.length;
        pages++;
      }
      var ids = Object.keys(source).map(Number), entries = [];
      if (!ids.length) throw new Error(T("Comprueba que la lista sea pública."));
      for (var start = 0; start < ids.length; start += 50) {
        var data = yield al("query($ids:[Int]){Page(perPage:50){media(idMal_in:$ids,type:ANIME){" + F + "}}}", { ids: ids.slice(start, start + 50) });
        (data.Page && data.Page.media || []).forEach(function (media) {
          var record = source[media.idMal];
          if (record) entries.push({ media: media, status: record.status, progress: record.progress });
        });
      }
      store.set("malUser", username);
      rail.lg = ""; drawRail();
      this.commit(entries);
      if (entries.length < ids.length) this.message += " · " + (ids.length - entries.length) + " " + T("sin coincidencia");
    } catch (error) {
      this.message = (error && error.message && !/^\d{3}$/.test(error.message)) ? error.message : T("Comprueba que la lista sea pública.");
    }
    this.pending = false; this.draw();
  });
  LibraryImport.prototype.importUsername = tvCo(function* () {
    var username = this.q.trim();
    if (!username) { this.message = T("Escribe el nombre de usuario."); this.draw(); return; }
    this.complete = false; this.pending = true; this.message = T("Leyendo biblioteca…"); this.draw();
    try {
      var entries = [], more = true;
      for (var chunk = 1; more && chunk <= 100; chunk++) {
        var data = yield al("query($u:String,$c:Int){MediaListCollection(userName:$u,type:ANIME,chunk:$c,perChunk:500){hasNextChunk lists{entries{status progress media{" + F + "}}}}}", {u:username,c:chunk});
        var collection = data.MediaListCollection;
        if (!collection) throw new Error(T("Comprueba que la lista sea pública."));
        (collection.lists || []).forEach(function (list) { entries = entries.concat(list.entries || []); });
        more = collection.hasNextChunk;
      }
      if (more) throw new Error(T("La lista es demasiado grande."));
      var unique = {};
      entries.forEach(function (entry) { if (entry.media) unique[entry.media.id] = entry; });
      this.commit(Object.keys(unique).map(function (id) { return unique[id]; }));
    } catch (error) { this.message = error.message; }
    this.pending = false; this.draw();
  });
  LibraryImport.prototype.importFile = tvCo(function* (file) {
    this.complete = false; this.pending = true; this.message = T("Leyendo biblioteca…"); this.draw();
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error(T("El archivo supera los 5 MB."));
      var blob = file;
      if (/\.gz$/i.test(file.name)) {
        if (!window.DecompressionStream) throw new Error(T("Descomprime el XML antes de importarlo."));
        blob = yield new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).blob();
      }
      if (blob.size > 12 * 1024 * 1024) throw new Error(T("El archivo es demasiado grande."));
      var xml = new DOMParser().parseFromString(yield blob.text(), "application/xml");
      if (xml.querySelector("parsererror") || xml.documentElement.localName !== "myanimelist") throw new Error(T("Elige una exportación XML de MyAnimeList."));
      var source = {}, statuses = {"watching":"CURRENT","completed":"COMPLETED","on-hold":"PAUSED","plan to watch":"PLANNING","dropped":"DROPPED"};
      Array.prototype.forEach.call(xml.querySelectorAll("anime"), function (anime) {
        var get = function (name) { var node = anime.querySelector(name); return node ? node.textContent.trim() : ""; };
        var id = Number(get("series_animedb_id")), status = statuses[get("my_status").toLowerCase()];
        if (id > 0 && Number.isSafeInteger(id) && status) source[id] = {status:status,progress:Number(get("my_watched_episodes")) || 0};
      });
      var ids = Object.keys(source).map(Number), entries = [];
      for (var start = 0; start < ids.length; start += 50) {
        var data = yield al("query($ids:[Int]){Page(perPage:50){media(idMal_in:$ids,type:ANIME){" + F + "}}}", {ids:ids.slice(start,start+50)});
        data.Page.media.forEach(function (media) { var record = source[media.idMal]; if (record) entries.push({media:media,status:record.status,progress:record.progress}); });
      }
      this.commit(entries);
      if (entries.length < ids.length) this.message += " · " + (ids.length - entries.length) + " " + T("sin coincidencia");
    } catch (error) { this.message = error.message; }
    this.pending = false; this.draw();
  });


  /* ---------- series ---------- */
  var catalogDetailCache = {}, catalogPlayCache = {};
  function fetchCatalogDetail(ck, cid) {
    var k = ck + ":" + cid, hit = catalogDetailCache[k];
    if (hit && Date.now() - hit.at < 300000) return hit.p;
    var p = json((ck === "movie" ? "/api/reotaku-media/movie?id=" : "/api/reotaku-media/show?id=") + encodeURIComponent(cid), null, 18000).then(function (raw) {
      if (!raw || raw.error) { delete catalogDetailCache[k]; return null; }
      return raw;
    }, function () { delete catalogDetailCache[k]; return null; });
    catalogDetailCache[k] = { at: Date.now(), p: p };
    return p;
  }
  function buildCatalogEpisodes(id, raw, fallbackImg) {
    var eps = [], seasons = [], abs = 0, seenSn = {};
    var rawSeasons = (raw && raw.seasons ? raw.seasons : []).slice().sort(function (a, b) { return (+a.number || 0) - (+b.number || 0); });
    var hasPos = rawSeasons.some(function (s) { return +s.number > 0; });
    rawSeasons.forEach(function (s) {
      var sn = +s.number;
      if (hasPos && (!sn || sn <= 0)) return;
      if (!sn || sn <= 0) sn = 1;
      if (seenSn[sn]) return;
      seenSn[sn] = 1;
      var sEps = [], seenEn = {};
      (s.episodes || []).forEach(function (e) {
        var en = +e.number || 1;
        if (seenEn[en]) return;
        seenEn[en] = 1;
        abs++;
        var itemEp = { id: id, n: abs, season: sn, epNum: en, tag: (lang === "es" || lang === "pt" ? "T" : "S") + sn + " · E" + en, name: e.title || (T("Episodio") + " " + en), still: e.still ? proxyImg(e.still) : (fallbackImg || ""), syn: e.overview || "", rt: e.runtime || (raw && raw.runtime) || 0, air: e.date || "" };
        sEps.push(itemEp); eps.push(itemEp);
      });
      if (sEps.length) seasons.push({ number: sn, name: s.name || (T("Temporada") + " " + sn), episodes: sEps });
    });
    if (!eps.length) eps.push({ id: id, n: 1, season: 1, epNum: 1, tag: "T1 · E1", name: T("Episodio") + " 1", still: fallbackImg || "", syn: "" });
    return { eps: eps, seasons: seasons };
  }
  function prewarmCatalogMovie(cid) {
    if (!cid) return;
    var prefLang = opt("audio", "sub") === "dub" ? "dub" : "sub";
    var k = "movie:" + cid + ":" + prefLang, hit = catalogPlayCache[k];
    if (hit && Date.now() - hit.at < 240000) return;
    var p = json("/api/reotaku-media/play?type=movie&id=" + encodeURIComponent(cid) + "&season=1&episode=1&lang=" + prefLang, { cache: "no-store" }, 22000).then(function (j) {
      return j && j.source && (j.source.kind === "hls" || j.source.kind === "mp4") ? j : null;
    }, function () { delete catalogPlayCache[k]; return null; });
    catalogPlayCache[k] = { at: Date.now(), p: p };
  }
  function Detail(x) { var me = this; this.x = x; this.b = 0; this.zone = "act"; this.lang = opt("audio", "sub"); this.eps = []; this.el = el("scr dt2", '<div class="detail-veil" aria-hidden="true"></div><div class="dt"><h1>' + E(nameOf(x)) + '</h1><div class="m"></div><p></p><div class="nx"></div><div class="act"></div></div>'); this.list = new VList(this.el, { top: 690, raise: 560, onRise: function (v) { me.el.classList.toggle("low", v); bgEl.classList.toggle("dim", v); } }); this.paint(); this.load(); warm(x); }
  Detail.prototype = {
    paint: function () { var x = this.x, d = this.el; d.querySelector(".m").innerHTML = x.genres ? meta(x) : ""; if (x.next) { var t = new Date(x.next.airingAt * 1000), s = ""; try { s = new Intl.DateTimeFormat(lang, { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(t); } catch (e) {} d.querySelector(".nx").textContent = T("Episodio") + " " + x.next.episode + " · " + s; } this.acts(); },
    acts: function () {
      var me = this, x = this.x, sk = srcKind(x.id), last = lib.last(x.id), on = !!lib.get(x.id);
      var playBtn = me.noSrc ? ["info", T("Aún no disponible"), function () { toast("Este título todavía no está disponible aquí."); }]
        : ["play", last ? (x.format === "MOVIE" ? T("Continuar") : T("Continuar episodio") + " " + last.ep) : T("Reproducir"), function () { push(new Player(x, last ? last.ep : (me.nums && me.nums[0]) || 1, me.lang)); }];
      this.btn = [playBtn];
      if (!isAdultId(x.id)) {
        this.btn.push([on ? "check" : "plus", on ? T("En mi lista") : T("Mi lista"), function () { lib.set(x, on ? null : "planning"); toast(on ? "Quitado de tu lista" : "Añadido a tu lista"); me.acts(); }]);
      }
      this.btn.push(["info", T("Sinopsis"), function () { me.synopsis(); }]);
      if (this.x.format !== "MOVIE") this.btn.push(["list", opt("epsort", "asc") === "desc" ? T("Más recientes") : T("Desde el principio"), function () { setOpt("epsort", opt("epsort", "asc") === "desc" ? "asc" : "desc"); var r = me.epRow; if (r && r.items.length > 1) { r.items.reverse(); r.i = r.items.length - 1 - r.i; if (r.el) { r.unmount(); } me.list.place(); } me.acts(); }]);
      // The Audio button appears only once the dub count is known (~1 s after opening), so it goes last: the buttons
      // before it never move, and the focused button is kept by what it is, not by its position.
      if (sk === "anime" && this.dubs) {
        this.btn.push(["mic", T("Audio") + ": " + (this.lang === "dub" ? T("Inglés") : T("Japonés")), function () { me.lang = me.lang === "dub" ? "sub" : "dub"; setOpt("audio", me.lang); me.acts(); }]);
      }
      var keys = this.btn.map(function (b, k) { return k ? (b[0] === "check" ? "plus" : b[0]) : "play"; });
      // a rebuild that is not a key press (this.b unchanged since the last paint) keeps the same button focused
      if (this.bKey && this.b === this.bAt) { var kk = keys.indexOf(this.bKey); if (kk >= 0) this.b = kk; }
      this.b = Math.max(0, Math.min(this.b || 0, this.btn.length - 1));
      this.bKey = keys[this.b]; this.bAt = this.b;
      this.el.querySelector(".act").innerHTML = this.btn.map(function (b, k) { return '<span class="bt' + (k ? " lb" : "") + (me.zone === "act" && k === me.b ? " f" : "") + '">' + svg(b[0]) + "<em>" + E(b[1]) + "</em></span>"; }).join("");
    },
    load: function () {
      var me = this, x = this.x, sk = srcKind(x.id);
      this.later = [];
      // episode-row skeleton until the episode list is known (removed in flush, or after 15 s if loading failed)
      var skEl = this.sk = skel("e"); this.el.appendChild(skEl); setTimeout(function () { if (skEl.parentNode) skEl.parentNode.removeChild(skEl); }, 15000);
      if (sk === "catalog") { this.loadCatalog(); return; }
      if (sk === "turkish") { this.loadTurkish(); return; }
      if (sk === "hentai") { this.loadHentai(); return; }
      al("query($id:Int){Media(id:$id){" + F + " characters(sort:[ROLE,RELEVANCE,ID],perPage:18){edges{role node{id name{full native} image{large} description(asHtml:false)} jp:voiceActors(language:JAPANESE){name{full native} image{large}} en:voiceActors(language:ENGLISH){name{full} image{large}}}} studios(isMain:true){nodes{name}} recommendations(sort:RATING_DESC,perPage:20){nodes{mediaRecommendation{" + F + "}}} relations{edges{relationType(version:2) node{type " + F + "}}}}}", { id: x.id }, "d2:" + x.id, 12 * 36e5).then(function (d) { if (me.gone) return; var m = item(d.Media), keepBadge = x.ep; me.x = x = m; x.ep = keepBadge; if (m.status === "NOT_YET_RELEASED") me.noSrc = true; me.paint(); me.words(); me.episodes(); var rel = d.Media.relations.edges.filter(function (e) { return e.node.type === "ANIME" && /PREQUEL|SEQUEL|PARENT|SIDE_STORY|SPIN_OFF|ALTERNATIVE/.test(e.relationType); }).map(function (e) { return item(e.node); }), rec = d.Media.recommendations.nodes.map(function (n) { return n.mediaRecommendation; }).filter(Boolean).map(item);
        watchOrderOf(m).then(function (wo) {
          if (me.gone || !wo || wo.length < 2) return;
          var here = wo.findIndex(function (y) { return sameId(y.id, m.id); });
          var wRow = new Row("Orden de visualización", wo, "p", {
            cap: true,
            open: function (y) { if (!sameId(y.id, me.x.id)) push(new Detail(y)); }
          });
          wRow.i = Math.max(0, here);
          var at = me.epRow ? me.list.rows.indexOf(me.epRow) + 1 : 0;
          if (at > 0) { me.list.rows.splice(at, 0, wRow); me.list.layout(); } else me.later.unshift(wRow);
          askNames(wo);
        });
        if (/^(TV|TV_SHORT|ONA)$/.test(m.format)) seasonsOf(m).then(function (ss) {
          if (me.gone || ss.length < 2) return; var here = ss.map(function (y) { return y.id; }).indexOf(m.id);
          var row = new Row("Temporadas", ss.map(function (y, k) { var z = {}; for (var q in y) z[q] = y[q]; z.badge = T("Temporada") + " " + (k + 1); z.cur = k === here; return z; }), "p", { cap: true, open: function (y) { if (y.id !== me.x.id) push(new Detail(y)); } });
          row.i = Math.max(0, here); var woIdx = me.list.rows.findIndex(function (r0) { return r0.title === "Orden de visualización"; }); var at = woIdx >= 0 ? woIdx + 1 : (me.epRow ? me.list.rows.indexOf(me.epRow) + 1 : 0); if (at > 0) { me.list.rows.splice(at, 0, row); me.list.layout(); } else me.later.unshift(row);
          askNames(ss);
        });
        if (rel.length) me.later.push(new Row("Relacionados", rel, "p", { cap: true })); me.cast(d.Media); if (rec.length) me.later.push(new Row("Te puede gustar", rec, "p", { cap: true })); me.flush(); askNames(rel.concat(rec)); }, function () { if (me.gone) return; me.words(); me.episodes(); });
    },
    renderExtEps: function (epItems, rowTitle) {
      var me = this, x = this.x;
      var seen = lib.seen(x.id), last = lib.last(x.id);
      epItems.forEach(function (e) {
        e.seen = seen.indexOf(e.n) >= 0;
        e.time = last && last.ep === e.n ? last.time : 0;
        e.dur = last && last.ep === e.n ? last.duration : 0;
      });
      if (opt("epsort", "asc") === "desc" && epItems.length > 1) epItems.reverse();
      var row = me.epRow = new Row(rowTitle || "Episodios", epItems, "e", {
        open: function (e) { push(new Player(me.x, e.n, me.lang)); },
        cap: true,
        render: function (e) {
          var pg = e.dur ? Math.min(100, (e.time / e.dur) * 100) : 0;
          return el("cd", '<div class="im">' + (pic([e.still, me.x.backdrop, me.x.banner, me.x.poster]) || '<div class="episode-empty" aria-hidden="true"></div>') +
            (e.tag ? '<span class="eq q1">' + E(e.tag) + "</span>" : "") +
            (e.rt ? '<span class="eq q3">' + e.rt + " min</span>" : "") +
            (e.seen ? '<div class="ok">' + svg("check") + "</div>" : "") +
            (pg ? '<div class="pg"><u style="width:' + pg + '%"></u></div>' : "") +
            '</div><div class="tt"><b class="en">' + E(e.name || T("Episodio") + " " + e.n) + "</b>" +
            (e.syn ? '<span class="es">' + E(e.syn) + "</span>" : "") +
            (e.air ? '<span class="ek">' + E(day(e.air)) + "</span>" : "") + "</div>");
        }
      });
      row.height += 122;
      row.i = last ? Math.max(0, epItems.findIndex(function (e) { return e.n === last.ep; })) : 0;
      me.list.add(row);
    },
    loadCatalog: function () {
      var me = this, x = this.x, parts = String(x.id).split(":"), ck = parts[1] === "tv" ? "tv" : "movie", cid = parts[2] || x.catalogId;
      // 0 ms instant visual paint from cached / incoming artwork so Detail never waits on a blank screen
      var cachedArt = kept("catalogart8:" + x.id, 7 * 864e5);
      var initBg = (cachedArt && cachedArt.b) || x.backdrop || x.banner || "";
      var initLg = (cachedArt && cachedArt.l) || x.logo || "";
      var initDesc = (cachedArt && cachedArt.s) || x.desc || "";
      if (initBg && cur === me) backdrop(full(initBg), "wide");
      if (initDesc) { me.summary = initDesc; var p0 = me.el.querySelector(".dt > p"); if (p0) p0.textContent = initDesc; }
      if (initLg) logo(lite() ? size(initLg, 500) : initLg, function (im) { var h = me.el.querySelector(".dt h1"); if (h && !me.gone) { im.alt = nameOf(x); h.parentNode.replaceChild(im, h); } });
      if (ck === "movie" && opt("prewarm", true)) prewarmCatalogMovie(cid);
      var epUrl = ck === "movie" ? "/api/reotaku-media/movie?id=" + encodeURIComponent(cid) : "/api/reotaku-media/show?id=" + encodeURIComponent(cid);
      var hitDet = catalogDetailCache[epUrl];
      var reqDet = (hitDet && Date.now() - hitDet.at < 600000) ? Promise.resolve(hitDet.d) : json(epUrl, null, 20000).then(function (raw) { if (raw && !raw.error) catalogDetailCache[epUrl] = { at: Date.now(), d: raw }; return raw; });
      reqDet.then(function (raw) {
        if (me.gone || !raw || raw.error) throw new Error("catalog");
        var b = raw.backdrop ? proxyImg(raw.backdrop) : (x.backdrop || x.banner || "");
        var p = raw.poster ? proxyImg(raw.poster) : (x.poster || b);
        var lg = raw.logo ? proxyImg(raw.logo) : (x.logo || "");
        me.x = {
          id: x.id, catalogId: cid, catalogKind: ck, mediaKind: ck === "tv" ? "series" : "movie",
          title: { english: raw.title || x.name, romaji: raw.title || x.name }, name: raw.title || x.name,
          poster: p, big: p, banner: b || p, backdrop: b || p, logo: lg,
          format: ck === "tv" ? "TV" : "MOVIE",
          year: raw.year ? +raw.year : x.year, score: raw.rating != null ? Math.round(+raw.rating * 10) : x.score,
          genres: Array.isArray(raw.genres) ? raw.genres : (x.genres || []),
          desc: String(raw.overview || x.desc || "").trim(), imdbId: raw.imdbId || "",
          runtime: raw.runtime || null, has4k: !!x.has4k, epList: [], seasons: []
        };
        var eps = [];
        if (ck === "movie") {
          eps.push({ id: me.x.id, n: 1, season: 1, epNum: 1, tag: T("Película"), name: me.x.name, still: b || p, syn: me.x.desc, rt: raw.runtime || 0 });
        } else {
          var built = buildCatalogEpisodes(me.x.id, raw, b || p);
          eps = built.eps;
          me.x.seasons = built.seasons;
        }
        me.x.epList = eps; me.x.eps = eps.length;
        me.art = { b: b || p, l: lg, s: me.x.desc, n: me.x.name };
        me.summary = me.x.desc;
        me.el.querySelector(".dt h1") && (me.el.querySelector(".dt h1").textContent = me.x.name);
        me.el.querySelector(".dt > p").textContent = me.x.desc;
        if (lg) logo(lite() ? size(lg, 500) : lg, function (im) { var h = me.el.querySelector(".dt h1"); if (h && !me.gone) { im.alt = me.x.name; h.parentNode.replaceChild(im, h); } });
        if (lg || b) keep("catalogart8:" + me.x.id, { b: b || p, l: lg, s: me.x.desc, n: me.x.name, tmdb: +cid || 0, kind: ck });
        me.paint();
        if (cur === me) backdrop(full(b || p), "wide");
        var matchSaga = findSagaFor(me.x.id);
        if (matchSaga) {
          hydrateSagaEntries(matchSaga).then(function (sItems) {
            if (me.gone || !sItems || sItems.length < 2) return;
            var tagged = sItems.map(function (it, idx) {
              var z = {}; for (var q in it) z[q] = it[q];
              z.cur = sameId(z.id, me.x.id);
              z.badge = z.cur ? ("#" + (idx + 1) + " · " + T("Actual")) : ("#" + (idx + 1) + (z.year ? " · " + z.year : ""));
              return z;
            });
            var hereIdx = tagged.findIndex(function (it) { return it.cur; });
            var sagaRow = new Row(T("Orden de la saga") + " · " + matchSaga.name, tagged, "p", {
              cap: true,
              open: function (y) { if (!sameId(y.id, me.x.id)) push(new Detail(y)); }
            });
            sagaRow.i = Math.max(0, hereIdx);
            var insAt = me.epRow ? me.list.rows.indexOf(me.epRow) + 1 : 0;
            if (insAt > 0) { me.list.rows.splice(insAt, 0, sagaRow); me.list.layout(); } else me.later.unshift(sagaRow);
          });
        }
        if (ck === "tv" && me.x.seasons.length > 1) {
          var lastC = lib.last(me.x.id), initSeasonIdx = 0;
          if (lastC) {
            var lastEpObj = eps.filter(function (e) { return e.n === lastC.ep; })[0];
            if (lastEpObj) {
              var sIdx = me.x.seasons.findIndex(function (s) { return s.number === lastEpObj.season; });
              if (sIdx >= 0) initSeasonIdx = sIdx;
            }
          } else {
            var s1Idx = me.x.seasons.findIndex(function (s) { return s.number === 1; });
            if (s1Idx >= 0) initSeasonIdx = s1Idx;
          }
          me.catalogSeasonIdx = initSeasonIdx;
          var curS = me.x.seasons[initSeasonIdx];
          me.renderExtEps(curS.episodes.slice(), curS.name + " · " + T("Episodios"));
          var sCards = me.x.seasons.map(function (s, si) {
            var still0 = (s.episodes[0] && s.episodes[0].still) || p || b;
            return { id: "catalogs:" + s.number, seasonIdx: si, season: s, name: s.name, poster: p || still0, big: p || still0, banner: still0, badge: s.episodes.length + " " + T("episodios"), cur: si === initSeasonIdx };
          });
          me.seasonRow = new Row("Temporadas", sCards, "p", {
            cap: true,
            render: function (sc) {
              return el("cd ssn" + (sc.seasonIdx === me.catalogSeasonIdx ? " cur" : ""), '<div class="im">' + pic([sc.poster, sc.banner]) + '<div class="bd">' + E(sc.badge) + '</div></div><div class="tt">' + E(sc.name) + "</div>");
            },
            open: function (sc) {
              if (sc.seasonIdx === me.catalogSeasonIdx) { me.list.r = 0; me.list.place(); me.focus(true); return; }
              me.catalogSeasonIdx = sc.seasonIdx;
              var nextS = sc.season, nextEps = nextS.episodes.slice();
              var seen0 = lib.seen(me.x.id), last0 = lib.last(me.x.id);
              nextEps.forEach(function (e) { e.seen = seen0.indexOf(e.n) >= 0; e.time = last0 && last0.ep === e.n ? last0.time : 0; e.dur = last0 && last0.ep === e.n ? last0.duration : 0; });
              if (opt("epsort", "asc") === "desc" && nextEps.length > 1) nextEps.reverse();
              me.epRow.title = nextS.name + " · " + T("Episodios");
              me.epRow.items = nextEps;
              me.epRow.i = 0;
              if (me.epRow.el) me.epRow.unmount();
              if (me.seasonRow.el) me.seasonRow.unmount();
              me.list.r = 0;
              me.list.place();
              me.focus(true);
              toast(nextS.name);
            }
          });
          me.seasonRow.i = initSeasonIdx;
          me.later.push(me.seasonRow);
        } else {
          me.renderExtEps(eps.slice(), ck === "movie" ? "Película" : "Episodios");
        }
        var cast = (raw.cast || []).map(function (c) { var img = c.photo || c.profile || c.image || ""; return { id: "cc" + (c.name || ""), name: c.name || "", role: c.role || c.character || "", pic: img ? proxyImg(img.indexOf("http") === 0 ? img : "https://image.tmdb.org/t/p/w185" + img) : "" }; }).filter(function (c) { return c.name && c.pic; }).slice(0, 18);
        if (cast.length) me.later.push(new Row("Reparto", cast, "c", { render: function (c) { return el("cd ch", '<div class="im"><img src="' + E(c.pic) + '" decoding="async"></div><div class="tt">' + E(c.name) + (c.role ? '<span class="st">' + E(c.role) + "</span>" : "") + "</div>"); }, open: function () {} }));
        var rel = (raw.related || []).map(function (r) { return catalogItem(r, r.type === "tv" ? "tv" : "movie"); }).filter(Boolean);
        if (rel.length) me.later.push(new Row("Relacionados", rel, "p", { cap: true }));
        me.flush();
        if (me.zone === "list") me.focus(true);
      }, function () {
        if (me.gone) return;
        me.epRow = null; me.noSrc = true; me.acts(); me.flush();
      });
    },
    loadTurkish: function () {
      var me = this, x = this.x, slug = x.trSlug || String(x.id).slice(8);
      json("/api/reotaku-series/detail?slug=" + encodeURIComponent(slug), null, 20000).then(function (d) {
        if (me.gone || !d || d.error) throw new Error("tr");
        var p = d.poster || x.poster || "";
        var desc = String(d.description || x.desc || "").trim();
        me.x = {
          id: "turkish:" + slug, trSlug: slug, mediaKind: "series", format: "TV",
          title: { english: d.title || x.name, romaji: d.title || x.name }, name: d.title || x.name,
          poster: p, big: p, banner: p, backdrop: p, year: d.year ? +d.year : x.year, score: 0,
          genres: Array.isArray(d.genres) && d.genres.length ? d.genres : ["Drama"], desc: desc, epList: []
        };
        var eps = (Array.isArray(d.episodes) ? d.episodes : []).map(function (e, idx) {
          var num = +e.number || (idx + 1);
          return { id: me.x.id, n: num, epSlug: e.slug || (slug + "-episode-" + num), tag: T("Episodio") + " " + num, name: e.title || (me.x.name + " · " + T("Episodio") + " " + num), still: e.thumb || p, syn: String(e.description || desc).trim() };
        });
        if (!eps.length) eps.push({ id: me.x.id, n: 1, epSlug: slug + "-episode-1", tag: T("Episodio") + " 1", name: me.x.name + " · E1", still: p, syn: desc });
        me.x.epList = eps; me.x.eps = eps.length;
        me.art = { b: p, l: "", s: desc, n: me.x.name };
        me.summary = desc;
        me.el.querySelector(".dt h1") && (me.el.querySelector(".dt h1").textContent = me.x.name);
        me.el.querySelector(".dt > p").textContent = desc;
        me.paint();
        if (cur === me) backdrop(p, "wide");
        me.renderExtEps(eps.slice(), "Episodios");
        me.flush();
        if (me.zone === "list") me.focus(true);
      }, function () {
        if (me.gone) return;
        me.epRow = null; me.noSrc = true; me.acts(); me.flush();
      });
    },
    loadHentai: function () {
      var me = this, x = this.x, slug = x.hSlug || String(x.id).slice(7);
      if (!hentaiVerified) { pop(); return; }
      json("/api/reotaku-private/anime?slug=" + encodeURIComponent(slug), null, 20000).then(function (d) {
        if (me.gone || !d || d.error) throw new Error("h");
        var p = d.poster || x.poster || "", b = d.backdrop || x.backdrop || p;
        var desc = String(d.synopsis || x.desc || "").trim();
        me.x = {
          id: "hentai:" + slug, hSlug: slug, mediaKind: "hentai", adult: true, format: "18+",
          title: { english: d.title || x.name, romaji: d.title || x.name }, name: d.title || x.name,
          poster: p, big: p, banner: b, backdrop: b, year: d.year ? +d.year : x.year, score: 0,
          genres: Array.isArray(d.genres) && d.genres.length ? d.genres : ["18+"], desc: desc, epList: []
        };
        var eps = (Array.isArray(d.episodes) ? d.episodes : []).map(function (e, idx) {
          var num = +e.number || (idx + 1);
          return { id: me.x.id, n: num, tag: T("Episodio") + " " + num, name: e.title || (me.x.name + " · Ep. " + num), still: e.thumb || b || p, syn: String(e.description || desc).trim() };
        });
        if (!eps.length) eps.push({ id: me.x.id, n: 1, tag: T("Episodio") + " 1", name: me.x.name + " · Ep. 1", still: b || p, syn: desc });
        me.x.epList = eps; me.x.eps = eps.length;
        me.art = { b: b, l: "", s: desc, n: me.x.name };
        me.summary = desc;
        me.el.querySelector(".dt h1") && (me.el.querySelector(".dt h1").textContent = me.x.name);
        me.el.querySelector(".dt > p").textContent = desc;
        me.paint();
        if (cur === me) backdrop(b, "wide");
        me.renderExtEps(eps.slice(), "Episodios");
        var rel = (Array.isArray(d.related) ? d.related : []).map(hItem).filter(Boolean);
        if (rel.length) me.later.push(new Row("Relacionados", rel, "p", { cap: true }));
        me.flush();
        if (me.zone === "list") me.focus(true);
      }, function () {
        if (me.gone) return;
        me.epRow = null; me.noSrc = true; me.acts(); me.flush();
      });
    },
    cast: function (m) {
      var me = this, st = m.studios && m.studios.nodes[0], es = (m.characters && m.characters.edges || []).filter(function (e) { var no = function (p) { return !p || !p.image || /default\.jpg/.test(p.image.large); }; e.jp = (e.jp || []).filter(function (v) { return !no(v); }); e.en = (e.en || []).filter(function (v) { return !no(v); }); if (e.node && no(e.node)) { if (!e.jp[0]) return false; e.node.image = { large: e.jp[0].image.large }; e.only = 1; } return !!e.node; }); if (st) { var h = this.el.querySelector(".m"); h.innerHTML += " &nbsp;·&nbsp; " + E(st.name); }
      if (es.length) this.later.push(new Row("Personajes y voces", es.map(function (e) { return { id: "c" + e.node.id, e: e }; }), "c", { render: function (x) { var v = (me.lang === "dub" && x.e.en[0]) || x.e.jp[0]; return el("cd ch", '<div class="im"><img src="' + E(x.e.node.image.large) + '" decoding="async"></div>' + (v && !x.e.only ? '<div class="va"><img src="' + E(v.image.large) + '" decoding="async"></div>' : "") + '<div class="tt">' + E(x.e.node.name.full) + '<span class="st">' + E(v ? v.name.full : T(x.e.role === "MAIN" ? "Principal" : "Secundario")) + "</span></div>"); }, open: function (x) { me.person(x.e); } }));
    },
    person: function (e) {
      var me = this, n = e.node, vo = function (v, k) { return v ? '<div class="pv"><img src="' + E(v.image.large) + '"><b>' + E(v.name.full) + "</b><span>" + E(T(k)) + "</span></div>" : ""; }, box = el("psn", '<div class="pb"><img class="ph" src="' + E(n.image.large) + '"><div class="pt"><h2>' + E(n.name.full) + "</h2><span>" + E([n.name.native, T(e.role === "MAIN" ? "Principal" : "Secundario")].filter(Boolean).join(" · ")) + "</span><p></p>" + vo(e.jp[0], "Voz japonesa") + vo(e.en[0], "Voz inglesa") + "</div></div>"); this.ov = box; this.el.appendChild(box);
      var d = String(n.description || "").replace(/~!([\s\S]*?)!~/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/__[^_]*__[^\n]*\n?/g, "").replace(/[*_#]/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 420), p = box.querySelector("p"); if (!d) return; if (lang === "en") { p.textContent = d; return; } json("/api/es?to=" + lang + "&q=" + encodeURIComponent(d)).then(function (j) { if (me.ov === box && j && j.out) p.textContent = j.out.join(" "); }, function () {});
    },
    back: function () { if (!this.ov) return false; this.el.removeChild(this.ov); this.ov = null; return true; },
    words: function () { var me = this, x = this.x; art(x).then(function (a) { if (me.gone) return; me.art = a; if (cur === me) me.show(); if (a.b && me.epRow && me.epRow.el && me.epRow.items.some(function (e) { return !e.still; })) { var f0 = me.zone === "list" && me.list.r === me.list.rows.indexOf(me.epRow); me.epRow.unmount(); me.list.place(); me.epRow.focus(f0); } if (a.l) logo(lite() ? size(a.l, 500) : a.l, function (im) { var h = me.el.querySelector(".dt h1"); if (h) { im.alt = nameOf(x); h.parentNode.replaceChild(im, h); } }); }); syn(x).then(function (s) { if (!me.gone) { me.summary = s || ""; me.el.querySelector(".dt > p").textContent = me.summary; } }); },
    synopsis: function () { if (this.ov) return; this.ov = el("psn detail-summary", '<div class="pb">' + (this.el.querySelector(".dt .lg") ? '<img class="lg" src="' + E(this.el.querySelector(".dt .lg").src) + '" alt="">' : "<h2>" + E(nameOf(this.x)) + "</h2>") + '<div class="sm">' + (this.x.genres ? meta(this.x) : "") + '</div><p>' + E(this.summary || this.x.desc || "") + '</p><span class="summary-back">' + svg("back") + E(T("Volver")) + "</span></div>"); this.el.appendChild(this.ov); },
    flush: function () { var me = this; if (this.epRow === undefined) return; if (this.sk && this.sk.parentNode) { this.sk.parentNode.removeChild(this.sk); this.sk = null; } this.later.forEach(function (r) { me.list.add(r); }); this.later = []; },
    episodes: function () {
      var me = this, x = this.x;
      json(API + "/titles/" + x.id).then(function (j) { if (me.gone) return; var d = j.data || j, n = (d.episodes && (d.episodes.sub || d.episodes.dub || d.episodes.total)) || 0; me.dubs = (d.episodes && d.episodes.dub) || 0; if (!me.dubs) me.lang = "sub"; me.acts();
        return epNums(x.id).then(function (ns) { if (me.gone) return; me.nums = ns; var probe = function (l) { return json("/api/source?anilist=" + x.id + "&episode=" + (ns[0] || 1) + "&lang=" + l + "&probe=1", { cache: "no-store" }, 20000); };
          probe("sub").then(function () { me.noSrc = false; }, function (e) { if (String(e.message) !== "404") return; probe("dub").then(function () { me.noSrc = false; me.lang = "dub"; me.acts(); }, function (e2) { if (String(e2.message) === "404") { me.noSrc = true; me.acts(); } }); }); return { n: Math.max(n, me.dubs), y: d.year, ns: ns }; }); }, function () { return { n: x.next ? x.next.episode - 1 : x.eps || 1, y: x.year }; }).then(function (r) {
        if (me.gone || !r) return; var seen = lib.seen(x.id), last = lib.last(x.id), n = Math.max(1, r.n), wide = me.x.banner || me.x.poster, xs = []; var list = r.ns && r.ns.length && (r.ns[0] !== 1 || r.ns.length !== n) ? r.ns : null; if (list) n = list.length; for (var i = 1; i <= n; i++) { var ep = list ? list[i - 1] : i; xs.push({ id: x.id, n: ep, name: "", still: "", seen: seen.indexOf(ep) >= 0, time: last && last.ep === ep ? last.time : 0, dur: last && last.ep === ep ? last.duration : 0 }); }
        var row = me.epRow = new Row("Episodios", xs, "e", { open: function (e) { push(new Player(me.x, e.n, me.lang)); }, cap: true, render: function (e) { var pg = e.dur ? Math.min(100, (e.time / e.dur) * 100) : 0, c = el("cd", '<div class="im">' + (pic([e.still, me.art && size(me.art.b, cw()), me.x.banner, me.x.big, me.x.poster]) || '<div class="episode-empty" aria-hidden="true"></div>') + (n > 1 || x.format !== "MOVIE" ? '<span class="eq q1">' + E(T("Episodio") + " " + e.n) + "</span>" : "") + (me.dubs && e.n <= me.dubs ? '<span class="eq q2">' + svg("mic") + DUBL() + "</span>" : "") + (e.rt ? '<span class="eq q3">' + e.rt + " min</span>" : "") + (e.seen ? '<div class="ok">' + svg("check") + "</div>" : "") + (pg ? '<div class="pg"><u style="width:' + pg + '%"></u></div>' : "") + '</div><div class="tt"><b class="en">' + E(n === 1 && x.format === "MOVIE" ? (e.name || nameOf(x)) : (e.name || T("Episodio") + " " + e.n)) + "</b>" + (e.syn ? '<span class="es">' + E(e.syn) + "</span>" : "") + (e.air ? '<span class="ek">' + E(day(e.air)) + "</span>" : "") + "</div>"); return c; } });
        row.height += 122;
        if (opt("epsort", "asc") === "desc") xs.reverse();
        // focus lands on the episode to continue (or the first in the chosen order), wherever it sits in the list
        row.i = last ? Math.max(0, xs.findIndex(function (e) { return e.n === last.ep; })) : 0; me.list.add(row); me.flush(); me.year = r.y; me.stills(row.i); if (me.zone === "list") me.focus(true);
      });
    },
    stills: function (at) { var me = this, x = this.x; if (srcKind(x.id) !== "anime" || !this.epRow) return; var episode = this.epRow.items[at] ? this.epRow.items[at].n : at + 1, lo = Math.floor((episode - 1) / 24) * 24 + 1; this.st = this.st || {}; if (this.gone || x.format === "MOVIE" || this.st[lo] === true || this.st[lo] > Date.now()) return; this.st[lo] = true; var retry = function () { if (!me.gone) me.st[lo] = Date.now() + 10000; }; ref(x).then(function (a) { if (me.gone || x.format === "MOVIE") return; var put = function (s) { if (me.gone) return; var usable = Object.keys(s).some(function (k) { return s[k].thumb || s[k].title || s[k].syn || s[k].rt || s[k].air; }); if (!usable) { retry(); return; } me.st[lo] = true; Object.keys(s).forEach(function (k) { var e = me.epRow.items.find(function (item) { return item.n === +k; }); if (e) { e.still = size(s[k].thumb, cw()) || e.still; if (s[k].title) e.name = s[k].title; e.syn = s[k].syn || e.syn; e.rt = s[k].rt || e.rt; e.air = s[k].air || e.air; } }); if (me.epRow.el) { var f = me.zone === "list" && me.list.r === 0; me.epRow.unmount(); me.list.place(); me.epRow.focus(f); } }; stills(x, a.kind === "tv" ? a.tmdb : 0, x.year || me.year, lo, lo + 23, put).then(put, retry); }, retry); },
    show: function () { var a = this.art; rail.style.display = "none"; tint(this.x.color); backdrop(a ? full(a.b) || this.x.banner : this.x.banner, "wide"); bgEl.classList.toggle("dim", this.el.classList.contains("low")); if (this.epRow) { var l = lib.last(this.x.id), s = lib.seen(this.x.id); this.epRow.items.forEach(function (e) { e.seen = s.indexOf(e.n) >= 0; e.time = l && l.ep === e.n ? l.time : 0; e.dur = l && l.ep === e.n ? l.duration : 0; }); if (this.epRow.el) { this.epRow.unmount(); this.list.place(); } } this.acts(); this.focus(true); },
    focus: function (v) { this.acts(); this.list.focus(v && this.zone === "list"); },
    key: function (k) {
      if (this.ov) { if (this.ov.classList.contains("detail-summary") && (k === "up" || k === "down")) { this.ov.querySelector("p").scrollTop += (k === "down" ? 1 : -1) * 120 * U; return true; } this.back(); return true; }
      if (this.zone === "act") { if (k === "left") { if (this.b) this.b--; this.acts(); return true; } if (k === "right") { this.b = Math.min(this.btn.length - 1, this.b + 1); this.acts(); return true; } if (k === "ok") { this.btn[this.b][2](); return true; } if (k === "down" && this.list.rows.length) { this.zone = "list"; this.list.forceUp = true; this.list.place(); this.focus(true); } return true; }
      if (this.list.key(k)) { if (this.list.r === 0 && this.epRow) this.stills(this.epRow.i); return true; } if (k === "up") { this.zone = "act"; this.list.forceUp = false; this.list.place(); this.focus(true); } return true;
    },
    tap: function (t) { if (this.ov) { this.back(); return true; } var b = t.closest(".act") ? at(t, "bt") : -1; if (b >= 0) { this.zone = "act"; this.b = b; this.focus(true); this.btn[b][2](); return true; } },
    drop: function () { this.gone = true; },
  };

  /* ---------- player ---------- */
  function day(d) { try { return new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric" }).format(new Date(String(d).slice(0, 10) + "T12:00:00")); } catch (e) { return String(d).slice(0, 10); } }
  function pic(list) { var u = list.filter(Boolean); if (!u.length) return '<div class="fb-plate"><i>RE:OTAKU</i></div>'; return '<img src="' + E(u[0]) + '"' + (u.length > 1 ? ' data-fb="' + E(u.slice(1).join("|")) + '"' : "") + ' decoding="async">'; }
  document.addEventListener("error", function (e) {
    var t = e.target; if (!t || t.tagName !== "IMG") return;
    var fb = (t.getAttribute("data-fb") || "").split("|").filter(Boolean);
    if (fb.length) { t.setAttribute("data-fb", fb.slice(1).join("|")); t.src = fb[0]; return; }
    t.style.display = "none";
    var box = t.closest(".im, .ew .im, .th");
    if (box && !box.querySelector(".fb-plate")) {
      box.classList.add("img-fb");
      var cd = box.closest(".cd, .ew"), titleEl = cd && cd.querySelector(".tt, .tx b, b");
      var lbl = (titleEl && titleEl.textContent) ? titleEl.textContent.trim().slice(0, 48) : "";
      box.appendChild(el("fb-plate", "<i>RE:OTAKU</i>" + (lbl ? "<span>" + E(lbl) + "</span>" : "")));
    }
  }, true);
  function DUBL() { return lang === "es" ? "DOB" : lang === "pt" ? "DUB" : "DUB"; }
  function clock(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (x < 10 ? "0" : "") + x; }
  /* ---------- addons (the viewer's own RE:OTAKU Add-on-protocol addons, stored by the app; shared with the phone layer) ---------- */
  var EXW = {}, exn = 0, adList = null;
  function extReply(m) { var w = EXW[m.cb]; if (!w) return; delete EXW[m.cb]; if (m.ok) w[0](m.data); else w[1](new Error(m.error || "error")); }
  function ext(msg, ms) { return new Promise(function (ok, no) { if (!native) return no(new Error("app")); var cb = "t" + (++exn) + "_" + Date.now().toString(36); EXW[cb] = [ok, no]; setTimeout(function () { if (EXW[cb]) { delete EXW[cb]; no(new Error("slow")); } }, ms || 40000); var o = { type: "ext", cb: cb }; for (var k in msg) o[k] = msg[k]; post(o); }); }
  // off unless switched on: by default the TV plays only RE:OTAKU's own source
  function addons() { if (!opt("addons", false)) return Promise.resolve([]); return adList || (adList = ext({ op: "addonList" }).catch(function () { adList = null; return []; })); }
  var zipMem = {};
  function zipOf(id) { return zipMem[id] || (zipMem[id] = fetch("https://api.ani.zip/mappings?anilist_id=" + id).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { delete zipMem[id]; return null; })); }
  function playableAd(s) { return !!(s.url && /^https:\/\//i.test(s.url) && !s.infoHash && !(s.behaviorHints && s.behaviorHints.proxyHeaders)); }
  function adScore(s, lang) { var t = ((s.name || "") + " " + (s.title || "") + " " + ((s.behaviorHints || {}).filename || "")).toLowerCase(), n = 0; if (/2160|4k/.test(t)) n += 4; else if (/1080/.test(t)) n += 5; else if (/720/.test(t)) n += 3; if ((s.behaviorHints || {}).cached) n += 2; if (lang === "dub" && /dub|dual|eng(lish)? ?audio/.test(t)) n += 4; return n; }
  function adStreams(id, ep) {
    return addons().then(function (l) {
      if (!l.length) return [];
      return zipOf(id).then(function (z) {
        var mp = (z && z.mappings) || {}, e = z && z.episodes && z.episodes[String(ep)], asks = [];
        if (mp.kitsu_id) asks.push(["series", "kitsu:" + mp.kitsu_id + ":" + ep]);
        if (mp.imdb_id && e && e.seasonNumber != null) asks.push(["series", mp.imdb_id + ":" + e.seasonNumber + ":" + e.episodeNumber]);
        if (mp.mal_id) asks.push(["series", "mal:" + mp.mal_id + ":" + ep]);
        return Promise.all(asks.map(function (a) { return ext({ op: "addonStreams", kind: a[0], id: a[1] }).catch(function () { return []; }); }));
      }).then(function (res) {
        var out = [], seen = {};
        res.forEach(function (gs) { gs.forEach(function (g) { (g.streams || []).forEach(function (s) { if (!playableAd(s) || seen[s.url]) return; seen[s.url] = 1; s.addon = g.addon; out.push(s); }); }); });
        return out;
      });
    });
  }
  function getTitleAudioPref(id) {
    var m = store.get("titleAudio", {});
    var e = m && m[String(id || "")];
    return typeof e === "string" ? e : (e && e.v ? String(e.v) : "");
  }
  function setTitleAudioPref(id, val) {
    var k = String(id || "");
    if (!k) return;
    var m = store.get("titleAudio", {});
    if (!m || typeof m !== "object") m = {};
    if (!val) delete m[k];
    else m[k] = { v: String(val), t: Date.now() };
    var ks = Object.keys(m);
    if (ks.length > 120) {
      ks.sort(function (a, b) { return ((m[a] && m[a].t) || 0) - ((m[b] && m[b].t) || 0); })
        .slice(0, ks.length - 100).forEach(function (old) { delete m[old]; });
    }
    store.set("titleAudio", m);
  }
  function getSyncOff(key) {
    var m = store.get("esSync", {});
    var e = m && m[key];
    if (!e || typeof e.ms !== "number" || !isFinite(e.ms)) return null;
    if (Date.now() - (e.t || 0) > 7 * 864e5) return null;
    return Math.round(e.ms);
  }
  function setSyncOff(key, ms) {
    if (!key || !isFinite(ms)) return;
    var m = store.get("esSync", {});
    if (!m || typeof m !== "object") m = {};
    m[key] = { ms: Math.round(ms), t: Date.now() };
    var ks = Object.keys(m);
    if (ks.length > 64) {
      ks.sort(function (a, b) { return ((m[a] && m[a].t) || 0) - ((m[b] && m[b].t) || 0); })
        .slice(0, ks.length - 48).forEach(function (old) { delete m[old]; });
    }
    store.set("esSync", m);
  }
  function Player(x, ep, audio) { var self = this; addons().then(function (l) { self.hasAd = l.length > 0; }); this.x = x; this.ep = Math.max(1, +ep || 1); this.lang = audio === "dub" ? "dub" : "sub"; this.el = el("scr"); this.el.id = "pl"; this.f = "bar"; this.bi = 0; this.t = 0; this.d = 0; this.hdVideoDuration = 0; this.subs = []; this.tracks = []; this.tries = 0; this.statsOn = !!opt("statsHud", false); this.rate = 1; this.subOffset = 0; this.audioOffsetMs = 0; this.prewarmedNext = false; this.audioTracks = []; this.videoTracks = []; this.selQuality = opt("q", 0); this.extDub = null; this.esDubSources = {}; this._esDubSourcePromises = {}; this._esSyncPromises = {}; this._extAutoTried = null; var tp0 = getTitleAudioPref(x && x.id); if (tp0.indexOf("native:") === 0) this.preferredNativeAudio = tp0.slice(7); else if (!tp0 && srcKind(x && x.id) === "catalog" && !opt("catalogExtAudio", "") && opt("catalogNativeAudio", "")) this.preferredNativeAudio = opt("catalogNativeAudio", ""); this.tele = {}; this.subTimeline = null; this.subEngine = "JS"; this.firstFrame = false; this.max = (x.epList && x.epList.length) || x.eps || (x.format === "MOVIE" ? 1 : 0); this.draw(); }
  Player.prototype = {
    draw: function () {
      clearTimeout(this.pzT); clearTimeout(this.loadGuard); this.pz = null; this.el.classList.remove("pz-on"); this.h0 = this.h1 = null; this.hsCv = null; this.firstFrame = false; this.prewarmedNext = false; this.subOffset = 0;
      var showTitle = nameOf(this.x) || T("Reproduciendo");
      var epSub = this.x.format === "MOVIE" ? T("Película") : (T("Episodio") + " " + this.ep);
      var rawBg = this.x.backdrop || this.x.banner || this.x.poster || "";
      var bgPic = rawBg ? full(rawBg) : "";
      this.el.classList.toggle("hs-on", hardsubOn());
      this.el.innerHTML = '<canvas class="sub-cv"></canvas><div class="sub top"></div><div class="sub"></div><div class="wm-shield">' + (window.TV_MARK || "RE:OTAKU") + '</div><div class="stats-hud' + (this.statsOn ? " on" : "") + '"></div><div class="pl-load on"><div class="pl-bg' + (bgPic ? " ready" : "") + '"' + (bgPic ? ' style="background-image:url(' + E(bgPic) + ')"' : "") + '></div><div class="pl-veil"></div><div class="pl-in"><div class="pl-mk">' + (window.TV_MARK || "RE:OTAKU") + '</div><div class="pl-title">' + E(showTitle) + '</div><div class="pl-ep">' + E(epSub) + '</div><div class="pl-bar"><i></i></div><div class="pl-st">' + E(T("Preparando transmisión…")) + '</div></div></div><div class="ui"><div class="hd"><b>' + E(showTitle) + "</b><span>" + E(epSub) + '</span></div><div class="bar"><u></u><em class="seg-in"></em><em class="seg-out"></em><i></i></div><div class="kn"></div><div class="tm"></div><div class="tl"></div><div class="bs"></div></div><div class="big"></div><div class="skp"><span class="bt">' + E(T("Saltar intro")) + '</span><span class="bt au">' + E(T("Auto")) + '</span></div><div class="nx"></div><div class="epw"><div class="eg"></div><div class="es"></div><div class="ec"></div><div class="et"><i></i></div></div><div class="pan"><h2></h2><div class="ls"></div></div><div class="spin" style="display:none"><div class="sp-ring"><i></i></div><div class="sp-mk">' + (window.TV_MARK || "RE:OTAKU") + '</div><div class="sp-bar"><i></i></div></div>';
      this.hsCv = this.q(".sub-cv");
      this.elSubs = this.el.querySelectorAll(".sub");
      this.elBar = this.q(".bar");
      this.elBarI = this.q(".bar i");
      this.elBarU = this.q(".bar u");
      this.elKn = this.q(".kn");
      this.elTm = this.q(".tm");
      this.elTl = this.q(".tl");
      this.elSkp = this.q(".skp");
      this.elSkLbl = this.elSkp ? this.elSkp.querySelector(".bt:not(.au)") : null;
      this.elSkAu = this.elSkp ? this.elSkp.querySelector(".au") : null;
      this.elNx = this.q(".nx");
      this.elSpin = this.q(".spin");
      this.elLoad = this.q(".pl-load");
      if (this.x.logo) this.setLoaderLogo(this.x.logo);
      else {
        var mePl = this;
        art(this.x).then(function (a) {
          if (mePl.dead) return;
          if (a.l) mePl.setLoaderLogo(a.l);
          if (a.b && !mePl.x.backdrop) mePl.setLoaderArt(a.b);
        }, function () {});
      }
    },
    setLoaderLogo: function (u) {
      if (!u || this.dead) return;
      var me = this, ldIn = this.q(".pl-load .pl-in");
      if (!ldIn || ldIn._logoUrl === u) return;
      ldIn._logoUrl = u;
      logo(lite() ? size(u, 500) : u, function (im) {
        if (me.dead || ldIn._logoUrl !== u) return;
        im.classList.add("pl-logo");
        im.alt = nameOf(me.x) || "";
        var tEl = ldIn.querySelector(".pl-title, .pl-logo");
        if (tEl && tEl.parentNode) tEl.parentNode.replaceChild(im, tEl);
      });
    },
    paintWmShield: function () {
      var sh = this.q(".wm-shield"); if (!sh) return;
      var mode = opt("wmShield", "off"); // off by default per owner; left | right | auto optional in Settings
      var isAnime = srcKind(this.x.id) === "anime" || !!this.extDub;
      var on = mode === "off" ? false : (mode === "left" || mode === "right" || (mode === "auto" && isAnime));
      var side = mode === "right" ? "" : " left";
      sh.className = "wm-shield" + (on ? " on" : "") + side;
    },
    validRange: function (r, d, isOutro) {
      if (!r || typeof r !== "object" || !(d > 180)) return null;
      var a = +r.start, b = +r.end;
      if (!isFinite(a) || !isFinite(b) || a < 0 || b <= a || b > d + 2) return null;
      var len = b - a;
      if (len < 15 || len > 165) return null;
      if (isOutro) { if (a < d * 0.55) return null; }
      else { if (a > d * 0.45) return null; }
      return { start: a, end: Math.min(b, d - 1) };
    },
    paintSegments: function () {
      var sin = this.q(".bar .seg-in"), sout = this.q(".bar .seg-out"), d = this.d || 0;
      if (!sin || !sout) return;
      var vi = this.validRange(this.intro, d, false), vo = this.validRange(this.outro, d, true);
      if (vi) {
        sin.style.left = (clamp(vi.start / d, 0, 1) * 100) + "%";
        sin.style.width = (clamp((vi.end - vi.start) / d, 0, 1) * 100) + "%";
        sin.classList.add("on");
      } else sin.classList.remove("on");
      if (vo) {
        sout.style.left = (clamp(vo.start / d, 0, 1) * 100) + "%";
        sout.style.width = (clamp((vo.end - vo.start) / d, 0, 1) * 100) + "%";
        sout.classList.add("on");
      } else sout.classList.remove("on");
    },
    fetchSkipTimes: function (n) {
      var me = this, d = this.d || 0;
      if (srcKind(this.x.id) !== "anime" || this.x.format === "MOVIE" || !(d > 180)) return;
      if (this.skipFetchedN === n) return;
      if (this.validRange(this.intro, d, false) && this.validRange(this.outro, d, true)) return;
      this.skipFetchedN = n;
      var runWithMal = function (mal) {
        if (!mal || n !== me.n || me.dead) return;
        var u = "https://api.aniskip.com/v2/skip-times/" + mal + "/" + me.ep + "?types=op&types=ed&types=mixed-op&types=mixed-ed&episodeLength=" + Math.round(d);
        fetch("/api/meta?quick=1&u=" + encodeURIComponent(u)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          if (n !== me.n || me.dead || !j || !Array.isArray(j.results)) return;
          var pick = function (re, isOut) {
            var hit = j.results.filter(function (it) {
              if (!it || !re.test(it.skipType || "") || !it.interval) return false;
              var elen = +it.episodeLength || 0;
              if (elen > 60 && Math.abs(elen - d) > 25) return false;
              return !!me.validRange({ start: it.interval.startTime, end: it.interval.endTime }, d, isOut);
            })[0];
            return hit ? { start: hit.interval.startTime, end: hit.interval.endTime } : null;
          };
          var op = pick(/op$/i, false), ed = pick(/ed$/i, true);
          if (op && !me.validRange(me.intro, d, false)) me.intro = op;
          if (ed && !me.validRange(me.outro, d, true)) me.outro = ed;
          me.paintSegments();
        }, function () {});
      };
      var mal = +(this.x.mal || this.x.malId || this.x.idMal || 0);
      if (mal) { runWithMal(mal); return; }
      al("query($id:Int){Media(id:$id){idMal}}", { id: +this.x.id }, "malid:" + this.x.id, 30 * 864e5).then(function (r) {
        var m0 = r && r.Media && +r.Media.idMal;
        if (m0) { me.x.mal = m0; runWithMal(m0); }
      }, function () {});
    },
    prewarmNextEp: function () {
      if (this.prewarmedNext || this.dead || this.x.format === "MOVIE") return;
      var nextEp = this.ep + 1;
      if (this.max && nextEp > this.max) return;
      this.prewarmedNext = true;
      var sk = srcKind(this.x.id);
      if (sk === "anime") {
        var mode = this.lang === "sub" && opt("sub", "") !== "off" && opt("subLanguage", lang) === "en" ? "hsub" : this.lang;
        var q = "/api/source?anilist=" + encodeURIComponent(this.x.id) + "&episode=" + nextEp + "&lang=" + encodeURIComponent(mode);
        if (this.x.year) q += "&year=" + encodeURIComponent(this.x.year);
        var t0 = typeof this.x.title === "string"
          ? this.x.title
          : ((this.x.title && (this.x.title.english || this.x.title.romaji)) || this.x.name || "");
        if (t0) q += "&title=" + encodeURIComponent(t0);
        fetch(q).catch(function () {});
      } else if (sk === "catalog") {
        var parts = String(this.x.id).split(":"), cid = parts[2] || this.x.catalogId;
        var ne = this.x.epList && this.x.epList.filter(function (e) { return e.n === nextEp; })[0];
        if (cid && ne) fetch("/api/reotaku-media/play?type=tv&id=" + encodeURIComponent(cid) + "&season=" + (ne.season || 1) + "&episode=" + (ne.epNum || nextEp) + "&lang=" + (this.lang === "dub" ? "dub" : "sub")).catch(function () {});
      } else if (sk === "hentai") {
        var hSlug = this.x.hSlug || String(this.x.id).slice(7);
        if (hSlug) fetch("/api/reotaku-private/play?slug=" + encodeURIComponent(hSlug) + "&episode=" + nextEp).catch(function () {});
      }
    },
    setLoaderArt: function (u) {
      if (!u || this.dead) return;
      var me = this, hi = full(u), ldBg = this.q(".pl-load .pl-bg");
      if (!ldBg || ldBg._hi === hi) return;
      ldBg._hi = hi;
      var im = new Image();
      im.decoding = "async";
      im.onload = function () {
        if (me.dead || ldBg._hi !== hi) return;
        ldBg.style.backgroundImage = "url(" + hi + ")";
        ldBg.classList.add("ready");
      };
      im.src = hi;
    },
    setLoader: function (on, statusText) {
      var ld = this.q(".pl-load");
      if (!ld) return;
      if (statusText) { var st = ld.querySelector(".pl-st"); if (st) st.textContent = statusText; }
      var nm = nameOf(this.x);
      if (nm) {
        var tEl = ld.querySelector(".pl-title"), hdB = this.q(".hd b");
        if (tEl && (!tEl.textContent.trim() || tEl.textContent === T("Reproduciendo"))) tEl.textContent = nm;
        if (hdB && (!hdB.textContent.trim() || hdB.textContent === T("Reproduciendo"))) hdB.textContent = nm;
      }
      ld.classList.toggle("on", !!on);
      ld.classList.toggle("off", !on);
      if (!on) {
        var ldBg = ld.querySelector(".pl-bg");
        if (ldBg) { ldBg.style.backgroundImage = ""; ldBg._hi = ""; }
      }
    },
    refreshOpenPan: function (which) {
      if (this.pan !== which || this.dead) return;
      var saved = this.pi;
      this.panel(which);
      this.pi = clamp(saved, 0, Math.max(0, this.pl.length - 1));
      this.drawPan();
    },
    clearHardsub: function () {
      if (this.hsCv) {
        this.hsCv._sig = "";
        var ctx = this.hsCv._ctx || this.hsCv.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, this.hsCv.width, this.hsCv.height);
      }
    },
    refreshHardsub: function () {
      this.el.classList.toggle("hs-on", hardsubOn());
      if (this.hsCv) this.hsCv._sig = "";
      this.h0 = this.h1 = null;
      if (!hardsubOn()) this.clearHardsub();
      if (this.d) this.frame();
      if (this.statsOn) this.drawStats(true);
    },
    q: function (s) { return this.el.querySelector(s); },
    releaseTimeline: function () { if (this.subTimeline) { try { this.subTimeline.release(); } catch (e) {} this.subTimeline = null; } },
    source: function () {
      var me = this, pick = this.pick0, sk = srcKind(this.x.id);
      if (this.extDub && this.extDub.url && this.extDub.ep === this.ep) {
        return Promise.resolve({ source: { kind: this.extDub.kind || "hls", url: this.extDub.url, audioUrl: this.extDub.audioUrl || "", fallbackUrl: this.extDub.fallbackUrl || "", subtitles: this.extDub.subtitles || [], intro: this.extDub.intro || null, outro: this.extDub.outro || null, provider: this.extDub.label } });
      }
      if (pick && pick.ep === this.ep) return Promise.resolve({ source: { kind: pick.s.kind || "hls", url: pick.s.url, addon: pick.s.addon || "Addon" } });
      if (sk === "catalog") {
        var parts = String(this.x.id).split(":"), ck = parts[1] === "tv" ? "tv" : "movie", cid = parts[2] || this.x.catalogId;
        var cLang = me.lang === "dub" ? "dub" : "sub";
        // the secondary server (backup.js) is asked only when the primary has no stream for this title
        var bkSE = { season: 1, epNum: 1 };
        var catalogOk = function (j) { return !!(j && j.source && (j.source.kind === "hls" || j.source.kind === "mp4")); };
        var viaBackup = function (err) {
          if (!window.ReotakuBackup) throw err;
          return window.ReotakuBackup.resolve(ck, cid, bkSE.season, bkSE.epNum).then(function (src) {
            if (!src) throw err;
            src.provider = src.label || "Servidor 2";
            return { source: src };
          });
        };
        if (ck === "movie") {
          var hitKey = "movie:" + cid + ":" + cLang, hitPlay = catalogPlayCache[hitKey];
          if (hitPlay && Date.now() - hitPlay.at < 240000) {
            return hitPlay.p.then(function (j) {
              if (catalogOk(j)) return j;
              delete catalogPlayCache[hitKey];
              return json("/api/reotaku-media/play?type=movie&id=" + encodeURIComponent(cid) + "&season=1&episode=1&lang=" + cLang, { cache: "no-store" }, 24000);
            }).then(function (j) { if (catalogOk(j)) return j; throw new Error("404"); }).catch(viaBackup);
          }
        }
        var findEp = function () {
          var list = me.x.epList;
          if (ck === "movie") return Promise.resolve({ season: 1, epNum: 1 });
          var hit = list && list.filter(function (e) { return e.n === me.ep; })[0];
          if (hit) return Promise.resolve({ season: hit.season || 1, epNum: hit.epNum || me.ep });
          if (me.x.season && me.x.epNum && me.ep === (me.x.ep || 1)) return Promise.resolve({ season: +me.x.season, epNum: +me.x.epNum });
          return fetchCatalogDetail("tv", cid).then(function (raw) {
            if (!raw) return { season: 1, epNum: me.ep };
            if (raw.imdbId || raw.imdb_id) me.x.imdbId = raw.imdbId || raw.imdb_id;
            var built = buildCatalogEpisodes(me.x.id, raw, me.x.backdrop || me.x.poster || "");
            if (built.eps.length) { me.x.epList = built.eps; me.x.eps = built.eps.length; me.max = built.eps.length; }
            var found = built.eps.filter(function (e) { return e.n === me.ep; })[0];
            return found ? { season: found.season, epNum: found.epNum } : { season: 1, epNum: me.ep };
          }, function () { return { season: 1, epNum: me.ep }; });
        };
        return findEp().then(function (se) {
          me.curSeason = se.season; me.curEpNum = se.epNum; bkSE = se;
          var u = "/api/reotaku-media/play?type=" + encodeURIComponent(ck) + "&id=" + encodeURIComponent(cid) + "&season=" + se.season + "&episode=" + se.epNum + "&lang=" + cLang;
          return json(u, { cache: "no-store" }, 26000).then(function (j) {
            if (catalogOk(j)) { j.source.provider = j.source.has4k ? "REOTAKU 4K" : "REOTAKU"; return j; }
            throw new Error("404");
          });
        }).catch(viaBackup);
      }
      if (sk === "turkish") {
        var slug = this.x.trSlug || String(this.x.id).slice(8);
        var findSlug = function () {
          var hit = me.x.epList && me.x.epList.filter(function (e) { return e.n === me.ep; })[0];
          if (hit && hit.epSlug) return Promise.resolve(hit.epSlug);
          if (me.x.epSlug && me.ep === (me.x.ep || 1)) return Promise.resolve(me.x.epSlug);
          return json("/api/reotaku-series/detail?slug=" + encodeURIComponent(slug), null, 16000).then(function (d) {
            var eps = Array.isArray(d.episodes) ? d.episodes : [];
            var m = eps.filter(function (e) { return +e.number === me.ep; })[0] || eps[me.ep - 1];
            return (m && m.slug) || (slug + "-episode-" + me.ep);
          }, function () { return slug + "-episode-" + me.ep; });
        };
        return findSlug().then(function (epSlug) {
          me.curEpSlug = epSlug;
          return json("/api/reotaku-series/play?slug=" + encodeURIComponent(epSlug), { cache: "no-store" }, 26000).then(function (d) {
            if (d && d.master) return { source: { kind: "hls", url: d.master, subtitles: d.subtitles || [], sourceHardsub: !!d.sourceHardsub, provider: "Turkish" } };
            throw new Error("404");
          });
        });
      }
      if (sk === "hentai") {
        var hSlug = this.x.hSlug || String(this.x.id).slice(7);
        return json("/api/reotaku-private/play?slug=" + encodeURIComponent(hSlug) + "&episode=" + this.ep, { cache: "no-store" }, 24000).then(function (j) {
          if (j && j.source && (j.source.kind === "hls" || j.source.kind === "mp4")) { j.source.provider = "18+"; return j; }
          throw new Error("404");
        });
      }
      var mode = this.lang === "sub" && opt("sub", "") !== "off" && opt("subLanguage", lang) === "en" ? "hsub" : this.lang;
      var q = "/api/source?anilist=" + this.x.id + "&episode=" + this.ep + "&lang=" + mode;
      // busy or slow servers get one more try before anything is shown as missing; 404 / NOT_AIRED / SOURCE_UNAVAILABLE fail fast
      var fastStop = function (e) { return !e || String(e.message) === "404" || String(e.message) === "410" || e.notAired || e.code === "NOT_AIRED" || e.code === "SOURCE_UNAVAILABLE" || sourceBusy(e); };
      var built = json(q, { cache: "no-store" }, 18000).catch(function (e) { if (fastStop(e)) throw e; return new Promise(function (r) { setTimeout(r, 900); }).then(function () { return json(q, { cache: "no-store" }, 16000); }); });
      return built.then(function (j) { if (j && j.source && j.source.kind === "hls") return j; var nf = new Error("404"); nf.code = (j && (j.code || j.error)) || "SOURCE_UNAVAILABLE"; nf.notAired = !!(j && (j.notAired || j.code === "NOT_AIRED")); throw nf; }).catch(function (err) {
        if (sourceBusy(err) || (err && (err.notAired || err.code === "NOT_AIRED"))) throw err;
        return adStreams(me.x.id, me.ep).then(function (list) {
          if (!list.length) throw err;
          list.sort(function (a, b) { return adScore(b, me.lang) - adScore(a, me.lang); });
          me.adCache = { ep: me.ep, list: list };
          return { source: { kind: "hls", url: list[0].url, addon: list[0].addon, audio: me.lang } };
        }, function () { throw err; });
      });
    },
    wantedExtDub: function () {
      var id = this.x && this.x.id;
      var tp = getTitleAudioPref(id);
      if (tp === "orig" || tp.indexOf("native:") === 0) return null;
      if (tp.indexOf("ext:") === 0) {
        var ps = tp.split(":");
        return ps[1] ? { kind: ps[1], variant: ps[2] || "", explicit: true } : null;
      }
      if (srcKind(id) === "catalog") {
        var glob = String(opt("catalogExtAudio", "") || "");
        if (glob.indexOf(":") > 0) {
          var gp = glob.split(":");
          return gp[0] ? { kind: gp[0], variant: gp[1] || "latino", explicit: false } : null;
        }
      }
      return null;
    },
    hasNativeSpanishTrack: function () {
      var list = (this.audioTracks && this.audioTracks.length) ? this.audioTracks : (this.sourceAudioTracks || []);
      for (var i = 0; i < list.length; i++) {
        var tr = list[i] || {};
        if (/^es|^spa|español|latino|castellano/i.test(String(tr.lang || "") + " " + String(tr.label || tr.name || ""))) return true;
      }
      return false;
    },
    syncCacheKey: function (kind, variant) {
      return String((this.x && this.x.id) || "") + ":e" + (this.ep || 1) + ":" + (kind || "esdub") + ":" + (variant || "latino");
    },
    fetchExtDubSource: function (kind, variant) {
      var me = this, srcKey = this.ep + ":" + kind + ":" + (variant || "");
      this.esDubSources = this.esDubSources || {};
      this._esDubSourcePromises = this._esDubSourcePromises || {};
      if (this.esDubSources[srcKey]) return Promise.resolve(this.esDubSources[srcKey]);
      if (this._esDubSourcePromises[srcKey]) return this._esDubSourcePromises[srcKey];
      var url = "";
      if (kind === "esdub" && this.esDubMatch && this.esDubMatch[variant]) {
        var p = this.esDubMatch[variant];
        url = (this.esDubMatch.isCinema && p.code)
          ? ("/api/reotaku-audio/play?code=" + encodeURIComponent(p.code) + "&lang=es&variant=" + encodeURIComponent(variant || "latino"))
          : ("/api/reotaku-es/play?animeId=" + encodeURIComponent(p.animeId) + "&slug=" + encodeURIComponent(p.slug) + "&episode=" + (this.esDubMatch.episode || this.ep) + "&variant=" + encodeURIComponent(variant));
      } else if (kind === "brdub" && this.brDubMatch && this.brDubMatch.episodeId) {
        url = "/api/reotaku-pt/play?animeId=" + encodeURIComponent(this.brDubMatch.animeId || "") + "&episodeId=" + encodeURIComponent(this.brDubMatch.episodeId) + "&episode=" + (this.brDubMatch.episode || this.ep) + "&audio=dublado";
      } else if (kind === "hindi" && this.hindiMatch && this.hindiMatch.slug) {
        url = "/api/reotaku-hi/play?slug=" + encodeURIComponent(this.hindiMatch.slug) + "&season=" + (this.hindiMatch.season || 1) + "&episode=" + (this.hindiMatch.episode || this.ep);
      } else return Promise.reject(new Error("unavailable"));
      var ep0 = this.ep;
      var pr = json(url, { cache: "no-store" }, 18000).then(function (j) {
        if (!j || !j.source || !j.source.url) throw new Error("unavailable");
        if (me.ep === ep0 && !me.dead) me.esDubSources[srcKey] = j.source;
        return j.source;
      }).then(function (val) {
        if (me._esDubSourcePromises && me._esDubSourcePromises[srcKey] === pr) delete me._esDubSourcePromises[srcKey];
        return val;
      }, function (err) {
        if (me._esDubSourcePromises && me._esDubSourcePromises[srcKey] === pr) delete me._esDubSourcePromises[srcKey];
        throw err;
      });
      this._esDubSourcePromises[srcKey] = pr;
      return pr;
    },
    requestAudioSync: function (skKey, videoUrl, audioUrl, atSec) {
      var cached = getSyncOff(skKey);
      if (cached !== null) return Promise.resolve({ ok: true, offsetMs: cached, cached: true });
      this._esSyncPromises = this._esSyncPromises || {};
      if (this._esSyncPromises[skKey]) return this._esSyncPromises[skKey];
      var me = this, ep0 = this.ep;
      var vRel = videoUrl.indexOf("/api/") === 0 ? (location.origin + videoUrl) : videoUrl;
      var aRel = audioUrl.indexOf("/api/") === 0 ? (location.origin + audioUrl) : audioUrl;
      var sqs = "key=" + encodeURIComponent(skKey) + "&videoUrl=" + encodeURIComponent(vRel) + "&audioUrl=" + encodeURIComponent(aRel) + "&at=" + encodeURIComponent(Math.round(atSec || 0));
      var pr = json("/api/reotaku-audio/sync?" + sqs, { cache: "no-store" }, 24000).then(function (res) {
        if (cur === me && !me.dead && me.ep === ep0 && res && res.ok && Number.isFinite(+res.offsetMs)) {
          setSyncOff(skKey, Math.round(+res.offsetMs));
        }
        return res;
      }, function () { return null; }).then(function (res) {
        if (me._esSyncPromises && me._esSyncPromises[skKey] === pr) delete me._esSyncPromises[skKey];
        return res;
      });
      this._esSyncPromises[skKey] = pr;
      return pr;
    },
    prewarmCinemaEs: function (variant) {
      var tp0 = getTitleAudioPref(this.x && this.x.id);
      if (tp0 === "orig" || tp0.indexOf("native:") === 0) return;
      if (!opt("prewarm", true) || this.dead || this.extDub || !this.esDubMatch || !this.esDubMatch[variant]) return;
      var me = this, ep0 = this.ep, n0 = this.n;
      var waitReady = function (triesLeft) {
        if (cur !== me || me.dead || me.ep !== ep0 || me.n !== n0 || me.extDub) return;
        if (me.firstFrame && me.hdVideoUrl && me.hdVideoDuration >= 60) {
          if (me.hasNativeSpanishTrack()) return;
          me.fetchExtDubSource("esdub", variant).then(function (src) {
            if (cur !== me || me.dead || me.ep !== ep0 || me.n !== n0 || me.extDub || !src || !src.audioUrl) return;
            var dubDur = +src.duration || 0, hdDur = me.hdVideoDuration || 0;
            var durDiff = (dubDur >= 60 && hdDur >= 60) ? Math.abs(dubDur - hdDur) : 9999;
            var palRatio = (dubDur >= 60 && hdDur >= 60) ? (hdDur / dubDur) : 1;
            var isPal = Math.abs(palRatio - (25 / 23.976)) < 0.008 || Math.abs((1 / palRatio) - (25 / 23.976)) < 0.008;
            if (!isPal && !src.hasDiscontinuity && me.hdVideoUrl !== src.url && (durDiff <= 45.0 || !dubDur)) {
              me.requestAudioSync(me.syncCacheKey("esdub", variant), me.hdVideoUrl, src.audioUrl, Number.isFinite(me.now()) ? me.now() : 0);
            }
          }, function () {});
          return;
        }
        if (triesLeft > 0 && me.n === n0) setTimeout(function () { waitReady(triesLeft - 1); }, 450);
      };
      setTimeout(function () { waitReady(24); }, 600);
    },
    probeExtDubs: function () {
      var sk = srcKind(this.x.id);
      var me = this, n = this.n, ep0 = this.ep;
      if (this._probedEp === this.ep && (this.esDubMatch || this.brDubMatch || this.hindiMatch)) return;
      var want = this.wantedExtDub();
      if (sk === "catalog") {
        if (localStorage.getItem("yoru:esdubBackup") === "false") return;
        var p0 = String(this.x.id).split(":"), cKind = p0[1] === "tv" ? "tv" : "movie", tmdbId = p0[2] || this.x.catalogId || "";
        if (!tmdbId) return;
        var epObj = this.x.epList && this.x.epList.filter(function (e) { return e.n === me.ep; })[0];
        // For REOTAKU TV series without hydrated epList yet, wait for source() to resolve curSeason/curEpNum before probing
        if (cKind === "tv" && !epObj && !this.curSeason && !(this.x.season && this.ep === (this.x.ep || 1))) return;
        this._probedEp = this.ep;
        this.esDubMatch = null; this.brDubMatch = null; this.hindiMatch = null;
        var se = (epObj && epObj.season) || this.curSeason || (this.ep === (this.x.ep || 1) ? this.x.season : 0) || 1;
        var epN = (epObj && (epObj.epNum || epObj.episode)) || this.curEpNum || (this.ep === (this.x.ep || 1) ? this.x.epNum : 0) || this.ep || 1;
        var cqs = "kind=" + encodeURIComponent(cKind) + "&tmdbId=" + encodeURIComponent(tmdbId) + "&season=" + se + "&episode=" + epN;
        json("/api/reotaku-audio/match?" + cqs, { cache: "no-store" }, 12000).then(function (d) {
          if (cur !== me || me.n !== n || me.ep !== ep0 || me.dead || !d || !d.available || (!d.latino && !d.castellano)) return;
          d.isCinema = true;
          me.esDubMatch = d; me.bk = ""; if (me.vis) me.buttons(); me.refreshOpenPan("audio");
          if (want && want.kind === "esdub" && d[want.variant] && !me.extDub && me._extAutoTried !== me.ep) {
            me._extAutoTried = me.ep;
            me.switchExtDub("esdub", want.variant, true, !want.explicit);
          } else if (!me.extDub) {
            me.prewarmCinemaEs(d.latino ? "latino" : "castellano");
          }
        }, function () {});
        return;
      }
      if (sk !== "anime") return;
      this._probedEp = this.ep;
      this.esDubMatch = null; this.brDubMatch = null; this.hindiMatch = null;
      var title = typeof this.x.title === "string"
        ? this.x.title
        : ((this.x.title && (this.x.title.english || this.x.title.romaji)) || this.x.name || "");
      if (!title) return;
      var alt = (typeof this.x.title === "object" && this.x.title && this.x.title.romaji && this.x.title.romaji !== title)
        ? this.x.title.romaji
        : (this.x.romaji && this.x.romaji !== title ? this.x.romaji : "");
      var qs = "anilist=" + encodeURIComponent(this.x.id) + "&title=" + encodeURIComponent(title) + "&episode=" + this.ep + (alt ? "&alt=" + encodeURIComponent(alt) : "");
      if (localStorage.getItem("yoru:esdubBackup") !== "false") {
        json("/api/reotaku-es/match?" + qs, { cache: "no-store" }, 16000).then(function (d) {
          if (cur !== me || me.n !== n || me.ep !== ep0 || me.dead || !d || !d.available || (!d.latino && !d.castellano)) return;
          me.esDubMatch = d; me.bk = ""; if (me.vis) me.buttons(); me.refreshOpenPan("audio");
          if (want && want.kind === "esdub" && d[want.variant] && !me.extDub && me._extAutoTried !== me.ep) {
            me._extAutoTried = me.ep;
            me.switchExtDub("esdub", want.variant, true, false);
          }
        }, function () {});
      }
      if (localStorage.getItem("yoru:brdubBackup") !== "false") {
        json("/api/reotaku-pt/match?" + qs, { cache: "no-store" }, 10000).then(function (d) {
          if (cur !== me || me.n !== n || me.ep !== ep0 || me.dead || !d || !d.available || !d.episodeId) return;
          me.brDubMatch = d; me.bk = ""; if (me.vis) me.buttons(); me.refreshOpenPan("audio");
          if (want && want.kind === "brdub" && !me.extDub && me._extAutoTried !== me.ep) {
            me._extAutoTried = me.ep;
            me.switchExtDub("brdub", "dublado", true, false);
          }
        }, function () {});
      }
      if (localStorage.getItem("yoru:hindiBackup") !== "false") {
        json("/api/reotaku-hi/match?" + qs, { cache: "no-store" }, 10000).then(function (d) {
          if (cur !== me || me.n !== n || me.ep !== ep0 || me.dead || !d || !d.available || !d.slug) return;
          me.hindiMatch = d; me.bk = ""; if (me.vis) me.buttons(); me.refreshOpenPan("audio");
          if (want && want.kind === "hindi" && !me.extDub && me._extAutoTried !== me.ep) {
            me._extAutoTried = me.ep;
            me.switchExtDub("hindi", "hi", true, false);
          }
        }, function () {});
      }
    },
    switchExtDub: function (kind, variant, quiet, respectNativeEs) {
      var me = this, rev = (this.extDubRev = (this.extDubRev || 0) + 1), ep0 = this.ep, n0 = this.n, at = this.now(), label = "";
      if (kind === "esdub" && this.esDubMatch && this.esDubMatch[variant]) {
        label = variant === "castellano" ? "Español Castellano (Dub)" : "Español Latino (Dub)";
      } else if (kind === "brdub" && this.brDubMatch && this.brDubMatch.episodeId) {
        label = "Português (Brasil) (Dub)";
      } else if (kind === "hindi" && this.hindiMatch && this.hindiMatch.slug) {
        label = "Hindi (Dub)";
      } else return;
      if (!quiet) {
        toast(T("Cargando") + " " + label + "…");
        this.closePan();
      }
      var waitHdReady = function () {
        if (kind !== "esdub" || (me.hdVideoUrl && me.hdVideoDuration >= 60)) return Promise.resolve();
        return new Promise(function (resolve) {
          var deadline = Date.now() + (quiet ? 15000 : 6000);
          var tick = function () {
            if (cur !== me || me.dead || me.extDubRev !== rev || me.ep !== ep0 || me.n !== n0) return resolve();
            if (me.hdVideoUrl && me.hdVideoDuration >= 60) return resolve();
            if (Date.now() >= deadline) return resolve();
            setTimeout(tick, 150);
          };
          tick();
        });
      };
      Promise.all([this.fetchExtDubSource(kind, variant), waitHdReady()]).then(function (pair) {
        if (cur !== me || me.dead || me.extDubRev !== rev || me.ep !== ep0 || me.n !== n0) return;
        var s0 = pair[0];
        if (!s0 || !s0.url) throw new Error("unavailable");
        // Never hijack a multi-audio 4K title that already ships a native Spanish track when auto-applying global preference
        if (respectNativeEs && me.hasNativeSpanishTrack()) return;
        var dubDur = +s0.duration || 0, hdDur = me.hdVideoDuration || (!me.extDub ? (me.d || 0) : 0);
        var isCinemaEs = !!(kind === "esdub" && me.esDubMatch && me.esDubMatch.isCinema);
        // On quiet cold-start auto-switch, abort rather than downgrading a loading 4K stream if primary duration hasn't arrived
        if (quiet && isCinemaEs && (!me.hdVideoUrl || hdDur < 60)) return;
        if (!quiet) {
          setTitleAudioPref(me.x.id, "ext:" + kind + ":" + (variant || ""));
          if (srcKind(me.x.id) === "catalog" && kind === "esdub") setOpt("catalogExtAudio", "esdub:" + (variant || "latino"));
        }
        var durDiff = (dubDur >= 60 && hdDur >= 60) ? Math.abs(dubDur - hdDur) : 9999;
        var palRatio = (dubDur >= 60 && hdDur >= 60) ? (hdDur / dubDur) : 1;
        var isPalMismatch = Math.abs(palRatio - (25 / 23.976)) < 0.008 || Math.abs((1 / palRatio) - (25 / 23.976)) < 0.008;
        // Anime dubs (short episodes included) may come without a duration: let the aligner probe both streams.
        var durOk = isCinemaEs ? (dubDur >= 60 && hdDur >= 60) : ((dubDur === 0 || dubDur >= 60) && (hdDur === 0 || hdDur >= 60));
        var canTrySync = (kind === "esdub") && !isPalMismatch && !s0.hasDiscontinuity && me.hdVideoUrl && s0.audioUrl && me.hdVideoUrl !== s0.url && (durDiff <= 45.0 || (!isCinemaEs && (!dubDur || !hdDur))) && durOk;
        var skKey = me.syncCacheKey(kind, variant);
        var syncPromise = Promise.resolve(null);
        if (canTrySync) {
          var cachedOff = getSyncOff(skKey);
          if (cachedOff !== null) {
            syncPromise = Promise.resolve({ ok: true, offsetMs: cachedOff, cached: true });
          } else {
            if (!quiet) toast(T("Sincronizando audio") + "…");
            syncPromise = me.requestAudioSync(skKey, me.hdVideoUrl, s0.audioUrl, Number.isFinite(me.now()) ? me.now() : at);
          }
        }
        return syncPromise.then(function (syncRes) {
          if (cur !== me || me.dead || me.extDubRev !== rev || me.ep !== ep0 || me.n !== n0) return;
          var liveAt = Number.isFinite(me.now()) ? me.now() : at;
          me.save();
          var autoOffMs = (syncRes && syncRes.ok && Number.isFinite(+syncRes.offsetMs)) ? Math.round(+syncRes.offsetMs) : 0;
          var syncVerified = !!(syncRes && syncRes.ok);
          // Movies and anime alike: only merge onto the HD video once the aligner verified the offset (never a blind 0 ms merge).
          var canMerge = (kind === "esdub") && !!(canTrySync && syncVerified && me.hdVideoUrl && s0.audioUrl && me.hdVideoUrl !== s0.url && !isPalMismatch && !s0.hasDiscontinuity && durOk);
          var finalUrl = canMerge ? me.hdVideoUrl : s0.url;
          var finalAudio = canMerge ? s0.audioUrl : "";
          var fallbackUrl = canMerge ? s0.url : "";
          var finalKind = canMerge ? (me.hdVideoKind || (me.src && me.src.kind) || "hls") : (s0.kind || "hls");
          var finalLabel = canMerge ? (label.replace(/\s*\(Dub\)$/i, "") + (isCinemaEs ? " · 4K/HD" : " · HD")) : label;
          me.audioOffsetMs = canMerge ? autoOffMs : 0;
          // Auto-disable subtitles when entering dubbed playback unless viewer manually enables them afterward
          me.userSubPick = false;
          me.extDub = { kind: finalKind, fallbackKind: canMerge ? (s0.kind || "hls") : "", dubKind: kind, variant: variant || "", ep: me.ep, url: finalUrl, audioUrl: finalAudio, fallbackUrl: fallbackUrl, merged: canMerge, label: finalLabel, subtitles: (canMerge && me.hdSubtitles) ? me.hdSubtitles : (s0.subtitles || []), intro: me.intro || s0.intro || null, outro: me.outro || s0.outro || null };
          me.keepAt = liveAt;
          post({ type: "tvStop" });
          me.tries = 0;
          me.open();
          var offTag = (canMerge && autoOffMs) ? (" · sync " + (autoOffMs > 0 ? "+" : "") + (autoOffMs / 1000).toFixed(1) + "s") : "";
          if (!quiet) toast(canMerge ? ((isCinemaEs ? "4K/HD + " : "HD + ") + label.replace(/\s*\(Dub\)$/i, "") + offTag) : (T("Audio") + ": " + label));
        });
      }, function () { if (!quiet && cur === me && me.extDubRev === rev) toast(label + " " + T("no disponible")); });
    },
    toggleStats: function () {
      this.statsOn = !this.statsOn;
      setOpt("statsHud", this.statsOn);
      var hud = this.q(".stats-hud");
      if (hud) hud.classList.toggle("on", this.statsOn);
      this.bk = "";
      this.buttons();
      if (this.statsOn) this.drawStats(true);
      toast(T("Stats HUD") + " · " + T(this.statsOn ? "Sí" : "No"));
    },
    drawStats: function (force) {
      if (!this.statsOn) return;
      var now = performance.now();
      if (!force && this.statsAt && now - this.statsAt < 480) return;
      this.statsAt = now;
      var hud = this.q(".stats-hud");
      if (!hud) return;
      var m = this.tele || {}, w = m.w || 0, h = m.h || this.vh || 0;
      var hdrTag = m.hdr ? (m.hdrActive ? " · " + m.hdr : " · " + m.hdr + " (SDR TV)") : "";
      var res = w && h ? w + "×" + h + (h >= 2000 || w >= 3800 ? " · 4K UHD" : h >= 1000 ? " · FHD" : " · HD") + hdrTag : "—";
      var br = m.vBitrate ? (m.vBitrate >= 1000 ? (m.vBitrate / 1000).toFixed(2) + " Mbps" : m.vBitrate + " kbps") : "—";
      var fps = m.fps ? m.fps + " fps" : "—";
      var aCh = m.aCh ? (m.aCh >= 6 ? "5.1 (" + m.aCh + "ch)" : m.aCh === 2 ? "Stereo 2.0" : m.aCh + "ch") : "—";
      var aRate = m.aRate ? (m.aRate / 1000).toFixed(1) + " kHz" : "—";
      var bufAhead = Math.max(0, (this.buf || 0) - this.now()).toFixed(1) + " s";
      var dropped = m.dropped != null ? m.dropped : 0;
      var srcName = (this.extDub && this.extDub.label) || this.fromAddon || (this.src && this.src.provider) || "RE:OTAKU";
      var dotCls = dropped > 12 ? "sh-dot warn" : "sh-dot";
      hud.innerHTML =
        '<div class="sh-sec"><span class="' + dotCls + '"></span>RE:OTAKU EXOPLAYER TELEMETRY</div>' +
        '<div class="sh-row"><span class="sh-k">Video</span><span class="sh-v">' + E(res) + '</span></div>' +
        '<div class="sh-row"><span class="sh-k">Codec / Rate</span><span class="sh-v">' + E((m.vCodec || "—") + " · " + fps + " · " + br) + '</span></div>' +
        '<div class="sh-row"><span class="sh-k">Dropped</span><span class="sh-v">' + dropped + ' frames</span></div>' +
        '<div class="sh-sec">AUDIO &amp; STREAM</div>' +
        '<div class="sh-row"><span class="sh-k">Audio</span><span class="sh-v">' + E((m.aCodec || "—") + " · " + aCh + " · " + aRate) + '</span></div>' +
        '<div class="sh-row"><span class="sh-k">Track</span><span class="sh-v">' + E(this.audioLabel()) + '</span></div>' +
        '<div class="sh-row"><span class="sh-k">Source</span><span class="sh-v">' + E(srcName) + '</span></div>' +
        '<div class="sh-row"><span class="sh-k">Buffer / Speed</span><span class="sh-v">' + E(bufAhead + " · " + this.rate + "x") + '</span></div>' +
        '<div class="sh-sec">SUBTITLES</div>' +
        '<div class="sh-row"><span class="sh-k">Engine</span><span class="sh-v">' + E(this.subEngine + (hardsubOn() ? " · Hardsub" : " · DOM") + (this.subs.length ? " · " + this.subs.length + " cues" : "")) + '</span></div>' +
        '<div class="sh-row"><span class="sh-k">Track</span><span class="sh-v">' + E(this.label || (opt("sub", "") === "off" ? T("Desactivados") : "—")) + "</span></div>";
    },
    show: function () { sfxSuspend(); root.classList.add("playing"); post({ type: "tvScreen", video: true }); if (!this._openedOnce) { this._openedOnce = true; this.open(); } }, hide: function () { clearTimeout(this.pzT); clearTimeout(this.loadGuard); clearTimeout(this.extProbeT); if (this.pauseScreen) this.pauseScreen(false); this.n = (this.n || 0) + 1; this.extDubRev = (this.extDubRev || 0) + 1; clearTimeout(this.st0); this.seeking = false; if (this.captionTask) this.captionTask.cancel(); this.releaseTimeline(); root.classList.remove("playing"); post({ type: "tvStop" }); post({ type: "tvScreen", video: false }); this.save(); clearInterval(this.loop); clearTimeout(this.h); sfxResume(); },
    open: function () {
      sfxSuspend(); clearTimeout(this.pzT); clearTimeout(this.loadGuard); clearTimeout(this.extProbeT); if (this.pauseScreen) this.pauseScreen(false); clearTimeout(this.st0); this.seeking = false;
      var me = this, sk = srcKind(this.x.id), n = (this.n = (this.n || 0) + 1), last = lib.last(this.x.id), from = last && last.ep === this.ep && last.time > 20 && !(last.duration && last.time / last.duration > 0.94) ? last.time : 0; if (this.keepAt !== undefined) { from = this.keepAt; this.keepAt = undefined; }
      if (this.extDub && this.extDub.ep !== this.ep) { this.extDub = null; this.audioOffsetMs = 0; this.hdVideoUrl = ""; this.hdVideoDuration = 0; this.hdSubtitles = []; this.pick0 = null; this.v4kLogged = false; }
      if (!this.extDub) { this.audioOffsetMs = 0; this.curSeason = 0; this.curEpNum = 0; }
      if (this.captionTask) this.captionTask.cancel();
      this.releaseTimeline();
      if (this.noDub && this.noDub !== this.ep && opt("audio", "sub") === "dub") this.lang = "dub";
      if (sk === "anime" && this.x.status === "NOT_YET_RELEASED") {
        this.fail(T("Aún no disponible"), T("Este episodio aún no se ha emitido. Vuelve cuando se estrene."));
        return;
      }
      this.firstFrame = false; this.setLoader(true, T("Preparando transmisión…")); if (this.elSpin) this.elSpin.style.display = "none"; this.ended = false; this.subs = []; this.signs = []; this.intro = this.outro = null; this.skipFetchedN = 0; this.outroDone = false; this.audioTrack = null; this.audioTracks = []; this.sourceAudioTracks = []; this.videoTracks = []; this.audioAutoRequested = false; this.audioLanguages = []; this.t = from; this.lastOut = from; this.seekFenceUntil = 0; this.d = 0; this.introDone = false; this.playing = false; this.paused = false; this.at = performance.now(); this.buf = from; this.vh = 0; this.tele = {}; clearInterval(this.loop); this.nextAt = 0; this.nope = false; if (this.elNx) { this.elNx.className = "nx"; this.elNx.innerHTML = ""; }
      me.source().then(function (j) {
        if (n !== me.n) return; var s = j.source; if (!s || (s.kind !== "hls" && s.kind !== "mp4")) throw new Error("none"); me.alt404 = 0; if (sk === "anime" && !me.extDub && me.lang === "dub" && (s.audioFallback === true || s.audio === "sub")) { me.lang = "sub"; me.noDub = me.ep; me.back0 = null; toast("Este episodio no tiene doblaje"); me.bk = ""; me.paint(); } me.src = s; me.tracks = s.subtitles || []; me.intro = s.intro || null; me.outro = s.outro || null;
        if (!me.extDub && s.url) { me.hdVideoUrl = s.url; me.hdVideoKind = s.kind || "hls"; me.hdSubtitles = s.subtitles || []; }
        me.sourceAudioTracks = Array.isArray(s.audioTracks) ? s.audioTracks : [];
        if (!me.extDub) { me.primarySourceAudioTracks = me.sourceAudioTracks; me.primaryAudioEp = me.ep; }
        if (s.dubCount > 0) me.dubs = Math.max(me.dubs || 0, +s.dubCount);
        else if (s.hasDub === true && !me.dubs) me.dubs = Math.max(me.ep, 1);
        if (sk === "catalog" && me._probedEp !== me.ep) me.probeExtDubs();
        me.refreshOpenPan("audio");
        if (s.has4k) recordVerified4k(me.x);
        me.setLoader(true, T("Iniciando reproducción…"));
        me.paintWmShield();
        me.paintSegments();
        var playUrl = s.url && s.url.indexOf("/api/") === 0 ? location.origin + s.url : s.url;
        var audioUrl = s.audioUrl ? (s.audioUrl.indexOf("/api/") === 0 ? location.origin + s.audioUrl : s.audioUrl) : "";
        var fallbackUrl = s.fallbackUrl ? (s.fallbackUrl.indexOf("/api/") === 0 ? location.origin + s.fallbackUrl : s.fallbackUrl) : "";
        var initOffMs = (me.extDub && me.extDub.merged) ? (Number(me.audioOffsetMs) || 0) : 0;
        me.fromAddon = s.addon || ""; post({ type: "tvPlay", url: playUrl, audioUrl: audioUrl, fallbackUrl: fallbackUrl, audioOffsetMs: initOffMs, kind: s.kind || "hls", addon: !!s.addon, pos: from, height: opt("q", 0), fit: opt("fit", "contain") }); if (me.rate && me.rate !== 1) post({ type: "tvRate", rate: me.rate }); if (s.addon) toast(T("Fuente") + ": " + s.addon); me.subtitles(); clearInterval(me.loop); me.loop = setInterval(function () { me.frame(); }, 50); me.ui(true); me.flash(); me.drawStats(true);
        clearTimeout(me.loadGuard);
        me.loadGuard = setTimeout(function () {
          if (n === me.n && !me.dead && !me.firstFrame && !me.playing && !me.paused && !me.pan && !(me.buf > from + 0.5)) {
            me.fail(T("No se pudo iniciar la reproducción."), T("La fuente tardó demasiado en responder. Si tu ISP bloquea las fuentes, activa DNS Anti-bloqueo o pulsa Reintentar."), "network");
          }
        }, 28000);
      }).catch(function (e) { if (n !== me.n) return; clearTimeout(me.loadGuard); if (!navigator.onLine) return me.fail(T("Sin conexión"), T("Comprueba tu conexión Wi-Fi o cable de red e inténtalo de nuevo."), "offline"); if (sourceBusy(e)) { var busy = ["El servicio está ocupado. Vuelve a intentarlo más tarde.", "The service is busy. Please try again later.", "サービスが混雑しています。しばらくしてからもう一度お試しください。", "O serviço está ocupado. Tente novamente mais tarde.", "Le service est occupé. Réessayez plus tard.", "Il servizio è occupato. Riprova più tardi.", "Der Dienst ist ausgelastet. Versuche es später erneut.", "서비스가 혼잡합니다. 나중에 다시 시도하세요.", "Hizmet şu anda meşgul. Lütfen daha sonra tekrar dene.", "सेवा अभी व्यस्त है। कृपया बाद में फिर से कोशिश करें।", "Dịch vụ đang bận. Vui lòng thử lại sau.", "服务繁忙，请稍后再试。"]; return me.fail(busy[LANGS.indexOf(lang)] || busy[1], T("Demasiadas solicitudes en este momento. Espera unos segundos y pulsa Reintentar."), "network"); } if (me.extDub) { me.extDub = null; me.audioOffsetMs = 0; me.keepAt = from; post({ type: "tvStop" }); toast("No se pudo cargar el doblaje externo."); return me.open(); } if (me.back0) { me.lang = me.back0; me.back0 = null; setOpt("audio", me.lang); me.keepAt = from; toast(me.lang === "sub" ? "Este episodio no tiene doblaje" : "No se pudo cargar el vídeo."); return me.open(); }
        if (e && (e.notAired || e.code === "NOT_AIRED")) {
          var airTxt = "";
          if (e.nextAiringAt > 0) {
            try { airTxt = " · " + new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(e.nextAiringAt * 1000)); } catch (x) {}
          }
          return me.fail(T("Aún no disponible"), T("Este episodio aún no se ha emitido. Vuelve cuando se estrene.") + airTxt, "unaired");
        }
        if (e && e.code === "SOURCE_UNAVAILABLE") return me.fail(T("Aún no disponible"), T("Este episodio todavía no está disponible en las fuentes. Prueba otro episodio o reintenta más tarde."), "unaired");
        if (sk === "anime" && String(e.message) === "404" && (me.alt404 = (me.alt404 || 0) + 1) <= 1) return epNums(me.x.id).then(function (ns) { if (n !== me.n) return;
          if (!ns.length) return me.fail(T("Aún no disponible"), T("Este episodio aún no se ha emitido. Vuelve cuando se estrene."), "unaired");
          if (ns.indexOf(me.ep) < 0) { me.ep = ns.filter(function (v) { return v >= me.ep; })[0] || ns[ns.length - 1]; me.keepAt = 0; me.q(".hd span").textContent = T("Episodio") + " " + me.ep; return me.open(); }
          if (me.lang === "sub" && me.dubs === 0) return me.fail(T("Aún no disponible"), T("Este episodio todavía no está disponible en las fuentes. Prueba otro episodio o reintenta más tarde."), "unaired");
          me.lang = me.lang === "dub" ? "sub" : "dub"; if (me.lang === "sub") me.noDub = me.ep; toast(me.lang === "sub" ? "Este episodio no tiene doblaje" : "Reproduciendo con doblaje"); me.keepAt = from; me.bk = ""; return me.open(); });
        if (String(e.message) === "404" || String(e.message) === "410") return me.fail(T("Aún no disponible"), T("Este episodio todavía no está disponible en las fuentes. Prueba otro episodio o reintenta más tarde."), "unaired");
        if (me.tries++ < 1) return me.open();
        var isNet = /timeout|abort|network|failed to fetch|502|503|504/i.test(String(e && e.message || ""));
        me.fail(T("No se pudo cargar el vídeo."), isNet ? T("La conexión con el servidor falló. Si tu ISP bloquea las fuentes, activa DNS Anti-bloqueo y reintenta.") : T("Prueba otro episodio o vuelve más tarde."), isNet ? "network" : "generic"); });
      if (sk === "anime") {
        // Immediate probe when user has a saved external dub preference; short deferral otherwise
        if (this.wantedExtDub()) me.probeExtDubs();
        else me.extProbeT = setTimeout(function () { if (n === me.n && !me.dead) me.probeExtDubs(); }, 800);
        if (!this.x.color || !nameOf(this.x)) al("query($id:Int){Media(id:$id){" + F + "}}", { id: this.x.id }, "m:" + this.x.id, 864e5).then(function (d) { if (n !== me.n || me.dead || !d || !d.Media) return; var k = item(d.Media); if (me.x.name) k.name = me.x.name; me.x = k; var nm0 = nameOf(me.x); if (nm0) { var t0 = me.q(".pl-load .pl-title"), h0 = me.q(".hd b"); if (t0) t0.textContent = nm0; if (h0) h0.textContent = nm0; } }, function () {});
        json(API + "/titles/" + this.x.id).then(function (j) { if (n !== me.n || me.dead) return; var d = j.data || j, e = d.episodes || {}; me.max = Math.max(e.sub || 0, e.dub || 0, e.total && !e.sub ? e.total : 0); me.dubs = e.dub || 0; me.bk = ""; me.paint(); epNums(me.x.id).then(function (ns) { if (n !== me.n || me.dead) return; if (ns.length && ns[ns.length - 1] > me.max) { me.max = ns[ns.length - 1]; me.bk = ""; me.paint(); } }); }, function () {});
        art(this.x).then(function (a) { if (n !== me.n || me.dead) return; me.art = a; if (a.b && !me.firstFrame) me.setLoaderArt(a.b); if (a.l && !me.firstFrame) me.setLoaderLogo(a.l); if (me.x.format !== "MOVIE") { var lo0 = Math.floor((me.ep - 1) / 24) * 24 + 1; stills(me.x, a.kind === "tv" ? a.tmdb : 0, me.x.year, lo0, lo0 + 23).then(function (w) { if (n !== me.n || me.dead) return; me.st = me.st || {}; for (var q in w) me.st[q] = w[q]; var s = me.st[me.ep]; if (s && s.title) { me.q(".hd span").textContent = T("Episodio") + " " + me.ep + " · " + s.title; var le = me.q(".pl-load .pl-ep"); if (le) le.textContent = T("Episodio") + " " + me.ep + " · " + s.title; } }, function () {}); } });
      } else {
        if (sk === "catalog") {
          if (this.wantedExtDub()) me.probeExtDubs();
          else me.extProbeT = setTimeout(function () { if (n === me.n && !me.dead) me.probeExtDubs(); }, 800);
          var cP0 = String(this.x.id).split(":"), cK0 = cP0[1] === "tv" ? "tv" : "movie", cId0 = cP0[2] || this.x.catalogId;
          var needMeta = cId0 && (!nameOf(this.x) || !this.x.logo || !this.x.backdrop || /\/w(300|500|780)\//.test(this.x.backdrop) || (cK0 === "tv" && (!this.x.epList || !this.x.epList.length)));
          if (needMeta) {
            fetchCatalogDetail(cK0, cId0).then(function (raw) {
              if (n !== me.n || me.dead || !raw) return;
              if (raw.title && !nameOf(me.x)) { me.x.name = raw.title; var t1 = me.q(".pl-load .pl-title"), h1 = me.q(".hd b"); if (t1) t1.textContent = raw.title; if (h1) h1.textContent = raw.title; }
              if (raw.backdrop && !me.firstFrame) me.setLoaderArt(proxyImg(raw.backdrop));
              if (raw.logo && !me.firstFrame) me.setLoaderLogo(proxyImg(raw.logo));
              if (cK0 === "tv" && Array.isArray(raw.seasons) && (!me.x.epList || !me.x.epList.length)) {
                var built0 = buildCatalogEpisodes(me.x.id, raw, raw.backdrop ? proxyImg(raw.backdrop) : (me.x.backdrop || me.x.poster || ""));
                if (built0.eps.length) {
                  me.x.epList = built0.eps; me.x.eps = built0.eps.length; me.max = built0.eps.length;
                  var hit0 = built0.eps.filter(function (e) { return e.n === me.ep; })[0];
                  if (hit0) me.q(".hd span").textContent = hit0.tag + " · " + hit0.name;
                  me.bk = ""; if (me.vis) me.buttons();
                }
              }
            }, function () {});
          }
        }
        var curEpObj = this.x.epList && this.x.epList.filter(function (e) { return e.n === me.ep; })[0];
        if (curEpObj && curEpObj.name && this.x.format !== "MOVIE") {
          this.q(".hd span").textContent = (curEpObj.tag ? curEpObj.tag + " · " : T("Episodio") + " " + this.ep + " · ") + curEpObj.name;
        }
        if (sk === "turkish" && (!this.x.epList || !this.x.epList.length)) {
          var tSlug = this.x.trSlug || String(this.x.id).slice(8);
          if (tSlug) {
            json("/api/reotaku-series/detail?slug=" + encodeURIComponent(tSlug), null, 16000).then(function (d0) {
              if (n !== me.n || me.dead || !d0 || !Array.isArray(d0.episodes)) return;
              var eps1 = d0.episodes.map(function (e0, idx0) {
                var num0 = +e0.number || (idx0 + 1);
                return { id: me.x.id, n: num0, epSlug: e0.slug || (tSlug + "-episode-" + num0), tag: T("Episodio") + " " + num0, name: e0.title || (me.x.name + " · " + T("Episodio") + " " + num0), still: e0.thumb || me.x.poster || "", syn: String(e0.description || "").trim() };
              });
              if (eps1.length) {
                me.x.epList = eps1; me.x.eps = eps1.length; me.max = eps1.length;
                var hit1 = eps1.filter(function (e) { return e.n === me.ep; })[0];
                if (hit1) me.q(".hd span").textContent = hit1.tag + " · " + hit1.name;
                me.bk = ""; if (me.vis) me.buttons();
              }
            }, function () {});
          }
        }
      }
    },
    fail: function (m, detail, kind) {
      if (this.dead) return;
      this.dead = true; clearTimeout(this.loadGuard); clearTimeout(this.extProbeT); this.setLoader(false); this.n = (this.n || 0) + 1; this.extDubRev = (this.extDubRev || 0) + 1; this.playing = false; clearInterval(this.loop); clearTimeout(this.h); clearTimeout(this.st0); clearTimeout(this.pzT); this.seeking = false; if (this.captionTask) this.captionTask.cancel(); this.releaseTimeline(); if (this.pauseScreen) this.pauseScreen(false); post({ type: "tvStop" }); post({ type: "tvScreen", video: false }); if (this.elSpin) this.elSpin.style.display = "none";
      var errKind = kind || (!navigator.onLine ? "offline" : /aún no disponible|not.?aired/i.test(String(m || "")) ? "unaired" : "generic");
      var pillMap = { offline: T("Sin conexión"), unaired: T("Aún no disponible"), network: T("Bloqueo de red / ISP"), generic: T("Error de reproducción") };
      var showNm = nameOf(this.x), epTag = this.x.format === "MOVIE" ? T("Película") : (T("Episodio") + " " + this.ep);
      var labels = ["Reintentar", "Retry", "\u518d\u8a66\u884c", "Tentar novamente", "R\u00e9essayer", "Riprova", "Erneut versuchen", "다시 시도", "Tekrar dene", "पुनः प्रयास", "Thử lại", "重试"];
      var dnsBtn = (errKind === "network") ? '<span class="bt dns-btn" data-act="dns">' + E(T("Activar DNS Anti-bloqueo")) + "</span>" : "";
      var e = el("err err-" + errKind, '<div class="err-pill">' + E(pillMap[errKind] || pillMap.generic) + '</div>' + (showNm ? '<div class="err-show">' + E(showNm) + " · " + E(epTag) + "</div>" : "") + "<b>" + E(m) + "</b><p>" + E(detail || T("Prueba otro episodio o vuelve más tarde.")) + '</p><div class="err-acts"><span class="bt f" data-act="back">' + E(T("Volver")) + "</span>" + dnsBtn + '<span class="bt retry" data-act="retry">' + E(labels[LANGS.indexOf(lang)] || labels[1]) + "</span></div>");
      this.errorIndex = 0; this.el.appendChild(e); this.dead = true; this.vis = false; this.pan = null; this.panPaused = false; this.el.classList.add("failed"); this.el.classList.remove("show", "epw-open"); root.classList.remove("playing");
    },
    enableDnsAndRetry: function () {
      var me = this;
      fetch("/api/app/dns?enabled=1").then(function () {
        toast(T("DNS Anti-bloqueo activado"));
        me.retryFailed();
      }, function () {
        toast(T("DNS Anti-bloqueo activado"));
        me.retryFailed();
      });
    },
    retryFailed: function () { if (!this.dead || cur !== this) return; var e = this.q(".err"); if (e) e.remove(); this.dead = false; this.tries = 0; this.alt404 = 0; this.back0 = null; this.errorIndex = 0; this.keepAt = Math.max(0, this.t || 0); this.el.classList.remove("failed"); this.show(); this.open(); },
    subtitles: function () {
      if (this.captionTask) this.captionTask.cancel();
      this.releaseTimeline();
      this.subtitleRevision = (this.subtitleRevision || 0) + 1;
      this.subs = []; this.signs = []; this.label = ""; this.subEngine = "JS";
      if (opt("sub", "") === "off") { this.clearHardsub(); this.frame(); return; }
      var me = this, revision = this.subtitleRevision, n = this.n, want = opt("subLanguage", lang);
      // Subtitles are only hidden when the audio already speaks the subtitle language (e.g. Latino dub + Spanish subs).
      // Japanese or English audio with Spanish subtitles keeps them on.
      if (this.audioLangNow() === String(want || "").toLowerCase().split("-")[0] && !this.userSubPick) { this.clearHardsub(); this.frame(); return; }
      if (this.src && this.src.hardsub) { this.clearHardsub(); this.frame(); return; }
      if (this.src && this.src.sourceHardsub && want === "en") { this.clearHardsub(); this.frame(); return; }
      this.captionTask = TV_CAPTIONS.start({
        id: this.x.id, episode: this.curEpNum || this.ep, season: this.curSeason || 0,
        imdbId: this.x.imdbId || "", mediaKind: this.x.mediaKind || "",
        tracks: this.tracks, language: want, dub: false, lib: rpSubs, characters: (this.x.characters || []).map(function (c) { return (c && c.name && (c.name.full || c.name)) || c; }),
        repaint: function () { if (cur === me && me.n === n) me.frame(); },
        title: (typeof this.x.title === "string" ? this.x.title : ((this.x.title && (this.x.title.english || this.x.title.romaji)) || this.x.name || "")),
        active: function () { return cur === me && me.n === n && me.subtitleRevision === revision && opt("sub", "") !== "off"; },
        fetch: function (url, options) { return fetch(url, options); }, parse: rpSubs.parse, align: rpSubs.align,
        now: function () { return me.now() || 0; }, duration: function () { return me.d; },
        autoLabel: subLangName(want) + " (auto)",
        apply: function (cues, label) {
          me.subs = cues; me.label = label;
          me.releaseTimeline();
          if (window.TV_RUST && window.TV_RUST.createTimeline) {
            me.subTimeline = window.TV_RUST.createTimeline(cues);
            me.subEngine = me.subTimeline && me.subTimeline.rust ? "Rust WASM" : "JS";
          }
          me.signTrack(label, want, revision);
          if (me.statsOn) me.drawStats(true);
          me.refreshOpenPan("subs");
          me.frame();
          if (me.pendingSubToast && cur === me && !me.dead) {
            me.pendingSubToast = false;
            var dispLbl = /\(auto\)/.test(label || "") ? (subLangName(want) + " (auto)") : (subLangName(want) || label);
            toast(T("Subtítulos") + ": " + dispLbl);
          }
        },
        error: function () { if (!isAdultId(me.x.id)) toast("No se pudieron cargar los subtítulos. Vuelve a activarlos para reintentar."); }
      });
    },
    audioLangNow: function () {
      var ed = this.extDub;
      if (ed) { var k = String(ed.dubKind || ed.kind || ed || ""); return /hindi/i.test(k) ? "hi" : /br/i.test(k) ? "pt" : "es"; }
      var sel = (this.audioTracks || []).filter(function (t) { return t.selected; })[0], l = sel ? String(sel.lang || "").toLowerCase() : "";
      var M = { jpn: "ja", jp: "ja", eng: "en", spa: "es", spl: "es", sp: "es", por: "pt", pob: "pt", hin: "hi", kor: "ko", tur: "tr", fra: "fr", fre: "fr", deu: "de", ger: "de", ita: "it", vie: "vi", zho: "zh", chi: "zh" };
      l = l.split(/[-_]/)[0];
      if (l && !/^(und|unk|unknown|mul|zxx)$/.test(l)) return M[l] || l;
      if (sel && /espa|latino|castellano|spanish/i.test(sel.label || sel.name || "")) return "es";
      return this.lang === "dub" ? "en" : "ja";
    },
    signTrack: function (label, want, revision) {
      var me = this, n = this.n; this.signs = []; if (this.lang !== "dub" && !/\b(cc|sdh|dubtitles?|closed)\b/i.test(label || "")) return;
      if (/sign|song|letrero|cartel|forz|forced/i.test(label || "")) return;
      var sg = (this.tracks || []).filter(function (t) { return /sign|song|letrero|cartel|forz|forced/i.test(t.label || "") && TV_CAPTIONS.language(t) === want; })[0]; if (!sg) return;
      fetch(sg.url).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { if (cur !== me || me.dead || me.n !== n || me.subtitleRevision !== revision) return; var c = rpSubs.parse(t) || []; if (c.length > 400) return; c.forEach(function (x) { x.top = true; }); me.signs = c; }, function () {});
    },
    native: function (m) {
      if (this.dead) return;
      if (m.type === "tvMergeFallback") {
        this.audioOffsetMs = 0;
        if (this.extDub) {
          if (this.extDub.fallbackUrl) { this.extDub.url = this.extDub.fallbackUrl; if (this.extDub.fallbackKind) this.extDub.kind = this.extDub.fallbackKind; }
          this.extDub.merged = false;
          this.extDub.audioUrl = "";
          this.extDub.fallbackUrl = "";
          this.extDub.label = String(this.extDub.label || "").replace(/\s*·\s*(?:4K\/)?HD$/i, "");
        }
        if (this.rate && this.rate !== 1) post({ type: "tvRate", rate: this.rate });
        this.bk = ""; if (this.vis) this.buttons();
        this.refreshOpenPan("audio");
        toast(T("Audio") + ": " + this.audioLabel());
        return;
      }
      if (m.type === "tvError") {
        if (this.extDub) {
          var badKey = this.ep + ":" + (this.extDub.dubKind || "esdub") + ":" + (this.extDub.variant || "");
          if (this.esDubSources) delete this.esDubSources[badKey];
          var atExt = Number.isFinite(m.t) && m.t > 0 ? m.t : Number.isFinite(this.t) ? Math.max(0, this.t) : 0;
          this.extDub = null; this.audioOffsetMs = 0; this.keepAt = atExt; this.tries = 0;
          post({ type: "tvStop" });
          toast("No se pudo cargar el doblaje externo.");
          this.open();
          return;
        }
        if (m.code === "SOURCE_REJECTED") { this.fail(T("No se pudo cargar el vídeo.")); return; }
        if (this.tries++ < 3) { var me = this, revision = this.n; setTimeout(function () { if (cur === me && me.n === revision && !me.dead) { var at = Number.isFinite(m.t) && m.t > 0 ? m.t : Number.isFinite(me.t) ? Math.max(0, me.t) : 0; if (Number.isFinite(me.d) && me.d > 60 && at > 5 && at <= me.d) lib.progress(me.entry(at)); me.keepAt = at; me.open(); } }, 900); } else this.fail(T("No se pudo cargar el vídeo.")); return;
      }
      if (m.type === "tvTracks") {
        this.audioTracks = Array.isArray(m.audioTracks) ? m.audioTracks : [];
        if (!this.extDub || (this.extDub && this.extDub.merged)) { this.primaryAudioTracks = this.audioTracks; this.primaryAudioEp = this.ep; }
        this.videoTracks = Array.isArray(m.videoTracks) ? m.videoTracks : [];
        this.audioLanguages = (m.audioLanguages || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
        this.audioTrack = m.selectedAudio || null;
        if (!this.extDub && !this.audioAutoRequested && this.audioTracks.length > 1) {
          var sk0 = srcKind(this.x.id);
          var tpCur = getTitleAudioPref(this.x.id);
          var globEs = String(opt("catalogExtAudio", "") || "");
          var wantRe = null;
          if (this.preferredNativeAudio) {
            var escPref = String(this.preferredNativeAudio).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            wantRe = new RegExp("^" + escPref + "\\b", "i");
          } else if (tpCur !== "orig" && globEs.indexOf("esdub:") === 0) {
            wantRe = globEs === "esdub:castellano"
              ? /^es-es\b|castellano|espa[ñn]a|spain|^es\b|^spa\b/i
              : /^es-419\b|^es-la\b|^es-mx\b|latin|^es\b|^spa\b|español/i;
          } else if (sk0 === "anime") {
            wantRe = this.lang === "dub" ? /^en|^eng|english/i : /^ja|^jpn|japan/i;
          } else if (sk0 === "catalog") {
            var uiMap = { es: /^es|^spa|español|spanish|latino/i, pt: /^pt|^por|portug/i, fr: /^fr|^fre|^fra|fran/i, de: /^de|^ger|^deu|deut|german/i, it: /^it|^ita|ital/i, en: /^en|^eng|english/i };
            wantRe = uiMap[lang] || /^en|^eng|english/i;
          }
          var wantTr = wantRe ? this.audioTracks.filter(function (tr) { return wantRe.test(String(tr.lang || "").trim()) || wantRe.test(String(tr.label || "").trim()); })[0] : null;
          if (wantTr) {
            this.audioAutoRequested = true;
            if (!wantTr.selected) post({ type: "tvAudio", language: wantTr.lang || "", groupIndex: wantTr.groupIndex, trackIndex: wantTr.trackIndex });
          }
        }
        // Sync subtitle suppression when a multi-audio anime selects a native dub track (e.g. Spanish/English)
        if (!this.extDub && !this.userSubPick && srcKind(this.x.id) === "anime" && this.audioTracks.length > 1) {
          var selNative = this.audioTracks.filter(function (tr) { return tr.selected; })[0];
          if (selNative && selNative.lang && !/^ja|^jpn|^und|^unk/i.test(String(selNative.lang).trim())) {
            if (this.subs.length || this.label) { this.subs = []; this.label = ""; this.clearHardsub(); this.frame(); }
          }
        }
        this.heights = (m.heights || []).filter(function (h, i, a) { return a.indexOf(h) === i; }).sort(function (a, b) { return b - a; });
        this.bk = ""; if (this.vis) this.buttons();
        this.refreshOpenPan("audio");
        this.refreshOpenPan("q");
        return;
      }
      if (m.type !== "tv") return;
      var prevD = this.d, nowMs = performance.now();
      this.at = nowMs;
      if (!this.seeking && !(this.seekFenceUntil && nowMs < this.seekFenceUntil && Math.abs(m.t - this.t) > 1.0)) {
        // Monotonic forward clamp prevents 500ms/250ms tick jitter from stepping backwards across subtitle boundaries
        if (m.playing && this.lastOut != null && m.t < this.lastOut && (this.lastOut - m.t) < 0.75) {
          this.t = this.lastOut;
        } else {
          this.t = m.t;
          this.lastOut = m.t;
        }
      }
      if (Number.isFinite(m.rate) && m.rate > 0) this.rate = m.rate;
      this.d = m.d || this.d; this.buf = m.b; this.playing = m.playing; this.paused = m.paused; this.vh = m.h;
      if (!this.extDub && m.d > 0) this.hdVideoDuration = m.d;
      if (this.d && this.d !== prevD) { this.paintSegments(); this.fetchSkipTimes(this.n); }
      this.tele = { w: m.w || 0, h: m.h || 0, fps: m.fps || 0, vCodec: m.vCodec || "", vBitrate: m.vBitrate || 0, aCodec: m.aCodec || "", aCh: m.aCh || 0, aRate: m.aRate || 0, dropped: m.dropped || 0, hdr: m.hdr || "", hdrActive: !!m.hdrActive, displayHdr: !!m.displayHdr };
      if ((m.h >= 1800 || m.w >= 3600) && !this.v4kLogged) { this.v4kLogged = true; recordVerified4k(this.x); }
      var frameReady = (m.playing && !m.wait) || (!m.wait && (m.w > 0 || m.h > 0) && m.t > 0.1);
      if (frameReady && !this.firstFrame) { this.firstFrame = true; clearTimeout(this.loadGuard); this.setLoader(false); }
      else if (this.firstFrame && this.elLoad && !this.elLoad.classList.contains("off")) this.setLoader(false);
      if (this.elSpin) this.elSpin.style.display = (m.wait && this.firstFrame) ? "" : "none";
      if (m.playing) { this.tries = 0; this.back0 = null; boot(); }
      if (m.end && !this.ended) { this.ended = true; lib.mark(this.x.id, this.ep); if (opt("auto", true) && this.x.format !== "MOVIE" && this.max && this.ep < this.max) this.next(); else { this.paused = true; this.ui(true); } return; }
      this.paint(); this.frame(); if (this.statsOn) this.drawStats(false);
      if (m.playing && (!this.sv || this.at - this.sv > 9000)) { this.sv = this.at; this.save(); }
    },
    now: function () {
      if (this.seeking) return this.seekTo;
      if (!this.playing) return this.t;
      var dt = Math.min(0.45, Math.max(0, (performance.now() - this.at) / 1000)) * (this.rate || 1);
      var out = this.t + dt;
      if (this.lastOut != null && out < this.lastOut && (this.lastOut - out) < 0.75) return this.lastOut;
      this.lastOut = out;
      return out;
    },
    entry: function (t) { var x = this.x, s = this.st && this.st[this.ep]; return { id: x.id, catalogId: x.catalogId || "", catalogKind: x.catalogKind || "", trSlug: x.trSlug || "", epSlug: this.curEpSlug || "", mediaKind: x.mediaKind || "", format: x.format || "", season: this.curSeason || 1, epNum: this.curEpNum || this.ep, ep: this.ep, lang: this.lang, title: nameOf(x), poster: x.poster, banner: x.banner || x.backdrop || "", still: s && s.thumb ? size(s.thumb, 300) : (this.art && size(this.art.b, cw())) || x.banner || x.backdrop || x.poster, time: t, duration: this.d }; },
    save: function () { if (isAdultId(this.x.id)) return; if (this.d > 60 && this.t > 5) { lib.progress(this.entry(this.t)); if (this.t / this.d > 0.85) lib.mark(this.x.id, this.ep); } },
    frame: function () {
      if (!this.d) return;
      var t = this.now(), stT = Math.max(0, t + (this.subOffset || 0)), a = [], b = [], seenA = {}, seenB = {};
      var pushCue = function (rawTxt, isTop) {
        if (!rawTxt) return;
        var norm = String(rawTxt).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().toLowerCase();
        if (!norm) return;
        var map = isTop ? seenB : seenA;
        if (map[norm]) return;
        map[norm] = 1;
        (isTop ? b : a).push(rawTxt);
      };
      if (this.subTimeline) {
        var hits = this.subTimeline.at(stT);
        for (var hi0 = 0; hi0 < hits.length; hi0++) pushCue(hits[hi0].text, !!hits[hi0].top);
      } else {
        var s = this.subs, lo = 0, hi = s.length;
        while (lo < hi) { var mid = (lo + hi) >> 1; if (s[mid].start <= stT) lo = mid + 1; else hi = mid; }
        for (var i = Math.max(0, lo - 16); i < lo; i++) if (s[i].end >= stT) pushCue(s[i].text, !!s[i].top);
      }
      var g = this.signs; if (g && g.length) { var glo = 0, ghi = g.length; while (glo < ghi) { var gmid = (glo + ghi) >> 1; if (g[gmid].start <= stT) glo = gmid + 1; else ghi = gmid; } for (var gi = Math.max(0, glo - 12); gi < glo; gi++) if (g[gi].end >= stT) pushCue(g[gi].text, true); }
      if (hardsubOn()) {
        if (this.h1 !== "" || this.h0 !== "") {
          var sub0 = this.elSubs || this.el.querySelectorAll(".sub");
          if (sub0[0]) sub0[0].innerHTML = "";
          if (sub0[1]) sub0[1].innerHTML = "";
          this.h0 = ""; this.h1 = "";
        }
        if (!this.hsCv) this.hsCv = this.q(".sub-cv");
        var tele = this.tele || {};
        var needBox = !!(this.src && this.src.sourceHardsub && opt("subLanguage", lang) !== "en");
        paintHardsubCanvas(this.hsCv, a, b, { vw: tele.w || 16, vh: tele.h || 9, uiOpen: !!this.vis, forceBox: needBox });
      } else {
        if (this.hsCv && this.hsCv._sig) this.clearHardsub();
        var html = function (l) { return l.map(function (x) { return "<span>" + E(x).replace(/\n/g, "<br>").replace(/&lt;(\/?[ibu])&gt;/g, "<$1>") + "</span>"; }).join("<br>"); }, sub = this.elSubs || this.el.querySelectorAll(".sub"), h1 = html(a), h0 = html(b);
        if (this.h1 !== h1) { this.h1 = h1; if (sub[1]) sub[1].innerHTML = h1; } if (this.h0 !== h0) { this.h0 = h0; if (sub[0]) sub[0].innerHTML = h0; }
      }
      var vi = this.validRange(this.intro, this.d, false), vo = this.validRange(this.outro, this.d, true);
      var inIntro = !!(vi && t >= vi.start && t < vi.end - 1.5);
      var inOutro = !!(vo && t >= vo.start && t < vo.end - 1.5);
      if (inIntro && opt("skip", false) && !this.seeking && !this.introDone) { this.introDone = true; this.jump(vi.end); toast(T("Intro saltada")); inIntro = false; }
      if (inOutro && opt("skip", false) && !this.seeking && !this.outroDone) {
        this.outroDone = true;
        if (vo.end < this.d - 15) { this.jump(vo.end); toast(T("Créditos saltados")); }
        else if (opt("auto", true) && this.x.format !== "MOVIE" && this.max && this.ep < this.max) { lib.mark(this.x.id, this.ep); this.next(); }
        inOutro = false;
      }
      this.sk = inIntro ? "intro" : inOutro ? "outro" : "";
      var skp = this.elSkp || this.q(".skp"), skClass = "skp" + (this.sk ? " on" : "");
      if (skp && skp.className !== skClass) skp.className = skClass;
      var skLbl = this.elSkLbl;
      if (skLbl) {
        var wantLbl = this.sk === "outro" ? T("Saltar créditos") : T("Saltar intro");
        if (skLbl.textContent !== wantLbl) skLbl.textContent = wantLbl;
      }
      var au = this.elSkAu, auClass = "bt au" + (opt("skip", false) ? " on" : ""); if (au && au.className !== auClass) au.className = auClass;
      var left = this.d - t;
      if (this.d > 300 && left > 5 && left <= 90 && !this.prewarmedNext && this.x.format !== "MOVIE") this.prewarmNextEp();
      var can = opt("auto", true) && this.x.format !== "MOVIE" && this.max && this.ep < this.max, at = vo && vo.start > this.d * 0.6 ? vo.start : this.d - 25;
      var nxEl = this.elNx || this.q(".nx");
      if (can && t > at && left > 1 && !this.nope && this.d > 300) {
        if (!this.nextAt) {
          this.nextAt = 1; this.nxLeft = 10000; this.nxT = performance.now();
          var st = this.st && this.st[this.ep + 1];
          var nextEpNum = this.ep + 1;
          var nxEpObj = this.x.epList && this.x.epList.filter(function (e) { return e.n === nextEpNum; })[0];
          var p = (st && size(st.thumb, 300)) || (nxEpObj && nxEpObj.still) || this.x.banner || this.x.poster;
          var nxName = (st && st.title) || (nxEpObj && nxEpObj.name) || (T("Episodio") + " " + (this.ep + 1));
          nxEl.innerHTML = '<img src="' + E(p) + '"><b>' + E(nxName) + "</b><span>" + E(T("Siguiente episodio")) + '</span><span class="bt">' + E(T("Reproducir")) + "</span><u></u>";
          nxEl.className = "nx on";
          this.elNxU = nxEl.querySelector("u");
        }
        var nw = performance.now(); if (this.playing && !this.paused && !this.seeking) this.nxLeft -= nw - this.nxT; this.nxT = nw; var k = this.nxLeft / 10000; if (this.elNxU) this.elNxU.style.transform = "scaleX(" + clamp(k, 0, 1) + ")"; if (k <= 0) { lib.mark(this.x.id, this.ep); this.next(); }
      } else if (this.nextAt) { this.nextAt = 0; nxEl.className = "nx"; }
      if (this.statsOn) this.drawStats(false);
    },
    paint: function () { if (!this.vis) return; var known = Number.isFinite(this.d) && this.d > 0, t = known ? clamp(this.seeking ? this.seekTo : this.t, 0, this.d) : 0, d = known ? this.d : 1; if (this.elBarI) this.elBarI.style.transform = "scaleX(" + clamp(t / d, 0, 1) + ")"; if (this.elBarU) this.elBarU.style.transform = "scaleX(" + clamp((known ? (this.buf || 0) : 0) / d, 0, 1) + ")"; if (this.elKn) this.elKn.style.transform = "translate3d(" + (clamp(t / d, 0, 1) * 1760 * U) + "px,0,0) scale(" + (this.f === "bar" ? 1 : 0.6) + ")"; var tm = this.elTm, tl = this.elTl, bar = this.elBar, elapsed = known ? clock(t) : "--:--", remaining = known ? "−" + clock(d - t) : "--:--", barClass = "bar" + (this.f === "bar" ? " f" : ""); if (tm && tm.textContent !== elapsed) tm.textContent = elapsed; if (tl && tl.textContent !== remaining) tl.textContent = remaining; if (bar && bar.className !== barClass) bar.className = barClass; this.buttons(); },
    audioLabel: function () {
      if (this.extDub && this.extDub.label) return this.extDub.label.replace(/\s*\(Dub\)$/i, "").replace(/Español Latino/i, "Latino").replace(/Español Castellano/i, "España").replace(/Português \(Brasil\)/i, "PT-BR");
      var sel = (this.audioTracks || []).filter(function (tr) { return tr.selected; })[0];
      var fb0 = (this.sourceAudioTracks && this.sourceAudioTracks[0]) || {};
      var code = (sel && sel.lang) || this.audioTrack || fb0.lang || (this.src && this.src.audioLang) || "";
      if (code === "und" || code === "unk") code = fb0.lang || (this.src && this.src.audioLang) || "";
      if (sel) {
        var sl = String(sel.label || "").trim();
        if ((!sl || /^(track\s*\d+|original|und)$/i.test(sl)) && (fb0.label || fb0.name)) sl = String(fb0.label || fb0.name);
        if (!code && (!sl || /^(track\s*\d+|original|und)$/i.test(sl))) return T("Pista original");
        return cleanAudioName(sl, code);
      }
      if (!code) return T("Audio");
      return cleanAudioName(fb0.label || fb0.name || "", code);
    },
    buildAudioMenu: function () {
      var me = this, list = [];
      var sk = srcKind(this.x.id);
      var primaryOk = this.primaryAudioEp === this.ep;
      var nativeTracks = this.extDub ? ((primaryOk && this.primaryAudioTracks) || []) : (this.audioTracks || []);
      var srcTracks = this.extDub ? ((primaryOk && this.primarySourceAudioTracks) || []) : (this.sourceAudioTracks || []);
      var hasNativeEn = false, hasNativeJa = false, hasNativeEsLat = false, hasNativeEsCas = false, hasNativePt = false, hasNativeHi = false, bareEs = 0;
      var markNativeLang = function (code, lbl) {
        var raw = String(code || "").toLowerCase().trim();
        if (raw === "und" || raw === "unk" || raw === "unknown") raw = "";
        var combo = (raw + " " + String(lbl || "")).trim();
        if (!combo) return;
        if (/^(en|eng)(?:[-_]|$)/i.test(raw) || /\benglish\b|ingl[eé]s/i.test(combo)) hasNativeEn = true;
        if (/^(ja|jpn)(?:[-_]|$)/i.test(raw) || /japan|japon|日本/i.test(combo)) hasNativeJa = true;
        if (/^es-419\b|^es-la\b|^es-mx\b|latin/i.test(combo)) hasNativeEsLat = true;
        else if (/^es-es\b|castellano|castilian|espa[ñn]a|spain/i.test(combo)) hasNativeEsCas = true;
        else if (/^(es|spa)(?:[-_]|$)/i.test(raw) || /espa[ñn]ol|spanish/i.test(combo)) bareEs++;
        if (/^(pt|por)(?:[-_]|$)/i.test(raw) || /portugu|brasil/i.test(combo)) hasNativePt = true;
        if (/^(hi|hin)(?:[-_]|$)/i.test(raw) || /\bhindi\b/i.test(combo)) hasNativeHi = true;
      };
      if (nativeTracks.length > 0) {
        nativeTracks.forEach(function (tr, idx) {
          var trLangNorm = String(tr.lang || "").toLowerCase().split(/[-_]/)[0];
          var fb = (trLangNorm && trLangNorm !== "und" && trLangNorm !== "unk")
            ? (srcTracks.filter(function (st0) { return String(st0.lang || "").toLowerCase().split(/[-_]/)[0] === trLangNorm; })[0] || {})
            : (srcTracks.length === nativeTracks.length ? (srcTracks[idx] || {}) : {});
          var srcLang = fb.lang || (idx === 0 && me.src && me.src.audioLang) || "";
          var code = String(tr.lang || srcLang || "").toLowerCase().trim();
          if (code === "und" || code === "unk" || code === "unknown") code = String(srcLang || "").toLowerCase().trim();
          var rawLbl = String(tr.label || "").trim();
          if ((!rawLbl || /^(track\s*\d+|original|und)$/i.test(rawLbl)) && (fb.label || fb.name)) rawLbl = String(fb.label || fb.name);
          var lbl = rawLbl || code || (nativeTracks.length === 1 ? T("Pista original") : (T("Pista") + " " + (idx + 1)));
          markNativeLang(code, lbl);
          var disp = (!code && /^(track\s*\d+|original|pista original|und)$/i.test(lbl))
            ? (sk === "anime" && me.lang === "dub" && nativeTracks.length === 1 ? T("Inglés (Dub)") : T("Pista original"))
            : cleanAudioName(lbl, code);
          var ch = Number(tr.channels || fb.channels || 0);
          var chMeta = ch >= 8 ? "7.1" : ch >= 6 ? "5.1" : "";
          var flagKey = code || (sk === "anime" && me.lang === "dub" && nativeTracks.length === 1 ? "us" : (/^(track|pista)\s*\d+$|^original$|^pista original$|^original track$/i.test(disp) ? "" : disp));
          list.push(["nt:" + tr.groupIndex + ":" + tr.trackIndex + ":" + code, disp, !!tr.selected, false, flagKey, chMeta]);
        });
      } else if (srcTracks.length > 0) {
        var hasDefSrc = srcTracks.some(function (t0) { return !!t0["default"]; });
        srcTracks.forEach(function (tr, idx) {
          var code = String(tr.lang || "").toLowerCase().trim();
          if (code === "und" || code === "unk") code = "";
          var lbl = String(tr.label || tr.name || code || (srcTracks.length === 1 ? T("Pista original") : (T("Pista") + " " + (idx + 1))));
          markNativeLang(code, lbl);
          var disp = (!code && /^(track\s*\d+|original|pista original|und)$/i.test(lbl)) ? T("Pista original") : cleanAudioName(lbl, code);
          var ch = Number(tr.channels || 0);
          var chMeta = ch >= 8 ? "7.1" : ch >= 6 ? "5.1" : "";
          var isSel = me.audioTrack ? (me.audioTrack.toLowerCase() === code) : (hasDefSrc ? !!tr["default"] : idx === 0);
          var flagKey = code || (/^(track|pista)\s*\d+$|^original$|^pista original$|^original track$/i.test(disp) ? "" : disp);
          list.push(["track:" + (code || disp), disp, isSel, false, flagKey, chMeta]);
        });
      } else if (sk === "anime" && !this.extDub) {
        list = [["sub", T("Subtitulado") + " / " + T("original"), !this.audioTrack && this.lang === "sub", false, "jp"], ["dub", T("Inglés") + " · " + (this.hasDub() ? T("doblaje") : T("no disponible")), !this.audioTrack && this.lang === "dub", !this.hasDub(), "us"]];
        (this.audioLanguages || []).forEach(function (code) {
          list.push(["track:" + code, cleanAudioName("", code), me.audioTrack === code, false, code]);
        });
      }
      if (bareEs >= 2) { hasNativeEsLat = true; hasNativeEsCas = true; }
      else if (bareEs === 1) { if (hasNativeEsLat) hasNativeEsCas = true; else hasNativeEsLat = true; }
      if (this.extDub) {
        var origLbl = sk === "anime"
          ? (this.lang === "dub" ? T("Inglés (Original)") : T("Japonés (Original)"))
          : T("Pista original");
        list.unshift(["orig", origLbl, false, false, sk === "anime" ? (this.lang === "dub" ? "us" : "jp") : ""]);
      }
      if (sk === "anime" && !hasNativeEn && this.lang !== "dub" && this.hasDub() && (nativeTracks.length > 0 || srcTracks.length > 0)) {
        list.push(["dub", T("Inglés (Dub)"), false, false, "us"]);
      }
      if (sk === "anime" && !hasNativeJa && this.lang === "dub" && (nativeTracks.length > 0 || srcTracks.length > 0)) {
        list.push(["sub", T("Japonés (Sub)"), false, false, "jp"]);
      }
      var extDk = this.extDub && (this.extDub.dubKind || this.extDub.kind);
      if (this.esDubMatch) {
        if (this.esDubMatch.latino && !hasNativeEsLat) list.push(["ext:esdub:latino", T("Español Latino (Dub)"), !!(extDk === "esdub" && this.extDub.variant === "latino"), false, "mx"]);
        if (this.esDubMatch.castellano && !hasNativeEsCas) list.push(["ext:esdub:castellano", T("Español Castellano (Dub)"), !!(extDk === "esdub" && this.extDub.variant === "castellano"), false, "es"]);
      }
      if (this.brDubMatch && !hasNativePt) {
        list.push(["ext:brdub:dublado", T("Português (Brasil) (Dub)"), !!(extDk === "brdub"), false, "br"]);
      }
      if (this.hindiMatch && !hasNativeHi) {
        list.push(["ext:hindi:hi", T("Hindi (Dub)"), !!(extDk === "hindi"), false, "in"]);
      }
      var selectableCount = list.length;
      if (this.extDub && this.extDub.merged) {
        var aOffSec = (Number(this.audioOffsetMs) || 0) / 1000;
        var aOffTxt = (aOffSec > 0 ? "+" : "") + aOffSec.toFixed(1) + " s";
        list.push(["async-", T("Adelantar audio (-0.5 s)"), false, false, "", aOffTxt]);
        list.push(["async+", T("Retrasar audio (+0.5 s)"), false, false, "", aOffTxt]);
        if (Math.abs(this.audioOffsetMs || 0) > 0) list.push(["async0", T("Restablecer sincronización") + " (0.0 s)", false]);
      }
      if (!list.length) { list.push(["", T("Pista original"), true]); selectableCount = 1; }
      return { list: list, selectableCount: selectableCount };
    },
    list: function () {
      var me = this, a = [["back10", "", function () { me.jump(me.now() - 10); }], [this.paused ? "play" : "pause", "", function () { me.toggle(); }], ["fwd10", "", function () { me.jump(me.now() + 10); }]];
      if (this.x.format !== "MOVIE" && this.max && this.ep < this.max) a.push(["next", T("Siguiente"), function () { me.next(); }]);
      a.push([opt("skip", false) ? "check" : "skipi", T("Saltar intro"), function () { me.toggleSkip(); }, opt("skip", false)]);
      var nAud = this.buildAudioMenu().selectableCount;
      a.push(["mic", this.audioLabel() + (nAud > 1 ? " · " + nAud : ""), function () { me.panel("audio"); }]);
      a.push(["cc", T("Subtítulos"), function () { me.panel("subs"); }]);
      var tw = (this.tele && this.tele.w) || 0, th = this.vh || 0, effH = Math.max(th, Math.round(tw * 9 / 16));
      var qLbl = effH >= 1800 ? "4K" : effH >= 1300 ? "1440p" : effH >= 960 ? "1080p" : effH >= 640 ? "720p" : effH >= 420 ? "480p" : (th ? th + "p" : T("Calidad"));
      a.push(["hd", qLbl, function () { me.panel("q"); }]);
      if (this.statsOn) a.push(["stats", "Stats", function () { me.toggleStats(); }, this.statsOn]);
      if (this.x.format !== "MOVIE") a.push(["eps", T("Episodios"), function () { me.panel("eps"); }]);
      if (this.hasAd) a.push(["list", T("Fuentes"), function () { me.panel("src"); }]);
      return a;
    },
    buttons: function () { var me = this, l = (this.bl = this.list()), key = l.map(function (b) { return b[0] + b[1] + (b[3] ? "1" : "0"); }).join() + this.f + this.bi; if (key === this.bk) return; this.bk = key; var cut = Math.max(3, l.length - 6), h = function (b, k) { return '<span class="bt ic' + (me.f === "bs" && k === me.bi ? " f" : "") + (b[3] ? " on" : "") + '">' + svg(b[0]) + (b[1] ? "<em>" + E(b[1]) + "</em>" : "") + "</span>"; }; this.q(".bs").innerHTML = l.slice(0, cut).map(h).join("") + '<div class="r">' + l.slice(cut).map(function (b, k) { return h(b, k + cut); }).join("") + "</div>"; },
    ui: function (v) { var me = this; if (!v && this.seeking) this.commit(); this.vis = v; this.el.classList.toggle("show", v); root.classList.toggle("ui", v); clearTimeout(this.h); if (this.d && hardsubOn()) this.frame(); if (v) { this.bk = ""; this.paint(); this.h = setTimeout(function () { if (!me.paused && !me.pan) me.ui(false); }, 4500); } },
    flash: function (n) { if (!n) return; var b = this.q(".big"); b.innerHTML = svg(n); b.className = "big on"; clearTimeout(this.ft); this.ft = setTimeout(function () { b.className = "big"; }, 480); },
    toggle: function () { this.paused = !this.paused; post({ type: "tvPause", on: this.paused }); this.flash(this.paused ? "pause" : "play"); if (this.paused) this.save(); this.ui(true); },
    toggleSkip: function () {
      var on = !opt("skip", false); setOpt("skip", on); this.bk = ""; this.buttons();
      var vi0 = this.validRange(this.intro, this.d, false), vo0 = this.validRange(this.outro, this.d, true), curT = this.now();
      var inIn = !!(vi0 && curT >= vi0.start && curT < vi0.end - 1.5);
      var inOut = !!(vo0 && curT >= vo0.start && curT < vo0.end - 1.5);
      this.sk = inIn ? "intro" : inOut ? "outro" : "";
      if (on && inIn) { this.introDone = true; this.jump(vi0.end); }
      else if (on && inOut && vo0.end < this.d - 15) { this.outroDone = true; this.jump(vo0.end); }
      toast(T("Saltar la intro automáticamente") + " · " + T(on ? "Sí" : "No")); this.ui(true);
    },
    jump: function (t) { if (this.dead || !Number.isFinite(this.d) || this.d <= 0 || !Number.isFinite(t)) return; t = clamp(t, 0, Math.max(0, this.d - 2)); this.t = t; this.lastOut = t; this.seekFenceUntil = performance.now() + 450; this.at = performance.now(); post({ type: "tvSeek", pos: t }); this.nope = false; this.frame(); this.ui(true); },
    scrub: function (dir, rep) { if (this.dead || !Number.isFinite(this.d) || this.d <= 0) return; var me = this, step = rep > 25 ? 60 : rep > 12 ? 30 : rep > 5 ? 15 : 10; if (!this.seeking) { this.seekTo = this.now(); this.seeking = true; } this.seekTo = clamp(this.seekTo + dir * step, 0, Math.max(0, this.d - 2)); this.ui(true); this.peek(); clearTimeout(this.st0); this.st0 = setTimeout(function () { me.commit(); }, native && opt("thumbs", 2) ? 950 : 420); },
    commit: function () { clearTimeout(this.st0); if (!this.seeking) return; this.seeking = false; this.peekOff(); this.jump(this.seekTo); },
    // issue #1 (9): a picture of the moment you are seeking to, drawn by the TV's player above the bar
    peek: function () { var lb = this.elPvt || this.q(".pvt"); if (!this.d) return; var f = clamp(this.seekTo / this.d, 0, 1), cx = (80 + 1760 * f) * U, barTop = innerHeight - 178 * U;
      if (!lb) { lb = el("pvt"); this.el.appendChild(lb); this.elPvt = lb; }
      var tag = (this.intro && this.seekTo >= this.intro.start && this.seekTo <= this.intro.end) ? '<em class="in">' + E(T("Intro")) + "</em>" : (this.outro && this.seekTo >= this.outro.start && this.seekTo <= this.outro.end) ? '<em class="out">' + E(T("Créditos")) + "</em>" : "";
      var nextHtml = E(clock(this.seekTo)) + tag;
      if (lb._h !== nextHtml) { lb._h = nextHtml; lb.innerHTML = nextHtml; }
      lb.style.transform = "translate3d(" + Math.round(clamp(cx, 120 * U, innerWidth - 120 * U)) + "px,0,0) translateX(-50%)"; lb.className = "pvt on"; this.el.classList.add("seek");
      if (native && opt("thumbs", 2)) post({ type: "tvPreview", t: this.seekTo, x: cx / innerWidth, y: (barTop - 66 * U) / innerHeight, w: 0.21, force: opt("thumbs", 2) === 2 }); },
    peekOff: function () { var lb = this.elPvt || this.q(".pvt"); if (lb) lb.className = "pvt"; this.el.classList.remove("seek"); if (native) post({ type: "tvPreview", off: true }); },
    next: function () { if (!this.max || this.ep < this.max) { this.save(); this.ep++; this.extDubRev = (this.extDubRev || 0) + 1; this.extDub = null; this.audioOffsetMs = 0; this.hdVideoUrl = ""; this.hdVideoDuration = 0; this.hdSubtitles = []; this.curSeason = 0; this.curEpNum = 0; this._probedEp = null; this._extAutoTried = null; this.esDubSources = {}; this._esSyncPromises = {}; this.pick0 = null; this.v4kLogged = false; this.adCache = null; this.nextAt = 0; this.nope = false; this.tries = 0; post({ type: "tvStop" }); this.draw(); this.bk = ""; this.open(); } else pop(); },
    hasDub: function () { return this.lang === "dub" || (this.noDub !== this.ep && (this.dubs === undefined || this.dubs >= this.ep)); },
    panel: function (k) {
      var me = this, p = this.q(".pan"), list = []; var keepLiveAudio = (k === "audio" && this.extDub && this.extDub.merged); if (!this.pan && !this.paused && !keepLiveAudio) { this.panPaused = true; this.paused = true; post({ type: "tvPause", on: true }); } this.pan = k; this.el.classList.toggle("epw-open", k === "eps"); this.pi = 0; clearTimeout(this.h);
      if (k === "src") {
        var c = this.adCache && this.adCache.ep === this.ep ? this.adCache.list : null;
        if (!c) { list = [["", T("Buscando en tus addons…")]]; adStreams(this.x.id, this.ep).then(function (l) { l.sort(function (a, b) { return adScore(b, me.lang) - adScore(a, me.lang); }); me.adCache = { ep: me.ep, list: l }; if (me.pan === "src") { me.pan = null; me.panel("src"); } }); }
        else list = [["builtin", "RE:OTAKU", !this.fromAddon]].concat(c.slice(0, 40).map(function (s, i) { var t = String(s.title || s.name || "").split("\n").filter(Boolean).slice(0, 2).join(" · "); return ["ad:" + i, (s.addon || "Addon") + " · " + t.slice(0, 70), me.fromAddon && me.pick0 && me.pick0.s.url === s.url]; }));
      } else if (k === "subs") {
        var selected = opt("subLanguage", lang);
        var offVal = Number(this.subOffset || 0), offTxt = (offVal > 0 ? "+" : "") + offVal.toFixed(1) + " s";
        var syncRows = [["sync-", T("Adelantar subtítulos (-0.5 s)"), false, false, "", offTxt], ["sync+", T("Retrasar subtítulos (+0.5 s)"), false, false, "", offTxt]];
        if (Math.abs(offVal) > 0.01) syncRows.push(["sync0", T("Restablecer sincronización") + " (0.0 s)", false]);
        list = SUBLANGS.filter(function (code) { return me.allSubs || code === selected || code === "es" || code === "es-419" || code === "en" || code === lang; }).map(function (code) { var i = SUBLANGS.indexOf(code); return ["language:"+code, SUBLANGN[i] + (code === selected && /\(auto\)/.test(me.label || "") ? " (auto)" : ""), opt("sub", "") !== "off" && selected === code, false, code]; }).concat(me.allSubs ? [] : [["more", T("Más idiomas") + " ›"]]).concat([["off", T("Desactivados"), opt("sub", "") === "off"]]).concat(syncRows).concat([["hs", T("Hardsubs") + ": " + (hardsubOn() ? T("Sí") : T("No")), hardsubOn()], ["s", T("Tamaño") + ": " + [T("Pequeño"), T("Normal"), T("Grande"), T("Enorme")][opt("size", 1)]], ["o", T("Contorno") + ": " + [T("Fino"), T("Grueso"), T("Extra grueso")][opt("ol", 1)]], ["b", T("Fondo") + ": " + (opt("box", false) ? T("Sí") : T("No"))]]);
      }
      else if (k === "audio") {
        list = this.buildAudioMenu().list;
      }
      else if (k === "q") {
        var vts = (this.videoTracks || []).slice().sort(function (a, b) { return (b.tier - a.tier) || (b.bitrate - a.bitrate); });
        var curQ = this.selQuality != null ? this.selQuality : opt("q", 0);
        list = [["qauto", T("Automática"), curQ === 0]];
        var seenTier = {}, anySel = vts.some(function (vt) { return !!vt.selected; });
        if (vts.length) {
          vts.forEach(function (vt) {
            var tk = vt.tier + ":" + Math.round((vt.bitrate || 0) / 500);
            if (seenTier[tk]) return;
            seenTier[tk] = 1;
            var tName = vt.tier >= 2000 ? "4K UHD" : vt.tier + "p";
            var brTxt = vt.bitrate >= 1000 ? (vt.bitrate / 1000).toFixed(1) + " Mbps" : (vt.bitrate > 0 ? vt.bitrate + " kbps" : "");
            var isSel = curQ > 0 ? (anySel ? !!vt.selected : curQ === vt.tier) : false;
            list.push(["vt:" + vt.tier + ":" + vt.groupIndex + ":" + vt.trackIndex, tName, isSel, false, "", brTxt]);
          });
        } else {
          (this.heights || []).forEach(function (h) { list.push([h, h >= 2000 ? "4K UHD" : h + "p", curQ === h]); });
        }
        list.push(["rate", T("Velocidad") + ": " + this.rate + "x", false]);
        list.push(["fit", T("Formato de imagen") + ": " + fitName(opt("fit", "contain")), false]);
        if (native) list.push(["vout", T("Salida de vídeo") + ": " + voutName(), false]);
      }
      else { for (var i = 1; i <= Math.max(this.max || 0, this.ep); i++) list.push([i, "", i === this.ep]); this.pl = list; this.pi = this.ep - 1; this.wn = {}; this.q(".epw .es").innerHTML = ""; this.q(".epw").className = "epw on"; this.ui(false); this.seenEp = lib.seen(this.x.id); this.drawPan(); return; }
      this.pl = list; var firstOn = -1; list.forEach(function (x, i) { if (firstOn < 0 && x[2]) firstOn = i; }); if (firstOn >= 0) me.pi = firstOn; p.querySelector("h2").textContent = k === "src" ? T("Fuentes") : k === "subs" ? T("Subtítulos") : k === "audio" ? T("Audio") : k === "q" ? T("Calidad") : T("Episodios"); p.className = "pan on"; this.drawPan();
    },
    // the wheel: the chosen episode large in the middle, its neighbours turn away above and below; nodes stay so they glide
    wheel: function () {
      var me = this, box = this.q(".epw .es"), k, lo = Math.max(0, this.pi - 4), hi = Math.min(this.pl.length - 1, this.pi + 4), n = this.pl.length;
      for (k in this.wn) if (+k < lo || +k > hi) { box.removeChild(this.wn[k]); delete this.wn[k]; }
      var freshNodes = [];
      for (k = lo; k <= hi; k++) {
        var d = k - this.pi, ad = Math.abs(d), c = this.wn[k], ep = this.pl[k][0], fresh = !c;
        if (!c) { c = this.wn[k] = el("ew", '<div class="im"></div><div class="tx"><span></span><b></b><p></p></div>'); c._k = k; box.appendChild(c); this.fillEp(c, ep); c.style.transition = "none"; freshNodes.push(c); }
        var y = d === 0 ? 0 : (d < 0 ? -1 : 1) * (262 + (ad - 1) * 176), sc = d === 0 ? 1 : ad === 1 ? 0.6 : ad === 2 ? 0.5 : 0.42;
        c.style.transform = "translate3d(" + (d === 0 ? 0 : 60 + ad * ad * 14) * U + "px," + y * U + "px,0) scale(" + sc + ")"; c.style.opacity = d === 0 ? 1 : ad === 1 ? 0.62 : ad === 2 ? 0.34 : ad === 3 ? 0.14 : 0; c.className = "ew" + (d === 0 ? " f" : "") + (ep === this.ep ? " now" : "");
      }
      if (freshNodes.length) {
        box.offsetWidth;
        for (var fn = 0; fn < freshNodes.length; fn++) freshNodes[fn].style.transition = "";
      }
      this.q(".epw .ec").innerHTML = "<b>" + this.pl[this.pi][0] + "</b> / " + n; this.q(".epw .et i").style.transform = "translate3d(0," + (n > 1 ? (this.pi / (n - 1)) * 600 * U : 0) + "px,0)";
      var f = this.st && this.st[this.pl[this.pi][0]], u = (f && size(f.thumb, 300)) || ""; this.q(".epw .eg").style.backgroundImage = u && !lite() ? "url(" + u + ")" : "";
      this.moreEps(this.pi);
    },
    fillEp: function (c, ep) {
      var extEp = this.x.epList && this.x.epList.filter(function (e) { return e.n === ep; })[0];
      var f = (this.st && this.st[ep]) || (extEp ? { thumb: extEp.still, title: extEp.name, syn: extEp.syn } : {}), u = size(f.thumb, cw()) || (this.art && size(this.art.b, cw())) || this.x.banner || this.x.backdrop || this.x.poster || "", im = c.querySelector(".im");
      if (c._u !== u || c._hasThumb !== !!f.thumb || c._isNow !== (ep === this.ep)) { c._u = u; c._hasThumb = !!f.thumb; c._isNow = (ep === this.ep); im.innerHTML = (u ? '<img src="' + E(u) + '" decoding="async">' : "") + '<span class="ep-pill">EP ' + ep + "</span>" + (this.seenEp.indexOf(ep) >= 0 ? '<div class="ok">' + svg("check") + "</div>" : "") + (ep === this.ep ? '<div class="eq"><i></i><i></i><i></i></div>' : ""); }
      var txSpan = c.querySelector(".tx span"), txB = c.querySelector(".tx b"), txP = c.querySelector(".tx p");
      if (txSpan) txSpan.textContent = (extEp && extEp.tag ? extEp.tag : T("Episodio") + " " + ep) + (ep === this.ep ? " · " + T("Viendo") : "");
      if (txB) txB.textContent = f.title || T("Episodio") + " " + ep;
      if (txP) txP.textContent = f.syn || "";
    },
    moreEps: function (k) { // pictures, names and descriptions arrive 24 at a time
      if (srcKind(this.x.id) !== "anime") return;
      var me = this, lo = Math.floor(k / 24) * 24 + 1; this.stl = this.stl || {}; if (this.stl[lo]) return; this.stl[lo] = 1; art(this.x).then(function (a) { me.art = a; if (me.x.format === "MOVIE") return; stills(me.x, a.kind === "tv" ? a.tmdb : 0, me.x.year, lo, lo + 23).then(function (e) { me.st = me.st || {}; for (var q in e) me.st[q] = e[q]; if (me.pan !== "eps") return; for (var w in me.wn) me.fillEp(me.wn[w], me.pl[w][0]); if (me.pi % 24 > 18 || true) me.wheel(); }, function () {}); });
    },
    drawPan: function () {
      if (this.pan === "eps") return this.wheel();
      var rows = this.q(".pan .ls"), markup = this.pl.map(function (x) {
        var fl = x[4] ? flagSvg(x[4]) : "";
        var mt = x[5] ? '<span class="s-meta">' + E(x[5]) + "</span>" : "";
        return '<div class="s' + (x[2] ? " on" : "") + (x[3] ? " off" : "") + '">' + fl + '<span class="s-tx">' + E(x[1]) + "</span>" + mt + "</div>";
      }).join("");
      if (rows._markup !== markup) { rows.innerHTML = markup; rows._markup = markup; }
      var focus = rows.children[this.pi], prev = rows.querySelector(".f");
      if (prev && prev !== focus) prev.classList.remove("f");
      if (focus && focus !== prev) focus.classList.add("f");
      if (focus) { if (focus.offsetTop < rows.scrollTop) rows.scrollTop = focus.offsetTop; else if (focus.offsetTop + focus.offsetHeight > rows.scrollTop + rows.clientHeight) rows.scrollTop = focus.offsetTop + focus.offsetHeight - rows.clientHeight; }
    },
    pick: function () { var v = this.pl[this.pi][0], k = this.pan;
      if (k === "src") { if (!v) return; var keep = this.now(); this.save(); this.extDub = null; this.audioOffsetMs = 0; this.pick0 = v === "builtin" ? null : { ep: this.ep, s: this.adCache.list[+v.slice(3)] }; if (v === "builtin") this.fromAddon = ""; this.keepAt = keep; this.closePan(); post({ type: "tvStop" }); this.tries = 0; this.open(); return; }
      if (k === "subs" && v === "more") { this.allSubs = true; var a0 = this.pi; this.panel("subs"); this.pi = a0; this.drawPan(); return; }
      if (k === "subs" && v === "o") { setOpt("ol", (opt("ol", 1) + 1) % 3); paintPerf(); var a1 = this.pi; this.panel("subs"); this.pi = a1; this.drawPan(); return; }
      if (k === "subs") {
        if (v === "sync-") { this.subOffset = clamp(Math.round(((this.subOffset || 0) - 0.5) * 10) / 10, -10, 10); toast(T("Desfase de subtítulos") + ": " + (this.subOffset > 0 ? "+" : "") + this.subOffset.toFixed(1) + " s"); if (this.d) this.frame(); }
        else if (v === "sync+") { this.subOffset = clamp(Math.round(((this.subOffset || 0) + 0.5) * 10) / 10, -10, 10); toast(T("Desfase de subtítulos") + ": " + (this.subOffset > 0 ? "+" : "") + this.subOffset.toFixed(1) + " s"); if (this.d) this.frame(); }
        else if (v === "sync0") { this.subOffset = 0; toast(T("Desfase de subtítulos") + ": 0.0 s"); if (this.d) this.frame(); }
        else if (v === "hs") { setOpt("hardsub", !hardsubOn()); paintPerf(); }
        else if (v === "s") { setOpt("size", (opt("size", 1) + 1) % 4); paintPerf(); }
        else if (v === "b") { setOpt("box", !opt("box", false)); paintPerf(); }
        else {
          if (String(v).indexOf("language:") === 0) {
            var newLang = v.slice(9);
            var langName = subLangName(newLang);
            setOpt("subLanguage", newLang); setOpt("sub", ""); this.userSubPick = true; this.pendingSubToast = true;
            toast(T("Cargando") + " " + langName + "…");
            if (srcKind(this.x.id) === "anime" && this.src && this.src.hardsub && newLang !== "en") {
              this.keepAt = this.now(); this.closePan(); post({ type: "tvStop" }); this.tries = 0; this.open(); return;
            }
          } else {
            setOpt("sub", v); this.userSubPick = false; this.pendingSubToast = false;
            if (v === "off") toast(T("Subtítulos") + ": " + T("Desactivados"));
            if (v === "off" && srcKind(this.x.id) === "anime" && this.src && this.src.hardsub) {
              this.keepAt = this.now(); this.closePan(); post({ type: "tvStop" }); this.tries = 0; this.open(); return;
            }
          }
          this.subs = []; this.label = ""; this.clearHardsub(); this.subtitles();
          this.closePan(); return;
        }
        var at = this.pi; this.panel("subs"); this.pi = clamp(at, 0, this.pl.length - 1); this.drawPan(); return;
      }
      if (k === "audio") {
        if (!v) { this.closePan(); return; }
        if (v === "async-" || v === "async+" || v === "async0") {
          this.audioOffsetMs = v === "async0" ? 0 : clamp((Number(this.audioOffsetMs) || 0) + (v === "async+" ? 500 : -500), -30000, 30000);
          post({ type: "tvAudioOffset", ms: this.audioOffsetMs });
          if (this.extDub) setSyncOff(this.syncCacheKey(this.extDub.dubKind || "esdub", this.extDub.variant || "latino"), this.audioOffsetMs);
          var aSec = this.audioOffsetMs / 1000;
          toast(T("Audio") + " · " + T("Sincronización") + ": " + (aSec > 0 ? "+" : "") + aSec.toFixed(1) + " s");
          var aIdx = this.pi; this.panel("audio"); this.pi = clamp(aIdx, 0, this.pl.length - 1); this.drawPan(); return;
        }
        if (String(v).indexOf("ext:") === 0) { var ep0 = String(v).split(":"); this.switchExtDub(ep0[1], ep0[2]); return; }
        if (v === "orig") {
          this.extDubRev = (this.extDubRev || 0) + 1;
          this.preferredNativeAudio = "";
          setTitleAudioPref(this.x.id, "orig");
          if (srcKind(this.x.id) === "catalog") setOpt("catalogExtAudio", "");
          var k0 = this.now(); this.save(); this.extDub = null; this.audioOffsetMs = 0; this.keepAt = k0; this.closePan(); post({ type: "tvStop" }); this.tries = 0; this.open(); return;
        }
        if (String(v).indexOf("nt:") === 0) {
          var np = String(v).split(":"), gi = +np[1], ti = +np[2], lng = np[3] || "", rowDisp = this.pl[this.pi][1] || "";
          this.extDubRev = (this.extDubRev || 0) + 1;
          setTitleAudioPref(this.x.id, lng ? ("native:" + lng) : "orig");
          if (srcKind(this.x.id) === "catalog") { setOpt("catalogExtAudio", ""); setOpt("catalogNativeAudio", lng); }
          if (this.extDub) { if (lng) this.preferredNativeAudio = lng; var k1 = this.now(); this.save(); this.extDub = null; this.audioOffsetMs = 0; this.keepAt = k1; this.closePan(); post({ type: "tvStop" }); this.tries = 0; this.open(); return; }
          this.audioAutoRequested = true;
          if (lng) this.preferredNativeAudio = lng;
          if (srcKind(this.x.id) === "anime" && lng) {
            if (/^ja|^jpn/i.test(lng)) {
              this.userSubPick = false;
              this.subtitles();
            } else {
              this.userSubPick = false;
              this.subs = []; this.label = ""; this.clearHardsub(); this.frame();
            }
          }
          post({ type: "tvAudio", language: lng, groupIndex: gi, trackIndex: ti });
          if (rowDisp) toast(T("Audio") + ": " + rowDisp);
          this.closePan(); return;
        }
        if (String(v).indexOf("track:") === 0) {
          var tLang = v.slice(6), trDisp = this.pl[this.pi][1] || "";
          this.extDubRev = (this.extDubRev || 0) + 1;
          setTitleAudioPref(this.x.id, tLang ? ("native:" + tLang) : "orig");
          if (srcKind(this.x.id) === "catalog") { setOpt("catalogExtAudio", ""); setOpt("catalogNativeAudio", tLang); }
          if (this.extDub) { this.preferredNativeAudio = tLang; var k2 = this.now(); this.save(); this.extDub = null; this.audioOffsetMs = 0; this.keepAt = k2; this.closePan(); post({ type: "tvStop" }); this.tries = 0; this.open(); return; }
          this.audioAutoRequested = true; this.preferredNativeAudio = tLang;
          if (srcKind(this.x.id) === "anime" && tLang) {
            if (/^ja|^jpn/i.test(tLang)) { this.userSubPick = false; this.subtitles(); }
            else { this.userSubPick = false; this.subs = []; this.label = ""; this.clearHardsub(); this.frame(); }
          }
          post({ type: "tvAudio", language: tLang });
          if (trDisp) toast(T("Audio") + ": " + trDisp);
          this.closePan(); return;
        }
        if (this.pl[this.pi][3]) { toast("Este episodio no tiene doblaje"); return; }
        if (v !== this.lang || this.extDub) { this.save(); this.extDubRev = (this.extDubRev || 0) + 1; setTitleAudioPref(this.x.id, "orig"); this.extDub = null; this.audioOffsetMs = 0; this.back0 = this.lang; this.keepAt = this.now(); this.lang = v; setOpt("audio", v); this.closePan(); post({ type: "tvStop" }); this.tries = 0; this.open(); return; }
      } else if (k === "q") {
        if (v === "fit" || v === "vout") {
          if (v === "fit") {
            // Ajustar keeps the whole picture, Rellenar crops the black bars away, Estirar fills the screen exactly
            var fits = ["contain", "cover", "fill"], nf = fits[(fits.indexOf(opt("fit", "contain")) + 1) % fits.length];
            setOpt("fit", nf); post({ type: "tvFit", mode: nf });
            toast(T("Formato de imagen") + ": " + fitName(nf));
          } else {
            // projectors such as the HY300 show no picture on the direct (overlay) output: Compatibilidad draws the video in the app layer
            var cvo = info.videoOut || "auto", nvo = cvo === "auto" ? "compat" : cvo === "direct" ? "auto" : "direct";
            info.videoOut = nvo; post({ type: "tvVideoOut", mode: nvo });
            toast(T("Salida de vídeo") + ": " + voutName());
          }
          var fqi = this.pi; this.panel("q"); this.pi = fqi; this.drawPan(); return;
        }
        if (v === "rate") {
          var rates = [0.75, 1, 1.25, 1.5], ri = (rates.indexOf(this.rate) + 1) % rates.length;
          this.rate = rates[ri];
          post({ type: "tvRate", rate: this.rate });
          toast(T("Velocidad") + ": " + this.rate + "x");
          var qi = this.pi; this.panel("q"); this.pi = qi; this.drawPan(); return;
        }
        if (v === "qauto") {
          this.selQuality = 0; setOpt("q", 0);
          post({ type: "tvQuality", height: 0, groupIndex: -1, trackIndex: -1 });
          toast(T("Calidad") + ": " + T("Automática"));
        } else if (String(v).indexOf("vt:") === 0) {
          var vp = String(v).split(":"), vh0 = +vp[1], vgi = +vp[2], vti = +vp[3];
          this.selQuality = vh0; setOpt("q", vh0);
          post({ type: "tvQuality", height: vh0, groupIndex: vgi, trackIndex: vti });
          toast(T("Calidad") + ": " + (vh0 >= 2000 ? "4K UHD" : vh0 + "p"));
        } else {
          this.selQuality = +v || 0; setOpt("q", this.selQuality);
          post({ type: "tvQuality", height: this.selQuality, groupIndex: -1, trackIndex: -1 });
          toast(T("Calidad") + ": " + (this.selQuality ? (this.selQuality >= 2000 ? "4K UHD" : this.selQuality + "p") : T("Automática")));
        }
      } else if (v !== this.ep) { this.save(); this.extDubRev = (this.extDubRev || 0) + 1; this.extDub = null; this.audioOffsetMs = 0; this.hdVideoUrl = ""; this.hdVideoDuration = 0; this.hdSubtitles = []; this.curSeason = 0; this.curEpNum = 0; this._probedEp = null; this._extAutoTried = null; this.esDubSources = {}; this._esSyncPromises = {}; this.pick0 = null; this.v4kLogged = false; this.adCache = null; this.ep = v; post({ type: "tvStop" }); this.draw(); this.bk = ""; this.closePan(); this.open(); return; }
      this.closePan();
    },
    closePan: function () { if (this.panPaused) { this.panPaused = false; this.paused = false; post({ type: "tvPause", on: false }); } this.allSubs = false; this.pan = null; this.el.classList.remove("epw-open"); this.q(".pan").className = "pan"; this.q(".epw").className = "epw"; this.ui(true); },
    tap: function (t, e) {
      if (this.dead) { var action = t.closest(".err .bt"); if (action) { var act = action.getAttribute("data-act"); if (act === "dns") this.enableDnsAndRetry(); else if (act === "retry" || action.classList.contains("retry")) this.retryFailed(); else pop(); } return true; } if (this.pan === "eps") { var w = t.closest(".ew"); if (!w) { this.closePan(); return true; } if (w._k === this.pi) this.pick(); else { this.pi = w._k; this.wheel(); } return true; } if (this.pan) { var p = at(t, "s"); if (p >= 0) { this.pi = p; this.drawPan(); this.pick(); } else if (!t.closest(".pan")) this.closePan(); return true; }
      if (t.closest(".nx")) { lib.mark(this.x.id, this.ep); this.next(); return true; } if (t.closest(".skp .au")) { this.toggleSkip(); return true; } if (t.closest(".skp")) { var vi0 = this.validRange(this.intro, this.d, false), vo0 = this.validRange(this.outro, this.d, true); if (this.sk === "outro" && vo0) { if (vo0.end < this.d - 15) this.jump(vo0.end); else if (this.max && this.ep < this.max) { lib.mark(this.x.id, this.ep); this.next(); } } else if (vi0) this.jump(vi0.end); return true; }
      if (this.vis) { var bs = t.closest(".bs"), l = bs ? [].slice.call(bs.querySelectorAll(".bt")).indexOf(t.closest(".bt")) : -1; if (l >= 0) { this.f = "bs"; this.bi = l; this.bl[l][2](); if (!this.pan) this.ui(true); return true; } var y = e.clientY / U, x = e.clientX / U; if (y > 800 && y < 920 && this.d) { this.f = "bar"; this.jump(clamp((x - 80) / 1760, 0, 1) * this.d); return true; } this.ui(false); return true; }
      this.f = "bar"; this.ui(true); return true;
    },
    back: function () { if (this.dead) return false; if (this.pan) { this.closePan(); return true; } if (this.vis) { this.ui(false); return true; } var t = Date.now(); if (t - (this.backAt || 0) > 2200) { this.backAt = t; toast("Pulsa Atrás otra vez para salir del episodio"); return true; } return false; },
    key: function (k, rep) {
      if (this.dead) {
        var btns = this.el.querySelectorAll(".err .bt");
        if (k === "left" || k === "right") { this.errorIndex = clamp((this.errorIndex || 0) + (k === "right" ? 1 : -1), 0, Math.max(0, btns.length - 1)); var idx = this.errorIndex; Array.prototype.forEach.call(btns, function (b, i) { b.classList.toggle("f", i === idx); }); }
        else if (k === "ok") { var curBtn = btns[this.errorIndex || 0], act = curBtn && curBtn.getAttribute("data-act"); if (act === "dns") this.enableDnsAndRetry(); else if (act === "retry") this.retryFailed(); else pop(); }
        else if (k === "back") { pop(); }
        return true;
      }
      if (this.seeking && k === "ok") { this.commit(); return true; }
      if (k === "play") { this.toggle(); return true; } if (k === "ff") { this.scrub(1, rep + 6); return true; } if (k === "rw") { this.scrub(-1, rep + 6); return true; } if (k === "next") { this.next(); return true; }
      if (this.pan) { if (k === "up" || k === "down") { this.pi = clamp(this.pi + (k === "up" ? -1 : 1), 0, this.pl.length - 1); this.drawPan(); } else if (k === "ok") this.pick(); else if (k === "left" || (k === "right" && this.pan === "eps")) this.closePan(); return true; }
      if (k === "ok" && this.nextAt) { lib.mark(this.x.id, this.ep); this.next(); return true; } if (k === "ok" && this.sk && (!this.vis || this.f === "bar")) { var vi1 = this.validRange(this.intro, this.d, false), vo1 = this.validRange(this.outro, this.d, true); if (this.sk === "outro" && vo1) { if (vo1.end < this.d - 15) this.jump(vo1.end); else if (this.max && this.ep < this.max) { lib.mark(this.x.id, this.ep); this.next(); } } else if (vi1) this.jump(vi1.end); return true; }
      if (!this.vis && k === "up") { this.jump(this.now() + 85); toast("+85 s"); return true; }
      if (!this.vis) { if (k === "ok") this.toggle(); else if (k === "left" || k === "right") { this.f = "bar"; this.scrub(k === "left" ? -1 : 1, rep); } else if (k === "down") { this.f = "bs"; this.bi = 1; this.bk = ""; this.ui(true); } else { this.f = "bar"; this.ui(true); } return true; }
      if (this.f === "bar") { if (k === "left" || k === "right") this.scrub(k === "left" ? -1 : 1, rep); else if (k === "ok") this.toggle(); else if (k === "down") { this.f = "bs"; this.bi = 1; this.ui(true); } else if (k === "up") this.ui(false); return true; }
      if (k === "left" || k === "right") { this.bi = clamp(this.bi + (k === "left" ? -1 : 1), 0, this.bl.length - 1); this.ui(true); } else if (k === "up") { this.f = "bar"; this.ui(true); } else if (k === "ok") { this.bl[this.bi][2](); if (!this.pan) this.ui(true); } return true;
    },
    drop: function () { this.n = -1; clearTimeout(this.loadGuard); clearTimeout(this.extProbeT); clearTimeout(this.h); clearTimeout(this.st0); clearTimeout(this.pzT); clearTimeout(this.ft); clearInterval(this.loop); if (this.captionTask) this.captionTask.cancel(); this.clearHardsub(); this.releaseTimeline(); sfxResume(); },
  };

  /* ---------- the pause screen ----------
     A few seconds after a pause the picture dims and the episode steps forward: the show's logo, the episode, a few
     lines of story and the cast as round portraits with their names (characters with their Japanese voices).
     Any key brings the controls back; Play/OK resumes. One AniList request per show, cached a week. */
  var PZ = { cast: ["Reparto", "Cast", "キャスト", "Elenco", "Distribution", "Cast", "Besetzung"], paused: ["En pausa", "Paused", "一時停止中", "Pausado", "En pause", "In pausa", "Pausiert"] };
  function PZt(k) { var r = PZ[k], i = LANGS.indexOf(lang); return r[i] || r[1]; }
  (function () {
    var pt = Player.prototype.toggle, pk = Player.prototype.key;
    Player.prototype.toggle = function () {
      pt.call(this); var me = this; clearTimeout(this.pzT);
      if (this.paused) this.pzT = setTimeout(function () { if (cur === me && me.paused) me.pauseScreen(true); }, 4500); else this.pauseScreen(false);
    };
    Player.prototype.key = function (k, r) {
      if (this.pz) { this.pauseScreen(false); if (k !== "ok" && k !== "play") { this.ui(true); return true; } }
      return pk.call(this, k, r);
    };
    Player.prototype.pauseScreen = function (on) {
      var me = this, x = this.x;
      if (!on) { if (this.pz) { var o = this.pz; this.pz = null; this.el.classList.remove("pz-on"); o.classList.remove("on"); setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 300); } return; }
      if (this.pz) return;
      var hd = this.el.querySelector(".hd span"), epTitle = hd ? hd.textContent : T("Episodio") + " " + this.ep;
      var o = this.pz = el("pz", '<div class="pz-in"><p class="pz-k">' + E(PZt("paused")) + '</p><div class="pz-t"><h1>' + E(nameOf(x)) + '</h1></div><h2>' + E(epTitle) + '</h2><p class="pz-s"></p><div class="pz-c"></div></div>');
      this.el.appendChild(o); this.el.classList.add("pz-on"); if (this.ui) this.ui(false); setTimeout(function () { o.classList.add("on"); }, 20);
      art(x).then(function (a) { if (me.pz !== o || !a.l) return; logo(size(a.l, 600), function (im) { var h = o.querySelector(".pz-t h1"); if (h && me.pz === o) { im.alt = nameOf(x); h.parentNode.replaceChild(im, h); } }); });
      syn(x).then(function (t) { if (me.pz === o) o.querySelector(".pz-s").textContent = t || ""; });
      if (!/^\d+$/.test(String(x.id))) return;
      al("query($id:Int){Media(id:$id){characters(sort:[ROLE,RELEVANCE,ID],perPage:10){edges{role node{name{full} image{large}} voiceActors(language:JAPANESE){name{full}}}}}}", { id: +x.id }, "pzcast:" + x.id, 7 * 864e5).then(function (d) {
        if (me.pz !== o) return; var es = (d.Media && d.Media.characters && d.Media.characters.edges || []).filter(function (e) { return e.node && e.node.image && !/default\.jpg/.test(e.node.image.large); }).slice(0, 8);
        if (!es.length) return;
        o.querySelector(".pz-c").innerHTML = '<p class="pz-l">' + E(PZt("cast")) + '</p><div class="pz-r">' + es.map(function (e) { var va = e.voiceActors && e.voiceActors[0]; return '<div class="pz-p"><img src="' + E(e.node.image.large) + '" alt="" decoding="async"><b>' + E(e.node.name.full) + "</b>" + (va ? "<span>" + E(va.name.full) + "</span>" : "") + "</div>"; }).join("") + "</div>";
      }, function () {});
    };
  })();

  /* ---------- AniList account: sign in on the TV itself, bring the list and progress, keep progress in sync ----------
     Same client and authorization-code grant as the phone; the secret stays on the server. The authorize page opens in a native window over the app
     (TVs rarely have a browser); its redirect comes back through window.__appAniListCallback. */
  var ALW = {
    tab: ["AniList", "AniList", "AniList", "AniList", "AniList", "AniList", "AniList"],
    connect: ["Conectar AniList", "Connect AniList", "AniList と連携", "Conectar AniList", "Connecter AniList", "Collega AniList", "AniList verbinden"],
    title: ["Tu AniList, en la tele", "Your AniList, on the big screen", "AniList をテレビで", "Seu AniList na TV", "Votre AniList sur la TV", "Il tuo AniList in TV", "Dein AniList auf dem Fernseher"],
    lead: ["Inicia sesión y trae tu lista, los episodios que ya viste y lo que estás viendo. Cada episodio que termines se guarda en AniList.", "Sign in to bring your list, the episodes you have seen and what you are watching. Every episode you finish is saved to AniList.", "ログインするとリスト・視聴済みエピソード・視聴中の作品を取り込みます。見終えたエピソードは AniList に保存されます。", "Entre para trazer sua lista, os episódios vistos e o que está assistindo. Cada episódio concluído é salvo no AniList.", "Connectez-vous pour récupérer votre liste, vos épisodes vus et vos séries en cours. Chaque épisode terminé est enregistré sur AniList.", "Accedi per portare la lista, gli episodi visti e ciò che stai guardando. Ogni episodio finito viene salvato su AniList.", "Melde dich an, um deine Liste, gesehene Folgen und laufende Serien zu übernehmen. Jede beendete Folge wird auf AniList gespeichert."],
    hint: ["Se abre la página de AniList: escribe tu correo y contraseña con el mando o un teclado. BACK la cierra.", "AniList's page opens: type your email and password with the remote or a keyboard. BACK closes it.", "AniList のページが開きます。リモコンかキーボードでメールとパスワードを入力。BACK で閉じます。", "A página do AniList abre: digite e-mail e senha com o controle ou um teclado. BACK fecha.", "La page AniList s’ouvre : saisissez e-mail et mot de passe avec la télécommande ou un clavier. RETOUR la ferme.", "Si apre la pagina di AniList: inserisci email e password con il telecomando o una tastiera. BACK la chiude.", "Die AniList-Seite öffnet sich: E-Mail und Passwort mit Fernbedienung oder Tastatur eingeben. ZURÜCK schließt sie."],
    signin: ["Iniciar sesión en esta TV", "Sign in on this TV", "このテレビでログイン", "Entrar nesta TV", "Se connecter sur cette TV", "Accedi su questa TV", "Auf diesem Fernseher anmelden"],
    public: ["Usar una lista pública", "Use a public list", "公開リストを使う", "Usar uma lista pública", "Utiliser une liste publique", "Usa una lista pubblica", "Öffentliche Liste nutzen"],
    hello: ["Hola,", "Hi,", "こんにちは、", "Olá,", "Bonjour,", "Ciao,", "Hallo,"],
    linked: ["Tu cuenta está conectada a esta TV.", "Your account is connected to this TV.", "このテレビと連携しています。", "Sua conta está conectada a esta TV.", "Votre compte est connecté à cette TV.", "Il tuo account è collegato a questa TV.", "Dein Konto ist mit diesem Fernseher verbunden."],
    refresh: ["Actualizar desde AniList", "Refresh from AniList", "AniList から更新", "Atualizar do AniList", "Actualiser depuis AniList", "Aggiorna da AniList", "Von AniList aktualisieren"],
    syncOn: ["Sincronizar: activado", "Sync: on", "同期: オン", "Sincronizar: ativado", "Synchro : activée", "Sincronizza: attiva", "Synchronisieren: an"],
    syncOff: ["Sincronizar: desactivado", "Sync: off", "同期: オフ", "Sincronizar: desativado", "Synchro : désactivée", "Sincronizza: disattiva", "Synchronisieren: aus"],
    out: ["Desconectar", "Disconnect", "連携を解除", "Desconectar", "Déconnecter", "Scollega", "Trennen"],
    series: ["series en tu lista", "series in your list", "作品", "séries na sua lista", "séries dans votre liste", "serie nella tua lista", "Serien in deiner Liste"],
    watching: ["para seguir viendo", "to continue", "続きから", "para continuar", "à reprendre", "da continuare", "zum Weiterschauen"],
    opening: ["Abriendo AniList…", "Opening AniList…", "AniList を開いています…", "Abrindo o AniList…", "Ouverture d’AniList…", "Apertura di AniList…", "AniList wird geöffnet…"],
    reading: ["Trayendo tu lista y tu progreso…", "Bringing your list and progress…", "リストと進行状況を取り込み中…", "Trazendo sua lista e progresso…", "Récupération de votre liste…", "Recupero della lista e dei progressi…", "Liste und Fortschritt werden übernommen…"],
    ready: ["Listo: {n} series · {c} para seguir viendo.", "Done: {n} series · {c} to continue.", "完了: {n} 作品 · 続きから {c}", "Pronto: {n} séries · {c} para continuar.", "Terminé : {n} séries · {c} à reprendre.", "Fatto: {n} serie · {c} da continuare.", "Fertig: {n} Serien · {c} zum Weiterschauen."],
    closed: ["Inicio de sesión cerrado.", "Sign-in closed.", "ログインを閉じました。", "Login fechado.", "Connexion fermée.", "Accesso chiuso.", "Anmeldung geschlossen."],
    failed: ["No se pudo conectar con AniList.", "Could not reach AniList.", "AniList に接続できませんでした。", "Não foi possível acessar o AniList.", "Impossible de joindre AniList.", "Impossibile raggiungere AniList.", "AniList ist nicht erreichbar."],
    empty: ["Tu lista de AniList está vacía.", "Your AniList list is empty.", "AniList のリストは空です。", "Sua lista do AniList está vazia.", "Votre liste AniList est vide.", "La tua lista AniList è vuota.", "Deine AniList-Liste ist leer."],
    saved: ["Guardado en AniList", "Saved to AniList", "AniList に保存しました", "Salvo no AniList", "Enregistré sur AniList", "Salvato su AniList", "Auf AniList gespeichert"]
  };
  function AW(k, v) { var r = ALW[k] || [k], s = r[LANGS.indexOf(lang)] || r[1] || r[0]; for (var x in v || {}) s = s.replace("{" + x + "}", v[x]); return s; }
  var AL = {
    client: "58230", redirect: "com.reotaku.app://anilist-callback", busy: false, msg: "",
    token: function () { var s = store.get("alToken", null); return s && s.exp > Date.now() ? s.t : null; },
    me: function () { return AL.token() ? store.get("alViewer", null) : null; },
    sync: function () { return !!store.get("alSync", false); },
    changed: function () { rail.lg = ""; drawRail(); if (cur && cur.alChanged) cur.alChanged(); },
    gql: function (q, vars) {
      var t = AL.token(); if (!t) return Promise.reject(new Error(AW("failed")));
      return json("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: "Bearer " + t }, body: JSON.stringify({ query: q, variables: vars || {} }) }, 20000)
        .then(function (r) { if (!r || r.errors || !r.data) throw new Error(AW("failed")); return r.data; }, function (e) { if (e && (e.message === "401" || e.message === "400") && !AL.me()) { store.set("alToken", null); store.set("alViewer", null); store.set("alSync", false); } else if (e && e.message === "401") { store.set("alToken", null); store.set("alViewer", null); } throw new Error(AW("failed")); });
    },
    begin: function () {
      var st = crypto.randomUUID();
      try { localStorage.setItem("reotaku:anilist-pending", JSON.stringify({ state: st, at: Date.now() })); } catch (e) {}
      var url = "https://anilist.co/api/v2/oauth/authorize?client_id=" + AL.client + "&response_type=code&redirect_uri=" + encodeURIComponent(AL.redirect) + "&state=" + st;
      AL.msg = AW("opening"); AL.changed();
      if (native) post({ type: "tvSignIn", url: url }); else window.open(url, "_blank");
    },
    out: function () { store.set("alToken", null); store.set("alViewer", null); store.set("alSync", false); AL.msg = ""; AL.changed(); },
    /* the account's whole anime list → My list, watched episodes, Continue watching */
    pull: function () {
      if (AL.busy || !AL.token()) return; AL.busy = true; AL.msg = AW("reading"); AL.changed();
      var me = AL.me(), entries = [];
      var who = me ? Promise.resolve(me) : AL.gql("query{Viewer{id name avatar{medium} bannerImage}}").then(function (d) { var v = { id: d.Viewer.id, name: d.Viewer.name, avatar: d.Viewer.avatar && d.Viewer.avatar.medium, banner: d.Viewer.bannerImage }; store.set("alViewer", v); return v; });
      function chunk(v, c) {
        return AL.gql("query($u:Int,$c:Int){MediaListCollection(userId:$u,type:ANIME,chunk:$c,perChunk:500){hasNextChunk lists{entries{status progress updatedAt media{" + F + "}}}}}", { u: v.id, c: c }).then(function (d) {
          var col = d.MediaListCollection; if (!col) return;
          (col.lists || []).forEach(function (l) { (l.entries || []).forEach(function (e) { if (e.media && e.media.id) entries.push(e); }); });
          if (col.hasNextChunk && c < 40) return chunk(v, c + 1);
        });
      }
      return who.then(function (v) { return chunk(v, 1); }).then(function () {
        if (!entries.length) { AL.msg = AW("empty"); return; }
        var list = lib.all(), seen = store.get("seen", {}), hist = lib.hist(), had = {}, add = [], n = 0, map = { CURRENT: "watching", REPEATING: "watching", PLANNING: "planning", COMPLETED: "completed", PAUSED: "paused", DROPPED: "dropped" };
        hist.forEach(function (h) { had[h.id] = 1; });
        entries.forEach(function (e) {
          var m = e.media, id = m.id, s = map[e.status]; if (!s) return; var x = item(m), p = Math.max(0, Math.min(10000, Math.floor(+e.progress || 0)));
          list[id] = { id: id, title: nameOf(x), poster: x.big || x.poster, genres: x.genres, format: x.format, year: x.year, eps: x.eps, score: x.score ? x.score / 10 : undefined, status: s, at: Date.now() }; n++;
          var a = seen[id] || []; for (var k = 1; k <= p; k++) if (a.indexOf(k) < 0) a.push(k); if (a.length) seen[id] = a;
          if (s === "watching" && p > 0 && (!m.episodes || p < m.episodes) && !had[id]) add.push({ id: id, title: nameOf(x), poster: x.poster, banner: x.banner, ep: p + 1, lang: opt("audio", "sub"), time: 0, duration: 0, at: (e.updatedAt || 0) * 1000 });
        });
        add.sort(function (a, b) { return b.at - a.at; });
        store.set("lib", list); store.set("seen", seen); if (add.length) store.set("history", hist.concat(add).slice(0, 80));
        store.set("alPulled", Date.now()); AL.msg = AW("ready", { n: n, c: add.length });
        var pics = Object.keys(list).map(function (k) { return list[k].poster; }).filter(Boolean); setTimeout(function () { importScene(pics, n, function () { go(5); }); }, 300);
      }).catch(function (e) { AL.msg = (e && e.message) || AW("failed"); }).then(function () { AL.busy = false; AL.changed(); });
    },
    // a finished episode / a list change goes to AniList while sync is on
    push: function (vars) { if (!AL.token() || !AL.sync()) return; AL.gql("mutation($m:Int,$p:Int,$s:MediaListStatus){SaveMediaListEntry(mediaId:$m,progress:$p,status:$s){id}}", vars).then(function () { if (vars.p) toast(AW("saved")); }, function () {}); }
  };
  window.__appAniListCallback = tvCo(function* (raw) {
    var m = /^com\.reotaku\.app:\/\/anilist-callback[^#?]*[#?](.*)$/.exec(raw || ""), q = {}, pend = null;
    if (!m) return; m[1].split("&").forEach(function (p) { var i = p.indexOf("="); if (i > 0) q[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, " ")); });
    try { pend = JSON.parse(localStorage.getItem("reotaku:anilist-pending") || "null"); } catch (e) {}
    if (!pend || q.state !== pend.state || Date.now() - pend.at > 15 * 60000) return;
    localStorage.removeItem("reotaku:anilist-pending");
    try {
      if (q.error) throw new Error("cancelled");
      var result = q.code ? yield json("https://your-project.supabase.co/functions/v1/anilist-auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: q.code }) }, 20000) : q;
      var exp = Math.min(Number(result.expires_in || 31536000), 31536000), token = result.access_token;
      if (!token || typeof token !== "string" || token.length > 16000 || !Number.isFinite(exp) || exp <= 0) throw new Error("invalid");
      var check = yield json("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ query: "query{Viewer{id name avatar{medium} bannerImage}}" }) }, 20000);
      if (!check.data || !check.data.Viewer || !check.data.Viewer.id) throw new Error("invalid");
      var v = check.data.Viewer;
      store.set("alToken", { t: token, exp: Date.now() + exp * 1000 }); store.set("alViewer", { id:v.id, name:v.name, avatar:v.avatar && v.avatar.medium, banner:v.bannerImage }); store.set("alSync", true);
      if (!(cur instanceof AniScreen)) go(7);
      AL.pull();
    } catch (e) { AL.msg = AW(q.error ? "closed" : "failed"); AL.changed(); }
  });
  (function () { // finished episodes and list changes follow the account
    var mark = lib.mark, set = lib.set;
    lib.mark = function (id, ep) { var before = lib.seen(id).slice(); mark(id, ep); if (!/^\d+$/.test(String(id)) || before.indexOf(ep) >= 0 || before.some(function (n) { return n > ep; })) return; var e = lib.get(id), total = e && e.eps; AL.push({ m: +id, p: ep, s: total && ep >= total ? "COMPLETED" : "CURRENT" }); };
    lib.set = function (x, s) { set(x, s); var st = { watching: "CURRENT", planning: "PLANNING", completed: "COMPLETED", paused: "PAUSED", dropped: "DROPPED" }[s]; if (st && /^\d+$/.test(String(x.id))) AL.push({ m: +x.id, s: st }); };
  })();

  function AniScreen() { this.i = 0; this.el = el("scr pf-hub", ""); this.draw(); boot(); }
  AniScreen.prototype = {
    acts: function () {
      var av = [T("Elige un avatar"), T("Personaliza tu perfil"), function () { push(new Avatars()); }];
      var malBtn = [T("Importar MyAnimeList"), store.get("malUser", "") ? "@" + store.get("malUser", "") : T("Usuario público o XML"), function () { push(new LibraryImport("maluser")); }];
      if (!AL.token()) return [
        [AW("signin"), "AniList OAuth", function () { AL.begin(); }],
        [AW("public"), T("Solo lectura sin contraseña"), function () { push(new LibraryImport("anilist")); }],
        malBtn,
        av
      ];
      return [
        [AW("refresh"), T("Sincronizar ahora"), function () { AL.pull(); }],
        malBtn,
        [AL.sync() ? AW("syncOn") : AW("syncOff"), AL.sync() ? T("Activa") : T("Pausada"), function () { store.set("alSync", !AL.sync()); }],
        av,
        [AW("out"), T("Cerrar cuenta"), function () { AL.out(); }]
      ];
    },
    draw: function () {
      var me = AL.me(), on = !!AL.token(), l = lib.all(), keys = Object.keys(l).filter(function (k) { return validLibId(k) && !isAdultId(k); }), n = keys.length, w = lib.hist().length, acts = this.acts(), i = this.i = clamp(this.i, 0, acts.length - 1), focus = this.act;
      var watching = 0, completed = 0, planned = 0;
      keys.forEach(function (k) { var st = l[k] && l[k].status; if (st === "watching") watching++; else if (st === "completed") completed++; else if (st === "planning") planned++; });
      var malU = store.get("malUser", "");
      var pic = (me && me.avatar) || store.get("avatar", ""), name = me ? me.name : (malU ? malU : T("Tu perfil")), state = on ? (me ? AW("linked") : AW("reading")) : T("Biblioteca local · AniList y MAL disponibles");
      this.el.innerHTML =
        '<div class="pf-left">' +
          '<div class="pf-id">' +
            (pic ? '<img class="pf-av" src="' + E(pic) + '" alt="">' : '<span class="pf-av pf-mk">' + svg("user") + "</span>") +
            '<div class="pf-id-tx"><span class="pf-kicker">RE:OTAKU</span><h1>' + E(name) + '</h1><p>' + E(state) + "</p></div>" +
          "</div>" +
          '<div class="pf-nums">' +
            '<div><strong>' + n + "</strong><span>" + E(T("En lista")) + "</span></div>" +
            '<div><strong>' + watching + "</strong><span>" + E(T("Viendo")) + "</span></div>" +
            '<div><strong>' + completed + "</strong><span>" + E(T("Completados")) + "</span></div>" +
            '<div><strong>' + planned + "</strong><span>" + E(T("Pendientes")) + "</span></div>" +
            '<div><strong>' + w + "</strong><span>" + E(T("Historial")) + "</span></div>" +
          "</div>" +
          '<div class="pf-meta-rows">' +
            '<div><span>AniList</span><b>' + E(on ? (AL.sync() ? T("Activa") : T("Pausada")) : T("Sin conectar")) + "</b></div>" +
            '<div><span>MyAnimeList</span><b>' + E(malU ? "@" + malU : T("Sin conectar")) + "</b></div>" +
          "</div>" +
          (AL.msg ? '<p class="pf-note" role="status">' + E(AL.msg) + "</p>" : "") +
        "</div>" +
        '<div class="pf-right"><div class="pf-subhead">' + E(T("Cuenta y sincronización")) + '</div><div class="pf-list">' +
          acts.map(function (a, k) {
            return '<div class="pf-row' + (focus && k === i ? " f" : "") + '" data-pf="' + k + '"><b>' + E(a[0]) + "</b><em>" + E(a[1]) + "</em></div>";
          }).join("") +
        "</div></div>";
    },
    alChanged: function () { this.draw(); },
    native: function (m) { if (m.type === "tvSignInClosed" && !AL.token()) { AL.msg = AW("closed"); this.draw(); } },
    show: function () { if (!AL.busy) AL.msg = ""; tint(""); backdrop("", true); this.focus(!inRail); if (AL.token() && !AL.me() && !AL.busy) AL.pull(); },
    focus: function (v) { this.act = v; this.draw(); },
    tap: function (t) { var r = t.closest ? t.closest(".pf-row") : null; if (!r) return false; this.i = +r.getAttribute("data-pf"); this.act = true; this.ok(); return true; },
    ok: function () { if (AL.busy) return; var a = this.acts()[this.i]; if (a) a[2](); this.draw(); },
    key: function (k) {
      var n = this.acts().length;
      if (k === "left") return isSideRail() ? false : true;
      if (k === "up") { if (!this.i) return isSideRail() ? true : false; this.i--; this.draw(); return true; }
      if (k === "down") { if (this.i < n - 1) { this.i++; this.draw(); } return true; }
      if (k === "ok" || k === "right") { this.ok(); return true; }
      return true;
    }
  };

  /* ---------- Sources & External Add-ons (Unified Obsidian Split-Screen) ---------- */
  function Sources() {
    this.i = 0; this.dnsOn = false; this.dnsState = "..."; this.addonCount = 0; this.cacheMb = "—";
    this.el = el("scr src-scr", '<div class="src-left"><div class="src-head"><span class="src-kicker">RE:OTAKU</span><h1>' + E(T("Fuentes")) + '</h1><p>' + E(T("Estado del motor y fuentes externas opcionales.")) + '</p></div><div class="src-hero"></div></div><div class="src-right"><div class="src-subhead"></div><div class="src-grid"></div></div>');
    this.draw();
    this.refresh();
    boot();
  }
  Sources.prototype = {
    refresh: function () {
      var me = this;
      json("/api/app/dns", { cache: "no-store" }, 8000).then(function (d) {
        if (me.gone) return;
        me.dnsOn = !!(d && d.enabled);
        me.dnsState = me.dnsOn ? T("Activo") : T("Desactivado");
        me.draw();
      }, function () { if (!me.gone) { me.dnsState = T("Desactivado"); me.draw(); } });
      json("/api/app/storage", { cache: "no-store" }, 8000).then(function (d) {
        if (me.gone || !d) return;
        me.cacheMb = ((d.cacheBytes || 0) / (1024 * 1024)).toFixed(1) + " MB";
        me.draw();
      }, function () {});
      if (native) {
        ext({ op: "addonList" }, 8000).then(function (l) {
          if (me.gone) return;
          me.addonCount = Array.isArray(l) ? l.length : 0;
          me.draw();
        }, function () {});
      }
    },
    cards: function () {
      var me = this;
      var adOn = !!opt("addons", false);
      var wasmOk = !!(window.TV_RUST && window.TV_RUST.ready);
      return [
        { val: adOn && this.addonCount > 0 ? (this.addonCount + " " + T("Activo")) : T("Ninguna activa"), cls: adOn && this.addonCount > 0 ? "ok" : "", title: T("Fuentes externas"), desc: adOn && this.addonCount > 0 ? (T("Fuentes externas activas:") + " " + this.addonCount) : T("Ninguna fuente externa activa. Puedes activar add-ons opcionales aquí."), go: function () { setOpt("addons", !adOn); adList = null; toast(T("Fuentes externas") + " · " + T(!adOn ? "Sí" : "No")); me.draw(); } },
        { val: this.dnsOn ? T("Activo") : T("Desactivado"), cls: this.dnsOn ? "ok" : "", title: T("DNS Anti-bloqueo"), desc: T("Opcional (apagado por defecto). Actívalo solo si tu ISP bloquea fuentes."), go: function () {
          var next = !me.dnsOn;
          json("/api/app/dns?enabled=" + (next ? "1" : "0"), { cache: "no-store" }, 8000).then(function (d) {
            me.dnsOn = !!(d && d.enabled);
            me.dnsState = me.dnsOn ? T("Activo") : T("Desactivado");
            toast(T("DNS Anti-bloqueo") + " · " + T(me.dnsOn ? "Sí" : "No"));
            me.draw();
          }, function () { toast(T("Error DNS")); });
        } },
        { val: this.cacheMb + " · " + T("Liberar"), cls: "", title: T("Limpiar caché en disco"), desc: T("Subtítulos con Rust WASM O(log n) y caché en disco:") + " " + this.cacheMb, go: function () {
          json("/api/app/clear-cache", { cache: "no-store" }, 8000).then(function () {
            me.cacheMb = "0.0 MB";
            toast("Caché borrada");
            me.draw();
          }, function () { toast("Caché borrada"); });
        } },
        { val: wasmOk ? "Rust WASM" : "JS", cls: wasmOk ? "ok" : "", title: T("Motor"), desc: (lite() ? T("Ligero") : "60 FPS") + " · " + T("Hardsubs") + ": " + T(hardsubOn() ? "Sí" : "No"), go: function () { go(6); } }
      ];
    },
    draw: function () {
      var me = this, cs = this.cards();
      this.i = clamp(this.i, 0, cs.length - 1);
      var adOn = !!opt("addons", false);
      var heroEl = this.el.querySelector(".src-hero");
      if (heroEl) {
        heroEl.innerHTML = '<div class="src-spec">' +
          '<div><span>' + E(T("Catálogo")) + '</span><b>RE:OTAKU TV</b></div>' +
          '<div><span>' + E(T("Motor")) + '</span><b>' + E((window.TV_RUST && window.TV_RUST.ready ? "Rust WASM" : "JS") + " · " + (lite() ? T("Ligero") : "60 FPS")) + '</b></div>' +
          '<div><span>' + E(T("Caché")) + '</span><b>' + E(this.cacheMb) + '</b></div>' +
        '</div>';
      }
      var subEl = this.el.querySelector(".src-subhead");
      if (subEl) subEl.textContent = adOn && this.addonCount > 0 ? (T("Fuentes externas activas:") + " " + this.addonCount) : T("Ninguna fuente externa activa");
      this.el.querySelector(".src-grid").innerHTML = cs.map(function (c, k) {
        return '<div class="src-card' + (me.act && k === me.i ? " f" : "") + '" data-sc="' + k + '"><div class="src-c-tx"><b>' + E(c.title) + "</b><span>" + E(c.desc) + '</span></div><span class="src-val ' + c.cls + '">' + E(c.val) + "</span></div>";
      }).join("");
    },
    show: function () { tint(""); backdrop("", true); this.focus(!inRail); },
    focus: function (v) { this.act = v; this.draw(); },
    tap: function (t) { var c = t.closest ? t.closest(".src-card") : null; if (!c) return false; this.i = +c.getAttribute("data-sc"); this.act = true; var item0 = this.cards()[this.i]; if (item0) item0.go(); return true; },
    key: function (k) {
      var n = this.cards().length;
      if (k === "left") return isSideRail() ? false : true;
      if (k === "up") { if (!this.i) return isSideRail() ? true : false; this.i--; this.draw(); return true; }
      if (k === "down") { if (this.i < n - 1) { this.i++; this.draw(); } return true; }
      if (k === "ok" || k === "right") { var c = this.cards()[this.i]; if (c) c.go(); return true; }
      return true;
    },
    drop: function () { this.gone = true; }
  };

  /* ---------- settings ---------- */
  function Settings() { var me = this; this.i = 0; this.category = "home"; this.el = el("scr", '<header class="settings-heading"><p>RE:OTAKU</p><h1></h1><span></span></header><div class="set"></div>'); this.draw(); boot(); }
  Settings.prototype = {
    rows: function () {
      var Y = function (v) { return v ? T("Sí") : T("No"); }, cyc = function (k, vals, d) { return function () { var i = vals.indexOf(opt(k, d)); setOpt(k, vals[(i + 1) % vals.length]); paintPerf(); }; };
      return [
        ["Idioma de la app", LANGN[LANGS.indexOf(lang)], function () { lang = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]; setOpt("ui", lang); if (lang === "vi") { setOpt("subLanguage", "vi"); setOpt("sub", ""); setOpt("audio", "sub"); } else if (opt("sub", "") !== "off") setOpt("sub", ""); keepHome(); drawRail(); }],
        ["Subtítulos", opt("sub", "") === "off" ? T("Desactivados") : subLangName(opt("subLanguage", lang)), cyc("sub", ["", "off"], "")],
        ["Tamaño de los subtítulos", [T("Pequeño"), T("Normal"), T("Grande"), T("Enorme")][opt("size", 1)], cyc("size", [0, 1, 2, 3], 1)],
        ["Fondo de los subtítulos", Y(opt("box", false)), cyc("box", [false, true], false)],
        ["Audio preferido", opt("audio", "sub") === "dub" ? T("Doblaje") : T("Subtitulado"), cyc("audio", ["sub", "dub"], "sub")],
        ["Calidad de vídeo", opt("q", 0) ? (opt("q", 0) >= 2000 ? "4K UHD (2160p)" : opt("q", 0) + "p") : T("Automática"), cyc("q", [0, 2160, 1080, 720, 480], 0)],
        ["Reproducir el siguiente episodio automáticamente", Y(opt("auto", true)), cyc("auto", [true, false], true)],
        ["Saltar la intro automáticamente", Y(opt("skip", false)), cyc("skip", [false, true], false)],
        ["Sonidos de la interfaz", opt("snd", true) ? ({ crisp: "Crisp", soft: "Soft", arcade: "Arcade" }[opt("sndStyle", "crisp")] || "Crisp") : T("No"), function () {
          var seq = [true, "soft", "arcade", false];
          var curV = !opt("snd", true) ? false : (opt("sndStyle", "crisp") === "crisp" ? true : opt("sndStyle", "crisp"));
          var nxt = seq[(seq.indexOf(curV) + 1) % seq.length];
          if (nxt === false) { setOpt("snd", false); }
          else { setOpt("snd", true); setOpt("sndStyle", nxt === true ? "crisp" : nxt); SX.bufs = null; sfx("ok"); }
        }],
        ["Zoom al enfocar", Y(opt("zoom", false)), cyc("zoom", [false, true], false)],
        ["Rendimiento", { auto: T("Automático"), lite: T("Ligero"), full: T("Completo") }[opt("perf", "auto")], cyc("perf", ["auto", "lite", "full"], "auto")],
        ["Borrar historial", lib.hist().length + "", function () {}],
        ["Versión", ((/RE-OTAKU-Android\/([0-9.]+)/.exec(navigator.userAgent) || [])[1] || window.TV_VERSION || "") + (window.TV_RUST && window.TV_RUST.ready ? " · Rust WASM" : "") + (lite() ? " · " + T("Ligero") : ""), function () {}]
      ];
    },
    draw: function () { var me = this, rows = this.r = this.rows2(); this.el.classList.add("settings-page"); this.el.classList.toggle("settings-subtitles", this.category === "subtitles"); this.el.querySelector(".set").classList.toggle("settings-menu", this.category === "home"); var catIds = ["appearance", "playback", "subtitles", "perf", "network", "general", "data"]; var list = this.el.querySelector(".set"), markup = rows.map(function (s, k) { return '<div class="s" data-c="' + (me.category === "home" ? (catIds[k] || "") : "") + '"><b>' + E(T(s[0])) + "</b><em>" + E(s[1]) + "</em></div>"; }).join(""); if (this.settingsMarkup !== markup) { list.innerHTML = markup; this.settingsMarkup = markup; } var focused = list.querySelector(".s.f"), target = me.act ? list.children[me.i] : null; if (focused && focused !== target) focused.classList.remove("f"); if (target && focused !== target) target.classList.add("f"); this.el.querySelector("h1").textContent = T(({home:"Ajustes",appearance:"Apariencia",playback:"Reproducción",subtitles:"Subtítulos",perf:"Rendimiento",network:"Red y Fuentes",general:"General",data:"Cuenta y Datos",setup:"Prepara tu tele"})[this.category] || "Ajustes");
      this.el.querySelector(".settings-heading span").textContent = T(this.category === "appearance" ? "Personaliza tu tele" : this.category === "perf" ? "Fluidez y baja memoria" : this.category === "network" ? "Fuentes y privacidad" : "Reproducción y preferencias");
      this.el.querySelector(".set").style.transform = "translate3d(0," + -Math.max(0, this.i - 4) * 9.6 + "rem,0)"; if (!classic() || this.category === "subtitles") { var activeRow = list.children[this.i]; if (activeRow) { if (activeRow.offsetTop < list.scrollTop) list.scrollTop = activeRow.offsetTop; else if (activeRow.offsetTop + activeRow.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = activeRow.offsetTop + activeRow.offsetHeight - list.clientHeight; } } else if (list.scrollTop) list.scrollTop = 0;
      if (classic()) { var sx = this.el.querySelector(".sx"); if (sx) sx.remove(); } else this.side();
      var pv = this.el.querySelector(".sprev"); if (this.category === "subtitles") { if (!pv) { var h = lib.hist()[0], pic = (h && (h.still || h.banner)) || "/tv/welcome-clover.jpg"; pv = el("sprev", '<div id="plv"><img src="' + E(pic) + '" alt=""><canvas class="sub-cv"></canvas><div class="sub top"><span>' + E(T("Un cartel en pantalla")) + '</span></div><div class="sub"><span>' + E(T("Así se verán tus subtítulos.")) + "</span></div></div><p>" + E(T("Vista previa")) + "</p>"); this.el.appendChild(pv); } this.refreshHardsub(); } else if (pv) pv.parentNode.removeChild(pv); },
    refreshHardsub: function () {
      var plv = this.el.querySelector("#plv");
      if (!plv) return;
      var on = hardsubOn();
      plv.classList.toggle("hs-on", on);
      var cv = plv.querySelector(".sub-cv");
      if (!cv) return;
      if (on) {
        cv._sig = "";
        paintHardsubCanvas(cv, [T("Así se verán tus subtítulos.")], [T("Un cartel en pantalla")], { w: 720, h: 405, vw: 16, vh: 9, uiOpen: false });
      } else {
        cv._sig = "";
        var ctx = cv._ctx || cv.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
      }
    },
    side: function () {
      var x = this.el.querySelector(".sx"); if (!x) { x = el("sx"); this.el.appendChild(x); } var c = this.category, me = AL.me(), av = (me && me.avatar) || store.get("avatar", "");
      if (c === "subtitles") { x.innerHTML = ""; x.className = "sx sub"; return; }
      if (c === "home") { var r = this.r[this.i] || [], dc = ["appearance", "playback", "subtitles", "perf", "network", "general", "data"][this.i] || "";
        x.className = "sx"; x.innerHTML = '<div class="sx-ic" data-c="' + dc + '"></div><h2>' + E(T(r[0] || "")) + "</h2><p>" + E(r[1] || "") + '</p><div class="sx-me">' + (av ? '<img src="' + E(av) + '" alt="">' : '<span class="mkc">' + (window.TV_MARK || "") + "</span>") + "<div><b>" + E(me ? me.name : T("Este televisor")) + "</b><span>" + E(me ? AW("linked") : T("AniList / MyAnimeList")) + "</span></div></div>"; return; }
      x.className = "sx"; x.innerHTML = '<div class="sx-ic" data-c="' + c + '"></div><h2>' + E(T(({ appearance: "Apariencia", playback: "Reproducción", perf: "Rendimiento", network: "Red y Fuentes", general: "General", data: "Cuenta y Datos" })[c] || "")) + "</h2><p>" + E((this.r[this.i] || [])[0] ? T(this.r[this.i][0]) + " · " + (this.r[this.i][1] || "") : "") + "</p>";
    },
    rows2: function () {
      var me = this;
      function cycle(key, values, fallback) {
        return function () { var index = values.indexOf(opt(key, fallback)); setOpt(key, values[(index + 1) % values.length]); paintAppearance(); };
      }
      if (this.category === "appearance") return [
        ["Volver", T("Ajustes"), function () { me.category = "home"; me.i = 0; }],
        ["Contenido en inicio", { all: T("Todo"), anime: T("Solo Anime"), cinema: T("Cine y Series") }[opt("contentMode", "all")] || T("Todo"), function () {
          var cm = ["all", "anime", "cinema"], nxt = cm[(cm.indexOf(opt("contentMode", "all")) + 1) % 3];
          setOpt("contentMode", nxt); keepHome();
        }],
        ["Diseño", { top: "Obsidian Cinema", side: T("Barra lateral"), classic: T("Clásico") }[layoutMode()], function () {
          var modes = ["top", "side", "classic"], nxt = modes[(modes.indexOf(layoutMode()) + 1) % 3];
          setOpt("layout", nxt); setOpt("classic", nxt === "classic"); applyLayout();
        }],
        ["Fondo", T(GROUNDS[opt("ground", "black")] || "Negro"), cycle("ground", Object.keys(GROUNDS), "black")],
        ["Tema", opt("theme", "cinema") === "cinema" ? T("Cine") : "OLED", cycle("theme", ["cinema", "oled"], "cinema")],
        ["Color de la app", T(COLORS[opt("accent", "app")][0]), cycle("accent", Object.keys(COLORS), "app")],
        ["Zoom al enfocar", opt("zoom", false) ? T("Sí") : T("No"), function () { setOpt("zoom", !opt("zoom", false)); paintPerf(); }]
      ];
      if (this.category === "perf") return [
        ["Volver", T("Ajustes"), function () { me.category = "home"; me.i = 3; }],
        ["Perfil de rendimiento", { auto: T("Automático"), lite: T("Ligero"), full: T("Completo") }[opt("perf", "auto")], function () { var modes = ["auto", "lite", "full"]; setOpt("perf", modes[(modes.indexOf(opt("perf", "auto")) + 1) % 3]); paintPerf(); }],
        ["Fondos dinámicos", opt("dynBg", true) ? T("Sí") : T("No"), function () { setOpt("dynBg", !opt("dynBg", true)); if (!opt("dynBg", true)) backdrop("", true); }],
        ["Precarga de películas", opt("prewarm", true) ? T("Sí") : T("No"), function () { setOpt("prewarm", !opt("prewarm", true)); }],
        ["Limpiar caché en disco", T("Liberar"), function () { json("/api/app/clear-cache", { cache: "no-store" }, 8000).then(function () { toast("Caché borrada"); }, function () { toast("Caché borrada"); }); }],
        ["Motor", (window.TV_RUST && window.TV_RUST.ready ? "Rust WASM" : "JS") + " · " + (lite() ? T("Ligero") : "60 FPS") + (info.mem ? " · " + Math.round(info.mem / 1024 * 10) / 10 + " GB" : ""), function () {}]
      ];
      if (this.category === "network") return [
        ["Volver", T("Ajustes"), function () { me.category = "home"; me.i = 4; }],
        ["Fuentes", T("Integradas activadas"), function () { go(8); }],
        ["Fuentes externas", opt("addons", false) ? T("Sí") : T("No"), function () { setOpt("addons", !opt("addons", false)); adList = null; toast(T("Fuentes externas") + " · " + T(opt("addons", false) ? "Sí" : "No")); }],
        ["Contenido 18+ (Aislado)", hentaiVerified ? T("Desbloqueado") : T("Bloqueado"), function () {
          if (hentaiVerified) { startExploreChip = "hentai:browse"; go(3); }
          else open18Gate(function (ok) { if (ok) { startExploreChip = "hentai:browse"; go(3); } });
        }]
      ];
      var categories = [
        ["appearance", "Apariencia", "Obsidian Cinema · Tema y color"],
        ["playback", "Reproducción", "4K · Calidad · Audio · Precarga"],
        ["subtitles", "Subtítulos", "Hardsubs · 12 idiomas · Vista previa"],
        ["perf", "Rendimiento", lite() ? "Ligero · Anti-lag activo" : "60 FPS · Anti-lag y caché"],
        ["network", "Red y Fuentes", "Fuentes integradas · Privacidad"],
        ["general", "General", "Idioma · Sonidos · Mando"],
        ["data", "Cuenta y Datos", AL.me() ? AL.me().name : "AniList · MyAnimeList · Historial"]
      ];
      if (this.category === "setup") {
        var defaults = this.rows();
        return [
          ["Reproducción", defaults[4][1], defaults[4][2]],
          ["Idioma de subtítulos", subLangName(opt("subLanguage", lang)), cycle("subLanguage", SUBLANGS, lang)],
          ["Color de la app", T(COLORS[opt("accent", "app")][0]), cycle("accent", Object.keys(COLORS), "app")],
          ["Rendimiento", defaults[10][1], defaults[10][2]],
          ["Traer mi biblioteca", "AniList / MyAnimeList", function () { push(new LibraryImport()); }],
          ["Empezar", T("Inicio"), function () { show(new TvWelcome("library")); }]
        ];
      }
      if (this.category === "home") return categories.map(function (entry) {
        return [entry[1], T(entry[2]), function () { me.category = entry[0]; me.i = 0; }];
      });
      var all = this.rows();
      all[11][2] = function () { if (me.sure) { store.set("history", []); me.sure = false; toast("Historial borrado"); } else { me.sure = true; toast("Pulsa otra vez para borrar"); } };
      var indexes = {playback:[4,5,6,7], subtitles:[1,2,3], general:[0,8], data:[11,12]};
      var rows = (indexes[this.category] || []).map(function (index) { return all[index]; });
      if (this.category === "general") rows.push(["Guía del mando", "D-pad · OK · Back", function () { push(new TvWelcome("remote", true)); }], ["Configurar mi TV", T("Preferencias"), function () { show(new Hello()); }]);
      if (this.category === "data") rows.push(["Limpiar caché", T("Disco"), function () { json("/api/app/clear-cache", { cache: "no-store" }, 8000).then(function () { toast("Caché borrada"); }, function () { toast("Caché borrada"); }); }]);
      if (this.category === "data") rows.unshift(["Avatar", T("Elige un avatar"), function () { push(new Avatars()); }]);
      if (this.category === "data") rows.unshift(["Traer mi biblioteca", "AniList / MyAnimeList", function () { push(new LibraryImport()); }]);
      if (this.category === "data") rows.unshift(["AniList y MyAnimeList", AL.me() ? AL.me().name : AW("connect"), function () { go(7); }]);
      if (this.category === "subtitles") rows.push(["Fuente de subtítulos", [T("Sans"), T("Informal"), T("Manuscrita"), T("Versalitas")][opt("sf", 0)], function () { setOpt("sf", (opt("sf", 0) + 1) % 4); paintPerf(); }], ["Color de subtítulos", [T("Blanco"), T("Amarillo"), T("Cian"), T("Verde")][opt("sc", 0)], function () { setOpt("sc", (opt("sc", 0) + 1) % 4); paintPerf(); }]);
      if (this.category === "subtitles") rows.push(["Grosor de subtítulos", [T("Normal"), T("Negrita"), T("Extra")][opt("sw", 1)], function () { setOpt("sw", (opt("sw", 1) + 1) % 3); paintPerf(); }], ["Altura de subtítulos", [T("Abajo"), T("Media"), T("Alta")][opt("sp", 0)], function () { setOpt("sp", (opt("sp", 0) + 1) % 3); paintPerf(); }]);
      if (this.category === "playback") {
        var catalogModes = ["", "esdub:latino", "esdub:castellano"];
        var catalogLabels = { "": T("Pista original"), "esdub:latino": "Español Latino", "esdub:castellano": T("Español (España)") };
        var catalogCur = opt("catalogExtAudio", "");
        rows.splice(1, 0, ["Idioma de doblaje", catalogLabels[catalogCur] || T("Pista original"), function () {
          var nxt = catalogModes[(catalogModes.indexOf(opt("catalogExtAudio", "")) + 1) % catalogModes.length];
          setOpt("catalogExtAudio", nxt);
        }]);
        var wmModes = ["off", "auto", "right", "left"], wmLabels = { auto: T("Auto"), right: T("Derecha"), left: T("Izquierda"), off: T("No") }, wmCur = opt("wmShield", "off");
        rows.push(["Precarga de películas", opt("prewarm", true) ? T("Sí") : T("No"), function () { setOpt("prewarm", !opt("prewarm", true)); }], ["Miniaturas al buscar", [T("No"), T("Auto"), T("Sí")][opt("thumbs", 2)], function () { setOpt("thumbs", (opt("thumbs", 2) + 1) % 3); }], ["Escudo de marca", wmLabels[wmCur] || T("No"), function () { setOpt("wmShield", wmModes[(wmModes.indexOf(opt("wmShield", "off")) + 1) % wmModes.length]); }], ["Stats HUD", opt("statsHud", false) ? T("Sí") : T("No"), function () { setOpt("statsHud", !opt("statsHud", false)); }]);
      }
      if (this.category === "subtitles") rows.splice(1, 0, ["Idioma de subtítulos", subLangName(opt("subLanguage", lang)), function () { var idx = Math.max(0, SUBLANGS.indexOf(opt("subLanguage", lang))); setOpt("subLanguage", SUBLANGS[(idx + 1) % SUBLANGS.length]); setOpt("sub", ""); paintPerf(); }], ["Hardsubs", hardsubOn() ? T("Sí") : T("No"), function () { setOpt("hardsub", !hardsubOn()); paintPerf(); }]);
      rows.unshift(["Volver", T("Ajustes"), function () { me.category = "home"; me.i = 0; }]);
      return rows;
    },
    back: function () { if (this.category === "setup") return true; if (this.category === "home") return false; this.category = "home"; this.i = 0; this.draw(); return true; },
    show: function () { tint(""); backdrop("", true); this.focus(!inRail); }, focus: function (v) { this.act = v; this.draw(); },
    tap: function (t) { var b = at(t, "s"); if (b >= 0) { this.act = true; this.i = b; this.r[b][2](); this.draw(); return true; } },
    key: function (k) {
      if (k === "left") { if (this.category === "home") return isSideRail() ? false : true; this.category = "home"; this.i = 0; this.draw(); return true; }
      if (k === "up" && !this.i) return isSideRail() ? true : false;
      if (k === "up" || k === "down") {
        this.sure = false;
        this.i = clamp(this.i + (k === "up" ? -1 : 1), 0, this.r.length - 1);
        this.draw(); return true;
      }
      if (k === "ok" || k === "right") { this.r[this.i][2](); this.draw(); return true; }
      return false;
    },
  };

  /* ---------- instant zero-latency PCM sound engine (pre-rendered buffers, <2 ms playback, 0 GC) ---------- */
  var SX = { c: null, bufs: null, style: "", t: 0 };
  function sfxBuild(ctx, style) {
    var sr = ctx.sampleRate || 44100;
    function synth(dur, fn) {
      var len = Math.max(64, Math.round(sr * dur)), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) { var t = i / sr, p = i / len; d[i] = fn(t, p, i); }
      return buf;
    }
    var soft = style === "soft", arc = style === "arcade";
    return {
      move: synth(0.022, function (t, p) {
        var env = Math.pow(1 - p, soft ? 4.5 : 6.2);
        var f = arc ? 1480 : soft ? 920 : 1850;
        var click = (Math.random() * 2 - 1) * Math.pow(1 - p, 14) * (soft ? 0.12 : 0.28);
        return (Math.sin(6.28318 * f * t) * (soft ? 0.16 : 0.22) + click) * env;
      }),
      tab: synth(0.036, function (t, p) {
        var env = Math.pow(1 - p, 4.2);
        var f = (arc ? 1120 : soft ? 680 : 1240) + p * 320;
        return Math.sin(6.28318 * f * t) * 0.22 * env;
      }),
      ok: synth(0.085, function (t, p) {
        var env1 = Math.pow(1 - p, 3.8);
        var env2 = t > 0.018 ? Math.pow(Math.max(0, 1 - (t - 0.018) / 0.067), 3.4) : 0;
        var f1 = arc ? 1046 : soft ? 784 : 1175, f2 = arc ? 1568 : soft ? 1175 : 1760;
        var click = (Math.random() * 2 - 1) * Math.pow(1 - p, 16) * (soft ? 0.1 : 0.24);
        return (Math.sin(6.28318 * f1 * t) * 0.2 * env1 + Math.sin(6.28318 * f2 * t) * 0.18 * env2 + click);
      }),
      back: synth(0.068, function (t, p) {
        var env = Math.pow(1 - p, 3.6);
        var f = (soft ? 740 : 960) * Math.pow(0.7, p);
        return Math.sin(6.28318 * f * t) * 0.2 * env;
      }),
      wall: synth(0.045, function (t, p) {
        var env = Math.pow(1 - p, 4.5);
        return Math.sin(6.28318 * (170 - p * 45) * t) * 0.22 * env;
      }),
      boot: synth(0.36, function (t, p) {
        var n1 = Math.sin(6.28318 * 523.25 * t) * Math.exp(-t * 9);
        var n2 = t > 0.07 ? Math.sin(6.28318 * 783.99 * (t - 0.07)) * Math.exp(-(t - 0.07) * 8) : 0;
        var n3 = t > 0.14 ? Math.sin(6.28318 * 1046.5 * (t - 0.14)) * Math.exp(-(t - 0.14) * 7) : 0;
        return (n1 + n2 + n3) * 0.12 * (1 - p * 0.3);
      })
    };
  }
  function sfxSuspend() {
    try {
      if (SX.c) {
        var oldCtx = SX.c;
        SX.c = null; SX.o = null; SX.bufs = null;
        if (typeof oldCtx.close === "function") {
          var cp = oldCtx.close();
          if (cp && cp.catch) cp.catch(function () {});
        }
      }
    } catch (e) {}
  }
  function sfxResume() {
    if (!opt("snd", true) || (cur instanceof Player) || root.classList.contains("playing")) return;
    try {
      if (SX.c && SX.c.state === "suspended") {
        var rp = SX.c.resume();
        if (rp && rp.then) rp.then(function () { if ((cur instanceof Player) || root.classList.contains("playing")) sfxSuspend(); }, function () {});
      }
    } catch (e) {}
  }
  function sfxWarm() {
    if (!opt("snd", true) || (cur instanceof Player) || root.classList.contains("playing")) return;
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    try {
      if (!SX.c) {
        SX.c = new A({ latencyHint: "interactive" });
        SX.o = SX.c.createGain();
        SX.o.gain.value = 0.65;
        SX.o.connect(SX.c.destination);
      }
      var st = opt("sndStyle", "crisp");
      if (!SX.bufs || SX.style !== st) { SX.style = st; SX.bufs = sfxBuild(SX.c, st); }
      if (SX.c.state === "suspended") {
        var wp = SX.c.resume();
        if (wp && wp.then) wp.then(function () { if ((cur instanceof Player) || root.classList.contains("playing")) sfxSuspend(); }, function () {});
      }
    } catch (e) {}
  }
  function sfx(n) {
    if (!opt("snd", true) || (cur instanceof Player) || root.classList.contains("playing")) return;
    var at0 = Date.now();
    if (n === "move" && at0 - SX.t < 24) return;
    SX.t = at0;
    try {
      sfxWarm();
      var buf = SX.bufs && (SX.bufs[n] || SX.bufs.move);
      if (SX.c && buf && SX.c.state !== "closed") {
        var src = SX.c.createBufferSource();
        src.buffer = buf;
        src.connect(SX.o);
        src.start(0);
        return;
      }
    } catch (e) {}
    if (native && n !== "boot") post({ type: "tvSfx", kind: n });
  }
  setTimeout(sfxWarm, 80);

  /* ---------- first run (12 languages) ---------- */
  var HI = [
    "Elige tu idioma", "Choose your language", "言語を選択", "Escolha seu idioma", "Choisissez votre langue", "Scegli la lingua", "Wähle deine Sprache",
    "언어를 선택하세요", "Dilinizi seçin", "अपनी भाषा चुनें", "Chọn ngôn ngữ của bạn", "选择语言"
  ];
  var HS = [
    "La app y los subtítulos usarán este idioma. Puedes cambiarlo en Ajustes.",
    "The app and its subtitles will use this language. You can change it in Settings.",
    "アプリと字幕はこの言語になります。設定で変更できます。",
    "O app e as legendas usarão este idioma. Você pode mudar nos Ajustes.",
    "L’app et les sous-titres utiliseront cette langue. Modifiable dans les réglages.",
    "L’app e i sottotitoli useranno questa lingua. Puoi cambiarla nelle impostazioni.",
    "App und Untertitel verwenden diese Sprache. In den Einstellungen änderbar.",
    "앱과 자막에 이 언어가 사용됩니다. 설정에서 언제든 변경할 수 있습니다.",
    "Uygulama ve altyazılar bu dili kullanacak. Ayarlar'dan değiştirebilirsiniz.",
    "ऐप और उपशीर्षक इस भाषा का उपयोग करेंगे। आप इसे सेटिंग्स में बदल सकते हैं।",
    "Ứng dụng và phụ đề tự động sẽ dùng Tiếng Việt. Bạn có thể đổi trong Cài đặt.",
    "应用和字幕将使用此语言。您随时可以在设置中更改。"
  ];
  function Hello() { this.i = Math.max(0, LANGS.indexOf(LANGS.indexOf(sys) < 0 ? "en" : sys)); this.el = el("scr hello", '<div class="wall"></div><div class="hv"></div><div class="hc"><div class="mk">' + (window.TV_MARK || "") + '</div><h1></h1><p></p><div class="hl"></div></div>'); this.draw(); var me = this; al("query{Page(perPage:28){media(type:ANIME,isAdult:false,sort:TRENDING_DESC){id coverImage{large}}}}", {}, "wall", 864e5).then(function (d) { me.el.querySelector(".wall").innerHTML = d.Page.media.map(function (m) { return '<img src="' + E(m.coverImage.large) + '" decoding="async">'; }).join(""); boot(); }, boot); }
  Hello.prototype = {
    draw: function () { var me = this; this.el.querySelector("h1").textContent = HI[this.i] || HI[1]; this.el.querySelector("p").textContent = HS[this.i] || HS[1]; this.el.querySelector(".hl").innerHTML = LANGN.map(function (n, k) { return '<span class="bt' + (k === me.i ? " f" : "") + '">' + E(n) + "</span>"; }).join(""); },
    done: function () { lang = LANGS[this.i]; setOpt("ui", lang); setOpt("subLanguage", lang); setOpt("sub", ""); if (lang === "vi") setOpt("audio", "sub"); keepHome(); show(new TvWelcome("device")); },
    show: function () { rail.style.display = "none"; backdrop("", true); }, focus: function () {}, back: function () { return false; },
    tap: function (t) { var b = at(t, "bt"); if (b >= 0) { this.i = b; this.draw(); this.done(); return true; } },
    key: function (k) { if (k === "left" || k === "right" || k === "up" || k === "down") { this.i = clamp(this.i + (k === "left" ? -1 : k === "right" ? 1 : k === "up" ? -4 : 4), 0, LANGS.length - 1); this.draw(); } else if (k === "ok") this.done(); return true; },
  };
  // First-run scenes use only opacity/transform. Native video surfaces are never animated.
  /* ---------- first run, console style ----------
     Every step stands on a slow wall of the season's posters with a step bar on top. The device step reads the set
     itself (maker, model, screen, cores, memory, the remotes paired with it) and lists it line by line, then the
     profile it picked; the library step offers AniList and MyAnimeList with their own marks. */
  var MALMARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M8.273 7.247v8.423l-2.103-.003v-5.216l-2.03 2.404-1.989-2.458-.02 5.285H.001L0 7.247h2.203l1.865 2.545 2.015-2.546 2.19.001zm8.628 2.069l.025 6.335h-2.365l-.008-2.871h-2.8c.07.499.21 1.266.417 1.779.155.381.298.751.583 1.128l-1.705 1.125c-.349-.636-.622-1.337-.878-2.082a9.296 9.296 0 0 1-.507-2.179c-.085-.75-.097-1.471.107-2.212a3.908 3.908 0 0 1 1.161-1.866c.313-.293.749-.5 1.1-.687.351-.187.743-.264 1.107-.359a7.405 7.405 0 0 1 1.191-.183c.398-.034 1.107-.066 2.39-.028l.545 1.749H14.51c-.593.008-.878.001-1.341.209a2.236 2.236 0 0 0-1.278 1.92l2.663.033.038-1.81h2.309zm3.992-2.099v6.627l3.107.032-.43 1.775h-4.807V7.187l2.13.03z"/></svg>';
  var SW = {
    step: ["Paso", "Step", "ステップ", "Passo", "Étape", "Passo", "Schritt"],
    devT: ["Tu tele, a su ritmo", "Made for your TV", "あなたのテレビに合わせて", "Feito para a sua TV", "Fait pour votre télé", "Fatto per la tua TV", "Für deinen Fernseher gemacht"],
    devC: ["Hemos mirado tu equipo y ajustado la app a él.", "We looked at your set and tuned the app to it.", "お使いの機器に合わせてアプリを調整しました。", "Analisamos o seu aparelho e ajustamos o app.", "Nous avons analysé votre appareil et réglé l’app.", "Abbiamo analizzato il dispositivo e regolato l’app.", "Wir haben dein Gerät geprüft und die App darauf eingestellt."],
    scan: ["Detectando tu equipo…", "Detecting your set…", "機器を検出中…", "Detectando o aparelho…", "Détection de l’appareil…", "Rilevamento del dispositivo…", "Gerät wird erkannt…"],
    tv: ["Televisor", "TV", "テレビ", "TV", "Téléviseur", "TV", "Fernseher"],
    screen: ["Pantalla", "Screen", "画面", "Tela", "Écran", "Schermo", "Bildschirm"],
    chip: ["Procesador y memoria", "Processor and memory", "プロセッサとメモリ", "Processador e memória", "Processeur et mémoire", "Processore e memoria", "Prozessor und Speicher"],
    cores: ["núcleos", "cores", "コア", "núcleos", "cœurs", "core", "Kerne"],
    remote: ["Mando", "Remote", "リモコン", "Controle", "Télécommande", "Telecomando", "Fernbedienung"],
    anyRemote: ["Mando con cruceta", "D-pad remote", "十字キーのリモコン", "Controle com direcional", "Télécommande à croix", "Telecomando con frecce", "Fernbedienung mit Steuerkreuz"],
    profile: ["Perfil", "Profile", "プロファイル", "Perfil", "Profil", "Profilo", "Profil"],
    full: ["Completo · movimiento suave y efectos", "Full · smooth motion and effects", "フル · なめらかな動き", "Completo · movimento suave", "Complet · animations fluides", "Completo · movimento fluido", "Voll · flüssige Bewegung"],
    lite: ["Ligero · rápido en equipos modestos", "Lite · fast on modest sets", "ライト · 軽快に動作", "Leve · rápido em aparelhos simples", "Léger · rapide sur petits appareils", "Leggero · veloce su dispositivi modesti", "Leicht · schnell auf einfachen Geräten"],
    remT: ["El control está en tus manos", "You're in control", "操作はリモコンで", "O controle é seu", "Tout se fait à la télécommande", "Tutto con il telecomando", "Alles mit der Fernbedienung"],
    remC: ["Todo a un toque de tu mando.", "Everything within reach of your remote.", "すべてリモコンで操作できます。", "Tudo ao alcance do controle.", "Tout à portée de télécommande.", "Tutto a portata di telecomando.", "Alles in Reichweite deiner Fernbedienung."],
    libT: ["Trae tu biblioteca", "Bring your library", "ライブラリを取り込む", "Traga sua biblioteca", "Importez votre bibliothèque", "Porta la tua libreria", "Bring deine Bibliothek mit"],
    libC: ["Tu lista, los episodios vistos y lo que estás viendo, en un momento. También puedes hacerlo más tarde.", "Your list, watched episodes and what you're watching, in a moment. You can also do it later.", "リスト・視聴済み・視聴中をすぐに取り込めます。後でも可能です。", "Sua lista, episódios vistos e o que está assistindo, num instante. Ou depois.", "Votre liste, vos épisodes vus et en cours, en un instant. Ou plus tard.", "La tua lista, gli episodi visti e in corso, in un attimo. Anche dopo.", "Deine Liste, gesehene und laufende Folgen, sofort. Oder später."],
    alSub: ["Inicia sesión en esta TV o usa una lista pública", "Sign in on this TV or use a public list", "このテレビでログイン、または公開リスト", "Entre nesta TV ou use uma lista pública", "Connexion sur cette TV ou liste publique", "Accedi su questa TV o usa una lista pubblica", "Auf diesem Fernseher anmelden oder öffentliche Liste"],
    malSub: ["Exportación XML de tu lista", "Your list's XML export", "リストの XML エクスポート", "Exportação XML da sua lista", "Export XML de votre liste", "Esportazione XML della lista", "XML-Export deiner Liste"],
    later: ["Empezar a explorar", "Start exploring", "さっそく見る", "Começar a explorar", "Commencer", "Inizia a esplorare", "Los geht's"],
    next: ["Continuar", "Continue", "続ける", "Continuar", "Continuer", "Continua", "Weiter"],
    ready: ["Tu biblioteca está lista", "Your library is ready", "ライブラリの準備ができました", "Sua biblioteca está pronta", "Votre bibliothèque est prête", "La tua libreria è pronta", "Deine Bibliothek ist bereit"],
    series: ["series importadas", "series imported", "作品を取り込みました", "séries importadas", "séries importées", "serie importate", "Serien übernommen"],
    prefT: ["Cómo te gusta verlo", "How you like to watch", "視聴のスタイル", "Como você gosta de assistir", "Votre façon de regarder", "Come ti piace guardare", "Wie du schauen willst"],
    prefC: ["Puedes cambiarlo cuando quieras en Ajustes.", "You can change this any time in Settings.", "設定でいつでも変更できます。", "Dá para mudar quando quiser em Ajustes.", "Modifiable à tout moment dans les réglages.", "Puoi cambiarlo quando vuoi nelle impostazioni.", "Jederzeit in den Einstellungen änderbar."],
    audio: ["Audio", "Audio", "音声", "Áudio", "Audio", "Audio", "Audio"],
    sub: ["Japonés con subtítulos", "Japanese with subtitles", "日本語＋字幕", "Japonês com legendas", "Japonais sous-titré", "Giapponese sottotitolato", "Japanisch mit Untertiteln"],
    dub: ["Doblaje en inglés", "English dub", "英語吹替", "Dublagem em inglês", "VF anglaise", "Doppiaggio inglese", "Englische Synchro"],
    subs: ["Idioma de subtítulos", "Subtitle language", "字幕の言語", "Idioma das legendas", "Langue des sous-titres", "Lingua dei sottotitoli", "Untertitelsprache"],
    perf: ["Rendimiento", "Performance", "パフォーマンス", "Desempenho", "Performances", "Prestazioni", "Leistung"],
    auto: ["Automático", "Automatic", "自動", "Automático", "Automatique", "Automatico", "Automatisch"],
    liteo: ["Ligero", "Lite", "ライト", "Leve", "Léger", "Leggero", "Leicht"],
    fullo: ["Completo", "Full", "フル", "Completo", "Complet", "Completo", "Voll"],
    open: ["Ver mi lista", "Open my list", "マイリストを見る", "Ver minha lista", "Voir ma liste", "Apri la mia lista", "Meine Liste öffnen"]
  };
  function SWt(k) { var r = SW[k], i = LANGS.indexOf(lang); return (r && (r[i] || r[1])) || k; }
  (function (X) { for (var t in X) for (var k in X[t][1]) if (X[t][0][k] && X[t][0][k].length === 7) X[t][0][k] = X[t][0][k].concat(X[t][1][k]); })({ sw: [SW, {"step": ["단계", "Adım", "चरण", "Bước", "步骤"], "devT": ["내 TV에 맞춰", "Televizyonun için hazır", "आपके टीवी के लिए बना", "Dành cho TV của bạn", "为你的电视而调校"], "devC": ["기기를 확인하고 앱을 맞춰 두었어요.", "Cihazına baktık ve uygulamayı ona göre ayarladık.", "हमने आपका डिवाइस देखकर ऐप को उसके अनुसार सेट किया है।", "Chúng tôi đã kiểm tra thiết bị và tinh chỉnh ứng dụng cho phù hợp.", "我们已检测你的设备并为其优化了应用。"], "scan": ["기기를 확인하는 중…", "Cihazın algılanıyor…", "डिवाइस पहचाना जा रहा है…", "Đang nhận diện thiết bị…", "正在检测设备…"], "tv": ["TV", "Televizyon", "टीवी", "TV", "电视"], "screen": ["화면", "Ekran", "स्क्रीन", "Màn hình", "屏幕"], "chip": ["프로세서 및 메모리", "İşlemci ve bellek", "प्रोसेसर और मेमोरी", "Bộ xử lý và bộ nhớ", "处理器与内存"], "cores": ["코어", "çekirdek", "कोर", "nhân", "核"], "remote": ["리모컨", "Kumanda", "रिमोट", "Điều khiển", "遥控器"], "anyRemote": ["방향키 리모컨", "Yön tuşlu kumanda", "डी-पैड रिमोट", "Điều khiển có phím mũi tên", "方向键遥控器"], "profile": ["프로필", "Profil", "प्रोफ़ाइल", "Hồ sơ", "配置"], "full": ["전체 · 부드러운 움직임과 효과", "Tam · akıcı hareket ve efektler", "फ़ुल · स्मूद मोशन और इफ़ेक्ट", "Đầy đủ · chuyển động mượt và hiệu ứng", "完整 · 流畅动画与特效"], "lite": ["라이트 · 보급형 기기에서도 빠르게", "Hafif · basit cihazlarda hızlı", "लाइट · साधारण डिवाइस पर तेज़", "Nhẹ · nhanh trên thiết bị phổ thông", "轻量 · 普通设备也流畅"], "remT": ["리모컨 하나로 충분해요", "Kontrol sende", "कंट्रोल आपके हाथ में", "Mọi thứ trong tầm tay bạn", "一切尽在掌控"], "remC": ["모든 기능을 리모컨으로 사용할 수 있어요.", "Her şey kumandanın bir tuşunda.", "सब कुछ आपके रिमोट की पहुँच में।", "Mọi thứ chỉ cách một nút bấm trên điều khiển.", "所有操作都能用遥控器完成。"], "libT": ["라이브러리 가져오기", "Kütüphaneni getir", "अपनी लाइब्रेरी लाएँ", "Đưa thư viện của bạn vào", "导入你的片库"], "libC": ["목록, 시청한 에피소드, 보고 있는 작품을 바로 가져와요. 나중에 해도 됩니다.", "Listen, izlediğin bölümler ve izlemekte olduklarınla birlikte hemen gelir. Bunu daha sonra da yapabilirsin.", "आपकी लिस्ट, देखे गए एपिसोड और जो आप देख रहे हैं, सब पल भर में। आप इसे बाद में भी कर सकते हैं।", "Danh sách, các tập đã xem và phim đang xem sẽ có ngay. Bạn cũng có thể làm sau.", "你的列表、已看剧集和正在追的作品，马上就到。也可以稍后再导入。"], "alSub": ["이 TV에서 로그인하거나 공개 목록 사용", "Bu TV'de giriş yap veya herkese açık bir liste kullan", "इस टीवी पर साइन इन करें या पब्लिक लिस्ट इस्तेमाल करें", "Đăng nhập trên TV này hoặc dùng danh sách công khai", "在这台电视上登录或使用公开列表"], "malSub": ["목록 XML 내보내기 파일", "Listenin XML dışa aktarımı", "आपकी लिस्ट का XML एक्सपोर्ट", "Tệp XML xuất từ danh sách của bạn", "列表的 XML 导出文件"], "later": ["둘러보기 시작", "Keşfetmeye başla", "एक्सप्लोर करना शुरू करें", "Bắt đầu khám phá", "开始浏览"], "next": ["계속", "Devam", "जारी रखें", "Tiếp tục", "继续"], "ready": ["라이브러리가 준비됐어요", "Kütüphanen hazır", "आपकी लाइब्रेरी तैयार है", "Thư viện của bạn đã sẵn sàng", "你的片库已就绪"], "series": ["개 작품을 가져왔어요", "dizi aktarıldı", "सीरीज़ इम्पोर्ट हुईं", "bộ đã được nhập", "部作品已导入"], "prefT": ["시청 방식", "Nasıl izlemeyi seversin", "आप कैसे देखना पसंद करते हैं", "Cách bạn thích xem", "你的观看方式"], "prefC": ["설정에서 언제든 바꿀 수 있어요.", "Bunu istediğin zaman Ayarlar'dan değiştirebilirsin.", "आप इसे कभी भी सेटिंग्स में बदल सकते हैं।", "Bạn có thể đổi bất cứ lúc nào trong Cài đặt.", "你可以随时在设置中更改。"], "audio": ["오디오", "Ses", "ऑडियो", "Âm thanh", "音频"], "sub": ["일본어 + 자막", "Japonca, altyazılı", "जापानी, सबटाइटल के साथ", "Tiếng Nhật kèm phụ đề", "日语配字幕"], "dub": ["영어 더빙", "İngilizce dublaj", "अंग्रेज़ी डब", "Lồng tiếng Anh", "英语配音"], "subs": ["자막 언어", "Altyazı dili", "सबटाइटल भाषा", "Ngôn ngữ phụ đề", "字幕语言"], "perf": ["성능", "Performans", "परफ़ॉर्मेंस", "Hiệu năng", "性能"], "auto": ["자동", "Otomatik", "ऑटोमैटिक", "Tự động", "自动"], "liteo": ["라이트", "Hafif", "लाइट", "Nhẹ", "轻量"], "fullo": ["전체", "Tam", "फ़ुल", "Đầy đủ", "完整"], "open": ["내 목록 열기", "Listemi aç", "मेरी लिस्ट खोलें", "Mở danh sách của tôi", "打开我的列表"]}], alw: [ALW, {"tab": ["AniList", "AniList", "AniList", "AniList", "AniList"], "connect": ["AniList 연결", "AniList'i bağla", "AniList कनेक्ट करें", "Kết nối AniList", "连接 AniList"], "title": ["TV에서 만나는 내 AniList", "AniList'in büyük ekranda", "आपका AniList, बड़ी स्क्रीन पर", "AniList của bạn trên màn hình lớn", "在大屏幕上使用你的 AniList"], "lead": ["로그인해서 목록, 이미 본 에피소드, 보고 있는 작품을 가져오세요. 다 본 에피소드는 AniList에 저장됩니다.", "Listeni, izlediğin bölümleri ve izlemekte olduklarını getirmek için giriş yap. Bitirdiğin her bölüm AniList'e kaydedilir.", "अपनी लिस्ट, देखे गए एपिसोड और जो आप देख रहे हैं, लाने के लिए साइन इन करें। हर पूरा किया गया एपिसोड AniList में सेव होता है।", "Đăng nhập để đưa danh sách, các tập đã xem và phim đang xem vào. Mỗi tập bạn xem xong đều được lưu vào AniList.", "登录即可导入你的列表、已看剧集和正在追的作品。每看完一集都会保存到 AniList。"], "hint": ["AniList 페이지가 열립니다. 리모컨이나 키보드로 이메일과 비밀번호를 입력하세요. BACK으로 닫을 수 있어요.", "AniList sayfası açılır: e-postanı ve şifreni kumanda veya klavyeyle yaz. BACK sayfayı kapatır.", "AniList का पेज खुलेगा: रिमोट या कीबोर्ड से अपना ईमेल और पासवर्ड लिखें। BACK से यह बंद होता है।", "Trang AniList sẽ mở: nhập email và mật khẩu bằng điều khiển hoặc bàn phím. BACK để đóng.", "将打开 AniList 页面：用遥控器或键盘输入邮箱和密码。按 BACK 关闭。"], "signin": ["이 TV에서 로그인", "Bu TV'de giriş yap", "इस टीवी पर साइन इन करें", "Đăng nhập trên TV này", "在这台电视上登录"], "public": ["공개 목록 사용", "Herkese açık liste kullan", "पब्लिक लिस्ट इस्तेमाल करें", "Dùng danh sách công khai", "使用公开列表"], "hello": ["안녕하세요,", "Merhaba,", "नमस्ते,", "Xin chào,", "你好，"], "linked": ["계정이 이 TV에 연결되었어요.", "Hesabın bu TV'ye bağlandı.", "आपका अकाउंट इस टीवी से जुड़ा है।", "Tài khoản của bạn đã kết nối với TV này.", "你的账号已连接到这台电视。"], "refresh": ["AniList에서 새로고침", "AniList'ten yenile", "AniList से रीफ़्रेश करें", "Làm mới từ AniList", "从 AniList 刷新"], "syncOn": ["동기화: 켜짐", "Eşitleme: açık", "सिंक: चालू", "Đồng bộ: bật", "同步：开"], "syncOff": ["동기화: 꺼짐", "Eşitleme: kapalı", "सिंक: बंद", "Đồng bộ: tắt", "同步：关"], "out": ["연결 해제", "Bağlantıyı kes", "डिस्कनेक्ट करें", "Ngắt kết nối", "断开连接"], "series": ["개 작품이 목록에 있어요", "dizi listende", "सीरीज़ आपकी लिस्ट में", "bộ trong danh sách", "部作品在你的列表中"], "watching": ["개 이어 보기", "devam edilecek", "जारी रखने के लिए", "đang xem dở", "部待继续"], "opening": ["AniList 여는 중…", "AniList açılıyor…", "AniList खुल रहा है…", "Đang mở AniList…", "正在打开 AniList…"], "reading": ["목록과 진행 상황을 가져오는 중…", "Listen ve ilerlemen getiriliyor…", "आपकी लिस्ट और प्रोग्रेस लाई जा रही है…", "Đang tải danh sách và tiến độ…", "正在导入你的列表和进度…"], "ready": ["완료: {n}개 작품 · {c}개 이어 보기.", "Tamam: {n} dizi · {c} devam edilecek.", "हो गया: {n} सीरीज़ · {c} जारी रखने के लिए।", "Xong: {n} bộ · {c} đang xem dở.", "完成：{n} 部作品 · {c} 部待继续。"], "closed": ["로그인 창을 닫았어요.", "Giriş kapatıldı.", "साइन-इन बंद हुआ।", "Đã đóng đăng nhập.", "登录已关闭。"], "failed": ["AniList에 연결할 수 없어요.", "AniList'e bağlanılamadı.", "AniList से कनेक्ट नहीं हो सका।", "Không thể kết nối AniList.", "无法连接 AniList。"], "empty": ["AniList 목록이 비어 있어요.", "AniList listen boş.", "आपकी AniList लिस्ट खाली है।", "Danh sách AniList của bạn đang trống.", "你的 AniList 列表是空的。"], "saved": ["AniList에 저장됨", "AniList'e kaydedildi", "AniList में सेव हुआ", "Đã lưu vào AniList", "已保存到 AniList"]}], pz: [PZ, {"cast": ["출연진", "Oyuncular", "कलाकार", "Diễn viên", "演员"], "paused": ["일시정지됨", "Duraklatıldı", "रुका हुआ", "Đã tạm dừng", "已暂停"]}] }); // ko · tr · hi · vi · zh
  function wallOf(n) { var d = kept("home3", 7 * 864e5), xs = []; if (d && d.a) xs = d.a.media.concat(d.b ? d.b.media : []); if (xs.length < n) { var w = kept("wall", 7 * 864e5); if (w && w.Page) xs = xs.concat(w.Page.media); } xs = xs.filter(function (m) { return m.coverImage && m.coverImage.large; }); return xs.slice(0, n).map(function (m) { return m.coverImage.large; }); }
  function setupWall() { var xs = wallOf(lite() ? 12 : 18); if (xs.length < 9) return ""; return '<div class="su-wall" aria-hidden="true">' + [0, 1, 2].map(function (c) { return '<div class="c c' + c + '">' + xs.slice(c * 6, c * 6 + 6).map(function (u) { return '<img src="' + E(u) + '" alt="">'; }).join("") + "</div>"; }).join("") + "</div>"; }
  function TvWelcome(stage, revisit) {
    this.stage = stage; this.revisit = revisit; this.i = 0;
    this.el = el("scr tv-welcome su", ""); this.el.innerHTML = setupWall() + '<div class="su-veil"></div><div class="su-body"></div>'; this.body = this.el.querySelector(".su-body"); this.draw(); boot();
  }
  TvWelcome.prototype = {
    words: function (es, en) { return lang === "es" ? es : en; },
    deviceReady: function () { if (this.stage === "device") this.draw(); },
    acts: function () { return this.stage === "library" ? ["al", "mal", "later"] : ["next"]; },
    prefs: function () { return [
      ["audio", SWt("audio"), [["sub", SWt("sub")], ["dub", SWt("dub")]], "sub"],
      ["subLanguage", SWt("subs"), SUBLANGS.map(function (l, k) { return [l, SUBLANGN[k]]; }), lang],
      ["perf", SWt("perf"), [["auto", SWt("auto")], ["lite", SWt("liteo")], ["full", SWt("fullo")]], "auto"]
    ]; },
    draw: function () {
      var st = this.stage, n = { device: 1, remote: 2, prefs: 3, library: 4 }[st] || 1, me = this, html = "";
      var bar = '<div class="su-steps"><span>' + E(SWt("step")) + " " + n + " / 4</span><div>" + [1, 2, 3, 4].map(function (k) { return "<i" + (k < n ? ' class="done"' : k === n ? ' class="on"' : "") + "></i>"; }).join("") + "</div></div>";
      if (st === "device") {
        var known = !!info.mem, res = info.w ? (info.w >= 3800 ? "4K · " : info.w >= 1900 ? "Full HD · " : "HD · ") + info.w + " × " + info.h + (info.hz ? " · " + info.hz + " Hz" : "") : "—";
        var rows = known ? [["tv", SWt("tv"), [info.maker && !new RegExp(info.maker, "i").test(info.model) ? info.maker : "", info.model].join(" ").trim()], ["screen", SWt("screen"), res], ["chip", SWt("chip"), (info.cores || "?") + " " + SWt("cores") + " · " + Math.round(info.mem / 1024 * 10) / 10 + " GB RAM · Android " + (info.release || info.sdk)], ["remote", SWt("remote"), info.remotes && info.remotes.length ? info.remotes[0] : SWt("anyRemote")], ["profile", SWt("profile"), lite() ? SWt("lite") : SWt("full")]] : [];
        html = '<h1>' + E(SWt("devT")) + '</h1><p class="welcome-copy">' + E(known ? SWt("devC") : SWt("scan")) + "</p>" + (known ? '<div class="su-spec">' + rows.map(function (r, k) { return '<div class="su-row" style="animation-delay:' + (k * 140 + 80) + 'ms"><b>' + E(r[1]) + "</b><span>" + E(r[2]) + '</span><i aria-hidden="true">' + svg("check") + "</i></div>"; }).join("") + "</div>" : '<div class="su-scan"><i></i></div>');
      } else if (st === "remote") {
        html = "<h1>" + E(SWt("remT")) + '</h1><p class="welcome-copy">' + E(SWt("remC")) + '</p><div class="remote-guide"><div><b>↑ ↓ ← →</b><span>' + E(T("Explorar · buscar")) + '</span></div><div><b>OK</b><span>' + E(T("Seleccionar · controles del vídeo")) + '</span></div><div><b>← / →</b><span>' + E(T("Con controles abiertos: buscar en el vídeo")) + '</span></div><div><b>BACK</b><span>' + E(T("Cerrar · volver")) + "</span></div></div>";
      } else if (st === "prefs") {
        var P = this.prefs(), r = this.r || 0;
        html = "<h1>" + E(SWt("prefT")) + '</h1><p class="welcome-copy">' + E(SWt("prefC")) + '</p><div class="su-prefs">' + P.map(function (row, k) {
          var v = opt(row[0], row[3]), i = Math.max(0, row[2].map(function (o) { return o[0]; }).indexOf(v)), many = row[2].length > 3;
          return '<div class="su-pref' + (k === r ? " f" : "") + '"><b>' + E(row[1]) + '</b><div class="su-opts">' + (many ? '<span class="su-arr">‹</span><span class="su-opt on">' + E(row[2][i][1]) + '</span><span class="su-arr">›</span>' : row[2].map(function (o, j) { return '<span class="su-opt' + (j === i ? " on" : "") + '">' + E(o[1]) + "</span>"; }).join("")) + "</div></div>";
        }).join("") + "</div>";
      } else {
        html = "<h1>" + E(SWt("libT")) + '</h1><p class="welcome-copy">' + E(SWt("libC")) + '</p><div class="su-libs"><div class="su-lib' + (me.i === 0 ? " f" : "") + '"><span class="su-mk al"><img src="/tv/anilist.png" alt=""></span><b>AniList</b><small>' + E(SWt("alSub")) + '</small></div><div class="su-lib' + (me.i === 1 ? " f" : "") + '"><span class="su-mk mal">' + MALMARK + "</span><b>MyAnimeList</b><small>" + E(SWt("malSub")) + "</small></div></div>";
      }
      var acts = this.acts(), labels = { next: SWt("next"), later: SWt("later") };
      var btns = acts.filter(function (a) { return labels[a]; }).map(function (a) { var k = acts.indexOf(a); return '<button class="bt' + (k === me.i && (st !== "prefs" || (me.r || 0) === 3) ? " f" : "") + '" data-k="' + k + '">' + E(labels[a]) + "</button>"; }).join("");
      this.body.innerHTML = bar + '<div class="su-scene">' + html + '<div class="welcome-actions">' + btns + "</div></div>";
    },
    next: function () {
      var a = this.acts()[this.i];
      if (this.stage === "device") { this.stage = "remote"; this.i = 0; this.draw(); return; }
      if (this.stage === "prefs") { this.stage = "library"; this.i = 0; this.draw(); return; }
      if (this.stage === "remote") {
        if (this.revisit) { window.tvBack(); return; }
        this.stage = "prefs"; this.r = 0; this.i = 0; this.draw(); return;
      }
      setOpt("hello", 1); setOpt("setup", 1);
      if (a === "al") { go(7); return; }
      if (a === "mal") { go(1); var li = new LibraryImport("maluser"); push(li); li.draw(); return; }
      go(1);
    },
    show: function () { rail.style.display = "none"; backdrop("", true); if (this.stage === "device") post({type:"tvHello"}); },
    focus: function () {},
    back: function () { if (this.revisit) return false; var prev = { remote: "device", prefs: "remote", library: "prefs" }[this.stage]; if (prev) { this.stage = prev; this.i = 0; this.r = 0; this.draw(); } return true; },
    tap: function (target) { var c = target.closest(".su-lib"), b = target.closest("[data-k]"); if (c) { this.i = [].indexOf.call(c.parentNode.children, c); this.next(); return true; } if (b) { this.i = +b.getAttribute("data-k"); this.next(); return true; } return false; },
    key: function (key) {
      var n = this.acts().length;
      if (this.stage === "prefs") {
        var P = this.prefs(), r = this.r || 0;
        if (key === "up") this.r = Math.max(0, r - 1); else if (key === "down") this.r = Math.min(3, r + 1);
        else if ((key === "left" || key === "right" || key === "ok") && r < 3) { var row = P[r], vals = row[2].map(function (o) { return o[0]; }), i = Math.max(0, vals.indexOf(opt(row[0], row[3]))); setOpt(row[0], vals[(i + (key === "left" ? vals.length - 1 : 1)) % vals.length]); if (row[0] === "perf") paintPerf(); }
        else if (key === "ok") this.next();
        this.draw(); return true;
      }
      if (key === "ok") this.next();
      else if (this.stage === "library") {
        if (key === "left" || key === "right") { this.i = this.i === 2 ? 2 : clamp(this.i + (key === "left" ? -1 : 1), 0, 1); }
        else if (key === "down") this.i = 2; else if (key === "up" && this.i === 2) this.i = 0;
        this.draw();
      }
      return true;
    }
  };
  /* the moment a library lands: its posters fall into place while the count rolls up */
  function importScene(posters, count, done) {
    var o = el("psn su-done", '<div class="su-grid">' + posters.slice(0, 24).map(function (u, k) { return '<img src="' + E(u) + '" alt="" style="animation-delay:' + (k * 45) + 'ms">'; }).join("") + '</div><div class="su-done-in"><div class="su-count">0</div><p>' + E(SWt("series")) + "</p><h1>" + E(SWt("ready")) + '</h1><span class="bt f">' + E(SWt("open")) + "</span></div>");
    document.body.appendChild(o); sfx("ok");
    var t0 = Date.now(), c = o.querySelector(".su-count"), tick = function () { var p = Math.min(1, (Date.now() - t0) / 1400), e = 1 - Math.pow(1 - p, 3); c.textContent = Math.round(count * e); if (p < 1 && o.parentNode) requestAnimationFrame(tick); };
    if (lite()) c.textContent = count; else requestAnimationFrame(tick);
    var close = function () { if (!o.parentNode) return; o.parentNode.removeChild(o); window.tvKey = keyWas; window.tvBack = backWas; if (done) done(); };
    var keyWas = window.tvKey, backWas = window.tvBack; window.tvKey = function (k) { if (k === "ok") close(); }; window.tvBack = function () { close(); return true; };
    o.addEventListener("click", close);
  }
  function keepHome() { names = lang === "es" ? store.get("tvnames", {}) : names; }

  /* ---------- update available ---------- */
  var up = null;
  function updAsk(m) { if (m.auto && opt("autoupd", true)) { if (cur instanceof Player) { setTimeout(function () { updAsk(m); }, 60000); return; } var once = m.version + new Date().toDateString(); if (store.get("tvUpdTry", "") === once) return; store.set("tvUpdTry", once); toast("Actualizando RE:OTAKU…"); post({ type: "updateInstall" }); return; } if (up || cur instanceof Player || cur instanceof Hello || store.get("tvUpdNo", "") === m.version + new Date().toDateString()) return; var notes = String((m.i18n && (m.i18n[lang] || (lang !== "es" && m.i18n.en))) || m.notes || "").split("\n").map(function (x) { return x.replace(/^[-*#\s]+/, "").trim(); }).filter(Boolean).slice(0, 4); up = { v: m.version, b: 0, el: el("psn upd", '<div class="pb"><div class="mk">' + (window.TV_MARK || "") + "</div><h2>" + E(T("Actualización disponible")) + "</h2><span>RE:OTAKU " + E(m.version) + (m.size ? " · " + (m.size / 1e6).toFixed(1) + " MB" : "") + "</span><ul>" + notes.map(function (n) { return "<li>" + E(n) + "</li>"; }).join("") + '</ul><p></p><div class="act"></div></div>') }; document.body.appendChild(up.el); up.el.addEventListener("click", function (e) { e.stopPropagation(); var b = at(e.target, "bt"); if (b >= 0) { up.b = b; updKey("ok"); } }); updDraw(); }
  function updDraw() { up.el.querySelector(".act").innerHTML = [T("Descargar e instalar"), T("Ahora no")].map(function (t, k) { return '<span class="bt' + (k === up.b ? " f" : "") + '">' + E(t) + "</span>"; }).join(""); }
  function updClose() { if (!up) return; store.set("tvUpdNo", up.v + new Date().toDateString()); document.body.removeChild(up.el); up = null; }
  function updKey(k) { if (k === "left" || k === "right") { up.b = k === "right" ? 1 : 0; updDraw(); } else if (k === "ok") { if (up.b) updClose(); else post({ type: "updateInstall" }); } }
  function updState(m) { if (!up) return; up.el.querySelector("p").textContent = m.state === "download" ? T("Descargando…") + " " + (m.p || 0) + "%" : T({ permission: "Permite instalar apps desde RE:OTAKU y vuelve a pulsar Descargar.", install: "Android te pedirá confirmar la instalación.", cancel: "Instalación cancelada.", error: "No se pudo actualizar. Inténtalo más tarde." }[m.state] || ""); }
  setTimeout(function () { post({ type: "updateCheck" }); }, 9000);

  /* ---------- remote ---------- */
  window.tvKey = function (k, rep) {
    if (ad18Modal) { ad18Modal.key(k); return; }
    if (up) { updKey(k); return; }
    if (k.indexOf("char:") === 0) { if (cur && cur.char) cur.char(k.slice(5)); else if (k === "char:\u232b") window.tvBack(); return; }
    if (!soft && (root.classList.contains("tch") || root.classList.contains("ptr"))) { root.classList.remove("tch"); root.classList.remove("ptr"); bk(); }
    if (inRail) {
      if (isSideRail()) {
        if (k === "up" || k === "down") {
          var nr0 = SBN[clamp(SBN.indexOf(rf) + (k === "up" ? -1 : 1), 0, SBN.length - 1)];
          if (nr0 !== rf) { rf = nr0; sfx("tab"); drawRail(); } else sfx("wall");
        } else if (k === "ok" || k === "right") {
          inRail = false; sfx("ok");
          if (rf !== tab) go(rf); else { drawRail(); if (cur.focus) cur.focus(true); }
        }
        return;
      }
      if (k === "left" || k === "right") { var ORD = classic() ? CVIS : TOPN; var nr = ORD[clamp(ORD.indexOf(rf) + (k === "left" ? -1 : 1), 0, ORD.length - 1)]; if (nr !== rf) { rf = nr; sfx("tab"); drawRail(); } else sfx("wall"); } else if (k === "ok" || k === "down") { inRail = false; sfx("ok"); if (rf !== tab) go(rf); else { drawRail(); if (cur.focus) cur.focus(true); } } return;
    }
    if (k === "okup") { if (cur instanceof Home && cur.key) cur.key(k, 0); return; }
    if (cur && cur.key && cur.key(k, rep || 0)) return;
    if (isSideRail() && k === "left" && !stack.length) { sfx("tab"); railOn(true); return; }
    if (!isSideRail() && k === "up" && !stack.length) { sfx("tab"); railOn(true); return; }
    if (k === "search") go(0);
  };
  var soft = 0; function press(k) { soft = 1; try { window.tvKey(k, 0); } finally { soft = 0; } }
  function at(t, c) { var b = t.closest("." + c); if (!b) return -1; return [].slice.call(b.parentNode.children).filter(function (x) { return x.classList.contains(c); }).indexOf(b); }
  // where focus is: when Left changes none of it, focus sits on the left edge
  function edge() { var c = cur, l = c.list, r = l && l.rows && l.rows[l.r]; return [c.zone, c.i, c.k, c.b, c.ci, c.si, c.sel, l && l.r, r && r.i].join(","); }
  function leaveRail() { if (inRail) { inRail = false; drawRail(); } }
  function focusCard(c) { var l = cur && cur.list, r = c._row, i = l ? l.rows.indexOf(r) : -1; if (i < 0) return false; leaveRail(); l.rows.forEach(function (q) { q.focus(false); }); l.r = i; r.i = c._k; if (cur.zone !== undefined) cur.zone = cur instanceof Search ? "res" : "list"; if (cur.place) cur.place(); l.place(); r.draw(); cur.focus(true); return true; }
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest) return; var li = t.closest("#rail li[data-t]"); if (li) { rf = +li.getAttribute("data-t"); inRail = false; sfx("tab"); if (rf !== tab || stack.length) go(rf); else { drawRail(); if (!(cur.toTop && cur.toTop())) cur.focus(true); } return; }
    var c = t.closest(".cd"); if (c && c._row && !(cur.ov)) { if (focusCard(c)) { sfx("ok"); cur.list.key("ok"); } return; }
    if (cur && cur.tap) { leaveRail(); cur.tap(t, e); }
  });
  var ts = null, wt = 0;
  document.addEventListener("mousemove", function () { if (!root.classList.contains("ptr")) { root.classList.add("ptr"); bk(); } }); document.addEventListener("contextmenu", function (e) { e.preventDefault(); window.tvBack(); });
  document.addEventListener("touchstart", function (e) { if (!root.classList.contains("tch")) { root.classList.add("tch"); bk(); } var t = e.touches[0]; ts = { x: t.clientX, y: t.clientY, c: e.target.closest ? e.target.closest(".row") : null }; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!ts || !cur || (cur instanceof Player && !cur.pan)) return; var t = e.changedTouches[0], dx = t.clientX - ts.x, dy = t.clientY - ts.y, s0 = ts; ts = null; if (Math.abs(dx) < 34 && Math.abs(dy) < 34) return; e.preventDefault(); leaveRail();
    if (Math.abs(dx) > Math.abs(dy)) { var l = cur.list, hit = null; if (l && s0.c) l.rows.forEach(function (r) { if (r.el === s0.c) hit = r; }); if (hit && !hit.o.grid) { var n = Math.max(1, Math.round(Math.abs(dx) / U / (hit.w + hit.gap))), c = hit.cards[clamp(hit.i + (dx < 0 ? n : -n), 0, hit.items.length - 1)]; if (c) focusCard(c); return; } press(dx < 0 ? "right" : "left"); }
    else { var m = Math.abs(dy) / U > 380 ? 2 : 1; while (m--) press(dy < 0 ? "down" : "up"); }
  }, { passive: false });
  document.addEventListener("wheel", function (e) { var n = Date.now(); if (n - wt < 190) return; wt = n; if (inRail) leaveRail(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) press(e.deltaX > 0 ? "right" : "left"); else press(e.deltaY > 0 ? "down" : "up"); }, { passive: true });
  var lastNativeKey = 0;
  var keyIn = window.tvKey;
  window.tvKey = function (k, rep) {
    lastNativeKey = Date.now();
    var pl = cur instanceof Player, was = cur, wasRail = inRail, wasModal = !!ad18Modal || !!up, wasEdge = cur && !inRail && !pl ? edge() : "";
    keyIn(k, rep);
    if (wasModal || ad18Modal || wasRail || pl || soft || k.indexOf("char:") === 0) { if (k.indexOf("char:") === 0) sfx("move"); return; }
    if (inRail && !wasRail) return;
    if (k === "ok") sfx("ok");
    else if (k === "left" || k === "right" || k === "up" || k === "down") {
      if (cur !== was) sfx("ok");
      else if (wasEdge && cur && edge() === wasEdge) sfx("wall");
      else sfx("move");
    }
  };
  window.tvBack = function () { if (ad18Modal) { ad18Modal.back(); return true; } if (!(cur instanceof Player)) sfx("back"); if (up) { updClose(); return true; } if (cur instanceof Hello) return false; if (cur && cur.back && cur.back()) return true; if (pop()) { drawRail(); return true; } if (!inRail) { if (cur && cur.toTop && cur.toTop()) return true; railOn(true); return true; } if (tab !== 1) { inRail = false; go(1); return true; } var t0 = Date.now(); if (t0 - (window.tvBack.at || 0) > 2200) { window.tvBack.at = t0; toast("Pulsa Atrás otra vez para salir de RE:OTAKU"); return true; } return false; };
  window.__appBack = function () { return window.tvBack() ? true : "leave"; };
  // keyboards while testing in a browser or over adb
  // On native Android TV, WebActivity.dispatchKeyEvent already routes D-pad/Arrow/Enter to window.tvKey();
  // ignore synthetic WebView keydown duplicates within 80ms so hardware keyboards never double-step navbar buttons.
  document.addEventListener("keydown", function (e) { if (e.target && e.target.tagName === "INPUT") return; if (native && Date.now() - lastNativeKey < 80) { e.preventDefault(); return; } var m = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Enter: "ok" }[e.key]; if (m) { e.preventDefault(); window.tvKey(m, e.repeat ? 8 : 0); } else if (e.key === "Escape") { e.preventDefault(); window.tvBack(); } else if (e.key === "Backspace") { e.preventDefault(); window.tvKey("char:\u232b"); } else if (e.key.length === 1) window.tvKey("char:" + e.key); });
  var booted = false;
  function boot() { if (booted) return; booted = true; window.__tvBoot = Math.round(performance.now()); var b = document.getElementById("boot"); b.className = "bye"; setTimeout(function () { b.parentNode && b.parentNode.removeChild(b); }, 350); post({ type: "appReady" }); sfx("boot"); }
  window.__tv = { scene: function (n) { importScene(wallOf(24), n || 24, function () { go(5); }); }, upd: updAsk, updState: updState, cur: function () { return cur; }, go: go, push: push, Player: Player, Detail: Detail, SagaScreen: SagaScreen, SAGAS: SAGAS, Sources: Sources, lite: lite, opt: opt, setOpt: setOpt, sfx: sfx, sfxState: function () { return SX.c ? SX.c.state : "none"; }, layout: layoutMode, rust: function () { return window.TV_RUST; } };
  // the window can still have no size at launch (or change it later): everything is laid out again from the real one
  var measuredHeight = window.innerHeight;
  function measure() { var n = calcU(), height = window.innerHeight, widthChanged = Math.abs(n - U) >= 0.001; if (!widthChanged && height === measuredHeight) return; U = n; measuredHeight = height; root.style.fontSize = (U * 10).toFixed(4) + "px"; CW = {}; if (cur instanceof Settings || cur instanceof Sources) { cur.draw(); return; } if (!widthChanged || cur instanceof Player || cur instanceof Hello) return; if (cur instanceof Detail || cur instanceof SagaScreen) { cur.list.resize(); cur.focus(true); return; } if (cur instanceof Home) { cur.list.resize(); cur.place(); cur.focus(!inRail); return; } if (cur instanceof LibraryImport) return; if (cur instanceof AniScreen) { cur.focus(!inRail); return; } if (cur instanceof Avatars) { cur.list.resize(); cur.focus(!inRail); return; } if (cur instanceof Grid || cur instanceof Search) { if (cur.list instanceof VList) cur.list.resize(); cur.focus(!inRail); return; } if (stack.length) { while (stack.length) pop(); } go(tab); }
  window.addEventListener("resize", measure); setTimeout(measure, 600); setTimeout(measure, 2500);
  
  /* Automatic smoothness: burst-only rAF watchdog that runs strictly for 1.5s after UI D-pad input (never during video playback or idle). */
  (function perfDog() {
    if (!window.requestAnimationFrame) return;
    var born = Date.now(), lastKey = 0, last = 0, slow = [], step = 0, active = false;
    function wake() {
      lastKey = Date.now();
      if (active || cur instanceof Player || document.hidden || opt("perf", "auto") !== "auto" || lite()) return;
      active = true; last = 0;
      requestAnimationFrame(tick);
    }
    document.addEventListener("keydown", wake, true);
    var realKey = window.tvKey; if (typeof realKey === "function") window.tvKey = function () { wake(); return realKey.apply(this, arguments); };
    function tick(t) {
      var now = Date.now();
      if (cur instanceof Player || document.hidden || opt("perf", "auto") !== "auto" || lite() || now - lastKey >= 1500) {
        active = false; last = 0; return;
      }
      if (last && now - born > 12000) {
        var d = t - last; if (d > 48) slow.push(now);
        while (slow.length && now - slow[0] > 6000) slow.shift();
        if (slow.length >= 14 && now - step > 8000) {
          step = now; slow = [];
          if (!calm()) { setOpt("autoCalm", 1); paintPerf(); }
          else if (!lite()) { setOpt("autoLite", 1); paintPerf(); }
        }
      }
      last = t; requestAnimationFrame(tick);
    }
  })();
  paintAppearance(); paintPerf(); applyLayout(); post({ type: "tvHello" }); if (opt("hello", 0) || lib.hist().length) go(1); else show(new Hello()); setTimeout(boot, 6000);
  // an unexpected error never leaves a blank television
  window.addEventListener("error", function (e) { console.warn("tv", e.message); if (!view.firstChild) setTimeout(function () { go(1); }, 800); });
})();
