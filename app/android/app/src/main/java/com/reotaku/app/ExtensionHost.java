/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;

/**
 * Sources added by the viewer ("extensions"): small JavaScript files described by a JSON manifest.
 *
 * Each extension runs in its own hidden WebView that is NOT the app's page: no cookies, no storage, no file access,
 * no navigation and no network of its own. Its only door to the internet is {@code fetch}, which comes here and is
 * allowed only to the hosts the manifest declares (checked again on every redirect), without cookies, with a size and
 * time limit. Results go back to the app as JSON and are size-checked. Nothing an extension does reaches the AniList
 * session, the library or the app's WebView.
 *
 * Contract (same shape as Seanime's content providers, re-implemented):
 *   manga-provider:        search({query, year}) · findChapters(id) · findChapterPages(chapterId) · getSettings()
 *   onlinestream-provider: search({query, dub, year}) · findEpisodes(id) · findEpisodeServer(episode, server) · getSettings()
 */
final class ExtensionHost {
    private static final String TAG = "ReotakuExt";
    private static final String[] METHODS = { "browse", "search", "findChapters", "findChapterPages", "getSettings", "findEpisodes", "findEpisodeServer" };
    private static final int CODE_LIMIT = 512 * 1024, BODY_LIMIT = 5 * 1024 * 1024, RESULT_LIMIT = 2 * 1024 * 1024;

    private final Activity activity;
    private final Consumer<JSONObject> send;
    private final File dir, addonDir;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService net = Executors.newFixedThreadPool(4);
    private final Map<String, Box> boxes = new HashMap<>();
    private final Map<String, JSONObject> previews = new HashMap<>();

    ExtensionHost(Activity activity, Consumer<JSONObject> send) {
        this.activity = activity;
        this.send = send;
        this.dir = new File(activity.getFilesDir(), "extensions");
        this.addonDir = new File(activity.getFilesDir(), "addons");
        //noinspection ResultOfMethodCallIgnored
        dir.mkdirs();
        //noinspection ResultOfMethodCallIgnored
        addonDir.mkdirs();
    }

    /* ---------------- messages from the app page ---------------- */
    void handle(JSONObject m) {
        String op = m.optString("op"), cb = m.optString("cb");
        if (!cb.matches("[a-zA-Z0-9_-]{1,40}")) return;
        net.execute(() -> {
            try {
                builtin();
                switch (op) {
                    case "list": reply(cb, list()); break;
                    case "trim": trimImages(); reply(cb, true); break;
                    case "preview": reply(cb, preview(m.optString("url"))); break;
                    case "install": reply(cb, install(m.optString("url"))); break;
                    case "remove": reply(cb, remove(m.optString("id"))); break;
                    case "call": call(cb, m.optString("id"), m.optString("method"), m.optJSONArray("args")); break;
                    case "addonAdd": reply(cb, addonAdd(m.optString("url"))); break;
                    case "addonList": reply(cb, addonList()); break;
                    case "addonRemove": reply(cb, new File(addonDir, m.optString("key").replaceAll("[^a-f0-9]", "") + ".json").delete()); break;
                    case "addonStreams": reply(cb, addonStreams(m.optString("kind"), m.optString("id"))); break;
                    case "addonSubs": reply(cb, addonAsk("subtitles", m.optString("kind"), m.optString("id"), null)); break;
                    case "addonCatalog": reply(cb, addonCatalog(m.optString("key"), m.optString("kind"), m.optString("id"), m.optString("extra"))); break;
                    case "addonDirectory": reply(cb, new org.json.JSONTokener(new String(get("https://api.strem.io/addonscollection.json", null, 4 * 1024 * 1024, new JSONArray().put("api.strem.io")).body, StandardCharsets.UTF_8)).nextValue()); break;
                    default: fail(cb, "unknown operation");
                }
            } catch (Exception e) { Log.w(TAG, op, e); fail(cb, e.getMessage() == null ? e.toString() : e.getMessage()); }
        });
    }

    private void reply(String cb, Object data) { try { send.accept(new JSONObject().put("type", "ext").put("cb", cb).put("ok", true).put("data", data)); } catch (Exception ignored) { } }
    private void fail(String cb, String why) { try { send.accept(new JSONObject().put("type", "ext").put("cb", cb).put("ok", false).put("error", why == null ? "error" : why)); } catch (Exception ignored) { } }

    /* ---------------- install ---------------- */
    private JSONArray list() throws Exception {
        JSONArray out = new JSONArray();
        File[] fs = dir.listFiles((d, n) -> n.endsWith(".json"));
        if (fs != null) for (File f : fs) { JSONObject e = new JSONObject(read(f)); e.remove("code"); out.put(e); }
        return out;
    }

    private static final String SUPPORTED = "manga-provider|onlinestream-provider";

