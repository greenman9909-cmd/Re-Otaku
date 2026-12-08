import fs from "node:fs";
import path from "node:path";

function adaptDetails(assets) {
  const patch = (match, changes) => {
    const entries = fs.readdirSync(assets).filter(name => match.test(name));
    if (entries.length !== 1) throw new Error("Expected one original Details module for " + match);
    const file = path.join(assets, entries[0]);
    let code = fs.readFileSync(file, "utf8");
    for (const [before, after] of changes) {
      if (code.split(before).length !== 2) throw new Error("Update the Details adapter for " + entries[0]);
      code = code.replace(before, after);
    }
    fs.writeFileSync(file, code);
  };
  patch(/^Library-D[\w-]+\.js$/, [
    ['ns=()=>{const s=Ws();ta(s,`ani-pm-anilist-ids-${new Date().toISOString().slice(0,10)}.json`).then(x=>{x!=="cancelled"&&d(n("toast.exported",{count:s.length}))})}', 'ns=()=>window.REOTAKU_LIBRARY_ACTIONS.exportList()'],
    ['onClick:()=>{var s;return(s=H.current)==null?void 0:s.click()}', 'onClick:()=>window.REOTAKU_LIBRARY_ACTIONS.importList()'],
    ['onClick:()=>{var x;(x=H.current)==null||x.click(),s()}', 'onClick:()=>{s();window.REOTAKU_LIBRARY_ACTIONS.importList()}'],
    ['onClick:()=>{s(),c("/sync")}', 'onClick:()=>{s();window.REOTAKU_LIBRARY_ACTIONS.importList()}'],
    ['{id:"manga",labelKey:"tab.manga",hash:"manga",Icon:Ls},', ''],
    ['manga:"manga","manga-library":"manga",reading:"manga"', 'manga:"mylist","manga-library":"mylist",reading:"mylist"'],
  ]);
  patch(/^WatchPlaylistPanel-[\w-]+\.js$/, [
    ['.filter(p=>!at(p.thumbnail))', '.filter(p=>!p.reotakuStill&&!at(p.thumbnail))'],
    ['||null||at(n.thumbnail);return t.jsx(Er', '||n.reotakuStill||at(n.thumbnail);return t.jsx(Er'],
    ['Qe=c.useCallback(n=>i(n),[i])', 'Qe=c.useCallback(n=>i(n,W==="dub"||W==="sub"?W:void 0),[i,W])'],
  ]);
  const details = fs.readdirSync(assets).filter(name => /^AnimeDetails-[\w-]+\.js$/.test(name));
  const component = details.find(name => fs.readFileSync(path.join(assets, name), "utf8").includes('playDisabled:!se'));
  const hero = details.find(name => fs.readFileSync(path.join(assets, name), "utf8").includes('className:"spot-syn-wrap"'));
  if (!component || !hero || component === hero) throw new Error("Original Details screen and hero modules are required");
  patch(new RegExp("^" + component.replace(".", "\\.") + "$"), [
    ['series:e,source:i,glassEnabled:q,ambientFallback:m', 'series:e,reotakuExtras:e.reotakuExtras,source:i,glassEnabled:q,ambientFallback:m'],
    ['onPlay:()=>{We&&k(We)}', 'onPlay:()=>{if(We)window.REOTAKU_DETAILS_PLAY(We,e.reotakuResumeEpisode??ee?.number??ee,e.anilistId,e.reotakuResumeLanguage)}'],
    ['Lt=n.useCallback(t=>', 'Lt=n.useCallback((t,language)=>'],
    ['k(gt(H,r))', 'window.REOTAKU_DETAILS_PLAY(gt(H,r),r?.number??r,e.anilistId,language)'],
    ['media:re&&H?s.jsx(qa,', 'media:!window.REOTAKU_DETAILS_PLAY&&re&&H?s.jsx(qa,'],
    ['...ae.length?[{id:"manga",label:l("tab.manga"),icon:js,count:_.number(ae.length)}]:[],', ''],
    ['w==="manga"&&s.jsx(n.Suspense,{fallback:s.jsx("p",{className:"wr-empty",role:"status",children:l("body.mangaLoading")}),children:s.jsx(Ba,{items:ae})}),', ''],
    [':!oe&&(ae.length>0||He.length>0)?s.jsx(n.Suspense,{fallback:s.jsx("p",{className:"wr-empty",role:"status",children:l("body.mangaLoading")}),children:s.jsx(za,{source:ae,similar:He,labels:{read:l("title.readFirst"),readNote:l("body.readFirstNote"),like:l("title.mangaLike")}})}):', ':'],
  ]);
  patch(/^home-overrides-[\w-]+\.js$/, [
    ['e.episodes," Episodes"', 'e.episodes,window.REOTAKU_DETAILS_TEXT?.(" Episodes")??" Episodes"'],
    ['he.slice(0,3).map(I=>h.jsx(Le,{enabled:r,children:I}', 'he.slice(0,3).map(I=>h.jsx(Le,{enabled:r,children:window.REOTAKU_DETAILS_TEXT?.(I)??I}'],
    ['renderSynopsis:i=null,titleAs:g=', 'renderSynopsis:i=null,beforeSynopsis=null,titleAs:g='],
    ['e.description&&(i?i(e.description)', 'beforeSynopsis,e.description&&(i?i(e.description)'],
  ]);
  patch(new RegExp("^" + hero.replace(".", "\\.") + "$"), [
    ['function ke({series:s,source:l', 'function ke({series:s,reotakuExtras,source:l'],
    ['renderSynopsis:p=>e.jsx(he,', 'beforeSynopsis:reotakuExtras?e.jsx("div",{className:"reotaku-details-extras",dangerouslySetInnerHTML:{__html:reotakuExtras}}):null,renderSynopsis:p=>e.jsx(he,'],
  ]);
}

