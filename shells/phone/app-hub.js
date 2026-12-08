/* BACKSTACK-306: inside the player, switching episode or Sub/Dub replaces the current history entry
   instead of adding one, so Back leaves the player in one press (to the title or Home it came from). */
(() => {
  const onWatch = () => /^#\/watch\//.test(location.hash);
  window.__watchGo = (to) => { if (onWatch()) location.replace(to); else location.hash = to; };
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#/watch/"]');
    if (!a || !onWatch() || a.target) return;
    const to = a.getAttribute("href");
    if (to === location.hash) return;
    e.preventDefault();
    location.replace(to);
  }, true);
})();
/* RE:OTAKU hub: Centro (find anything), Vistazo (hold a card), ¿Qué veo? (picker), search page, play bar, and the layer that
   keeps pages healthy: menus close with the page, offline notice, stuck-page retry, AniList answers kept on the device. */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const E = (s) => esc(String(s == null ? "" : s));
  // Phosphor Icons (MIT)
  const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = {
    book: "M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z",
    grid: "M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z",
    search: "M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z",
    x: "M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z",
    cal: "M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z",
    people: "M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1-7.37-4.89,8,8,0,0,1,0-6.22A8,8,0,0,1,192,112a24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.84,8,57,57,0,0,0-98.16,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z",
    chat: "M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z",
    chats: "M232.07,186.76a80,80,0,0,0-62.5-114.17A80,80,0,1,0,23.93,138.76l-7.27,24.71a16,16,0,0,0,19.87,19.87l24.71-7.27a80.39,80.39,0,0,0,25.18,7.35,80,80,0,0,0,108.34,40.65l24.71,7.27a16,16,0,0,0,19.87-19.86ZM62,159.5a8.28,8.28,0,0,0-2.26.32L32,168l8.17-27.76a8,8,0,0,0-.63-6,64,64,0,1,1,26.26,26.26A8,8,0,0,0,62,159.5Zm153.79,28.73L224,216l-27.76-8.17a8,8,0,0,0-6,.63,64.05,64.05,0,0,1-85.87-24.88A79.93,79.93,0,0,0,174.7,89.71a64,64,0,0,1,41.75,92.48A8,8,0,0,0,215.82,188.23Z",
    dice: "M192,32H64A32,32,0,0,0,32,64V192a32,32,0,0,0,32,32H192a32,32,0,0,0,32-32V64A32,32,0,0,0,192,32Zm16,160a16,16,0,0,1-16,16H64a16,16,0,0,1-16-16V64A16,16,0,0,1,64,48H192a16,16,0,0,1,16,16ZM104,92A12,12,0,1,1,92,80,12,12,0,0,1,104,92Zm72,0a12,12,0,1,1-12-12A12,12,0,0,1,176,92Zm-72,72a12,12,0,1,1-12-12A12,12,0,0,1,104,164Zm36-36a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm36,36a12,12,0,1,1-12-12A12,12,0,0,1,176,164Z",
    film: "M216,104H102.09L210,75.51a8,8,0,0,0,5.68-9.84l-8.16-30a15.93,15.93,0,0,0-19.42-11.13L35.81,64.74a15.75,15.75,0,0,0-9.7,7.4,15.51,15.51,0,0,0-1.55,12L32,111.56c0,.14,0,.29,0,.44v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V112A8,8,0,0,0,216,104ZM192.16,40l6,22.07-22.62,6L147.42,51.83Zm-66.69,17.6,28.12,16.24-36.94,9.75L88.53,67.37Zm-79.4,44.62-6-22.08,26.5-7L94.69,89.4ZM208,200H48V120H208v80Z",
    down: "M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z",
    stats: "M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z",
    tag: "M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z",
    mark: "M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z",
    gear: "M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm109.94-52.79a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A112.1,112.1,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.62a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21Zm-15,34.91-28.57,16.25a8,8,0,0,0-3,3c-.58,1-1.19,2.06-1.81,3.06a7.94,7.94,0,0,0-1.22,4.21l-.15,32.25a95.89,95.89,0,0,1-25.37,14.3L134,199.13a8,8,0,0,0-3.91-1h-.19c-1.21,0-2.43,0-3.64,0a8.08,8.08,0,0,0-4.1,1l-28.84,16.1A96,96,0,0,1,67.88,201l-.11-32.2a8,8,0,0,0-1.22-4.22c-.62-1-1.23-2-1.8-3.06a8.09,8.09,0,0,0-3-3.06l-28.6-16.29a90.49,90.49,0,0,1,0-28.26L61.67,97.63a8,8,0,0,0,3-3c.58-1,1.19-2.06,1.81-3.06a7.94,7.94,0,0,0,1.22-4.21l.15-32.25a95.89,95.89,0,0,1,25.37-14.3L122,56.87a8,8,0,0,0,4.1,1c1.21,0,2.43,0,3.64,0a8.08,8.08,0,0,0,4.1-1l28.84-16.1A96,96,0,0,1,188.12,55l.11,32.2a8,8,0,0,0,1.22,4.22c.62,1,1.23,2,1.8,3.06a8.09,8.09,0,0,0,3,3.06l28.6,16.29A90.49,90.49,0,0,1,222.9,142.12Z",
    globe: "M247.15,212.42l-56-112a8,8,0,0,0-14.31,0l-21.71,43.43A88,88,0,0,1,108,126.93,103.65,103.65,0,0,0,135.69,64H160a8,8,0,0,0,0-16H104V32a8,8,0,0,0-16,0V48H32a8,8,0,0,0,0,16h87.63A87.76,87.76,0,0,1,96,116.35a87.74,87.74,0,0,1-19-31,8,8,0,1,0-15.08,5.34A103.63,103.63,0,0,0,84,127a87.55,87.55,0,0,1-52,17,8,8,0,0,0,0,16,103.46,103.46,0,0,0,64-22.08,104.18,104.18,0,0,0,51.44,21.31l-26.6,53.19a8,8,0,0,0,14.31,7.16L148.94,192h70.11l13.79,27.58A8,8,0,0,0,240,224a8,8,0,0,0,7.15-11.58ZM156.94,176,184,121.89,211.05,176Z",
    spark: "M237.66,178.34a8,8,0,0,1,0,11.32l-24,24a8,8,0,0,1-11.32-11.32L212.69,192H200.94a72.12,72.12,0,0,1-58.59-30.15l-41.72-58.4A56.1,56.1,0,0,0,55.06,80H32a8,8,0,0,1,0-16H55.06a72.12,72.12,0,0,1,58.59,30.15l41.72,58.4A56.1,56.1,0,0,0,200.94,176h11.75l-10.35-10.34a8,8,0,0,1,11.32-11.32ZM143,107a8,8,0,0,0,11.16-1.86l1.2-1.67A56.1,56.1,0,0,1,200.94,80h11.75L202.34,90.34a8,8,0,0,0,11.32,11.32l24-24a8,8,0,0,0,0-11.32l-24-24a8,8,0,0,0-11.32,11.32L212.69,64H200.94a72.12,72.12,0,0,0-58.59,30.15l-1.2,1.67A8,8,0,0,0,143,107Zm-30,42a8,8,0,0,0-11.16,1.86l-1.2,1.67A56.1,56.1,0,0,1,55.06,176H32a8,8,0,0,0,0,16H55.06a72.12,72.12,0,0,0,58.59-30.15l1.2-1.67A8,8,0,0,0,113,149Z",
    user: "M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z",
    play: "M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z",
    plus: "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm48-88a8,8,0,0,1-8,8H136v32a8,8,0,0,1-16,0V136H88a8,8,0,0,1,0-16h32V88a8,8,0,0,1,16,0v32h32A8,8,0,0,1,176,128Z",
    info: "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z",
    chev: "M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z",
    flag: "M42.76,50A8,8,0,0,0,40,56V224a8,8,0,0,0,16,0V179.77c26.79-21.16,49.87-9.75,76.45,3.41,16.4,8.11,34.06,16.85,53,16.85,13.93,0,28.54-4.75,43.82-18a8,8,0,0,0,2.76-6V56A8,8,0,0,0,218.76,50c-28,24.23-51.72,12.49-79.21-1.12C111.07,34.76,78.78,18.79,42.76,50ZM216,172.25c-26.79,21.16-49.87,9.74-76.45-3.41-25-12.35-52.81-26.13-83.55-8.4V59.79c26.79-21.16,49.87-9.75,76.45,3.4,25,12.35,52.82,26.13,83.55,8.4Z",
    help: "M140,180a12,12,0,1,1-12-12A12,12,0,0,1,140,180ZM128,72c-22.06,0-40,16.15-40,36v4a8,8,0,0,0,16,0v-4c0-11,10.77-20,24-20s24,9,24,20-10.77,20-24,20a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-.72c18.24-3.35,32-17.9,32-35.28C168,88.15,150.06,72,128,72Zm104,56A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z",
    clock: "M136,80v43.47l36.12,21.67a8,8,0,0,1-8.24,13.72l-40-24A8,8,0,0,1,120,128V80a8,8,0,0,1,16,0Zm-8-48A95.44,95.44,0,0,0,60.08,60.15C52.81,67.51,46.35,74.59,40,82V64a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H72a8,8,0,0,0,0-16H49c7.15-8.42,14.27-16.35,22.39-24.57a80,80,0,1,1,1.66,114.75,8,8,0,1,0-11,11.64A96,96,0,1,0,128,32Z",
    off: "M213.92,210.62a8,8,0,1,1-11.84,10.76l-52-57.15a60,60,0,0,0-57.41,7.24,8,8,0,1,1-9.42-12.93A75.43,75.43,0,0,1,128,144c1.28,0,2.55,0,3.82.1L104.9,114.49A108,108,0,0,0,61,135.31,8,8,0,0,1,49.73,134,8,8,0,0,1,51,122.77a124.27,124.27,0,0,1,41.71-21.66L69.37,75.4a155.43,155.43,0,0,0-40.29,24A8,8,0,0,1,18.92,87,171.87,171.87,0,0,1,58,62.86L42.08,45.38A8,8,0,1,1,53.92,34.62ZM128,192a12,12,0,1,0,12,12A12,12,0,0,0,128,192ZM237.08,87A172.3,172.3,0,0,0,106,49.4a8,8,0,1,0,2,15.87A158.33,158.33,0,0,1,128,64a156.25,156.25,0,0,1,98.92,35.37A8,8,0,0,0,237.08,87ZM195,135.31a8,8,0,0,0,11.24-1.3,8,8,0,0,0-1.3-11.24,124.25,124.25,0,0,0-51.73-24.2A8,8,0,1,0,150,114.24,108.12,108.12,0,0,1,195,135.31Z",
    bolt: "M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z",
    check: "M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z",
    tv: "M216,64H151.31l26.35-26.34a8,8,0,0,0-11.32-11.32L128,64.69,89.66,26.34A8,8,0,0,0,78.34,37.66L104.69,64H40A16,16,0,0,0,24,80V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm0,136H40V80H216V200Z",
    lock: "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Zm-68-56a12,12,0,1,1-12-12A12,12,0,0,1,140,152Z",
  };
  const buzz = (n = 10) => {
    if (window.reotakuHaptic) return window.reotakuHaptic(n >= 14 ? "medium" : "light");
    if (window.GL && GL.get("haptics") === false) return;
    try { navigator.vibrate && navigator.vibrate(n); } catch {}
  };
  const title = (m) => (typeof spanishTitles !== "undefined" && (window.REOTAKU_LOCALE ? window.REOTAKU_LOCALE.language() : "es") === "es" && spanishTitles.get(String(m.id))) || (m.title && (m.title.english || m.title.romaji)) || "";
  const FMT = { TV: "Serie", TV_SHORT: "Corto", MOVIE: "Película", SPECIAL: "Especial", OVA: "OVA", ONA: "ONA", MUSIC: "Música" };
  const FIELDS = "id title{romaji english} coverImage{large extraLarge color} bannerImage format episodes seasonYear averageScore genres status nextAiringEpisode{episode airingAt}";

  /* ================= health ================= */
  // Menus, sheets and previews belong to the page they were opened on.
  const closeFloating = () => { for (const q of [".sh102", "body > .qmenu", ".qmenu-scrim", "body > .npop"]) document.querySelectorAll(q).forEach((e) => { const x = e.querySelector(".sh102-x"); x ? x.click() : e.remove(); }); closeAll(); };
  addEventListener("hashchange", closeFloating);
  try {
    // everything a series page needs, in one go
    addEventListener("pointerdown", (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#/title/"]'), h = a && a.getAttribute("href").replace(/%3A/gi, ":");
      if (!h) return;
      if (h.startsWith("#/title/catalog:") && window.REOTAKU_MEDIA) { window.REOTAKU_MEDIA.getDetail(h.slice(8)).catch(() => {}); return; }
      const m = h.match(/^#\/title\/(\d+)/);
      if (m) { window.glTitle(m[1]).catch(() => {}); /* cast photos start downloading at the touch, so the row is ready when the page opens */ if (window.glCast) window.glCast(m[1]).then((c) => (c || []).slice(0, 8).forEach((x) => { if (x.img) { const i = new Image(); i.decoding = "async"; i.src = x.img; } })).catch(() => {}); }
    }, { passive: true, capture: true });
  } catch (e) { console.warn("al", e); }
  const net = document.createElement("div"); net.className = "gh-net"; net.hidden = true; net.setAttribute("role", "status"); net.innerHTML = `${svg(I.off, 17)}<span>${window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Sin conexión. Se muestra lo guardado.") : "Sin conexión. Se muestra lo guardado."}</span>`;
  // offline: one tap from the pill to everything saved on the phone
  const netDl = document.createElement("button"); netDl.type = "button"; netDl.className = "gh-net-dl";
  netDl.textContent = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Ver descargas") : "Ver descargas";
  netDl.onclick = () => { buzz(); location.hash = "#/descargas"; };
  net.append(netDl);
  document.body.append(net);
  // the native layer's answer (app-shell: html.app-offline) wins over navigator.onLine, which WebView can get wrong
  const isOffline = () => document.documentElement.classList.contains("app-offline") || navigator.onLine === false;
  const online = () => {
    const off = isOffline(), was = net.dataset.off === "1";
    net.hidden = !off; net.dataset.off = off ? "1" : "";
    netDl.hidden = /^#\/descargas\b/.test(location.hash);
    if (!off && was) { toast("Conexión recuperada"); const a = document.getElementById("app"); if (a && a.querySelector(".gh-stuck, .empty, .emptybox")) route(); }
  };
  addEventListener("online", online); addEventListener("offline", online); addEventListener("reotaku-net", online); addEventListener("hashchange", online); online();
  let guard = 0;
  const watchPage = () => {
    clearTimeout(guard); const h = location.hash;
    if (/^#\/descargas\b/.test(h)) return;
    guard = setTimeout(() => {
      const a = document.getElementById("app"); if (!a || location.hash !== h || a.querySelector(".gh-stuck")) return;
      const text = (a.textContent || "").trim(), pics = a.querySelectorAll("img").length;
      if (text.length > 24 || pics > 1 || a.querySelector("video, form, input")) return;
      const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
      a.innerHTML = `<div class="gh-stuck">${svg(I.off, 40)}<b>${E(tr("Esta página tarda demasiado"))}</b><p>${E(tr(navigator.onLine ? "El servicio no responde ahora mismo." : "No hay conexión a internet."))}</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button type="button" data-gs-retry>${E(tr("Reintentar"))}</button><button type="button" data-gs-home style="background:rgba(255,255,255,.12);color:#fff">${E(tr("Inicio"))}</button>${isOffline() ? `<button type="button" data-gs-dl style="background:rgba(255,255,255,.12);color:#fff">${E(tr("Ver descargas"))}</button>` : ""}</div></div>`;
      const gsDl = a.querySelector("[data-gs-dl]"); if (gsDl) gsDl.onclick = () => { buzz(); location.hash = "#/descargas"; };
      a.querySelector("[data-gs-retry]").onclick = () => { buzz(); route(); };
      a.querySelector("[data-gs-home]").onclick = () => { buzz(); location.hash = "#/"; };
    }, isOffline() ? 2600 : 8500);
  };
  addEventListener("hashchange", watchPage); watchPage();
  // Instant route arrival on Android (avoids animating #app root layer & forcing full-viewport recomposite)
  let from = location.hash.split("?")[0];
  addEventListener("hashchange", () => { const to = location.hash.split("?")[0]; if (to === from) return; from = to; if (document.documentElement.classList.contains("app-android")) return; const a = document.getElementById("app"); if (!a || matchMedia("(prefers-reduced-motion: reduce)").matches || settings.calm) return; a.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" }); });

  /* ================= sheet shell ================= */
  let open = null;
  const closeAll = () => { if (!open) return; const o = open; open = null; o.el.classList.add("bye"); document.body.classList.remove("gh-open"); o.done && o.done(); setTimeout(() => o.el.remove(), 300); };
  window.glHubBack = () => (open ? (open.back && open.back() ? true : (closeAll(), true)) : false);
  const sheet = (cls, label, html, opts = {}) => {
    closeAll(); const el = document.createElement("div"); el.className = "gh " + cls; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", label);
    el.innerHTML = `<div class="gh-box"><i class="gh-grab" aria-hidden="true"></i>${html}</div>`; document.body.append(el); document.body.classList.add("gh-open"); open = { el, ...opts };
    el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-close]")) closeAll(); });
    const box = el.firstChild; let y0 = null, t0 = 0;
    box.addEventListener("pointerdown", (e) => { if (!e.target.closest(".gh-grab, .gh-drag") || e.target.closest("button, input, a")) return; y0 = e.clientY; t0 = e.timeStamp; box.setPointerCapture(e.pointerId); box.style.transition = "none"; });
    box.addEventListener("pointermove", (e) => { if (y0 !== null) box.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    const up = (e) => { if (y0 === null) return; const d = e.clientY - y0, v = d / Math.max(1, e.timeStamp - t0); y0 = null; box.style.transition = ""; if (d > 120 || v > 0.7) closeAll(); else box.style.transform = ""; };
    box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
    return el;
  };

  /* ================= Centro ================= */
  const go = (h) => () => { closeAll(); location.hash = h; };
  const chatOpen = () => { closeAll(); const t = window.__rgToggleChat || window.toggleChat; t && t(true); };
  const ask = (k) => () => { closeAll(); setTimeout(() => (typeof askSheet102 === "function" ? askSheet102(k) : (location.hash = "#/help")), 60); };
  const random = async () => { closeAll(); toast(window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Buscando algo bueno…") : "Buscando algo bueno…"); try { const pickMode = window.REOTAKU_MEDIA ? Math.floor(Math.random() * 3) : 0; if (pickMode > 0) { const catalogType = pickMode === 1 ? "movie" : "tv"; const catalogList = await window.REOTAKU_MEDIA.catalog(catalogType, Math.floor(Math.random() * 4), { limit: 16 }).catch(() => []); if (catalogList && catalogList.length) { location.hash = "#/title/" + catalogList[Math.floor(Math.random() * catalogList.length)].id; return; } } const d = await al(`query{Page(page:${1 + Math.floor(Math.random() * 40)},perPage:12){media(type:ANIME,isAdult:false,sort:POPULARITY_DESC,averageScore_greater:72){id}}}`, {}, "rnd" + Math.random()); const xs = d.Page.media; location.hash = "#/title/" + xs[Math.floor(Math.random() * xs.length)].id; } catch { toast(window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("No se pudo elegir. Prueba otra vez.") : "No se pudo elegir. Prueba otra vez."); } };
  const GROUPS = [
    ["Descubrir", [["Anime", "spark", go("#/browse?kind=anime")], ["Películas", "film", go("#/movies")], ["Series y TV", "tv", go("#/series")], ["Series turcas", "tv", go("#/turkish")], ["Calidad 4K", "bolt", go("#/4k")], ["Novedades", "bolt", go("#/latest")], ["Calendario", "cal", go("#/schedule")], ["Manga", "book", go("#/manga")], ["¿Qué veo?", "dice", () => picker()], ["Géneros", "tag", go("#/browse?focus=genres")], ["Aleatorio", "dice", random], ["Hentai (18+)", "lock", go("#/hentai")]]],
    ["Tuyo", [["Mi lista", "mark", go("#/library")], ["Historial", "clock", go("#/library?s=history")], ["Descargas", "down", go("#/descargas")], ["Add-ons", "plus", go("#/fuentes/addons")], ["Fuentes", "book", go("#/fuentes")], ["Estadísticas", "stats", go("#/stats")]]],
    ["Con amigos", [["Comunidad", "chats", go("#/social")], ["Ver juntos", "people", go("#/together")], ["Chat", "chat", chatOpen]]],
    ["Cuenta", [["Perfil", "user", () => { closeAll(); location.hash = me ? "#/profile" : "#/login"; }], ["Ajustes", "gear", go("#/settings")], ["Idioma", "globe", go("#/settings?p=lang")]]],
  ];
  const TILES = GROUPS.flatMap((g) => g[1]);
  const INDEX = [["Inicio", "home portada principal", go("#/")], ["Explorar", "catálogo buscar series", go("#/browse")], ["Películas", "películas cine movies anime", go("#/movies")], ["Series y TV", "series tv shows programas episodios", go("#/series")], ["Series turcas", "turco turcas turkish dizi novelas", go("#/turkish")], ["Calidad 4K", "4k ultra hd 2160p", go("#/4k")], ["Hentai (18+)", "hentai 18+ adultos", go("#/hentai")], ["Novedades", "últimos episodios estrenos nuevos", go("#/latest")], ["Biblioteca", "mi lista pendientes viendo", go("#/library")], ["Historial", "seguir viendo vistos", go("#/library?s=history")], ["Favoritas", "favoritos", go("#/library?s=favs")], ["Comunidad", "comentarios debates peticiones", go("#/social")], ["Debates", "foro comunidad", go("#/social?c=d")], ["Peticiones", "pedir anime comunidad", go("#/social?c=r")], ["Notificaciones", "avisos campana", () => { closeAll(); document.getElementById("hBell")?.click(); }], ["Editar perfil", "avatar foto marco portada nombre decoración", () => { closeAll(); editProfile(); }],
    ["Reproducción", "velocidad saltar segundos doble toque girar autoplay calidad", go("#/settings?p=play")], ["Subtítulos", "tamaño color fondo posición negrita letra", go("#/settings?p=subs")], ["Apariencia", "tema color negro oscuro claro acento tarjetas texto tamaño", go("#/settings?p=look")], ["General", "inicio hora formato", go("#/settings?p=general")], ["Idiomas", "idioma español inglés subtítulos app", go("#/settings?p=lang")], ["Ajustes de notificaciones", "avisos", go("#/settings?p=notif")], ["Página de inicio", "filas ocultar secciones", go("#/settings?p=home")], ["Privacidad y spoilers", "difuminar ocultar", go("#/settings?p=privacy")], ["Almacenamiento", "caché espacio borrar", go("#/settings?p=storage")], ["Importar, exportar y borrar", "copia myanimelist anilist lista datos", go("#/settings?p=data")], ["Descargas", "sin conexión guardar", go("#/descargas")], ["Estadísticas", "horas racha tiempo", go("#/stats")], ["Pedir un anime", "solicitar falta", ask("request")], ["Informar de un problema", "error fallo reportar", ask("report")], ["Ayuda", "preguntas", go("#/help")], ["Acerca de RE:OTAKU", "versión información", go("#/about")], ["Iniciar sesión", "cuenta entrar registrarse", go("#/login")]].concat(TILES.map(([n, , f]) => [n, "", f]));
  const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function hub() {
    buzz();
    const H = lib.history().filter((h) => !String(h.id || "").startsWith("hentai:")).slice(0, 6);
    const el = sheet("hub", "Centro", `<div class="gh-drag"><label class="gh-s">${svg(I.search, 20)}<input type="search" placeholder="Series, ajustes, funciones…" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button" class="gh-c" hidden aria-label="Borrar">${svg(I.x, 18)}</button></label></div>
      <div class="gh-body"><div class="gh-home">${H.length ? `<h3>Seguir viendo</h3><div class="gh-hist">${H.map((h) => `<a href="#/watch/${h.id}/${h.ep}/${h.lang || "sub"}"><img src="${E(h.still || h.banner || h.poster || "")}" data-fb="${E([h.banner, h.poster].filter((u) => u && u !== (h.still || h.banner || h.poster)).join(" "))}" alt="" loading="lazy"><span><b translate="no">${E(h.title)}</b><small>${h.isMovie || /^catalog:movie:/.test(String(h.id || "")) ? "Película" : (h.seasonLabel ? E(h.seasonLabel) : "Episodio " + h.ep)}</small></span><u style="width:${h.duration ? Math.min(100, (h.time / h.duration) * 100).toFixed(0) : 0}%"></u></a>`).join("")}</div>` : ""}${GROUPS.map(([t, xs]) => `<h3>${t}</h3><div class="gh-menu">${xs.map(([n, i]) => `<button type="button" data-k="${TILES.findIndex((x) => x[0] === n)}">${svg(I[i], 23)}<span>${n}</span></button>`).join("")}</div>`).join("")}
            <h3>Ayuda</h3><div class="gh-links"><button type="button" data-l="request">${svg(I.plus, 20)}Pedir un título</button><button type="button" data-l="report">${svg(I.flag, 20)}Informar de un problema</button><button type="button" data-l="help">${svg(I.help, 20)}Ayuda</button><button type="button" data-l="about">${svg(I.info, 20)}Acerca de RE:OTAKU</button></div></div><div class="gh-res" hidden></div></div>`);
    const input = el.querySelector("input"), res = el.querySelector(".gh-res"), home = el.querySelector(".gh-home"), clear = el.querySelector(".gh-c"); let timer = 0, n = 0;
    el.querySelector(".gh-home").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) { buzz(); TILES[+b.dataset.k][2](); } };
    el.querySelector(".gh-links").onclick = (e) => { const b = e.target.closest("[data-l]"); if (!b) return; const k = b.dataset.l; if (k === "help" || k === "about") go("#/" + k)(); else ask(k)(); };
    const find = () => {
      const v = plain(input.value.trim()); clear.hidden = !v; home.hidden = !!v; res.hidden = !v; if (!v) return;
      const f = INDEX.map((x, k) => [x, k, plain(x[0]).startsWith(v) ? 3 : plain(x[0]).includes(v) ? 2 : plain(x[1]).includes(v) ? 1 : 0]).filter((x) => x[2]).sort((a, b) => b[2] - a[2]).slice(0, 5);
      const seen = new Set(), fns = f.filter((x) => !seen.has(x[0][0]) && seen.add(x[0][0]));
      const mine = Object.entries(lib.all()).filter(([, x]) => plain(x.title || "").includes(v)).slice(0, 4);
      res.innerHTML = (fns.length ? `<h3>En la app</h3><div class="gh-g">${fns.map(([x, k]) => `<button type="button" class="gh-r" data-f="${k}"><i>${svg(I.chev, 18)}</i><span><b>${E(x[0])}</b></span></button>`).join("")}</div>` : "") + (mine.length ? `<h3>En tu biblioteca</h3><div class="gh-g">${mine.map(([id, x]) => row(id, x.poster, x.title, FMT[x.format] || "")).join("")}</div>` : "") + '<h3>Series</h3><div class="gh-g gh-al"><div class="gh-r sk"></div><div class="gh-r sk"></div><div class="gh-r sk"></div></div>';
      clearTimeout(timer); const k = ++n;
      timer = setTimeout(async () => {
        const box = () => res.querySelector(".gh-al");
        try {
          const qText = input.value.trim();
          const qLow = plain(qText);
          // Match curated Sagas & watch orders right inside Centro search
          const sagaList = Array.isArray(window.REOTAKU_SAGAS) ? window.REOTAKU_SAGAS : (window.REOTAKU_SAGAS && window.REOTAKU_SAGAS.list) || [];
          const matchingSagas = sagaList.filter((sg) =>
            plain(sg.name + " " + sg.sub).includes(qLow) || sg.entries.some((e) => plain(e.name).includes(qLow))
          );
          // glFind already merges REOTAKU_MEDIA.search (movies/TV) and Turkish hits: one call, not two.
          const xs = await glFind(qText, 24).catch(() => []);
          const mediaHits = [];
          if (k !== n || !box()) return;
          const seenIds = new Set();
          const animeList = [], cinemaList = [];
          const pushSorted = (x) => {
            const xid = String(idOf(x) || "");
            if (!xid || seenIds.has(xid)) return;
            seenIds.add(xid);
            if (xid.startsWith("catalog:") || x.mediaKind === "movie" || x.mediaKind === "series" || x.mediaKind === "turkish") cinemaList.push(x);
            else animeList.push(x);
          };
          (xs || []).forEach(pushSorted);
          (mediaHits || []).forEach(pushSorted);
          // Sort anime franchise seasons chronologically when sharing the query prefix so every season is cleanly organized
          const qStart = qLow.split(/\s+/)[0] || "";
          if (qStart.length >= 3) {
            animeList.sort((a, b) => {
              const am = plain(a.title || "").includes(qStart) ? 1 : 0, bm = plain(b.title || "").includes(qStart) ? 1 : 0;
              if (am !== bm) return bm - am;
              return (Number(a.year) || 9999) - (Number(b.year) || 9999);
            });
          }
          const renderItem = (x) => {
            const xid = idOf(x);
            const fallbackCover = x.mediaKind !== "manga" && /^\d+$/.test(String(xid)) ? `https://ani.pm/api/anime/cover?anilistId=${xid}` : "";
            const label = x.mediaKind === "movie" ? "Película" : x.mediaKind === "series" ? "Serie" : x.mediaKind === "turkish" ? "Serie turca" : (FMT[x.format] || x.format);
            return row(xid, x.poster || fallbackCover, (typeof spanishTitles !== "undefined" && spanishTitles.get(String(xid))) || x.title, [label, x.year, x.score ? "★ " + (+x.score).toFixed(1) : ""].filter(Boolean).join(" · "), x.mediaKind === "manga" ? `#/manga/${encodeURIComponent(xid)}` : "");
          };
          let html = "";
          if (matchingSagas.length) {
            const woLbl = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Orden de visualización") : "Orden de visualización";
            html += matchingSagas.slice(0, 4).map((sg) => `<button type="button" class="gh-r" data-saga="${E(sg.id)}"><i>${svg(I.spark, 18)}</i><span><b>${E(sg.name)}</b><small>${E(sg.sub)} · ${E(woLbl)}</small></span></button>`).join("");
          }
          const allHits = [...animeList.slice(0, 12), ...cinemaList.slice(0, 12)];
          html += allHits.map(renderItem).join("");
          box().innerHTML = html || '<p class="gh-no">Nada encontrado con ese nombre.</p>';
        }
        catch { if (k === n && box()) box().innerHTML = '<p class="gh-no">No se pudo buscar ahora.</p>'; }
      }, 280);
    };
    input.oninput = find; input.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") { const b = res.querySelector("a, button"); input.blur(); if (b) b.click(); } };
    clear.onclick = () => { input.value = ""; find(); input.focus(); };
    res.onclick = (e) => {
      const sb = e.target.closest("[data-saga]");
      if (sb && window.REOTAKU_OPEN_SAGA) { closeAll(); window.REOTAKU_OPEN_SAGA(sb.dataset.saga); return; }
      const b = e.target.closest("[data-f]"); if (b) INDEX[+b.dataset.f][2]();
    };
  }
  const row = (id, img, t, s, href) => `<a class="gh-r" href="${href || "#/title/" + id}"><img src="${E(img || "")}" alt="" loading="lazy"><span><b translate="no">${E(t)}</b><small>${E(s)}</small></span></a>`;
  // the header button: one tap to everything
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("#hdr .gl-arrow")) { e.preventDefault(); e.stopImmediatePropagation(); hub(); } }, true);
  window.glOnChange(() => { const b = document.querySelector("#hdr .gl-arrow"); if (b && !b.dataset.hub) { b.dataset.hub = 1; b.innerHTML = svg(I.grid, 23); b.setAttribute("aria-label", "Centro"); b.removeAttribute("aria-expanded"); } });
  window.glHub = hub;

  /* ================= Vistazo: hold any card ================= */
  const CARD = ".xpc, .pc, .xf, .lc, .le, .ch-r, .gh-pick a";
  const idOfCard = (c) => ((c.getAttribute("href") || "").match(/#\/(?:title|watch)\/([^/?#]+)/) || [])[1];
  async function peek(id, src) {
    if (typeof id === "string" && id.startsWith("hentai:")) { location.hash = "#/title/" + id; return; }
    buzz(14);
    const isCatalog = typeof id === "string" && id.startsWith("catalog:");
    const isMovieCatalog = typeof id === "string" && id.startsWith("catalog:movie:");
    const el = sheet("pk", "Vistazo", `<div class="pk-a"><img src="${E(src || "")}" alt=""></div><div class="pk-b gh-drag"><div class="pk-t"><span class="sk" style="width:60%;height:30px"></span></div><p class="pk-m"></p><p class="pk-s"><span class="sk"></span><span class="sk"></span><span class="sk" style="width:70%"></span></p><div class="pk-g"></div><div class="pk-x"></div><div class="pk-c"><a class="pk-play" href="#/watch/${id}/1/sub">${svg(I.play, 20)}<span>Reproducir</span></a><button type="button" class="pk-add" aria-label="Añadir a mi lista"></button><a class="pk-i" href="#/title/${id}" aria-label="Detalles">${svg(I.info, 23)}</a></div></div>`);
    const q = (s) => el.querySelector(s), last = lib.last(id) || (!isCatalog && typeof lib.last === "function" ? lib.last(+id) : null);
    if (last && !isMovieCatalog) { q(".pk-play").href = `#/watch/${id}/${last.ep}/${last.lang || "sub"}`; q(".pk-play span").textContent = "Continuar episodio " + last.ep; }
    const mark = () => { const s = lib.get(id); q(".pk-add").innerHTML = s ? svg('<path d="m5 12.500 4.500 4.500L19 7.500"/>', 23) : svg(I.plus, 23); q(".pk-add").classList.toggle("on", !!s); }; mark();
    let m = null;
    q(".pk-add").onclick = () => { if (!m) return; const cid = isCatalog ? id : +id; window.glOpenList({ id: cid, title: isCatalog ? m.title : title(m), poster: isCatalog ? m.poster : m.coverImage?.extraLarge, genres: m.genres, format: m.format, year: isCatalog ? m.year : m.seasonYear, score: isCatalog ? m.score : (m.averageScore && m.averageScore / 10) }, () => el.isConnected && mark()); };
    // Every network step has a time limit: on a slow or rate-limited connection the sheet used to stay a skeleton forever.
    const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
    if (isCatalog && window.REOTAKU_MEDIA) {
      const quick = window.REOTAKU_MEDIA.peek(id);
      const paintCatalog = (d) => {
        m = d;
        if (!q(".pk-t img")) q(".pk-t").innerHTML = d.logo ? `<img src="${E(d.logo)}" alt="${E(d.title)}">` : `<b translate="no">${E(d.title)}</b>`;
        q(".pk-m").textContent = [d.score ? "★ " + (+d.score).toFixed(1) : "", d.year, d.mediaKind === "movie" ? "Película" : "Serie", d.runtime ? d.runtime + " min" : (d.episodes?.total > 1 ? d.episodes.total + " episodios" : "")].filter(Boolean).join(" · ");
        q(".pk-g").innerHTML = (d.genres || []).slice(0, 4).map((g) => `<span>${E(genreLabel(g))}</span>`).join("");
        q(".pk-s").textContent = d.overview || d.synopsis || "Sin sinopsis.";
        if (d.backdrop) { const im = new Image(); im.onload = () => { const i = el.isConnected && q(".pk-a img"); if (i) { i.src = im.src; i.classList.add("on"); } }; im.src = d.backdrop; }
      };
      if (quick) paintCatalog(quick);
      try {
        const d = await within(window.REOTAKU_MEDIA.getDetail(id), 9000);
        if (el.isConnected && d) paintCatalog(d);
      } catch {}
      return;
    }
    const fill = (md) => {
      m = md;
      const c = /^#[0-9a-f]{6}$/i.test((md.coverImage && md.coverImage.color) || "") ? md.coverImage.color : "#4da3ff"; el.style.setProperty("--c", c);
      if (!q(".pk-t img")) q(".pk-t").innerHTML = `<b translate="no">${E(title(md))}</b>`;
      q(".pk-m").textContent = [md.averageScore ? "★ " + (md.averageScore / 10).toFixed(1) : "", md.seasonYear, FMT[md.format], md.episodes ? md.episodes + " episodios" : ""].filter(Boolean).join(" · ");
      q(".pk-g").innerHTML = (md.genres || []).slice(0, 4).map((g) => `<span>${E(genreLabel(g))}</span>`).join("");
      if (md.nextAiringEpisode) { const t = new Date(md.nextAiringEpisode.airingAt * 1000), l = window.REOTAKU_LOCALE ? window.REOTAKU_LOCALE.language() : "es"; q(".pk-x").innerHTML = `${svg(I.clock, 18)}<span>Episodio ${md.nextAiringEpisode.episode}</span><b translate="no">${new Intl.DateTimeFormat(l, { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(t)}</b>`; }
    };
    // what the app already knows about this title shows at once
    try { const known = typeof metaCache !== "undefined" && metaCache.get(+id); if (known && known.title) fill({ coverImage: {}, ...known }); } catch {}
    try {
      const d = await within(al(`query($id:Int){Media(id:$id){${FIELDS}}}`, { id: +id }, "glpk:" + id), 9000); if (!el.isConnected) return;
      fill(d.Media);
    } catch {
      if (!el.isConnected) return;
      if (!m) {
        q(".pk-t").innerHTML = "";
        q(".pk-s").innerHTML = `<span>No se pudo cargar la información.</span> <button type="button" class="pk-retry" style="display:inline-flex;align-items:center;min-height:40px;margin-top:10px;padding:0 16px;border-radius:999px;border:0;background:#fff;color:#000;font:600 14px/1 inherit">Reintentar</button>`;
        q(".pk-retry").onclick = () => peek(id, src);
        return;
      }
    }
    const lang = window.REOTAKU_LOCALE ? window.REOTAKU_LOCALE.language() : "es";
    const artP = within(artFor({ anilistId: +id, title: m.title && m.title.romaji }, m), 9000).catch(() => null);
    const synP = within(window.glSyn ? window.glSyn(id, lang) : Promise.resolve(""), 9000).catch(() => "");
    artP.then((art) => {
      if (!el.isConnected) return;
      const bg = (art && art.backdrop ? art.backdrop.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/w780/") : "") || m.bannerImage || (m.coverImage && m.coverImage.extraLarge);
      if (bg) { const im = new Image(); im.onload = () => { const i = el.isConnected && q(".pk-a img"); if (i) { i.src = im.src; i.classList.add("on"); } }; im.src = bg; }
      if (art && art.logo) { const im = new Image(); im.onload = () => { if (el.isConnected) q(".pk-t").innerHTML = `<img src="${E(im.src)}" alt="${E(title(m))}">`; }; im.src = art.logo.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/w500/"); }
    });
    const [art, syn] = await Promise.all([artP, synP]);
    if (!el.isConnected) return;
    const plain = (m.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    q(".pk-s").textContent = (lang === "es" && art && art.localizedSynopsis) || syn || plain || "Sin sinopsis.";
  }
  window.glPeek = peek;
  let hold = 0, held = 0, x0 = 0, y0 = 0, cardEl = null;
  const stop = () => { clearTimeout(hold); if (cardEl) { cardEl.classList.remove("gh-press"); cardEl = null; } };
  document.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || !e.target.closest) return; const c = e.target.closest(CARD);
    if (!c || c.matches(".gl-lc") || e.target.closest("button") || !idOfCard(c)) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; cardEl = c; hold = setTimeout(() => { held = Date.now(); const id = idOfCard(c), im = c.querySelector("img"); stop(); peek(id, im && im.src); }, 430); setTimeout(() => { if (cardEl === c) c.classList.add("gh-press"); }, 140);
  }, { passive: true });
  document.addEventListener("touchmove", (e) => { if (cardEl && Math.hypot(e.touches[0].clientX - x0, e.touches[0].clientY - y0) > 9) stop(); }, { passive: true });
  for (const t of ["touchend", "touchcancel"]) document.addEventListener(t, stop, { passive: true });
  addEventListener("scroll", stop, { passive: true }); addEventListener("hashchange", stop);
  document.addEventListener("click", (e) => { if (held && Date.now() - held < 900) { held = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest(CARD)) e.preventDefault(); });

  /* ================= ¿Qué veo? ================= */
  const MOOD = [
    ["Acción", ["Action"], 101922, "Kimetsu no Yaiba", 2019],
    ["Comedia", ["Comedy"], 21202, "Kono Subarashii Sekai ni Shukufuku wo!", 2016],
    ["Emotivo", ["Drama"], 20665, "Shigatsu wa Kimi no Uso", 2014],
    ["Romance", ["Romance"], 101921, "Kaguya-sama wa Kokurasetai", 2019],
    ["Fantasía", ["Fantasy"], 154587, "Sousou no Frieren", 2023],
    ["Aventura", ["Adventure"], 21, "One Piece", 1999],
    ["Misterio", ["Mystery"], 19, "Monster", 2004],
    ["Terror", ["Horror"], 20605, "Tokyo Ghoul", 2014],
    ["Ciencia ficción", ["Sci-Fi"], 120377, "Cyberpunk: Edgerunners", 2022],
    ["Crimen", ["Crime", "Thriller"], 1535, "Death Note", 2006],
    ["Deportes", ["Sports"], 20464, "Haikyuu!!", 2014],
  ];
  const QV_TYPE = [["all", "Todo"], ["anime", "Anime"], ["movie", "Películas"], ["tv", "Series TV"]];
  const LEN = [["any", "Da igual"], ["movie", "Película"], ["short", "Corta"], ["long", "Larga"]], ERA = [["any", "Da igual"], ["new", "Reciente"], ["old", "Clásico"]];
  // TMDB backdrop of a series every viewer recognises, kept for a month
  const moodArt = async (id, t, y) => { const kept = store.get("glMoodArt", {}); if (kept[id]) return kept[id]; const a = await fetch("/api/art?id=" + id + "&artwork=art-3&format=TV&year=" + y + "&title=" + encodeURIComponent(t)).then((r) => r.json()).catch(() => ({})); const u = a.backdrop ? a.backdrop.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/w780/") : ""; if (u) store.set("glMoodArt", { ...store.get("glMoodArt", {}), [id]: u }); return u; };
  window.glMood = { list: MOOD, art: moodArt };
  function picker() {
    const tr = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);
    const st = { type: store.get("glQvType", "all"), mood: new Set(store.get("glMood", [0]).filter((i) => i < MOOD.length)), len: "any", era: "any" }, seen = new Set();
    const el = sheet("qv", tr("¿Qué veo?"), `<header class="gh-drag"><h2>${E(tr("¿Qué veo?"))}</h2><button type="button" class="gh-x" data-close aria-label="${E(tr("Cerrar"))}">${svg(I.x, 20)}</button></header><div class="gh-body"><div class="qv-f"><p>${E(tr("Tipo"))}</p><div class="qv-s" data-k="type">${QV_TYPE.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${st.type === k}">${E(tr(n))}</button>`).join("")}</div><div class="qv-m">${MOOD.map(([n, , id, t, y], k) => `<button type="button" data-m="${k}" aria-pressed="${st.mood.has(k)}"><img alt="" data-art="${id}" data-t="${E(t)}" data-y="${y}"><span>${E(tr(n))}</span><i>${svg(I.check, 16)}</i></button>`).join("")}</div><div class="qv-len-wrap"${st.type === "movie" || st.type === "tv" ? " hidden" : ""}><p>${E(tr("Duración"))}</p><div class="qv-s" data-k="len">${LEN.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${k === "any"}">${E(tr(n))}</button>`).join("")}</div></div><p>${E(tr("Época"))}</p><div class="qv-s" data-k="era">${ERA.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${k === "any"}">${E(tr(n))}</button>`).join("")}</div></div><div class="qv-r" hidden></div></div><footer><button type="button" class="qv-go">${E(tr("Sorpréndeme"))}</button></footer>`, { back: () => { if (!el.querySelector(".qv-r").hidden) { el.querySelector(".qv-r").hidden = true; el.querySelector(".qv-f").hidden = false; el.querySelector(".qv-go").textContent = tr("Sorpréndeme"); return true; } return false; } });
    el.querySelectorAll("[data-art]").forEach((im) => moodArt(+im.dataset.art, im.dataset.t, im.dataset.y).then((u) => { if (u) { im.onload = () => im.classList.add("on"); im.src = u; } }));
    const form = el.querySelector(".qv-f"), out = el.querySelector(".qv-r"), btn = el.querySelector(".qv-go"), lenWrap = el.querySelector(".qv-len-wrap");
    el.querySelector(".qv-m").onclick = (e) => { const b = e.target.closest("[data-m]"); if (!b) return; buzz(); const k = +b.dataset.m; st.mood.has(k) ? st.mood.delete(k) : st.mood.add(k); if (st.mood.size > 2) st.mood.delete([...st.mood][0]); el.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", st.mood.has(+x.dataset.m))); };
    el.querySelectorAll(".qv-s").forEach((s) => (s.onclick = (e) => {
      const b = e.target.closest("[data-v]"); if (!b) return;
      st[s.dataset.k] = b.dataset.v;
      s.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (s.dataset.k === "type") {
        store.set("glQvType", st.type);
        if (lenWrap) lenWrap.hidden = st.type === "movie" || st.type === "tv";
      }
    }));
    let pool = [], busy = false;
    const toCatalogMedia = (c) => ({
      id: c.id, title: { romaji: c.title, english: c.title },
      coverImage: { extraLarge: c.poster, large: c.poster, color: "#1c1c20" },
      averageScore: c.score ? Math.round(c.score * 10) : null,
      seasonYear: c.year, format: c.format, episodes: c.mediaKind === "movie" ? 1 : null,
      genres: c.genres || [], synopsis: c.overview || c.synopsis || "",
    });
    const eraOk = (yearVal, y) => {
      const yr = Number(yearVal) || 0;
      if (!yr) return true;
      if (st.era === "new") return yr >= y - 4;
      if (st.era === "old") return yr <= y - 14;
      return true;
    };
    const fetchPool = async () => {
      const g = [...st.mood].flatMap((k) => (MOOD[k] ? MOOD[k][1] : [])), y = new Date().getFullYear();
      const animeG = g.filter((x) => x !== "Crime");
      const wantAnime = st.type === "all" || st.type === "anime";
      const wantMovies = (st.type === "all" || st.type === "movie") && window.REOTAKU_MEDIA;
      const wantTv = (st.type === "all" || st.type === "tv") && window.REOTAKU_MEDIA;
      const a = ["type:ANIME", "isAdult:false", "sort:SCORE_DESC", "averageScore_greater:70", "popularity_greater:20000", "status_in:[RELEASING,FINISHED]"];
      if (animeG.length) a.push(`genre_in:[${animeG.map((x) => `"${x}"`).join(",")}]`);
      if (st.len === "movie") a.push("format:MOVIE"); else if (st.len === "short") a.push("episodes_lesser:14", "format_not:MOVIE"); else if (st.len === "long") a.push("episodes_greater:23");
      if (st.era === "new") a.push(`startDate_greater:${y - 4}0000`); else if (st.era === "old") a.push(`startDate_lesser:${y - 14}0000`);
      const catalogGenre = g[0] || "";
      const [pages, catalogMovies, catalogShows] = await Promise.all([
        wantAnime ? Promise.all([1, 1 + Math.floor(Math.random() * 3) + 1].map((p) => al(`query{Page(page:${p},perPage:25){media(${a.join(",")}){${FIELDS}}}}`, {}, "glqv:" + a.join() + p).catch(() => null))) : Promise.resolve([]),
        wantMovies ? window.REOTAKU_MEDIA.catalog("movie", 0, { genre: catalogGenre, sort: "score", limit: st.type === "movie" ? 48 : 16 }).catch(() => []) : Promise.resolve([]),
        wantTv ? window.REOTAKU_MEDIA.catalog("tv", 0, { genre: catalogGenre, sort: "score", limit: st.type === "tv" ? 48 : 16 }).catch(() => []) : Promise.resolve([]),
      ]);
      const catalogAll = [...(catalogMovies || []), ...(catalogShows || [])].filter((c) => eraOk(c.year, y)).map(toCatalogMedia);
      const animeAll = pages.filter(Boolean).flatMap((d) => d.Page.media || []);
      const mine = lib.all();
      const raw = [...animeAll, ...catalogAll].filter((m) => !seen.has(m.id) && !(mine[m.id] && ["completed", "watching", "dropped"].includes(mine[m.id].status)));
      pool = raw.filter((m, i, l) => l.findIndex((x) => x.id === m.id) === i).sort(() => Math.random() - 0.5);
    };
    const spin = async () => {
      if (busy) return; busy = true; buzz(12); btn.disabled = true; store.set("glMood", [...st.mood]);
      form.hidden = true; out.hidden = false; out.innerHTML = `<div class="qv-reel"><div class="qv-strip"></div></div><div class="qv-card" hidden></div>`;
      try { if (pool.length < 4 || form.dataset.dirty) await fetchPool(); } catch {}
      if (!el.isConnected) return;
      if (!pool.length) { out.innerHTML = '<div class="gh-stuck"><b>Nada con esa mezcla</b><p>Cambia algo y vuelve a probar.</p></div>'; btn.textContent = "Cambiar"; btn.disabled = busy = false; btn.onclick = again; return; }
      const win = pool.shift(); seen.add(win.id);
      const strip = [...Array.from({ length: 16 }, (_, i) => pool[i % Math.max(1, pool.length)] || win), win], box = out.querySelector(".qv-strip");
      box.innerHTML = strip.map((m) => `<img src="${E(m.coverImage.extraLarge || m.coverImage.large)}" alt="" style="background:${E(m.coverImage.color || "#222")}">`).join("");
      const w = box.firstChild.offsetWidth + 14, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      await box.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-w * (strip.length - 1)}px)` }], { duration: calm ? 1 : 2600, easing: "cubic-bezier(.12,.75,.12,1)", fill: "forwards" }).finished.catch(() => {});
      if (!el.isConnected) return; buzz(26);
      const c = out.querySelector(".qv-card"), col = /^#[0-9a-f]{6}$/i.test(win.coverImage.color || "") ? win.coverImage.color : "#4da3ff"; el.style.setProperty("--c", col); c.hidden = false;
      c.innerHTML = `<h3 translate="no">${E(title(win))}</h3><p class="qv-meta">${E([win.averageScore ? "★ " + (win.averageScore / 10).toFixed(1) : "", win.seasonYear, FMT[win.format], win.episodes ? win.episodes + " episodios" : ""].filter(Boolean).join(" · "))}</p><div class="pk-g">${(win.genres || []).slice(0, 4).map((g) => `<span>${E(genreLabel(g))}</span>`).join("")}</div><p class="qv-syn"></p><div class="pk-c"><a class="pk-play" href="#/watch/${win.id}/1/sub">${svg(I.play, 20)}<span>Reproducir</span></a><a class="pk-i" href="#/title/${win.id}" aria-label="Detalles">${svg(I.info, 23)}</a></div>`;
      btn.textContent = "Otra"; btn.disabled = busy = false;
      const lang = window.REOTAKU_LOCALE ? window.REOTAKU_LOCALE.language() : "es";
      let syn = win.synopsis || "";
      if (!syn && String(win.id).startsWith("catalog:") && window.REOTAKU_MEDIA) {
        const det = await window.REOTAKU_MEDIA.getDetail(win.id, { lite: true }).catch(() => null);
        syn = det?.synopsis || det?.overview || "";
      } else if (!String(win.id).startsWith("catalog:")) {
        const art = lang === "es" ? await artFor({ anilistId: win.id, title: win.title.romaji }, win).catch(() => null) : null;
        syn = (art && art.localizedSynopsis) || (await window.glSyn(win.id, lang).catch(() => "")) || syn;
      }
      const p = c.isConnected && c.querySelector(".qv-syn"); if (p) p.textContent = syn || "";
    };
    const again = () => { out.hidden = true; form.hidden = false; pool = []; btn.textContent = "Sorpréndeme"; btn.onclick = spin; };
    form.addEventListener("click", () => { pool = []; });
    btn.onclick = spin;
  }
  window.glPicker = picker;

  /* ================= search: three sources, one order ================= */
  const SF = "id idMal popularity title{romaji english} synonyms coverImage{large extraLarge color} bannerImage format episodes seasonYear averageScore genres status description(asHtml:false)";
  const esNames = () => { const o = {}; try { if ((window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es") === "es") for (const [k, v] of spanishTitles) o[k] = v; for (const [k, v] of Object.entries(lib.all())) if (v.title && !o[k]) o[k] = v.title; } catch {} return o; };
  const shape = (m) => ({ anilistId: m.id, malId: m.idMal, title: m.title.english || m.title.romaji, poster: m.coverImage.extraLarge || m.coverImage.large, format: m.format, year: m.seasonYear, score: m.averageScore ? m.averageScore / 10 : null, genres: m.genres, status: m.status, synopsis: String(m.description || "").replace(/<[^>]*>/g, " "), episodes: m.episodes ? { total: m.episodes } : undefined, _n: [m.title.english, m.title.romaji, ...(m.synonyms || [])], _p: m.popularity });
  const normSearch = (s) => String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const relScore = (qNorm, title, alts = []) => {
    if (!qNorm) return 0;
    const qCompact = qNorm.replace(/ /g, "");
    const qTokens = qNorm.split(" ").filter(Boolean);
    let best = 0;
    for (const raw of [title, ...(alts || [])]) {
      if (!raw) continue;
      const n = normSearch(raw);
      if (!n) continue;
      if (n === qNorm) best = Math.max(best, 100);
      else if (n.startsWith(qNorm + " ") || n.startsWith("the " + qNorm)) best = Math.max(best, 90);
      else if (n.startsWith(qNorm)) best = Math.max(best, 84);
      else if ((" " + n + " ").includes(" " + qNorm + " ")) best = Math.max(best, 74);
      else if (n.includes(qNorm)) best = Math.max(best, 62);
      else if (qCompact.length >= 3 && n.replace(/ /g, "").includes(qCompact)) best = Math.max(best, 56);
      else if (qTokens.length > 1 && qTokens.every((tk) => n.includes(tk))) best = Math.max(best, 52);
    }
    return best;
  };
  const shapeMangaHit = (m) => ({
    id: m.id,
    anilistId: m.id,
    title: m.title.english || m.title.romaji || m.title.native || "",
    poster: m.coverImage?.extraLarge || m.coverImage?.large || "",
    format: m.format === "NOVEL" ? "Light Novel" : m.countryOfOrigin === "KR" ? "Manhwa" : m.countryOfOrigin === "CN" ? "Manhua" : "Manga",
    year: m.startDate?.year || null,
    score: m.averageScore ? m.averageScore / 10 : null,
    genres: m.genres || [],
    mediaKind: "manga",
    _n: [m.title.english, m.title.romaji, m.title.native],
    _p: m.popularity || 0,
  });
  const timed = (p, ms, fb) => Promise.race([p.catch(() => fb), new Promise((r) => setTimeout(() => r(fb), ms))]);
  window.glFind = async (t, limit = 36, opts = {}) => {
    const q = String(t || "").trim();
    if (!q) return [];
    const qNorm = normSearch(q);
    const includeCatalog = opts.catalog !== false;
    const includeManga = opts.manga !== false;
    const includeTurkish = opts.turkish !== false;
    // Never block search waiting on the background rpFind index: warm it passively instead.
    if (window.rpFind && !rpFind._warming) { rpFind._warming = true; rpFind.load(al).catch(() => {}); }
    const adultFilter = (window.GL && GL.get("adult")) ? "" : "isAdult:false,";
    const shapeTurkishHit = (x) => ({
      id: x.id || ("turkish:" + x.slug),
      anilistId: x.id || ("turkish:" + x.slug),
      title: x.title || "",
      poster: x.poster || "",
      backdrop: x.backdrop || x.poster || "",
      mediaKind: "turkish",
      format: "Turkish",
      year: x.year || "",
      genres: x.genres || ["Drama"],
      _p: 25000,
    });
    const [a, b, catalogRes, mangaRes, turkishRes] = await Promise.all([
      timed(api(`/titles?q=${encodeURIComponent(q)}&limit=24`).then((j) => j.data || j), 3200, []),
      timed(al(`query($q:String){Page(perPage:20){media(search:$q,type:ANIME,isAdult:false,sort:SEARCH_MATCH){${SF}}}}`, { q }, "glf2:" + q.toLowerCase()).then((d) => d?.Page?.media || []), 4200, []),
      includeCatalog && window.REOTAKU_MEDIA ? timed(window.REOTAKU_MEDIA.search(q, 18), 4500, []) : Promise.resolve([]),
      includeManga ? timed(al(`query($q:String){Page(perPage:10){media(search:$q,type:MANGA,${adultFilter}sort:[SEARCH_MATCH,POPULARITY_DESC]){id popularity title{romaji english native} coverImage{large extraLarge} format countryOfOrigin averageScore startDate{year} genres}}}`, { q }, "glfm2:" + (adultFilter ? "" : "18:") + q.toLowerCase()).then((d) => (d?.Page?.media || []).map(shapeMangaHit)), 4200, []) : Promise.resolve([]),
      includeTurkish ? timed(fetch(`/api/reotaku-series/browse?tab=series&q=${encodeURIComponent(q)}&page=1`).then((r) => (r.ok ? r.json() : null)).then((d) => ((d && d.items) || []).slice(0, 12).map(shapeTurkishHit)), 3200, []) : Promise.resolve([]),
    ]);
    const by = new Map(), put = (x) => { const id = +x.anilistId; if (id && !x.adult && !by.has(id)) by.set(id, x); };
    (Array.isArray(b) ? b : []).map(shape).forEach(put);
    (Array.isArray(a) ? a : []).forEach(put);
    const es = esNames();
    const rankedAnime = window.rpFind
      ? rpFind.rank(q, [...by.values()], (x) => ({ id: +x.anilistId, names: (x._n || [x.title, x.nativeTitle]).concat(es[x.anilistId] || []), pop: x._p }))
      : [...by.values()];
    const scored = [];
    const seenKeys = new Set();
    const pushItem = (item, kindBoost) => {
      const key = (item.mediaKind === "manga" ? "mg:" : "") + String(item.id || item.anilistId || "");
      if (!key || seenKeys.has(key)) return;
      seenKeys.add(key);
      const r = relScore(qNorm, item.title, item._n || [item.originalTitle, es[item.anilistId]]);
      const popBonus = Math.min(8, Math.log10(Math.max(10, Number(item._p || item.votes || 50))) * 1.4);
      const scoreBonus = item.score ? Math.min(3, Number(item.score) * 0.25) : 0;
      scored.push({ item, total: r + kindBoost + popBonus + scoreBonus });
    };
    (Array.isArray(catalogRes) ? catalogRes : []).forEach((x) => pushItem(x, 2));
    (Array.isArray(turkishRes) ? turkishRes : []).forEach((x) => pushItem(x, 2));
    rankedAnime.forEach((x) => pushItem(x, 2.5));
    (Array.isArray(mangaRes) ? mangaRes : []).forEach((x) => pushItem(x, 0.5));
    scored.sort((x, y) => y.total - x.total);
    return scored.slice(0, limit).map((x) => x.item);
  };
  setTimeout(() => { if (window.rpFind) rpFind.load(al).catch(() => {}); }, 9000);

  /* ================= search page: never empty ================= */
  async function fillSearch() {
    const page = document.querySelector("#app .sp-page"), input = page && page.querySelector("#sq"); if (!page || page.querySelector(".gh-sp")) return;
    const box = document.createElement("div"); box.className = "gh-sp"; box.innerHTML = `<button type="button" class="gh-qv"><i>${svg(I.spark, 26)}</i><span><b>¿Qué veo?</b><small>Elige un género y te proponemos una serie</small></span>${svg(I.chev, 20)}</button><h2>Tendencias</h2><div class="gh-rank">${'<span class="sk"></span>'.repeat(6)}</div><h2>Géneros</h2><div class="gh-gen">${GENRES.slice(0, 12).map((g, k) => `<a href="#/browse?genre=${encodeURIComponent(g)}" style="--h:${(k * 47 + 210) % 360}">${E(genreLabel(g))}</a>`).join("")}</div>`;
    page.append(box); box.querySelector(".gh-qv").onclick = picker;
    const sync = () => { box.hidden = !!input.value.trim(); }; input.addEventListener("input", sync); page.addEventListener("click", () => setTimeout(sync, 60)); sync();
    try { const d = await al(`query{Page(perPage:10){media(type:ANIME,isAdult:false,sort:TRENDING_DESC){${FIELDS}}}}`, {}, "ghtrend:" + new Date().toISOString().slice(0, 13)); const r = box.querySelector(".gh-rank"); if (r) r.innerHTML = d.Page.media.map((m, k) => `<a class="gh-r" href="#/title/${m.id}"><em>${k + 1}</em><img src="${E(m.coverImage.large)}" alt="" loading="lazy"><span><b translate="no">${E(title(m))}</b><small>${E([FMT[m.format], m.seasonYear, m.averageScore ? "★ " + (m.averageScore / 10).toFixed(1) : ""].filter(Boolean).join(" · "))}</small></span></a>`).join(""); } catch { const r = box.querySelector(".gh-rank"); if (r) { r.previousElementSibling.remove(); r.remove(); } }
  }

  /* ================= series page: play bar once the button scrolls away ================= */
  let bar = null, seeing = null;
  const dropBar = () => { if (seeing) seeing.disconnect(); seeing = null; if (bar) { bar.remove(); bar = null; } document.documentElement.classList.remove("pb-on"); };
  function playBar() {
    const id = (location.hash.match(/^#\/title\/(\d+)/) || [])[1], acts = id && document.querySelector("#app .dpage .dmain > .acts"), play = acts && acts.querySelector("a.btn.big");
    if (!play) { if (bar) dropBar(); return; }
    if (bar && bar.dataset.id === id) { const s = bar.querySelector(".pb-l"), t = play.textContent.trim(); if (s.textContent !== t) { s.textContent = t; bar.querySelector(".pb-p").href = play.getAttribute("href"); } return; }
    dropBar();
    const img = document.querySelector("#app .daside .poster"), name = (document.querySelector("#dTitle h1") || {}).textContent || "";
    bar = document.createElement("div"); bar.className = "gh-pb"; bar.dataset.id = id; bar.inert = true; bar.innerHTML = `<img src="${E((img && img.src) || "")}" alt=""><span><b translate="no">${E(name)}</b><small class="pb-l">${E(play.textContent.trim())}</small></span><a class="pb-p" href="${E(play.getAttribute("href"))}" aria-label="Reproducir">${svg(I.play, 22)}</a>`;
    document.body.append(bar); bar.querySelector("span").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
    seeing = new IntersectionObserver(([x]) => { if (!bar) return; const on = !x.isIntersecting && x.boundingClientRect.top < 0; bar.classList.toggle("on", on); bar.inert = !on; document.documentElement.classList.toggle("pb-on", on); }); seeing.observe(acts);
  }
  addEventListener("hashchange", () => { if (!/^#\/title\//.test(location.hash)) dropBar(); });

  /* ================= small page fixes ================= */
  let calDone = "";
  window.glOnChange(() => {
    fillSearch(); playBar();
    // the calendar opened on all seven days (17,000 px): today first
    if (location.hash.startsWith("#/schedule")) { const t = [...document.querySelectorAll("#app button[data-d='0'], #app button.today")][0]; if (t && calDone !== location.hash && document.querySelector("#app button.on[data-d='-1'], #app button.on[data-day='-1']")) { calDone = location.hash; t.click(); } } else calDone = "";
    const quick = document.querySelector("#app .gl-explore:not(.gl-explore-4k):not(.gl-explore-hentai) .xp-quick"); if (quick && !quick.querySelector(".xq-p")) { const b = document.createElement("button"); b.type = "button"; b.className = "xq-p"; b.innerHTML = svg(I.spark, 17) + "<span>¿Qué veo?</span>"; b.onclick = (e) => { e.stopPropagation(); picker(); }; quick.prepend(b); }
  });
  /* ================= series page ================= */
  const NOFACE = /\/(character|staff)\/(large|medium)\/default\.jpg/;
  const initials = (n) => (n || "").split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase();
  function detail() {
    const m = /^#\/title\/(\d+)/.exec(location.hash) && document.querySelector("#app .dpage .dmain"); if (!m) return;
    // a character without a picture shows the person who voices them; without either, their initials
    for (const f of m.parentElement.querySelectorAll(".cast106 figure")) {
      const c = f.querySelector(".cast106-c"), a = c && c.querySelector("img:not(.cast106-va)"), v = c && c.querySelector(".cast106-va"); if (!a || f.dataset.gl) continue; f.dataset.gl = 1;
      const none = (i) => !i || NOFACE.test(i.src); if (v && none(v)) v.remove();
      if (none(a)) { if (v && !none(v)) { a.src = v.src.replace("/medium/", "/large/"); v.remove(); } else { const t = document.createElement("i"); t.className = "gl-ini"; t.textContent = initials((f.querySelector("b") || {}).textContent); a.replaceWith(t); } }
    }
    // an episode called like the series has no name of its own
    const series = plain((document.querySelector("#dTitle h1") || {}).textContent || ""), eps = [...m.querySelectorAll("a.ep")], names = eps.map((e) => (e.querySelector("h4") || {}).textContent || "");
    eps.forEach((e, i) => { const h = e.querySelector("h4"), n = plain(names[i].trim()), k = e.dataset.ep; if (!h || !k || h.dataset.ep3) return; if (n && (n === series || (eps.length > 2 && names.filter((x) => plain(x.trim()) === n).length > 2))) { h.textContent = "Episodio " + k; h.classList.remove("t77-fill"); e.classList.add("gl-noname"); } });
    // one line of facts instead of three rows of pills
    const chips = m.querySelector(":scope > .chips"); if (chips) {
      const sig = chips.textContent; let box = m.querySelector(":scope > .gl-facts");
      if (!box || box.dataset.sig !== sig) {
        if (!box) { box = document.createElement("div"); box.className = "gl-facts"; chips.after(box); } box.dataset.sig = sig;
        const all = [...chips.children], txt = (x) => x.textContent.trim(), next = all.find((x) => /^Ep\. ?\d+/.test(txt(x))), facts = all.filter((x) => x.matches("span") && x !== next), gen = all.filter((x) => x.matches("a")).slice(0, 4);
        box.innerHTML = `<p>${facts.map((x) => `<span${x.matches(".x106-gold") ? ' class="st"' : ""}>${x.matches(".x106-gold") ? "★ " : ""}${E(txt(x))}</span>`).join("")}</p><p class="g">${gen.map((x) => `<a href="${E(x.getAttribute("href"))}">${E(txt(x))}</a>`).join("")}</p>${next ? `<p class="n">${E(txt(next))}</p>` : ""}`;
      }
    }
    { const fx = m.querySelector(":scope > .gl-facts > p"), sid = (/^#\/title\/(\d+)/.exec(location.hash) || [])[1]; if (fx && sid && !fx.querySelector(".st") && fx.dataset.sc !== sid) { fx.dataset.sc = sid; api("/series/" + sid).then(async (r) => { let v = +(r.data && r.data.score) || 0; if (!v && window.glDetail) try { v = ((await window.glDetail(sid)).averageScore || 0) / 10; } catch {} const now = m.querySelector(":scope > .gl-facts > p"); if (v && now && now.isConnected && !now.querySelector(".st") && location.hash.includes("/" + sid)) now.insertAdjacentHTML("afterbegin", `<span class="st">★ ${v.toFixed(2).replace(/0$/, "")}</span>`); }).catch(() => {}); } }
    // outside links: the same two on every series, from its own ids
    const lid = (/^#\/title\/(\d+)/.exec(location.hash) || [])[1];
    if (lid && (m.querySelector(":scope > .gl-out") || {}).dataset?.id !== lid) { m.querySelectorAll(":scope > .gl-out").forEach((x) => x.remove()); const d = document.createElement("div"); d.className = "gl-out"; d.dataset.id = lid; d.innerHTML = `<a href="https://anilist.co/anime/${lid}" target="_blank" rel="noopener" translate="no">AniList</a>`; m.append(d); glTitle(lid).then((t) => { if (d.isConnected && t.idMal) d.insertAdjacentHTML("beforeend", `<a href="https://myanimelist.net/anime/${t.idMal}" target="_blank" rel="noopener" translate="no">MyAnimeList</a>`); }).catch(() => {}); }
  }
  // Episode pictures, names and summaries of THIS season. TMDB often counts straight through all seasons, so the episodes of the
  // earlier ones are skipped; another season's pictures are never shown. Other app languages only take texts in their own language.
  const EPS = new Map(), priorEps = async (id, deep = 0) => { if (deep > 6) return 0; const d = await glTitle(id), e = d.relations.edges.find((r) => r.relationType === "PREQUEL" && r.node.type === "ANIME" && /^(TV|ONA|TV_SHORT)$/.test(r.node.format)); return e ? (await priorEps(e.node.id, deep + 1)) + (e.node.episodes || 0) : 0; };
  const seasonEps = (id, lo) => {
    const language = uiLang();
    const key = id + ":" + lo + ":" + language; if (EPS.has(key)) return EPS.get(key);
    const p = (async () => {
      const m = await glTitle(id); if (m.format === "MOVIE") return null;
      const art = await artFor({ anilistId: +id, title: m.title.romaji, year: m.seasonYear, format: m.format }, { title: m.title }); if (!art || art.kind !== "tv" || !art.tmdbId) return null;
      const get = async (a, b) => {
        const data = await (await fetch(`/api/stills?tmdb=${art.tmdbId}&year=${m.seasonYear || ""}&from=${a}&to=${b}&anime=${encodeURIComponent(id)}&gl=1&lang=${language}&episodeLang=1`)).json();
        const stills = data.stills || {};
        for (const item of Object.values(stills)) {
          const lang = item.lang?.toLowerCase().split("-")[0];
          const titleLang = (item.titleLang || lang)?.toLowerCase().split("-")[0];
          if (titleLang !== language && lang !== "en") item.title = "";
          if (!lang || (lang !== language && lang !== "en" && lang !== data.originalLanguage)) item.syn = "";
          item.lang = lang;
          item.titleLang = titleLang;
        }
        return stills;
      };
      const ok = (st) => { const x = Object.values(st).find((q) => q.air), y = x && +x.air.slice(0, 4); return x ? !m.seasonYear || y === m.seasonYear || y === m.seasonYear + 1 || (y === m.seasonYear - 1 && x.air.slice(5, 7) === "12") : false; };
      let st = await get(lo, lo + 23); if (ok(st)) return st;
      const n = await priorEps(id); if (!n) return null; const w = await get(lo + n, lo + n + 23); if (!ok(w)) return null; st = {}; for (const k in w) st[k - n] = w[k]; return st;
    })().catch(() => { EPS.delete(key); return null; });
    EPS.set(key, p);
    p.then(rows => { if (!rows || !Object.keys(rows).length) setTimeout(() => EPS.delete(key), 120000); });
    return p;
  };
  window.glSeasonEps = seasonEps;
  const generic = window.glGeneric || ((t) => !t);
  /* Every place that names an episode asks the data engine; none of them writes "Episode 8" on its own. */
  const setName = (h, x) => { if (!h || !x) return; h.classList.remove("ep-wait", "t77-fill", "gl-noname"); h.classList.toggle("ep-sum", x.kind === "s"); const current = h.textContent.trim();
    const placeholder = generic(current) || current === T_("Título por anunciar");
    const t = x.kind !== "t" && !placeholder ? current : x.title; if (h.textContent !== t) h.textContent = t; h.dataset.ep3 = t; h.setAttribute("translate", "no"); };
  const enrichedEpisodeRows = new WeakSet();
  function enrichEpisodes(id, rows) {
    // The page observer also fires when metadata updates the DOM.
    const list = [...rows].filter(row => !enrichedEpisodeRows.has(row) && !row.classList.contains("ep-concealed"));
    for (const row of list) enrichedEpisodeRows.add(row);
    for (const lo of new Set(list.map((e) => Math.floor((+e.dataset.ep - 1) / 24) * 24 + 1))) {
      const mine = list.filter((e) => +e.dataset.ep >= lo && +e.dataset.ep < lo + 24);
      // EP-WAIT cap: the name lookup can take seconds on a cold start; a row is never a grey bar for more than 1.2 s
      for (const e of mine) { const h = e.querySelector("h4"); if (h && !h.dataset.ep3 && generic(h.textContent)) { h.classList.add("ep-wait"); setTimeout(() => h.classList.remove("ep-wait"), 1200); } }
      const paint = (data, primary) => {
        for (const row of mine) {
          const item = data?.[+row.dataset.ep];
          if (!item || !row.isConnected) continue;
          const h = row.querySelector("h4");
          if (h && (!item.titleLang || item.titleLang === uiLang() || item.titleLang === "en") && !generic(item.title) && (generic(h.textContent) || h.textContent === T_("Título por anunciar") || h.classList.contains("t77-fill") || h.classList.contains("gl-noname"))) {
            setName(h, { kind: "t", title: item.title });
          }
          const lang = item.lang;
          if (h && item.syn) {
            const summary = row.querySelector("p") || document.createElement("p");
            const rank = primary + (lang === uiLang() ? 30 : lang === "en" ? 20 : 10);
            summary.classList.add("ep-summary");
            if (rank >= Number(summary.dataset.synRank || (summary.textContent.trim() && !summary.classList.contains("t77-fill") ? 5 : 0))) {
              summary.dataset.synRank = rank;
              summary.lang = lang;
              if (summary.textContent !== item.syn) summary.textContent = item.syn;
              if (!summary.isConnected) h.after(summary);
            }
          }
          const thumb = row.querySelector(".th");
          if (!thumb || !item.thumb || (thumb.dataset.stillRank || 0) >= primary || thumb.dataset["try" + primary] === item.thumb) continue;
          thumb.dataset["try" + primary] = item.thumb;
          const image = new Image();
          image.alt = "";
          image.decoding = "async";
          const oldImage = thumb.querySelector("img");
          if (oldImage?.getAttribute("src") === item.thumb) continue;
          image.onload = () => {
            if (!thumb.isConnected || (thumb.dataset.stillRank || 0) >= primary) return;
            const old = thumb.querySelector("img");
            if (old) old.replaceWith(image); else thumb.prepend(image);
            thumb.querySelector(".ph")?.remove();
            thumb.dataset.stillRank = primary;
          };
          image.src = /thetvdb/.test(item.thumb) ? "/api/img?u=" + encodeURIComponent(item.thumb) : item.thumb;
        }
      };
      seasonEps(id, lo).then(data => paint(data, 2)).catch(() => {});
      window.glZip?.(id).then(data => paint(data, 1)).catch(() => {});
      const need = mine.filter((e) => { const h = e.querySelector("h4"); return h && h.dataset.ep3 !== h.textContent; });
      if (need.length) window.glEps(id, lo).then((m) => { for (const e of need) if (e.isConnected) setName(e.querySelector("h4"), m.get(+e.dataset.ep)); }).catch(() => { for (const e of need) { const h = e.querySelector("h4"); h && h.classList.remove("ep-wait"); } });
    }
  }
  const episodes = () => {
    const id = (/^#\/(?:title|watch)\/(\d+)/.exec(location.hash) || [])[1];
    const preview = document.querySelector("#qvEps[data-anime-id]");
    if (preview) enrichEpisodes(preview.dataset.animeId, preview.querySelectorAll("a.ep[data-ep]"));
    if (id) {
      enrichEpisodes(id, document.querySelectorAll("#app .dpage a.ep[data-ep], #watch .eps a.ep[data-ep]"));
      const ep = (/^#\/watch\/\d+\/(\d+)/.exec(location.hash) || [])[1];
      if (ep) {
        const h = document.querySelector("#watch .wtitle h1, #app .wtitle h1"), b = document.querySelector("#player .rp-title b"), sm = document.querySelector("#player .rp-title small");
        if (h && (h.dataset.epk !== id + ":" + ep || h.dataset.ep3 !== h.textContent)) { h.dataset.epk = id + ":" + ep; h.classList.remove("ep-wait"); window.glEpName(id, ep).then((x) => { if (h.isConnected && h.dataset.epk === id + ":" + ep) setName(h, { kind: x.kind, title: x.kind === "n" ? x.title : x.title }); }).catch(() => h.classList.remove("ep-wait")); }
        const le = document.querySelector('#app .playback-episode[data-episode]:not([data-named])'); if (le) { le.dataset.named = 1; window.glEpName(id, ep).then((x) => { if (x.kind !== "n" && le.isConnected) le.textContent = T_("Episodio") + " " + ep + " · " + x.title; }).catch(() => {}); }
      }
    }
    // cards: "Episode 8 · True Magic Knights"
    for (const c of document.querySelectorAll('#app a.lc[href*="#/watch/"]:not([data-epn]), #app a.lx[href*="#/watch/"]:not([data-epn])')) { c.dataset.epn = 1; nameSeen.observe(c); }
  };
  const nameSeen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { nameSeen.unobserve(e.target); cardName(e.target); } }, { rootMargin: "400px 900px" });
  window.__reotakuOnRailGrow = (rail) => {
    for (const c of rail.querySelectorAll('a.lc[href*="#/watch/"]')) {
      cardName(c);
    }
  };
  const cardName = async (c) => {
    const m = /#\/watch\/(\d+)\/(\d+)/.exec(c.getAttribute("href") || ""); if (!m) return;
    if (c.matches(".lx")) { const et = c.querySelector(".lx-et"), t = et && et.textContent.replace(/^\s*·\s*/, ""); if (t && !generic(t)) return void window.glFeed(m[1], m[2], t); const x = await window.glEpName(m[1], m[2]).catch(() => null); if (x && x.kind !== "n" && et && et.isConnected) { et.textContent = " · " + x.title; et.style.display = ""; } return; }
    const sm = c.querySelector(".lc-info small"); if (!sm) return; const node = [...sm.childNodes].filter((n) => n.nodeType === 3).pop(); if (!node) return;
    const bits = node.nodeValue.split(" · "), first = bits[0].trim(), feedName = !generic(first) && bits.length > 1 && !/^(hace|\d|quedan|faltan|SUB|DUB)/i.test(first);
    if (feedName) return void window.glFeed(m[1], m[2], first);
    const x = await window.glEpName(m[1], m[2]).catch(() => null); if (!x || x.kind === "n" || !node.isConnected) return;
    const word = T_("Episodio") + " " + m[2]; node.nodeValue = [generic(first) ? `${word} · ${x.title}` : x.title, ...(generic(first) ? bits.slice(1) : bits)].join(" · ");
  };
  window.glOnChange(detail); window.glOnChange(episodes);

  /* ================= Explorar: uniform crisp portrait grid (never stretch 9th cards into wide blocks) ================= */
  const spots = () => {};

  /* ================= one rule for titles on pictures: the series' own lettering, plain words only when none exists ================= */
  const LOGO = new Map(), logoOf = (id, name) => {
    const k = String(id);
    if (!LOGO.has(k)) {
      if (k.startsWith("catalog:") && window.REOTAKU_MEDIA?.getLogo) {
        LOGO.set(k, window.REOTAKU_MEDIA.getLogo(k).then((u) => (u ? u.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/w500/") : "")).catch(() => { LOGO.delete(k); return ""; }));
      } else if (/^\d+$/.test(k)) {
        LOGO.set(k, artFor({ anilistId: +k, title: name }, { title: { romaji: name } }).then((a) => (a && a.logo ? a.logo.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/w500/") : "")).catch(() => { LOGO.delete(k); return ""; }));
      } else {
        LOGO.set(k, Promise.resolve(""));
      }
    }
    return LOGO.get(k);
  };
  // dark lettering on a dark picture becomes white
  const lightUp = (im) => { try { const c = document.createElement("canvas"), w = (c.width = 48), h = (c.height = 20), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let n = 0, k = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 120) { n++; const hi = Math.max(d[i], d[i + 1], d[i + 2]), lo = Math.min(d[i], d[i + 1], d[i + 2]); if (hi < 90 && hi - lo < 40) k++; } if (n && k / n > 0.8) im.classList.add("wh"); else if (n && k / n > 0.14) im.classList.add("edge"); } catch {} };
  const seenLogo = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { seenLogo.unobserve(e.target); putLogo(e.target); } }, { rootMargin: "300px 600px" });
  const putLogo = async (c) => {
    const id = (String(c.getAttribute("href")).match(/#\/(?:title|watch)\/((?:catalog:(?:movie|tv):)?\d+)/) || [])[1], b = c.querySelector(".xf-t > b, .lc-info > h3, .lx-b > .lx-tt"); if (!id || !b) return;
    const src = await logoOf(id, b.getAttribute("title") || c.getAttribute("aria-label") || b.textContent); if (!src || !b.isConnected) return; const im = new Image(); im.crossOrigin = "anonymous"; im.alt = b.textContent.trim(); im.decoding = "async";
    im.onload = () => { if (!b.isConnected) return; const r = im.naturalWidth / Math.max(1, im.naturalHeight); if (r < 0.7) return; im.className = "gl-tl" + (r < 1.5 ? " sq" : ""); lightUp(im); b.style.setProperty("display", "none", "important"); b.after(im); }; im.onerror = () => { if (im.crossOrigin) { im.removeAttribute("crossorigin"); im.src = src; } }; im.src = src + (src.includes("?") ? "&" : "?") + "l=1";
  };
  const logos = () => {
    for (const c of document.querySelectorAll("#app .xp-feat a.xf:not([data-lg]), #app .sec .rail.wide > a.lc:not([data-lg]), #app a.lx:not([data-lg])")) { c.dataset.lg = 1; seenLogo.observe(c); }
    const dTitle = document.querySelector("#dTitle");
    const catalogMatch = /^#\/title\/(catalog:(?:movie|tv):\d+)/.exec(location.hash.replace(/%3A/gi, ":"));
    if (dTitle && catalogMatch && !dTitle.querySelector("img.tlogo") && dTitle.dataset.cataloglg !== catalogMatch[1]) {
      dTitle.dataset.cataloglg = catalogMatch[1];
      const h1 = dTitle.querySelector("h1");
      logoOf(catalogMatch[1], h1?.textContent || "").then((src) => {
        if (!src || !dTitle.isConnected || location.hash.indexOf(catalogMatch[1]) < 0 || dTitle.querySelector("img.tlogo")) return;
        const im = new Image(); im.crossOrigin = "anonymous"; im.className = "tlogo"; im.alt = h1?.textContent || ""; im.decoding = "async";
        im.onload = () => { if (!dTitle.isConnected || dTitle.querySelector("img.tlogo")) return; lightUp(im); if (h1) h1.style.setProperty("display", "none", "important"); dTitle.prepend(im); };
        im.onerror = () => { if (im.crossOrigin) { im.removeAttribute("crossorigin"); im.src = src; } };
        im.src = src + (src.includes("?") ? "&" : "?") + "l=1";
      }).catch(() => {});
    }
  };
  window.glOnChange(logos);

  /* ================= Inicio: rows with a character of their own ================= */
  const homeRows = () => {
    if (!/^#?\/?$|^#\/(home)?$/.test(location.hash)) return;
    for (const sec of document.querySelectorAll("#app > .sec")) {
      const rail = sec.querySelector(":scope .rail"), com = sec.querySelector("#rCom"), chips = sec.querySelector(".gchips"), pick = sec.querySelector(".tpick, .hr-sh");
      const kind = pick ? "pick" : sec.querySelector("#topSel") ? "top" : chips ? "gen" : com ? "com" : rail && rail.matches(":not(.wide)") ? "row" : ""; if (!kind) continue;
      if (sec.dataset.hr !== kind) { sec.dataset.hr = kind; sec.classList.add("hr-" + kind); }
      if (kind === "pick") {
        if (pick.matches(".tpick")) { pick.removeAttribute("onclick"); pick.className = "hr-sh"; pick.innerHTML = svg(I.spark, 20) + "<span>¿Qué veo?</span>"; pick.onclick = () => picker(); }
        for (const c of rail ? rail.querySelectorAll(":scope > .pc:not([data-hc])") : []) {
          c.dataset.hc = 1; const id = idOfCard(c), name = (c.querySelector("h3") || {}).textContent || c.getAttribute("aria-label") || "", sc = c.dataset.s, gs = (c.dataset.g || "").split("|").filter(Boolean).slice(0, 2).map((g) => genreLabel(g)).join(" · ");
          const t = document.createElement("span"); t.className = "hr-t"; t.innerHTML = `<b translate="no">${E(name)}</b><small>${E([sc ? "★ " + (+sc).toFixed(1) : "", gs].filter(Boolean).join(" · "))}</small>`; c.append(t);
          artFor({ anilistId: id, title: name }, { title: { romaji: name } }).then((a) => { if (!c.isConnected || !a) return; if (a.logo) { const l = new Image(); l.crossOrigin = "anonymous"; l.className = "gl-tl"; l.alt = ""; l.onload = () => { lightUp(l); const b = t.querySelector("b"); b.style.setProperty("display", "none", "important"); b.after(l); }; const ls = a.logo.replace(/\/t\/p\/(original|w\d+)\//, "/t/p/w500/"); l.onerror = () => { if (l.crossOrigin) { l.removeAttribute("crossorigin"); l.src = ls; } }; l.src = ls + "?l=1"; } }).catch(() => {});
        }
      } else if (kind === "top") { if (rail) [...rail.querySelectorAll(":scope > .pc")].forEach((c, i) => { let n = c.querySelector(".hr-n"); if (!n) { n = document.createElement("i"); n.className = "hr-n"; c.prepend(n); } if (n.textContent !== String(i + 1)) { n.textContent = i + 1; n.classList.toggle("two", i > 8); } }); }
      else if (kind === "gen") for (const a of chips.querySelectorAll(":scope > a:not([data-hc])")) { a.dataset.hc = 1; const g = new URLSearchParams((a.getAttribute("href") || "").split("?")[1] || "").get("genre"), m = MOOD.find((x) => x[1][0] === g), n = a.textContent.trim(); a.innerHTML = `<b class="hr-g">${E(n)}</b>`; if (m) moodArt(m[2], m[3], m[4]).then((u) => { if (u && a.isConnected) { const im = new Image(); im.alt = ""; im.onload = () => a.prepend(im); im.src = u; } }); else a.remove(); }
    }
  };
  window.glOnChange(homeRows);

  /* ---- names in the language of the app: the catalogue only knows the romanised Japanese title ---- */
  // five tabs, localized cleanly across all 12 app languages
  const TAB_LABELS = {
    es: { home: "Inicio", browse: "Explorar", latest: "Nuevo", library: "Biblioteca", social: "Comunidad" },
    en: { home: "Home", browse: "Browse", latest: "New", library: "Library", social: "Community" },
    ja: { home: "ホーム", browse: "探す", latest: "新着", library: "ライブラリ", social: "交流" },
    pt: { home: "Início", browse: "Explorar", latest: "Novo", library: "Biblioteca", social: "Fórum" },
    fr: { home: "Accueil", browse: "Explorer", latest: "Nouveaux", library: "Ma liste", social: "Forum" },
    it: { home: "Home", browse: "Esplora", latest: "Novità", library: "Libreria", social: "Community" },
    de: { home: "Start", browse: "Entdecken", latest: "Neu", library: "Meine Liste", social: "Forum" },
    ko: { home: "홈", browse: "탐색", latest: "신작", library: "라이브러리", social: "커뮤니티" },
    tr: { home: "Ana Sayfa", browse: "Keşfet", latest: "Yeni", library: "Kütüphane", social: "Topluluk" },
    hi: { home: "होम", browse: "खोजें", latest: "नया", library: "लाइब्रेरी", social: "समुदाय" },
    vi: { home: "Trang chủ", browse: "Khám phá", latest: "Mới", library: "Thư viện", social: "Cộng đồng" },
    zh: { home: "首页", browse: "浏览", latest: "最新", library: "片库", social: "社区" },
  };
  window.glOnChange(() => {
    const code = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es";
    const map = TAB_LABELS[code] || TAB_LABELS.en;
    for (const a of document.querySelectorAll("#tabbar > [data-r]")) {
      const want = map[a.dataset.r];
      const sp = a.querySelector(":scope > span");
      if (want && sp && sp.textContent !== want) sp.textContent = want;
    }
  });
  const uiLang = () => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es"), EN = store.get("glNames", {}) || {}, asked = new Set(), flat = (t) => String(t || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  const nameIn = (id) => { const x = EN[id]; return x ? (uiLang() === "ja" ? x[2] || x[0] : x[0]) : ""; };
  if (uiLang() !== "es" && typeof spanishTitles !== "undefined") { const put = Map.prototype.set; spanishTitles.clear(); spanishTitles.set = function (k, v) { return this; }; for (const id in EN) if (nameIn(id)) put.call(spanishTitles, id, nameIn(id)); }
  const names = () => {
    if (uiLang() === "es") return;
    const links = [...document.querySelectorAll('#app a[href*="#/title/"], #app a[href*="#/watch/"]')], idOf_ = (l) => (l.getAttribute("href").match(/#\/(?:title|watch)\/(\d+)/) || [])[1], miss = [];
    for (const l of links) {
      const id = idOf_(l); if (!id) continue; const x = EN[id]; if (!x) { if (!asked.has(id)) { asked.add(id); miss.push(+id); } continue; }
      const to = nameIn(id); if (!to) continue; const from = flat(x[1]);
      const tw = document.createTreeWalker(l, 4); let n; const ns = []; while ((n = tw.nextNode())) ns.push(n); for (const t of ns) if (from && flat(t.nodeValue) === from && t.nodeValue.trim() !== to) { t.nodeValue = to; }
      if (flat(l.getAttribute("aria-label")) === from) l.setAttribute("aria-label", to);
    }
    for (let i = 0; i < miss.length; i += 50) { const ids = miss.slice(i, i + 50); al("query($i:[Int]){Page(perPage:50){media(id_in:$i,type:ANIME){id title{english romaji native}}}}", { i: ids }, "nm:" + ids.join()).then((d) => { for (const m of d.Page.media) EN[m.id] = [m.title.english || m.title.romaji || "", m.title.romaji || "", m.title.native || ""]; const k = Object.keys(EN); if (k.length > 1500) k.slice(0, 500).forEach((q) => delete EN[q]); store.set("glNames", EN); for (const m of d.Page.media) if (typeof spanishTitles !== "undefined" && nameIn(m.id)) Map.prototype.set.call(spanishTitles, String(m.id), nameIn(m.id)); names(); }).catch(() => ids.forEach((q) => setTimeout(() => asked.delete(String(q)), 2e4))); }
  };
  window.glOnChange(names);

  /* ---- the quieter pages ---- */
  const T_ = (k) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(k) : k);
  const HELP = [["¿Por qué no carga un episodio?", "Prueba el servidor principal o cambia la calidad en el reproductor. Las pistas en español dependen de cada episodio."], ["¿Cómo cambio entre subtítulos y doblaje?", "Debajo del vídeo, con SUB y DUB. El episodio sigue por donde ibas."], ["¿Por qué no encuentro una serie?", "Busca por el nombre en español, inglés o japonés. La búsqueda también entiende errores al escribir."], ["¿Cómo sincronizo mi biblioteca?", "Inicia sesión en la misma cuenta en tus dispositivos. Puedes importar tu lista de AniList o MyAnimeList desde Biblioteca."], ["¿Por qué el tráiler empieza en silencio?", "Pulsa el icono de sonido para activarlo."], ["¿Cómo actualizo la app?", "Cuando hay una versión nueva, la app te avisa al abrirla."]];
  const quiet = () => {
    const r = location.hash.replace(/^#\/?/, "").split(/[/?]/)[0], page = document.querySelector("#app > .wrap.page") || document.createElement("div");
    if (r === "help" && !page.querySelector(".hp-l")) { const h = page.querySelector("h1"); if (h) { const box = document.createElement("div"); box.className = "hp-l"; box.innerHTML = HELP.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${E(q)}</summary><p>${E(a)}</p></details>`).join(""); box.addEventListener("toggle", (e) => { if (e.target.open) box.querySelectorAll("details[open]").forEach((d) => d !== e.target && (d.open = false)); }, true); const keep_ = h.closest(".ph") || h; for (const n of [...page.children]) if (n !== keep_ && !n.contains(h)) n.remove(); page.append(box); } }
    if (r === "stats") {
      const st = page.matches(".st105") ? page : page.querySelector(".st105");
      if (st && !st.dataset.q) {
        st.dataset.q = 1;
        const n = [...st.querySelectorAll(".st105-big b, .st105-c b")].map((b) => parseFloat(b.textContent.replace(",", ".")) || 0);
        let hasActivity = false;
        try {
          const hist = JSON.parse(localStorage.getItem("yoru:history") || "[]");
          const libObj = JSON.parse(localStorage.getItem("yoru:lib") || "{}");
          const wsec = parseFloat(localStorage.getItem("yoru:watchSec") || "0") || 0;
          hasActivity = (Array.isArray(hist) && hist.length > 0) || Object.keys(libObj || {}).length > 0 || wsec > 0;
        } catch {}
        if (n.length && n.every((v) => v === 0) && !hasActivity) {
          st.classList.add("st-none");
          const e = document.createElement("div");
          e.className = "qt-e";
          e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 20v-6M12 20V5M19 20v-9"/></svg>' + `<h2>${E(T_("Todavía no hay nada que contar"))}</h2><p>${E(T_("Mira un episodio y aquí verás tus horas, tu racha y tus géneros."))}</p><a href="#/browse">${E(T_("Explorar anime"))}</a>`;
          st.append(e);
        }
      }
    }
    // a guest's letter in the language of the app
    for (const av of document.querySelectorAll("#app .av, .ac105-av, .ac105-av > *")) if (!av.children.length && av.textContent.trim() === "I" && !av.dataset.q) { av.dataset.q = 1; const g = T_("Invitado"); if (g) av.textContent = g.charAt(0); }
    if (r === "settings") for (const b of document.querySelectorAll(".gl-set a, .gl-set button")) { const i = b.firstElementChild; if (i && !i.dataset.q && !i.textContent.trim() && !i.querySelector("img,svg") && /gradient/.test(getComputedStyle(i).backgroundImage) && i.offsetWidth > 40) { i.dataset.q = 1; const n = /^Invitado/.test(b.textContent.trim()) ? T_("Invitado").charAt(0) : b.textContent.trim().charAt(0); i.textContent = n; i.style.cssText += "display:grid;place-items:center;font-weight:700;font-size:24px;color:#fff"; } }
    // a hidden comment says why it is hidden
    for (const x of document.querySelectorAll("#rCom .txt.spoil:not([data-q]), #rCom .spoiler:not([data-q])")) { x.dataset.q = 1; x.setAttribute("data-why", T_("Spoiler: toca para verlo")); }
  };
  // search: one calm row per show
  const palette = () => {
    const pal = document.querySelector("body > .pal, .pal"); if (!pal) return; const box = pal.querySelector(".pal-box"), inp = pal.querySelector("#palQ"), k = pal.querySelector(".pal-in > kbd");
    if (inp && !inp.dataset.q) { inp.dataset.q = 1; inp.placeholder = T_("Buscar anime, películas, series y manga"); }
    if (k) { const b = document.createElement("button"); b.type = "button"; b.className = "pal-x"; b.textContent = T_("Cancelar"); b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); setTimeout(() => { if (pal.isConnected && !pal.classList.contains("out")) pal.click(); }, 60); }; k.replaceWith(b); }
    const PT = { "Recent": "Recientes", "Trending this week": "Tendencias de la semana", "Titles": "Títulos", "Full search": "Búsqueda completa" }, tw = box && document.createTreeWalker(box, 4); let tn; while (tw && (tn = tw.nextNode())) { const t = tn.nodeValue.trim(), k = PT[t] || (/^See all results for /.test(t) ? "Ver todos los resultados" : ""); if (k && T_(k) !== t) tn.nodeValue = tn.nodeValue.replace(t, () => T_(k)); }
    for (const r of box ? box.querySelectorAll(".pal-r:not([data-q])") : []) { r.dataset.q = 1; const sm = r.querySelector("div > small"), sc = r.querySelector(".k-score b"); if (sm) { const bits = sm.textContent.split(" · ").slice(0, 2); if (sc) bits.unshift("★ " + sc.textContent.trim()); if (r.querySelector(".pal-dub")) bits.push(T_("Doblaje")); sm.textContent = bits.join(" · "); } }
  };
  let palRaf = 0;
  const schedulePalette = () => { if (!palRaf) palRaf = requestAnimationFrame(() => { palRaf = 0; palette(); }); };
  window.glOnChange(schedulePalette);
  new MutationObserver((m) => { if (m.some((x) => [...x.addedNodes].some((n) => n.nodeType === 1 && (n.matches(".pal, .pal-r") || n.querySelector(".pal-r, .pal-in"))))) schedulePalette(); }).observe(document.body, { childList: true, subtree: true });
  let quietT = 0; window.glOnChange(() => { if (!quietT) quietT = setTimeout(() => { quietT = 0; quiet(); }, 220); });
  { const sb = document.createElement("div"); sb.className = "gl-sb"; sb.setAttribute("aria-hidden", "true"); document.body.append(sb); }

  /* ================= player page ================= */
  const player106 = () => {
    const m = /^#\/watch\/([^/?#]+)/.exec(location.hash), w = m && document.getElementById("watch"); if (!w) return; const box = w.firstElementChild; if (!box) return;
    const isMovie = w.classList.contains("watch--movie");
    const wt = document.getElementById("wt"), head = wt && wt.querySelector("h1"), name = (document.querySelector(".watch-series-copy header h2, .watch-series-copy header b, .rp-title b") || {}).textContent;
    if (head && name && !wt.querySelector(":scope > .gl-wk")) { const a = document.createElement("a"); a.className = "gl-wk"; a.href = "#/title/" + m[1]; a.innerHTML = `<span translate="no">${E(name.trim())}</span>${svg(I.chev, 14)}`; wt.prepend(a); }
    const side = !isMovie && box.querySelector(":scope > .side"); if (side && !side.querySelector(":scope > .gl-eh")) { const h = document.createElement("h2"); h.className = "gl-eh"; h.textContent = T_("Episodios"); side.prepend(h); }
    const legal = box.querySelector(".wx106-legal"); if (legal && !box.querySelector(":scope > .gl-legal")) { const p = document.createElement("p"); p.className = "gl-legal"; p.textContent = legal.textContent; box.append(p); }
    for (const b of box.querySelectorAll(".eptools button")) if (/^\s*Hide filler/.test(b.textContent)) for (const n of b.childNodes) if (n.nodeType === 3 && /Hide filler/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("Hide filler", "Ocultar relleno");
  };
  window.glOnChange(player106);

  /* ================= audio inside the player ================= */
  // How many episodes have a dub comes from the catalogue itself; while it is unknown the choice stays open.
  const DUBS = new Map(), dubsOf = (id) => {
    if (!DUBS.has(id)) {
      DUBS.set(id, undefined);
      fetch("/api/ani?path=" + encodeURIComponent("/titles/" + id), { signal: AbortSignal.timeout(9000) })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          const e = j && (j.data || j).episodes;
          DUBS.set(id, e && typeof e.dub === "number" ? e.dub : null);
          audio106();
        })
        .catch(() => { DUBS.set(id, null); });
    }
    const v = DUBS.get(id);
    return v === null ? undefined : v;
  };
  const goLang = (l) => { const m = /^#\/watch\/(\d+)\/(\d+)\/(\w+)/.exec(location.hash); if (!m || m[3] === l) return; const im = typeof player !== "undefined" && player && player.impl, rp = document.querySelector("#watch .rp"); window.__glSwitch = { at: Date.now(), t: im && im.v ? im.v.currentTime : 0, fs: !!(rp && rp.classList.contains("fs")), l, im }; buzz(); window.__watchGo(`#/watch/${m[1]}/${m[2]}/${l}`); };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".wx106-seg [data-l]"); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); goLang(b.dataset.l); }, true);
  const langCtl = (l) => document.querySelector(`#lang [data-l="${l}"]`);
  const audio106 = () => {
    const acts = document.querySelector("#watch .rp .rp-actions"); if (!acts) return;
    const rpEl = acts.closest(".rp"), dock = rpEl.querySelector(".rp-dock"), rowEl = rpEl.querySelector(".rp-row"), wide = rpEl.classList.contains("rp-expanded") && innerWidth > innerHeight, home = rowEl; /* FS-ROW (Dec 8): fullscreen keeps the tools on the time row, under the seek bar, instead of floating 86 px up over the subtitles */ if (home && acts.parentElement !== home) home.append(acts); if (acts.classList.contains("gl-cap") !== wide) { acts.classList.toggle("gl-cap", wide); for (const [k, v] of [["position", "fixed"], ["top", "auto"], ["bottom", "86px"], ["right", "26px"], ["left", "auto"], ["width", "auto"], ["height", "52px"]]) acts.style.removeProperty(k); }
    const hm = /^#\/watch\/(\d+)\/(\d+)\/(\w+)/.exec(location.hash); if (!hm) return;
    const w = document.getElementById("watch"), fallback = w && w.dataset.audioFallback === "true", n = dubsOf(hm[1]), can = n === undefined || +hm[2] <= n, on = hm[3] === "dub" && !fallback ? "dub" : "sub";
    for (const l of ["sub", "dub"]) {
      const c = langCtl(l), q = document.querySelector(`.wx106-seg [data-l="${l}"]`), off = l === "dub" && !can, isOn = on === l;
      if (c && c.disabled !== off) c.disabled = off;
      if (q) {
        if (q.disabled !== off) q.disabled = off;
        if (q.classList.contains("on") !== isOn) q.classList.toggle("on", isOn);
        const ap = String(isOn);
        if (q.getAttribute("aria-pressed") !== ap) q.setAttribute("aria-pressed", ap);
      }
    }
    if (hm[3] === "dub" && fallback && window.__glNoDub !== location.hash) { window.__glNoDub = location.hash; toast("Este episodio no tiene doblaje"); }
    if (!rpEl.dataset.gl) { rpEl.dataset.gl = 1; let last = ""; new MutationObserver(() => { const k = rpEl.classList.contains("rp-expanded") + "" + (innerWidth > innerHeight); if (k !== last) { last = k; audio106(); } }).observe(rpEl, { attributes: true, attributeFilter: ["class"] }); }
    let b = acts.querySelector(".gl-aud"); if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "rp-b gl-aud"; b.setAttribute("aria-label", "Audio"); acts.prepend(b); b.style.setProperty("display", "none", "important"); /* the Audio button is gone (owner, 2 Dec): SUB / DUB under the player switches; this element stays only as the state holder */ b.onclick = (e) => { e.stopPropagation(); audioMenu(); }; }
    // AUD-31: an audio icon (sound waves), not a "JA"/"EN" text badge; the language is in its label and the menu
    if (!b.querySelector("svg")) b.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 10v4M7.5 6.5v11M12 3.5v17M16.5 7.5v9M21 10v4"/></svg>';
    const lbl = (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate("Audio") : "Audio") + ": " + (on === "dub" ? "English" : "日本語"); if (b.getAttribute("aria-label") !== lbl) b.setAttribute("aria-label", lbl);
    const canStr = can ? "1" : "";
    if (b.dataset.on !== on) b.dataset.on = on;
    if (b.dataset.can !== canStr) b.dataset.can = canStr;
    const sw = window.__glSwitch; if (sw) { // another voice, same second, same screen
      const im = typeof player !== "undefined" && player && player.impl, v = im && im.v, rs = document.querySelector(".rp-resume.on .rp-rs-go");
      if (Date.now() - sw.at > 25000) window.__glSwitch = null;
      else if (v && im !== sw.im && location.hash.endsWith("/" + sw.l) && v.readyState > 1) { window.__glSwitch = null; if (rs) rs.click(); if (Math.abs(v.currentTime - sw.t) > 4) v.currentTime = sw.t; if (sw.fs && !im.el.classList.contains("fs")) { const f = im.el.querySelector(".rp-fs"); f && f.click(); } v.play().catch(() => {}); }
      else setTimeout(audio106, 350);
    }
  };
  const audioMenu = () => {
    const rp = document.querySelector("#watch .rp"), b = rp && rp.querySelector(".gl-aud"); if (!b) return; const had = rp.querySelector(".gl-audm"); if (had) { had.remove(); return; }
    const on = b.dataset.on, can = b.dataset.can, m = document.createElement("div"); m.className = "gl-audm"; m.innerHTML = `<b>Audio</b><button type="button" data-l="sub" aria-pressed="${on === "sub"}"><span>Japonés</span><small>Con subtítulos</small></button><button type="button" data-l="dub" aria-pressed="${on === "dub"}" ${can ? "" : "disabled"}><span>Inglés</span><small>${can ? "Doblaje, subtítulos opcionales" : "Este episodio no tiene doblaje"}</small></button>`;
    m.onclick = (e) => { e.stopPropagation(); const x = e.target.closest("[data-l]"); if (!x || x.disabled) return; m.remove(); if (x.dataset.l !== on) goLang(x.dataset.l); };
    rp.append(m); setTimeout(() => document.addEventListener("click", function off() { m.remove(); document.removeEventListener("click", off); }), 0);
  };
  window.glOnChange(audio106);
  addEventListener("resize", () => setTimeout(audio106, 120));
  window.glOnChange(() => { if (/^#\/movies/.test(location.hash)) { const h = document.querySelector('.gl-explore .xp-h h1'), t = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate('Películas') : 'Películas'; if (h && h.textContent !== t) h.textContent = t; } });

  /* ================= update available ================= */
  let upd = null; const tu = (t) => window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(t) : t;
  const askUpdate = () => { if (window.REOTAKU_APP && window.REOTAKU_APP.update) window.REOTAKU_APP.update("updateCheck"); };
  window.glUpdate = (m) => {
    if (store.get("glAutoUpd", true) && m.auto) { if (/^#\/watch/.test(location.hash)) { addEventListener("hashchange", () => setTimeout(() => window.glUpdate(m), 1500), { once: true }); return; } const once = m.version + new Date().toDateString(); if (store.get("glUpdTry", "") === once) return; store.set("glUpdTry", once); toast(tu("Actualizando RE:OTAKU…")); window.REOTAKU_APP.update("updateInstall"); return; } // never in the middle of an episode
    if (store.get("glUpdNo", "") === m.version + ":" + new Date().toDateString() || /^#\/watch/.test(location.hash) || document.querySelector(".gs, dialog[open]")) return; upd = m;
    const ui = window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es", notes = String((m.i18n && (m.i18n[ui] || (ui !== "es" && m.i18n.en))) || m.notes || "").split("\n").map((x) => x.replace(/^[-*#\s]+/, "").trim()).filter(Boolean).slice(0, 5);
    const apkUrl = /^https:\/\//i.test(String(m.url || "")) ? String(m.url) : "https://reotaku-descargar.vercel.app/";
    const el = sheet("up", tu("Actualización disponible"), `<div class="gh-body up-b"><span class="up-m">${window.REOTAKU_MARK || ""}</span><h2>${E(tu(/^3\./.test(String(m.version)) ? "La versión oficial ya está disponible" : "Actualización disponible"))}</h2><p><span translate="no">RE:OTAKU ${E(m.version)}</span>${m.size ? " · " + Math.round(m.size / 1e6) + " MB" : ""}</p>${notes.length ? `<ul>${notes.map((n) => `<li>${svg(I.check, 16)}<span>${E(n)}</span></li>`).join("")}</ul>` : ""}<p class="up-s" hidden></p><div class="up-bar" hidden><i></i></div><button type="button" class="up-y">${E(tu("Descargar e instalar"))}</button><a class="up-alt" href="${E(apkUrl)}" target="_blank" rel="noopener">${E(tu("Descargar desde el navegador"))}</a><button type="button" class="up-n" data-close>${E(tu("Ahora no"))}</button></div>`, { done: () => store.set("glUpdNo", m.version + ":" + new Date().toDateString()) });
    el.querySelector(".up-y").onclick = () => {
      buzz();
      window.glUpdateState({ state: "download", p: 0 });
      try { window.REOTAKU_APP.update("updateInstall"); }
      catch { window.glUpdateState({ state: "error" }); }
    };
  };
  window.glUpdateState = (m) => {
    const el = document.querySelector(".gh.up"); if (!el) return; const s = el.querySelector(".up-s"), b = el.querySelector(".up-bar"), y = el.querySelector(".up-y"); s.hidden = false;
    s.textContent = { permission: tu("Permite instalar apps desde RE:OTAKU y vuelve a tocar Descargar."), download: tu("Descargando…"), install: tu("Android te pedirá confirmar la instalación."), cancel: tu("Instalación cancelada."), error: tu("No se pudo actualizar. Inténtalo más tarde.") }[m.state] || "";
    if (m.state === "error" && !el.querySelector(".up-web")) { const w = document.createElement("a"); w.className = "btn white up-web"; w.href = "https://reotaku-descargar.vercel.app/"; w.target = "_blank"; w.rel = "noopener"; w.textContent = tu("Descargar desde la web"); w.style.cssText = "display:inline-flex;margin-top:12px"; s.after(w); s.textContent = tu("No se pudo instalar aquí. Descarga la versión nueva desde la web: tu biblioteca se conserva."); }
    b.hidden = m.state !== "download"; b.firstChild.style.width = (m.p || 0) + "%"; y.disabled = m.state === "download" || m.state === "install";
  };
  setTimeout(askUpdate, 6000); document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - (askUpdate.t || 0) > 6 * 36e5) { askUpdate.t = Date.now(); askUpdate(); } });

  /* ---- one picture, one series ---- */
  const coverOf = (a, id) => a.dataset.p || (/^\d+$/.test(String(id)) ? `https://ani.pm/api/anime/cover?anilistId=${id}` : a.querySelector("img")?.dataset?.orig || "");
  const base = (u) => {
    const raw = String(u || "");
    if (/\/api\/img\?/.test(raw)) {
      try { const inner = new URLSearchParams(raw.split("?")[1]).get("u"); if (inner) return inner.split("/").pop().split("?")[0]; } catch {}
    }
    return raw.split("/").pop().split("?")[0];
  };
  let ddT = 0;
  const dedupe = () => {
    const home = location.hash === "" || location.hash === "#/" || location.hash === "#", shown = new Set();
    for (const box of document.querySelectorAll("#app :is(.rail, .grid, .xp-grid)")) {
      const pics = new Map(), ids = new Set(), cards = [...box.querySelectorAll(":scope > :is(.pc, .xpc)")]; if (!cards.length) continue;
      let left = cards.length;
      for (const a of cards) {
        const id = idOfCard(a), im = a.querySelector("img"); if (!id || !im) continue;
        if (ids.has(id) && !a.matches(".gl-lc")) { a.remove(); left--; continue; }
        ids.add(id);
        const is4kRail = !!box.closest("#r4k");
        if (home && box.matches(".rail") && !is4kRail && shown.has(id) && left > 6) { a.remove(); left--; continue; }
        if (home && !is4kRail) shown.add(id);
        const k = base(im.currentSrc || im.src); if (!k || /^cover|^img$/i.test(k)) continue;
        if (pics.has(k) && pics.get(k) !== id) {
          const c = coverOf(a, id);
          if (c && im.src !== c) { im.dataset.dd = 1; im.src = c; }
        } else pics.set(k, id);
      }
    }
  };
  window.glOnChange(() => { clearTimeout(ddT); ddT = setTimeout(dedupe, 320); });

  /* ---- Novedades: new episodes, new series, this week, coming soon, yours ---- */
  const NV = [["ep", "Episodios"], ["movies", "Películas nuevas"], ["new", "Series nuevas"], ["week", "Esta semana"], ["soon", "Próximamente"], ["mine", "De tu lista"]];
  let nvRun = 0;
  const seasonArgs = () => { const d = new Date(); return `season:${["WINTER", "SPRING", "SUMMER", "FALL"][Math.floor(d.getMonth() / 3)]},seasonYear:${d.getFullYear()}`; };
  const news = () => {
    if (!/^#\/latest/.test(location.hash)) return; const page = document.querySelector("#app > .wrap.page, #app .wrap.page"); if (!page || page.querySelector(".nv")) return;
    const head = page.querySelector("h1"); if (!head) return;
    const bar = document.createElement("div"); bar.className = "nv"; bar.innerHTML = `<div class="nv-c" role="tablist">${NV.map(([k, n], i) => `<button type="button" role="tab" data-nv="${k}" aria-selected="${!i}">${n}</button>`).join("")}</div>`;
    const grid = document.createElement("div"); grid.className = "xp-grid nv-g"; grid.hidden = true;
    const anchor = head.closest("header, .lh, .sh, div") || head; anchor.after(bar); page.append(grid);
    bar.onclick = async (e) => {
      const b = e.target.closest("[data-nv]"); if (!b) return; const n = ++nvRun, k = b.dataset.nv; bar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", String(x === b))); b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      page.classList.toggle("nv-on", k !== "ep"); grid.hidden = k === "ep"; if (k === "ep") return;
      grid.innerHTML = '<div class="xp-sk"></div>'.repeat(6);
      try {
        const q = (a) => al(`query{Page(perPage:40){media(type:ANIME,isAdult:false,${a}){${FIELDS}}}}`, {}, "glnv:" + a).then((d) => d.Page.media);
        const catalogRow = (c) => ({ id: c.id, title: { romaji: c.title, english: c.title }, coverImage: { extraLarge: c.poster, large: c.poster, color: "#1a1a1c" }, genres: c.genres || [], format: c.format, seasonYear: c.year, averageScore: c.score ? Math.round(c.score * 10) : null, mediaKind: c.mediaKind });
        const mixTv = (animeList, tvList) => { const out = []; const tvRows = (tvList || []).map(catalogRow); for (let i = 0; i < Math.max(animeList.length, tvRows.length); i++) { if (animeList[i]) out.push(animeList[i]); if (tvRows[i]) out.push(tvRows[i]); } return out; };
        let xs;
        if (k === "movies") { xs = window.REOTAKU_MEDIA ? (await window.REOTAKU_MEDIA.catalog("movie", 0, { sort: "newest", limit: 30 }).catch(() => [])).map(catalogRow) : []; }
        else if (k === "new") { const [an, tv] = await Promise.all([q(seasonArgs() + ",sort:START_DATE_DESC,popularity_greater:1200,status_in:[RELEASING,FINISHED]"), window.REOTAKU_MEDIA ? window.REOTAKU_MEDIA.catalog("tv", 0, { sort: "newest", limit: 16 }).catch(() => []) : Promise.resolve([])]); xs = mixTv(an, tv); }
        else if (k === "soon") xs = await q("status:NOT_YET_RELEASED,sort:POPULARITY_DESC");
        else if (k === "week") { const now = Math.floor(Date.now() / 1000); const [d, tv] = await Promise.all([al("query($a:Int,$b:Int){Page(perPage:50){airingSchedules(airingAt_greater:$a,airingAt_lesser:$b,sort:TIME_DESC){media{" + FIELDS + " isAdult popularity}}}}", { a: now - 7 * 86400, b: now }, "glnvw:" + Math.floor(now / 3600)), window.REOTAKU_MEDIA ? window.REOTAKU_MEDIA.catalog("tv", 0, { sort: "newest", limit: 12 }).catch(() => []) : Promise.resolve([])]); const an = d.Page.airingSchedules.map((x) => x.media).filter((m, i, l) => !m.isAdult && l.findIndex((y) => y.id === m.id) === i).sort((a, b) => b.popularity - a.popularity); xs = mixTv(an, tv); }
        else { const ids = Object.entries(lib.all()).filter(([, x]) => ["watching", "planning", "paused"].includes(x.status)).map(([i]) => +i).filter(Boolean).slice(0, 50); xs = ids.length ? (await al("query($i:[Int]){Page(perPage:50){media(id_in:$i,status_in:[RELEASING,NOT_YET_RELEASED],sort:UPDATED_AT_DESC){" + FIELDS + "}}}", { i: ids }, "glnvm:" + ids.length + ids[0])).Page.media : []; }
        if (n !== nvRun || !grid.isConnected) return;
        grid.innerHTML = xs.length ? xs.map((m, i) => window.glCard({ ...m, title: { romaji: m.title.romaji, english: m.title.english } }, i)).join("") : '<p class="gh-no" style="grid-column:1/-1">Nada por aquí todavía.</p>'; window.glAskCounts && window.glAskCounts(grid, xs.map((m) => m.id).filter((id) => /^\d+$/.test(String(id))));
      } catch { if (n === nvRun) grid.innerHTML = '<p class="gh-no" style="grid-column:1/-1">No se pudo cargar</p>'; }
    };
  };
  window.glOnChange(news);
  // tabs answer the finger
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("#tabbar > [data-r]"); if (!a) return; buzz(8); if (a.classList.contains("on") && a.matches("a") && scrollY > 120) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); } }, true);
})();