    private JSONObject preview(String url) throws Exception {
        url = url.trim();
        if (url.startsWith("addon://")) url = "https://" + url.substring(10);
        if (!url.matches("(?i)https?://\\S+")) throw new IOException("E_URL");
        String text;
        try { text = new String(get(url, null, 2 * 1024 * 1024).body, StandardCharsets.UTF_8).trim(); }
        catch (IOException x) { String w = String.valueOf(x.getMessage()); throw new IOException(w.contains("too large") ? "E_TOO_BIG" : w.startsWith("HTTP") ? "E_HTTP:" + w.substring(5) : "E_NET:" + w); }
        if (text.startsWith("﻿")) text = text.substring(1);
        Object v;
        try { v = new org.json.JSONTokener(text).nextValue(); } catch (Exception x) { throw new IOException("E_NOT_JSON"); }
        JSONArray items = v instanceof JSONArray ? (JSONArray) v : null;
        if (v instanceof JSONObject) {
            JSONObject o = (JSONObject) v;
            for (String k : new String[] { "extensions", "items", "sources", "providers" }) if (o.optJSONArray(k) != null) items = o.optJSONArray(k);
            if (items == null && o.has("resources") && o.has("types") && !o.has("type")) throw new IOException("E_ADDON");
        }
        if (items != null) return repository(items, url);
        if (!(v instanceof JSONObject)) throw new IOException("E_NOT_JSON");
        JSONObject man = (JSONObject) v;
        JSONObject e = check(man, url);
        synchronized (previews) { previews.put(url, e); }
        JSONObject shown = new JSONObject(e.toString()); shown.remove("code");
        File old = new File(dir, e.getString("id") + ".json");
        if (old.exists()) shown.put("installedVersion", new JSONObject(read(old)).optString("version"));
        return shown;
    }

    /** A list of sources (Seanime marketplace style): name, type and manifest link of each, nothing is downloaded yet. */
    private JSONObject repository(JSONArray items, String url) throws Exception {
        JSONArray out = new JSONArray(); int mihon = 0;
        for (int i = 0; i < items.length() && out.length() < 600; i++) {
            JSONObject x = items.optJSONObject(i); if (x == null) continue;
            if (x.has("pkg") && x.has("apk")) { mihon++; continue; }
            String type = x.optString("type"), lang = x.optString("language", "javascript").toLowerCase(Locale.ROOT), mu = x.optString("manifestURI", x.optString("manifestUrl", x.optString("url", "")));
            if (mu.isEmpty()) continue;
            try { mu = new URL(new URL(url), mu).toString(); } catch (Exception bad) { continue; }
            out.put(new JSONObject().put("id", trim(x.optString("id"), 64)).put("name", trim(x.optString("name", x.optString("id")), 60))
                    .put("author", trim(x.optString("author"), 60)).put("description", trim(x.optString("description"), 240)).put("type", type)
                    .put("language", lang).put("lang", trim(x.optString("lang", ""), 8)).put("icon", x.optString("icon", "").startsWith("https://") ? x.optString("icon") : "")
                    .put("manifestURI", mu).put("supported", type.matches(SUPPORTED) && lang.matches("javascript|typescript")));
        }
        if (out.length() == 0 && mihon > 0) throw new IOException("E_MIHON");
        if (out.length() == 0) throw new IOException("E_EMPTY_REPO");
        return new JSONObject().put("repo", true).put("url", url).put("items", out);
    }

    private JSONObject install(String url) throws Exception {
        JSONObject e; synchronized (previews) { e = previews.remove(url); }
        if (e == null) { preview(url); synchronized (previews) { e = previews.remove(url); } }
        if (e == null) throw new IOException("could not read the source");
        e.put("installedAt", System.currentTimeMillis());
        write(new File(dir, e.getString("id") + ".json"), e.toString());
        if (e.getString("id").equals("weebcentral") || e.getString("id").equals("mangadex")) //noinspection ResultOfMethodCallIgnored
            new File(dir, "." + e.getString("id") + "-removed").delete();
        String id = e.getString("id");
        main.post(() -> drop(id));
        JSONObject shown = new JSONObject(e.toString()); shown.remove("code");
        return shown;
    }

    /** MangaDex ships inside the app as the default manga source (owner, 2026-12-01): installed from the APK's assets the
     *  first time anything asks, updated when a newer copy ships, and never put back once the viewer removes it. */
    private static final Object BUILTIN = new Object();
    private void builtin() {
        // WeebCentral (complete English chapter lists) and MangaDex (HD covers, Spanish and other languages) ship together (owner, 2 Dec 2026)
        for (String id : new String[] { "weebcentral", "mangadex" }) builtin(id);
    }
    private void builtin(String id) {
        synchronized (BUILTIN) {
            try {
                File f = new File(dir, id + ".json"), gone = new File(dir, "." + id + "-removed");
                if (gone.exists()) return;
                JSONObject man = new JSONObject(asset("ext/" + id + ".json"));
                if (f.exists()) { JSONObject have = new JSONObject(read(f)); if (!have.optBoolean("builtin") || man.optString("version").equals(have.optString("version"))) return; }
                man.put("payload", asset("ext/" + id + ".js"));
                JSONObject e = check(man, "https://raw.githubusercontent.com/greenman9909-cmd/Re-Otaku/main/sources/" + id + "/" + id + ".json");
                e.put("installedAt", System.currentTimeMillis()).put("builtin", true);
                write(f, e.toString());
                main.post(() -> drop(id));
            } catch (Exception ignored) { }
        }
    }

