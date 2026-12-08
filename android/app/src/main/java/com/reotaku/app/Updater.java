/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.function.Consumer;

/**
 * Updates from the project's own GitHub releases. Nothing happens without the viewer: the page shows "update available", the
 * download starts on their yes, and Android itself asks before installing (and refuses an APK signed with another key).
 */
final class Updater {
    private static final String TAG = "Updater", ACTION = "com.reotaku.app.UPDATE_STATUS";
    // The public download page is the primary manifest: it is not subject to GitHub's
    // unauthenticated API limit (60 requests per hour per IP), which left some users
    // with no update prompt at all. GitHub remains the fallback.
    private static final String PUBLIC_FEED = "https://reotaku-update-feed.vercel.app/update.json";
    // the download page publishes its own update.json beside the APKs; when the two disagree the newer one wins, so a
    // release that refreshed only one of them (2.4.2 did) still reaches everyone
    private static final String SITE_FEED = "https://reotaku-descargar.vercel.app/update.json";
    private final Activity activity;
    private final Consumer<JSONObject> send;
    private volatile String url;
    private volatile boolean busy;
    private volatile boolean awaitingPermission;
    private volatile boolean skipPermissionScreen;

    Updater(Activity activity, Consumer<JSONObject> send) { this.activity = activity; this.send = send; }

    void check() {
        new Thread(() -> {
            try {
                if (!BuildConfig.UPDATE_FEED.isEmpty()) { checkFeed(BuildConfig.UPDATE_FEED); return; }
                try { checkFeed(newestFeed()); }
                catch (Exception feed) {
                    Log.i(TAG, "feed check failed: " + feed.getMessage());
                    checkGitHub();
                }
            } catch (Exception e) { Log.i(TAG, "no update information: " + e.getMessage()); }
        }, "update-check").start();
    }

    private void checkGitHub() throws Exception {
        JSONObject r = new JSONObject(new String(get("https://api.github.com/repos/" + BuildConfig.UPDATE_REPO + "/releases/latest"), StandardCharsets.UTF_8));
        String version = r.optString("tag_name").replaceFirst("^[^0-9]*", "").replaceFirst("[^0-9.].*$", "");
        if (r.optBoolean("draft") || !newer(version, BuildConfig.VERSION_NAME)) return;
        JSONObject pick = null, fallbackPhone = null;
        JSONArray as = r.optJSONArray("assets");
        boolean arm64 = Build.SUPPORTED_ABIS.length > 0 && "arm64-v8a".equals(Build.SUPPORTED_ABIS[0]);
        for (int i = 0; as != null && i < as.length(); i++) {
            JSONObject a = as.getJSONObject(i);
            String n = a.optString("name").toLowerCase(Locale.ROOT);
            if (!n.endsWith(".apk")) continue;
            boolean forTv = n.contains("-tv"), uni = n.contains("universal");
            if (BuildConfig.TV_ONLY) {
                if (forTv) { pick = a; break; }
            } else if (!forTv) {
                if (fallbackPhone == null) fallbackPhone = a;
                if (arm64 ? !uni : uni) { pick = a; break; }
            }
        }
        if (pick == null && !BuildConfig.TV_ONLY) pick = fallbackPhone;
        if (pick == null) return;
        String u = pick.optString("browser_download_url");
        if (!u.startsWith("https://github.com/" + BuildConfig.UPDATE_REPO + "/releases/download/")) return;
        url = u;
        send.accept(new JSONObject().put("type", "update").put("version", version).put("notes", r.optString("body")).put("size", pick.optLong("size")).put("url", u));
    }

    private String newestFeed() throws Exception {
        String best = null, bestVersion = "0";
        for (String f : new String[] { PUBLIC_FEED, SITE_FEED }) {
            try {
                String v = new JSONObject(new String(get(f), StandardCharsets.UTF_8)).optString("version", "0");
                if (best == null || newer(v, bestVersion)) { best = f; bestVersion = v; }
            } catch (Exception e) { Log.i(TAG, "feed " + f + ": " + e.getMessage()); }
        }
        if (best == null) throw new IOException("no feed answered");
        return best;
    }