export function bundleLegacySections(source, output) {
  const html = fs.readFileSync(path.join(source, "index.html"), "utf8");
  const tags = [...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="(\/assets\/[\w.-]+)"[^>]*>(?:<\/script>)?/g)]
    .filter(([tag]) => /type="module"|rel="(?:stylesheet|modulepreload)"/.test(tag))
    .map(([tag]) => tag);
  if (!tags.some(tag => tag.includes('type="module"')) || !tags.some(tag => tag.includes('rel="stylesheet"'))) {
    throw new Error("Library and Community source is missing its React entry or theme stylesheet");
  }
  for (const dir of ["assets", "banners", "img", "logos"]) {
    fs.cpSync(path.join(source, dir), path.join(output, dir), { recursive: true });
  }
  adaptDetails(path.join(output, "assets"));
  const entryUrl = tags.find(tag => tag.includes('type="module"')).match(/src="([^"]+)"/)?.[1];
  if (!entryUrl) throw new Error("Cannot identify the React entry module");
  const entry = path.join(output, entryUrl.slice(1));
  const code = fs.readFileSync(entry, "utf8");
  const translationFallback = 'if(typeof o=="string"&&o)return o}return e.en[n]??n}';
  const localeList = 'bt="en-US",bs=new Map(ha.map(e=>[e.tag,e]))';
  if (code.split(translationFallback).length !== 2 || code.split(localeList).length !== 2) {
    throw new Error("The React locale adapter must be updated for this capture");
  }
  fs.writeFileSync(entry, code
    .replace(translationFallback, 'if(typeof o=="string"&&o)return window.REOTAKU_BRAND_TEXT?.(o)??o}const fallback=window.REOTAKU_LEGACY_LOCALE?.(e.id,t,n)??e.en[n]??n;return window.REOTAKU_BRAND_TEXT?.(fallback)??fallback}')
    .replace(localeList, 'bt="en-US",bs=new Map([...ha,{label:"Italiano",tag:"it-IT",dir:"ltr"}].map(e=>[e.tag,e]))'));
  fs.writeFileSync(path.join(output, "legacy-sections.html"), `<!doctype html>
<html lang="es" class="reotaku-legacy-sections">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>RE:OTAKU</title>
<link rel="stylesheet" href="/legacy-sections.css">
<script src="/legacy-sections-locale.js"></script>
<script src="/legacy-sections-adapter.js"></script>
${tags.join("\n")}
</head>
<body><div id="root"></div></body>
</html>
`);
}
