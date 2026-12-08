/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.content.Context;
import android.content.res.AssetManager;
import android.net.Uri;
import android.util.Log;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * The app's own "https://reotaku.com" origin, answered entirely on the device.
 * <ul>
 *   <li>Files: served from the APK (assets/site), the exact build the website ships.</li>
 *   <li>/api/*: the read-only data endpoints the page uses are implemented here and call the public services
 *       directly (AniList, Jikan, animefillerlist, Google translate, image hosts). Account, sync and comment
 *       endpoints are answered in the page by app-shell.js against Supabase. Chat, voice and watch-together answer
 *       "paused", exactly like the website today. Endpoints that need a server secret (TMDB) answer the same way the
 *       website does when its key is missing, until the Supabase Edge Function is approved.</li>
 *   <li>Anything else on reotaku.com gets a local 404. No request for this origin ever leaves the phone.</li>
 * </ul>
 */
final class LocalOrigin {
    static final String HOST = "reotaku.com";
    static final String ORIGIN = "https://" + HOST;
    private static final String TAG = "ReotakuOrigin";
    private static final String UA = "Mozilla/5.0 (Linux; Android) RE-OTAKU-Android/" + BuildConfig.VERSION_NAME;

    private final AssetManager assets;
    private final Set<String> files = new HashSet<>();
    /** Requests for reotaku.com that went to the network. Must stay 0: checked by the instrumented test and logged. */
    static final AtomicLong networkHitsForOrigin = new AtomicLong();
    static final AtomicLong servedLocally = new AtomicLong();

