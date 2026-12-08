/* RE:OTAKU identity studio: avatar frames that scale with the picture, original and character avatars, the first-run
   flow (welcome, language, profile, style, tastes) and the profile editor. One set of sections serves both. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const loadedIn = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es"; // the language this page was started in
  const L = () => window.REOTAKU_LOCALE, T = (s) => (L() ? L().translate(s) : s);
  const svgIcon = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { back: '<path d="m15 5-7 7 7 7"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', up: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>', none: '<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>' };

  /* ================= 1. frames: drawn on a 120 grid around a 92 avatar, so they fit any size ================= */
  const around = (n, r, shape, from = 0) => Array.from({ length: n }, (_, k) => `<g transform="rotate(${(from + (360 / n) * k).toFixed(1)} 60 60) translate(60 ${60 - r})">${typeof shape === "function" ? shape(k) : shape}</g>`).join("");
  const ring = (c, w = 4, r = 50, extra = "") => `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
  const petal = (c1, c2) => [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0-1C-4-4-4-9 0-11C4-9 4-4 0-1Z" fill="${c1}"/>`).join("") + `<circle r="2" fill="${c2}"/>`;
  const star = (s, c) => `<path transform="scale(${s})" d="M0-6 1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6Z" fill="${c}"/>`;
  const DH = (s, l, a = 1, o = 0) => `hsl(calc(var(--dh, 211) + ${o}) ${s}% ${l}% / ${a})`;
  const F = {
    halo: ["Halo", "spin", ""], aurora: ["Aurora", "spin", ""], rainbow: ["Arcoíris", "spin", ""], gold: ["Oro", "", around(4, 50, `<path d="M0-5 5 0 0 5-5 0Z" fill="#fff6d6" stroke="#a77d22" stroke-width="1.2"/>`)],
    orbit: ["Órbita", "turn", ring(DH(80, 70, .45), 1.6) + `<circle cx="60" cy="10" r="5" fill="#fff"/><circle cx="60" cy="110" r="3" fill="${DH(90, 72)}"/>`],
    eclipse: ["Eclipse", "pulse", ring("#ff9a3c", 9, 50, 'opacity=".35"') + ring("#ffd6aa", 3) + `<circle cx="95" cy="25" r="4.5" fill="#fff4e0"/>`],
    frost: ["Escarcha", "", ring("rgb(255 255 255 / .8)", 4) + ring("rgb(150 210 255 / .5)", 2, 54) + around(6, 51, `<path d="M0-7V7M-6-3.5 6 3.5M-6 3.5 6-3.5" stroke="#eaf6ff" stroke-width="1.8" stroke-linecap="round"/>`, 30)],
    ember: ["Ascua", "pulse", ring("#ff6a00", 8, 50, 'opacity=".35"') + ring("#ff9f0a", 3.4) + around(9, 55, (k) => `<circle r="${1.4 + (k % 3)}" fill="${k % 2 ? "#ffd60a" : "#ff6a00"}"/>`, 14)],
    flame: ["Llamas", "pulse", ring("#ff7a1a", 3, 49) + around(16, 50, (k) => `<path d="M-6 3C-7-4-2-6-1-${k % 2 ? 13 : 9}C3-8 7-4 6 3Z" fill="${k % 2 ? "#ff5a1f" : "#ffae2b"}"/>`)],
    sakura: ["Sakura", "", ring("#ffb7d5", 3) + `<g transform="translate(22 24) rotate(12)">${petal("#ffd3e4", "#ff6fa5")}</g><g transform="translate(36 13) scale(.72) rotate(40)">${petal("#ffe4ef", "#ff6fa5")}</g><g transform="translate(101 88) rotate(-20)">${petal("#ffc2d9", "#ff6fa5")}</g><g transform="translate(88 101) scale(.66) rotate(20)">${petal("#ffe4ef", "#ff6fa5")}</g>`],
    neon: ["Neón", "glow", ring("#64d2ff", 3, 49) + ring("#ff375f", 3, 54)],
    crystal: ["Cristal", "", `<path d="${Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * 6.2832; return (k ? "L" : "M") + (60 + 55 * Math.cos(a)).toFixed(1) + " " + (60 + 55 * Math.sin(a)).toFixed(1); }).join("")}Z" fill="none" stroke="rgb(255 255 255 / .85)" stroke-width="2"/>` + around(12, 51, (k) => `<path d="M-6-3H6L0 4Z" fill="rgb(${k % 2 ? "190 225 255" : "255 255 255"} / ${k % 3 ? .55 : .9})"/>`, 15)],
    cat: ["Neko", "", ring(DH(70, 68), 3.4) + `<path d="M20 30 22 2 46 14Z" fill="${DH(70, 62)}"/><path d="M100 30 98 2 74 14Z" fill="${DH(70, 62)}"/><path d="M25 22 26 9 38 14Z" fill="#ffc2d6"/><path d="M95 22 94 9 82 14Z" fill="#ffc2d6"/>`],
    crown: ["Corona", "bob", ring("#ffd60a", 3) + `<g class="gd-top"><path d="M34 16 31-9 46 2 60-14 74 2 89-9 86 16Z" fill="#ffd60a" stroke="#c99700" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="7" r="3.6" fill="#ff375f"/><circle cx="44" cy="9" r="2.4" fill="#64d2ff"/><circle cx="76" cy="9" r="2.4" fill="#64d2ff"/></g>`],
    oni: ["Oni", "", ring("#ff453a", 3.6) + `<path d="M28 26C18 18 16 4 22-6C26 4 34 10 44 14Z" fill="#f4e3c1" stroke="#8a2a22" stroke-width="2" stroke-linejoin="round"/><path d="M92 26C102 18 104 4 98-6C94 4 86 10 76 14Z" fill="#f4e3c1" stroke="#8a2a22" stroke-width="2" stroke-linejoin="round"/><path d="M22 8 30 10M98 8 90 10" stroke="#b5502f" stroke-width="2"/>`],
    fox: ["Kitsune", "", ring("#ff9f43", 3.4) + `<path d="M18 34 14-4 48 13Z" fill="#ff8a2a"/><path d="M102 34 106-4 72 13Z" fill="#ff8a2a"/><path d="M23 25 20 5 37 14Z" fill="#fff"/><path d="M97 25 100 5 83 14Z" fill="#fff"/><circle cx="60" cy="10" r="3.4" fill="#ff453a"/>`],
    moon: ["Luna", "", ring("#8e8cff", 3) + `<path d="M100 8A17 17 0 1 0 113 32 13.5 13.5 0 0 1 100 8Z" fill="#ffe9a8"/><g transform="translate(20 22)">${star(1, "#fff")}</g><g transform="translate(13 88)">${star(.7, "#cfcaff")}</g><g transform="translate(34 108)">${star(.5, "#fff")}</g>`],
    stars: ["Estrellas", "turn", ring(DH(80, 75, .5), 1.6) + around(8, 51, (k) => star(k % 2 ? .75 : 1.25, k % 2 ? "#fff" : DH(90, 72)))],
    wave: ["Oleaje", "", ring("#0a84ff", 3, 48) + around(14, 51, `<path d="M-11 2C-11-7-3-9 1-6C4-4 3 0 0 0C-1-2-4-2-4 2Z" fill="#64d2ff" stroke="#fff" stroke-width="1"/>`)],
    laurel: ["Laurel", "", around(9, 51, `<path d="M0 8C-6 2-5-5 0-8C5-5 6 2 0 8Z" transform="rotate(62)" fill="#30d158"/>`, 186).replace(/$/, "") ],
    wings: ["Alas", "bob", ring("#fff", 3) + `<g class="gd-top">${[1, -1].map((s) => `<g transform="translate(60 60) scale(${s} 1)"><path d="M46-6C62-22 76-26 88-22C84-16 82-12 84-8C78-8 76-4 78 2C71 1 68 4 68 10C60 8 52 8 46 12Z" fill="#fff" stroke="#b8d4ff" stroke-width="1.6" stroke-linejoin="round"/></g>`).join("")}</g>`],
    bolt: ["Rayo", "glow", ring("#ffd60a", 2.4, 49, 'stroke-dasharray="20 8"') + around(3, 51, `<path d="M3-13-7 2H-1L-3 13 7-3H1Z" fill="#ffd60a" stroke="#fff" stroke-width="1"/>`, 40)],
    pixel: ["Píxel", "", ring(DH(85, 62), 7, 51, 'stroke-dasharray="7.1 6.25"') + ring(DH(85, 82, .9, 40), 3, 56, 'stroke-dasharray="4 10.6"')],
    bow: ["Lazo", "", ring("#ff8fbf", 3.4) + `<g transform="translate(60 106)"><path d="M-3 0-24-11C-29-8-29 8-24 11Z" fill="#ff5f9e"/><path d="M3 0 24-11C29-8 29 8 24 11Z" fill="#ff5f9e"/><circle r="6" fill="#ff8fbf"/></g>`],
    dragon: ["Dragón", "turn", `<path d="M60 8A52 52 0 1 1 15 35" fill="none" stroke="#30d158" stroke-width="7" stroke-linecap="round"/><path d="M60 8A52 52 0 1 1 15 35" fill="none" stroke="#b4f5c3" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/><path d="M15 35 26 24 20 14 8 22 6 34Z" fill="#30d158"/><circle cx="15" cy="25" r="2.4" fill="#fff"/><path d="M24 16 34 10M22 30 34 32" stroke="#ffd60a" stroke-width="2.4" stroke-linecap="round"/>`],
  };
  F.laurel[2] = ring("#1f8f3f", 2, 50, 'stroke-dasharray="230 84" transform="rotate(-48 60 60)"') + [...Array(8)].map((_, k) => [1, -1].map((s) => `<g transform="rotate(${s * (38 + k * 17)} 60 60) translate(60 10)"><path d="M0 0C-5 3-6 9-2 14C3 11 4 5 0 0Z" transform="rotate(${s * -38})" fill="${k % 2 ? "#30d158" : "#63e68a"}"/></g>`).join("")).join("");
  const ORDER = ["halo", "orbit", "eclipse", "aurora", "rainbow", "gold", "crown", "sakura", "cat", "fox", "oni", "dragon", "flame", "ember", "bolt", "neon", "frost", "crystal", "wave", "moon", "stars", "wings", "laurel", "bow", "pixel"];
  const SERVER = new Set(["none", ...ORDER]); // production accepts all of them since migration profile_frames (2026-11-24)
  window.glDeco = (d) => (F[d] ? `<i class="dc gd gd-${d} gd-m-${F[d][1] || "still"}" aria-hidden="true"><svg viewBox="0 0 120 120">${F[d][2]}</svg></i>` : "");
  try { ORDER.forEach((k) => { const at = DECOS.findIndex((x) => x[0] === k); if (at < 0) DECOS.push([k, F[k][0]]); else DECOS[at][1] = F[k][0]; }); DECO64.none = "Ninguno"; ORDER.forEach((k) => (DECO64[k] = F[k][0])); } catch {}
  // The account service keeps its own list of frames: the new ones stay on this phone until it learns them.
  try {
    const mine = myStyle;
    myStyle = window.myStyle = function () { const s = mine(); if (me) { const l = store.get("decoLocal:" + me.id, ""); if (l && F[l] && s.deco === "none") s.deco = l; } return s; };
  } catch {}

  /* ================= 2. original avatars ================= */
  const eyes = (y = 52, dx = 13, r = 4.2, c = "#1c1c1e") => [-1, 1].map((s) => `<circle cx="${50 + s * dx}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${50 + s * dx + 1.4}" cy="${y - 1.5}" r="${r * .34}" fill="#fff"/>`).join("");
  const blush = (y = 61, dx = 21) => [-1, 1].map((s) => `<ellipse cx="${50 + s * dx}" cy="${y}" rx="5" ry="3" fill="#ff8fa3" opacity=".7"/>`).join("");
  const smile = (y = 60, w = 5) => `<path d="M${50 - w} ${y}Q50 ${y + 6} ${50 + w} ${y}" fill="none" stroke="#1c1c1e" stroke-width="2.4" stroke-linecap="round"/>`;
  const A = [
    ["Kitsune", "#ff9966", "#ff5e62", `<path d="M22 20 34 46 46 34Z M78 20 66 46 54 34Z" fill="#ff8a2a"/><path d="M50 30C70 30 80 44 76 56C72 70 58 82 50 84C42 82 28 70 24 56C20 44 30 30 50 30Z" fill="#ff8a2a"/><path d="M24 54C34 56 44 62 50 84C56 62 66 56 76 54C74 70 58 82 50 84C42 82 26 70 24 54Z" fill="#fff"/><path d="M46 70H54L50 75Z" fill="#1c1c1e"/><path d="M47 36 50 44 53 36Z" fill="#ff453a"/>${eyes(54, 12, 3.8)}`],
    ["Gato", "#4b6cb7", "#182848", `<path d="M24 18 30 46 48 34Z M76 18 70 46 52 34Z" fill="#23232a"/><circle cx="50" cy="55" r="28" fill="#23232a"/>${[-1, 1].map((s) => `<ellipse cx="${50 + s * 12}" cy="53" rx="6" ry="7" fill="#ffd60a"/><ellipse cx="${50 + s * 12}" cy="53" rx="2" ry="6" fill="#111"/>`).join("")}<path d="M47 64H53L50 67Z" fill="#ff8fa3"/><path d="M50 67V70M30 62 16 60M30 67 17 70M70 62 84 60M70 67 83 70" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`],
    ["Oni", "#870000", "#190a05", `<path d="M32 36C24 28 24 16 28 10C32 18 38 24 44 28Z M68 36C76 28 76 16 72 10C68 18 62 24 56 28Z" fill="#f4e3c1"/><path d="M50 26C72 26 80 42 78 56C76 74 62 84 50 84C38 84 24 74 22 56C20 42 28 26 50 26Z" fill="#e0342b"/><path d="M28 44 45 50M72 44 55 50" stroke="#190a05" stroke-width="4.5" stroke-linecap="round"/><circle cx="38" cy="55" r="5" fill="#ffd60a"/><circle cx="62" cy="55" r="5" fill="#ffd60a"/><circle cx="38" cy="55" r="2" fill="#111"/><circle cx="62" cy="55" r="2" fill="#111"/><path d="M34 69H66C64 78 58 80 50 80S36 78 34 69Z" fill="#190a05"/><path d="M37 69 40 76 43 69M57 69 60 76 63 69" fill="#fff"/>`],
    ["Panda", "#a8e063", "#56ab2f", `<circle cx="28" cy="30" r="11" fill="#1c1c1e"/><circle cx="72" cy="30" r="11" fill="#1c1c1e"/><circle cx="50" cy="54" r="31" fill="#fff"/><ellipse cx="37" cy="52" rx="8" ry="10" transform="rotate(24 37 52)" fill="#1c1c1e"/><ellipse cx="63" cy="52" rx="8" ry="10" transform="rotate(-24 63 52)" fill="#1c1c1e"/><circle cx="38" cy="51" r="3" fill="#fff"/><circle cx="62" cy="51" r="3" fill="#fff"/><ellipse cx="50" cy="65" rx="4.5" ry="3" fill="#1c1c1e"/><path d="M44 71Q50 76 56 71" fill="none" stroke="#1c1c1e" stroke-width="2.2" stroke-linecap="round"/>`],
    ["Conejo", "#ffc3e1", "#ff7eb3", `<path d="M36 44C26 24 28 8 36 8S46 24 46 40Z M64 44C74 24 72 8 64 8S54 24 54 40Z" fill="#fff"/><path d="M37 36C33 24 34 15 37 15S41 24 41 36Z M63 36C67 24 66 15 63 15S59 24 59 36Z" fill="#ffb3cf"/><circle cx="50" cy="60" r="27" fill="#fff"/>${eyes(58, 11)}${blush(66, 18)}<path d="M47 66H53L50 69Z" fill="#ff6f9c"/>${smile(70, 4)}`],
    ["Rana", "#c6ffdd", "#4fb06d", `<circle cx="32" cy="34" r="13" fill="#3ec46d"/><circle cx="68" cy="34" r="13" fill="#3ec46d"/><ellipse cx="50" cy="58" rx="34" ry="26" fill="#3ec46d"/><circle cx="32" cy="34" r="7.5" fill="#fff"/><circle cx="68" cy="34" r="7.5" fill="#fff"/><circle cx="33" cy="34" r="4" fill="#111"/><circle cx="67" cy="34" r="4" fill="#111"/><path d="M30 60Q50 76 70 60" fill="none" stroke="#14532d" stroke-width="3" stroke-linecap="round"/>${blush(60, 27)}`],
    ["Fantasma", "#c471f5", "#5b3fd6", `<path d="M50 16C70 16 78 32 78 50V82L69 74 60 83 50 75 40 83 31 74 22 82V50C22 32 30 16 50 16Z" fill="#fff"/>${eyes(48, 12, 5)}${blush(58, 20)}<ellipse cx="50" cy="61" rx="4" ry="5.5" fill="#1c1c1e"/>`],
    ["Daruma", "#f7d9a6", "#c9772f", `<path d="M50 16C74 16 84 36 84 54S70 86 50 86 16 72 16 54 26 16 50 16Z" fill="#d7262b"/><ellipse cx="50" cy="48" rx="25" ry="19" fill="#fff2dc"/><path d="M28 40Q38 32 46 40M72 40Q62 32 54 40" stroke="#1c1c1e" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="39" cy="49" r="7" fill="#fff" stroke="#1c1c1e" stroke-width="2"/><circle cx="61" cy="49" r="7" fill="#fff" stroke="#1c1c1e" stroke-width="2"/><circle cx="39" cy="49" r="3.4" fill="#1c1c1e"/><path d="M42 61H58" stroke="#1c1c1e" stroke-width="3" stroke-linecap="round"/><path d="M36 76Q50 68 64 76M44 81Q50 77 56 81" stroke="#ffd60a" stroke-width="3" fill="none" stroke-linecap="round"/>`],
    ["Onigiri", "#89f7fe", "#3d8bff", `<path d="M50 18C56 18 60 22 63 28L82 66C86 74 81 82 72 82H28C19 82 14 74 18 66L37 28C40 22 44 18 50 18Z" fill="#fff"/><path d="M37 64H63V82H37Z" fill="#1d2b22"/>${eyes(48, 10)}${blush(56, 17)}${smile(53, 4)}`],
    ["Ramen", "#ffd194", "#e0562f", `<path d="M62 8 46 44M72 12 54 44" stroke="#7a3b1d" stroke-width="3.6" stroke-linecap="round"/><path d="M16 46H84C84 66 74 78 64 80V85H36V80C26 78 16 66 16 46Z" fill="#fff"/><path d="M16 46H84L83 55H17Z" fill="#d7262b"/><path d="M20 45C26 36 34 42 38 38S50 34 54 39 70 34 80 45Z" fill="#ffdf8a"/><circle cx="34" cy="40" r="7" fill="#fff"/><path d="M34 35A5 5 0 1 1 30 43 3.4 3.4 0 1 0 34 38" fill="none" stroke="#ff7eb3" stroke-width="2"/><path d="M60 42A8 8 0 0 1 76 42Z" fill="#fff"/><circle cx="68" cy="41" r="3.4" fill="#ff9f0a"/>`],
    ["Fuji", "#ff9a9e", "#5f4bb6", `<circle cx="68" cy="32" r="14" fill="#ffe29a"/><path d="M6 84 40 30C44 25 56 25 60 30L94 84Z" fill="#3f3d8f"/><path d="M40 30C44 25 56 25 60 30L69 45 61 41 55 49 49 41 41 48 31 45Z" fill="#fff"/><path d="M0 78C20 70 34 84 52 78S84 72 100 80V100H0Z" fill="#23235f"/>`],
    ["Torii", "#ffb199", "#ff0844", `<circle cx="50" cy="50" r="30" fill="#fff" opacity=".9"/><path d="M14 24Q50 34 86 24L88 32Q50 42 12 32Z" fill="#b3131b"/><path d="M22 44H78V50H22Z M28 34 24 88H33L36 35Z M72 34 76 88H67L64 35Z M46 36H54V46H46Z" fill="#b3131b"/>`],
    ["Luna", "#30336b", "#130f40", `<path d="M62 16A35 35 0 1 0 84 66 28 28 0 0 1 62 16Z" fill="#ffe9a8"/><g transform="translate(74 30)">${star(1.4, "#fff")}</g><g transform="translate(84 50)">${star(.8, "#fff")}</g><path d="M14 78C20 68 32 70 36 76 42 70 54 72 56 80H12Z" fill="#fff" opacity=".85"/>`],
    ["Ola", "#e0f7ff", "#2176c7", `<path d="M0 100V64C18 30 52 16 74 30 60 30 56 38 60 46 66 40 78 40 84 48 72 48 66 58 72 66 82 72 92 70 100 64V100Z" fill="#1f5fa8"/><path d="M0 80C20 48 44 34 66 33 58 38 56 44 60 50 40 46 22 66 14 100H0Z" fill="#fff" opacity=".85"/><circle cx="84" cy="20" r="3" fill="#fff"/><circle cx="90" cy="30" r="2" fill="#fff"/><circle cx="76" cy="18" r="2" fill="#fff"/>`],
    ["Sakura", "#ffe3ee", "#ff8fb8", `<g transform="translate(50 52) scale(3.4)">${petal("#fff", "#ff5c93")}</g><g transform="translate(20 22) scale(1.1) rotate(20)">${petal("#ffd3e4", "#ff5c93")}</g><g transform="translate(84 84) scale(1)">${petal("#ffd3e4", "#ff5c93")}</g>`],
    ["Katana", "#414345", "#141517", `<circle cx="50" cy="50" r="30" fill="#d7262b"/><g stroke-linecap="round"><path d="M18 82 80 20" stroke="#eef2f7" stroke-width="5.5"/><path d="M18 82 32 68" stroke="#23232a" stroke-width="8"/><path d="M27 63 37 73" stroke="#ffd60a" stroke-width="5"/><path d="M82 82 20 20" stroke="#cfd6df" stroke-width="5.5"/><path d="M82 82 68 68" stroke="#23232a" stroke-width="8"/><path d="M73 63 63 73" stroke="#ffd60a" stroke-width="5"/></g>`],
    ["Shuriken", "#606c88", "#23272f", `<path d="M50 10 58 42 90 50 58 58 50 90 42 58 10 50 42 42Z" fill="#dfe6ee"/><path d="M50 10V90L42 58 10 50 42 42Z" fill="#aab4c0"/><circle cx="50" cy="50" r="7" fill="#23272f"/>`],
    ["Farolillo", "#2b1055", "#7597de", `<path d="M50 6V18" stroke="#ffd60a" stroke-width="3"/><path d="M36 18H64V24H36Z M36 78H64V84H36Z" fill="#2a1a12"/><path d="M36 24H64C82 34 82 68 64 78H36C18 68 18 34 36 24Z" fill="#ff5a36"/><path d="M26 38H74M22 51H78M26 64H74" stroke="#c93a1d" stroke-width="2"/><ellipse cx="50" cy="51" rx="13" ry="20" fill="#ffc46b" opacity=".75"/><path d="M50 84V94M45 84V91M55 84V91" stroke="#ffd60a" stroke-width="2"/>`],
    ["Robot", "#43cea2", "#185a9d", `<path d="M50 10V22" stroke="#fff" stroke-width="3"/><circle cx="50" cy="10" r="4.5" fill="#ff453a"/><rect x="20" y="22" width="60" height="52" rx="16" fill="#e8eef5"/><rect x="28" y="32" width="44" height="28" rx="12" fill="#12263d"/><circle cx="41" cy="46" r="5" fill="#64d2ff"/><circle cx="59" cy="46" r="5" fill="#64d2ff"/><path d="M42 67H58" stroke="#9aa9b8" stroke-width="3" stroke-linecap="round"/><rect x="11" y="40" width="7" height="18" rx="3.5" fill="#cfd8e3"/><rect x="82" y="40" width="7" height="18" rx="3.5" fill="#cfd8e3"/><path d="M34 80H66V92H34Z" fill="#cfd8e3"/>`],
    ["Slime", "#fceabb", "#f8b500", `<path d="M50 18C56 32 84 46 84 66 84 80 70 84 50 84S16 80 16 66C16 46 44 32 50 18Z" fill="#3aa0ff"/><path d="M34 46C28 52 24 58 24 64" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>${eyes(60, 13, 5)}<path d="M40 70Q50 80 60 70Z" fill="#c9243f"/>`],
    ["Pulpo", "#fbc2eb", "#a18cd1", `<path d="M50 18C72 18 80 34 80 50 80 62 84 70 88 76 80 80 74 76 72 70 72 80 64 84 60 74 58 86 42 86 40 74 36 84 28 80 28 70 26 76 20 80 12 76 16 70 20 62 20 50 20 34 28 18 50 18Z" fill="#ff5c7a"/>${eyes(48, 13, 5)}${blush(58, 22)}<circle cx="50" cy="60" r="4" fill="#8e1f3a"/>`],
    ["Pingüino", "#a1c4fd", "#3f77d8", `<path d="M50 12C72 12 82 32 82 54S70 88 50 88 18 76 18 54 28 12 50 12Z" fill="#23304a"/><path d="M50 36C56 26 74 30 74 48 74 70 64 84 50 84S26 70 26 48C26 30 44 26 50 36Z" fill="#fff"/>${eyes(48, 11)}${blush(58, 18)}<path d="M43 56H57L50 64Z" fill="#ff9f0a"/>`],
    ["Espíritu", "#f83600", "#f9d423", `<path d="M50 8C54 26 82 36 82 60 82 78 68 90 50 90S18 78 18 60C18 48 26 42 30 32 34 38 36 40 38 42 44 34 48 22 50 8Z" fill="#ff4d1c"/><path d="M50 40C53 50 68 56 68 68 68 78 60 84 50 84S32 78 32 68C32 56 47 50 50 40Z" fill="#ffd25e"/>${eyes(66, 9, 3.6)}${smile(72, 4)}`],
    ["Dragón", "#0f2027", "#2c7744", `<path d="M26 30 18 10 40 22Z M74 30 82 10 60 22Z" fill="#ffd60a"/><path d="M50 18C72 18 82 34 80 50 78 62 72 66 70 74 66 86 34 86 30 74 28 66 22 62 20 50 18 34 28 18 50 18Z" fill="#30b158"/><path d="M36 66C36 58 64 58 64 66 64 80 36 80 36 66Z" fill="#8ee6a5"/><circle cx="44" cy="67" r="2" fill="#0f2027"/><circle cx="56" cy="67" r="2" fill="#0f2027"/>${[-1, 1].map((s) => `<ellipse cx="${50 + s * 14}" cy="46" rx="6.5" ry="7.5" fill="#fff"/><ellipse cx="${50 + s * 14}" cy="46" rx="2.4" ry="6" fill="#0f2027"/>`).join("")}<path d="M20 60 6 66M22 66 10 76M80 60 94 66M78 66 90 76" stroke="#ffd60a" stroke-width="2.4" stroke-linecap="round"/>`],
  ];
  const art = ([, c1, c2, d], k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="av${k}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="100" height="100" fill="url(#av${k})"/><g transform="translate(50 50) scale(.82) translate(-50 -48)">${d}</g></svg>`;
  const uri = (s) => "data:image/svg+xml," + encodeURIComponent(s);
  const toPng = (svg) => new Promise((ok, bad) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 320; c.getContext("2d").drawImage(im, 0, 0, 320, 320); ok(c.toDataURL("image/png")); }; im.onerror = bad; im.src = uri(svg.replace("<svg ", '<svg width="320" height="320" ')); });

  const SERIES = [[269, "Bleach"], [97940, "Black Clover"], [16498, "Attack on Titan"], [113415, "Jujutsu Kaisen"], [101922, "Demon Slayer"], [21, "One Piece"], [1735, "Naruto"], [127230, "Chainsaw Man"], [140960, "SPY×FAMILY"], [154587, "Frieren"], [151807, "Solo Leveling"], [171018, "Dandadan"], [150672, "Oshi no Ko"], [11061, "Hunter × Hunter"], [21459, "My Hero Academia"], [5114, "Fullmetal Alchemist"], [813, "Dragon Ball Z"], [1535, "Death Note"], [20464, "Haikyu!!"], [20605, "Tokyo Ghoul"], [21507, "Mob Psycho 100"], [99147, "JoJo"], [30, "Evangelion"], [9253, "Steins;Gate"], [11757, "Sword Art Online"], [101291, "Bunny Girl Senpai"], [108465, "Mushoku Tensei"], [20954, "Koe no Katachi"], [21519, "Kimi no Na wa"], [534, "Sailor Moon"], [232, "Cardcaptor Sakura"], [1, "Cowboy Bebop"]];
  const charCache = new Map();
  const chars = async (key) => {
    if (charCache.has(key)) return charCache.get(key);
    // LOC31-08 (owner: "just download those avatars"): the first Popular page ships in the app (avatars/popular.json +
    // pictures), so creating a profile never waits on AniList. `img` stays the AniList URL that gets saved and shown to others.
    if (key === "pg:1") { try { const r = await fetch("avatars/popular.json"); const list = r.ok ? await r.json() : []; if (list.length) { charCache.set(key, list); return list; } } catch {} }
    const [kind, v] = [key.slice(0, 2), key.slice(3)];
    const q = kind === "pg" ? "query($v:Int){Page(page:$v,perPage:48){characters(sort:FAVOURITES_DESC){id name{full} image{large}}}}"
      : kind === "se" ? "query($v:Int){Media(id:$v){characters(sort:FAVOURITES_DESC,perPage:25){nodes{id name{full} image{large}}}}}"
      : "query($v:String){Page(perPage:30){characters(search:$v,sort:FAVOURITES_DESC){id name{full} image{large}}}}";
    const d = await al(q, { v: kind === "qs" ? v : +v }, "glav:" + key);
    const list = (kind === "se" ? d.Media.characters.nodes : d.Page.characters).filter((c) => c.image && c.image.large && !/default\.(jpg|png)/.test(c.image.large)).map((c) => ({ img: c.image.large, name: c.name.full }));
    if (list.length) charCache.set(key, list); return list;
  };

  /* ================= 3. shared state and sections ================= */
  const FX = [["solid", "Sólido"], ["gradient", "Degradado"], ["shimmer", "Brillo"], ["glow", "Resplandor"], ["aurora", "Aurora"]];
  const COLORS = typeof COLORS64 !== "undefined" ? COLORS64 : [[211, "#0a84ff", "Azul"]];
  const fresh = () => {
    const p = typeof prefs === "function" ? prefs() : {}, sty = myStyle();
    const st = {
      name: me ? me.name : (typeof isGuestPlaceholder === "function" && isGuestPlaceholder(store.get("guestName", "")) ? "" : store.get("guestName", "")) || p.name || "", bio: me ? me.bio || "" : store.get("guestBio", ""), hue: me ? +me.hue || 211 : +store.get("guestHue", 211),
      avatar: (me ? me.avatar : store.get("guestAvatar", null)) || "", banner: (me ? me.banner : store.get("guestBanner", null)) || "", deco: sty.deco, fx: sty.fx,
      genres: [...(p.genres || [])], audio: p.audio || settings.lang || (L()?.language?.() === "en" ? "dub" : "sub"),
    };
    if (!COLORS.some((c) => c[0] === st.hue)) st.hue = 211;
    if (/^(invitado|guest|night owl)$/i.test(st.name)) st.name = "";
    return st;
  };
  const hex = (h) => (COLORS.find((c) => c[0] === h) || COLORS[6] || COLORS[0])[1];
  const card = (st) => `<div class="gs-card" style="--c:${hex(st.hue)}"><div class="gs-ban${st.banner ? "" : " gen"}"${st.banner ? ` style="background-image:url('${esc(st.banner.replace(/'/g, "%27"))}')"` : ""}></div><span class="gs-av"></span><b class="gs-nm" translate="no"></b><small translate="no"></small></div>`;
  const paint = (el, st) => {
    const c = el.querySelector(".gs-card"); if (!c) return;
    c.style.setProperty("--c", hex(st.hue));
    const ban = c.querySelector(".gs-ban"); ban.classList.toggle("gen", !st.banner); ban.style.backgroundImage = st.banner ? `url("${st.banner.replace(/"/g, "%22")}")` : "";
    const av = c.querySelector(".gs-av"); av.innerHTML = avatarHTML(st.name || "?", st.hue, st.avatar || null, "big"); paintAvatar(av, st.deco, st.hue);
    const nm = c.querySelector(".gs-nm"); nm.textContent = st.name || T("Tu nombre"); paintName(nm, st.fx, st.hue);
    c.querySelector("small").textContent = me ? "@" + me.username : T("Perfil de invitado");
  };
  const seg = (items, on, name) => `<div class="gs-seg" role="tablist" data-seg="${name}">${items.map(([k, l]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === on}">${l}</button>`).join("")}</div>`;
  const press = (box, b, attr = "aria-pressed") => box.querySelectorAll(`[${attr}]`).forEach((x) => x.setAttribute(attr, String(x === b)));

  const S = {
    avatar(el, st, done) {
      let tab = "pop", page = 1, series = SERIES[0][0], run = 0, more = true, timer = 0;
      const fav = Object.values(lib.all()).filter((x) => /^\d+$/.test(String(x.id))).sort((a, b) => b.at - a.at).slice(0, 12).map((x) => [+x.id, x.title]);
      const list = [...fav, ...SERIES.filter((s) => !fav.some((f) => f[0] === s[0]))];
      if (fav.length) series = fav[0][0];
      el.innerHTML = seg([["pop", "Populares"], ["ser", "Por serie"], ["own", "Originales"], ["pic", "Tu foto"]], tab, "av") + `<div class="gs-tool"></div><div class="gs-grid" data-noback></div>`;
      const tool = el.querySelector(".gs-tool"), grid = el.querySelector(".gs-grid");
      const cell = (a, name, kids, eager = false, src = a) => `<button type="button" class="gs-a${(a && a === st.avatar) ? " on" : ""}" data-a="${esc(a)}" aria-label="${esc(name)}">${kids || `<img src="${esc(src)}" alt="" loading="${eager ? "eager" : "lazy"}" decoding="async">`}</button>`;
      const sk = (n) => '<span class="gs-a sk"></span>'.repeat(n);
      const fail = (retry) => { grid.innerHTML = `<div class="gs-empty"><p>No se pudieron cargar los personajes.</p><button type="button" class="gs-mini">Reintentar</button></div>`; grid.querySelector("button").onclick = retry; };
      const put = (xs, add) => { grid.querySelectorAll(".sk,.gs-more").forEach((x) => x.remove()); const h = xs.map((c, i) => cell(c.img, c.name, null, !add && i < 16, c.local || c.img)).join(""); if (add) grid.insertAdjacentHTML("beforeend", h); else grid.innerHTML = h;
        grid.querySelectorAll("button[data-a] img:not([data-av-ready])").forEach(im => {
          im.dataset.avReady = "1";
          const b = im.closest("button"), raw = b.dataset.a;
          const fail = () => {
            if (!im.isConnected) return;
            if (!im.dataset.retried && typeof proxied === "function") {
              im.dataset.retried = "1"; const u = proxied(raw);
              if (u && im.src !== new URL(u,location.href).href) { im.src = u; return; }
            }
            const fallback = document.createElement("span");
            fallback.className = "gs-avatar-fallback";
            fallback.textContent = (b.getAttribute("aria-label") || "?").trim().slice(0,1).toUpperCase();
            im.replaceWith(fallback); b.dataset.a = "";
          };
          im.addEventListener("error", fail);
          if (im.complete && !im.naturalWidth) fail();
        });
      };
      const load = async (key, add) => {
        const n = ++run; if (!add) grid.innerHTML = sk(12); else grid.insertAdjacentHTML("beforeend", sk(8));
        try { let xs; for (let k = 0; ; k++) { try { xs = await chars(key); break; } catch (e) { if (k > 1 || n !== run) throw e; await new Promise((r) => setTimeout(r, 2500 + k * 3000)); } } if (n !== run || !grid.isConnected) return; put(xs, add); if (!xs.length && !add) grid.innerHTML = '<div class="gs-empty"><p>No hay personajes con ese nombre.</p></div>';
          if (tab === "pop" && key.startsWith("pg")) { more = page < 5 && xs.length > 0; if (more) { grid.insertAdjacentHTML("beforeend", '<button type="button" class="gs-more">Ver más personajes</button>'); grid.querySelector(".gs-more").onclick = () => { page++; load("pg:" + page, true); }; } }
        } catch { if (n === run && grid.isConnected) { if (add) { page--; grid.querySelectorAll(".sk").forEach((x) => x.remove()); toast("No se pudieron cargar más"); } else fail(() => load(key)); } }
      };
      const show = () => {
        run++; tool.innerHTML = ""; grid.className = "gs-grid";
        if (tab === "pop") {
          tool.innerHTML = `<label class="gs-search">${svgIcon(I.search, 18)}<input type="search" placeholder="Buscar un personaje" autocomplete="off" enterkeyhint="search"></label>`;
          const i = tool.querySelector("input"); i.oninput = () => { clearTimeout(timer); const v = i.value.trim(); timer = setTimeout(() => { if (v.length > 1) load("qs:" + v.toLowerCase()); else { page = 1; load("pg:1"); } }, 420); };
          i.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") i.blur(); };
          page = 1; load("pg:1");
        } else if (tab === "ser") {
          tool.innerHTML = `<div class="gs-chips" data-noback>${list.map(([id, n]) => `<button type="button" data-id="${id}" aria-pressed="${id === series}" translate="no">${esc(n)}</button>`).join("")}</div>`;
          tool.onclick = (e) => { const b = e.target.closest("[data-id]"); if (!b) return; series = +b.dataset.id; press(tool, b); load("se:" + series); };
          load("se:" + series);
        } else if (tab === "own") { grid.innerHTML = A.map((a, k) => `<button type="button" class="gs-a${st.own === k ? " on" : ""}" data-own="${k}" aria-label="${a[0]}"><img src="${uri(art(a, k))}" alt=""></button>`).join(""); }
        else {
          grid.className = "gs-grid one";
          grid.innerHTML = `<label class="gs-up">${svgIcon(I.up, 26)}<b>Subir foto o GIF</b><small>PNG, JPG, WEBP o GIF</small><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label><button type="button" class="gs-ini" data-a=""><span class="av big" style="--h:${st.hue}">${esc((st.name || "A")[0].toUpperCase())}</span><b>Usar mi inicial</b></button>`;
          grid.querySelector("input").onchange = async (e) => {
            const f = e.target.files[0]; e.target.value = ""; if (!f) return;
            try { st.avatar = f.type === "image/gif" ? await takeImage(f, 9e5) : me ? await takeImage(f, 2e6) : await square(f); st.own = null; done(); toast("Foto lista"); } catch (err) { toast(err && err.message && !/^[A-Z][a-z']+ /.test(err.message) ? err.message : "No se pudo usar esa imagen"); }
          };
        }
      };
      el.querySelector(".gs-seg").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b || b.dataset.k === tab) return; tab = b.dataset.k; press(el.querySelector(".gs-seg"), b, "aria-selected"); show(); };
      grid.onclick = async (e) => {
        const b = e.target.closest("[data-a],[data-own]"); if (!b) return;
        grid.querySelectorAll(".on").forEach((x) => x.classList.remove("on")); b.classList.add("on");
        if (b.dataset.own) { try { st.avatar = await toPng(art(A[+b.dataset.own], +b.dataset.own)); st.own = +b.dataset.own; } catch { return toast("No se pudo usar ese avatar"); } }
        else { st.avatar = b.dataset.a || ""; st.own = null; }
        done();
      };
      show();
    },
    frame(el, st, done) {
      el.innerHTML = `<div class="gs-frames">${["none", ...ORDER].map((k) => `<button type="button" data-d="${k}" aria-pressed="${k === st.deco}"><span class="gs-fv dc-host" style="--dh:${st.hue}">${k === "none" ? `<span class="gs-dot none">${svgIcon(I.none, 24)}</span>` : `<span class="gs-dot"></span>${glDeco(k)}`}</span><small>${k === "none" ? "Ninguno" : F[k][0]}</small></button>`).join("")}</div>`;
      el.firstChild.onclick = (e) => { const b = e.target.closest("[data-d]"); if (!b) return; st.deco = b.dataset.d; press(el, b); done(); };
    },
    color(el, st, done) {
      el.innerHTML = `<p class="gs-cap">Color</p><div class="gs-sw">${COLORS.map(([h, c, n]) => `<button type="button" data-h="${h}" aria-pressed="${h === st.hue}" aria-label="${n}" style="--c:${c}"></button>`).join("")}</div><p class="gs-cap">Efecto del nombre</p>${seg(FX, st.fx, "fx")}`;
      el.querySelector(".gs-sw").onclick = (e) => { const b = e.target.closest("[data-h]"); if (!b) return; st.hue = +b.dataset.h; press(el.querySelector(".gs-sw"), b); el.closest(".gs").querySelectorAll(".gs-fv").forEach((x) => x.style.setProperty("--dh", st.hue)); done(); };
      el.querySelector(".gs-seg").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; st.fx = b.dataset.k; press(el.querySelector(".gs-seg"), b, "aria-selected"); done(); };
    },
    async cover(el, st, done) {
      const draw = (opts) => {
        el.innerHTML = `<div class="gs-covers"><button type="button" data-b="" aria-pressed="${!st.banner}" class="gen" style="--c:${hex(st.hue)}"><small>Color</small></button>${opts ? opts.map((o) => `<button type="button" data-b="${esc(o.src)}" aria-pressed="${o.src === st.banner}" aria-label="${esc(o.n)}"><img src="${esc(o.th)}" alt="" loading="lazy"></button>`).join("") : '<span class="sk"></span>'.repeat(5)}<label class="up">${svgIcon(I.up, 22)}<small>Subir portada</small><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label></div>`;
        el.querySelector(".gs-covers").onclick = (e) => { const b = e.target.closest("[data-b]"); if (!b) return; st.banner = b.dataset.b; press(el, b); done(); };
        el.querySelector("input").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { st.banner = await takeImage(f, 1.6e6); done(); draw(opts); } catch { toast("No se pudo usar esa imagen"); } };
      };
      draw(null);
      try {
        const mine = Object.values(lib.all()).filter((x) => /^\d+$/.test(String(x.id))).slice(0, 8).map((x) => ({ anilistId: +x.id, title: x.title }));
        const top = list64(await api("/top?range=month&limit=14").catch(() => []));
        const all = [...mine, ...top].filter((t, k, a) => a.findIndex((x) => idOf(x) === idOf(t)) === k).slice(0, 16);
        const got = (await Promise.all(all.map((t) => artFor(t, null).then((a) => (a && a.backdrop ? { src: a.backdrop.replace(/\/t\/p\/(?:original|w\d+)\//, "/t/p/w1280/"), th: a.backdrop.replace(/\/t\/p\/(?:original|w\d+)\//, "/t/p/w300/"), n: t.title || "" } : null)).catch(() => null)))).filter(Boolean);
        if (el.isConnected) draw(got);
      } catch { if (el.isConnected) draw([]); }
    },
    taste(el, st, done) {
      const mood = (window.glMood && glMood.list) || [], big = mood.map((m) => m[1][0]), rest = GENRES.filter((g) => !big.includes(g));
      const on = (g) => String(st.genres.includes(g));
      el.innerHTML = `<div class="gs-moods">${mood.map((m) => `<button type="button" data-g="${esc(m[1][0])}" aria-pressed="${on(m[1][0])}"><b>${esc(genreLabel(m[1][0]))}</b><span>${svgIcon(I.check, 18)}</span></button>`).join("")}</div><div class="gs-chips wrap">${rest.map((g) => `<button type="button" data-g="${esc(g)}" aria-pressed="${on(g)}">${esc(genreLabel(g))}</button>`).join("")}</div><p class="gs-cap">¿Cómo lo prefieres?</p>${seg([["sub", "Subtítulos"], ["dub", "Doblaje"], ["both", "Me da igual"]], st.audio, "au")}`;
      el.onclick = (e) => { const b = e.target.closest("[data-g]"); if (!b) return; const g = b.dataset.g, add = !st.genres.includes(g); st.genres = add ? [...st.genres, g] : st.genres.filter((x) => x !== g); b.setAttribute("aria-pressed", String(add)); done(); };
      el.querySelector(".gs-seg").onclick = (e) => { e.stopPropagation(); const b = e.target.closest("[data-k]"); if (!b) return; st.audio = b.dataset.k; press(el.querySelector(".gs-seg"), b, "aria-selected"); };
      mood.forEach((m) => glMood.art(m[2], m[3], m[4]).then((u) => { const b = el.querySelector(`.gs-moods [data-g="${m[1][0]}"]`); if (!u || !b) return; const im = new Image(); im.alt = ""; im.onload = () => b.prepend(im); im.src = u; }).catch(() => {}));
    },
    // the taste test: one show at a time, swipe or tap
    deck(el, st, done) {
      st.liked = st.liked || [...(prefs().liked || [])]; st.passed = st.passed || [...(prefs().passed || [])]; st.favs = st.favs || [...(prefs().favs || [])]; st.di = st.di || 0;
      const N = 10; el.innerHTML = `<div class="gs-prog" aria-hidden="true">${"<i></i>".repeat(N)}</div><div class="gs-deck"></div><div class="gs-what"><b translate="no"></b><small></small></div><div class="gs-acts"><button type="button" data-a="no" aria-label="No me gusta">${svgIcon('<path d="m6 6 12 12M18 6 6 18"/>', 30)}</button><button type="button" data-a="skip">No la he visto</button><button type="button" data-a="yes" aria-label="Me gusta">${svgIcon('<path d="M12 20.3S3.6 15.4 3.6 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.4 2.6c0 6.1-8.4 11-8.4 11Z" fill="currentColor"/>', 30)}</button></div>`;
      const box = el.querySelector(".gs-deck"), what = el.querySelector(".gs-what"), bars = el.querySelectorAll(".gs-prog i");
      const big = (t) => String(posterOf(t) || "").replace("/cover/medium/", "/cover/large/");
      const deal = async () => {
        const reqs = [api("/top?range=all&limit=60", 36e5), api("/top?range=month&limit=30", 36e5), ...st.genres.slice(0, 3).map((g) => api(`/top?range=all&genre=${encodeURIComponent(g)}&limit=24`, 36e5))];
        const m = new Map(); (await Promise.all(reqs.map((r) => Promise.resolve(r).then(list64).catch(() => [])))).flat().forEach((t) => { const k = String(idOf(t)), base = String(t.title || "").toLowerCase().replace(/[:\-(].*$|\s(season|part|\d+(st|nd|rd|th)).*$/g, "").trim(); if (k && posterOf(t) && ![...m.values()].some((x) => x.base === base)) m.set(k, { t, base }); });
        const all = [...m.values()].map((x) => x.t), mine = all.filter((t) => (t.genres || []).some((g) => st.genres.includes(g))), mix = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
        st.deck = [...new Set([...mix(mine.slice(0, 24)).slice(0, 7), ...mix(all.slice(0, 30))])].slice(0, N); st.deck.slice(0, 3).forEach((t) => { new Image().src = big(t); });
      };
      const name = (t) => (typeof displayTitle === "function" ? displayTitle(t) : t.title) || t.title;
      const face = (t, cls) => `<div class="gs-c ${cls}"><img src="${esc(big(t))}" alt="" draggable="false"><span class="gs-st yes">Me gusta</span><span class="gs-st no">No es para mí</span></div>`;
      const show = () => {
        bars.forEach((b, k) => b.classList.toggle("on", k < st.di)); done();
        const t = st.deck[st.di]; if (!t) { box.innerHTML = `<div class="gs-fin">${svgIcon(I.check, 40)}</div>`; what.innerHTML = `<b>¡Perfecto!</b><small>Con esto ya sabemos por dónde empezar.</small>`; el.classList.add("over"); return; }
        if (st.deck[st.di + 2]) new Image().src = big(st.deck[st.di + 2]);
        box.innerHTML = (st.deck[st.di + 1] ? face(st.deck[st.di + 1], "under") : "") + face(t, "top");
        what.querySelector("b").textContent = name(t); what.querySelector("small").textContent = [t.year, ...(t.genres || []).slice(0, 2).map((g) => genreLabel(g))].filter(Boolean).join(" · ");
        for (const [x, q] of [[t, ".top"], [st.deck[st.di + 1], ".under"]]) if (x && typeof artFor === "function") artFor({ anilistId: idOf(x), title: x.title }, { title: { romaji: x.title } }).then((a) => { const u = a && (a.poster || a.posterClean), i = box.querySelector(q + " img"); if (!u || !i || st.deck[st.di + (q === ".top" ? 0 : 1)] !== x) return; const im = new Image(); im.onload = () => { if (i.isConnected) i.src = im.src; }; im.src = u.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/w780/"); }).catch(() => {});
        hold(box.querySelector(".top"));
      };
      const pick = (a) => {
        const t = st.deck && st.deck[st.di], c = box.querySelector(".gs-c.top"); if (!t || !c || c.classList.contains("gone")) return;
        const rec = { id: idOf(t), title: t.title, poster: posterOf(t), genres: t.genres || [] }; if (a === "yes") { st.liked.push(rec); filmOf(rec); } else if (a === "no") st.passed.push(rec);
        c.classList.add("gone", a); st.di++; setTimeout(show, 240);
      };
      const hold = (c) => {
        let x0 = 0, dx = 0, dy = 0, y0 = 0, on = false, raf = 0; const put = () => { raf = 0; c.style.transform = `translate3d(${dx}px,${dy * .15}px,0) rotate(${dx / 20}deg)`; c.style.setProperty("--y", Math.max(0, Math.min(1, dx / 90))); c.style.setProperty("--n", Math.max(0, Math.min(1, -dx / 90))); };
        c.onpointerdown = (e) => { on = true; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; try { c.setPointerCapture(e.pointerId); } catch {} c.classList.add("drag"); };
        c.onpointermove = (e) => { if (!on) return; dx = e.clientX - x0; dy = e.clientY - y0; if (!raf) raf = requestAnimationFrame(put); };
        c.onpointerup = c.onpointercancel = () => { if (!on) return; on = false; c.classList.remove("drag"); if (dx > 80) return pick("yes"); if (dx < -80) return pick("no"); dx = dy = 0; put(); };
      };
      el.querySelector(".gs-acts").onclick = (e) => { const b = e.target.closest("[data-a]"); if (b) pick(b.dataset.a); };
      if (st.deck && st.deckFor === st.genres.join()) show(); else { st.di = 0; st.deckFor = st.genres.join(); box.innerHTML = '<div class="gs-c under sk"></div>'; deal().then(() => { if (el.isConnected) show(); }); }
    },
  };
  const list64 = (x) => (Array.isArray(x) ? x : typeof list === "function" ? list(x) : x.items || []);
  const square = (f) => new Promise((ok, bad) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const s = Math.min(im.width, im.height), c = document.createElement("canvas"); c.width = c.height = 384; c.getContext("2d").drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 384, 384); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .88)); }; im.onerror = () => bad(new Error("")); im.src = u; });

  const persist = async (st, tastes) => {
    if (tastes) { setPrefs({ name: st.name, genres: st.genres, favs: (st.favs || prefs().favs || []).slice(0, 5), liked: (st.liked || prefs().liked || []).slice(-60), passed: (st.passed || prefs().passed || []).slice(-60), audio: st.audio, format: prefs().format || "both", done: true, snoozed: null }); if (st.audio !== "both") { settings.lang = st.audio; saveSettings(); } }
    const patch = { name: st.name || (me ? T("Invitado") : ""), bio: st.bio || "", hue: st.hue, banner: st.banner || null, avatar: st.avatar || null, style: { deco: st.deco, fx: st.fx } };
    if (me) {
      store.set("decoLocal:" + me.id, SERVER.has(st.deco) ? "" : st.deco);
      const send = { ...patch, style: { ...patch.style, deco: SERVER.has(st.deco) ? st.deco : "none" } };
      if (send.banner && !/^https:/.test(send.banner)) delete send.banner;
      const r = await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(send) }).catch(() => null), j = r ? await r.json().catch(() => ({})) : {};
      if (!r || !r.ok) { toast("No se pudo guardar. Inténtalo de nuevo."); return false; }
      if (j.user) { me = j.user; me.style = { ...(me.style || {}), ...send.style }; store.set("myStyle:" + me.id, me.style); }
    } else {
      try { store.set("guestName", patch.name); store.set("guestBio", patch.bio); store.set("guestHue", patch.hue); store.set("guestAvatar", patch.avatar); store.set("guestBanner", patch.banner); store.set("guestStyle", patch.style); }
      catch { toast("No hay espacio para esa imagen: prueba con una más pequeña."); return false; }
    }
    try { drawHeader(); } catch {}
    return true;
  };

  /* ================= 4. the first run ================= */
  const open = (cls, label) => {
    try {
      window.player?.pause?.(); window.__rpCur?.pause?.();
      document.querySelectorAll(".ytbg iframe").forEach((f) => f.remove());
    } catch {}
    const el = document.createElement("div"); el.className = "gs " + cls; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", label); el.tabIndex = -1;
    document.body.append(el); document.body.classList.add("gs-open"); return el;
  };
  const shut = (el, then) => { el.classList.add("bye"); document.body.classList.remove("gs-open"); setTimeout(() => { el.remove(); then && then(); }, 320); };
  let studio = null; // the open flow, for Back

  // While real work goes on behind it: the language, the first page, the pictures. Never longer than it needs to be.
  // one clean portrait per show, loaded and decoded ahead of time
  const filmOf = (x) => { const k = String(x.id); if (!FILM.has(k)) FILM.set(k, (async () => { let u = ""; try { const a = await artFor({ anilistId: x.id, title: x.title }, { title: { romaji: x.title } }); // a wide window (desktop, tablet in landscape) gets the landscape backdrop at full size: a w780 portrait
            // stretched over a 1920px window was the soft "intro" on desktop
            const wide = innerWidth > innerHeight * 1.1, px = innerWidth * (devicePixelRatio || 1);
            const art = wide ? (a && a.backdrop) || "" : (a && (a.posterClean || a.poster)) || "";
            u = art ? art.replace(/\/t\/p\/(original|w\d+)\//, wide ? (px > 1300 ? "/t/p/original/" : "/t/p/w1280/") : "/t/p/w780/") : ""; } catch {} const im = new Image(); im.alt = ""; im.src = u || x.poster; try { await im.decode(); return im; } catch { return null; } })()); return FILM.get(k).then((im) => im && im.cloneNode()); };
  const filmTop = async () => { try { for (const t of list64(await api("/top?range=month&limit=12")).slice(0, 3)) await filmOf({ id: idOf(t), title: t.title, poster: posterOf(t) }); } catch {} };
  const FILM = new Map();
  const waiting = (el, title, sub_, jobs, min, from = 0, to = 1) => new Promise((ok) => {
    el.classList.add("gs-waiting"); el.innerHTML = `<div class="gs-set" role="status"><div class="gs-film" aria-hidden="true"></div><div class="gs-set-t"><span class="gs-load" aria-hidden="true"><span>${window.REOTAKU_MARK || ""}</span><span class="f">${window.REOTAKU_MARK || ""}</span></span><h1>${esc(T(title))}</h1><p>${esc(T(sub_))}</p><small></small></div></div>`;
    const film = el.querySelector(".gs-film"), fill_ = el.querySelector(".gs-load .f"), lab = el.querySelector(".gs-set-t small"), t0 = performance.now(), state = jobs.map(() => 0);
    const level = (v) => fill_.style.setProperty("--p", (v * 100).toFixed(2) + "%");
    try { const had = from ? sessionStorage.getItem("gsFilm") : ""; if (had) { const im = new Image(); im.alt = ""; im.className = "in"; im.src = had; film.append(im); } } catch {}
    // the shows this person liked, whole screen, one after another
    (async () => {
      let xs = (prefs().liked || []).slice(-8).map((x) => ({ id: x.id, title: x.title, poster: x.poster }));
      if (xs.length < 3) { try { xs = xs.concat(list64(await api("/top?range=month&limit=12")).map((t) => ({ id: idOf(t), title: t.title, poster: posterOf(t) }))); } catch {} }
      let shown = 0; for (let k = 0; el.isConnected && xs.length && k < 40; k++) {
        const x = xs[k % xs.length]; const im = await Promise.race([filmOf(x), new Promise((r) => setTimeout(r, shown ? 4000 : 2600, null))]); if (!im) continue; if (!el.isConnected) return; im.className = im.naturalWidth < 400 ? "soft" : "";
        try { sessionStorage.setItem("gsFilm", im.src); } catch {} film.append(im); requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add("in"))); shown++; await new Promise((r) => setTimeout(r, 2300)); while (film.children.length > 2) film.firstChild.remove();
      }
    })();
    const say = () => { const k = state.indexOf(0), n = k < 0 ? "Casi listo" : jobs[k][0]; if (lab.dataset.n !== n) { lab.dataset.n = n; lab.classList.remove("in"); void lab.offsetWidth; lab.textContent = T(n); lab.classList.add("in"); } };
    let shown = from; const tick = () => { if (!el.isConnected) return; const real = state.filter(Boolean).length / jobs.length, time = Math.min(1, (performance.now() - t0) / min), goal = from + (to - from) * Math.min(real * .75 + time * .25, real === 1 ? time : .94); shown += (Math.max(goal, shown) - shown) * .07; level(shown); say(); if (real === 1 && time >= 1 && shown > to - .015) { level(to); setTimeout(ok, 320); return; } requestAnimationFrame(tick); };
    jobs.forEach(([, run], k) => Promise.race([Promise.resolve().then(run).catch(() => {}), new Promise((r) => setTimeout(r, 14000))]).then(() => { state[k] = 1; })); tick();
  });
  const until = async (test, ms = 9000) => { const t = performance.now(); while (performance.now() - t < ms) { try { if (test()) return true; } catch {} await new Promise((r) => setTimeout(r, 160)); } return false; };
  const pics = (sel, n) => until(() => { const xs = [...document.querySelectorAll(sel)].slice(0, n); return xs.length && xs.every((i) => i.complete); }, 8000);

  function first(from) {
    if (document.querySelector(".gs")) return;
    const st = fresh(), welcome = !from, el = open("gs-first", "Bienvenida");
    const langs = L() ? L().locales : [["es", "Español", "Hola"]];
    const again = welcome && sessionStorage.getItem("gsLang"), dev = String(navigator.language || "").slice(0, 2);
    let step = welcome ? 0 : 2, timer = 0, picked = L() ? (!again && !settings.uiLang && langs.some((l) => l[0] === dev) ? dev : L().language()) : "es"; const auto = welcome && L() && picked !== L().language(); if (auto) L().set(picked);
    const nav = (n) => `<header class="gs-top"><button type="button" class="gs-bk" aria-label="Atrás">${svgIcon(I.back, 24)}</button><div class="gs-dots" aria-hidden="true">${[2, 3, 4, 5].map((k) => `<i class="${k === n ? "on" : ""}"></i>`).join("")}</div><button type="button" class="gs-skip">Ahora no</button></header>`;
    const foot = (label, id = "gs-go") => `<footer class="gs-foot"><button type="button" class="gs-go ${id}">${label}</button></footer>`;
    const STEPS = [
      () => {
        el.innerHTML = `<div class="gs-wall" aria-hidden="true"><div class="gs-cols">${"<div></div>".repeat(4)}</div></div><div class="gs-hi"><span class="gs-mark">${window.REOTAKU_MARK || ""}</span><h1 translate="no"><span>${langs.find((l) => l[0] === picked)[2]}</span></h1><p>Todo tu anime, cine, series y manga, en tu idioma.</p><ul class="gs-feat">${[["M5 4.5v15l13-7.5z", "Anime, cine y series en 4K/HD", "Subtítulos y doblaje en tu idioma, episodios del día."], ["M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13z", "Manga y manhwa", "Capítulos al día, en un lector hecho para leer."], ["M12 4v11M7 10.5l5 5 5-5M5 20h14", "Sin conexión", "Guarda episodios y capítulos para verlos donde quieras."]].map(([d, t, x]) => `<li><span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></span><div><b>${t}</b><small>${x}</small></div></li>`).join("")}</ul><button type="button" class="gs-go">Empezar</button><button type="button" class="gs-alt">Ya tengo cuenta</button></div>`;
        let k = langs.findIndex((l) => l[0] === picked);
        timer = setInterval(() => { if (document.hidden || !el.isConnected) return; k = (k + 1) % langs.length; const h = el.querySelector(".gs-hi h1"); if (!h) return; const s = document.createElement("span"); s.lang = langs[k][0]; s.textContent = langs[k][2]; h.replaceChildren(s); }, 2400);
        el.querySelector(".gs-go").onclick = () => go(1);
        el.querySelector(".gs-alt").onclick = () => finish(() => { location.hash = "#/login"; });
        wall(el.querySelector(".gs-cols")); setTimeout(filmTop, 1500);
      },
      () => {
        el.innerHTML = `<header class="gs-top"><button type="button" class="gs-bk" aria-label="Atrás">${svgIcon(I.back, 24)}</button></header><div class="gs-body"><h1>Elige tu idioma</h1><p class="gs-sub">Se usará en la app y en los subtítulos. Puedes cambiarlo en Ajustes.</p><div class="gs-list" role="radiogroup">${langs.map(([c, n, hi]) => `<button type="button" role="radio" aria-checked="${c === picked}" data-c="${c}" translate="no"><span><b lang="${c}">${n}</b><small lang="${c}">${hi}</small></span>${svgIcon(I.check, 22)}</button>`).join("")}</div></div>${foot("Continuar")}`;
        el.querySelector(".gs-list").onclick = (e) => {
          const b = e.target.closest("[data-c]");
          if (!b || b.dataset.c === picked) return;
          picked = b.dataset.c;
          L() && L().set(picked);
          try { window.GL && GL.set("dubLang", picked); } catch {}
          st.audio = /^(ja|vi|ko|zh|tr)$/.test(picked) ? "sub" : "dub";
          STEPS[1]();
          wire();
        };
      },
      () => {
        warmHome(); el.innerHTML = `${nav(2)}<div class="gs-body"><h1>Crea tu perfil</h1>${card(st)}<label class="gs-field"><span>Nombre</span><input maxlength="32" placeholder="¿Cómo te llamamos?" value="${esc(st.name)}" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><section data-s="avatar"></section></div>${foot("Continuar")}`;
        const i = el.querySelector(".gs-field input"), b = el.querySelector(".gs-go");
        const ok = () => { b.disabled = !st.name; }; ok();
        i.oninput = () => { st.name = i.value.trim(); paint(el, st); ok(); }; i.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") i.blur(); };
        S.avatar(el.querySelector("[data-s]"), st, () => paint(el, st)); paint(el, st);
      },
      () => {
        el.innerHTML = `${nav(3)}<div class="gs-body"><h1>Dale tu estilo</h1>${card(st)}<p class="gs-cap">Marco</p><section data-s="frame"></section><section data-s="color"></section><p class="gs-cap">Portada</p><section data-s="cover"></section></div>${foot("Continuar")}`;
        const r = () => paint(el, st); ["frame", "color", "cover"].forEach((k) => S[k](el.querySelector(`[data-s=${k}]`), st, r)); r();
      },
      () => {
        el.innerHTML = `${nav(4)}<div class="gs-body"><h1>¿Qué te gusta ver?</h1><p class="gs-sub">Elige al menos tres géneros y afinaremos tus recomendaciones.</p><section data-s="taste"></section></div>${foot("Continuar")}`;
        const b = el.querySelector(".gs-go"), ok = () => { b.disabled = st.genres.length < 3; }; ok(); S.taste(el.querySelector("[data-s]"), st, ok);
      },
      () => {
        el.innerHTML = `${nav(5)}<div class="gs-body gs-tt"><h1>¿Te gusta?</h1><section data-s="deck"></section></div>${foot("Terminar")}`;
        const b = el.querySelector(".gs-go"), ok = () => { const n = st.di || 0; b.disabled = n < 5; }; ok(); S.deck(el.querySelector("[data-s]"), st, ok);
      },
      () => {
        window.__deferredFirstHome = false; studio = { back: () => true };
        waiting(el, "Preparándolo todo", "Espera un momento, no tardará mucho.", [
          ["Guardando tus gustos", () => new Promise((r) => setTimeout(r, 700))],
          ["Eligiendo series para ti", async () => { try { drawHeader(); } catch {} const row = document.querySelector("#app #rPick"); if (row && document.querySelector("#app > .hero.ready")) { // the home is already there: only the picks are new
            const sec = row.closest(".sec"), h = sec && sec.querySelector("h2"); if (h) h.textContent = "Elegido para " + (st.name || "ti"); if (sec) sec.style.removeProperty("display"); try { await Promise.race([new Promise((r) => setTimeout(r, 5000)), fill("#rPick", async () => (typeof freshPicks === "function" ? freshPicks(18) : recommend(18)), (t) => posterCard(t))]); } catch {} return; }
          if (location.hash.replace(/^#?\/?/, "")) location.hash = "#/"; try { route(); } catch {} await until(() => document.querySelectorAll("#app .sec .rail .pc, #app .sec .rail .lc").length > 8); }],
          ["Descargando las portadas", async () => { await until(() => document.querySelector("#app > .hero.ready .hx105-l.in, #app > .hero.ready .still.in"), 13000); await pics("#app .sec img", 8); }],
          ["Poniendo los nombres en tu idioma", () => (picked === "es" ? null : until(() => Object.keys(store.get("glNames", {}) || {}).length > 24, 7000))],
        ], 3600).then(() => { el.classList.add("gs-out"); setTimeout(() => finish(null, true), 560); });
      },
    ];
    let warmed = false; const warmHome = () => { if (warmed) return; warmed = true; setTimeout(() => { window.__deferredFirstHome = false; if (!el.isConnected) return; if (!prefs().done) store.set("prefs", { ...store.get("prefs", {}), done: true, skipped: true }); try { route(); } catch {} }, 1200); };
    const wire = () => {
      const bk = el.querySelector(".gs-bk"); if (bk) { bk.onclick = back; if (step === 2 && !welcome) bk.style.visibility = "hidden"; }
      const sk = el.querySelector(".gs-skip"); if (sk) sk.onclick = async () => { if (!welcome) return finish(); if (step < 4) return go(4); if (st.name || st.genres.length) await persist(st, true); go(6); };
      const b = el.querySelector(".gs-foot .gs-go"); if (b) b.onclick = async () => {
        if (step === 1 && (picked !== loadedIn || auto)) {
          try { sessionStorage.setItem("gsLang", "1"); } catch {} const n = langs.find((l) => l[0] === picked); studio = { back: () => true };
          await waiting(el, "Preparando tu idioma", "Espera un momento, no tardará mucho.", [[n[1], () => new Promise((r) => setTimeout(r, 500))]], 1200, 0, .45); location.reload(); return;
        }
        if (step === 5) { b.disabled = true; if (!(await persist(st, true))) { b.disabled = false; return; } }
        go(step + 1);
      };
    };
    const go = (n, dir = 1) => {
      clearInterval(timer); step = n; el.dataset.step = n;
      el.classList.remove("fwd", "rev"); void el.offsetWidth; el.classList.add(dir > 0 ? "fwd" : "rev");
      STEPS[n](); wire(); const b = el.querySelector(".gs-body"); if (b) b.scrollTop = 0;
    };
    const back = () => { if (step === 0) return "leave"; if (step === 6) return true; if (step > (welcome ? 0 : 2)) go(step - 1, -1); else if (!welcome) finish(); return true; };
    const finish = (then, ready) => {
      clearInterval(timer); studio = null;
      if (welcome) { if (L()) L().set(picked); store.set("hello106", 1); store.set("intro40", 1); }
      if (!prefs().done) store.set("prefs", { ...store.get("prefs", {}), done: true, skipped: true });
      window.__deferredFirstHome = false;
      shut(el, then || null); if (!then && !ready) { try { route(); } catch {} }
    };
    studio = { back };
    if (again) { sessionStorage.removeItem("gsLang"); el.classList.add("fresh", "keep"); studio = { back: () => true }; const av = api("/top?range=month&limit=28"); waiting(el, "Preparando tu idioma", "Espera un momento, no tardará mucho.", [[langs.find((l) => l[0] === picked)[1], () => av], ["Cargando los textos", () => until(() => document.readyState === "complete", 5000)]], 1700, .45).then(() => { el.classList.remove("gs-waiting"); studio = { back }; go(2); }); return; }
    go(step);
    if (welcome) el.classList.add("fresh");
  }
  /* Desktop welcome wall: an endless, draggable grid of covers drawn in WebGL, with the edges bulged like a
     fisheye and the colour channels split at the rim. Adapted from "Fisheye Chromatic Card Grid" (Cue cue059,
     React + three.js) into plain WebGL: two passes (cards into a texture, then the lens), no libraries.
     Returns false when WebGL is not available, and the poster columns are used instead. */
  const glGallery = (host, imgs) => {
    const cv = document.createElement("canvas");
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    let card, lens;
    try {
      // one card: a rect in pixels, its cover cropped to fill, rounded corners by distance field
      card = prog(`attribute vec2 a;uniform vec4 R;uniform vec2 S;varying vec2 v;
        void main(){v=a;vec2 p=R.xy+a*R.zw;gl_Position=vec4(p/S*2.-1.,0.,1.);gl_Position.y*=-1.;}`,
        `precision highp float;uniform sampler2D T;uniform vec4 R;uniform float L,K,F,B;varying vec2 v;
        void main(){vec2 q=(v-.5)*R.zw;vec2 d=abs(q)-R.zw*.5+K;float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-K;
          float m=1.-smoothstep(-1.,.5,sd);vec2 uv=vec2(v.x,(v.y-.5)*F+.5);
          vec3 c=mix(vec3(.11,.11,.12),texture2D(T,uv).rgb,L)*B;gl_FragColor=vec4(c*m,m);}`);
      // the lens: barrel bulge growing toward the edges, red and blue pulled apart there (same maths as cue059)
      lens = prog(`attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0.,1.);}`,
        `precision mediump float;uniform sampler2D T;uniform vec2 S;varying vec2 v;
        void main(){vec2 p=v*2.-1.;float r=max(abs(p.x),abs(p.y));float e=smoothstep(.45,1.2,r);
          vec2 w=(p/(1.+.13*e*r*r))*.5+.5;vec2 o=normalize(p+1e-5)*e*e*.006;
          vec3 c=vec3(texture2D(T,w+o).r,texture2D(T,w).g,texture2D(T,w-o).b);
          float vig=1.-smoothstep(.55,1.3,length(p*vec2(.9,1.)));float left=.42+.58*smoothstep(.04,.62,v.x);gl_FragColor=vec4(c*(.6+.4*vig)*left,1.);}`);
    } catch (e) { console.warn("welcome gallery", e); return false; }
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const U = (p, n) => gl.getUniformLocation(p, n);
    const cu = { R: U(card, "R"), S: U(card, "S"), L: U(card, "L"), K: U(card, "K"), F: U(card, "F"), B: U(card, "B"), T: U(card, "T") }, lu = { S: U(lens, "S"), T: U(lens, "T") };
    const ca = gl.getAttribLocation(card, "a"), la = gl.getAttribLocation(lens, "a");

    // covers: one texture each, faded in as it arrives (mipmaps keep the small cards from shimmering)
    const tex = imgs.map((src) => {
      const t = { id: gl.createTexture(), on: 0, at: 0, ar: 1.5 };
      gl.bindTexture(gl.TEXTURE_2D, t.id);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([28, 28, 30, 255]));
      const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
      im.onload = () => {
        if (!im.naturalWidth) return;
        gl.bindTexture(gl.TEXTURE_2D, t.id);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } catch { return; }
        const pot = (n) => (n & (n - 1)) === 0;
        if (pot(im.naturalWidth) && pot(im.naturalHeight)) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        t.ar = im.naturalHeight / im.naturalWidth; t.on = 1; t.at = performance.now();
      };
      im.src = src;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    });

    // offscreen target for the lens pass, resized with the panel
    const fbT = gl.createTexture(), fb = gl.createFramebuffer();
    let W = 0, H = 0, k = 1;
    const size = () => {
      const r = host.getBoundingClientRect(); k = Math.min(devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k));
      if (w === W && h === H) return; W = cv.width = w; H = cv.height = h;
      gl.bindTexture(gl.TEXTURE_2D, fbT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fbT, 0);
    };

    // camera, drag with inertia, slow drift when left alone
    let cx = 0, cy = 0, vx = 0, vy = 0, drag = null, last = performance.now(), raf = 0, hold = 0;
    // the pointer: parallax (the grid leans toward it) and the card under it lifts and brightens
    let mx = -1, my = -1, px = 0, py = 0, moved = 0; const lift = new Map();
    cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * k; my = (e.clientY - r.top) * k; });
    cv.addEventListener("pointerleave", () => { mx = my = -1; });
    const DRIFT = still ? [0, 0] : [0.018, -0.011]; // px per ms
    const down = (e) => { if (e.button > 0) return; drag = { x: e.clientX, y: e.clientY, t: performance.now() }; vx = vy = 0; cv.setPointerCapture(e.pointerId); cv.classList.add("drag"); };
    const move = (e) => {
      if (!drag) return; const now = performance.now(), dt = Math.max(1, now - drag.t);
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; cx -= dx; cy -= dy;
      vx = vx * .6 + (-dx / dt) * .4; vy = vy * .6 + (-dy / dt) * .4; drag = { x: e.clientX, y: e.clientY, t: now };
    };
    const up = () => { if (!drag) return; drag = null; hold = performance.now(); cv.classList.remove("drag"); };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", (e) => { e.preventDefault(); vx += e.deltaX * .004; vy += e.deltaY * .004; }, { passive: false });

    const frame = (now) => {
      if (!cv.isConnected) { gl.getExtension("WEBGL_lose_context")?.loseContext(); return; }
      raf = requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      const dt = Math.min(48, now - last); last = now;
      if (!drag) {
        const fric = Math.pow(.94, dt / 16.7); vx *= fric; vy *= fric;
        const ease = Math.min(1, (now - hold) / 1600); // drift fades back in after a throw
        cx += (vx + DRIFT[0] * ease) * dt; cy += (vy + DRIFT[1] * ease) * dt;
      }
      size();
      // pass 1: the cards
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, W, H);
      gl.clearColor(.043, .047, .063, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(card); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(ca); gl.vertexAttribPointer(ca, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(cu.S, W, H); gl.uniform1f(cu.K, 18 * k); gl.uniform1i(cu.T, 0); gl.activeTexture(gl.TEXTURE0);
      const cw = Math.max(150, Math.min(210, W / k / 4.6)) * k, chh = cw * 1.5, gx = 18 * k, sx = cw + gx, sy = chh + gx;
      const cols = Math.ceil(W / sx) + 2, rows = Math.ceil(H / sy) + 2, per = Math.max(cols, 5);
      const tx = mx < 0 ? 0 : (mx / W - .5) * 46 * k, ty = my < 0 ? 0 : (my / H - .5) * 46 * k, pe = 1 - Math.pow(.9, dt / 16.7);
      px += (tx - px) * pe; py += (ty - py) * pe;
      const ox = cx * k + px, oy = cy * k + py;
      const c0 = Math.floor(ox / sx) - 1, r0 = Math.floor(oy / sy) - 2;
      for (let c = c0; c < c0 + cols + 1; c++) {
        const stag = ((c % 2) + 2) % 2 ? sy * .5 : 0;
        for (let r = r0; r < r0 + rows + 2; r++) {
          const x = c * sx - ox, y = r * sy + stag - oy;
          if (x > W || y > H || x + cw < 0 || y + chh < 0) continue;
          const n = ((c * 7 + r * 13) % imgs.length + imgs.length) % imgs.length, t = tex[n];
          const key = c + "," + r, over = !drag && mx >= x && mx <= x + cw && my >= y && my <= y + chh;
          let a = lift.get(key) || 0; a += ((over ? 1 : 0) - a) * (1 - Math.pow(.82, dt / 16.7));
          if (a < .002 && !over) lift.delete(key); else lift.set(key, a);
          gl.bindTexture(gl.TEXTURE_2D, t.id);
          const g = a * .06; gl.uniform4f(cu.R, x - cw * g / 2, y - chh * g / 2, cw * (1 + g), chh * (1 + g));
          gl.uniform1f(cu.B, .86 + .24 * a);
          gl.uniform1f(cu.L, t.on ? Math.min(1, (now - t.at) / 500) : 0);
          gl.uniform1f(cu.F, Math.min(1, 1.5 / t.ar)); // crop taller covers to 2:3 instead of squashing
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      gl.disable(gl.BLEND);
      // pass 2: the lens, to the screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      gl.useProgram(lens); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, fbT); gl.uniform1i(lu.T, 0); gl.uniform2f(lu.S, W, H);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    cv.className = "gs-gl";
    host.append(cv); host.classList.add("gl");
    const hint = document.createElement("span"); hint.className = "gs-hint"; hint.setAttribute("aria-hidden", "true");
    hint.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/></svg>';
    hint.append(document.createTextNode(window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Arrastra para explorar") : "Arrastra para explorar"));
    host.parentNode.append(hint);
    cv.addEventListener("pointerdown", () => hint.classList.add("gone"), { once: true });
    size(); raf = requestAnimationFrame(frame);
    requestAnimationFrame(() => cv.classList.add("in"));
    return true;
  };
  const wall = async (cols) => {
    if (!cols) return;
    let xs = []; try { xs = list64(await api("/top?range=month&limit=" + (innerWidth < 700 ? 28 : 48))); } catch {}
    // big screens get AniList's largest cover (the medium one is 230px wide and goes soft on a desktop window)
    const big = innerWidth >= 700 || (devicePixelRatio || 1) >= 2.5;
    const imgs = xs.map((t) => { const p = posterOf(t); return p && big ? p.replace("/cover/medium/", "/cover/large/") : p; }).filter((u, i, all) => u && all.indexOf(u) === i); if (imgs.length < 8 || !cols.isConnected) return;
    if (document.documentElement.classList.contains("app-desktop") && innerWidth >= 1000 && cols.closest(".gs-first") && glGallery(cols.parentNode, imgs)) { cols.remove(); return; }
    let columns = 0;
    const render = () => {
      const count = innerWidth < 700 ? 4 : Math.min(12, imgs.length, Math.max(3, Math.ceil((cols.clientWidth || innerWidth) / 250))); // sized to the wall's own width (the desktop welcome gives it the right half only) // wider columns: fewer, larger, sharper posters
      if (count === columns) return;
      columns = count;
      cols.style.setProperty("--gs-columns", count);
      cols.innerHTML = Array.from({ length: count }, (_, k) => {
        const group = imgs.filter((_, i) => i % count === k).slice(0, 8);
        while (group.length < 6) group.push(imgs[(k * 5 + group.length * 7) % imgs.length]); // full columns: no holes at the bottom while they drift
        if (count > 4) while (group.length < 4) group.push(imgs[(k + group.length * 3) % imgs.length]);
        return `<div>${[...group, ...group].map((src) => `<img src="${esc(src)}" alt="" decoding="async">`).join("")}</div>`;
      }).join("");
    };
    render();
    const resize = new ResizeObserver(() => {
      if (cols.isConnected) render();
      else resize.disconnect();
    });
    resize.observe(cols);
    const first = [...cols.querySelectorAll("img")].slice(0, 12);
    await Promise.race([Promise.all(first.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 3500))]);
    if (cols.isConnected) cols.classList.add("in");
  };

  /* ================= 5. the editor ================= */
  function edit() {
    if (document.querySelector(".gs")) return;
    const st = fresh(), was = JSON.stringify(st), el = open("gs-edit", "Editar perfil");
    const TABS = [["avatar", "Avatar"], ["frame", "Marco"], ["color", "Color"], ["cover", "Portada"], ["data", "Datos"]];
    el.innerHTML = `<header class="gs-top"><button type="button" class="gs-cancel">Cancelar</button><b>Editar perfil</b><button type="button" class="gs-save">Guardar</button></header><div class="gs-body">${card(st)}<div class="gs-tabs">${seg(TABS, "avatar", "main")}</div><section data-s></section></div>`;
    const sec = el.querySelector("[data-s]"), r = () => paint(el, st);
    const show = (k) => {
      if (k === "data") {
        sec.innerHTML = `<label class="gs-field"><span>Nombre</span><input data-f="name" maxlength="32" value="${esc(st.name)}" autocomplete="nickname"></label><label class="gs-field"><span>Biografía</span><input data-f="bio" maxlength="200" value="${esc(st.bio)}" placeholder="Tu serie favorita, una opinión…"></label>`;
        sec.querySelectorAll("input").forEach((i) => { i.oninput = () => { st[i.dataset.f] = i.value.trim(); r(); }; i.onkeydown = (e) => e.stopPropagation(); });
      } else S[k](sec, st, r);
    };
    const bye = () => { studio = null; shut(el); };
    el.querySelector("[data-seg=main]").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; press(el.querySelector("[data-seg=main]"), b, "aria-selected"); sec.replaceChildren(); sec.onclick = null; show(b.dataset.k); };
    el.querySelector(".gs-cancel").onclick = bye;
    el.querySelector(".gs-save").onclick = async (e) => { e.target.disabled = true; if (JSON.stringify(st) === was) return bye(); if (await persist(st, false)) { bye(); toast("Perfil guardado"); try { route(); } catch {} } else e.target.disabled = false; };
    studio = { back: () => (bye(), true) }; show("avatar"); r();
  }
  editProfile = window.editProfile = edit;
  onboarding = window.onboarding = function (force) { if (force) first(2); };
  window.glStudioBack = () => (studio ? studio.back() || true : false);
  window.glFirstRun = first;
  addEventListener("hashchange", () => { const e = document.querySelector(".gs-edit"); if (e) { studio = null; shut(e); } });

  /* ================= 6. profile page: cover, name and level in one hero ================= */
  try {
    const page = window.pageProfile;
    window.pageProfile = pageProfile = async function (u) {
      const r = await page.apply(this, arguments);
      const hero = document.querySelector("#app .pr-hero"), body = document.querySelector("#app .wrap.pr"); if (!hero || !body || hero.classList.contains("gp")) return r;
      hero.classList.add("gp"); body.classList.add("gp-b");
      const xp = body.querySelector(".pr-xp"), id = hero.querySelector(".pr-id");
      if (xp && id) {
        const bar = xp.querySelector(".pr-bar i"), pct = (bar && bar.style.width) || "0%", rank = ((hero.querySelector(".as-lbl") || {}).textContent || "").trim();
        const lv = document.createElement("div"); lv.className = "gp-lv";
        lv.innerHTML = `<div><b>${esc(xp.querySelector("b").textContent)}</b><span>${esc(rank)}</span></div><i><u style="width:${esc(pct)}"></u></i>`;
        id.after(lv);
      }
      hero.querySelectorAll(".pr-act").forEach((b) => { if (b.matches('[href="#/settings"], #prShare')) { b.classList.add("icon"); b.setAttribute("aria-label", b.textContent.trim()); } });
      const stats = body.querySelector(".pr-stats"), start = body.querySelector(".pr-start");
      if (stats) {
        body.prepend(stats);
        if (!body.querySelector(".pr-recap")) {
          try {
            const L = typeof lib !== "undefined" ? lib : window.lib;
            const hist = (L && typeof L.history === "function") ? L.history() : [];
            const libList = (L && typeof L.all === "function") ? Object.values(L.all() || {}) : [];
            const days = new Set();
            let moviesWatched = 0;
            const gCounts = {};
            const nowDay = Math.floor(Date.now() / 86400000);
            for (const h of hist) {
              if (h && h.at) days.add(Math.floor(h.at / 86400000));
              if (h && /^catalog:movie:/i.test(String(h.id || ""))) moviesWatched++;
            }
            for (const item of libList) {
              if (item && (item.format === "MOVIE" || /^catalog:movie:/i.test(String(item.id || "")))) moviesWatched++;
              for (const g of (item?.genres || [])) gCounts[g] = (gCounts[g] || 0) + 1;
            }
            let streakDays = 0;
            for (let d = nowDay; days.has(d) || (d === nowDay && days.has(d - 1)); d--) {
              if (days.has(d)) streakDays++; else if (d < nowDay) break;
            }
            const tLoc = (s) => (window.REOTAKU_LOCALE && REOTAKU_LOCALE.translate(s)) || s;
            const topGenres = Object.entries(gCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => typeof genreLabel === "function" ? genreLabel(g) : g);
            if (streakDays || moviesWatched || topGenres.length) {
              const rc = document.createElement("div");
              rc.className = "pr-recap";
              rc.innerHTML =
                (streakDays ? `<span class="pr-rchip"><b>${streakDays}</b> <em>${esc(tLoc("días seguidos"))}</em></span>` : "") +
                (moviesWatched ? `<span class="pr-rchip"><b>${moviesWatched}</b> <em>${esc(tLoc("Películas vistas"))}</em></span>` : "") +
                topGenres.map((g) => `<span class="pr-rchip">${esc(g)}</span>`).join("");
              stats.after(rc);
            }
          } catch {}
        }
        if (start) (body.querySelector(".pr-recap") || stats).after(start);
      }
      return r;
    };
  } catch (e) { console.warn("profile", e); }

  if (!root.classList.contains("app-desktop") && !store.get("hello106")) first();
})();