/* The brand: the RE:O/TAKU mark (the launcher icon) replaces the old typed wordmark. CSS only: other scripts redraw
   the header, so the page is never edited here (editing it made them fight over the logo and froze the page). */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const set = () => { const m = window.REOTAKU_MARK; if (!m) return false; const svg = m.replace(/currentColor/g, "#fff").replace(/class="[^"]*"/, "").replace(/^<svg(?![^>]*xmlns)/, '<svg xmlns="http://www.w3.org/2000/svg"'); root.style.setProperty("--rk-mark", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`); return true; };
  if (!set()) addEventListener("DOMContentLoaded", set, { once: true });
})();

/* COVER-FB (+ data-fb backups): ani.pm's cover service answers 403 for some titles (seen on Schedule and Search, 2026-11-30). Any such
   broken cover, anywhere in the app, is swapped once for the AniList cover of the same title. */
(() => {
  // One AniList request per burst of broken covers (a page like Schedule can lose 20 at once; 20 separate
  // requests got rate-limited). Failures are forgotten so a later view retries.
  const memo = new Map(); let wait = new Map(), timer = 0;
  const flush = async () => {
    timer = 0; const batch = wait; wait = new Map();
    const al = [...batch.keys()].filter((k) => k[0] === "a").map((k) => +k.slice(1)), mal = [...batch.keys()].filter((k) => k[0] === "m").map((k) => +k.slice(1));
    const found = new Map();
    try {
      const q = `query($a:[Int],$m:[Int]){a:Page(perPage:50){media(id_in:$a,type:ANIME){id coverImage{extraLarge large}}} m:Page(perPage:50){media(idMal_in:$m,type:ANIME){idMal coverImage{extraLarge large}}}}`;
      const j = await (await fetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q, variables: { a: al.length ? al : [0], m: mal.length ? mal : [0] } }) })).json();
      for (const x of (j.data && j.data.a && j.data.a.media) || []) found.set("a" + x.id, x.coverImage.extraLarge || x.coverImage.large || "");
      for (const x of (j.data && j.data.m && j.data.m.media) || []) found.set("m" + x.idMal, x.coverImage.extraLarge || x.coverImage.large || "");
    } catch {}
    for (const [k, done] of batch) { const v = found.get(k) || ""; if (!v) memo.delete(k); done(v); }
  };
  const cover = (key) => {
    if (!memo.has(key)) memo.set(key, new Promise((done) => { wait.set(key, done); if (wait.size >= 50) { clearTimeout(timer); flush(); } else if (!timer) timer = setTimeout(flush, 120); }));
    return memo.get(key);
  };
  const revealArtwork = (im) => {
    if (!(im instanceof HTMLImageElement) || !im.naturalWidth) return;
    im.classList.remove("art-unavailable");
    im.classList.add("gl-in");
    if (im.style.opacity === "0") im.style.removeProperty("opacity");
    if (im.style.visibility === "hidden") im.style.removeProperty("visibility");
    const box = im.parentElement;
    if (box?.classList.contains("img-off")) {
      box.classList.remove("img-off");
      box.querySelector(".img-ph")?.remove();
    }
  };
  const recoverArtwork = (im, src) => {
    im.src = src;
    im.decode().then(() => revealArtwork(im), () => {});
  };
  addEventListener("load", event => revealArtwork(event.target), true);
  addEventListener("error", (e) => {
    const im = e.target;
    if (!(im instanceof HTMLImageElement) || im.dataset.bannerState) return;
    // A late error for a superseded request can arrive after the image already shows a decoded picture: keep it.
    if (im.complete && im.naturalWidth > 0) { revealArtwork(im); return; }
    if (im.closest("#app, .gh, .gn")) im.classList.add("art-unavailable");
    // data-fb: space-separated backup images, tried in order; when none is left the image hides instead of a broken icon
    if (im.dataset.fb != null) { const [next, ...rest] = im.dataset.fb.split(" ").filter(url => url && url !== (im.currentSrc || im.src)); if (next) { im.dataset.fb = rest.join(" "); recoverArtwork(im, next); return; } if (!/ani\.pm\//.test(im.src)) { im.style.visibility = "hidden"; return; } }
    if (!/ani\.pm\/api\/anime\/cover\?/.test(im.src)) {
      // Any other poster on a show card (e.g. a failed s4.anilist.co cover under "Similar"): one late retry, then a
      // named placeholder instead of an empty gap.
      const card = im.closest('a[href*="#/title/"], a[href*="#/manga/"], .pc, .xpc, .gl-lc');
      if (!card || im.dataset.retried === "done") return;
      // A cold start can fail the first requests (proxy and network still warming up), so: retry at 1.2 s, again at
      // 4 s, then the image's own address without the app's /api/img proxy, and only then the named placeholder.
      const n = +(im.dataset.retried || 0), base = im.dataset.orig || (im.dataset.orig = im.src.replace(/[?&]r=\d+$/, ""));
      if (n < 3) {
        im.dataset.retried = String(n + 1);
        const direct = n === 2 && /\/api\/img\?u=/.test(base) ? decodeURIComponent(base.split("/api/img?u=")[1].split("&")[0]) : "";
        if (n === 2 && !direct) { im.dataset.retried = "3"; } else {
          setTimeout(() => { if (!im.isConnected) return; im.style.opacity = ""; im.src = direct || base + (base.includes("?") ? "&" : "?") + "r=" + (n + 1); }, n === 0 ? 1200 : n === 1 ? 4000 : 300);
          return;
        }
      }
      im.dataset.retried = "done"; im.style.visibility = "hidden";
      const name = card.querySelector("h3, .xpc-i, .gl-lc-f") ? "" : (card.getAttribute("aria-label") || card.querySelector("b, .t")?.textContent || "");
      const box = im.parentElement; if (box && !box.querySelector(".img-ph")) { box.classList.add("img-off"); box.insertAdjacentHTML("beforeend", `<span class="img-ph" aria-hidden="true">${String(name).trim().slice(0, 40).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}</span>`); }
      return;
    }
    if (im.dataset.coverFb) return;
    const failed = im.src;
    im.dataset.coverFb = "1";
    const q = new URL(im.src).searchParams, al = q.get("anilistId"), mal = q.get("malId");
    // a malId-only cover (Schedule) still sits in a card that links to its AniList id: that id always matches
    const own = ((im.closest('a[href*="#/title/"]') || {}).getAttribute?.("href") || "").match(/#\/title\/(\d+)/);
    const key = al ? "a" + al : own ? "a" + own[1] : mal ? "m" + mal : ""; if (!key) return;
    cover(key).then((src) => { if (!im.isConnected || im.src !== failed) return; if (src) { recoverArtwork(im, src); return; }
      // AniList refuses bursts (a fresh install loads dozens of covers at once): one calm retry before giving up
      if (!im.dataset.lateTry) { im.dataset.lateTry = "1"; setTimeout(() => { if (!im.isConnected) return; delete im.dataset.coverFb; im.src = im.src.replace(/&_r=\d+$/, "") + "&_r=1"; }, 4000 + Math.random() * 3000); return; }
      // no cover anywhere: a quiet named tile instead of a broken image
      im.style.visibility = "hidden"; const box = im.parentElement, card = im.closest("a, article, li, div");
      const name = card && !card.querySelector("h3, .xpc-i, .gl-lc-f") ? (card.getAttribute("aria-label") || card.querySelector("b, strong")?.textContent || "") : "";
      if (box && !box.querySelector(".img-ph")) { box.classList.add("img-off"); box.insertAdjacentHTML("beforeend", `<span class="img-ph" aria-hidden="true">${String(name).trim().slice(0, 40).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}</span>`); } });
  }, true);
})();

/* NO-DOUBLE: a second tap on the same button within 450 ms, or a second submit of the same form within 1.5 s, is
   ignored (double-sent comments, reports and chat lines; like toggles flipping twice). The player keeps double-tap. */
(() => {
  let lastEl = null, lastAt = 0;
  addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button, [role=button], a.btn");
    if (!b || b.closest(".rp, .rp-tap, [data-allow-repeat], .app-language-list, .slangs")) return;
    const now = performance.now();
    if (b === lastEl && now - lastAt < 450) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    lastEl = b; lastAt = now;
  }, true);
  addEventListener("submit", (e) => {
    const f = e.target; if (!(f instanceof HTMLFormElement)) return;
    const now = performance.now();
    if (f._sentAt && now - f._sentAt < 1500) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    f._sentAt = now;
  }, true);
})();