    private void checkFeed(String feed) throws Exception {
        JSONObject f = new JSONObject(new String(get(feed), StandardCharsets.UTF_8));
        boolean a64 = Build.SUPPORTED_ABIS.length > 0 && "arm64-v8a".equals(Build.SUPPORTED_ABIS[0]);
        String key = BuildConfig.TV_ONLY ? "tv" : a64 ? "phone" : "universal";
        // phone and TV can be released apart: "phone_version" / "tv_version" win over the shared "version"
        String version = f.optString(BuildConfig.TV_ONLY ? "tv_version" : "phone_version", f.optString("version"));
        if (!newer(version, BuildConfig.VERSION_NAME)) return;
        String name = f.optString(key);
        if ((name == null || name.isEmpty()) && !BuildConfig.TV_ONLY && "universal".equals(key)) {
            key = "phone";
            name = f.optString(key);
        }
        String base = "https://github.com/" + BuildConfig.UPDATE_REPO + "/releases/";
        if (name.startsWith(base)) {
            // GitHub release asset: the browser fallback uses the same source.
            url = name;
        } else if (name.matches("[a-z0-9.-]+[.]apk")) {
            url = new URL(new URL(feed), name).toString();
        } else return;
        // the TV app has its own release notes when the feed gives them ("tv_notes", "tv_notes_i18n")
        String nk = BuildConfig.TV_ONLY && f.has("tv_notes") ? "tv_notes" : "notes";
        send.accept(new JSONObject().put("type", "update").put("version", version).put("notes", f.optString(nk)).put("i18n", f.optJSONObject(nk + "_i18n") == null ? new JSONObject() : f.optJSONObject(nk + "_i18n")).put("size", f.optLong(key + "_size", f.optLong("size"))).put("url", url).put("auto", false));
    }

    /** Called when the app comes back from the "install unknown apps" screen. */
    void onResume() {
        if (awaitingPermission && !busy && url != null && canInstall()) {
            awaitingPermission = false;
            install();
        }
    }

