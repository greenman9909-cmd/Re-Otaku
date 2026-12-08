// The release gate. Opens the real app on the emulator and refuses the build when any of the promises below is broken.
//   node tools/gate.mjs [port] [lang]      exit code 0 = every promise kept
import fs from "fs";
const port = process.argv[2] || 9333, lang = process.argv[3] || "";
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl); let id = 0; const wait = {}; const errors = [];
await new Promise((r) => (ws.onopen = r));
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (wait[m.id]) { wait[m.id](m.result); delete wait[m.id]; } if (m.method === "Runtime.exceptionThrown") { const d = m.params.exceptionDetails, t = (d.exception && d.exception.description || d.text || "").split("\n")[0]; if (!/AbortError|play\(\) request|NotAllowedError|Failed to fetch|NetworkError/.test(t)) errors.push(t + " @" + (d.url || "").split("/").pop() + ":" + d.lineNumber); } };
const call = (method, params = {}) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const ev = async (x) => { const r = await call("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
await call("Runtime.enable");
const out = []; let bad = 0; const check = (name, ok, info = "") => { if (!ok) bad++; out.push(`${ok ? "ok  " : "FAIL"}  ${name}${info ? "  —  " + info : ""}`); console.log(out[out.length - 1]); };
const go = (h, ms = 6500) => ev(`(async()=>{location.hash=${JSON.stringify(h)};await new Promise(r=>setTimeout(r,${ms}));scrollTo(0,0);return 1})()`);
if (lang) { await ev(`(REOTAKU_LOCALE.set(${JSON.stringify(lang)}),setTimeout(()=>location.reload(),100),1)`); await new Promise((r) => setTimeout(r, 9000)); }
const L = await ev("REOTAKU_LOCALE.language()");

/* 1. every aired episode has a name, every series has its cast, score, related tab */
const SHOWS = [185874, 172192, 154587, 269, 21, 16498, 195604, 151807, 182255, 21087];
for (const s of SHOWS) {
  const t0 = Date.now(); await go("#/title/" + s, 600);
  const r = await ev(`(async()=>{const t=performance.now();let first=0,o={};for(let i=0;i<150;i++){await new Promise(r=>setTimeout(r,100));const eps=[...document.querySelectorAll('#app .dpage a.ep[data-ep]')].slice(0,12),h=eps.map(e=>(e.querySelector('h4')||{}).textContent||''),wait=eps.filter(e=>e.querySelector('h4.ep-wait')).length;o={n:eps.length,wait,none:h.filter(x=>glGeneric(x)).length,names:h.slice(0,2),cast:document.querySelectorAll('.cast106-r figure:not(.sk)').length,title:!!document.querySelector('#dTitle img.tlogo, #dTitle h1')&&document.querySelector('#dTitle').textContent.trim().length+document.querySelectorAll('#dTitle img').length>0,score:/★/.test((document.querySelector('.gl-facts')||{}).textContent||''),tabs:document.querySelectorAll('#app .tabs button').length,thumbs:eps.slice(0,4).filter(e=>{const im=e.querySelector('.th img'),c=getComputedStyle(e.querySelector('.th'));return im&&im.naturalWidth>0&&+c.opacity>.9}).length};if(o.n&&!o.wait&&!o.none&&o.cast&&!first){first=Math.round(performance.now()-t);}if(first&&o.thumbs>=Math.min(4,o.n)&&o.score)break}o.ms=first;const st=await glZip(${s}).catch(()=>({}));o.known=Object.keys(st).filter(k=>+k<=12&&st[k].syn).length;return o})()`);
  check(`title ${s}`, r.n > 0 && !r.wait && r.none <= Math.max(0, r.n - r.known) && r.cast > 0 && r.score && r.title && r.tabs >= 2 && r.thumbs >= Math.min(4, r.n), `episodes ${r.n}, unnamed ${r.none}, cast ${r.cast}, score ${r.score}, pictures ${r.thumbs}, ready in ${r.ms} ms, "${r.names.join('" / "')}"`);
}
/* 2. the player names the episode, starts at 1080p or the best the source has, and survives jumps without changing size */
for (const [s, e] of [[172192, 8], [185874, 10], [154587, 2]]) {
  await go(`#/watch/${s}/${e}`, 1500);
  const r = await ev(`(async()=>{let v=null;for(let i=0;i<220;i++){await new Promise(r=>setTimeout(r,100));v=document.querySelector('#player video');const b=document.querySelector('.rp-rs-go');if(b&&b.offsetParent)b.click();if(v&&v.readyState>2&&v.videoWidth)break}if(!v)return {no:1};v.muted=true;try{await v.play()}catch{}await new Promise(r=>setTimeout(r,1500));const p=document.querySelector('.rp'),sizes=new Set([v.videoWidth+'x'+v.videoHeight]);let max=0;try{max=Math.max(0,...(window.__rp&&__rp.hls?__rp.hls.levels.map(l=>l.height):[]))}catch{}for(const t of [300,900,120,700]){v.currentTime=t;for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,100));if(!v.seeking&&v.readyState>2)break}sizes.add(v.videoWidth+'x'+v.videoHeight)}const at=v.currentTime;await new Promise(r=>setTimeout(r,2500));return {name:(document.querySelector('.wtitle h1')||{}).textContent,moves:v.currentTime>at+.5,sizes:[...sizes],blur:[...document.querySelectorAll('.rp *')].filter(x=>getComputedStyle(x).backdropFilter!=='none').length,q:(document.querySelector('.rp-resolution')||{}).textContent,err:!!document.querySelector('.playback-error,.rp-err')}})()`);
  check(`player ${s}/${e}`, !r.no && r.moves && r.sizes.length === 1 && !r.blur && !r.err && !(await ev(`glGeneric(${JSON.stringify(r.name || "")})`)), r.no ? "no video" : `${r.name} · ${r.sizes.join(",")} · ${r.q} · blur ${r.blur}`);
}
/* 3. pages are quiet, complete, inside the screen and in one language */
const SP = /[¿¡ñ]|\b(de la|del|los|las|una|para|más|aún|capítulos?|episodios|temporada|géneros?|películas?|buscar|guardar|todavía|desde|hoy|mañana|quitar|favorito|pendientes|abandonados|tendencia|finalizada|mensaje|ajustes|vuelve|días|ver todos|ver menos)\b/i;
for (const h of ["#/", "#/browse", "#/movies", "#/latest", "#/schedule", "#/library", "#/community", "#/settings", "#/profile", "#/search", "#/stats", "#/help", "#/descargas", "#/together", "#/title/172192", "#/title/185874"]) {
  await go(h, 6500);
  const r = await ev(`(async()=>{let n=0;const mo=new MutationObserver(ms=>{n+=ms.filter(m=>!(m.target.className&&/cl-cd|frost|rp-/.test(String(m.target.className)))).length});mo.observe(document.body,{childList:true,subtree:true,characterData:true});await new Promise(r=>setTimeout(r,2000));mo.disconnect();const txt=[],seen=new Set(),tw=document.createTreeWalker(document.querySelector('#app'),4);let k;while(k=tw.nextNode()){const t=k.nodeValue.trim(),e=k.parentElement;if(t.length<3||!e||!e.offsetParent||e.closest('script,style,[translate=no],.m51,.gcm article,.gc-post,.cm,[data-ep3],h3,.lc-info,.hr-com'))continue;if(!seen.has(t)){seen.add(t);txt.push(t)}}return {rate:Math.round(n/2),w:document.documentElement.scrollWidth-innerWidth,len:document.querySelector('#app').innerText.trim().length,txt,bad:(document.querySelector('#app').innerText.match(/.{0,18}(undefined|NaN|\\[object).{0,18}/)||[])[0]||'',imgs:[...document.querySelectorAll('#app img')].filter(i=>{const b=i.getBoundingClientRect();return b.width>40&&b.top<innerHeight&&b.bottom>0&&b.left<innerWidth&&b.right>0&&i.complete&&!i.naturalWidth&&i.src&&getComputedStyle(i).opacity!=='0'}).length}})()`);
  const es = L === "es" ? [] : r.txt.filter((t) => SP.test(t));
  check(`page ${h}`, r.rate < 12 && r.w <= 1 && r.len > 20 && !r.bad && !es.length && !r.imgs, `rewrites ${r.rate}/s, overflow ${r.w}, broken pictures ${r.imgs}${r.bad ? ", " + r.bad : ""}${es.length ? ", Spanish: " + es.slice(0, 4).join(" | ") : ""}`);
}
/* 3b. the picture: what the decoder draws has the size of the stream, in every way of playing, and is never one flat green */
{
  await go("#/watch/185874/9", 1500);
  const r = await ev(`(async()=>{const W=m=>new Promise(r=>setTimeout(r,m));let v=null;for(let i=0;i<220;i++){await W(100);const b=document.querySelector('.rp-rs-go');if(b&&b.offsetParent)b.click();v=document.querySelector('#player video');if(v&&v.readyState>2&&v.videoWidth)break}if(!v)return {no:1};v.muted=true;await v.play().catch(()=>{});await W(1500);const k=document.createElement('canvas');k.width=64;k.height=36;const x=k.getContext('2d',{willReadFrequently:true});const o={n:0,green:0,wrong:0,levels:__rp.hls.levels.length,out:0,ink:0};const look=()=>{if(v.readyState<2||!v.videoWidth)return;x.drawImage(v,0,0,64,36);const d=x.getImageData(0,0,64,36).data;let g=0;for(let i=0;i<d.length;i+=4)if(d[i+1]>50&&d[i]<d[i+1]*.45&&d[i+2]<d[i+1]*.45)g++;o.n++;if(g/2304>.8)o.green++;if(__rp._expect&&!__rp._right()&&!document.querySelector('.rp-held'))o.wrong++};const t=setInterval(look,120);const f=document.querySelector('.rp-fs');f.click();await W(2500);const e=document.querySelector('.rp').getBoundingClientRect();o.out=Math.round(Math.abs(innerWidth-e.width)+Math.abs(innerHeight-e.height));for(const s of [60,518,900]){v.currentTime=s;await W(1800)}for(const q of [720,1080]){__rp.setQuality(q);await W(3500)}f.click();await W(1500);clearInterval(t);o.ink=document.querySelectorAll('.rp-ink').length;return o})()`);
  check("the picture is always right", !r.no && r.n > 20 && !r.green && !r.wrong && r.levels === 1 && r.out < 3 && r.ink === 0, JSON.stringify(r));
}
/* 4. discovery */
await go("#/browse", 5000);
const inf = await ev(`(async()=>{let n=[];for(let i=0;i<5;i++){scrollTo(0,document.documentElement.scrollHeight);await new Promise(r=>setTimeout(r,3200));n.push(document.querySelectorAll('.xp-grid .xpc').length)}return n})()`);
check("browse keeps loading", inf[4] > inf[0] + 40, inf.join(" → "));
const th = await ev(`(async()=>{const o={};for(const q of ['high school boy','military','instituto','time travel','revenge','vampire'])o[q]=(await glThemes.understand(q)).slice(0,3);return o})()`);
check("themes are understood", Object.values(th).every((x) => x.length), JSON.stringify(th));
await go("#/browse?tags=School,Male%20Protagonist", 7000); const tg = await ev("document.querySelectorAll('.xp-grid .xpc').length"); check("themes give results", tg >= 8, tg + " shows");
await go("#/schedule", 7000); const cal = await ev(`(async()=>{const a=document.querySelectorAll('.cl-d').length;for(let i=0;i<8&&document.querySelectorAll('.cl-d').length<=a;i++){scrollTo(0,document.documentElement.scrollHeight);await new Promise(r=>setTimeout(r,3000))}return [a,document.querySelectorAll('.cl-d').length,document.querySelectorAll('.cl-c').length,!!document.querySelector('.cl-hero img')]})()`); check("calendar goes on", cal[1] > cal[0] && cal[2] > 40 && cal[3], cal.join(", "));
/* 5. names people chose stay as they are */
check("names are not translated", await ev(`(async()=>{location.hash='#/profile';await new Promise(r=>setTimeout(r,4000));const h=document.querySelector('.pr-id h1'),want=(typeof me!=='undefined'&&me?me.name:store.get('guestName',''));return !want||!h||h.textContent.trim()===want})()`));
check("account picture in the bar", await ev(`(()=>{const b=document.querySelector('#hdr .gl-me');const has=(typeof me!=='undefined'&&me)||store.get('guestName','');return !has||!!b.querySelector('.av')})()`));
check("no script errors", !errors.length, [...new Set(errors)].slice(0, 4).join(" | "));
fs.writeFileSync(new URL("../qa/gate-" + L + ".txt", import.meta.url), out.join("\n"));
console.log(`\n${L}: ${out.length - bad} of ${out.length} promises kept`); ws.close(); process.exit(bad ? 1 : 0);
