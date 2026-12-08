/* App identity pass: welcome chain, R mark, transparent nav, community tab on our data.
   Loaded only inside the APK (web-shell files are bundled with the app). */
(() => {
  "use strict";
  if (!document.documentElement.classList.contains("app-android")) return;

  /* 1. The welcome → language → profile chain already exists in v106, but it is stored as done.
        Once per build we clear that flag so the owner sees the full onboarding again. */
  try {
    if (localStorage.getItem("reotaku:welcome-bump") !== "3") {
      localStorage.setItem("reotaku:welcome-bump", "3");
      if (localStorage.getItem("yoru:hello106") != null) {
        localStorage.removeItem("yoru:hello106");
        location.reload();
        return;
      }
    }
  } catch {}

  /* 2. Spanish from the first frame: the app is a Spanish product, so an install that never chose a
        subtitle language gets Spanish instead of the player's English-first default. */
  try {
    if (typeof settings === "object" && settings && !settings.subLang) {
      settings.subLang = "es";
      if (typeof saveSettings === "function") saveSettings();
    }
  } catch {}

  /* 3. Community: ani.pm's community page reads ani.pm accounts, so it cannot hold our posts or our
        live chat. This keeps our Supabase comments and chat inside a community page shaped like the
        captured one (big title, hairline segmented control, dark cards). */
  if (!window.REOTAKU_SECTION_ROUTES && typeof window.pageCommunity === "function") {
    window.pageCommunity = function () {
      const host = document.getElementById("app");
      if (!host) return;
      host.innerHTML = `<div class="wrap page fade-in cm109">
        <div class="cm109-head"><h1>Comunidad</h1><p>Lo que se está hablando en RE:OTAKU.</p>
          <div class="cm109-seg" role="tablist"><button type="button" class="on" data-t="comments" role="tab" aria-selected="true">Comentarios</button><button type="button" data-t="chat" role="tab" aria-selected="false">Chat en vivo</button></div>
        </div>
        <div id="cm109-body"><div class="cm109-skel">${[0, 1, 2].map(() => '<div class="cm109-sk"></div>').join("")}</div></div>
      </div>`;
      const body = host.querySelector("#cm109-body");
      host.querySelector(".cm109-seg").addEventListener("click", (event) => {
        const button = event.target.closest("[data-t]");
        if (!button) return;
        host.querySelectorAll(".cm109-seg [data-t]").forEach((b) => {
          const on = b === button;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        if (button.dataset.t === "chat") {
          body.innerHTML = `<div class="cm109-chat"><b>Chat en vivo</b><p>La sala de RE:OTAKU, con tu cuenta.</p><button type="button" class="btn white">Abrir el chat</button></div>`;
          body.querySelector("button").onclick = () => (typeof toggleChat === "function" ? toggleChat(true) : null);
          return;
        }
        body.innerHTML = '<div class="cm109-skel"><div class="cm109-sk"></div></div>';
        if (typeof recentComments === "function") recentComments("#cm109-body", 40);
      });
      if (typeof recentComments === "function") recentComments("#cm109-body", 40);
    };
  }
})();


/* Mobile-only fixed glass header. Rebind safely if the captured app replaces #hdr. */
(() => {
  "use strict";
  const html = document.documentElement;
  if (!html.classList.contains("app-android") || html.classList.contains("app-tv")) return;
  let activeHeader = null;
  let headerObserver = null;
  let scheduled = false;
  function slotFor(hdr, id, className) {
    const control = hdr.querySelector(`#${id}`);
    if (!control) return null;
    let slot = control.parentElement;
    if (!slot || !slot.classList.contains("sitebar__slot")) {
      slot = document.createElement("div");
      slot.className = `sitebar__slot ${className}`;
      control.parentNode.insertBefore(slot, control);
      slot.append(control);
    } else slot.className = `sitebar__slot ${className}`;
    return slot;
  }
  function sync() {
    scheduled = false;
    const hdr = document.getElementById("hdr");
    if (!hdr || !hdr.isConnected) return;
    if (hdr !== activeHeader) {
      headerObserver?.disconnect();
      activeHeader = hdr;
      headerObserver = new MutationObserver(queue);
      headerObserver.observe(hdr, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "src"] });
    }
    const brand = hdr.querySelector(":scope > .brand");
    const nav = hdr.querySelector(":scope > .nav");
    const search = hdr.querySelector(":scope > #hSearch");
    const actions = hdr.querySelector(":scope > .hr");
    if (!brand || !search || !actions) return;
    hdr.classList.add("sitebar", "rg-ani-port");
    hdr.dataset.overArt = "true";
    hdr.dataset.shade = "true";
    brand.href = "#/";
    brand.setAttribute("aria-label", "RE:OTAKU — Inicio");
    brand.title = "RE:OTAKU";

    brand.classList.add("sitebar__brand");
    nav?.setAttribute("aria-hidden", "true");
    search.classList.add("sitebar__search");
    search.setAttribute("aria-label", "Buscar anime");
    search.title = "Buscar anime";
    actions.classList.add("sitebar__actions");
    if (search.parentElement !== actions) actions.prepend(search);
    slotFor(hdr, "hChat", "sitebar__slot--chat");
    slotFor(hdr, "hSync", "sitebar__slot--sync");
    slotFor(hdr, "hBell", "sitebar__slot--bell");
    slotFor(hdr, "menuBtn", "sitebar__slot--more");
    const menuButton = hdr.querySelector("#menuBtn");
    if (menuButton && !menuButton.querySelector(".rg-more-glyph")) {
      menuButton.innerHTML = `<svg class="rg-more-glyph" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>`;
    }
    const order = [search, hdr.querySelector("#hChat")?.parentElement, hdr.querySelector("#hSync")?.parentElement, hdr.querySelector("#hBell")?.parentElement, hdr.querySelector("#menuBtn")?.parentElement].filter(Boolean);
    if (order.some((node, index) => actions.children[index] !== node)) order.forEach((node) => actions.append(node));
    actions.querySelectorAll(":scope > *").forEach((node) => { node.hidden = !order.includes(node); });
    actions.querySelectorAll("#hSet, .tb68-search, a[href='#/login'], .hme, .yt-avatar-btn").forEach((node) => { node.hidden = true; });
    const scroller = document.querySelector(".content.browse-scroll");
    hdr.dataset.scrolled = ((scroller?.scrollTop || window.scrollY || 0) > 8) ? "true" : "false";
    window.__rgBindChatControls?.(hdr);
  }
  const queue = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(sync); } };
  const bodyObserver = new MutationObserver(() => {
    if (document.getElementById("hdr") !== activeHeader) queue();
  });
  if (document.body) bodyObserver.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("scroll", (e) => {
    const t = e.target;
    if (t && t !== document && t !== document.documentElement && t !== document.body && !t.classList?.contains("browse-scroll")) return;
    queue();
  }, { capture: true, passive: true });
  window.addEventListener("resize", queue, { passive: true });
  sync();
})();
/* ANI.PM ChatWidget port — RE:OTAKU backend adapter */
(() => {
  "use strict";
  const html = document.documentElement;
  if (!html.classList.contains("app-android") || html.classList.contains("app-tv")) return;
  const add = (el, ...names) => { if (el) names.forEach((name) => el.classList.add(name)); };
  const getChat = () => document.getElementById("chat");

  let observedRooms = null;
  let roomsObserver = null;
  function styleRooms(box) {
    const rooms = box?.querySelector("#cR");
    if (!rooms) return;
    rooms.querySelectorAll(".chip").forEach((button) => {
      const active = button.classList.contains("on");
      button.style.setProperty("background", active ? "#29292f" : "#1a1a1e", "important");
      button.style.setProperty("color", active ? "#fff" : "#c8c8ce", "important");
      button.style.setProperty("border-color", active ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.10)", "important");
      button.style.setProperty("box-shadow", "none", "important");
      button.style.setProperty("border-radius", "999px", "important");
      button.style.setProperty("height", "32px", "important");
      button.style.setProperty("min-height", "32px", "important");
      button.style.setProperty("padding", "0 13px", "important");
      button.style.setProperty("font-size", "13px", "important");
    });
    if (rooms !== observedRooms) {
      roomsObserver?.disconnect();
      observedRooms = rooms;
      roomsObserver = new MutationObserver(() => styleRooms(getChat()));
      roomsObserver.observe(rooms, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
  }  function applyChatPort() {
    const box = getChat();
    if (!box) return;
    box.classList.add("yt-chat", "cc", "overflow-hidden", "rg-ani-chat");
    box.dataset.density = "comfortable";
    box.dataset.size = "medium";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Chat de la comunidad");
    box.setAttribute("aria-hidden", box.hidden ? "true" : "false");
    box.setAttribute("aria-modal", matchMedia("(max-width: 639px)").matches ? "true" : "false");

    const head = box.querySelector(".c51-h");
    add(head, "cc-head");
    const titles = box.querySelector(".c51-t");
    add(titles, "cc-head__titles");
    const title = box.querySelector(".c51-t > b");
    if (title) { title.textContent = "Chat"; add(title, "cc-head__title"); }
    add(box.querySelector(".c51-pres"), "cc-head__sub");
    add(box.querySelector(".c51-dot"), "cc-head__dot");
    add(box.querySelector("#cX"), "cc-iconbtn");
    add(box.querySelector("#cR"), "cc-rooms");
    const pin = box.querySelector("#cP");
    add(pin, "cc-pins", "cc-pin");
    const messages = box.querySelector("#cM");
    add(messages, "cc-list");

    if (messages && !box.querySelector(":scope > .cc-body")) {
      const body = document.createElement("div");
      body.className = "cc-body";
      if (pin && pin.parentElement === box) body.append(pin);
      if (messages.parentElement === box) body.append(messages);
      const composer = box.querySelector("#cF, #cL");
      box.insertBefore(body, composer || null);
    }

    add(box.querySelector("#cF"), "cc-foot");
    add(box.querySelector("#cL"), "cc-guest");
    add(box.querySelector(".gif-btn"), "cc-iconbtn");
    add(box.querySelector(".c51-field"), "cc-box");
    add(box.querySelector("#cI"), "cc-input");
    add(box.querySelector(".c51-send"), "cc-iconbtn", "cc-send");
    add(box.querySelector(".c51-empty"), "cc-empty");
    styleRooms(box);
    window.__rgBindChatControls?.();
  }

  // ANI.PM's message-row anatomy: avatar, author/time line and unboxed message text.
  const portMessage = (m, previous) => {
    const own = typeof mine51 === "function" ? mine51(m) : false;
    const grouped = !!(previous && previous.name === m.name && previous.hue === m.hue && m.at - previous.at < 180000);
    const time = new Date(m.at).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    const avatar = typeof avatarHTML === "function" ? avatarHTML(m.name, m.hue, m.avatar) : "";
    const body = typeof body51 === "function" ? body51(m) : `<p>${esc(m.text || "")}</p>`;
    return `<div class="cc-row${own ? " is-own" : ""}${grouped ? " is-grouped" : ""}" data-id="${esc(m.id || "")}">
      <span class="cc-av">${grouped ? "" : avatar}</span>
      <div class="cc-main">
        ${grouped ? "" : `<div class="cc-head-line"><span class="cc-name">${esc(m.name || "")}</span>${m.guest ? '<em class="cc-guest-tag">invitado</em>' : ""}<time class="cc-stamp">${time}</time></div>`}
        <div class="cc-text">${body}</div>
      </div>
    </div>`;
  };
  if (typeof window.msg51 === "function" && !window.msg51.__rgAniChat) {
    portMessage.__rgAniChat = true;
    window.msg51 = portMessage;
  }

  if (typeof window.draw51 === "function" && !window.draw51.__rgAniChat) {
    const draw = window.draw51;
    const wrapped = function (list) {
      const result = draw.call(this, list);
      applyChatPort();
      add(document.querySelector("#cM .c51-empty"), "cc-empty");
      return result;
    };
    wrapped.__rgAniChat = true;
    window.draw51 = wrapped;
  }

  if (typeof window.build51 === "function" && !window.build51.__rgAniChat) {
    const build = window.build51;
    const wrapped = function (...args) {
      const result = build.apply(this, args);
      requestAnimationFrame(applyChatPort);
      return result;
    };
    wrapped.__rgAniChat = true;
    window.build51 = wrapped;
  }

  if (typeof window.toggleChat !== "function" || !window.toggleChat.__rgAniChat) {
    const togglePort = function (force) {
      const box = getChat();
      const state = typeof chat !== "undefined" ? chat : null;
      const wasOpen = !!(state && state.open);
      const shouldOpen = force == null ? !wasOpen : !!force;
      const perform = (open) => {
        if (state) { state.open = open; if (open) state.unread = 0; }
        if (!box) return;
        box.hidden = !open;
        box.classList.toggle("open51", open);
        box.classList.remove("rg-ani-chat-closing");
        box.setAttribute("aria-hidden", open ? "false" : "true");
        document.getElementById("hChat")?.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) {
          if (typeof badge51 === "function") badge51();
          if (typeof drawRooms === "function") drawRooms();
          const room = (typeof chatWant !== "undefined" && chatWant) || (state && state.room) || "lobby";
          if (typeof connectChat === "function" && (!state || !state.es)) connectChat(room);
          const list = box.querySelector("#cM");
          if (list) list.scrollTop = list.scrollHeight;
          const input = box.querySelector("#cI");
          if (input) input.focus({ preventScroll: true });
        } else if (state && state.es) {
          state.es.close();
          state.es = null;
        }
      };
      if (!shouldOpen && wasOpen && box && !box.hidden && !box.classList.contains("rg-ani-chat-closing")) {
        box.classList.add("rg-ani-chat-closing");
        document.getElementById("hChat")?.setAttribute("aria-expanded", "false");
        window.setTimeout(() => perform(false), 170);
        return;
      }
      perform(shouldOpen);
    };
    togglePort.__rgAniChat = true;
    window.toggleChat = togglePort;
    window.__rgToggleChat = togglePort;
    window.__rgBindChatControls = (hdr = document.getElementById("hdr")) => {
      const trigger = hdr?.querySelector("#hChat");
      if (trigger) trigger.onclick = (event) => { event?.preventDefault?.(); window.__rgToggleChat?.(); };
      const close = getChat()?.querySelector("#cX");
      if (close) close.onclick = (event) => { event?.preventDefault?.(); window.__rgToggleChat?.(false); };
    };
    window.__rgBindChatControls();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => window.__rgBindChatControls?.(), { once: true });
    window.addEventListener("load", () => window.__rgBindChatControls?.(), { once: true });
  }
  applyChatPort();
  try { if (typeof log51 !== "undefined" && typeof window.draw51 === "function") window.draw51(log51); } catch {}

  // Resize the mobile chat sheet above the keyboard instead of letting the keyboard cover its composer.
  const box = getChat();
  if (box && !box.dataset.rgViewportBound) {
    box.dataset.rgViewportBound = "1";
    const updateViewport = () => {
      const vv = window.visualViewport;
      const base = Math.max(window.innerHeight, window.screen && window.screen.height || 0);
      const keyboard = !!(vv && vv.height < base * 0.76);
      box.classList.toggle("keyboard-open", keyboard);
    };
    window.visualViewport?.addEventListener("resize", updateViewport);
    window.visualViewport?.addEventListener("scroll", updateViewport);
    window.addEventListener("resize", updateViewport, { passive: true });
    updateViewport();
  }

  // The search icon gets a restrained tap pulse; the palette itself has the mobile sheet transition in CSS.
  const bindSearchPulse = () => {
    const button = document.getElementById("hSearch");
    if (!button || button.dataset.rgSearchPulse === "1") return;
    button.dataset.rgSearchPulse = "1";
    button.addEventListener("click", () => {
      button.classList.remove("rg-search-pulse");
      void button.offsetWidth;
      button.classList.add("rg-search-pulse");
      window.setTimeout(() => button.classList.remove("rg-search-pulse"), 560);
    }, true);
  };
  bindSearchPulse();
  const header = document.getElementById("hdr");
  if (header) new MutationObserver(bindSearchPulse).observe(header, { childList: true, subtree: true });
})();