    private Boolean remove(String id) {
        if (!id.matches("[a-z0-9][a-z0-9._-]{2,63}")) return false;
        if (id.equals("weebcentral") || id.equals("mangadex")) try { write(new File(dir, "." + id + "-removed"), "1"); } catch (IOException ignored) { }
        main.post(() -> drop(id));
        return new File(dir, id + ".json").delete();
    }

    /** Validates a manifest and downloads its code. Throws with a readable reason. */
    private JSONObject check(JSONObject man, String manifestUrl) throws Exception {
        String id = man.optString("id").toLowerCase(Locale.ROOT);
        if (!id.matches("[a-z0-9][a-z0-9._-]{2,63}")) throw new IOException("invalid id");
        String type = man.optString("type");
        if (!type.matches(SUPPORTED)) throw new IOException("E_TYPE:" + type);
        String language = man.optString("language", "javascript").toLowerCase(Locale.ROOT);
        if (!language.matches("javascript|typescript")) throw new IOException("E_LANG:" + language);
        String version = man.optString("version");
        if (!version.matches("\\d{1,4}(\\.\\d{1,4}){0,3}([-+][0-9A-Za-z.]{1,20})?")) throw new IOException("E_VERSION");
        String code = man.optString("payload", "");
        String payloadUri = man.optString("payloadURI", "");
        if (code.isEmpty()) {
            if (payloadUri.isEmpty()) throw new IOException("E_NO_CODE");
            String abs = new URL(new URL(manifestUrl), payloadUri).toString();
            try { code = new String(get(abs, null, CODE_LIMIT).body, StandardCharsets.UTF_8); }
            catch (IOException x) { throw new IOException(String.valueOf(x.getMessage()).contains("too large") ? "E_CODE_TOO_BIG" : "E_CODE_FETCH"); }
        }
        if (code.length() > CODE_LIMIT) throw new IOException("E_CODE_TOO_BIG");
        if (!code.contains("Provider")) throw new IOException("E_NO_PROVIDER");
        // settings the source asks for ({{name}} placeholders, Seanime userConfig): their defaults until the viewer edits them
        JSONObject prefs = new JSONObject();
        JSONObject uc = man.optJSONObject("userConfig");
        JSONArray fields = uc == null ? null : uc.optJSONArray("fields");
        if (fields != null) for (int i = 0; i < fields.length() && i < 30; i++) {
            JSONObject f = fields.optJSONObject(i); if (f == null || !f.optString("name").matches("[A-Za-z0-9_-]{1,40}")) continue;
            String d = f.optString("default", ""); prefs.put(f.getString("name"), d);
            code = code.replace("{{" + f.getString("name") + "}}", d.replace("\\", "\\\\").replace("\"", "\\\"").replace("'", "\\'"));
        }
        if (language.equals("typescript")) code = transpile(code);
        // the websites it may reach: declared ones (ours or Seanime's plugin permissions), otherwise the ones written in its code
        JSONArray hosts = man.optJSONObject("permissions") == null ? null : man.optJSONObject("permissions").optJSONArray("hosts");
        if (hosts == null && man.optJSONObject("plugin") != null) {
            JSONObject al = man.optJSONObject("plugin").optJSONObject("permissions"); al = al == null ? null : al.optJSONObject("allow");
            JSONObject na = al == null ? null : al.optJSONObject("networkAccess"); hosts = na == null ? null : na.optJSONArray("allowedDomains");
        }
        boolean found = false;
        if (hosts == null || hosts.length() == 0) { hosts = hostsIn(code); found = true; }
        if (hosts.length() == 0) throw new IOException("E_NO_HOSTS");
        if (hosts.length() > 24) throw new IOException("E_MANY_HOSTS");
        JSONArray clean = new JSONArray();
        for (int i = 0; i < hosts.length(); i++) {
            String h = hosts.optString(i).toLowerCase(Locale.ROOT).replaceFirst("^https?://", "").replaceFirst("/.*$", "");
            if (!h.matches("(\\*\\.)?([a-z0-9-]+\\.)+[a-z]{2,}") && !(BuildConfig.DEBUG && h.matches("localhost|10\\.0\\.2\\.2"))) throw new IOException("E_HOST:" + h);
            if (!clean.toString().contains("\"" + h + "\"")) clean.put(h);
        }
        JSONObject e = new JSONObject();
        e.put("id", id).put("name", trim(man.optString("name", id), 60)).put("author", trim(man.optString("author", ""), 60))
                .put("description", trim(man.optString("description", ""), 300)).put("version", version).put("type", type)
                .put("lang", trim(man.optString("lang", "multi"), 8)).put("hosts", clean).put("hostsFound", found).put("language", language)
                .put("icon", man.optString("icon", "").startsWith("https://") ? man.optString("icon") : "").put("prefs", prefs)
                .put("manifestURI", manifestUrl).put("code", code);
        return e;
    }