/* LOGO-31 (owner 2026-12-01: "use the cover with the art inside, like Continue watching"): poster cards whose picture is
   the textless TMDB key art get the show's title logo printed on the art, the way the Continue-watching cards do.
   Logos come from artFor() (/api/art, one request per show, cards near the screen only, 3 at a time) and are kept on
   the phone for a week. shortcut: one request per show; when the tmdb edge function's es-titles also returns logos
   (prepared in supabase/functions/tmdb/core.js, needs owner approval to deploy) read them from that batch instead. */
(() => {
  const root = document.documentElement;
  if (root.classList.contains("app-android") && !root.classList.contains("app-tv")) return; // .xpc-logo hidden in app-perf.css
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const KEY = "yoru:logos31", WEEK = 7 * 864e5;
  let LOGO = {}; try { LOGO = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch {}
  let saveT = 0; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { const k = Object.keys(LOGO); if (k.length > 3000) k.slice(0, k.length - 3000).forEach((x) => delete LOGO[x]); localStorage.setItem(KEY, JSON.stringify(LOGO)); } catch {} }, 800); };
  const clean = (img) => /image\.tmdb\.org|%2F%2Fimage\.tmdb\.org/.test((img && (img.currentSrc || img.getAttribute("src"))) || ""); // printed-title AniList covers would show the name twice
  const paint = (a, url) => {
    if (a.querySelector(":scope > .xpc-logo")) return;
    const img = a.querySelector(":scope > img"); if (!clean(img)) return;
    if (!url) { // no logo on TMDB (new shows): the title in the house type, on the same fade, so every card matches
      const t = (a.querySelector("h3") || {}).textContent || a.getAttribute("aria-label") || ""; if (!t.trim()) return;
      const l = document.createElement("i"); l.className = "xpc-logo xpc-logot"; l.setAttribute("aria-hidden", "true"); l.innerHTML = `<b></b>`; l.firstChild.textContent = t.trim(); img.after(l); a.classList.add("has-logo"); return;
    }
    // a background on a plain <i>, not an <img>: the card rules restyle every img inside a card
    const src = typeof proxied === "function" ? proxied(url.replace("/t/p/original/", "/t/p/w500/").replace("/t/p/w780/", "/t/p/w500/")) : url;
    const l = document.createElement("i"); l.className = "xpc-logo"; l.setAttribute("aria-hidden", "true"); img.after(l);
    const pre = new Image(); pre.decoding = "async"; pre.onload = () => { if (!l.isConnected) return; l.style.backgroundImage = `url("${src.replace(/"/g, "%22")}"), linear-gradient(180deg, transparent 52%, rgb(0 0 0 / .62))`; a.classList.add("has-logo"); }; pre.onerror = () => l.remove(); pre.src = src;
  };
  window.glLogoSeed = (m) => { for (const [id, u] of Object.entries(m || {})) LOGO[id] = { t: Date.now(), u: u || "" }; save(); };
  const queue = [], busy = { n: 0 };
  const pump = () => {
    while (busy.n < 3 && queue.length) {
      const a = queue.shift(), id = a.dataset.id; if (!a.isConnected || !id) continue;
      const hit = LOGO[id]; if (hit && Date.now() - hit.t < WEEK) { paint(a, hit.u); continue; }
      if (typeof artFor !== "function") return;
      busy.n++;
      const title = a.getAttribute("aria-label") || "";
      artFor({ anilistId: +id, title }, { title: { romaji: title } }).then((art) => { LOGO[id] = { t: Date.now(), u: (art && art.logo) || "" }; save(); for (const c of document.querySelectorAll(`#app a.xpc[data-id="${id}"]`)) paint(c, LOGO[id].u); })
        .catch(() => {}).finally(() => { busy.n--; pump(); });
    }
  };
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); const id = e.target.dataset.id, hit = LOGO[id]; if (hit && Date.now() - hit.t < WEEK) paint(e.target, hit.u); else queue.push(e.target); } pump(); }, { rootMargin: "600px 0px" });
  const scan = () => { for (const a of document.querySelectorAll("#app a.xpc[data-id]:not([data-lg])")) { a.dataset.lg = "1"; if (/^(?:catalog|hentai):/i.test(a.dataset.id)) continue; const hit = LOGO[a.dataset.id]; if (hit && Date.now() - hit.t < WEEK) paint(a, hit.u); else io.observe(a); } };
  let raf = 0; new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; scan(); }); }).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });
  // the sharp textless poster can arrive after the card (P101 swap): try the logo again once it has
  document.addEventListener("load", (e) => { const t = e.target; if (t && t.tagName === "IMG" && t.parentElement && t.parentElement.matches && t.parentElement.matches("#app a.xpc[data-id]")) { const h = LOGO[t.parentElement.dataset.id]; if (h && h.u) paint(t.parentElement, h.u); } }, true);
})();