    static boolean newer(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int p = i < x.length ? num(x[i]) : 0, q = i < y.length ? num(y[i]) : 0;
            if (p != q) return p > q;
        }
        return false;
    }

    private static int num(String s) { try { return Integer.parseInt(s.replaceAll("\\D", "")); } catch (Exception e) { return 0; } }

    void install() {
        if (busy) return;
        if (url == null) { progress("error", 0); check(); return; }
        if (!canInstall() && !skipPermissionScreen) {
            awaitingPermission = true;
            progress("permission", 0);
            try { activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + activity.getPackageName()))); return; }
            // Many Android TV / Google TV sets have no "install unknown apps" screen: the update used to stop here with
            // an error. Go on with the install instead; Android asks for the permission itself when the session commits.
            catch (Exception e) { awaitingPermission = false; skipPermissionScreen = true; }
        }
        awaitingPermission = false;
        busy = true;
        progress("download", 0);
        new Thread(() -> {
            // 1) download to a file, trying GitHub and then the download site (some networks block or stall GitHub's CDN)
            java.io.File apk = new java.io.File(activity.getCacheDir(), "update.apk");
            String name = url.substring(url.lastIndexOf('/') + 1);
            String[] sources = { url, "https://reotaku-descargar.vercel.app/" + name };
            Exception last = null;
            boolean got = false;
            for (int round = 0; round < 2 && !got; round++) {
                for (String src : sources) {
                    try { download(src, apk); got = true; break; }
                    catch (Exception e) { last = e; Log.w(TAG, "download " + src + ": " + e); }
                }
            }
            if (!got) { busy = false; Log.w(TAG, "update download failed", last); progress("error", 0); return; }
            // 2) install through a session; 3) if the set refuses, hand the file to the system installer
            try { sessionInstall(apk); }
            catch (Exception e) { Log.w(TAG, "session install failed, using system installer", e); systemInstall(apk); }
        }, "update").start();
    }

    private void download(String src, java.io.File to) throws Exception {
        HttpURLConnection c = open(src);
        long total = c.getContentLengthLong(), done = 0, told = 0;
        try (InputStream in = c.getInputStream(); OutputStream out = new java.io.FileOutputStream(to)) {
            byte[] b = new byte[65536];
            for (int n; (n = in.read(b)) > 0; ) {
                out.write(b, 0, n); done += n;
                if (System.currentTimeMillis() - told > 250) { told = System.currentTimeMillis(); progress("download", total > 0 ? (int) (done * 100 / total) : 0); }
            }
        }
        if (done < 500_000 || (total > 0 && done != total)) throw new IOException("incomplete download " + done + "/" + total);
        // must be an APK (zip) for this very app
        android.content.pm.PackageInfo pk = activity.getPackageManager().getPackageArchiveInfo(to.getPath(), 0);
        if (pk == null || !activity.getPackageName().equals(pk.packageName)) throw new IOException("not an update for this app");
    }

    private void sessionInstall(java.io.File apk) throws Exception {
        PackageInstaller pi = activity.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(activity.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (InputStream in = new java.io.FileInputStream(apk); OutputStream out = s.openWrite("app", 0, apk.length())) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                s.fsync(out);
            }
            progress("install", 100);
            fallbackApk = apk;
            listen();
            Intent back = new Intent(ACTION).setPackage(activity.getPackageName());
            s.commit(PendingIntent.getBroadcast(activity, id, back, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
        } catch (Exception e) { try { pi.abandonSession(id); } catch (Exception ignored) { } throw e; }
    }

    private volatile java.io.File fallbackApk;

    /** The classic way: Android's own installer screen opens on the downloaded file. Works on every set that can sideload. */
    private void systemInstall(java.io.File apk) {
        activity.runOnUiThread(() -> {
            try {
                Uri u = androidx.core.content.FileProvider.getUriForFile(activity, activity.getPackageName() + ".updates", apk);
                Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(i);
                busy = false;
                progress("install", 100);
            } catch (Exception e) {
                Log.w(TAG, "system installer", e);
                busy = false;
                progress("error", 0);
            }
        });
    }

    private void listen() {
        BroadcastReceiver rx = new BroadcastReceiver() {
            @Override public void onReceive(Context x, Intent i) {
                int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (ask != null) try { activity.startActivity(ask); return; } catch (Exception ignored) { }
                    try { activity.unregisterReceiver(this); } catch (Exception ignored) { }
                    if (fallbackApk != null) { systemInstall(fallbackApk); return; }
                    busy = false; progress("error", 0);
                    return;
                }
                busy = false;
                try { activity.unregisterReceiver(this); } catch (Exception ignored) { }
                if (st == PackageInstaller.STATUS_FAILURE_ABORTED) progress("cancel", 0);
                else if (st != PackageInstaller.STATUS_SUCCESS) { Log.w(TAG, "session status " + st + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)); if (fallbackApk != null) systemInstall(fallbackApk); else progress("error", 0); }
            }
        };
        IntentFilter f = new IntentFilter(ACTION);
        if (Build.VERSION.SDK_INT >= 33) activity.registerReceiver(rx, f, Context.RECEIVER_NOT_EXPORTED); else activity.registerReceiver(rx, f);
    }

    private void progress(String state, int p) { try { send.accept(new JSONObject().put("type", "updateState").put("state", state).put("p", p)); } catch (Exception ignored) { } }

    private static HttpURLConnection open(String u) throws Exception {
        for (int hop = 0; hop < 5; hop++) {
            URL x = new URL(u);
            String h = x.getHost();
            // The feed itself and the APK it names must come from the feed host.
            // Public builds use the download site; private QA builds may use a LAN feed.
            String feedUrl = !BuildConfig.UPDATE_FEED.isEmpty() ? BuildConfig.UPDATE_FEED : PUBLIC_FEED;
            URL feed = new URL(feedUrl);
            boolean privateFeed = !BuildConfig.UPDATE_FEED.isEmpty();
            boolean siteHost = BuildConfig.UPDATE_FEED.isEmpty() && "https".equals(x.getProtocol()) && h.equals(new URL(SITE_FEED).getHost());
            if ((siteHost || h.equals(feed.getHost()) && x.getPort() == feed.getPort())
                    && (privateFeed || "https".equals(x.getProtocol()))) {
                HttpURLConnection c = (HttpURLConnection) x.openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(6000);
                c.setReadTimeout(30000);
                c.setRequestProperty("User-Agent", "app-updater");
                if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
                return c;
            }
            if (!"https".equals(x.getProtocol()) || !(h.equals("github.com") || h.equals("api.github.com") || h.endsWith(".githubusercontent.com"))) throw new SecurityException("unexpected host");
            HttpURLConnection c = (HttpURLConnection) x.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(12000);
            c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent", "app-updater");
            int s = c.getResponseCode();
            if (s >= 300 && s < 400) { u = c.getHeaderField("Location"); c.disconnect(); continue; }
            if (s != 200) throw new IOException("HTTP " + s);
            return c;
        }
        throw new IOException("too many redirects");
    }

    private boolean canInstall() {
        return Build.VERSION.SDK_INT < 26 || activity.getPackageManager().canRequestPackageInstalls();
    }

    private static byte[] get(String u) throws Exception {
        try (InputStream in = open(u).getInputStream()) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0 && o.size() < 2_000_000; ) o.write(b, 0, n);
            return o.toByteArray();
        }
    }
}