    private final Map<String, Cached> cache = new LinkedHashMap<String, Cached>(64, .75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Cached> e) { return size() > 180; }
    };
    private static final class Cached { final long at; final byte[] body; final String type; Cached(long at, byte[] body, String type) { this.at = at; this.body = body; this.type = type; } }
    /** The in-memory answer cache is strictly capped so a long browsing session can't bloat heap RAM. */
    private static final long CACHE_BYTES = 5L * 1024 * 1024;
    private static final long DISK_CACHE_CAP_BYTES = 64L * 1024 * 1024;
    private long cacheBytes = 0;
    private final java.io.File cacheDir;
    private final java.io.File extDir;
    /** Set by WebActivity: clears the WebView's HTTP cache on the UI thread (WebView may only be touched there). */
    static volatile Runnable clearWebCache;

    /** Public settings read from the bundled app-config.js (single source of truth for the page and the native side). */
    private String supabaseKey = "", tmdbFunctionUrl = null;

    LocalOrigin(Context ctx) {
        assets = ctx.getAssets();
        cacheDir = ctx.getCacheDir();
        // Artwork disk cache: intercepted responses never reach the WebView's own HTTP cache, so without this every
        // poster is downloaded again on each visit. Caching stays off by default and only image() turns it on.
        try {
            new URL("https://localhost/").openConnection().setDefaultUseCaches(false);
            if (android.net.http.HttpResponseCache.getInstalled() == null)
                android.net.http.HttpResponseCache.install(new java.io.File(cacheDir, "art-http"), 36L * 1024 * 1024);
        } catch (Exception e) { Log.w(TAG, "art cache unavailable", e); }
        // Automatic startup cache guard: never let on-disk cache drift above 64 MB across sessions.
        new Thread(() -> {
            try {
                if (dirSize(cacheDir) > DISK_CACHE_CAP_BYTES) {
                    long freed = clearCaches();
                    Log.i(TAG, "startup auto-trim freed " + freed + " bytes");
                }
            } catch (Exception ignored) {}
        }, "reotaku-cache-trim").start();
        extDir = new java.io.File(ctx.getFilesDir(), "extensions");
        index("site");
        readConfig();
        ReotakuSources.attach(ctx.getApplicationContext());
        ReotakuSources.attach(ctx.getApplicationContext());
        ReotakuSources.attach(ctx.getApplicationContext());
        ReotakuSources.warmCatalogAsync();
        ReotakuSources.attach(ctx.getApplicationContext());
        Catalogue.attach(ctx.getApplicationContext());
        Log.i(TAG, "bundled files: " + files.size() + ", TMDB via Edge Function: " + (tmdbFunctionUrl != null));
    }

    private void readConfig() {
        try (InputStream in = assets.open("site/app-config.js")) {
            String js = new String(readAll(in), StandardCharsets.UTF_8);
            String url = cfg(js, "supabaseUrl"), fn = cfg(js, "tmdbFunctionUrl");
            supabaseKey = cfg(js, "supabaseKey") == null ? "" : cfg(js, "supabaseKey");
            boolean on = Pattern.compile("tmdbFunction:\\s*true").matcher(js).find();
            if (on) tmdbFunctionUrl = fn != null ? fn : url != null ? url + "/functions/v1/tmdb" : null;
        } catch (IOException e) { Log.w(TAG, "app-config.js missing", e); }
    }
    private static String cfg(String js, String name) {
        Matcher m = Pattern.compile(name + ":\\s*\"([^\"]*)\"").matcher(js);
        return m.find() ? m.group(1) : null;
    }

    private void index(String dir) {
        try {
            String[] list = assets.list(dir);
            if (list == null) return;
            for (String f : list) {
                String p = dir + "/" + f;
                String[] sub = assets.list(p);
                if (sub != null && sub.length > 0) index(p); else files.add(p.substring("site/".length()));
            }
        } catch (IOException e) { Log.w(TAG, "asset index failed", e); }
    }

    static boolean isOrigin(Uri u) {
        return u != null && "https".equals(u.getScheme()) && (HOST.equals(u.getHost()) || ("www." + HOST).equals(u.getHost()));
    }

    /** Ad and pop-under networks: requests to them (from any frame, including embedded players) get an empty answer. */
    private static final String[] AD_HOSTS = {
            "doubleclick.net", "googlesyndication.com", "googleadservices.com", "adservice.google.com", "google-analytics.com",
            "popads.net", "popcash.net", "propellerads.com", "propellerclick.com", "adsterra.com", "adsterratools.com", "a-ads.com",
            "exoclick.com", "exosrv.com", "juicyads.com", "trafficjunky.net", "trafficfactory.biz", "onclickads.net", "onclkds.com",
            "adcash.com", "hilltopads.net", "mgid.com", "taboola.com", "outbrain.com", "revcontent.com", "bidgear.com", "monetag.com",
            "pubfuture.com", "clickadu.com", "realsrv.com", "highperformanceformat.com", "profitablecpmrate.com", "effectivegatecpm.com",
            "dolohen.com", "acint.net", "crwdcntrl.net", "adnxs.com", "rubiconproject.com", "pubmatic.com", "criteo.com", "amazon-adsystem.com", "tsyndicate.com", "ad-maven.com", "trafficstars.com", "adspyglass.com", "clickaine.com", "adreactor.com"};
    static final AtomicLong adsBlocked = new AtomicLong();
    static boolean isAd(Uri u) {
        String h = u == null || u.getHost() == null ? "" : u.getHost().toLowerCase(Locale.ROOT);
        for (String a : AD_HOSTS) if (h.equals(a) || h.endsWith("." + a)) return true;
        return false;
    }

    /** Internal API dispatch used by LanCastBridge to proxy relayed HLS/segments/subtitles to Smart TVs on Wi-Fi. */
    WebResourceResponse handleInternal(Uri u, Map<String, String> reqHeaders) {
        if (!isOrigin(u)) return null;
        String path = u.getPath() == null || u.getPath().isEmpty() ? "/" : u.getPath();
        try {
            if (path.startsWith("/api/")) return api(path, u, "GET", reqHeaders);
            return null;
        } catch (Exception e) {
            Log.w(TAG, "internal cast origin error for " + path, e);
            return null;
        }
    }

    /** Returns a response for every request to the app origin, or null for other hosts (normal network). */
    WebResourceResponse handle(WebResourceRequest req) {
        Uri u = req.getUrl();
        if (isAd(u)) { adsBlocked.incrementAndGet(); return bytes(204, "text/plain", new byte[0]); }
        // posters once linked to ani.pm's cover service (also saved in libraries and history): answered from AniList here
        if ("ani.pm".equals(u.getHost()) && "/api/anime/cover".equals(u.getPath())) { try { return cover(u); } catch (Exception e) { return json(502, "{\"error\":\"cover unavailable\"}"); } }
        if (!isOrigin(u)) return null;
        servedLocally.incrementAndGet();
        String path = u.getPath() == null || u.getPath().isEmpty() ? "/" : u.getPath();
        String method = req.getMethod() == null ? "GET" : req.getMethod().toUpperCase(Locale.ROOT);
        try {
            if (path.startsWith("/api/")) return api(path, u, method, req.getRequestHeaders());
            String file = path.equals("/") ? "index.html" : path.substring(1);
            if (file.endsWith("/")) file += "index.html";
            if (files.contains(file)) return asset(file);
            if (files.contains(file + "/index.html")) return asset(file + "/index.html");
            if (!req.isForMainFrame() && files.contains("legacy-sections.html")
                    && (path.equals("/library") || path.equals("/community") || path.startsWith("/community/t/") || path.equals("/leaderboard") || path.matches("/ani/[1-9][0-9]{0,9}"))) {
                return asset("legacy-sections.html");
            }
            if (path.startsWith("/ani/") && files.contains("captured-watch.html")) return asset("captured-watch.html");
            // The captured ani.pm pages are iframed by the app shell (captured-pages.js). Only subframes get the
            // SPA: a main-frame deep link still opens the app shell, which routes by hash.
            if (!req.isForMainFrame() && capturedPages.matcher(path).matches() && files.contains("captured-watch.html")) return asset("captured-watch.html");
            // deep links such as https://reotaku.com/anime/123 still open the app shell (the page routes by hash)
            if (req.isForMainFrame() || !file.contains(".")) return asset("index.html");
            return text(404, "text/plain", "not found");
        } catch (Exception e) {
            Log.w(TAG, "local origin error for " + path, e);
            return json(500, "{\"error\":\"local error\"}");
        }
    }

    /* ---------------- files ---------------- */
    private WebResourceResponse asset(String file) throws IOException {
        InputStream in = assets.open("site/" + file);
        WebResourceResponse r = new WebResourceResponse(mime(file), mime(file).startsWith("text/") || mime(file).contains("javascript") || mime(file).contains("json") ? "utf-8" : null, in);
        Map<String, String> h = new HashMap<>();
        boolean isBuildEntry = file.equals("index.html") || file.equals("tv/index.html") || file.equals("legacy.html") || file.equals("sw.js")
                || file.startsWith("captured-") || file.startsWith("legacy-sections")
                || file.startsWith("assets/AnimeTitle-") || file.startsWith("assets/AnimeDetails-") || file.startsWith("assets/home-overrides-") || file.startsWith("assets/index-");
        h.put("Cache-Control", isBuildEntry ? "no-cache" : "public, max-age=31536000, immutable");
        h.put("Access-Control-Allow-Origin", "*");
        h.put("X-Content-Type-Options", "nosniff");
        r.setResponseHeaders(h);
        return r;
    }

    static String mime(String f) {
        String e = f.contains(".") ? f.substring(f.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT) : "";
        switch (e) {
            case "html": return "text/html";
            case "js": case "mjs": return "text/javascript";
            case "wasm": return "application/wasm";
            case "css": return "text/css";
            case "json": return "application/json";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "gif": return "image/gif";
            case "svg": return "image/svg+xml";
            case "ico": return "image/x-icon";
            case "woff2": return "font/woff2";
            case "woff": return "font/woff";
            case "ttf": return "font/ttf";
            case "txt": return "text/plain";
            case "vtt": return "text/vtt";
            case "m3u8": return "application/vnd.apple.mpegurl";
            case "ts": return "video/mp2t";
            case "mp4": return "video/mp4";
            case "m4s": return "video/iso.segment";
            default: return "application/octet-stream";
        }
    }

    /* ---------------- /api ---------------- */
    /** ani.pm frontend routes that the app shell embeds (see web-shell/captured-pages.js). */
    private static final Pattern capturedPages = Pattern.compile("^/(?:anime|latest|library|community|search|manga|watchlist|developers|about|terms|privacy)(?:/.*)?$");
    private static final Pattern PAUSED = Pattern.compile("^/api/(?:chat(?:/|$)|vc(?:/|$)|voice(?:/|$)|wt(?:/|$)|presence$)");
    private static final Set<String> IMG_HOSTS = new HashSet<>(Arrays.asList("s4.anilist.co", "i.ytimg.com", "media.kitsu.app", "media.kitsu.io", "image.tmdb.org", "media.themoviedb.org", "img1.ak.RE:OTAKU.com", "cdn.myanimelist.net", "artworks.thetvdb.com", "images.metahub.space", "episodes.metahub.space", "reotaku.com", "reotaku.com"));

    private WebResourceResponse api(String p, Uri u, String method, Map<String, String> reqHeaders) throws Exception {
        if (PAUSED.matcher(p).find()) return json(503, "{\"error\":\"Chat and voice features are temporarily paused.\"}");
        if (!"GET".equals(method)) {
            if ("/api/es".equals(p)) return json(405, "{\"error\":\"use GET /api/es\"}");
            return json(404, "{\"error\":\"not found\"}"); // writes are answered by app-shell.js
        }
        switch (p) {
            case "/api/al": return anilist(u);
            case "/api/img": return image(u);
            case "/api/fillers": return fillers(u);
            case "/api/es": return translate(u);
            case "/api/pictures": return pictures(u);
            case "/api/eptitles": return epTitles(u);
            case "/api/mal": return malInfo(u);
            case "/api/mal/list": return malUserList(u);
            case "/api/mal/oauth/list": return malOAuthList(u, reqHeaders);
            case "/api/mal/oauth/update": return malOAuthUpdate(u, reqHeaders);
            case "/api/meta": return meta(u);
            case "/api/blangs": return json(200, "{\"audio\":[],\"subs\":[]}"); // Beta server is retired on the site
            // These need the TMDB key, which never ships in the APK: they go to the "tmdb" Supabase Edge Function
            // (same logic as the website server). Without it, the same answers the website gives without a key;
            // the page then falls back to AniList/Kitsu artwork.
            case "/api/art": return tmdbFunction("art", u, "{\"none\":true,\"reason\":\"no-key\"}");
            case "/api/ext-img": {
                // a page image for an installed source, fetched with that source's headers and only from its declared hosts
                ExtensionHost.Img im = ExtensionHost.image(extDir, u.getQueryParameter("id"), u.getQueryParameter("u"), u.getQueryParameter("h"));
                if (im == null) return json(404, "{\"error\":\"image unavailable\"}");
                WebResourceResponse r = new WebResourceResponse(im.type, null, new java.io.ByteArrayInputStream(im.body));
                Map<String, String> hh = new HashMap<>(); hh.put("Cache-Control", "private, max-age=86400"); hh.put("Access-Control-Allow-Origin", "*"); r.setResponseHeaders(hh);
                return r;
            }
            case "/api/stills": {
                WebResourceResponse stills = tmdbFunction("stills", u, "{\"stills\":{},\"reason\":\"no-key\"}");
                return "1".equals(u.getQueryParameter("episodeLang")) ? stills : oneLanguage(stills, u.getQueryParameter("lang"));
            }
            case "/api/gallery": return tmdbFunction("gallery", u, "{\"images\":[],\"posters\":[]}");
            case "/api/es-titles": return tmdbFunction("es-titles", u, "{\"titles\":{}}");
            // The captured ani.pm UI renders every poster/backdrop through this endpoint (it rewrites
            // absolute AniList and TMDB URLs to /api/anime/cover?u=...). Answer it from the on-device
            // image proxy so the captured pages are not just empty plates.
            case "/api/anime/cover": return cover(u);
            case "/api/health": return json(200, "{\"ok\":true,\"app\":true}");
            // storage upkeep for Ajustes → Almacenamiento and the automatic trim at launch
            case "/api/app/dns": {
                String en = u.getQueryParameter("enabled");
                if ("1".equals(en) || "true".equalsIgnoreCase(en)) ReotakuSources.setEnabled(true);
                else if ("0".equals(en) || "false".equalsIgnoreCase(en)) ReotakuSources.setEnabled(false);
                boolean test = "1".equals(u.getQueryParameter("test"));
                return appJson(ReotakuSources.statusJson(test));
            }
            case "/api/app/storage": return appJson("{\"cacheBytes\":" + dirSize(cacheDir) + ",\"memoryBytes\":" + memBytes() + "}");
            case "/api/app/clear-cache": return appJson("{\"freed\":" + clearCaches() + "}");
            case "/api/app/trim-cache": {
                long max = DISK_CACHE_CAP_BYTES;
                try { max = Math.max(16L * 1024 * 1024, Math.min(DISK_CACHE_CAP_BYTES, Long.parseLong(u.getQueryParameter("max") == null ? "" : u.getQueryParameter("max").split("\\.")[0]))); } catch (NumberFormatException ignored) {}
                long size = dirSize(cacheDir);
                return appJson("{\"cacheBytes\":" + size + ",\"freed\":" + (size > max ? clearCaches() : 0) + "}");
            }
            // Public catalogue metadata is cached on-device. These routes never resolve or proxy video streams.
            case "/api/media/search": return cinemeta("search", u);
            case "/api/media/catalog": return cinemeta("catalog", u);
            case "/api/media/meta": return cinemeta("meta", u);
            // Ani.pm metadata goes through the on-device disk cache; the destination host and paths are fixed/allow-listed.
            case "/api/ani": return aniPartner(u);
            case "/api/mobile/source": return MobileMedia.source(u);
            // Primary on-device source: REOTAKU (reotaku.com) with multi-audio, subtitles, and 4K variants.
            // reotaku_stream stays available as a selectable backup server / add-on when enabled.
            case "/api/source": return resolveSourceEndpoint(u);
            case "/api/hls": return webResponse(ReotakuSources.relay(u, reqHeaders));
            case "/api/altSrc/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/altSrc/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/altSrc/sub": return webResponse(ReotakuSources.subtitleRelay(u));
            case "/api/reotaku-media/browse": return webResponse(ReotakuSources.browse(u));
            case "/api/reotaku-media/search": return webResponse(ReotakuSources.searchAnime(u));
            case "/api/reotaku-media/movie": return webResponse(ReotakuSources.movieDetail(u));
            case "/api/reotaku-media/show": return webResponse(ReotakuSources.showDetail(u));
            case "/api/reotaku-media/play": return webResponse(ReotakuSources.play(u));
            case "/api/reotaku-media/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/reotaku-media/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/reotaku-media/subs": return webResponse(ReotakuSources.subtitleRelay(u));
            case "/api/reotaku-backup/wasm": return webResponse(ReotakuSources.wasm(u));
            case "/api/reotaku-backup/info": return webResponse(ReotakuSources.info(u));
            case "/api/reotaku-backup/servers": return webResponse(ReotakuSources.servers(u));
            case "/api/reotaku-backup/gate": return webResponse(ReotakuSources.gate(u));
            case "/api/reotaku-backup/open": return webResponse(ReotakuSources.open(u));
            case "/api/reotaku-backup/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/reotaku-backup/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/reotaku-backup/sub": return webResponse(ReotakuSources.subtitleRelay(u));
            case "/api/reotaku-hi/browse": return webResponse(ReotakuSources.browse(u));
            case "/api/reotaku-hi/search": return webResponse(ReotakuSources.search(u));
            case "/api/reotaku-hi/match": return webResponse(ReotakuSources.match(u));
            case "/api/reotaku-hi/episodes": return webResponse(ReotakuSources.episodes(u));
            case "/api/reotaku-hi/play": return webResponse(ReotakuSources.play(u));
            case "/api/reotaku-hi/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/reotaku-hi/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/reotaku-hi/subs": return webResponse(ReotakuSources.subtitleRelay(u));
            case "/api/reotaku-es/browse": return webResponse(ReotakuSources.browse(u));
            case "/api/reotaku-es/search": return webResponse(ReotakuSources.search(u));
            case "/api/reotaku-es/match": return webResponse(ReotakuSources.match(u));
            case "/api/reotaku-es/play": return webResponse(ReotakuSources.play(u));
            case "/api/reotaku-es/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/reotaku-es/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/reotaku-audio/match": return webResponse(ReotakuSources.match(u));
            case "/api/reotaku-audio/play": return webResponse(ReotakuSources.play(u));
            case "/api/reotaku-audio/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/reotaku-audio/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/reotaku-audio/sync": return webResponse(AudioSyncAligner.sync(u));
            case "/api/reotaku-pt/search": return webResponse(ReotakuSources.search(u));
            case "/api/reotaku-pt/match": return webResponse(ReotakuSources.match(u));
            case "/api/reotaku-pt/play": return webResponse(ReotakuSources.play(u));
            case "/api/reotaku-pt/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/reotaku-pt/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/reotaku-private/browse": return webResponse(ReotakuSources.browse(u));
            case "/api/reotaku-private/search": return webResponse(ReotakuSources.search(u));
            case "/api/reotaku-private/anime": return webResponse(ReotakuSources.anime(u));
            case "/api/reotaku-private/play": return webResponse(ReotakuSources.play(u));
            case "/api/reotaku-private/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/reotaku-private/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/reotaku-private/subs": return webResponse(ReotakuSources.subtitleRelay(u));
            case "/api/reotaku-private/img": return webResponse(ReotakuSources.imageRelay(u));
            case "/api/reotaku-series/browse": return webResponse(ReotakuSources.browse(u));
            case "/api/reotaku-series/detail": return webResponse(ReotakuSources.detail(u));
            case "/api/reotaku-series/play": return webResponse(ReotakuSources.play(u));
            case "/api/reotaku-series/hls": return webResponse(ReotakuSources.hlsRelay(u));
            case "/api/reotaku-series/seg": return webResponse(ReotakuSources.segmentRelay(u, reqHeaders));
            case "/api/reotaku-series/sub": return webResponse(ReotakuSources.subtitleRelay(u));
            case "/api/reotaku-series/img": return webResponse(ReotakuSources.imageRelay(u));
            case "/api/subs/search": return ReotakuSources.subsSearch(u);
            case "/api/subs/file": return ReotakuSources.subsFile(u);
            case "/api/lab/source": return ReotakuSources.labSource(u);
            case "/api/lab/relay": return ReotakuSources.labRelay(u);
            default: return json(404, "{\"error\":\"not found\"}");
        }
    }

    /**
     * Cinemeta is used for movie/series catalogue metadata only. Video playback is deliberately not proxied here:
     * media playback must come from an owner-controlled or otherwise authorized HLS endpoint.
     */
    private WebResourceResponse cinemeta(String op, Uri u) {
        String kind = u.getQueryParameter("kind");
        if (!"movie".equals(kind) && !"series".equals(kind))
            return json(400, "{\"error\":\"kind must be movie or series\"}");
        String url, key;
        long ttl;
        String id = "";
        if ("search".equals(op)) {
            String q = u.getQueryParameter("q");
            q = q == null ? "" : q.trim();
            if (q.length() < 2 || q.length() > 120) return json(400, "{\"error\":\"query must be 2-120 characters\"}");
            url = "https://v3-cinemeta.strem.io/catalog/" + kind + "/top/search=" + Uri.encode(q) + ".json";
            key = "cinemeta:search:" + kind + ":" + q.toLowerCase(Locale.ROOT);
            ttl = 3L * 60 * 60 * 1000;
        } else if ("catalog".equals(op)) {
            int skip = 0;
            try { skip = Integer.parseInt(u.getQueryParameter("skip") == null ? "0" : u.getQueryParameter("skip")); }
            catch (NumberFormatException ignored) { return json(400, "{\"error\":\"invalid catalogue page\"}"); }
            if (skip < 0 || skip > 5000 || skip % 50 != 0) return json(400, "{\"error\":\"skip must be a multiple of 50\"}");
            url = "https://cinemeta-catalogs.strem.io/top/catalog/" + kind + "/top/skip=" + skip + ".json";
            key = "cinemeta:catalog:" + kind + ":" + skip;
            ttl = 60L * 60 * 1000;
        } else if ("meta".equals(op)) {
            id = u.getQueryParameter("id");
            if (id == null || !id.matches("tt[0-9]{5,12}")) return json(400, "{\"error\":\"invalid IMDb id\"}");
            url = "https://v3-cinemeta.strem.io/meta/" + kind + "/" + id + ".json";
            key = "cinemeta:meta:" + kind + ":" + id;
            ttl = 7L * 24 * 60 * 60 * 1000;
        } else {
            return json(404, "{\"error\":\"not found\"}");
        }
        try {
            final String target = url, expectedId = id, operation = op;
            Catalogue.Answer answer = Catalogue.answer(key, ttl, true, "cinemeta", 250, 15000, () -> {
                Http r = http(target, "GET", null, null, 12000);
                if (r.status != 200) throw new IOException("Cinemeta HTTP " + r.status);
                JSONObject body = new JSONObject(new String(r.body, StandardCharsets.UTF_8));
                if ("meta".equals(operation)) {
                    JSONObject meta = body.optJSONObject("meta");
                    if (meta == null || !expectedId.equals(meta.optString("id"))) throw new IOException("Cinemeta metadata identity mismatch");
                } else if (body.optJSONArray("metas") == null) {
                    throw new IOException("Cinemeta catalogue response is malformed");
                }
                return r.body;
            });
            return bytes(200, "application/json", answer.body);
        } catch (Exception e) {
            Log.w(TAG, "Cinemeta " + op + " unavailable", e);
            return json(503, "{\"error\":\"media metadata temporarily unavailable\"}");
        }
    }

    /**
     * Narrow read-only proxy for the existing Ani.pm partner API. It pins the host, allows only catalogue/detail
     * paths and known query keys, forces adult=0, rate-limits, and stores stale metadata for offline browsing.
     */
    private WebResourceResponse aniPartner(Uri u) {
        String path = u.getQueryParameter("path");
        if (path == null || path.length() < 2 || path.length() > 2048 || !path.startsWith("/")
                || path.contains("://") || path.contains("..") || path.contains("\\") || path.contains("#"))
            return json(400, "{\"error\":\"invalid Ani.pm path\"}");
        Uri parsed = Uri.parse("https://ani.pm" + path);
        if (!"ani.pm".equals(parsed.getHost())) return json(400, "{\"error\":\"invalid Ani.pm host\"}");
        String route = parsed.getPath() == null ? "" : parsed.getPath();
        boolean allowedPath = route.matches("^/(?:top|recent|titles|lookup|schedule)$")
                || route.matches("^/(?:series|titles)/[0-9]{1,12}$");
        if (!allowedPath) return json(403, "{\"error\":\"Ani.pm route not allowed\"}");
        Set<String> allowedQuery = new HashSet<>(Arrays.asList("range", "limit", "page", "genre", "format", "adult",
                "q", "anilist", "mal", "ids", "year", "season", "sort", "status"));
        for (String name : parsed.getQueryParameterNames()) {
            if (!allowedQuery.contains(name)) return json(400, "{\"error\":\"Ani.pm query key not allowed\"}");
            for (String value : parsed.getQueryParameters(name)) if (value != null && value.length() > 500)
                return json(400, "{\"error\":\"Ani.pm query value too long\"}");
        }
        Uri.Builder builder = parsed.buildUpon().clearQuery();
        for (String name : parsed.getQueryParameterNames()) {
            if ("adult".equals(name)) continue;
            for (String value : parsed.getQueryParameters(name)) builder.appendQueryParameter(name, value);
        }
        builder.appendQueryParameter("adult", "0");
        final String target = builder.build().toString();
        long ttl = route.startsWith("/series/") || route.matches("^/titles/[0-9]+$") ? 24L * 60 * 60 * 1000
                : route.equals("/schedule") ? 15L * 60 * 1000
                : route.equals("/recent") ? 5L * 60 * 1000
                : route.equals("/top") ? 60L * 60 * 1000 : 2L * 60 * 60 * 1000;
        try {
            Catalogue.Answer answer = Catalogue.answer("anipm:" + target, ttl, true, "anipm", 180, 15000, () -> {
                Http r = http(target, "GET", null, null, 12000);
                if (r.rateRemaining >= 0 || r.retryAfterMs > 0) Catalogue.reportRateLimit("anipm", r.rateRemaining, r.retryAfterMs);
                if (r.status == 429) { Catalogue.pause("anipm", r.retryAfterMs > 0 ? r.retryAfterMs : 6000); throw new IOException("Ani.pm rate limited"); }
                if (r.status != 200) throw new IOException("Ani.pm HTTP " + r.status);
                return r.body;
            });
            WebResourceResponse res = bytes(200, "application/json", answer.body);
            Map<String, String> hh = new HashMap<>(res.getResponseHeaders());
            hh.put("Cache-Control", "private, max-age=300");
            res.setResponseHeaders(hh);
            return res;
        } catch (Exception e) {
            Log.w(TAG, "Ani.pm metadata unavailable", e);
            return json(503, "{\"error\":\"anime metadata temporarily unavailable\"}");
        }
    }

    private static final java.util.concurrent.ExecutorService SOURCE_POOL =
            java.util.concurrent.Executors.newFixedThreadPool(9, r -> {
                Thread t = new Thread(r, "ReotakuSourceRace");
                t.setDaemon(true);
                return t;
            });
    private static final java.util.concurrent.ExecutorService TRANSLATE_POOL =
            java.util.concurrent.Executors.newFixedThreadPool(4, r -> {
                Thread t = new Thread(r, "ReotakuTranslate");
                t.setDaemon(true);
                return t;
            });

    private static final class SourceSnap {
        final int status;
        final String mime;
        final byte[] body;
        final long at;
        final long ttlMs;
        SourceSnap(int status, String mime, byte[] body, long ttlMs) {
            this.status = status; this.mime = mime; this.body = body;
            this.at = System.currentTimeMillis(); this.ttlMs = ttlMs;
        }
        boolean fresh() { return System.currentTimeMillis() - at < ttlMs; }
        WebResourceResponse toWeb() { return bytes(status, mime, body); }
    }

    private static final Map<String, SourceSnap> SOURCE_NEG_CACHE = java.util.Collections.synchronizedMap(
            new LinkedHashMap<String, SourceSnap>(64, .75f, true) {
                @Override protected boolean removeEldestEntry(Map.Entry<String, SourceSnap> e) { return size() > 180; }
            });
    private static final java.util.concurrent.ConcurrentHashMap<String, java.util.concurrent.CompletableFuture<SourceSnap>> SOURCE_INFLIGHT =
            new java.util.concurrent.ConcurrentHashMap<>();

    private static SourceSnap snapFrom(ReotakuSources.Response r, long ttlMs) {
        if (r == null) return null;
        try {
            byte[] data = readAll(r.body);
            return new SourceSnap(r.status, r.mimeType != null ? r.mimeType : "application/json", data, ttlMs);
        } catch (Exception e) {
            return null;
        }
    }

    private static boolean hasEnglishAudioTrack(byte[] jsonBody) {
        if (jsonBody == null || jsonBody.length == 0) return false;
        try {
            org.json.JSONObject root = new org.json.JSONObject(new String(jsonBody, StandardCharsets.UTF_8));
            org.json.JSONObject src = root.optJSONObject("source");
            if (src == null) src = root;
            String al = src.optString("audioLang", "").toLowerCase(java.util.Locale.ROOT).trim();
            if (al.equals("en") || al.startsWith("en-") || al.startsWith("en_") || al.equals("eng") || al.contains("english")) {
                return true;
            }
            org.json.JSONArray tracks = src.optJSONArray("audioTracks");
            if (tracks != null) {
                for (int i = 0; i < tracks.length(); i++) {
                    org.json.JSONObject tr = tracks.optJSONObject(i);
                    if (tr == null) continue;
                    String tl = tr.optString("lang", "").toLowerCase(java.util.Locale.ROOT).trim();
                    String tn = (tr.optString("name", "") + " " + tr.optString("label", "")).toLowerCase(java.util.Locale.ROOT);
                    if (tl.equals("en") || tl.startsWith("en-") || tl.startsWith("en_") || tl.equals("eng") || tn.contains("english") || tn.contains("ingl")) {
                        return true;
                    }
                }
            }
        } catch (Exception ignored) {}
        return false;
    }

    private WebResourceResponse resolveSourceEndpoint(Uri u) {
        String provider = u.getQueryParameter("provider");
        boolean allowBackup = !"0".equals(u.getQueryParameter("backup"));
        if ("reotaku_stream".equals(provider)) return webResponse(ReotakuSources.source(u));
        if ("reotaku_alt".equals(provider)) {
            ReotakuSources.Response k = ReotakuSources.sourceForAnime(u);
            return k != null ? webResponse(k) : json(404, "{\"error\":\"no stream on reotaku_alt\",\"code\":\"SOURCE_UNAVAILABLE\",\"available\":false,\"notAired\":false}");
        }
        if ("esdub".equals(provider)) {
            ReotakuSources.Response es = ReotakuSources.sourceForAnime(u);
            return es != null ? webResponse(es) : json(404, "{\"error\":\"no Spanish dub stream\",\"code\":\"SOURCE_UNAVAILABLE\",\"available\":false,\"notAired\":false}");
        }
        if ("brdub".equals(provider)) {
            ReotakuSources.Response br = ReotakuSources.sourceForAnime(u);
            return br != null ? webResponse(br) : json(404, "{\"error\":\"no Brazilian Portuguese dub stream\",\"code\":\"SOURCE_UNAVAILABLE\",\"available\":false,\"notAired\":false}");
        }

        String rawAl = u.getQueryParameter("anilist");
        String rawEp = u.getQueryParameter("episode");
        if (rawEp == null) rawEp = u.getQueryParameter("ep");
        String lang = u.getQueryParameter("lang");
        if (lang == null || lang.isEmpty()) lang = "sub";
        boolean wantDub = "dub".equalsIgnoreCase(lang);

        // Fast 0ms hit if REOTAKU already cached this episode (for lang=dub, require an actual English audio track so dub viewers aren't stuck on Japanese/French-only REOTAKU streams)
        ReotakuSources.Response fastHit = ReotakuSources.cachedSourceForAnime(u);
        if (fastHit != null && fastHit.status >= 200 && fastHit.status < 300) {
            if (!wantDub) return webResponse(fastHit);
            SourceSnap fastSnap = snapFrom(fastHit, 0L);
            if (fastSnap != null && hasEnglishAudioTrack(fastSnap.body)) return fastSnap.toWeb();
        }
        boolean refresh = "1".equals(u.getQueryParameter("refresh"));
        String key = rawAl + ":" + rawEp + ":" + lang + ":" + (allowBackup ? "1" : "0");

        if (!refresh) {
            SourceSnap neg = SOURCE_NEG_CACHE.get(key);
            if (neg != null && neg.fresh()) return neg.toWeb();
        }

        java.util.concurrent.CompletableFuture<SourceSnap> existing = refresh ? null : SOURCE_INFLIGHT.get(key);
        if (existing != null) {
            try {
                SourceSnap s = existing.get(9_500, TimeUnit.MILLISECONDS);
                if (s != null) return s.toWeb();
            } catch (Exception ignored) {}
        }

        java.util.concurrent.CompletableFuture<SourceSnap> mine = new java.util.concurrent.CompletableFuture<>();
        if (!refresh) {
            java.util.concurrent.CompletableFuture<SourceSnap> prev = SOURCE_INFLIGHT.putIfAbsent(key, mine);
            if (prev != null) {
                try {
                    SourceSnap s = prev.get(9_500, TimeUnit.MILLISECONDS);
                    if (s != null) return s.toWeb();
                } catch (Exception ignored) {}
            }
        }

        SourceSnap result = null;
        try {
            // Fast un-aired check via AniList (catches NOT_YET_RELEASED like Alya T2 in ~250ms)
            int alId = 0, epNum = 1;
            try { if (rawAl != null && rawAl.matches("[1-9]\\d{0,9}")) alId = Integer.parseInt(rawAl); } catch (Exception ignored) {}
            try { if (rawEp != null && rawEp.matches("\\d{1,4}")) epNum = Math.max(1, Integer.parseInt(rawEp)); } catch (Exception ignored) {}
            if (alId > 0) {
                String notAired = ReotakuSources.checkNotAiredJson(alId, epNum);
                if (notAired != null) {
                    result = new SourceSnap(404, "application/json", notAired.getBytes(StandardCharsets.UTF_8), 10L * 60_000L);
                    SOURCE_NEG_CACHE.put(key, result);
                    return result.toWeb();
                }
            }

            if (!allowBackup) {
                ReotakuSources.Response primary = ReotakuSources.sourceForAnime(u);
                if (primary != null && primary.status >= 200 && primary.status < 300) {
                    result = snapFrom(primary, 0L);
                    if (result != null) return result.toWeb();
                }
                result = new SourceSnap(404, "application/json",
                        "{\"error\":\"no stream found on primary source\",\"code\":\"SOURCE_UNAVAILABLE\",\"available\":false,\"notAired\":false}".getBytes(StandardCharsets.UTF_8),
                        90_000L);
                SOURCE_NEG_CACHE.put(key, result);
                return result.toWeb();
            }

            // REOTAKU-preferred parallel race using Future<SourceSnap> via SOURCE_POOL.submit so cancel(true) actually interrupts losing workers.
            long raceDeadline = System.currentTimeMillis() + 8_500;
            java.util.concurrent.Future<SourceSnap> fCatalog = SOURCE_POOL.submit(() -> {
                ReotakuSources.Response r = ReotakuSources.sourceForAnime(u);
                return r != null ? snapFrom(r, 0L) : null;
            });
            java.util.concurrent.Future<SourceSnap> freotaku_stream = SOURCE_POOL.submit(() -> {
                ReotakuSources.Response r = ReotakuSources.source(u);
                return (r != null && r.status >= 200 && r.status < 300) ? snapFrom(r, 0L) : null;
            });
            java.util.concurrent.Future<SourceSnap> fAlt = SOURCE_POOL.submit(() -> {
                ReotakuSources.Response r = ReotakuSources.sourceForAnime(u);
                return (r != null && r.status >= 200 && r.status < 300) ? snapFrom(r, 0L) : null;
            });

            // Give REOTAKU first priority up to 5.5s so multi-audio REOTAKU streams win reliably on cold start.
            // When lang=dub is requested, ONLY accept REOTAKU immediately if it actually carries an English audio track;
            // otherwise hold it as catalogFallback and let reotaku_stream/reotaku_alt deliver the real English Dub!
            SourceSnap catalogFallback = null;
            try {
                SourceSnap catalogSnap = fCatalog.get(5_500, TimeUnit.MILLISECONDS);
                if (catalogSnap != null && catalogSnap.status >= 200 && catalogSnap.status < 300) {
                    if (!wantDub || hasEnglishAudioTrack(catalogSnap.body)) {
                        result = catalogSnap;
                    } else {
                        catalogFallback = catalogSnap;
                    }
                } else if (catalogSnap != null && catalogSnap.status == 404 && new String(catalogSnap.body, StandardCharsets.UTF_8).contains("NOT_AIRED")) {
                    result = new SourceSnap(404, "application/json", catalogSnap.body, 10L * 60_000L);
                    SOURCE_NEG_CACHE.put(key, result);
                }
            } catch (Exception ignored) {}

            // If REOTAKU didn't return a matching stream, pick the first successful winner among reotaku_stream/reotaku_alt
            if (result == null) {
                if (freotaku_stream.isDone()) {
                    try { SourceSnap s = freotaku_stream.get(10, TimeUnit.MILLISECONDS); if (s != null && s.status >= 200 && s.status < 300) result = s; } catch (Exception ignored) {}
                }
                if (result == null && fAlt.isDone()) {
                    try { SourceSnap s = fAlt.get(10, TimeUnit.MILLISECONDS); if (s != null && s.status >= 200 && s.status < 300) result = s; } catch (Exception ignored) {}
                }
            }

            if (result == null) {
                // Wait in short steps until any valid source returns 200 or all 3 finish or 8.5s elapses
                while (System.currentTimeMillis() < raceDeadline) {
                    if (fCatalog.isDone() && catalogFallback == null) {
                        try {
                            SourceSnap s = fCatalog.get(10, TimeUnit.MILLISECONDS);
                            if (s != null && s.status >= 200 && s.status < 300) {
                                if (!wantDub || hasEnglishAudioTrack(s.body)) { result = s; break; }
                                else catalogFallback = s;
                            }
                        } catch (Exception ignored) {}
                    }
                    if (freotaku_stream.isDone()) {
                        try { SourceSnap s = freotaku_stream.get(10, TimeUnit.MILLISECONDS); if (s != null && s.status >= 200 && s.status < 300) { result = s; break; } } catch (Exception ignored) {}
                    }
                    if (fAlt.isDone()) {
                        try { SourceSnap s = fAlt.get(10, TimeUnit.MILLISECONDS); if (s != null && s.status >= 200 && s.status < 300) { result = s; break; } } catch (Exception ignored) {}
                    }
                    if (fCatalog.isDone() && freotaku_stream.isDone() && fAlt.isDone()) break;
                    try { Thread.sleep(60); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); break; }
                }
            }
            if (result == null && catalogFallback != null) {
                result = catalogFallback;
            }

            fCatalog.cancel(true);
            freotaku_stream.cancel(true);
            fAlt.cancel(true);

            if (result != null) return result.toWeb();

            result = new SourceSnap(404, "application/json",
                    "{\"error\":\"no stream found across all sources\",\"code\":\"SOURCE_UNAVAILABLE\",\"available\":false,\"notAired\":false}".getBytes(StandardCharsets.UTF_8),
                    90_000L);
            SOURCE_NEG_CACHE.put(key, result);
            return result.toWeb();
        } finally {
            if (result == null) {
                result = new SourceSnap(404, "application/json",
                        "{\"error\":\"no stream found across all sources\",\"code\":\"SOURCE_UNAVAILABLE\",\"available\":false,\"notAired\":false}".getBytes(StandardCharsets.UTF_8),
                        30_000L);
            }
            mine.complete(result);
            SOURCE_INFLIGHT.remove(key, mine);
        }
    }

    private static WebResourceResponse webResponse(ReotakuSources.Response stream) {
        return new WebResourceResponse(stream.mimeType, stream.encoding, stream.status,
                stream.reason, stream.headers, stream.body);
    }

    /**
     * One language per screen: episode titles and summaries that came back in another language than the one asked
     * for are removed (the apps then use English titles from ani.zip or "Episode N"), so English never shows Spanish.
     */
    private WebResourceResponse oneLanguage(WebResourceResponse r, String want) {
        if (r == null || want == null || !want.matches("[a-z]{2}") || r.getStatusCode() != 200) return r;
        try {
            byte[] body = readAll(r.getData());
            org.json.JSONObject j = new org.json.JSONObject(new String(body, StandardCharsets.UTF_8));
            org.json.JSONObject st = j.optJSONObject("stills");
            String top = j.optString("lang", "");
            if (st != null) for (java.util.Iterator<String> it = st.keys(); it.hasNext(); ) {
                org.json.JSONObject e = st.optJSONObject(it.next()); if (e == null) continue;
                String l = e.optString("lang", top);
                // titles stay in one language; a summary in its original language beats no summary (owner, 2 Dec) and keeps its "lang" so pages can rank it below one in the app language
                if (!l.isEmpty() && !l.startsWith(want)) { e.remove("title"); if (!e.has("syn") || e.isNull("syn")) e.remove("lang"); }
            }
            return bytes(200, "application/json", j.toString().getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) { return r; }
    }

    private static final Map<String, Long> TMDB_MISS_CACHE = java.util.Collections.synchronizedMap(
            new LinkedHashMap<String, Long>(64, .75f, true) {
                @Override protected boolean removeEldestEntry(Map.Entry<String, Long> e) { return size() > 240; }
            });

    private WebResourceResponse tmdbFunction(String route, Uri u, String fallback) {
        if (tmdbFunctionUrl == null) return json(200, fallback);
        String q = u.getEncodedQuery() == null ? "" : u.getEncodedQuery();
        String target = tmdbFunctionUrl + "/" + route + (q.isEmpty() ? "" : "?" + q);
        String key = "tmdb:" + route + "?" + q;
        Cached c = hit(key, 12 * 3600_000L);
        if (c != null) return cachedJson(c.body, 86400);
        Long missAt = TMDB_MISS_CACHE.get(key);
        if (missAt != null && System.currentTimeMillis() - missAt < 5 * 60_000L) return json(200, fallback);
        try {
            // Kept on-device up to 72h for art/gallery/es-titles (24h stills); stale copies answer at 0ms and refresh silently.
            long diskTtl = route.equals("stills") ? 24 * 3600_000L : 72 * 3600_000L;
            Catalogue.Answer a = Catalogue.answer(key, diskTtl, true, "tmdb", 80, 12000, () -> {
                HttpURLConnection con = open(target, "GET", 15000);
                con.setRequestProperty("apikey", supabaseKey);           // publishable key, apikey header only
                int st = con.getResponseCode();
                long retryMs = parseRetryAfterMs(con.getHeaderField("Retry-After"));
                int rem = parseIntHeader(con.getHeaderField("X-RateLimit-Remaining"));
                if (rem >= 0 || retryMs > 0) Catalogue.reportRateLimit("tmdb", rem, retryMs);
                InputStream in = st >= 400 ? con.getErrorStream() : con.getInputStream();
                byte[] body = in == null ? new byte[0] : readAll(in);
                con.disconnect();
                if (st == 429) { Catalogue.pause("tmdb", retryMs > 0 ? retryMs : 5000); throw new IOException("tmdb 429"); }
                String text = new String(body, StandardCharsets.UTF_8);
                // answers given without a key ("reason") are never kept permanently, only short-cached to stop retry storms
                if (st != 200 || text.contains("\"reason\"") || text.contains("\"none\":true")) {
                    if (text.contains("\"none\":true")) TMDB_MISS_CACHE.put(key, System.currentTimeMillis());
                    throw new NoAnswer(st == 200 || st == 400 ? st : 0, body);
                }
                return body;
            });
            put(key, a.body, "application/json");
            return cachedJson(a.body, 86400);
        } catch (NoAnswer e) {
            return e.status == 0 ? json(200, fallback) : bytes(e.status, "application/json", e.body);
        } catch (Exception e) {
            Log.w(TAG, "tmdb function " + route + ": " + e.getMessage());
            return json(200, fallback);                                // offline or function down: same as no key
        }
    }
    private static WebResourceResponse cachedJson(byte[] body, int maxAgeSec) {
        WebResourceResponse r = bytes(200, "application/json", body);
        Map<String, String> h = new HashMap<>(r.getResponseHeaders());
        h.put("Cache-Control", "private, max-age=" + maxAgeSec);
        r.setResponseHeaders(h);
        return r;
    }
    private static final class NoAnswer extends IOException { final int status; final byte[] body; NoAnswer(int s, byte[] b) { super("no answer " + s); status = s; body = b; } }

    /** Second sources (Kitsu, MyAnimeList through Jikan): read only, kept on the device. */
    private static final Pattern META = Pattern.compile("^https://(?:kitsu\\.io/api/edge/(?:mappings|anime|castings)|api\\.jikan\\.moe/v4/anime/\\d+|api\\.ani\\.zip/mappings|api\\.aniskip\\.com/v2/skip-times/\\d+/\\d+)(?:[/?].*)?$");
    private WebResourceResponse meta(Uri u) {
        String t = u.getQueryParameter("u");
        if (t == null || t.length() > 900 || !META.matcher(t).find()) return json(400, "{\"error\":\"not allowed\"}");
        boolean jikan = t.contains("api.jikan.moe");
        try {
            Catalogue.Answer a = Catalogue.answer("meta:" + t, t.contains("ani.zip") ? 3 * 3600_000L : 24 * 3600_000L, "1".equals(u.getQueryParameter("quick")), t.contains("ani.zip") ? "zip" : jikan ? "jikan" : "kitsu", jikan ? 420 : 100, 12000, () -> {
                Http r = http(t, "GET", null, null, 9000);
                if (r.status == 429) { Catalogue.pause(jikan ? "jikan" : "kitsu", 2500); throw new IOException("busy"); }
                if (r.status == 404) return "{\"data\":[]}".getBytes(StandardCharsets.UTF_8);
                if (r.status != 200) throw new IOException("upstream " + r.status);
                return r.body;
            });
            return bytes(200, "application/json", a.body);
        } catch (Exception e) { return json(503, "{\"error\":\"busy\"}"); }
    }

    // AniList with normalized cache key, RAM+disk SWR, in-flight dedup, and dynamic X-RateLimit-Remaining / Retry-After pacing
    private WebResourceResponse anilist(Uri u) throws Exception {
        String q = u.getQueryParameter("q"), vars = u.getQueryParameter("v");
        if (q == null || q.isEmpty() || q.length() > 9000 || Pattern.compile("mutation|Viewer|MediaListCollection", Pattern.CASE_INSENSITIVE).matcher(q).find())
            return json(400, "{\"error\":\"bad query\"}");
        String normQ = q.replaceAll("\\s+", " ").trim();
        String normV = vars == null ? "" : vars.trim();
        String key = "al:" + normQ + "|" + normV;
        boolean isDetail = normQ.contains("Media(") || normQ.contains("id_in:");
        long diskTtl = isDetail ? 24 * 3600_000L : 6 * 3600_000L;
        Cached c = hit(key, isDetail ? 6 * 3600_000L : 3600_000L);
        if (c != null) return cachedJson(c.body, isDetail ? 3600 : 600);
        try {
            Catalogue.Answer a = Catalogue.answer(key, diskTtl, true, "anilist", 180, 14000, () -> {
                JSONObject body = new JSONObject().put("query", q).put("variables", new JSONObject(normV.isEmpty() ? "{}" : normV));
                Http r = http("https://graphql.anilist.co", "POST", body.toString().getBytes(StandardCharsets.UTF_8), "application/json", 10000);
                if (r.rateRemaining >= 0 || r.retryAfterMs > 0) Catalogue.reportRateLimit("anilist", r.rateRemaining, r.retryAfterMs);
                if (r.status == 429) { Catalogue.pause("anilist", r.retryAfterMs > 0 ? r.retryAfterMs : 6000); throw new IOException("busy"); }
                if (r.status != 200) throw new NoAnswer(r.status, r.body);
                return r.body;
            });
            put(key, a.body, "application/json");
            return cachedJson(a.body, isDetail ? 3600 : 600);
        } catch (NoAnswer e) { return bytes(502, "application/json", e.body); }
        catch (Exception e) { return json(503, "{\"error\":\"AniList is busy, try again shortly\"}"); }
    }

    /** Covers, backdrops and logos for the captured ani.pm UI. */
    private static final Map<String, String> COVERS = new java.util.LinkedHashMap<String, String>(64, .75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<String, String> e) { return size() > 3000; }
    };

    private WebResourceResponse cover(Uri u) throws Exception {
        String source = u.getQueryParameter("u");
        if (source != null && !source.isEmpty()) {
            Uri src = Uri.parse(source);
            if (!"https".equals(src.getScheme()) || src.getHost() == null || !IMG_HOSTS.contains(src.getHost())) {
                return json(403, "{\"error\":\"host not allowed\"}");
            }
            return image(Uri.parse(ORIGIN + "/api/img?u=" + URLEncoder.encode(source, "UTF-8")));
        }
        String anilist = u.getQueryParameter("anilistId");
        if (anilist != null && anilist.matches("\\d{1,9}")) {
            // AniList's own cover, looked up in batches (one request for every poster on screen, so a grid never hits
            // AniList's rate limit) and remembered on disk across restarts
            String url = coverUrl(anilist);
            if (url != null && !url.isEmpty()) return image(Uri.parse(ORIGIN + "/api/img?u=" + URLEncoder.encode(url, "UTF-8")));
        }
        // AniList busy (its rate limit is shared with the rest of the app) or no AniList id: ani.pm's own cover, heavier
        // but always there, so a poster never stays blank
        if ("ani.pm".equals(u.getHost()) && (anilist != null || u.getQueryParameter("malId") != null)) {
            Uri.Builder b = Uri.parse("https://ani.pm/api/anime/cover").buildUpon();
            if (anilist != null) b.appendQueryParameter("anilistId", anilist);
            if (u.getQueryParameter("malId") != null) b.appendQueryParameter("malId", u.getQueryParameter("malId"));
            HttpURLConnection c = open(b.build().toString(), "GET", 15000);
            c.setUseCaches(true);
            String type = c.getResponseCode() == 200 && c.getContentType() != null ? c.getContentType() : "";
            if (!type.startsWith("image/")) { c.disconnect(); return json(502, "{\"error\":\"cover unavailable\"}"); }
            WebResourceResponse r = new WebResourceResponse(type.split(";")[0], null, c.getInputStream());
            Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "public, max-age=604800"); h.put("Access-Control-Allow-Origin", "*");
            r.setResponseHeaders(h);
            return r;
        }
        return json(404, "{\"error\":\"not found\"}");
    }

    private static final Map<String, java.util.concurrent.CountDownLatch> COVER_WAIT = new HashMap<>();
    private static final java.util.LinkedHashSet<String> COVER_QUEUE = new java.util.LinkedHashSet<>();
    private static boolean coverBatchRunning, coversLoaded;
    private static volatile long coverCooldownUntil;
    private java.io.File coverFile() { return new java.io.File(cacheDir, "anilist-covers.json"); }

    private static String readFileText(java.io.File f) throws IOException {
        try (InputStream in = new java.io.FileInputStream(f)) { ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[8192]; int n; while ((n = in.read(buf)) > 0) b.write(buf, 0, n); return b.toString("UTF-8"); }
    }
    private String coverUrl(String id) throws InterruptedException {
        java.util.concurrent.CountDownLatch wait;
        synchronized (COVERS) {
            if (!coversLoaded) {
                coversLoaded = true;
                try { JSONObject o = new JSONObject(readFileText(coverFile()));
                    for (java.util.Iterator<String> k = o.keys(); k.hasNext(); ) { String key = k.next(); COVERS.put(key, o.getString(key)); } } catch (Exception ignored) {}
            }
            String hit = COVERS.get(id); if (hit != null) return hit;
            if (System.currentTimeMillis() < coverCooldownUntil) return null;
            wait = COVER_WAIT.get(id);
            if (wait == null) { wait = new java.util.concurrent.CountDownLatch(1); COVER_WAIT.put(id, wait); COVER_QUEUE.add(id); }
            if (!coverBatchRunning) { coverBatchRunning = true; new Thread(this::coverBatches, "covers").start(); }
        }
        wait.await(8, java.util.concurrent.TimeUnit.SECONDS);
        synchronized (COVERS) { return COVERS.get(id); }
    }

    private void coverBatches() {
        try { Thread.sleep(60); } catch (InterruptedException ignored) {} // let the rest of the screen's posters join
        while (true) {
            List<String> ids = new ArrayList<>();
            synchronized (COVERS) {
                for (String id : COVER_QUEUE) { ids.add(id); if (ids.size() == 50) break; }
                COVER_QUEUE.removeAll(ids);
                if (ids.isEmpty()) { coverBatchRunning = false; break; }
            }
            Map<String, String> got = new HashMap<>();
            if (System.currentTimeMillis() >= coverCooldownUntil) {
                try {
                    byte[] q = ("{\"query\":\"query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:ANIME){id coverImage{extraLarge large}}}}\",\"variables\":{\"ids\":[" + android.text.TextUtils.join(",", ids) + "]}}").getBytes(StandardCharsets.UTF_8);
                    Http r = http("https://graphql.anilist.co", "POST", q, "application/json", 15000);
                    if (r.status != 200) {
                        // rate limited or down: ani.pm covers stand in for a minute instead of every poster waiting
                        coverCooldownUntil = System.currentTimeMillis() + 60_000;
                        Log.i(TAG, "AniList covers " + r.status + ": using ani.pm covers for 60 s");
                    } else {
                        org.json.JSONArray media = new JSONObject(new String(r.body, StandardCharsets.UTF_8)).getJSONObject("data").getJSONObject("Page").getJSONArray("media");
                        for (int i = 0; i < media.length(); i++) {
                            JSONObject m = media.getJSONObject(i), img = m.optJSONObject("coverImage");
                            String url = img == null ? "" : img.optString("extraLarge", "");
                            if (url.isEmpty() && img != null) url = img.optString("large", "");
                            if (!url.isEmpty()) got.put(String.valueOf(m.getInt("id")), url);
                        }
                    }
                } catch (Exception e) { Log.w(TAG, "cover batch", e); coverCooldownUntil = System.currentTimeMillis() + 20_000; }
            }
            synchronized (COVERS) {
                COVERS.putAll(got);
                for (String id : ids) { java.util.concurrent.CountDownLatch l = COVER_WAIT.remove(id); if (l != null) l.countDown(); }
                if (!got.isEmpty()) try { try (java.io.FileOutputStream o = new java.io.FileOutputStream(coverFile())) { o.write(new JSONObject(COVERS).toString().getBytes(StandardCharsets.UTF_8)); } } catch (Exception ignored) {}
            }
        }
    }

    private WebResourceResponse image(Uri u) throws Exception {
        Uri src = Uri.parse(u.getQueryParameter("u") == null ? "" : u.getQueryParameter("u"));
        if (!"https".equals(src.getScheme()) || (src.getUserInfo() != null && !src.getUserInfo().isEmpty()) || !IMG_HOSTS.contains(src.getHost())) return json(403, "{\"error\":\"host not allowed\"}");
        HttpURLConnection c = open(src.toString(), "GET", 15000);
        c.setUseCaches(true);
        int st; try { st = c.getResponseCode(); } catch (IOException offline) { st = -1; }
        String type = st == -1 || c.getContentType() == null ? "" : c.getContentType();
        if (st != 200 || !type.startsWith("image/")) {
            c.disconnect();
            boolean stale = false;
            // Offline or upstream hiccup: an expired copy on disk beats a blank card.
            if (st != 404) {
                HttpURLConnection s = open(src.toString(), "GET", 4000);
                s.setUseCaches(true); s.setRequestProperty("Cache-Control", "only-if-cached, max-stale=31536000");
                try { if (s.getResponseCode() == 200 && s.getContentType() != null && s.getContentType().startsWith("image/")) { c = s; type = s.getContentType(); stale = true; } } catch (IOException ignored) {}
            }
            if (!stale) return json(502, "{\"error\":\"upstream\"}");
        }
        WebResourceResponse r = new WebResourceResponse(type.split(";")[0], null, c.getInputStream());
        Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "public, max-age=604800"); h.put("Access-Control-Allow-Origin", "*");
        r.setResponseHeaders(h);
        return r;
    }

    private static String norm(String x) {
        String s = Normalizer.normalize(x.toLowerCase(Locale.ROOT), Normalizer.Form.NFKD).replaceAll("\\p{M}", "");
        return s.replaceAll("&#0?39;|&amp;", "").replace("uu", "u").replace("ou", "o").replaceAll("[^a-z0-9]", "");
    }
    private List<String[]> aflIndex; // [slug, key0, key1, key2]
    private long aflIndexAt;
    private WebResourceResponse fillers(Uri u) throws Exception {
        String t = u.getQueryParameter("t") == null ? "" : u.getQueryParameter("t");
        List<String> want = new ArrayList<>();
        for (String x : t.split("\\|")) if (!x.trim().isEmpty() && want.size() < 6) want.add(norm(x.trim()));
        if (want.isEmpty()) return json(400, "{\"error\":\"titles required\"}");
        try {
            synchronized (this) {
                if (aflIndex == null || System.currentTimeMillis() - aflIndexAt > 6 * 3600_000L) {
                    String html = httpText("https://www.animefillerlist.com/shows");
                    List<String[]> out = new ArrayList<>();
                    Matcher m = Pattern.compile("<a href=\"/shows/([^\"]+)\">([^<]+)</a>").matcher(html);
                    while (m.find()) {
                        String name = m.group(2).replaceAll("&#0?39;", "'").replace("&amp;", "&");
                        Matcher alt = Pattern.compile("\\(([^)]+)\\)\\s*$").matcher(name);
                        out.add(new String[]{m.group(1), norm(name), norm(name.replaceAll("\\s*\\([^)]*\\)\\s*$", "")), alt.find() ? norm(alt.group(1)) : null});
                    }
                    aflIndex = out; aflIndexAt = System.currentTimeMillis();
                }
            }
            String slug = null;
            for (int i = 1; i <= 3 && slug == null; i++) for (String[] x : aflIndex) if (x[i] != null && want.contains(x[i])) { slug = x[0]; break; }
            if (slug == null) return json(200, "{\"slug\":null,\"eps\":{}}");
            String key = "afl:" + slug;
            Cached c = hit(key, 6 * 3600_000L);
            if (c != null) return bytes(200, c.type, c.body);
            String html = httpText("https://www.animefillerlist.com/shows/" + slug);
            JSONObject eps = new JSONObject();
            Matcher m = Pattern.compile("<tr class=\"([a-z_/]+)[^\"]*\" id=\"eps-(\\d+)\"").matcher(html);
            while (m.find()) {
                String k = m.group(1);
                Object v = k.equals("manga_canon") ? "canon" : k.equals("anime_canon") ? "anime" : k.startsWith("mixed") ? "mixed" : k.equals("filler") ? "filler" : JSONObject.NULL;
                eps.put(m.group(2), v);
            }
            byte[] out = new JSONObject().put("slug", slug).put("source", "https://www.animefillerlist.com/shows/" + slug).put("eps", eps).toString().getBytes(StandardCharsets.UTF_8);
            put(key, out, "application/json");
            return bytes(200, "application/json", out);
        } catch (Exception e) { return json(200, "{\"slug\":null,\"eps\":{}}"); }
    }

    private static final Map<String, String> CUE_TRANS_CACHE = java.util.Collections.synchronizedMap(
            new LinkedHashMap<String, String>(256, 0.75f, true) {
                @Override protected boolean removeEldestEntry(Map.Entry<String, String> e) { return size() > 2000; }
            });
    private static final java.util.concurrent.ConcurrentHashMap<String, Translator> MLKIT_POOL = new java.util.concurrent.ConcurrentHashMap<>();
    private static final java.util.concurrent.ConcurrentHashMap<String, Boolean> MLKIT_READY = new java.util.concurrent.ConcurrentHashMap<>();
    private static final Pattern MARKER_PAT = Pattern.compile("\\[\\s*§\\s*(\\d+)\\s*§\\s*\\]");
    private static final long SUB_DISK_TTL_MS = 30L * 86400_000L;

    private WebResourceResponse translate(Uri u) {
        String q = u.getQueryParameter("q");
        if (q == null || q.isEmpty()) q = u.getQueryParameter("t");
        if (q == null) q = "";
        if (q.length() > 16000) q = q.substring(0, 16000);
        // Normalize CRLF -> LF and collapse stray CR / Unicode line separators so multi-line cues never shift line indices.
        q = q.replace("\r\n", "\n").replace('\r', ' ').replace('\u2028', ' ').replace('\u2029', ' ');
        List<String> lines = new ArrayList<>();
        String cuesJson = u.getQueryParameter("cues");
        if (cuesJson != null && cuesJson.trim().startsWith("[")) {
            try {
                JSONArray arr = new JSONArray(cuesJson);
                for (int i = 0; i < arr.length() && lines.size() < 60; i++) {
                    String s = arr.optString(i, "").replace("\r\n", " ").replace('\n', ' ').trim();
                    lines.add(s.isEmpty() ? " " : s);
                }
            } catch (Exception ignored) {}
        }
        if (lines.isEmpty()) {
            for (String s : q.split("\n")) if (!s.trim().isEmpty() && lines.size() < 60) lines.add(s.trim());
        }
        if (lines.isEmpty()) return json(400, "{\"error\":\"q required\"}");
        String wanted = u.getQueryParameter("to");
        String to = wanted != null && wanted.matches("[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,4})?") ? wanted.toLowerCase(Locale.ROOT) : "es-419";
        String asked = u.getQueryParameter("sl"), sl = asked != null && asked.matches("[a-z]{2,3}|auto") ? asked : "en";
        String baseTo = to.contains("-") ? to.substring(0, to.indexOf('-')) : to;
        String baseSl = sl.contains("-") ? sl.substring(0, sl.indexOf('-')) : sl;
        if (!"auto".equals(sl) && baseSl.equals(baseTo)) {
            try {
                JSONArray arr = new JSONArray(lines);
                byte[] same = new JSONObject().put("out", arr).put("lines", arr).toString().getBytes(StandardCharsets.UTF_8);
                return bytes(200, "application/json", same);
            } catch (Exception ignored) {}
        }
        String key = "v2:" + sl + ">" + to + ":" + String.join("\n", lines);
        Cached c = hit(key, SUB_DISK_TTL_MS);
        if (c != null) return bytes(200, c.type, c.body);
        byte[] diskHit = readSubDiskCache(key);
        if (diskHit != null) {
            put(key, diskHit, "application/json");
            return bytes(200, "application/json", diskHit);
        }

        // Resolve recurring cues from 2000-entry cue LRU first; translate only missing cues
        String[] resolved = new String[lines.size()];
        List<Integer> missingIdx = new ArrayList<>();
        List<String> missingLines = new ArrayList<>();
        String cuePrefix = sl + ">" + to + "|";
        for (int i = 0; i < lines.size(); i++) {
            String cachedCue = CUE_TRANS_CACHE.get(cuePrefix + lines.get(i));
            if (cachedCue != null) resolved[i] = cachedCue;
            else { missingIdx.add(i); missingLines.add(lines.get(i)); }
        }

        boolean ok = missingLines.isEmpty();
        if (!ok) {
            // Priority 1: Online context-aware neural translation (indexed [§i§] batch, es-419 aware — avoids ML Kit single-line proper-noun mangling)
            try {
                String apiTo = "zh".equals(to) ? "zh-CN" : (to.startsWith("es-") ? "es" : to);
                List<String> out = translateBatchExact(missingLines, sl, apiTo, to, 0);
                if (out != null && out.size() == missingLines.size()) {
                    boolean isLatAm = "es-419".equals(to) || "es-la".equals(to);
                    for (int i = 0; i < out.size(); i++) {
                        String v = out.get(i);
                        if (v == null || v.trim().isEmpty()) v = missingLines.get(i);
                        if (isLatAm) v = normalizeLatAmSpanish(v);
                        resolved[missingIdx.get(i)] = v;
                        CUE_TRANS_CACHE.put(cuePrefix + missingLines.get(i), v);
                    }
                    ok = true;
                }
            } catch (Exception e) {
                Log.w(TAG, "online translate failed, trying offline ML Kit: " + e.getMessage());
            }
        }
        if (!ok && !"auto".equals(sl)) {
            // Priority 2: On-device ML Kit offline fallback (pooled Translator singleton, parallel task fan-out)
            JSONArray onDevice = mlkitTranslate(missingLines, sl, to);
            if (onDevice != null && onDevice.length() == missingLines.size()) {
                boolean isLatAm = "es-419".equals(to) || "es-la".equals(to);
                for (int i = 0; i < missingLines.size(); i++) {
                    String v = onDevice.optString(i, missingLines.get(i));
                    if (isLatAm) v = normalizeLatAmSpanish(v);
                    resolved[missingIdx.get(i)] = v;
                    CUE_TRANS_CACHE.put(cuePrefix + missingLines.get(i), v);
                }
                ok = true;
            }
        }
        if (!ok) return json(200, "{\"out\":null,\"lines\":null}");
        try {
            JSONArray outArr = new JSONArray();
            for (int i = 0; i < resolved.length; i++) outArr.put(resolved[i] != null ? resolved[i] : lines.get(i));
            byte[] body = new JSONObject().put("out", outArr).put("lines", outArr).toString().getBytes(StandardCharsets.UTF_8);
            put(key, body, "application/json");
            writeSubDiskCache(key, body);
            return bytes(200, "application/json", body);
        } catch (Exception e) {
            Log.w(TAG, "translate serialize: " + e.getMessage());
            return json(200, "{\"out\":null,\"lines\":null}");
        }
    }

    private java.io.File subDiskFile(String key) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] d = md.digest(key.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(32);
            for (int i = 0; i < 16; i++) sb.append(String.format(Locale.ROOT, "%02x", d[i]));
            java.io.File dir = new java.io.File(cacheDir, "sub-trans-v2");
            return new java.io.File(dir, sb + ".json");
        } catch (Exception e) { return null; }
    }

    private byte[] readSubDiskCache(String key) {
        try {
            java.io.File f = subDiskFile(key);
            if (f == null || !f.isFile()) return null;
            if (System.currentTimeMillis() - f.lastModified() > SUB_DISK_TTL_MS) { f.delete(); return null; }
            try (java.io.FileInputStream in = new java.io.FileInputStream(f)) { return readAll(in); }
        } catch (Exception ignored) { return null; }
    }

    private void writeSubDiskCache(String key, byte[] body) {
        try {
            java.io.File f = subDiskFile(key);
            if (f == null) return;
            java.io.File dir = f.getParentFile();
            if (dir != null && !dir.exists()) dir.mkdirs();
            // Keep sub-trans-v2 bounded <= 16 MB
            if (dir != null && dir.isDirectory()) {
                java.io.File[] all = dir.listFiles();
                if (all != null && all.length > 600) {
                    Arrays.sort(all, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
                    for (int i = 0; i < all.length - 450; i++) all[i].delete();
                }
            }
            try (java.io.FileOutputStream fos = new java.io.FileOutputStream(f)) { fos.write(body); }
        } catch (Exception ignored) {}
    }

    /** Light deterministic LatAm Spanish cleanup for obvious Iberianisms when target is es-419. */
    private static String normalizeLatAmSpanish(String s) {
        if (s == null || s.isEmpty()) return s;
        String out = s;
        out = out.replaceAll("\\bordenadores\\b", "computadoras").replaceAll("\\bOrdenadores\\b", "Computadoras");
        out = out.replaceAll("\\bordenador\\b", "computadora").replaceAll("\\bOrdenador\\b", "Computadora");
        out = out.replaceAll("\\bmóviles\\b", "celulares").replaceAll("\\bMóviles\\b", "Celulares");
        out = out.replaceAll("\\bteléfono móvil\\b", "celular").replaceAll("\\bTeléfono móvil\\b", "Celular");
        out = out.replaceAll("\\bvosotros\\b", "ustedes").replaceAll("\\bVosotros\\b", "Ustedes");
        out = out.replaceAll("\\bvosotras\\b", "ustedes").replaceAll("\\bVosotras\\b", "Ustedes");
        return out;
    }

    /** Translates cues preserving exact 1-to-1 alignment via indexed [§i§] markers (eliminates >95% of bisections). */
    private static List<String> translateBatchExact(List<String> batch, String sl, String apiTo, String rawTo, int depth) throws Exception {
        if (batch.isEmpty()) return java.util.Collections.emptyList();
        if (batch.size() > 24 && depth == 0) {
            int mid = batch.size() / 2;
            java.util.concurrent.Future<List<String>> fL = TRANSLATE_POOL.submit(() -> translateBatchExact(batch.subList(0, mid), sl, apiTo, rawTo, 1));
            java.util.concurrent.Future<List<String>> fR = TRANSLATE_POOL.submit(() -> translateBatchExact(batch.subList(mid, batch.size()), sl, apiTo, rawTo, 1));
            List<String> leftOut = fL.get(14, TimeUnit.SECONDS);
            List<String> rightOut = fR.get(14, TimeUnit.SECONDS);
            if (leftOut != null && rightOut != null) {
                List<String> combined = new ArrayList<>(batch.size());
                combined.addAll(leftOut);
                combined.addAll(rightOut);
                return combined;
            }
            return null;
        }
        if (batch.size() == 1) {
            String translated = fetchGoogleTranslation(batch.get(0), sl, apiTo, rawTo);
            if (translated != null) {
                String single = translated.replace('\r', ' ').replace('\n', ' ').replaceAll("\\s+", " ").trim();
                return java.util.Collections.singletonList(single.isEmpty() ? batch.get(0) : single);
            }
            String mm = fetchMyMemoryTranslation(batch.get(0), sl, apiTo);
            if (mm != null && !mm.trim().isEmpty()) return java.util.Collections.singletonList(mm.trim());
            return java.util.Collections.singletonList(batch.get(0));
        }

        // Encode with indexed markers [§0§] ... so line merges/splits inside Google NMT never shift indices
        StringBuilder marked = new StringBuilder(batch.size() * 48);
        for (int i = 0; i < batch.size(); i++) {
            if (i > 0) marked.append('\n');
            marked.append("[§").append(i).append("§] ").append(batch.get(i));
        }
        String translated = fetchGoogleTranslation(marked.toString(), sl, apiTo, rawTo);
        if (translated != null) {
            String[] parsed = parseMarkedTranslation(translated, batch.size());
            if (parsed != null) {
                int missingCount = 0;
                for (String p : parsed) if (p == null) missingCount++;
                if (missingCount == 0) return Arrays.asList(parsed);
                // If only a few markers dropped, translate ONLY the missing indices instead of bisecting the whole batch
                if (missingCount <= Math.max(2, batch.size() / 4)) {
                    for (int i = 0; i < parsed.length; i++) {
                        if (parsed[i] == null) {
                            String single = fetchGoogleTranslation(batch.get(i), sl, apiTo, rawTo);
                            parsed[i] = (single != null && !single.trim().isEmpty())
                                    ? single.replace('\r', ' ').replace('\n', ' ').replaceAll("\\s+", " ").trim()
                                    : batch.get(i);
                        }
                    }
                    return Arrays.asList(parsed);
                }
            }
        }
        // Fallback bisection if markers were heavily mangled
        if (depth < 4) {
            int mid = batch.size() / 2;
            List<String> leftIn = batch.subList(0, mid);
            List<String> rightIn = batch.subList(mid, batch.size());
            if (depth < 2) {
                java.util.concurrent.Future<List<String>> fL = TRANSLATE_POOL.submit(() -> translateBatchExact(leftIn, sl, apiTo, rawTo, depth + 1));
                java.util.concurrent.Future<List<String>> fR = TRANSLATE_POOL.submit(() -> translateBatchExact(rightIn, sl, apiTo, rawTo, depth + 1));
                List<String> leftOut = fL.get(12, TimeUnit.SECONDS);
                List<String> rightOut = fR.get(12, TimeUnit.SECONDS);
                if (leftOut != null && rightOut != null) {
                    List<String> combined = new ArrayList<>(batch.size());
                    combined.addAll(leftOut);
                    combined.addAll(rightOut);
                    return combined;
                }
            } else {
                List<String> leftOut = translateBatchExact(leftIn, sl, apiTo, rawTo, depth + 1);
                List<String> rightOut = translateBatchExact(rightIn, sl, apiTo, rawTo, depth + 1);
                if (leftOut != null && rightOut != null) {
                    List<String> combined = new ArrayList<>(batch.size());
                    combined.addAll(leftOut);
                    combined.addAll(rightOut);
                    return combined;
                }
            }
        }
        return null;
    }

    private static String[] parseMarkedTranslation(String text, int expectedCount) {
        Matcher m = MARKER_PAT.matcher(text);
        List<int[]> hits = new ArrayList<>();
        while (m.find()) {
            try {
                int idx = Integer.parseInt(m.group(1));
                if (idx >= 0 && idx < expectedCount) hits.add(new int[] { idx, m.start(), m.end() });
            } catch (Exception ignored) {}
        }
        if (hits.size() < Math.max(1, expectedCount / 2)) return null;
        String[] out = new String[expectedCount];
        for (int i = 0; i < hits.size(); i++) {
            int idx = hits.get(i)[0];
            int start = hits.get(i)[2];
            int end = (i + 1 < hits.size()) ? hits.get(i + 1)[1] : text.length();
            String piece = text.substring(start, end).replace('\r', ' ').replace('\n', ' ').replaceAll("\\s+", " ").trim();
            if (!piece.isEmpty() && out[idx] == null) out[idx] = piece;
        }
        return out;
    }

    private static String fetchGoogleTranslation(String text, String sl, String apiTo, String rawTo) {
        String encoded;
        try { encoded = URLEncoder.encode(text, "UTF-8"); }
        catch (Exception e) { return null; }
        String[][] endpoints = new String[][] {
                { "dict", "https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=" + sl + "&tl=" + apiTo + "&q=" },
                { "gtx",  "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" + sl + "&tl=" + apiTo + "&dt=t&q=" },
                { "dict", "https://translate.googleapis.com/translate_a/t?client=dict-chrome-ex&sl=" + sl + "&tl=" + apiTo + "&q=" }
        };
        for (String[] ep : endpoints) {
            try {
                String raw = translateText(ep[1] + encoded, rawTo).trim();
                if (raw.isEmpty() || raw.startsWith("<")) continue;
                String parsed = "gtx".equals(ep[0]) ? parseGtxJson(raw) : parseDictJson(raw);
                if (parsed != null && !parsed.trim().isEmpty()) return parsed;
            } catch (Exception e) {
                Log.w(TAG, "translate " + ep[0] + ": " + e.getMessage());
            }
        }
        return null;
    }

    /** Parses translate_a/single (gtx): ONLY reads root[0][*][0], never root[2] (detected source language code). */
    private static String parseGtxJson(String raw) throws Exception {
        JSONArray root = new JSONArray(raw);
        JSONArray sentences = root.optJSONArray(0);
        if (sentences == null) return null;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < sentences.length(); i++) {
            JSONArray seg = sentences.optJSONArray(i);
            if (seg != null) {
                String part = seg.optString(0, "");
                if (part != null) sb.append(part);
            }
        }
        return sb.toString();
    }

    /** Parses translate_a/t (dict-chrome-ex): supports ["text"] and [["text","detected_lang"]] without appending lang code. */
    private static String parseDictJson(String raw) throws Exception {
        JSONArray root = new JSONArray(raw);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < root.length(); i++) {
            Object item = root.opt(i);
            if (item instanceof String) {
                sb.append((String) item);
            } else if (item instanceof JSONArray) {
                JSONArray pair = (JSONArray) item;
                Object first = pair.opt(0);
                if (first instanceof String) sb.append((String) first);
            }
        }
        return sb.toString();
    }

    private static String fetchMyMemoryTranslation(String text, String sl, String apiTo) {
        if (text == null || text.trim().isEmpty() || text.length() > 450) return null;
        try {
            String src = "auto".equals(sl) ? "en" : sl;
            String url = "https://api.mymemory.translated.net/get?q=" + URLEncoder.encode(text, "UTF-8")
                    + "&langpair=" + URLEncoder.encode(src + "|" + apiTo, "UTF-8");
            String raw = translateText(url, apiTo);
            JSONObject obj = new JSONObject(raw);
            JSONObject data = obj.optJSONObject("responseData");
            if (data == null) return null;
            String out = data.optString("translatedText", "").trim();
            if (out.isEmpty() || out.toUpperCase(Locale.ROOT).contains("MYMEMORY WARNING")) return null;
            return out;
        } catch (Exception ignored) {
            return null;
        }
    }

    /** Offline fallback: pooled ML Kit Translator singleton per language pair with parallel task fan-out. */
    private static JSONArray mlkitTranslate(List<String> lines, String sl, String to) {
        try {
            String srcCode = sl.contains("-") ? sl.substring(0, sl.indexOf('-')) : sl;
            String dstCode = to.contains("-") ? to.substring(0, to.indexOf('-')) : to;
            String srcTag = TranslateLanguage.fromLanguageTag(srcCode);
            String dstTag = TranslateLanguage.fromLanguageTag(dstCode);
            if (srcTag == null || dstTag == null || srcTag.equals(dstTag)) return null;
            String pairKey = srcTag + ">" + dstTag;
            Translator translator = MLKIT_POOL.computeIfAbsent(pairKey, k -> Translation.getClient(
                    new TranslatorOptions.Builder().setSourceLanguage(srcTag).setTargetLanguage(dstTag).build()));
            if (!Boolean.TRUE.equals(MLKIT_READY.get(pairKey))) {
                com.google.mlkit.common.model.RemoteModelManager mgr = com.google.mlkit.common.model.RemoteModelManager.getInstance();
                com.google.mlkit.nl.translate.TranslateRemoteModel dstModel = new com.google.mlkit.nl.translate.TranslateRemoteModel.Builder(dstTag).build();
                Boolean dstReady = Tasks.await(mgr.isModelDownloaded(dstModel), 2, TimeUnit.SECONDS);
                Boolean srcReady = TranslateLanguage.ENGLISH.equals(srcTag)
                        ? Boolean.TRUE
                        : Tasks.await(mgr.isModelDownloaded(new com.google.mlkit.nl.translate.TranslateRemoteModel.Builder(srcTag).build()), 2, TimeUnit.SECONDS);
                if (!Boolean.TRUE.equals(dstReady) || !Boolean.TRUE.equals(srcReady)) {
                    translator.downloadModelIfNeeded(new DownloadConditions.Builder().requireWifi().build());
                    return null;
                }
                MLKIT_READY.put(pairKey, Boolean.TRUE);
            }
            List<com.google.android.gms.tasks.Task<String>> tasks = new ArrayList<>(lines.size());
            for (String line : lines) tasks.add(translator.translate(line));
            List<String> results = Tasks.await(Tasks.whenAllSuccess(tasks), 12, TimeUnit.SECONDS);
            return new JSONArray(results);
        } catch (Throwable e) { // also the TV build, which ships without the model's native library
            Log.w(TAG, "translate: on-device model unavailable: " + e.getMessage());
            return null;
        }
    }

    /** Episode names from Jikan (MyAnimeList), 100 per page, kept 12 h. New seasons often have no names anywhere
     *  else (the catalogue and TMDB return none), and an episode must never be just "Episodio N". */
    /** MyAnimeList facts for one title (score, rank, members), through Jikan. Cached half a day. */
    private WebResourceResponse malInfo(Uri u) {
        String id = u.getQueryParameter("id");
        if (id == null || !id.matches("\\d{1,9}")) return json(400, "{\"error\":\"mal id required\"}");
        String key = "jkm:" + id;
        Cached c = hit(key, 12 * 3600_000L);
        if (c != null) return bytes(200, c.type, c.body);
        try {
            final String src = "https://api.jikan.moe/v4/anime/" + id;
            JSONObject data = new JSONObject(new String(Catalogue.answer("meta:" + src, 12 * 3600_000L, true, "jikan", 420, 12000, () -> { Http r = http(src, "GET", null, null, 9000); if (r.status == 429) { Catalogue.pause("jikan", 2500); throw new IOException("busy"); } if (r.status != 200) throw new IOException("upstream " + r.status); return r.body; }).body, StandardCharsets.UTF_8)).getJSONObject("data");
            byte[] out = new JSONObject().put("data", data).toString().getBytes(StandardCharsets.UTF_8);
            put(key, out, "application/json");
            return bytes(200, "application/json", out);
        } catch (Exception e) { return json(502, "{\"error\":\"unavailable\"}"); }
    }

    private WebResourceResponse epTitles(Uri u) {
        String mal = u.getQueryParameter("mal"), page = u.getQueryParameter("page");
        if (mal == null || !mal.matches("\\d{1,9}")) return json(400, "{\"error\":\"mal id required\"}");
        if (page == null || !page.matches("\\d{1,3}")) page = "1";
        String key = "jk2:" + mal + ":" + page;
        Cached c = hit(key, 3600_000L);
        if (c != null) return bytes(200, c.type, c.body);
        try {
            final String src = "https://api.jikan.moe/v4/anime/" + mal + "/episodes?page=" + page;
            JSONObject j = new JSONObject(new String(Catalogue.answer("meta:" + src, 6 * 3600_000L, false, "jikan", 420, 12000, () -> { Http r = http(src, "GET", null, null, 9000); if (r.status == 429) { Catalogue.pause("jikan", 2500); throw new IOException("busy"); } if (r.status != 200) throw new IOException("upstream " + r.status); return r.body; }).body, StandardCharsets.UTF_8));
            JSONArray data = j.optJSONArray("data");
            JSONObject eps = new JSONObject(), alt = new JSONObject();
            for (int i = 0; data != null && i < data.length(); i++) {
                JSONObject x = data.getJSONObject(i);
                int n = x.optInt("mal_id", 0); String t = x.optString("title", "").trim();
                if (n > 0 && !t.isEmpty() && t.length() < 200 && !t.matches("(?i)episode\\s*\\d+")) eps.put(String.valueOf(n), t);
                else if (n > 0) { String ja = x.optString("title_japanese", "").trim(); if (!ja.isEmpty() && !"null".equals(ja)) alt.put(String.valueOf(n), ja); }
            }
            JSONObject pg = j.optJSONObject("pagination");
            byte[] out = new JSONObject().put("eps", eps).put("ja", alt).put("next", pg != null && pg.optBoolean("has_next_page")).toString().getBytes(StandardCharsets.UTF_8);
            put(key, out, "application/json");
            return bytes(200, "application/json", out);
        } catch (Exception e) { return json(200, "{\"eps\":{},\"next\":false}"); }
    }

    private WebResourceResponse pictures(Uri u) {
        String mal = u.getQueryParameter("mal");
        if (mal == null || !mal.matches("\\d+")) return json(400, "{\"error\":\"mal id required\"}");
        String key = "jk:" + mal;
        Cached c = hit(key, 6 * 3600_000L);
        if (c != null) return bytes(200, c.type, c.body);
        try {
            JSONArray data = new JSONObject(httpText("https://api.jikan.moe/v4/anime/" + mal + "/pictures")).optJSONArray("data");
            JSONArray imgs = new JSONArray();
            for (int i = 0; data != null && i < data.length() && imgs.length() < 30; i++) {
                JSONObject x = data.getJSONObject(i), w = x.optJSONObject("webp"), j = x.optJSONObject("jpg");
                String s = w != null && !w.optString("large_image_url").isEmpty() ? w.optString("large_image_url") : j != null ? (j.optString("large_image_url").isEmpty() ? j.optString("image_url") : j.optString("large_image_url")) : "";
                if (!s.isEmpty()) imgs.put(s);
            }
            byte[] body = new JSONObject().put("images", imgs).toString().getBytes(StandardCharsets.UTF_8);
            put(key, body, "application/json");
            return bytes(200, "application/json", body);
        } catch (Exception e) { return json(200, "{\"images\":[]}"); }
    }

    /** Public MyAnimeList user anime list via MAL's public load.json endpoint (no CORS issues, cached 5 min). */
    private WebResourceResponse malUserList(Uri u) {
        String user = u.getQueryParameter("user");
        if (user == null || !user.matches("[A-Za-z0-9_-]{2,32}")) return json(400, "{\"error\":\"invalid username\"}");
        int offset = 0;
        try { offset = Math.max(0, Math.min(6000, Integer.parseInt(u.getQueryParameter("offset") == null ? "0" : u.getQueryParameter("offset")))); } catch (NumberFormatException ignored) {}
        String key = "mallist:" + user.toLowerCase(Locale.ROOT) + ":" + offset;
        Cached c = hit(key, 5 * 60_000L);
        if (c != null) return bytes(200, c.type, c.body);
        try {
            String src = "https://myanimelist.net/animelist/" + URLEncoder.encode(user, "UTF-8") + "/load.json?offset=" + offset + "&status=7";
            Map<String, String> hdrs = new HashMap<>();
            hdrs.put("User-Agent", WEB_UA);
            hdrs.put("Accept", "application/json, text/plain, */*");
            hdrs.put("Referer", "https://myanimelist.net/animelist/" + URLEncoder.encode(user, "UTF-8"));
            Http r = httpWithHeaders(src, "GET", null, null, hdrs, 15000);
            if (r.status == 400 || r.status == 403 || r.status == 404) return json(r.status, "{\"error\":\"not_public\"}");
            if (r.status != 200) return json(502, "{\"error\":\"upstream_" + r.status + "\"}");
            String raw = new String(r.body, StandardCharsets.UTF_8).trim();
            if (!raw.startsWith("[")) return json(404, "{\"error\":\"not_public\"}");
            JSONArray arr = new JSONArray(raw);
            JSONArray items = new JSONArray();
            for (int i = 0; i < arr.length(); i++) {
                JSONObject e = arr.optJSONObject(i);
                if (e == null) continue;
                int id = e.optInt("anime_id", 0);
                if (id <= 0) continue;
                JSONObject o = new JSONObject();
                o.put("malId", id);
                o.put("status", e.optInt("status", 0));
                o.put("progress", e.optInt("num_watched_episodes", 0));
                o.put("score", e.optInt("score", 0));
                o.put("title", e.optString("anime_title", ""));
                o.put("episodes", e.optInt("anime_num_episodes", 0));
                o.put("poster", e.optString("anime_image_path", ""));
                o.put("updatedAt", e.optLong("updated_at", 0L));
                items.put(o);
            }
            byte[] out = new JSONObject().put("user", user).put("offset", offset).put("items", items).put("more", arr.length() >= 300).toString().getBytes(StandardCharsets.UTF_8);
            put(key, out, "application/json");
            return bytes(200, "application/json", out);
        } catch (Exception e) {
            Log.w(TAG, "malUserList " + user + ": " + e.getMessage());
            return json(502, "{\"error\":\"mal_unavailable\"}");
        }
    }

    private static String extractMalBearer(Map<String, String> reqHeaders) {
        if (reqHeaders == null) return "";
        String raw = null;
        for (Map.Entry<String, String> e : reqHeaders.entrySet()) {
            if (e.getKey() == null || e.getValue() == null) continue;
            String k = e.getKey().toLowerCase(Locale.ROOT);
            if ("authorization".equals(k) || "x-mal-token".equals(k)) { raw = e.getValue().trim(); break; }
        }
        if (raw == null || raw.isEmpty()) return "";
        if (raw.regionMatches(true, 0, "Bearer ", 0, 7)) raw = raw.substring(7).trim();
        return raw;
    }

    /** Authenticated MyAnimeList API v2 list proxy (avoids WebView CORS block on api.myanimelist.net). */
    private WebResourceResponse malOAuthList(Uri u, Map<String, String> reqHeaders) {
        String token = extractMalBearer(reqHeaders);
        if (token.isEmpty()) return json(401, "{\"error\":\"missing_token\"}");
        int offset = 0, limit = 250;
        try { offset = Math.max(0, Math.min(6000, Integer.parseInt(u.getQueryParameter("offset") == null ? "0" : u.getQueryParameter("offset")))); } catch (NumberFormatException ignored) {}
        try { limit = Math.max(10, Math.min(500, Integer.parseInt(u.getQueryParameter("limit") == null ? "250" : u.getQueryParameter("limit")))); } catch (NumberFormatException ignored) {}
        try {
            Map<String, String> hdrs = new HashMap<>();
            hdrs.put("Authorization", "Bearer " + token);
            hdrs.put("Accept", "application/json");
            String src = "https://api.myanimelist.net/v2/users/@me/animelist?fields=list_status,num_episodes&limit=" + limit + "&offset=" + offset;
            Http r = httpWithHeaders(src, "GET", null, null, hdrs, 15000);
            if (r.status == 401 || r.status == 403) return json(r.status, "{\"error\":\"invalid_token\"}");
            if (r.status != 200) return json(r.status >= 400 ? r.status : 502, "{\"error\":\"upstream_" + r.status + "\"}");
            JSONObject j = new JSONObject(new String(r.body, StandardCharsets.UTF_8));
            JSONArray data = j.optJSONArray("data");
            JSONArray items = new JSONArray();
            for (int i = 0; data != null && i < data.length(); i++) {
                JSONObject row = data.optJSONObject(i);
                JSONObject node = row == null ? null : row.optJSONObject("node");
                JSONObject st = row == null ? null : row.optJSONObject("list_status");
                if (node == null || node.optInt("id", 0) <= 0) continue;
                JSONObject o = new JSONObject();
                o.put("malId", node.optInt("id", 0));
                o.put("title", node.optString("title", ""));
                o.put("episodes", node.optInt("num_episodes", 0));
                JSONObject pic = node.optJSONObject("main_picture");
                if (pic != null) o.put("poster", pic.optString("large", pic.optString("medium", "")));
                o.put("status", st != null ? st.optString("status", "watching") : "watching");
                o.put("progress", st != null ? st.optInt("num_episodes_watched", 0) : 0);
                o.put("score", st != null ? st.optInt("score", 0) : 0);
                items.put(o);
            }
            JSONObject paging = j.optJSONObject("paging");
            boolean more = paging != null && !paging.optString("next", "").isEmpty();
            String malUser = "";
            if (offset == 0) {
                try {
                    Http meR = httpWithHeaders("https://api.myanimelist.net/v2/users/@me", "GET", null, null, hdrs, 8000);
                    if (meR.status == 200) malUser = new JSONObject(new String(meR.body, StandardCharsets.UTF_8)).optString("name", "");
                } catch (Exception ignored) {}
            }
            JSONObject out = new JSONObject().put("user", malUser).put("offset", offset).put("items", items).put("more", more);
            return json(200, out.toString());
        } catch (Exception e) {
            Log.w(TAG, "malOAuthList: " + e.getMessage());
            return json(502, "{\"error\":\"mal_unavailable\"}");
        }
    }

    /** Authenticated MyAnimeList API v2 progress update proxy (avoids WebView CORS block). */
    private WebResourceResponse malOAuthUpdate(Uri u, Map<String, String> reqHeaders) {
        String token = extractMalBearer(reqHeaders);
        if (token.isEmpty()) return json(401, "{\"error\":\"missing_token\"}");
        int malId = 0, ep = -1, score = -1;
        try { malId = Integer.parseInt(u.getQueryParameter("malId") == null ? "0" : u.getQueryParameter("malId")); } catch (NumberFormatException ignored) {}
        try { if (u.getQueryParameter("ep") != null) ep = Integer.parseInt(u.getQueryParameter("ep")); } catch (NumberFormatException ignored) {}
        try { if (u.getQueryParameter("score") != null) score = Integer.parseInt(u.getQueryParameter("score")); } catch (NumberFormatException ignored) {}
        String status = u.getQueryParameter("status");
        if (malId <= 0) return json(400, "{\"error\":\"invalid_mal_id\"}");
        if (status == null || !status.matches("watching|completed|on_hold|dropped|plan_to_watch")) status = "watching";
        try {
            StringBuilder form = new StringBuilder();
            form.append("status=").append(URLEncoder.encode(status, "UTF-8"));
            if (ep >= 0) form.append("&num_watched_episodes=").append(ep);
            if (score >= 0 && score <= 10) form.append("&score=").append(score);
            Map<String, String> hdrs = new HashMap<>();
            hdrs.put("Authorization", "Bearer " + token);
            hdrs.put("Accept", "application/json");
            Http r = httpWithHeaders("https://api.myanimelist.net/v2/anime/" + malId + "/my_list_status",
                    "PUT", form.toString().getBytes(StandardCharsets.UTF_8), "application/x-www-form-urlencoded", hdrs, 15000);
            if (r.status >= 200 && r.status < 300) return bytes(200, "application/json", r.body.length > 0 ? r.body : "{\"ok\":true}".getBytes(StandardCharsets.UTF_8));
            return json(r.status >= 400 ? r.status : 502, "{\"error\":\"upstream_" + r.status + "\"}");
        } catch (Exception e) {
            Log.w(TAG, "malOAuthUpdate " + malId + ": " + e.getMessage());
            return json(502, "{\"error\":\"mal_unavailable\"}");
        }
    }

    private static Http httpWithHeaders(String url, String method, byte[] body, String type, Map<String, String> extraHeaders, int timeout) throws IOException {
        HttpURLConnection c = open(url, method, timeout);
        try {
            if (extraHeaders != null) {
                for (Map.Entry<String, String> e : extraHeaders.entrySet()) {
                    if (e.getKey() != null && e.getValue() != null) c.setRequestProperty(e.getKey(), e.getValue());
                }
            }
            if (body != null) { c.setDoOutput(true); c.setRequestProperty("Content-Type", type); try (OutputStream o = c.getOutputStream()) { o.write(body); } }
            Http r = new Http();
            r.status = c.getResponseCode();
            r.rateRemaining = parseIntHeader(c.getHeaderField("X-RateLimit-Remaining"));
            r.retryAfterMs = parseRetryAfterMs(c.getHeaderField("Retry-After"));
            InputStream in = r.status >= 400 ? c.getErrorStream() : c.getInputStream();
            r.body = in == null ? new byte[0] : readAll(in);
            c.disconnect();
            return r;
        } catch (IOException pinnedErr) {
            c.disconnect();
            if (!ReotakuSources.isEnabled()) throw pinnedErr;
            String h = Uri.parse(url).getHost();
            ReotakuSources.reportConnectionFailure(h);
            HttpURLConnection fb = (HttpURLConnection) new URL(url).openConnection();
            fb.setRequestMethod(method); fb.setConnectTimeout(timeout); fb.setReadTimeout(timeout);
            fb.setInstanceFollowRedirects(false); fb.setRequestProperty("User-Agent", UA); fb.setRequestProperty("Accept", "*/*");
            if (extraHeaders != null) {
                for (Map.Entry<String, String> e : extraHeaders.entrySet()) {
                    if (e.getKey() != null && e.getValue() != null) fb.setRequestProperty(e.getKey(), e.getValue());
                }
            }
            if (body != null) { fb.setDoOutput(true); fb.setRequestProperty("Content-Type", type); try (OutputStream o = fb.getOutputStream()) { o.write(body); } }
            Http r = new Http();
            r.status = fb.getResponseCode();
            r.rateRemaining = parseIntHeader(fb.getHeaderField("X-RateLimit-Remaining"));
            r.retryAfterMs = parseRetryAfterMs(fb.getHeaderField("Retry-After"));
            InputStream in = r.status >= 400 ? fb.getErrorStream() : fb.getInputStream();
            r.body = in == null ? new byte[0] : readAll(in);
            fb.disconnect();
            return r;
        }
    }

    /* ---------------- plumbing ---------------- */
    private synchronized Cached hit(String k, long ttl) { Cached c = cache.get(k); return c != null && System.currentTimeMillis() - c.at < ttl ? c : null; }
    private synchronized void put(String k, byte[] b, String type) {
        Cached old = cache.put(k, new Cached(System.currentTimeMillis(), b, type));
        cacheBytes += b.length - (old == null ? 0 : old.body.length);
        java.util.Iterator<Map.Entry<String, Cached>> it = cache.entrySet().iterator();
        while (cacheBytes > CACHE_BYTES && it.hasNext()) { Map.Entry<String, Cached> e = it.next(); if (e.getKey().equals(k)) continue; cacheBytes -= e.getValue().body.length; it.remove(); }
        if (cache.size() >= 180) { cacheBytes = 0; for (Cached c : cache.values()) cacheBytes += c.body.length; } // count-based eviction happened
    }
    synchronized void trimMemory() {
        cache.clear();
        cacheBytes = 0;
        TMDB_MISS_CACHE.clear();
        SOURCE_NEG_CACHE.clear();
    }
    private synchronized long memBytes() { return cacheBytes; }
    /** Drops the answer cache and the on-disk caches (WebView HTTP cache, temp files). Library and settings live in
     *  localStorage / SharedPreferences and are never touched. Returns the bytes freed on disk. */
    private long clearCaches() {
        synchronized (this) { cache.clear(); cacheBytes = 0; }
        TMDB_MISS_CACHE.clear();
        Catalogue.clearMemory();
        long before = dirSize(cacheDir);
        Runnable r = clearWebCache;
        if (r != null) r.run();
        java.io.File[] kids = cacheDir.listFiles();
        if (kids != null) for (java.io.File f : kids) if (!f.getName().startsWith("WebView")) deleteTree(f); // Chromium owns its folder: cleared above
        try { Thread.sleep(400); } catch (InterruptedException ignored) {}
        return Math.max(0, before - dirSize(cacheDir));
    }
    private static long dirSize(java.io.File f) {
        if (f == null || !f.exists()) return 0;
        if (f.isFile()) return f.length();
        long n = 0; java.io.File[] kids = f.listFiles();
        if (kids != null) for (java.io.File k : kids) n += dirSize(k);
        return n;
    }
    private static void deleteTree(java.io.File f) {
        java.io.File[] kids = f.listFiles();
        if (kids != null) for (java.io.File k : kids) deleteTree(k);
        //noinspection ResultOfMethodCallIgnored
        f.delete();
    }
    /** App-internal answers: not shared with other origins (no CORS header), never cached. */
    private static WebResourceResponse appJson(String body) {
        Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-store");
        return new WebResourceResponse("application/json", "utf-8", 200, "OK", h, new ByteArrayInputStream(body.getBytes(StandardCharsets.UTF_8)));
    }

    private static final class Http { int status; byte[] body; int rateRemaining = -1; long retryAfterMs = 0; }
    private static int parseIntHeader(String v) {
        if (v == null || v.isEmpty()) return -1;
        try { return Integer.parseInt(v.trim()); } catch (Exception ignored) { return -1; }
    }
    private static long parseRetryAfterMs(String v) {
        if (v == null || v.isEmpty()) return 0;
        try { return Math.max(0L, Long.parseLong(v.trim()) * 1000L); } catch (Exception ignored) { return 0; }
    }
    private static HttpURLConnection open(String url, String method, int timeout) throws IOException {
        Uri parsed = Uri.parse(url);
        if (!"https".equalsIgnoreCase(parsed.getScheme()) && !"http".equalsIgnoreCase(parsed.getScheme())) throw new IOException("bad scheme");
        if (parsed.getHost() != null && parsed.getHost().endsWith(HOST)) {
            networkHitsForOrigin.incrementAndGet();
            throw new IOException("refusing to contact " + HOST);
        }
        HttpURLConnection c = ReotakuSources.openConnection(new URL(url));
        c.setRequestMethod(method);
        c.setConnectTimeout(timeout); c.setReadTimeout(timeout);
        c.setInstanceFollowRedirects(false);
        c.setRequestProperty("User-Agent", UA);
        c.setRequestProperty("Accept", "*/*");
        return c;
    }
    private static Http http(String url, String method, byte[] body, String type, int timeout) throws IOException {
        HttpURLConnection c = open(url, method, timeout);
        try {
            if (body != null) { c.setDoOutput(true); c.setRequestProperty("Content-Type", type); try (OutputStream o = c.getOutputStream()) { o.write(body); } }
            Http r = new Http();
            r.status = c.getResponseCode();
            r.rateRemaining = parseIntHeader(c.getHeaderField("X-RateLimit-Remaining"));
            r.retryAfterMs = parseRetryAfterMs(c.getHeaderField("Retry-After"));
            InputStream in = r.status >= 400 ? c.getErrorStream() : c.getInputStream();
            r.body = in == null ? new byte[0] : readAll(in);
            c.disconnect();
            return r;
        } catch (IOException pinnedErr) {
            c.disconnect();
            if (!ReotakuSources.isEnabled()) throw pinnedErr;
            String h = Uri.parse(url).getHost();
            ReotakuSources.reportConnectionFailure(h);
            // Safe failover to system DNS so no user request ever breaks if XDP fails
            HttpURLConnection fb = (HttpURLConnection) new URL(url).openConnection();
            fb.setRequestMethod(method); fb.setConnectTimeout(timeout); fb.setReadTimeout(timeout);
            fb.setInstanceFollowRedirects(false); fb.setRequestProperty("User-Agent", UA); fb.setRequestProperty("Accept", "*/*");
            if (body != null) { fb.setDoOutput(true); fb.setRequestProperty("Content-Type", type); try (OutputStream o = fb.getOutputStream()) { o.write(body); } }
            Http r = new Http();
            r.status = fb.getResponseCode();
            r.rateRemaining = parseIntHeader(fb.getHeaderField("X-RateLimit-Remaining"));
            r.retryAfterMs = parseRetryAfterMs(fb.getHeaderField("Retry-After"));
            InputStream in = r.status >= 400 ? fb.getErrorStream() : fb.getInputStream();
            r.body = in == null ? new byte[0] : readAll(in);
            fb.disconnect();
            return r;
        }
    }
    private static String httpText(String url) throws IOException {
        Http r = http(url, "GET", null, null, 8000);
        if (r.status != 200) throw new IOException("upstream " + r.status);
        return new String(r.body, StandardCharsets.UTF_8);
    }

    /* Google's free translate endpoints answer 429 to the app's own user agent while the WebView itself is served
       normally, so the translation request identifies as the same browser the page runs in. */
    private static final String WEB_UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 "
            + "(KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
    private static String translateText(String url, String rawTo) throws IOException {
        if (Uri.parse(url).getHost() != null && Uri.parse(url).getHost().endsWith(HOST)) throw new IOException("refusing " + HOST);
        HttpURLConnection c = ReotakuSources.openConnection(new URL(url));
        c.setRequestMethod("GET");
        c.setConnectTimeout(5000); c.setReadTimeout(8000);
        c.setInstanceFollowRedirects(false);
        c.setRequestProperty("User-Agent", WEB_UA);
        c.setRequestProperty("Accept", "*/*");
        String acceptLang = ("es-419".equalsIgnoreCase(rawTo) || "es-la".equalsIgnoreCase(rawTo))
                ? "es-419,es-MX;q=0.95,es;q=0.8,en;q=0.5"
                : "es-es".equalsIgnoreCase(rawTo)
                ? "es-ES,es;q=0.9,en;q=0.6"
                : (rawTo != null && !rawTo.isEmpty() ? rawTo + ",en;q=0.5" : "es-419,es;q=0.9,en;q=0.6");
        c.setRequestProperty("Accept-Language", acceptLang);
        c.setRequestProperty("Referer", "https://translate.google.com/");
        int status = c.getResponseCode();
        InputStream in = status >= 400 ? c.getErrorStream() : c.getInputStream();
        byte[] body = in == null ? new byte[0] : readAll(in);
        c.disconnect();
        if (status != 200) throw new IOException("upstream " + status);
        return new String(body, StandardCharsets.UTF_8);
    }
    private static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384]; int n;
        while ((n = in.read(b)) > 0) o.write(b, 0, n);
        in.close();
        return o.toByteArray();
    }
    private static WebResourceResponse bytes(int status, String type, byte[] body) {
        WebResourceResponse r = new WebResourceResponse(type, "utf-8", status, reason(status), headers(), new ByteArrayInputStream(body));
        return r;
    }
    static WebResourceResponse json(int status, String body) { return bytes(status, "application/json", body.getBytes(StandardCharsets.UTF_8)); }
    private static WebResourceResponse text(int status, String type, String body) { return bytes(status, type, body.getBytes(StandardCharsets.UTF_8)); }
    private static Map<String, String> headers() { Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-store"); h.put("Access-Control-Allow-Origin", ORIGIN); h.put("X-Content-Type-Options", "nosniff"); return h; }
    private static String reason(int s) {
        switch (s) { case 200: return "OK"; case 201: return "Created"; case 202: return "Accepted"; case 400: return "Bad Request"; case 401: return "Unauthorized"; case 403: return "Forbidden"; case 404: return "Not Found"; case 429: return "Too Many Requests"; case 500: return "Internal Server Error"; case 502: return "Bad Gateway"; case 503: return "Service Unavailable"; default: return "Status"; }
    }
}