    /** Websites named in the code: each host, and its subdomains (image and API servers usually sit on one). */
    private static JSONArray hostsIn(String code) {
        java.util.LinkedHashSet<String> out = new java.util.LinkedHashSet<>();
        java.util.regex.Matcher mt = java.util.regex.Pattern.compile("https?://([a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.[a-z]{2,})", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(code);
        while (mt.find() && out.size() < 24) {
            String h = mt.group(1).toLowerCase(Locale.ROOT);
            if (h.matches("(www\\.)?(w3\\.org|schema\\.org|example\\.com|github\\.com|raw\\.githubusercontent\\.com|seanime\\.app)")) continue;
            String[] parts = h.split("\\."); String base = parts.length >= 2 ? parts[parts.length - 2] + "." + parts[parts.length - 1] : h;
            boolean cc = parts.length >= 3 && parts[parts.length - 2].matches("co|com|net|org|ac|gov");
            out.add(cc ? h : "*." + base);
        }
        JSONArray a = new JSONArray(); for (String h : out) a.put(h); return a;
    }

    private static final Map<String, String> ASSETS = new HashMap<>();
    private String asset(String path) throws IOException {
        synchronized (ASSETS) {
            String v = ASSETS.get(path); if (v != null) return v;
            try (InputStream in = activity.getAssets().open(path)) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; for (int k; (k = in.read(b)) > 0; ) o.write(b, 0, k); v = o.toString("UTF-8"); }
            ASSETS.put(path, v); return v;
        }
    }

