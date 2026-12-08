/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.content.Context;
import android.net.Uri;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/**
 * RE:OTAKU Sources — Public Open-Core Provider Interface & Stub.
 *
 * Private extraction sources, external APIs, and security modules are intentionally omitted
 * from this public repository for DMCA compliance. Implement your own legal or self-hosted
 * media provider here or connect an external extension through ExtensionHost.
 */
public final class ReotakuSources {
    public static final String OWNERSHIP_ID = "REOTAKU-SOURCES-PUBLIC-V426";

    public static final class Response {
        public final String mimeType;
        public final String encoding;
        public final int status;
        public final String reason;
        public final Map<String, String> headers;
        public final InputStream body;

        public Response(String mimeType, String encoding, int status, String reason,
                        Map<String, String> headers, InputStream body) {
            this.mimeType = mimeType;
            this.encoding = encoding;
            this.status = status;
            this.reason = reason;
            this.headers = headers;
            this.body = body;
        }
    }

    private static final byte[] OMITTED_JSON =
            "{\"error\":\"RE:OTAKU Sources are omitted from the public repository to prevent DMCA takedowns. Connect your own legal source provider or compatible manifest.json add-on.\",\"available\":false}"
                    .getBytes(StandardCharsets.UTF_8);
    private static final byte[] EMPTY_SUBS = "{\"subtitles\":[]}".getBytes(StandardCharsets.UTF_8);
    private static volatile boolean dnsEnabled = false;

    private static Response jsonResp(int status, byte[] bytes) {
        Map<String, String> h = new java.util.HashMap<>();
        h.put("Cache-Control", "no-store");
        h.put("Access-Control-Allow-Origin", "*");
        return new Response("application/json", "UTF-8", status, status == 200 ? "OK" : "Not Implemented",
                h, new java.io.ByteArrayInputStream(bytes));
    }

    public static void attach(Context ctx) {}
    public static void warmCatalogAsync() {}
    public static Response unavailable() { return jsonResp(501, OMITTED_JSON); }
    public static Response source(Uri u) { return unavailable(); }
    public static Response relay(Uri u, Map<String, String> h) { return unavailable(); }
    public static Response browse(Uri u) { return unavailable(); }
    public static Response search(Uri u) { return unavailable(); }
    public static Response searchAnime(Uri u) { return unavailable(); }
    public static Response match(Uri u) { return unavailable(); }
    public static Response episodes(Uri u) { return unavailable(); }
    public static Response detail(Uri u) { return unavailable(); }
    public static Response movieDetail(Uri u) { return unavailable(); }
    public static Response showDetail(Uri u) { return unavailable(); }
    public static Response anime(Uri u) { return unavailable(); }
    public static Response play(Uri u) { return unavailable(); }
    public static Response sourceForAnime(Uri u) { return unavailable(); }
    public static Response cachedSourceForAnime(Uri u) { return null; }
    public static String checkNotAiredJson(int id, int ep) { return null; }
    public static Response wasm(Uri u) { return unavailable(); }
    public static Response info(Uri u) { return unavailable(); }
    public static Response servers(Uri u) { return unavailable(); }
    public static Response gate(Uri u) { return unavailable(); }
    public static Response open(Uri u) { return unavailable(); }
    public static Response hlsRelay(Uri u) { return unavailable(); }
    public static Response segmentRelay(Uri u, Map<String, String> h) { return unavailable(); }
    public static Response subtitleRelay(Uri u) { return unavailable(); }
    public static Response imageRelay(Uri u) { return unavailable(); }
    public static Response handle(Uri u) { return unavailable(); }
    public static Response handle(String path, Uri u) { return unavailable(); }
    public static android.webkit.WebResourceResponse webUnavailable() {
        Map<String, String> h = new java.util.HashMap<>();
        h.put("Cache-Control", "no-store");
        h.put("Access-Control-Allow-Origin", "*");
        return new android.webkit.WebResourceResponse("application/json", "UTF-8", 501, "Not Implemented", h, new java.io.ByteArrayInputStream(OMITTED_JSON));
    }
    public static android.webkit.WebResourceResponse subsSearch(Uri u) {
        Map<String, String> h = new java.util.HashMap<>();
        h.put("Cache-Control", "no-store");
        h.put("Access-Control-Allow-Origin", "*");
        return new android.webkit.WebResourceResponse("application/json", "UTF-8", 200, "OK", h, new java.io.ByteArrayInputStream(EMPTY_SUBS));
    }
    public static android.webkit.WebResourceResponse subsFile(Uri u) { return webUnavailable(); }
    public static android.webkit.WebResourceResponse labSource(Uri u) { return webUnavailable(); }
    public static android.webkit.WebResourceResponse labRelay(Uri u) { return webUnavailable(); }
    public static String imdbIdForScreen(String kind, String id) { return null; }
    public static String imdbIdByTitle(String title, int year, boolean isTv) { return null; }

    // DNS & HTTP public placeholders (security/anti-abuse modules excluded)
    public static boolean isEnabled() { return dnsEnabled; }
    public static void setEnabled(boolean v) { dnsEnabled = v; }
    public static boolean isVpnActive() { return false; }
    public static void reportConnectionFailure(String host) {}
    public static String statusJson() { return statusJson(false); }
    public static String statusJson(boolean probe) { return "{\"enabled\":" + dnsEnabled + ",\"mode\":\"system\"}"; }
    public static HttpURLConnection openConnection(URL url) throws IOException {
        return (HttpURLConnection) url.openConnection();
    }
    public static HttpURLConnection openChecked(String rawUrl, String ua, String referer, String origin, String range, int connectMs, int readMs) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(rawUrl).openConnection();
        c.setConnectTimeout(connectMs);
        c.setReadTimeout(readMs);
        if (ua != null) c.setRequestProperty("User-Agent", ua);
        if (range != null) c.setRequestProperty("Range", range);
        return c;
    }
    public static InputStream keepAliveStream(HttpURLConnection c, InputStream in, long len) { return in; }
}