/* SEARCH-31 (owner 2026-12-01: "get rid of that search page, use the other one"): the app has one search, the overlay
   behind the tab bar's search button. #/search links (Browse field, deep links, old shortcuts) open it on top of
   the page you were on, with the query typed in. */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  let last = location.hash && !/^#\/search/.test(location.hash) ? location.hash : "#/";
  const take = () => {
    const m = /^#\/search(?:\?(.*))?$/.exec(location.hash);
    if (!m) { last = location.hash || "#/"; return false; }
    const q = new URLSearchParams(m[1] || "").get("q") || "";
    history.replaceState(null, "", last);
    try { typeof route === "function" && route(); } catch {}
    setTimeout(() => typeof openPalette === "function" && openPalette(q), 0);
    return true;
  };
  addEventListener("hashchange", (e) => { if (take()) e.stopImmediatePropagation(); }, true);
  // the router runs first: its search page hands over at once instead of drawing the old page
  if (typeof pageSearch === "function") window.pageSearch = () => { take(); };
  take();
})();

/* Motion-sensor hero effects intentionally removed. */

/* AVAIL-31 (owner 2026-12-01: "home is lacking the dub icon; show sub/dub beautifully, only in my language"):
   - cards: a microphone + EN badge on the poster (under the rating) when the show has a dub;
   - title page: an availability row — CC 🇯🇵 › <app language flag> N · 🎤 🇺🇸 N.
   Counts come from the catalogue's /lookup (batched, 50 ids, cached an hour). */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const FLAG = { es: "🇪🇸", en: "🇺🇸", pt: "🇧🇷", fr: "🇫🇷", it: "🇮🇹", de: "🇩🇪", ja: "🇯🇵", ko: "🇰🇷", tr: "🇹🇷", hi: "🇮🇳", vi: "🇻🇳", zh: "🇨🇳" };
  const ui = () => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.language() : "es");
  const T = (t) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(t) : t);
  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8a3.4 3.4 0 0 0-3.4 3.4v5.6a3.4 3.4 0 0 0 6.8 0V6.2A3.4 3.4 0 0 0 12 2.8Z" fill="currentColor"/><path d="M6.2 11.4a5.8 5.8 0 0 0 11.6 0M12 17.2v3.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const CC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.4 10.2a2.2 2.2 0 1 0 0 3.6M16.4 10.2a2.2 2.2 0 1 0 0 3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const C = new Map(); let want = new Set(), timer = 0;
  const flush = () => {
    timer = 0; const ids = [...want].filter((i) => !C.has(i)).slice(0, 50); want = new Set([...want].filter((i) => !ids.includes(i)));
    if (!ids.length || typeof api !== "function") return;
    ids.forEach((i) => C.set(i, null));
    api("/lookup?anilist=" + ids.join(","), 36e5).then((j) => { for (const x of (typeof list === "function" ? list(j) : j.data || [])) if (x && x.anilistId) C.set(+x.anilistId, x.episodes || {}); paintAll(); }).catch(() => ids.forEach((i) => C.delete(i)));
    if (want.size) timer = setTimeout(flush, 60);
  };
  const ask = (id) => { if (C.has(id)) return; want.add(id); if (!timer) timer = setTimeout(flush, 120); };
  const idOfCard = (a) => +(a.dataset.id || ((a.getAttribute("href") || "").match(/#\/title\/(\d+)/) || [])[1] || 0);
  const card = (a) => {
    if (a.dataset.av31) return; const id = idOfCard(a); if (!id) return; const c = C.get(id); if (c === undefined) return ask(id); if (c === null) return;
    a.dataset.av31 = "1"; if (!(+c.dub > 0)) return;
    const img = a.querySelector(":scope > img"); if (!img) return;
    const b = document.createElement("b"); b.className = "dubb"; b.innerHTML = MIC + "<span>EN</span>"; b.setAttribute("aria-label", T("Doblaje") + " EN");
    const rt = a.querySelector(":scope > .rt"); (rt || img).after(b); if (rt) b.classList.add("under");
  };
  const langProbed = new Set();
  const readLangs = (id) => {
    try { return typeof store !== "undefined" ? store.get("rp:langs:" + id, null) : null; } catch { return null; }
  };
  const probeLangs = (id) => {
    if (!id || langProbed.has(id)) return;
    langProbed.add(id);
    const ep = window.REOTAKU_APP_CONFIG?.mediaSourceEndpoint || "/api/source";
    const u = `${ep}?anilist=${encodeURIComponent(id)}&episode=1&lang=dub&backup=0`;
    fetch(u).then((r) => r.ok ? r.json() : null).then((j) => {
      const s = j?.source || j;
      if (!s || s.provider !== "catalog") return;
      const aList = [...new Set((s.audioTracks || []).map((x) => String(x.lang || x.language || x.name || "").trim()).filter(Boolean))];
      const sList = [...new Set((s.subtitles || []).map((x) => String(x.lang || x.language || x.label || "").trim()).filter(Boolean))];
      if (aList.length > 1 || sList.length > 1) {
        try { if (typeof store !== "undefined") store.set("rp:langs:" + id, { a: aList.length, s: sList.length, aList: aList.slice(0, 14), sList: sList.slice(0, 18), t: Date.now() }); } catch {}
        title();
      }
    }).catch(() => {});
  };
  const fmtLang = (code) => {
    const k = String(code || "").toLowerCase();
    const map = { "es-419": "ES-LA", "es-es": "ES", "pt-br": "PT-BR", "en": "EN", "ja": "JA", "fr": "FR", "de": "DE", "it": "IT", "hi": "HI", "ta": "TA", "ar": "AR", "ru": "RU", "zh": "ZH", "ko": "KO", "tr": "TR", "pl": "PL", "id": "ID", "th": "TH", "vi": "VI" };
    return map[k] || String(code || "").toUpperCase();
  };
  const title = () => {
    const m = /^#\/title\/(\d+)/.exec(location.hash); if (!m) return; const id = +m[1];
    const facts = document.querySelector("#app .dpage .dmain > .gl-facts"); if (!facts) return;
    const c = C.get(id); if (c === undefined) return ask(id); if (!c) return;
    const sub = +c.sub || 0, dub = +c.dub || 0; if (!sub && !dub) return;
    const extra = readLangs(id);
    if (!extra || !extra.t || Date.now() - extra.t > 86400e3) probeLangs(id);
    const sCount = extra && Array.isArray(extra.sList) && extra.sList.length ? extra.sList.length : (extra && +extra.s || 0);
    const dubLangs = extra && Array.isArray(extra.aList) && extra.aList.length
      ? extra.aList.filter((l) => !/^ja\b|japanese|japon/i.test(String(l))).length
      : Math.max(0, (extra && +extra.a || 0) - 1);
    const subExtra = sCount > 1 ? sCount - 1 : 0;
    const dubExtra = dubLangs > 1 ? dubLangs - 1 : 0;
    const L = ui();
    const hasLangIn = (arr, code) => Array.isArray(arr) && arr.some((x) => new RegExp("^" + code + "(?:[-_]|$)", "i").test(String(x || "")));
    const dubFlag = (L !== "ja" && hasLangIn(extra?.aList, L) && FLAG[L]) ? FLAG[L] : FLAG.en;
    const sig = `${id}|${L}|${sub}|${dub}|${subExtra}|${dubExtra}|${dubFlag}`;
    let row = facts.querySelector(".avail31");
    if (row && row.dataset.avSig === sig) return;
    const subFlags = L === "ja" ? FLAG.ja : `${FLAG.ja}<i>›</i>${FLAG[L] || FLAG.en}`;
    if (!row) { row = document.createElement("div"); row.className = "avail31"; facts.append(row); }
    row.dataset.avSig = sig;
    row.innerHTML =
      (sub ? `<span class="av-c" aria-label="${T("Subtítulos")}: ${sub}${subExtra ? ` (+${subExtra})` : ""}">${CC}<em>${subFlags}</em>${subExtra ? `<small class="av-plus">+${subExtra}</small>` : ""}<b>${sub}</b></span>` : "") +
      (dub ? `<span class="av-c" aria-label="${T("Doblaje")}: ${dub}${dubExtra ? ` (+${dubExtra})` : ""}">${MIC}<em>${dubFlag}</em>${dubExtra ? `<small class="av-plus">+${dubExtra}</small>` : ""}<b>${dub}</b></span>` : "");
    if (subExtra || dubExtra) {
      row.classList.add("has-more");
      row.onclick = () => {
        let tray = facts.querySelector(".avail31-tray");
        if (tray) { tray.remove(); return; }
        const lines = [];
        if (extra?.aList?.length > 1) lines.push(`<span class="av-tl">${MIC}<em>${extra.aList.map(fmtLang).join(" · ")}</em></span>`);
        if (extra?.sList?.length > 1) lines.push(`<span class="av-tl">${CC}<em>${extra.sList.map(fmtLang).join(" · ")}</em></span>`);
        if (!lines.length) return;
        tray = document.createElement("p");
        tray.className = "avail31-tray";
        tray.innerHTML = lines.join("");
        row.after(tray);
      };
    } else {
      row.classList.remove("has-more");
      row.onclick = null;
    }
  };
  // Keep detail-page availability chip only; skip per-card dub badge MutationObserver & HTTP probes during scroll
  const onDetail = () => { if (location.hash.startsWith("#/title/")) setTimeout(title, 350); };
  addEventListener("hashchange", onDetail);
  onDetail();
})();

/* RE:OTAKU 4.2.0 — Chronological Watch Order Timeline (Detail) + Curated Franchise Sagas (Explore & Detail) */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("app-android") || root.classList.contains("app-tv")) return;
  const E = (s) => (typeof esc === "function" ? esc(String(s ?? "")) : String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const T = (s) => (window.REOTAKU_LOCALE ? REOTAKU_LOCALE.translate(s) : s);

  const SAGAS = [
    {
      id: "marvel", name: "Marvel Saga (MCU)", sub: "13 películas · Cronológico", lead: "catalog:movie:24428",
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
        { id: "catalog:movie:634649", name: "Spider-Man: No Way Home", year: 2021 },
      ],
    },
    {
      id: "batman", name: "Batman & Arkham Saga", sub: "10 películas · Dark Knight · Arkham", lead: "catalog:movie:414906",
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
        { id: "catalog:movie:414906", name: "The Batman", year: 2022 },
      ],
    },
    {
      id: "ironman", name: "Iron Man Trilogy", sub: "3 películas · Tony Stark", lead: "catalog:movie:1726",
      entries: [
        { id: "catalog:movie:1726", name: "Iron Man", year: 2008 },
        { id: "catalog:movie:10138", name: "Iron Man 2", year: 2010 },
        { id: "catalog:movie:68721", name: "Iron Man 3", year: 2013 },
      ],
    },
    {
      id: "bleach", name: "Bleach Saga", sub: "5 entregas · Clásico + TYBW", lead: "185874",
      entries: [
        { id: "269", name: "BLEACH", year: 2004 },
        { id: "116674", name: "BLEACH: Thousand-Year Blood War", year: 2022 },
        { id: "159322", name: "BLEACH: TYBW - The Separation", year: 2023 },
        { id: "169755", name: "BLEACH: TYBW - The Conflict", year: 2024 },
        { id: "185874", name: "BLEACH: TYBW - The Calamity", year: 2026 },
      ],
    },
    {
      id: "spiderman", name: "Spider-Man Saga", sub: "10 películas · Raimi · MCU · Verse", lead: "catalog:movie:634649",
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
        { id: "catalog:movie:569094", name: "Spider-Man: Across the Spider-Verse", year: 2023 },
      ],
    },
    {
      id: "dc", name: "DC Universe Saga", sub: "8 películas · Justice League", lead: "catalog:movie:791373",
      entries: [
        { id: "catalog:movie:49521", name: "Man of Steel", year: 2013 },
        { id: "catalog:movie:209112", name: "Batman v Superman", year: 2016 },
        { id: "catalog:movie:791373", name: "Zack Snyder's Justice League", year: 2021 },
        { id: "catalog:movie:272", name: "Batman Begins", year: 2005 },
        { id: "catalog:movie:155", name: "The Dark Knight", year: 2008 },
        { id: "catalog:movie:49026", name: "The Dark Knight Rises", year: 2012 },
        { id: "catalog:movie:475557", name: "Joker", year: 2019 },
        { id: "catalog:movie:414906", name: "The Batman", year: 2022 },
      ],
    },
    {
      id: "starwars", name: "Star Wars Saga", sub: "8 títulos · Cronológico", lead: "catalog:movie:11",
      entries: [
        { id: "catalog:movie:1893", name: "Episode I: The Phantom Menace", year: 1999 },
        { id: "catalog:movie:1894", name: "Episode II: Attack of the Clones", year: 2002 },
        { id: "catalog:movie:1895", name: "Episode III: Revenge of the Sith", year: 2005 },
        { id: "catalog:movie:330459", name: "Rogue One", year: 2016 },
        { id: "catalog:movie:11", name: "Episode IV: A New Hope", year: 1977 },
        { id: "catalog:movie:1891", name: "Episode V: The Empire Strikes Back", year: 1980 },
        { id: "catalog:movie:1892", name: "Episode VI: Return of the Jedi", year: 1983 },
        { id: "catalog:tv:82856", name: "The Mandalorian", year: 2019 },
      ],
    },
    {
      id: "aot", name: "Attack on Titan Saga", sub: "7 arcos · Orden exacto", lead: "16498",
      entries: [
        { id: "16498", name: "Attack on Titan", year: 2013 },
        { id: "20958", name: "Attack on Titan Season 2", year: 2017 },
        { id: "99147", name: "Attack on Titan Season 3", year: 2018 },
        { id: "104578", name: "Attack on Titan Season 3 Part 2", year: 2019 },
        { id: "110277", name: "Attack on Titan Final Season", year: 2020 },
        { id: "131681", name: "Attack on Titan Final Season Part 2", year: 2022 },
        { id: "146984", name: "Attack on Titan: The Final Chapters", year: 2023 },
      ],
    },
    {
      id: "demonslayer", name: "Demon Slayer Saga", sub: "5 arcos · Kimetsu no Yaiba", lead: "101922",
      entries: [
        { id: "101922", name: "Demon Slayer: Kimetsu no Yaiba", year: 2019 },
        { id: "112151", name: "Demon Slayer: Mugen Train", year: 2020 },
        { id: "142329", name: "Entertainment District Arc", year: 2021 },
        { id: "145139", name: "Swordsmith Village Arc", year: 2023 },
        { id: "166240", name: "Hashira Training Arc", year: 2024 },
      ],
    },
    {
      id: "jjk", name: "Jujutsu Kaisen Saga", sub: "3 entregas · Orden exacto", lead: "113415",
      entries: [
        { id: "131573", name: "JUJUTSU KAISEN 0", year: 2021 },
        { id: "113415", name: "JUJUTSU KAISEN", year: 2020 },
        { id: "145064", name: "JUJUTSU KAISEN Season 2", year: 2023 },
      ],
    },
    {
      id: "dragonball", name: "Dragon Ball Saga", sub: "4 entregas · DB · Z · Super", lead: "813",
      entries: [
        { id: "223", name: "Dragon Ball", year: 1986 },
        { id: "813", name: "Dragon Ball Z", year: 1989 },
        { id: "21175", name: "Dragon Ball Super", year: 2015 },
        { id: "101302", name: "Dragon Ball Super: Broly", year: 2018 },
      ],
    },
    {
      id: "naruto", name: "Naruto Saga", sub: "2 series · Naruto + Shippuden", lead: "1735",
      entries: [
        { id: "20", name: "Naruto", year: 2002 },
        { id: "1735", name: "Naruto: Shippuden", year: 2007 },
      ],
    },
    {
      id: "mha", name: "My Hero Academia Saga", sub: "7 temporadas · U.A.", lead: "21459",
      entries: [
        { id: "21459", name: "My Hero Academia", year: 2016 },
        { id: "21856", name: "My Hero Academia Season 2", year: 2017 },
        { id: "100166", name: "My Hero Academia Season 3", year: 2018 },
        { id: "104276", name: "My Hero Academia Season 4", year: 2019 },
        { id: "117193", name: "My Hero Academia Season 5", year: 2021 },
        { id: "139630", name: "My Hero Academia Season 6", year: 2022 },
        { id: "163139", name: "My Hero Academia Season 7", year: 2024 },
      ],
    },
    {
      id: "johnwick", name: "John Wick Saga", sub: "4 películas · Capítulos 1–4", lead: "catalog:movie:245891",
      entries: [
        { id: "catalog:movie:245891", name: "John Wick", year: 2014 },
        { id: "catalog:movie:324552", name: "John Wick: Chapter 2", year: 2017 },
        { id: "catalog:movie:458156", name: "John Wick: Chapter 3 - Parabellum", year: 2019 },
        { id: "catalog:movie:603692", name: "John Wick: Chapter 4", year: 2023 },
      ],
    },
    {
      id: "fastfurious", name: "Fast & Furious Saga", sub: "10 películas · Cronológico", lead: "catalog:movie:168259",
      entries: [
        { id: "catalog:movie:9799", name: "The Fast and the Furious", year: 2001 },
        { id: "catalog:movie:584", name: "2 Fast 2 Furious", year: 2003 },
        { id: "catalog:movie:13804", name: "Fast & Furious", year: 2009 },
        { id: "catalog:movie:51497", name: "Fast Five", year: 2011 },
        { id: "catalog:movie:82992", name: "Fast & Furious 6", year: 2013 },
        { id: "catalog:movie:9615", name: "Tokyo Drift", year: 2006 },
        { id: "catalog:movie:168259", name: "Furious 7", year: 2015 },
        { id: "catalog:movie:337339", name: "The Fate of the Furious", year: 2017 },
        { id: "catalog:movie:385128", name: "F9", year: 2021 },
        { id: "catalog:movie:385687", name: "Fast X", year: 2023 },
      ],
    },
    {
      id: "mi", name: "Mission: Impossible Saga", sub: "7 películas · Ethan Hunt", lead: "catalog:movie:353081",
      entries: [
        { id: "catalog:movie:954", name: "Mission: Impossible", year: 1996 },
        { id: "catalog:movie:955", name: "Mission: Impossible II", year: 2000 },
        { id: "catalog:movie:956", name: "Mission: Impossible III", year: 2006 },
        { id: "catalog:movie:56292", name: "Ghost Protocol", year: 2011 },
        { id: "catalog:movie:177677", name: "Rogue Nation", year: 2015 },
        { id: "catalog:movie:353081", name: "Fallout", year: 2018 },
        { id: "catalog:movie:575264", name: "Dead Reckoning Part One", year: 2023 },
      ],
    },
    {
      id: "jurassic", name: "Jurassic Park & World", sub: "6 películas · Isla Nublar", lead: "catalog:movie:329",
      entries: [
        { id: "catalog:movie:329", name: "Jurassic Park", year: 1993 },
        { id: "catalog:movie:330", name: "The Lost World: Jurassic Park", year: 1997 },
        { id: "catalog:movie:331", name: "Jurassic Park III", year: 2001 },
        { id: "catalog:movie:135397", name: "Jurassic World", year: 2015 },
        { id: "catalog:movie:351286", name: "Jurassic World: Fallen Kingdom", year: 2018 },
        { id: "catalog:movie:507086", name: "Jurassic World Dominion", year: 2022 },
      ],
    },
    {
      id: "pirates", name: "Pirates of the Caribbean", sub: "5 películas · Jack Sparrow", lead: "catalog:movie:22",
      entries: [
        { id: "catalog:movie:22", name: "The Curse of the Black Pearl", year: 2003 },
        { id: "catalog:movie:58", name: "Dead Man's Chest", year: 2006 },
        { id: "catalog:movie:285", name: "At World's End", year: 2007 },
        { id: "catalog:movie:1865", name: "On Stranger Tides", year: 2011 },
        { id: "catalog:movie:166426", name: "Dead Men Tell No Tales", year: 2017 },
      ],
    },
    {
      id: "disney", name: "Disney & Pixar Saga", sub: "10 clásicos esenciales", lead: "catalog:movie:354912",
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
        { id: "catalog:movie:1022789", name: "Inside Out 2", year: 2024 },
      ],
    },
    {
      id: "lotr", name: "Lord of the Rings Saga", sub: "6 películas · Tierra Media", lead: "catalog:movie:120",
      entries: [
        { id: "catalog:movie:49051", name: "The Hobbit: An Unexpected Journey", year: 2012 },
        { id: "catalog:movie:57158", name: "The Hobbit: Desolation of Smaug", year: 2013 },
        { id: "catalog:movie:122917", name: "The Hobbit: Battle of the Five Armies", year: 2014 },
        { id: "catalog:movie:120", name: "The Fellowship of the Ring", year: 2001 },
        { id: "catalog:movie:121", name: "The Two Towers", year: 2002 },
        { id: "catalog:movie:122", name: "The Return of the King", year: 2003 },
      ],
    },
    {
      id: "harrypotter", name: "Harry Potter Saga", sub: "8 películas · Hogwarts", lead: "catalog:movie:671",
      entries: [
        { id: "catalog:movie:671", name: "Philosopher's Stone", year: 2001 },
        { id: "catalog:movie:672", name: "Chamber of Secrets", year: 2002 },
        { id: "catalog:movie:673", name: "Prisoner of Azkaban", year: 2004 },
        { id: "catalog:movie:674", name: "Goblet of Fire", year: 2005 },
        { id: "catalog:movie:675", name: "Order of the Phoenix", year: 2007 },
        { id: "catalog:movie:767", name: "Half-Blood Prince", year: 2009 },
        { id: "catalog:movie:12444", name: "Deathly Hallows: Part 1", year: 2010 },
        { id: "catalog:movie:12445", name: "Deathly Hallows: Part 2", year: 2011 },
      ],
    },
    {
      id: "ghibli", name: "Studio Ghibli Saga", sub: "7 obras maestras", lead: "199",
      entries: [
        { id: "523", name: "My Neighbor Totoro", year: 1988 },
        { id: "164", name: "Princess Mononoke", year: 1997 },
        { id: "199", name: "Spirited Away", year: 2001 },
        { id: "431", name: "Howl's Moving Castle", year: 2004 },
        { id: "2890", name: "Ponyo", year: 2008 },
        { id: "16662", name: "The Wind Rises", year: 2013 },
        { id: "100978", name: "The Boy and the Heron", year: 2023 },
      ],
    },
  ];

  const findSaga = (id) => SAGAS.find((s) => s.entries.some((e) => String(e.id) === String(id))) || null;
  const sagaCache = new Map();
  const leadCache = new Map();

  const hydrateEntries = (saga) => {
    if (sagaCache.has(saga.id)) return sagaCache.get(saga.id);
    const p = (async () => {
      const animeIds = saga.entries.filter((e) => /^\d+$/.test(String(e.id))).map((e) => +e.id);
      const catalogEntries = saga.entries.filter((e) => String(e.id).startsWith("catalog:"));
      const alMap = new Map(), catalogMap = new Map();
      if (animeIds.length && typeof al === "function") {
        try {
          const d = await al("query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:ANIME){id title{english romaji} coverImage{extraLarge large} seasonYear format averageScore}}}", { ids: animeIds }, "mobsaga:" + saga.id);
          for (const m of d?.Page?.media || []) {
            alMap.set(String(m.id), { id: String(m.id), name: (typeof spanishTitles !== "undefined" && spanishTitles.get(String(m.id))) || m.title?.english || m.title?.romaji || "", year: m.seasonYear || "", poster: m.coverImage?.extraLarge || m.coverImage?.large || "", score: m.averageScore ? (m.averageScore / 10).toFixed(1) : "" });
          }
        } catch {}
      }
      if (catalogEntries.length && window.REOTAKU_MEDIA) {
        await Promise.all(catalogEntries.map(async (e) => {
          try {
            const d = await window.REOTAKU_MEDIA.getDetail(e.id, { lite: true });
            if (d) catalogMap.set(String(e.id), { id: String(e.id), name: d.title || e.name, year: d.year || e.year || "", poster: d.poster || d.backdrop || "", backdrop: d.backdrop || "", score: d.score ? (+d.score).toFixed(1) : "" });
          } catch {}
        }));
      }
      return saga.entries.map((e, i) => {
        const hit = alMap.get(String(e.id)) || catalogMap.get(String(e.id)) || { id: String(e.id), name: e.name, year: e.year || "", poster: "", score: "" };
        return { ...hit, order: i + 1 };
      });
    })().catch(() => saga.entries.map((e, i) => ({ id: String(e.id), name: e.name, year: e.year || "", poster: "", order: i + 1 })));
    sagaCache.set(saga.id, p);
    return p;
  };

  const locSagaSub = (s) => {
    if (!s) return "";
    const direct = T(s);
    const isEn = window.REOTAKU_LOCALE && REOTAKU_LOCALE.language() !== "es";
    if (direct !== s || !isEn) return direct;
    return s
      .replace(/\bpelículas\b/gi, "movies")
      .replace(/\bpelícula\b/gi, "movie")
      .replace(/\bentregas\b/gi, "entries")
      .replace(/\bseries\b/gi, "shows")
      .replace(/\btemporadas\b/gi, "seasons")
      .replace(/\bepisodios\b/gi, "episodes")
      .replace(/\btítulos\b/gi, "titles")
      .replace(/\bClásico\b/gi, "Classic")
      .replace(/\bCronológico\b/gi, "Chronological")
      .replace(/\bOrden cronológico\b/gi, "Chronological order")
      .replace(/\bOrden de estreno\b/gi, "Release order")
      .replace(/\bOrden de lanzamiento\b/gi, "Release order")
      .replace(/\bOrden de visualización\b/gi, "Watch order")
      .replace(/\bOrden recomendado\b/gi, "Recommended order")
      .replace(/\bCompleta\b/gi, "Complete")
      .replace(/\bTrilogía\b/gi, "Trilogy")
      .replace(/\bSaga completa\b/gi, "Complete saga");
  };

  const leadMetaCache = new Map();
  const leadMeta = (saga) => {
    if (leadMetaCache.has(saga.id)) return leadMetaCache.get(saga.id);
    const p = (async () => {
      if (String(saga.lead).startsWith("catalog:") && window.REOTAKU_MEDIA) {
        const d = await window.REOTAKU_MEDIA.getDetail(saga.lead, { lite: true }).catch(() => null);
        if (d) {
          const cleanArt = d.posterClean || d.backdrop || "";
          return {
            img: cleanArt || d.poster || "",
            backdrop: d.backdrop || d.poster || "",
            logo: cleanArt ? (d.logo || "") : "",
          };
        }
        return { img: "", backdrop: "", logo: "" };
      }
      if (/^\d+$/.test(String(saga.lead))) {
        const [a, d] = await Promise.all([
          typeof artFor === "function"
            ? Promise.race([
                artFor({ anilistId: +saga.lead, title: saga.name }, { title: { romaji: saga.name } }).catch(() => null),
                new Promise((r) => setTimeout(r, 3200, null)),
              ])
            : Promise.resolve(null),
          typeof al === "function"
            ? al("query($id:Int){Media(id:$id){bannerImage coverImage{extraLarge}}}", { id: +saga.lead }, "mobsgl:" + saga.lead).catch(() => null)
            : Promise.resolve(null),
        ]);
        const poster = (a && a.posterClean ? a.posterClean.replace(/\/t\/p\/(w\d+|original)\//, "/t/p/w780/") : "") || d?.Media?.coverImage?.extraLarge || "";
        const backdrop = (a && a.backdrop ? a.backdrop.replace(/\/t\/p\/(w\d+|original)\//, "/t/p/w1280/") : "") || d?.Media?.bannerImage || poster;
        const logo = a && a.logo ? a.logo.replace(/\/t\/p\/(original|w1280|w780)\//, "/t/p/w500/") : "";
        return { img: poster || backdrop, backdrop, logo };
      }
      return { img: "", backdrop: "", logo: "" };
    })();
    leadMetaCache.set(saga.id, p);
    return p;
  };
  const leadArt = (saga) => leadMeta(saga).then((m) => (m && (m.img || m.backdrop)) || "");

  window.REOTAKU_OPEN_SAGA = (id) => {
    const sg = SAGAS.find((x) => x.id === id);
    if (sg) openSagaSheet(sg);
  };
  const openSagaSheet = async (saga) => {
    if (!saga || typeof sheet102 !== "function") return;
    const subText = locSagaSub(saga.sub || "");
    const first = saga.entries[0];
    const startLbl = T("Empezar desde #1");
    const orderLbl = T("Orden de visualización");
    const renderItems = (items) => items.map((x, idx) => {
      const num = String(x.order || idx + 1).padStart(2, "0");
      const pic = x.poster ? (typeof proxied === "function" ? proxied(x.poster) : x.poster) : "";
      const metaBits = [x.year ? `<span>${E(x.year)}</span>` : "", x.score ? `<span class="sg-star">★ ${E(x.score)}</span>` : ""].filter(Boolean).join('<i class="sg-dot">·</i>');
      return `<a class="sg-item" href="#/title/${E(x.id)}">
        <span class="sg-idx">${num}</span>
        ${pic ? `<img class="sg-img" src="${E(pic)}" alt="" loading="lazy" decoding="async">` : `<span class="sg-img sk"></span>`}
        <span class="sg-meta"><b>${E(x.name)}</b><span class="sg-info">${metaBits || `<span>${E(orderLbl)}</span>`}</span></span>
        <span class="sg-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></span>
      </a>`;
    }).join("");

    const bodyHtml = `<div class="sg-sheet">
      <div class="sg-hero">
        <img class="sg-hero-bg" alt="" decoding="async">
        <div class="sg-hero-scrim"></div>
        <button type="button" class="sg-hero-close" aria-label="${E(T("Cerrar"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
        <div class="sg-hero-in">
          <span class="sg-kicker">${E(T("Saga"))} · ${saga.entries.length} ${E(T("títulos"))}</span>
          <div class="sg-hero-title"><h2>${E(T(saga.name))}</h2></div>
          <p class="sg-sub">${E(subText)}</p>
          ${first ? `<a class="sg-cta" href="#/title/${E(first.id)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg><span>${E(startLbl)}</span></a>` : ""}
        </div>
      </div>
      <div class="sg-sec-label"><span>${E(orderLbl)}</span><b>${saga.entries.length}</b></div>
      <div class="sg-list">${renderItems(saga.entries.map((e, i) => ({ ...e, order: i + 1, poster: "" })))}</div>
    </div>`;

    sheet102("", bodyHtml, (sh, close) => {
      sh.classList.add("sg-modal");
      sh.querySelector(".sg-hero-close")?.addEventListener("click", close);
      sh.addEventListener("click", (ev) => { if (ev.target.closest("a[href^='#/']")) close(); });
      leadMeta(saga).then((m) => {
        if (!m || !sh.isConnected) return;
        const bg = sh.querySelector(".sg-hero-bg");
        const artUrl = m.backdrop || m.img;
        if (bg && artUrl) {
          bg.onload = () => bg.classList.add("on");
          bg.src = typeof proxied === "function" ? proxied(artUrl) : artUrl;
        }
        const tBox = sh.querySelector(".sg-hero-title");
        if (tBox && m.logo) {
          const lg = new Image();
          lg.className = "sg-hero-logo";
          lg.alt = T(saga.name);
          lg.decoding = "async";
          lg.onload = () => { if (tBox.isConnected) { tBox.innerHTML = ""; tBox.append(lg); } };
          lg.src = typeof proxied === "function" ? proxied(m.logo) : m.logo;
        }
      }).catch(() => {});
      hydrateEntries(saga).then((items) => {
        const box = sh.querySelector(".sg-list");
        if (!box || !box.isConnected) return;
        box.innerHTML = renderItems(items);
      });
    });
  };

  const woMem = new Map();
  const animeWatchOrder = (id) => {
    const k = String(id);
    if (woMem.has(k)) return woMem.get(k);
    const sg = findSaga(k);
    if (sg) {
      const p = hydrateEntries(sg).then((items) => ({ title: `${T("Orden de la saga")} · ${sg.name}`, items }));
      woMem.set(k, p);
      return p;
    }
    const p = (async () => {
      if (typeof al !== "function") return null;
      const seen = new Set(), list = [], q = [+k];
      const Q = "query($id:Int){Media(id:$id){id title{english romaji} coverImage{extraLarge large} seasonYear startDate{year month day} format averageScore isAdult relations{edges{relationType(version:2) node{id type isAdult format seasonYear startDate{year month day} averageScore title{english romaji} coverImage{extraLarge large}}}}}}";
      const ds = (m) => ((m.startDate?.year || m.seasonYear || 9999) * 10000) + ((m.startDate?.month || 6) * 100) + (m.startDate?.day || 15);
      let hops = 0;
      while (q.length && hops < 5 && list.length < 12) {
        const curId = q.shift();
        if (seen.has(curId)) continue;
        seen.add(curId); hops++;
        const d = await al(Q, { id: curId }, "mobwo:" + curId).catch(() => null);
        const md = d?.Media;
        if (!md) continue;
        const pushNode = (n) => {
          if (!n || n.isAdult || list.some((x) => String(x.id) === String(n.id))) return;
          list.push({ id: String(n.id), name: (typeof spanishTitles !== "undefined" && spanishTitles.get(String(n.id))) || n.title?.english || n.title?.romaji || "", year: n.seasonYear || n.startDate?.year || "", poster: n.coverImage?.extraLarge || n.coverImage?.large || "", score: n.averageScore ? (n.averageScore / 10).toFixed(1) : "", _ds: ds(n) });
        };
        if (String(md.id) === k) pushNode(md);
        for (const e of md.relations?.edges || []) {
          const n = e?.node;
          if (!n || n.type !== "ANIME" || n.isAdult || !/^(TV|TV_SHORT|MOVIE|OVA|ONA|SPECIAL)$/.test(n.format || "")) continue;
          if (!/^(PREQUEL|SEQUEL|PARENT|SIDE_STORY|SUMMARY)$/.test(e.relationType || "")) continue;
          pushNode(n);
          if (/^(PREQUEL|SEQUEL|PARENT)$/.test(e.relationType) && !seen.has(n.id) && q.length < 6) q.push(n.id);
        }
      }
      if (list.length < 2) return null;
      list.sort((a, b) => a._ds - b._ds || (+a.id - +b.id));
      return { title: T("Orden de visualización"), items: list.map((x, i) => ({ ...x, order: i + 1 })) };
    })().catch(() => null);
    woMem.set(k, p);
    return p;
  };

  const injectWatchOrder = () => {
    const m = /^#\/title\/((?:catalog:(?:movie|tv):)?\d+)/.exec(location.hash.replace(/%3A/gi, ":"));
    if (!m) return;
    const id = m[1];
    const main = document.querySelector("#app .dpage .dmain");
    if (!main || main.dataset.woId === id) return;
    const isCatalog = id.startsWith("catalog:");
    const sg = findSaga(id);
    if (isCatalog && !sg) { main.dataset.woId = id; return; }
    main.dataset.woId = id;
    const req = isCatalog
      ? hydrateEntries(sg).then((items) => ({ title: `${T("Orden de la saga")} · ${sg.name}`, items }))
      : animeWatchOrder(id);
    req.then((res) => {
      if (!res || !res.items || res.items.length < 2 || !main.isConnected || location.hash.indexOf(id) < 0) return;
      main.querySelectorAll(":scope > .wo-sec").forEach((el) => el.remove());
      const sec = document.createElement("section");
      sec.className = "wo-sec";
      sec.innerHTML = `<div class="wo-head"><h3>${E(res.title)}</h3><span>${res.items.length} ${E(T("títulos"))}</span></div><div class="wo-rail">${res.items.map((x) => {
        const cur = String(x.id) === String(id);
        const badge = cur ? `#${x.order} · ${T("Actual")}` : `#${x.order}${x.year ? " · " + x.year : ""}`;
        const pic = x.poster ? (typeof proxied === "function" ? proxied(x.poster) : x.poster) : "";
        return `<a class="wo-card${cur ? " cur" : ""}" href="#/title/${E(x.id)}"><span class="wo-img">${pic ? `<img src="${E(pic)}" alt="" loading="lazy">` : ""}<b class="wo-badge">${E(badge)}</b></span><span class="wo-name">${E(x.name)}</span></a>`;
      }).join("")}</div>`;
      const anchor = main.querySelector(":scope > .syn, :scope > .cast106, :scope > .gl-facts");
      if (anchor) anchor.after(sec); else main.append(sec);
    }).catch(() => {});
  };

  window.REOTAKU_SAGAS = { list: SAGAS, open: openSagaSheet, art: leadArt, meta: leadMeta, locSub: locSagaSub };

  if (window.glOnChange) window.glOnChange(() => { injectWatchOrder(); });
  addEventListener("hashchange", () => setTimeout(() => { injectWatchOrder(); }, 250));
})();