    /** TypeScript sources (most Seanime ones): the types are stripped once, at install, in a throwaway sandbox page. */
    @SuppressLint("SetJavaScriptEnabled")
    private String transpile(String ts) throws Exception {
        final String lib = asset("ext/ts.min.js").replace("</script", "<\\/script");
        final String[] out = { null }; final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
        main.post(() -> {
            try {
                WebView t = new WebView(activity); t.getSettings().setJavaScriptEnabled(true); t.getSettings().setAllowFileAccess(false); t.getSettings().setAllowContentAccess(false);
                final boolean[] once = { false };
                t.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
                    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                        String sc = r.getUrl() == null ? "" : String.valueOf(r.getUrl().getScheme());
                        if (r.isForMainFrame() && ("data".equals(sc) || "about".equals(sc))) return null;
                        return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
                    }
                    @Override public void onPageFinished(WebView v, String u) {
                        if (once[0]) return; once[0] = true;
                        // the converter script can still be starting when the page reports finished: wait for it
                        final int[] tries = { 0 };
                        Runnable go = new Runnable() { @Override public void run() {
                            v.evaluateJavascript("typeof __ts", ty -> {
                                if (!"\"function\"".equals(ty) && ++tries[0] < 60) { main.postDelayed(this, 100); return; }
                                v.evaluateJavascript("(function(){try{return __ts(" + JSONObject.quote(ts) + ")}catch(e){return '\\u0000'+(e&&e.message||e)}})()", r -> { out[0] = r; v.destroy(); done.countDown(); });
                            });
                        } };
                        go.run();
                    }
                });
                t.loadDataWithBaseURL(null, "<!doctype html><meta charset=utf-8><script>" + lib + "</script>", "text/html", "utf-8", null);
            } catch (Exception e) { done.countDown(); }
        });
        if (!done.await(25, java.util.concurrent.TimeUnit.SECONDS) || out[0] == null || "null".equals(out[0])) throw new IOException("E_TS");
        String js = (String) new org.json.JSONTokener(out[0]).nextValue();
        if (js.startsWith("\u0000")) throw new IOException("E_TS:" + trim(js.substring(1), 160));
        return js;
    }

    /* ---------------- RE:OTAKU Add-on-protocol addons (AIOStreams and others): the viewer's own manifest link ----------------
       The link usually carries the viewer's encrypted configuration (and so their debrid access): it stays in the app's
       private storage, is never shown in full, never sent anywhere but that addon, and only that addon's host is reached. */
    private static String sha(String s) throws Exception { byte[] d = java.security.MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)); StringBuilder b = new StringBuilder(); for (int i = 0; i < 8; i++) b.append(String.format("%02x", d[i])); return b.toString(); }

    private JSONObject addonShown(JSONObject a) throws Exception {
        JSONObject o = new JSONObject(a.toString()); o.remove("base");
        o.put("host", new URL(a.getString("base")).getHost()); return o;
    }

    private JSONObject addonAdd(String url) throws Exception {
        url = url.trim(); if (url.startsWith("addon://")) url = "https://" + url.substring(10);
        if (!url.matches("(?i)https://\\S+/manifest\\.json(\\?\\S*)?") && !(BuildConfig.DEBUG && url.matches("http://(localhost|10\\.0\\.2\\.2)(:\\d+)?/\\S*manifest\\.json"))) throw new IOException("E_ADDON_URL");
        String host = new URL(url).getHost().toLowerCase(Locale.ROOT);
        JSONObject man;
        try { man = new JSONObject(new String(get(url, null, 512 * 1024, new JSONArray().put(host)).body, StandardCharsets.UTF_8)); }
        catch (org.json.JSONException x) { throw new IOException("E_NOT_JSON"); }
        catch (IOException x) { String w = String.valueOf(x.getMessage()); throw new IOException(w.startsWith("HTTP") ? "E_HTTP:" + w.substring(5) : "E_NET:" + w); }
        JSONArray res = man.optJSONArray("resources"), kinds = new JSONArray();
        if (res != null) for (int i = 0; i < res.length(); i++) { Object r = res.opt(i); String n = r instanceof JSONObject ? ((JSONObject) r).optString("name") : String.valueOf(r); if (n.matches("stream|subtitles|catalog|meta") && !kinds.toString().contains("\"" + n + "\"")) kinds.put(n); }
        if (!man.has("id") || !man.has("name")) throw new IOException("E_ADDON_MANIFEST");
        if (!kinds.toString().matches(".*\"(stream|subtitles|catalog)\".*")) throw new IOException("E_ADDON_NO_STREAMS");
        JSONArray cats = new JSONArray(), mc = man.optJSONArray("catalogs");
        if (mc != null) for (int i = 0; i < mc.length() && i < 20; i++) { JSONObject c = mc.optJSONObject(i); if (c == null) continue; boolean needs = false; JSONArray ex = c.optJSONArray("extra"); if (ex != null) for (int j = 0; j < ex.length(); j++) { JSONObject e1 = ex.optJSONObject(j); if (e1 != null && e1.optBoolean("isRequired")) needs = true; } if (!needs) cats.put(new JSONObject().put("type", c.optString("type")).put("id", c.optString("id")).put("name", trim(c.optString("name", c.optString("id")), 60))); }
        JSONObject bh = man.optJSONObject("behaviorHints");
        if (bh != null && bh.optBoolean("configurationRequired")) throw new IOException("E_ADDON_CONFIG");
        String base = url.replaceFirst("/manifest\\.json(\\?.*)?$", "");
        JSONObject a = new JSONObject().put("key", sha(url)).put("name", trim(man.optString("name"), 60)).put("version", trim(man.optString("version"), 20))
                .put("description", trim(man.optString("description"), 300)).put("logo", man.optString("logo", "").startsWith("https://") ? man.optString("logo") : "")
                .put("types", man.optJSONArray("types") == null ? new JSONArray() : man.optJSONArray("types"))
                .put("idPrefixes", man.optJSONArray("idPrefixes") == null ? new JSONArray() : man.optJSONArray("idPrefixes"))
                .put("resources", kinds).put("catalogs", cats).put("addedAt", System.currentTimeMillis()).put("base", base);
        write(new File(addonDir, a.getString("key") + ".json"), a.toString());
        return addonShown(a);
    }

    private JSONArray addonList() throws Exception {
        JSONArray out = new JSONArray(); File[] fs = addonDir.listFiles((d, n) -> n.endsWith(".json"));
        if (fs != null) for (File f : fs) out.put(addonShown(new JSONObject(read(f))));
        return out;
    }

    /** Asks every installed addon for one title's streams at once (kind "series"/"movie", id "kitsu:1:2" or "tt...:1:2"). */
    private JSONArray addonStreams(String kind, String id) throws Exception {
        if (!kind.matches("series|movie|anime") || !id.matches("[A-Za-z0-9:._-]{2,80}")) throw new IOException("bad request");
        File[] fs = addonDir.listFiles((d, n) -> n.endsWith(".json")); JSONArray out = new JSONArray();
        if (fs == null || fs.length == 0) return out;
        ExecutorService pool = Executors.newFixedThreadPool(Math.min(4, fs.length));
        java.util.List<java.util.concurrent.Future<JSONObject>> jobs = new java.util.ArrayList<>();
        for (File f : fs) {
            JSONObject a = new JSONObject(read(f)); JSONArray pre = a.optJSONArray("idPrefixes"); boolean fits = pre == null || pre.length() == 0;
            if (a.has("resources") && !a.optJSONArray("resources").toString().contains("\"stream\"")) continue;
            if (pre != null) for (int i = 0; i < pre.length(); i++) if (id.startsWith(pre.optString(i))) fits = true;
            if (!fits) continue;
            jobs.add(pool.submit(() -> {
                JSONObject r = new JSONObject().put("addon", a.optString("name")).put("key", a.optString("key"));
                try {
                    String base = a.getString("base"), host = new URL(base).getHost().toLowerCase(Locale.ROOT);
                    Resp p = get(base + "/stream/" + kind + "/" + Uri.encode(id, ":") + ".json", null, BODY_LIMIT, new JSONArray().put(host));
                    JSONArray ss = new JSONObject(new String(p.body, StandardCharsets.UTF_8)).optJSONArray("streams"), keep = new JSONArray();
                    if (ss != null) for (int i = 0; i < ss.length() && keep.length() < 120; i++) {
                        JSONObject s = ss.optJSONObject(i); if (s == null) continue; JSONObject k = new JSONObject();
                        for (String f2 : new String[] { "name", "title", "description", "url", "infoHash", "fileIdx", "externalUrl", "ytId", "nzbUrl" }) if (s.has(f2)) k.put(f2, s.opt(f2));
                        JSONObject bh = s.optJSONObject("behaviorHints");
                        if (bh != null) { JSONObject kb = new JSONObject(); for (String f2 : new String[] { "filename", "videoSize", "notWebReady", "bingeGroup", "cached", "service", "proxyHeaders" }) if (bh.has(f2)) kb.put(f2, bh.opt(f2)); k.put("behaviorHints", kb); }
                        JSONArray subs = s.optJSONArray("subtitles"); if (subs != null) k.put("subtitles", subs);
                        keep.put(k);
                    }
                    r.put("streams", keep);
                } catch (Exception e) { r.put("error", trim(String.valueOf(e.getMessage()), 120)); }
                return r;
            }));
        }
        for (java.util.concurrent.Future<JSONObject> j : jobs) try { out.put(j.get(25, java.util.concurrent.TimeUnit.SECONDS)); } catch (Exception e) { j.cancel(true); }
        pool.shutdownNow();
        return out;
    }

    /** Subtitles from every addon that has them, for one title/episode. */
    private JSONArray addonAsk(String what, String kind, String id, String extra) throws Exception {
        if (!kind.matches("series|movie|anime") || !id.matches("[A-Za-z0-9:._-]{2,80}")) throw new IOException("bad request");
        File[] fs = addonDir.listFiles((d, n) -> n.endsWith(".json")); JSONArray out = new JSONArray();
        if (fs == null) return out;
        for (File f : fs) {
            JSONObject a = new JSONObject(read(f)); JSONArray rs = a.optJSONArray("resources");
            if (rs == null || !rs.toString().contains("\"" + what + "\"")) continue;
            try {
                String base = a.getString("base"), host = new URL(base).getHost().toLowerCase(Locale.ROOT);
                Resp p = get(base + "/" + what + "/" + kind + "/" + Uri.encode(id, ":") + ".json", null, BODY_LIMIT, new JSONArray().put(host));
                JSONArray list = new JSONObject(new String(p.body, StandardCharsets.UTF_8)).optJSONArray(what);
                if (list != null) for (int i = 0; i < list.length() && i < 80; i++) { JSONObject x = list.optJSONObject(i); if (x != null) out.put(x.put("addon", a.optString("name"))); }
            } catch (Exception e) { Log.w(TAG, "addon " + what + " " + e.getMessage()); }
        }
        return out;
    }

    /** One catalog of one addon (home rows): metas with id, name, poster, type. */
    private JSONArray addonCatalog(String key, String kind, String id, String extra) throws Exception {
        if (!key.matches("[a-f0-9]{16}") || !kind.matches("[a-z]{2,20}") || !id.matches("[A-Za-z0-9._:-]{1,80}")) throw new IOException("bad request");
        JSONObject a = new JSONObject(read(new File(addonDir, key + ".json")));
        String base = a.getString("base"), host = new URL(base).getHost().toLowerCase(Locale.ROOT);
        String ex = extra == null || extra.isEmpty() ? "" : "/" + Uri.encode(extra, "=&");
        Resp p = get(base + "/catalog/" + kind + "/" + Uri.encode(id, ":") + ex + ".json", null, BODY_LIMIT, new JSONArray().put(host));
        JSONArray metas = new JSONObject(new String(p.body, StandardCharsets.UTF_8)).optJSONArray("metas"), out = new JSONArray();
        if (metas != null) for (int i = 0; i < metas.length() && i < 60; i++) {
            JSONObject x = metas.optJSONObject(i); if (x == null) continue;
            out.put(new JSONObject().put("id", x.optString("id")).put("name", trim(x.optString("name"), 120)).put("type", x.optString("type")).put("poster", x.optString("poster")).put("year", x.optString("releaseInfo", x.optString("year"))));
        }
        return out;
    }

    /* ---------------- calls ---------------- */
    private void call(String cb, String id, String method, JSONArray args) throws Exception {
        boolean known = false; for (String x : METHODS) if (x.equals(method)) known = true;
        if (!known) throw new IOException("unknown method");
        if (!id.matches("[a-z0-9][a-z0-9._-]{2,63}")) throw new IOException("unknown source");
        File f = new File(dir, id + ".json");
        if (!f.exists()) throw new IOException("source not installed");
        JSONObject e = new JSONObject(read(f));
        if ("browse".equals(method) && (!"mangadex".equals(id) || !e.optBoolean("builtin") || !"manga-provider".equals(e.optString("type")))) throw new IOException("browse not supported");
        String a = (args == null ? new JSONArray() : args).toString();
        if (a.length() > 64 * 1024) throw new IOException("arguments too large");
        main.post(() -> box(e).run(cb, method, a));
    }

    /** One hidden, locked-down WebView per extension; closed after a minute without calls. */
    private Box box(JSONObject e) {
        String id = e.optString("id");
        Box b = boxes.get(id);
        if (b == null) { b = new Box(e); boxes.put(id, b); }
        b.touch();
        return b;
    }

    private void drop(String id) { Box b = boxes.remove(id); if (b != null) b.close(); }

    void destroy() { main.post(() -> { for (Box b : boxes.values()) b.close(); boxes.clear(); }); net.shutdownNow(); }

    private final class Box {
        final String id; final JSONArray hosts; WebView w; boolean ready; final java.util.List<Runnable> queue = new java.util.ArrayList<>();
        final Map<String, Runnable> timeouts = new HashMap<>();
        final Runnable idle = this::closeSelf;

        @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
        Box(JSONObject e) {
            id = e.optString("id"); hosts = e.optJSONArray("hosts");
            w = new WebView(activity);
            WebSettings s = w.getSettings();
            s.setJavaScriptEnabled(true);
            s.setAllowFileAccess(false); s.setAllowContentAccess(false);
            s.setDomStorageEnabled(false); s.setDatabaseEnabled(false);
            s.setBlockNetworkImage(true);
            s.setGeolocationEnabled(false); s.setSaveFormData(false);
            s.setJavaScriptCanOpenWindowsAutomatically(false); s.setSupportMultipleWindows(false);
            android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(w, false);
            w.setWebViewClient(new WebViewClient() {
                @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
                @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                    String sc = r.getUrl() == null ? "" : String.valueOf(r.getUrl().getScheme());
                    if (r.isForMainFrame() && ("data".equals(sc) || "about".equals(sc))) return null;   // the sandbox page itself
                    return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
                }
                @Override public void onPageFinished(WebView v, String u) { ready = true; for (Runnable q : queue) q.run(); queue.clear(); }
            });
            w.addJavascriptInterface(new Bridge(), "__H");
            String code = e.optString("code").replace("</script", "<\\/script");
            String runner; try { runner = asset("ext/runner.js").replace("</script", "<\\/script"); } catch (IOException x) { runner = ""; }
            JSONObject prefs = e.optJSONObject("prefs");
            String html = "<!doctype html><meta charset=utf-8><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'\"><script>window.__prefs=" + (prefs == null ? "{}" : prefs.toString().replace("</", "<\\/")) + ";" + runner + "</script><script>" + code
                    + "\n;try{window.__P=new Provider()}catch(e){window.__perr=String(e&&e.message||e)}</script>";
            w.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
        }

        void touch() { main.removeCallbacks(idle); main.postDelayed(idle, 60_000); }
        void closeSelf() { if (boxes.get(id) == this) boxes.remove(id); close(); }
        void close() { main.removeCallbacks(idle); if (w != null) { try { w.removeJavascriptInterface("__H"); w.destroy(); } catch (Exception ignored) { } w = null; } }

        void run(String cb, String method, String argsJson) {
            if (w == null) { fail(cb, "source closed"); return; }
            Runnable go = () -> {
                if (w == null) { fail(cb, "source closed"); return; }
                Runnable t = () -> { timeouts.remove(cb); fail(cb, "the source took too long"); };
                timeouts.put(cb, t); main.postDelayed(t, 45_000);
                w.evaluateJavascript("__call(" + JSONObject.quote(cb) + "," + JSONObject.quote(method) + "," + argsJson + ")", null);
            };
            if (ready) go.run(); else queue.add(go);
        }

        final class Bridge {
            @JavascriptInterface public void done(String cb, boolean ok, String json) {
                main.post(() -> {
                    Runnable t = timeouts.remove(cb); if (t == null) return; main.removeCallbacks(t); touch();
                    if (!ok) { fail(cb, trim(json, 300)); return; }
                    if (json == null || json.length() > RESULT_LIMIT) { fail(cb, "result too large"); return; }
                    try { reply(cb, new org.json.JSONTokener(json).nextValue()); } catch (Exception e) { fail(cb, "invalid result"); }
                });
            }
            @JavascriptInterface public void fetch(int n, String reqJson) {
                net.execute(() -> {
                    String res; boolean ok;
                    try {
                        JSONObject r = new JSONObject(reqJson);
                        Resp p = get(r.optString("url"), r, BODY_LIMIT, hosts);
                        JSONObject h = new JSONObject();
                        for (Map.Entry<String, String> x : p.headers.entrySet()) h.put(x.getKey(), x.getValue());
                        res = new JSONObject().put("status", p.status).put("url", p.url).put("headers", h).put("body", new String(p.body, StandardCharsets.UTF_8)).toString();
                        ok = true;
                    } catch (Exception e) { res = e.getMessage() == null ? e.toString() : e.getMessage(); ok = false; }
                    String js = "__res(" + n + "," + ok + "," + JSONObject.quote(res) + ")";
                    main.post(() -> { if (w != null) w.evaluateJavascript(js, null); });
                });
            }
        }
    }


    /* ---------------- network (manifest, code, and the extensions' own fetch) ---------------- */
    private static final class Resp { int status; String url; byte[] body; Map<String, String> headers = new HashMap<>(); }

    private static boolean allowed(String host, JSONArray hosts) {
        if (hosts == null) return true;
        for (int i = 0; i < hosts.length(); i++) {
            String h = hosts.optString(i);
            if (h.startsWith("*.") ? host.endsWith(h.substring(1)) || host.equals(h.substring(2)) : host.equals(h)) return true;
        }
        return false;
    }

    private static Resp get(String url, JSONObject req, int limit) throws Exception { return get(url, req, limit, null); }

    private static Resp get(String url, JSONObject req, int limit, JSONArray hosts) throws Exception {
        String method = req == null ? "GET" : req.optString("method", "GET");
        if (!method.matches("GET|POST|HEAD")) throw new IOException("method not allowed");
        for (int hop = 0; hop < 6; hop++) {
            URL u = new URL(url);
            String host = u.getHost().toLowerCase(Locale.ROOT);
            boolean local = BuildConfig.DEBUG && "http".equals(u.getProtocol()) && host.matches("localhost|10\\.0\\.2\\.2");
            if (!"https".equals(u.getProtocol()) && !local) throw new IOException("only https is allowed");
            if (!allowed(host, hosts)) throw new IOException("host not allowed by the source's permissions: " + host);
            HttpURLConnection c = ReotakuSources.openConnection(u);
            c.setInstanceFollowRedirects(false); c.setUseCaches(false);
            c.setConnectTimeout(10_000); c.setReadTimeout(20_000);
            c.setRequestMethod(method);
            c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) RE:OTAKU");
            JSONObject h = req == null ? null : req.optJSONObject("headers");
            if (h != null) for (Iterator<String> it = h.keys(); it.hasNext(); ) {
                String k = it.next();
                if (k.matches("(?i)cookie|host|connection|content-length|transfer-encoding|proxy-.*")) continue;
                if (k.length() < 40 && h.optString(k).length() < 2048) c.setRequestProperty(k, h.optString(k));
            }
            String body = req == null || req.isNull("body") ? null : req.optString("body", null);
            if (body != null && method.equals("POST")) { c.setDoOutput(true); c.getOutputStream().write(body.getBytes(StandardCharsets.UTF_8)); }
            int st = c.getResponseCode();
            if (st >= 300 && st < 400 && c.getHeaderField("Location") != null) { url = new URL(u, c.getHeaderField("Location")).toString(); c.disconnect(); continue; }
            Resp r = new Resp(); r.status = st; r.url = url;
            for (String k : new String[] { "content-type", "location", "last-modified" }) { String v = c.getHeaderField(k); if (v != null) r.headers.put(k, v); }
            InputStream in = st >= 400 ? c.getErrorStream() : c.getInputStream();
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            if (in != null) try (InputStream i = in) { byte[] b = new byte[16384]; for (int k; (k = i.read(b)) > 0; ) { o.write(b, 0, k); if (o.size() > limit) throw new IOException("response too large"); } }
            r.body = o.toByteArray();
            if (req == null && st != 200) throw new IOException("HTTP " + st);
            return r;
        }
        throw new IOException("too many redirects");
    }

    /* ---------------- page images (LocalOrigin /api/ext-img) ---------------- */
    static final class Img { String type; byte[] body; }
    // bounded by bytes, not by count: a budget of 1/8 of the heap (at most 24 MB); big pages are served but not kept
    private static final long IMG_BUDGET = Math.min(24L << 20, Runtime.getRuntime().maxMemory() / 8);
    private static long imgBytes = 0;
    private static final java.util.LinkedHashMap<String, Img> IMGS = new java.util.LinkedHashMap<String, Img>(64, .75f, true);
    private static void keepImage(String key, Img im) {
        if (im.body.length > IMG_BUDGET / 4) return;
        Img was = IMGS.put(key, im); if (was != null) imgBytes -= was.body.length; imgBytes += im.body.length;
        java.util.Iterator<Map.Entry<String, Img>> it = IMGS.entrySet().iterator();
        while (imgBytes > IMG_BUDGET && it.hasNext()) { imgBytes -= it.next().getValue().body.length; it.remove(); }
    }
    /** Called when Android is short of memory, or the reader closes. */
    static void trimImages() { synchronized (IMGS) { IMGS.clear(); imgBytes = 0; } }

    static Img image(File dir, String id, String url, String headersB64) {
        try {
            if (id == null || !id.matches("[a-z0-9][a-z0-9._-]{2,63}") || url == null) return null;
            String key = id + "|" + url;
            synchronized (IMGS) { Img c = IMGS.get(key); if (c != null) return c; }
            File f = new File(dir, id + ".json"); if (!f.exists()) return null;
            JSONArray hosts = new JSONObject(read(f)).optJSONArray("hosts");
            JSONObject req = new JSONObject().put("method", "GET");
            if (headersB64 != null && !headersB64.isEmpty()) req.put("headers", new JSONObject(new String(android.util.Base64.decode(headersB64, android.util.Base64.URL_SAFE | android.util.Base64.NO_WRAP), StandardCharsets.UTF_8)));
            Resp r = get(url, req, 12 * 1024 * 1024, hosts);
            String type = r.headers.get("content-type");
            if (r.status != 200 || type == null || !type.startsWith("image/")) return null;
            Img im = new Img(); im.type = type.split(";")[0]; im.body = r.body;
            synchronized (IMGS) { keepImage(key, im); }
            return im;
        } catch (Exception e) { Log.w(TAG, "image " + e.getMessage()); return null; }
    }

    /* ---------------- files ---------------- */
    private static String trim(String s, int n) { return s == null ? "" : s.length() > n ? s.substring(0, n) : s; }
    private static String read(File f) throws IOException { try (InputStream in = new FileInputStream(f)) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; for (int k; (k = in.read(b)) > 0; ) o.write(b, 0, k); return o.toString("UTF-8"); } }
    private static void write(File f, String s) throws IOException { File t = new File(f.getPath() + ".tmp"); try (FileOutputStream o = new FileOutputStream(t)) { o.write(s.getBytes(StandardCharsets.UTF_8)); } if (!t.renameTo(f)) throw new IOException("could not save"); }
    @SuppressWarnings("unused") private static String host(String u) { return Uri.parse(u).getHost(); }
}
