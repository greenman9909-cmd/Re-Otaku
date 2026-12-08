/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
/* RE:OTAKU Public Client Configuration — Supply your own backend endpoints if self-hosting. */
window.REOTAKU_APP_CONFIG = Object.freeze({
  version: "4.2.6",
  supabaseUrl: "",
  supabaseKey: "",
  giphyPublicKey: "",
  authRedirect: "com.reotaku.app://auth-callback",
  emailConfirmRedirect: "https://reotaku.com/auth/confirm/",
  accountsEnabled: false,
  googleSignIn: false,
  usernameLoginFunction: false,
  tmdbFunction: false,
  reotakuSourcesEnabled: false,
  reotakuPlayerOnly: true,
  mediaSourceEndpoint: "/api/source",
});
