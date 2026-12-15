(() => {
'use strict';
const C=window.SITE||{},$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fixedLang=document.documentElement.dataset.fixedLang;
let stored;try{stored=localStorage.getItem('reotaku_site_language')}catch{}
let es=fixedLang?fixedLang==='es':(stored||navigator.language).startsWith('es');
const originals=new Map($$('[data-es]').map(e=>[e,e.innerHTML]));
const translatedAttributes=['alt','aria-label'].flatMap(attr=>{
  const key=attr==='alt'?'data-alt-es':'data-aria-es';
  return $$('['+key+']').map(element=>({element,attr,en:element.getAttribute(attr),sp:element.getAttribute(key)}));
});
const L=(en,sp)=>es?sp:en;
function language(){if(!fixedLang){document.documentElement.lang=es?'es':'en';originals.forEach((en,e)=>e.innerHTML=es?e.dataset.es:en);translatedAttributes.forEach(({element,attr,en,sp})=>element.setAttribute(attr,L(en,sp)));const b=$('[data-lang]');if(b){b.textContent=es?'EN':'ES';b.setAttribute('aria-label',L('Switch language to Spanish','Cambiar idioma a inglés'));document.title=L('RE:OTAKU for Android and Android TV','RE:OTAKU para Android y Android TV');}}renderGallery(platform);if(reviewRows.length)paintReviews(reviewRows);}
let platform='phone',lastTrigger;
const shots={phone:[['phone-home-426','Home (v4.2.6)','Inicio (v4.2.6)'],['phone-4k-426','4K Movies & AI Audio Latino Sync','Películas 4K y Audio Latino IA'],['phone-browse-426','Browse & Turkish Series','Explorar y Series Turcas'],['phone-movie-detail-426','Movies & Multi-Audio Details','Películas y Multi-Audio'],['phone-hardsubs-314','Unified hardsubs','Subtítulos incrustados'],['phone-cast-314','Cast to TV','Enviar a TV'],['phone-manhwa-314','Manhwa & Manga filters','Filtros de Manhwa y Manga'],['phone-haptics-314','Haptics & vibrations','Háptica y vibraciones']],tablet:[['tabL-home-306','Home in landscape','Inicio en horizontal',1],['tab-home-306','Home','Inicio'],['tabL-manga-306','Manga in landscape','Manga en horizontal',1],['tab-title-306','Details & episodes','Ficha y episodios'],['tab-search-manga-306','Search manga','Buscar manga']],tv:[['tv-home-426','Home on Android TV (v4.2.6)','Inicio en Android TV (v4.2.6)'],['tv-movies-426','Movies & 4K on Android TV','Películas y 4K en Android TV'],['tv-anime-426','Anime & Sagas on Android TV','Anime y Sagas en Android TV'],['tv-player-subs-306','Subtitles on TV','Subtítulos en TV']]};
function renderGallery(p){const box=$('[data-gallery-list]');box.classList.toggle('is-tv',p==='tv');box.classList.toggle('is-tablet',p==='tablet');box.replaceChildren(...shots[p].map(([file,en,sp,wide])=>{const b=document.createElement('button'),im=document.createElement('img'),caption=document.createElement('span');b.type='button';im.src=`/media/${file}.webp`;im.alt=`RE:OTAKU — ${L(en,sp)}`;im.loading='lazy';if(wide)b.classList.add('wide');im.width=p==='tv'?1600:p==='tablet'?(wide?1600:1080):1080;im.height=p==='tv'?900:p==='tablet'?(wide?1042:1658):2400;caption.textContent=L(en,sp);b.append(im,caption);b.addEventListener('click',()=>openImage(im.src,im.alt,b));return b}));}
const dialog=$('.lightbox');
function openImage(src,alt,trigger){lastTrigger=trigger;$('img',dialog).src=src;$('img',dialog).alt=alt;$('p',dialog).textContent=alt;dialog.showModal();document.body.style.overflow='hidden';}
$$('[data-full]').forEach(b=>b.addEventListener('click',()=>openImage(b.dataset.full,b.dataset.imageAlt?L(b.dataset.imageAlt,b.dataset.imageAltEs):$('img',b).alt,b)));
$('.close',dialog).addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>{document.body.style.overflow='';lastTrigger?.focus({preventScroll:true})});
$$('[data-gallery]').forEach(b=>b.addEventListener('click',()=>{platform=b.dataset.gallery;$$('[data-gallery]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderGallery(platform)}));

const promo=$('.promo-dialog'),video=$('video',promo),closePromo=$('[data-close-promo]',promo);
let promoTrigger;
if(typeof promo.showModal==='function'){
  $$('[data-play]').forEach(link=>link.addEventListener('click',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    event.preventDefault();
    promoTrigger=link;
    promo.showModal();
    if(es && video.textTracks[1].mode==='disabled' && video.textTracks[0].mode==='disabled')video.textTracks[1].mode='showing';
    document.body.style.overflow='hidden';
    video.play().catch(()=>{});
  }));
  closePromo.addEventListener('click',()=>promo.close());
  promo.addEventListener('click',event=>{if(event.target===promo)promo.close()});
  promo.addEventListener('close',()=>{
    video.pause();
    document.body.style.overflow='';
    promoTrigger?.focus({preventScroll:true});
  });
}

let reviewRows=[];
function initCountdowns(){
  const nodes=$$('[data-countdown]');
  if(!nodes.length)return;
  const pad=n=>String(n).padStart(2,'0');
  const tick=()=>{
    const now=Date.now();
    nodes.forEach(el=>{
      const target=Date.parse(el.dataset.countdown);
      const out=$('[data-countdown-time]',el);
      if(!out||Number.isNaN(target))return;
      const diff=target-now;
      if(diff<=0){out.textContent=L('Out now','Ya disponible');return;}
      const totalSec=Math.floor(diff/1000);
      const h=Math.floor(totalSec/3600);
      const m=Math.floor((totalSec%3600)/60);
      const s=totalSec%60;
      out.textContent=`${pad(h)}h ${pad(m)}m ${pad(s)}s`;
    });
  };
  tick();
  setInterval(tick,1000);
}
initCountdowns();
language();const langButton=$('[data-lang]');if(langButton)langButton.addEventListener('click',()=>{es=!es;try{localStorage.setItem('reotaku_site_language',es?'es':'en')}catch{}language();if(stats)paintStats(stats)});
const rel = "https://github.com/" + C.repo + "/releases/latest/download/";
$$('[data-download]').forEach(a => {
  const isTv = a.dataset.download === 'tv';
  const isUniversal = a.href.includes('universal');
  const file = isTv ? 'reotaku-tv.apk' : isUniversal ? 'reotaku-universal.apk' : 'reotaku-android.apk';
  a.href = isUniversal ? ("https://github.com/" + C.repo + "/releases/download/" + C.tvAssetTag + "/" + file) : (rel + file);
  a.addEventListener('click', () => recordDownload(a.dataset.download));
});
const api=(path,init={})=>fetch(`${C.supabaseUrl}/rest/v1/${path}`,{...init,signal:AbortSignal.timeout(12000),headers:{apikey:C.supabaseKey,'Content-Type':'application/json',...(init.headers||{})}});
function visitor(){try{let id=localStorage.getItem('reotaku_download_visitor');if(!id){id=crypto.randomUUID();localStorage.setItem('reotaku_download_visitor',id)}return id}catch{return crypto.randomUUID()}}
function recordDownload(platform){if(location.hostname==='127.0.0.1'||location.hostname==='localhost')return;fetch(`${C.supabaseUrl}/rest/v1/site_download_events`,{method:'POST',keepalive:true,headers:{apikey:C.supabaseKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({visitor_id:visitor(),platform})}).catch(()=>{})}
let stats;
function paintStats({phone,tv,today}){const f=n=>new Intl.NumberFormat(es?'es-ES':'en-US').format(n);$('[data-total-downloads]').textContent=f(phone+tv);$('[data-phone-downloads]').textContent=f(phone);$('[data-tv-downloads]').textContent=f(tv);$('[data-today-downloads]').textContent=f(today);$('[data-tracker-status]').textContent=L('Updated','Actualizado')}
async function loadStats(){try{const day=new Date().toISOString().slice(0,10);const rs=await Promise.all([api('site_download_totals?select=platform,downloads'),api('site_download_daily_stats?select=platform,downloads&event_day=eq.'+day)]);if(rs.some(r=>!r.ok))throw Error();const[a,b]=await Promise.all(rs.map(r=>r.json()));const num=p=>Number(a.find(x=>x.platform===p)?.downloads||0);stats={phone:num('phone'),tv:num('tv'),today:b.reduce((s,x)=>s+Number(x.downloads||0),0)};paintStats(stats)}catch{$('[data-tracker-status]').textContent=L('Currently unavailable','No disponible')}}
loadStats();document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadStats()});
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function paintReviews(xs){reviewRows=xs;$('[data-none]').hidden=!!xs.length;$('[data-list]').innerHTML=xs.slice(0,12).map(x=>`<article class="r"><span class="s" aria-label="${+x.stars} / 5">${'★'.repeat(Math.max(1,Math.min(5,+x.stars||1)))}</span><p>${E(x.body)}</p><small>${E(x.name)} · ${new Date(x.created_at).toLocaleDateString(es?'es-ES':'en-US',{month:'short',day:'numeric',year:'numeric'})}</small></article>`).join('');if(xs.length){const s=$('[data-sum]');s.hidden=false;s.textContent=`${(xs.reduce((a,x)=>a+Number(x.stars),0)/xs.length).toFixed(1).replace('.',es?',':'.')} / 5 · ${xs.length} ${L('reviews','reseñas')}`}}
async function loadReviews(){const r=await api('site_reviews_public?select=name,stars,body,created_at&order=created_at.desc&limit=60');if(!r.ok)throw Error();paintReviews(await r.json())}
if(C.reviews)loadReviews().catch(()=>{$('[data-none]').textContent=L('Reviews are currently unavailable. Please try again later.','Las reseñas no están disponibles. Inténtalo más tarde.')});
$('[data-stars]').innerHTML=[5,4,3,2,1].map(n=>`<input type="radio" name="stars" id="s${n}" value="${n}"><label for="s${n}" aria-label="${n} / 5">★</label>`).join('');
const form=$('[data-form]'),msg=$('.msg',form);form.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(form));if(d.website)return;if(!d.stars){msg.textContent=L('Choose a rating first.','Elige una valoración.');return}if(!d.name.trim()){msg.textContent=L('Add your name.','Añade tu nombre.');return}if(d.body.trim().length<4){msg.textContent=L('Write a few words.','Escribe unas palabras.');return}const b=$('button',form);b.disabled=true;msg.textContent=L('Sending…','Enviando…');try{const r=await api('rpc/site_review_add',{method:'POST',body:JSON.stringify({p_name:d.name.trim(),p_stars:+d.stars,p_body:d.body.trim()})});if(!r.ok)throw Error((await r.json()).message||'');form.reset();msg.textContent=L('Thanks! Your review is now live.','Gracias. Tu reseña ya está publicada.');loadReviews().catch(()=>{})}catch(x){msg.textContent=/wait/i.test(x.message)?L('You already sent one. Try again tomorrow.','Ya has enviado una. Inténtalo mañana.'):L('Couldn’t send your review. Please try again later.','No se pudo enviar. Inténtalo más tarde.')}finally{b.disabled=false}});
})();
