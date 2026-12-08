/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.annotation.SuppressLint;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.os.Parcel;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.app.AlertDialog;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.ServiceWorkerClientCompat;
import androidx.webkit.ServiceWorkerControllerCompat;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONObject;

import java.util.Arrays;
import java.net.URL;
import java.net.HttpURLConnection;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

/**
 * RE:OTAKU for Android. The interface is the RE:OTAKU front-end bundled in the APK and served by {@link LocalOrigin}
 * on the device; it never loads the live website. This activity adds what a phone app needs: edge-to-edge system
 * bars, Android back, fullscreen video, connectivity state, system-browser sign-in, the share sheet,
 * the file picker and pop-up blocking for third-party embeds.
 */
public class WebActivity extends AppCompatActivity {
    private static final String TAG = "ReotakuApp";
    private static final String AUTH_SCHEME = "com.reotaku.app";
    // external sites a tap may open in the system browser; anything else trying to open (e.g. embed ads) is dropped
    private static final Set<String> EXTERNAL_OK = new HashSet<>(Arrays.asList(
            "youtube.com", "youtu.be", "myanimelist.net", "anilist.co", "kitsu.app", "kitsu.io", "themoviedb.org",
            "RE:OTAKU.com", "RE:OTAKU.com", "hidive.com", "x.com", "twitter.com", "discord.com", "discord.gg",
            "giphy.com", "animefillerlist.com", "wikipedia.org", "instagram.com", "RE:OTAKU.com", "reddit.com",
            "github.com", "reotaku-descargar.vercel.app"));
    // (ani.pm is not on the list: the only pages it would open are the embed's own pop-ups)

    private FrameLayout root, page, fullscreen;
    private boolean playerImmersive;
    private boolean videoPlayingForPip;
    private boolean autoPipEnabled = true;
    private boolean lowRamDevice;
    private float savedBrightness = -1f;
    private WebView web;
    private TextView networkStatus;
    /** The page's language for the few native messages (Spanish only for "es"; English for every other choice). */
    private volatile String uiLang = "es";
    private String say(String es, String en) { return "es".equals(uiLang) ? es : en; }
    private Boolean connected;
    private final Runnable hideNetworkStatus = () -> networkStatus.setVisibility(View.GONE);
    private LocalOrigin origin;
    private JavaScriptReplyProxy reply;
    private View customView;
    private WebChromeClient.CustomViewCallback customCallback;
    private ValueCallback<Uri[]> fileCallback;
    private byte[] libraryBackup;
    private final ActivityResultLauncher<String> saveLibraryBackup = registerForActivityResult(
            new ActivityResultContracts.CreateDocument("application/json") {
                @Override public Intent createIntent(android.content.Context context, String name) {
                    Intent intent = super.createIntent(context, name);
                    if (name.endsWith(".xml")) intent.setType("application/xml");
                    return intent;
                }
            }, uri -> {
                byte[] data = libraryBackup;
                libraryBackup = null;
                if (uri == null || data == null) return;
                new Thread(() -> {
                    boolean saved = false;
                    try (OutputStream output = getContentResolver().openOutputStream(uri, "wt")) {
                        if (output != null) {
                            output.write(data);
                            output.flush();
                            saved = true;
                        }
                    } catch (IOException | SecurityException e) {
                        saved = false;
                        Log.w(TAG, "Could not save library backup", e);
                    }
                    String result = saved ? say("Copia de la biblioteca guardada", "Library backup saved") : say("No se pudo guardar la copia", "Couldn't save the backup");
                    runOnUiThread(() -> android.widget.Toast.makeText(this, result, android.widget.Toast.LENGTH_SHORT).show());
                }, "reotaku-backup").start();
            });
    private ConnectivityManager.NetworkCallback netCallback;
    private Insets bars = Insets.NONE;
    private int gestureInsetBottom;
    private boolean playerFs = false;
    private int savedPadL, savedPadT, savedPadR, savedPadB;
    private final Handler main = new Handler(Looper.getMainLooper());
    private static final String NAV_PREFS = "reotaku-navigation";
    private static final String KEY_LAST_ROUTE = "lastRoute";
    /* Remembers the route and scroll position inside the page, so any reload (state skipped for size,
       renderer lost) puts the user back where they were instead of at the start page. */
    private static final String RESUME_JS =
            "(function(){var K='__reotaku_resume',t=0;" +
            "function saveNow(){try{localStorage.setItem(K,JSON.stringify({h:location.hash||'#/',y:Math.round(window.scrollY||0)}))}catch(e){}}" +
            "function save(){clearTimeout(t);t=setTimeout(saveNow,500)}" +
            "addEventListener('scroll',save,{passive:true});addEventListener('hashchange',saveNow);addEventListener('pagehide',saveNow);addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')saveNow()});" +
            "function restore(){var d=null;try{d=JSON.parse(localStorage.getItem(K)||'null')}catch(e){return}" +
            "if(!d||!d.h||(location.hash||'#/')!==d.h)return;if(d.y>0)setTimeout(function(){try{window.scrollTo(0,d.y)}catch(e){}},350)}" +
            "if(document.readyState==='complete')restore();else addEventListener('load',restore);})();";
    private String lastRoute;

    private final ActivityResultLauncher<Intent> pickFile = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), res -> {
        if (fileCallback == null) return;
        fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res.getResultCode(), res.getData()));
        fileCallback = null;
    });

    private boolean tv;
    private TvPlayer tvPlayer;
    private ExtensionHost extensions;

    /** A television, whatever it calls itself. Many Android TV boxes, projectors and sticks run the phone APK and do not
     *  report UI_MODE_TYPE_TELEVISION, so they got the touch phone interface on a big landscape screen (heavy, laggy,
     *  giant cards). Leanback support or no touchscreen at all means a remote-driven screen: it gets the TV interface. */
    private boolean isTvDevice() {
        if (BuildConfig.TV_ONLY) return true;
        if ((getResources().getConfiguration().uiMode & Configuration.UI_MODE_TYPE_MASK) == Configuration.UI_MODE_TYPE_TELEVISION) return true;
        android.content.pm.PackageManager pm = getPackageManager();
        if (pm.hasSystemFeature(android.content.pm.PackageManager.FEATURE_LEANBACK)
                || pm.hasSystemFeature("android.software.leanback_only")) return true;
        return !pm.hasSystemFeature(android.content.pm.PackageManager.FEATURE_TOUCHSCREEN)
                && !pm.hasSystemFeature("org.chromium.arc") && !pm.hasSystemFeature("org.chromium.arc.device_management");
    }

    @Override
    protected void onCreate(@Nullable Bundle saved) {
        EdgeToEdge.enable(this, SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT));
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        if (android.os.Build.VERSION.SDK_INT >= 29) {
            getWindow().setNavigationBarContrastEnforced(false);
        }
        super.onCreate(saved);
        // The pages are laid out for an upright phone; only the full-screen player turns. Tablets and TV rotate freely.
        tv = isTvDevice();
        if (tv) setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);
        else if (getResources().getConfiguration().smallestScreenWidthDp < 600) setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        // Enable remote profiling before constructing the first WebView in debug builds.
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        origin = new LocalOrigin(getApplicationContext());

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        page = new FrameLayout(this);
        fullscreen = new FrameLayout(this);
        fullscreen.setBackgroundColor(Color.BLACK);
        fullscreen.setVisibility(View.GONE);
        root.addView(page, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        root.addView(fullscreen, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (saved == null) addLaunchCover();
        logWebView();
        main.postDelayed(this::checkBoot, 20_000); // a page that never starts must not leave a silent black screen
        // The cover already shows the same mark in the same place: drop the system splash without its fade.
        if (android.os.Build.VERSION.SDK_INT >= 31) getSplashScreen().setOnExitAnimationListener(v -> v.remove());
        setContentView(root);
        // Keep Android's system navigation available in normal phone/tablet mode.
        // The native inset listener reserves its space; fullscreen remains immersive.
        applyImmersive(false);

        // edge-to-edge: the window draws behind transparent bars; the page area is inset by the real bar,
        // cutout and keyboard sizes so nothing of the site's layout sits under them
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            // Draw truly edge-to-edge on all mobile screens (behind transparent status & navigation bars),
            // reserving bottom space via --sab for floating controls while still lifting for the on-screen keyboard.
            boolean imeOpen = insets.isVisible(WindowInsetsCompat.Type.ime());
            int bottomPadding = tv ? Math.max(bars.bottom, ime.bottom) : (imeOpen ? ime.bottom : 0);
            gestureInsetBottom = tv ? 0 : Math.max(0, bars.bottom - bottomPadding);
            savedPadL = bars.left; savedPadT = tv ? bars.top : 0; savedPadR = bars.right; savedPadB = bottomPadding;
            if (!tv && playerFs) {
                page.setPadding(0, 0, 0, 0);
            } else {
                page.setPadding(savedPadL, savedPadT, savedPadR, savedPadB);
            }
            if (tvPlayer != null && !tv) tvPlayer.setTopInset(bars.top);
            pushInsets();
            return tv ? WindowInsetsCompat.CONSUMED : new WindowInsetsCompat.Builder(insets).setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, bars.top, 0, 0)).setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.NONE).setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE).build();
        });

        web = createWebView();
        // Unified Media3 ExoPlayer surface behind the WebView for BOTH Android TV (SurfaceView) & Mobile (TextureView)
        tvPlayer = new TvPlayer(this, page, this::send, !tv);
        page.setBackgroundColor(Color.BLACK);
        if (!tv) {
            web.setOnScrollChangeListener((v, scrollX, scrollY, oldScrollX, oldScrollY) -> {
                if (tvPlayer != null) tvPlayer.onWebScroll(scrollX, scrollY);
            });
        }
        page.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        LocalOrigin.clearWebCache = () -> runOnUiThread(() -> { if (web != null) web.clearCache(true); });
        // After an update the WebView must not keep the previous version's interface files (they are cached as immutable).
        try {
            long code = android.os.Build.VERSION.SDK_INT >= 28 ? getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode() : getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
            android.content.SharedPreferences vp = getSharedPreferences("reotaku_build", MODE_PRIVATE);
            if (vp.getLong("code", -1) != code) { if (web != null) web.clearCache(true); vp.edit().putLong("code", code).apply(); Log.i(TAG, "new build " + code + ": web cache cleared"); }
        } catch (Exception e) { Log.w(TAG, "build check", e); }

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { onBack(); }
        });
        addNetworkStatus();
        watchNetwork();

        // On TV a killed app (task killer, low-memory box) always reopens at Home instead of the last page it showed.
        if (!tv && saved != null && web.restoreState(saved) != null) return;
        Intent launchIntent = getIntent();
        // A fresh launch (after the app was closed from Recents) starts at Home; a page Android itself reclaimed in the
        // background comes back through restoreState() above.
        loadApp(startUrl(launchIntent));
        handleAuthIntent(getIntent());
    }

    @SuppressLint({"SetJavaScriptEnabled", "RequiresFeature"})
    // Older Android System WebViews (before ~Chrome 120) report env(safe-area-inset-top) as 0 even though the page draws
    // under the status bar, so the page's own top controls landed under the clock and icons (seen on Android 12 / WebView 91).
    // The page reads var(--sat, env(safe-area-inset-top)); the real status bar height is handed over here.
    private void pushInsets() {
        if (tv || web == null) return;
        float d = getResources().getDisplayMetrics().density;
        String tier = (lowRamDevice ? "r.classList.add('app-low-ram');" : "")
                + "try{var _p=localStorage.getItem('reotaku:reducedBlur');"
                + "if(_p==='1')r.classList.add('app-reduced-blur');"
                + "else if(_p==='0')r.classList.add('app-blur-force');}catch(e){}";
        js("var r=document.documentElement;if(r){r.style.setProperty('--sat','" + Math.round(bars.top / d)
                + "px');" + tier + "}if(window.REOTAKU_APP&&window.REOTAKU_APP.setGestureInset)"
                + "window.REOTAKU_APP.setGestureInset(" + (gestureInsetBottom / d) + ")");
    }

    private WebView createWebView() {
        WebView w = new WebView(this);
        w.setBackgroundColor(Color.BLACK);
        w.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        // Respect the page's device-width viewport on phones and tablets.
        s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true);
        boolean television = tv;
        s.setUserAgentString(s.getUserAgentString() + " RE-OTAKU-Android/" + BuildConfig.VERSION_NAME
                + (television ? " REOTAKU-TV" : ""));
        if (television) w.requestFocus();
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(w, true); // the ani.pm player keeps its own settings

        // origin-restricted message channel: only the app's own page (not embedded players) can use it
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(w, "ReotakuNative", Collections.singleton(LocalOrigin.ORIGIN),
                    (view, message, sourceOrigin, isMainFrame, replyProxy) -> {
                        if (!isMainFrame) return;
                        reply = replyProxy;
                        onPageMessage(message);
                    });
        }
        lowRamDevice = false;
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE);
            if (am != null) {
                android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo();
                am.getMemoryInfo(mi);
                lowRamDevice = am.isLowRamDevice() || (mi.totalMem > 0 && mi.totalMem <= 4_500_000_000L);
            }
        } catch (Exception ignored) {}
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            String perfTierJs = "(function(){var a=function(){try{"
                    + "var r=document.documentElement;if(!r)return;"
                    + "var pref=localStorage.getItem('reotaku:reducedBlur');"
                    + (lowRamDevice ? "r.classList.add('app-low-ram');" : "")
                    + "if(pref==='1')r.classList.add('app-reduced-blur');"
                    + "else if(pref==='0')r.classList.add('app-blur-force');"
                    + "}catch(e){}};a();document.addEventListener('DOMContentLoaded',a);})();";
            WebViewCompat.addDocumentStartJavaScript(w, perfTierJs + RESUME_JS, Collections.singleton(LocalOrigin.ORIGIN));
        }
        // the page's service worker fetches go through the same local origin
        if (WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_BASIC_USAGE)
                && WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST)) {
            ServiceWorkerControllerCompat.getInstance().setServiceWorkerClient(new ServiceWorkerClientCompat() {
                @Override public WebResourceResponse shouldInterceptRequest(@NonNull WebResourceRequest request) { return origin.handle(request); }
            });
        }

        w.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) { return origin.handle(request); }
            @Override public void doUpdateVisitedHistory(WebView view, String url, boolean isReload) { rememberRoute(url); }
            @Override public void onPageCommitVisible(WebView view, String url) { pushInsets(); }
            @Override public void onPageFinished(WebView view, String url) { pushInsets(); }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                String scheme = u.getScheme() == null ? "" : u.getScheme();
                if (AUTH_SCHEME.equals(scheme)) { handleAuthUri(u); return true; }
                if (LocalOrigin.isOrigin(u)) {
                    // the site sends sign-in to /api/auth/oauth/<provider>/start: in the app it goes through the system browser
                    java.util.regex.Matcher m = java.util.regex.Pattern.compile("^/api/auth/oauth/(google|discord)/start$").matcher(u.getPath() == null ? "" : u.getPath());
                    if (m.find()) { js("window.__appOAuth && __appOAuth('" + m.group(1) + "')"); return true; }
                    return false;
                }
                if (!request.isForMainFrame()) return false;          // embeds navigate inside their own frames
                if (request.hasGesture()) { if (inAppHost(u)) openInAppWindow(u, false); else openExternal(u); } else Log.i(TAG, "blocked navigation " + u);
                return true;                                            // the app's page never leaves the app origin
            }

            @Override public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
                Log.w(TAG, "renderer gone, restarting page");
                if (tvPlayer != null) tvPlayer.stop();
                clearPlayerFs();
                if (playerImmersive) setPlayerImmersive(false);
                page.removeView(web); web.destroy();
                web = createWebView();
                if (!tv && android.os.Build.VERSION.SDK_INT >= 23) {
                    web.setOnScrollChangeListener((v, scrollX, scrollY, oldScrollX, oldScrollY) -> {
                        if (tvPlayer != null) tvPlayer.onWebScroll(scrollX, scrollY);
                    });
                }
                page.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                networkStatus.bringToFront();
                web.loadUrl(LocalOrigin.ORIGIN + "/");
                return true;
            }
        });

        w.setWebChromeClient(new WebChromeClient() {
            @Override public void onShowCustomView(View view, CustomViewCallback callback) { enterFullscreen(view, callback); }
            @Override public void onHideCustomView() { exitFullscreen(); }

            @Override public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                if (!isUserGesture) return false;                       // pop-ups without a tap are always refused
                WebView probe = new WebView(WebActivity.this);
                probe.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                        Uri u = r.getUrl();
                        String p = u.getPath() == null ? "" : u.getPath();
                        if (LocalOrigin.isOrigin(u) && p.matches("^/api/auth/oauth/(google|discord)/start$")) js("window.__appOAuth && __appOAuth('" + p.split("/")[4] + "')");
                        else if (LocalOrigin.isOrigin(u)) web.loadUrl(u.toString());
                        else if (inAppHost(u)) openInAppWindow(u, false);
                        else openExternal(u);
                        main.post(v::destroy);
                        return true;
                    }
                });
                ((WebView.WebViewTransport) resultMsg.obj).setWebView(probe);
                resultMsg.sendToTarget();
                return true;
            }

            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent pick = params.createIntent();
                // FB-13: MediaStore types .xml as text/xml, which WebView's filter leaves out; list both XML types.
                Set<String> types = new HashSet<>(Arrays.asList(params.getAcceptTypes()));
                if (types.contains("application/xml") || types.contains("text/xml") || types.contains(".xml")) {
                    types.removeIf(t -> !t.contains("/"));
                    types.add("application/xml"); types.add("text/xml");
                    pick.setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
                }
                try { pickFile.launch(pick); } catch (ActivityNotFoundException e) { fileCallback = null; callback.onReceiveValue(null); return false; }
                return true;
            }

            // camera / microphone are not used by the app (voice rooms are paused on RE:OTAKU)
            @Override public void onPermissionRequest(PermissionRequest request) { request.deny(); }

            @Override public boolean onConsoleMessage(ConsoleMessage m) {
                if (BuildConfig.DEBUG) Log.d("ReotakuJS", m.messageLevel() + " " + m.message() + " @" + m.sourceId() + ":" + m.lineNumber());
                return true;
            }
        });
        return w;
    }

    /* ---------------- session continuity ---------------- */
    private void rememberRoute(String url) {
        if (url == null || !url.startsWith(LocalOrigin.ORIGIN)) return;
        String path = Uri.parse(url).getPath();
        if (path != null && path.startsWith("/api/")) return;   // data endpoint, not a page
        lastRoute = url;
    }

    /* ---------------- start, deep links, sign-in ---------------- */
    private void loadApp(String entry) {
        if (tvPlayer != null) tvPlayer.stop();
        clearPlayerFs();
        if (playerImmersive) setPlayerImmersive(false);
        // Start from packaged HTML even when an older service worker still controls the web URL.
        try (BufferedReader input = new BufferedReader(new InputStreamReader(
                getAssets().open(tv ? "site/tv/index.html" : "site/index.html"), StandardCharsets.UTF_8))) {
            StringBuilder html = new StringBuilder();
            char[] buffer = new char[4096];
            int length;
            while ((length = input.read(buffer)) != -1) html.append(buffer, 0, length);
            web.loadDataWithBaseURL(entry, html.toString(), "text/html", null, entry);
        } catch (IOException error) {
            Log.e(TAG, "Could not read the bundled entry page", error);
            web.loadUrl(entry);
        }
    }

    private String startUrl(Intent i) {
        if (tv) return LocalOrigin.ORIGIN + "/tv/";
        String entry = LocalOrigin.ORIGIN + "/?app=" + BuildConfig.VERSION_CODE;
        Uri d = i == null ? null : i.getData();
        if (d != null && LocalOrigin.isOrigin(d)) {
            String path = d.getPath() == null ? "/" : d.getPath();
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("^/anime/(\\d+)").matcher(path);
            if (m.find()) return entry + "#/title/" + m.group(1);
            return entry + (d.getFragment() != null ? "#" + d.getFragment() : "");
        }
        return entry;
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (handleAuthIntent(intent)) return;
        Uri d = intent.getData();
        if (d != null && LocalOrigin.isOrigin(d)) loadApp(startUrl(intent));
    }

    private boolean handleAuthIntent(Intent i) {
        Uri d = i == null ? null : i.getData();
        if (d == null) return false;
        // the sign-up email lands on https://reotaku.com/auth/confirm/?code=…; when Android hands that link to the app
        // directly, finish the sign-in the same way as the custom-scheme callback
        if ("https".equals(d.getScheme()) && "reotaku.com".equals(hostOf(d)) && d.getPath() != null && d.getPath().startsWith("/auth/confirm")
                && (d.getQueryParameter("code") != null || d.getQueryParameter("error") != null)) {
            String q = d.getEncodedQuery();
            handleAuthUri(Uri.parse(AUTH_SCHEME + "://auth-callback?" + q));
            return true;
        }
        if (!AUTH_SCHEME.equals(d.getScheme())) return false;
        handleAuthUri(d);
        return true;
    }

    private String pendingAniListCallback;
    private int aniListCallbackAttempts;

    private void handleAuthUri(Uri u) {
        if ("anilist-callback".equals(u.getHost())) {
            pendingAniListCallback = u.toString();
            aniListCallbackAttempts = 0;
            deliverAniListCallback();
            return;
        }
        // the page finishes the PKCE exchange itself (the verifier never leaves app storage). Deliver it exactly once,
        // and wait for the page on a cold start (the email link may launch the app from scratch on a slow phone).
        pendingAuthCallback = u.toString();
        authCallbackAttempts = 0;
        deliverAuthCallback();
    }

    private String pendingAuthCallback;
    private int authCallbackAttempts;

    private void deliverAuthCallback() {
        if (pendingAuthCallback == null || web == null) return;
        if (++authCallbackAttempts > 120) { pendingAuthCallback = null; return; }
        String callback = pendingAuthCallback;
        // wait for the launch cover to lift, so the result (profile, or why it failed) is visible instead of behind it
        if (launchCover != null) { main.postDelayed(this::deliverAuthCallback, 250); return; }
        web.evaluateJavascript("typeof window.__appAuthCallback==='function'", ready -> {
            if (!callback.equals(pendingAuthCallback)) return;
            if ("true".equals(ready)) {
                pendingAuthCallback = null;
                js("window.__appAuthCallback(" + JSONObject.quote(callback) + ")");
            } else if (!isFinishing() && !isDestroyed()) {
                main.postDelayed(this::deliverAuthCallback, 250);
            }
        });
    }

    private void deliverAniListCallback() {
        if (pendingAniListCallback == null || web == null) return;
        if (++aniListCallbackAttempts > 60) { pendingAniListCallback = null; return; }
        String callback = pendingAniListCallback;
        web.evaluateJavascript("typeof window.__appAniListCallback==='function'", ready -> {
            if (!callback.equals(pendingAniListCallback)) return;
            if ("true".equals(ready)) {
                pendingAniListCallback = null;
                js("window.__appAniListCallback(" + JSONObject.quote(callback) + ")");
            } else if (!isFinishing() && !isDestroyed()) {
                main.postDelayed(this::deliverAniListCallback, 250);
            }
        });
    }

    private void openAuth(String url) {
        Uri u = Uri.parse(url);
        if (!"https".equals(u.getScheme())) return;
        CustomTabsIntent tab = new CustomTabsIntent.Builder()
                .setDefaultColorSchemeParams(new CustomTabColorSchemeParams.Builder().setToolbarColor(Color.BLACK).build())
                .setShowTitle(true).build();
        try { tab.launchUrl(this, u); } catch (ActivityNotFoundException e) { openExternal(u); }
    }

    /* ---------------- in-app window: AniList sign-in, AniList / MyAnimeList / YouTube pages ----------------
       Nothing leaves the app: these pages open in a window of their own over it (TVs rarely have a browser, and on
       a phone the browser round trip lost people). A slim bar shows where you are and closes it; Back goes back
       inside the page first. A sign-in only lets anilist.co load as the page and catches the implicit-grant
       redirect com.reotaku.app://anilist-callback, handed to the page exactly like the phone's deep link. */
    private static final Set<String> IN_APP = new HashSet<>(Arrays.asList("anilist.co", "myanimelist.net", "youtube.com", "youtu.be", "kitsu.app"));
    private FrameLayout signInBox;
    private WebView signIn;
    private boolean signInAuth;
    private String signInUrl;
    private int signInRetries;

    static boolean inAppHost(Uri u) {
        String h = u.getHost() == null ? "" : u.getHost().toLowerCase(java.util.Locale.ROOT);
        for (String x : IN_APP) if (h.equals(x) || h.endsWith("." + x)) return "https".equals(u.getScheme()) || "http".equals(u.getScheme());
        return false;
    }

    private void openSignInWindow(String url) {
        Uri u = Uri.parse(url);
        if (!"https".equals(u.getScheme()) || !"anilist.co".equals(u.getHost()) || !"/api/v2/oauth/authorize".equals(u.getPath())) return;
        openInAppWindow(u, true);
    }

    private static String hostOf(Uri u) { return u.getHost() == null ? "" : u.getHost().replaceFirst("^www\\.", ""); }

    @SuppressLint("SetJavaScriptEnabled")
    private void openInAppWindow(Uri u, boolean auth) {
        if (tvPlayer != null) tvPlayer.pause(true);
        if (signIn != null) closeSignInWindow(false);
        signInAuth = auth; signInUrl = u.toString(); signInRetries = 0;
        float d = getResources().getDisplayMetrics().density;
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(Color.rgb(11, 11, 13));
        box.setClickable(true);
        FrameLayout bar = new FrameLayout(this);
        int barH = Math.round((tv ? 72 : 56) * d);
        TextView where = new TextView(this);
        where.setText(hostOf(u));
        where.setTextColor(Color.argb(220, 255, 255, 255)); where.setTextSize(tv ? 20 : 15); where.setTypeface(Typeface.DEFAULT_BOLD);
        where.setGravity(Gravity.CENTER_VERTICAL); where.setPadding(Math.round(20 * d), 0, Math.round(72 * d), 0); where.setSingleLine(true);
        bar.addView(where, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, barH));
        TextView close = new TextView(this);
        close.setText("✕"); close.setTextColor(Color.WHITE); close.setTextSize(tv ? 22 : 18); close.setGravity(Gravity.CENTER);
        GradientDrawable disc = new GradientDrawable(); disc.setShape(GradientDrawable.OVAL); disc.setColor(Color.argb(60, 255, 255, 255));
        close.setBackground(disc); close.setFocusable(true); close.setContentDescription("Close");
        close.setOnClickListener(v -> closeSignInWindow(false));
        int cs = Math.round((tv ? 52 : 40) * d);
        FrameLayout.LayoutParams clp = new FrameLayout.LayoutParams(cs, cs, Gravity.END | Gravity.CENTER_VERTICAL); clp.rightMargin = Math.round(14 * d);
        bar.addView(close, clp);
        WebView w = new WebView(this);
        w.getSettings().setJavaScriptEnabled(true);
        w.getSettings().setDomStorageEnabled(true);
        w.getSettings().setMediaPlaybackRequiresUserGesture(false);
        w.getSettings().setSupportMultipleWindows(false);
        w.setBackgroundColor(Color.rgb(11, 22, 34));
        w.setFocusable(true); w.setFocusableInTouchMode(true);
        w.setWebChromeClient(new WebChromeClient());
        w.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri n = r.getUrl();
                String scheme = n.getScheme() == null ? "" : n.getScheme(), host = n.getHost() == null ? "" : n.getHost().toLowerCase(java.util.Locale.ROOT);
                if (AUTH_SCHEME.equals(scheme)) { closeSignInWindow(true); handleAuthUri(n); return true; }
                if (!r.isForMainFrame()) return false;                       // captcha and player frames load in their own frames
                if (signInAuth) return !("https".equals(scheme) && (host.equals("anilist.co") || host.endsWith(".anilist.co")));
                return !inAppHost(n) && !host.endsWith("google.com");
            }
            @Override public void onPageFinished(WebView v, String url) {
                Uri x = Uri.parse(url);
                where.setText(hostOf(x));
                // Restore a genuinely incomplete authorize redirect only. Recovery and account pages must stay usable.
                if (!signInAuth || signInUrl == null || signInRetries >= 3) return;
                String path = x.getPath() == null ? "" : x.getPath(), host = x.getHost() == null ? "" : x.getHost();
                boolean anilist = host.equals("anilist.co") || host.endsWith(".anilist.co");
                boolean fullAsk = url.contains("client_id=") && url.contains("response_type=");
                if (anilist && path.equals("/api/v2/oauth/authorize") && !fullAsk) { signInRetries++; v.loadUrl(signInUrl); }
            }
        });
        FrameLayout.LayoutParams wlp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT); wlp.topMargin = barH;
        box.addView(w, wlp);
        box.addView(bar, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, barH));
        ViewCompat.setOnApplyWindowInsetsListener(box, (v, insets) -> { Insets b = insets.getInsets(WindowInsetsCompat.Type.systemBars()); v.setPadding(b.left, b.top, b.right, b.bottom); return insets; });
        signIn = w; signInBox = box;
        page.addView(box, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        ViewCompat.requestApplyInsets(box);
        box.setAlpha(0f); box.setTranslationY(24 * d); box.animate().alpha(1f).translationY(0).setDuration(220).start();
        w.loadUrl(u.toString());
        w.requestFocus();
    }

    private void closeSignInWindow(boolean signedIn) {
        WebView w = signIn; FrameLayout box = signInBox; if (w == null) return;
        boolean auth = signInAuth;
        signIn = null; signInBox = null;
        if (box != null) page.removeView(box);
        w.stopLoading(); w.destroy();
        if (web != null) web.requestFocus();
        if (!signedIn && auth) send(json("tvSignInClosed", "ok", false));
    }

    /* ---------------- the TV's own keyboard for the search field ---------------- */
    private boolean imeMode, imeSeen;
    private long imeAt;
    private final Runnable imeWatch = new Runnable() {
        @Override public void run() {
            if (!imeMode || web == null) return;
            WindowInsetsCompat in = ViewCompat.getRootWindowInsets(web);
            boolean shown = in != null && in.isVisible(WindowInsetsCompat.Type.ime());
            if (shown && !imeSeen) { imeSeen = true; js("window.__imeShown&&__imeShown()"); }
            if ((imeSeen && !shown) || (!imeSeen && System.currentTimeMillis() - imeAt > 2500)) { imeMode = false; js("window.__imeDone&&__imeDone(" + imeSeen + ")"); return; }
            main.postDelayed(this, 300);
        }
    };

    private boolean imeShown() {
        try { WindowInsetsCompat w = ViewCompat.getRootWindowInsets(root); return w != null && w.isVisible(WindowInsetsCompat.Type.ime()); } catch (Exception e) { return false; }
    }

    private void setIme(boolean on) {
        android.view.inputmethod.InputMethodManager imm = (android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
        main.removeCallbacks(imeWatch);
        // the keyboard is still finishing its own "search" action when the page asks: hide once it is done, twice to be sure
        if (!on) { imeMode = false; Runnable hide = () -> { if (!imeMode && imm != null && web != null) { web.clearFocus(); root.setFocusable(true); root.setFocusableInTouchMode(true); root.requestFocus(); imm.hideSoftInputFromWindow(web.getWindowToken(), 0); WindowCompat.getInsetsController(getWindow(), web).hide(WindowInsetsCompat.Type.ime()); } }; main.postDelayed(hide, 60); main.postDelayed(hide, 260); return; }
        // typing reaches the field through the keyboard itself; while it is up the remote drives the keyboard, so no key gating
        imeMode = true;
        imeSeen = false;
        imeAt = System.currentTimeMillis();
        main.postDelayed(imeWatch, 300);
        web.requestFocus();
        main.postDelayed(() -> { if (imm != null && imeMode) { if (!imm.showSoftInput(web, android.view.inputmethod.InputMethodManager.SHOW_IMPLICIT)) imm.showSoftInput(web, android.view.inputmethod.InputMethodManager.SHOW_FORCED); } }, 120);
        // Fire TV and some sets ignore an implicit request from a WebView: ask again, forced, if nothing came up
        main.postDelayed(() -> { if (imm != null && imeMode && !imeShown()) imm.showSoftInput(web, android.view.inputmethod.InputMethodManager.SHOW_FORCED); }, 650);
    }

    private void openExternal(Uri u) {
        String host = u.getHost() == null ? "" : u.getHost().toLowerCase();
        String scheme = u.getScheme() == null ? "" : u.getScheme();
        boolean ok = scheme.equals("mailto");
        for (String h : EXTERNAL_OK) if (host.equals(h) || host.endsWith("." + h)) ok = true;
        if (!ok || !(scheme.equals("https") || scheme.equals("http") || scheme.equals("mailto"))) { Log.i(TAG, "blocked external " + u); return; }
        try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (ActivityNotFoundException ignored) {}
    }

    /* ---------------- page channel ---------------- */
    private CaptionTranslator captionTranslator;
    private Updater updater;
    private LanCastBridge lanCast;

    private void performNativeHaptic(String style, String strength) {
        if (tv) return;
        try {
            android.os.Vibrator vib = null;
            if (android.os.Build.VERSION.SDK_INT >= 31) {
                android.os.VibratorManager vm = (android.os.VibratorManager) getSystemService(VIBRATOR_MANAGER_SERVICE);
                if (vm != null) vib = vm.getDefaultVibrator();
            } else {
                vib = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE);
            }
            if (vib == null || !vib.hasVibrator()) {
                if (root != null) root.performHapticFeedback(android.view.HapticFeedbackConstants.KEYBOARD_TAP);
                return;
            }
            float mul = "subtle".equals(strength) ? 0.55f : "strong".equals(strength) ? 1.45f : 1.0f;
            int ampBase = "subtle".equals(strength) ? 65 : "strong".equals(strength) ? 230 : 145;
            if (android.os.Build.VERSION.SDK_INT >= 26) {
                if ("success".equals(style)) {
                    vib.vibrate(android.os.VibrationEffect.createWaveform(
                            new long[]{0, Math.round(12 * mul), 42, Math.round(20 * mul)},
                            new int[]{0, Math.min(255, Math.round(ampBase * 0.8f)), 0, Math.min(255, ampBase)}, -1));
                } else if ("error".equals(style)) {
                    vib.vibrate(android.os.VibrationEffect.createWaveform(
                            new long[]{0, Math.round(24 * mul), 40, Math.round(28 * mul)},
                            new int[]{0, Math.min(255, ampBase), 0, Math.min(255, Math.round(ampBase * 1.15f))}, -1));
                } else {
                    long dur = "tick".equals(style) ? 7 : "heavy".equals(style) ? 28 : "medium".equals(style) ? 16 : 10;
                    int amp = "tick".equals(style) ? Math.round(ampBase * 0.65f) : "heavy".equals(style) ? Math.min(255, Math.round(ampBase * 1.25f)) : ampBase;
                    vib.vibrate(android.os.VibrationEffect.createOneShot(Math.max(5, Math.round(dur * mul)), Math.max(25, Math.min(255, amp))));
                }
            } else {
                long dur = "heavy".equals(style) ? 28 : "medium".equals(style) ? 16 : 10;
                vib.vibrate(Math.max(5, Math.round(dur * mul)));
            }
        } catch (Exception ignored) {
            try { if (root != null) root.performHapticFeedback(android.view.HapticFeedbackConstants.KEYBOARD_TAP); } catch (Exception ignored2) {}
        }
    }

    private LanCastBridge ensureCastBridge() {
        if (lanCast == null) lanCast = new LanCastBridge(origin, this::send);
        return lanCast;
    }

    private void onPageMessage(WebMessageCompat message) {
        try {
            JSONObject m = new JSONObject(message.getData() == null ? "{}" : message.getData());
            switch (m.optString("type")) {
                case "playerFullscreen": playerRotates = m.optBoolean("rotate", true); setPlayerImmersive(m.optBoolean("active")); break;
                case "textZoom": web.getSettings().setTextZoom(Math.max(80, Math.min(140, m.optInt("value", 100)))); break;
                case "captionTranslate": {
                    String id = m.optString("id");
                    if (!id.matches("[a-z0-9-]{1,60}")) break;
                    if ((getResources().getConfiguration().uiMode & Configuration.UI_MODE_TYPE_MASK)
                            == Configuration.UI_MODE_TYPE_TELEVISION) {
                        send(json("captionTranslation", "id", id));
                        break;
                    }
                    if (captionTranslator == null) captionTranslator = new CaptionTranslator(getApplicationContext());
                    captionTranslator.translate(id, m.optJSONArray("lines"), m.optString("to", "es"), out -> {
                        JSONObject answer = json("captionTranslation", "id", id);
                        try { answer.put("out", out); } catch (Exception ignored) {}
                        send(answer);
                    });
                    break;
                }
                case "captionTranslateCancel":
                    if (captionTranslator != null) captionTranslator.cancel(m.optString("id"));
                    break;
                case "appReady": pageReady = true; removeLaunchCover(); removeBootHelp(); break;
                case "ext": if (extensions == null) extensions = new ExtensionHost(this, this::send); extensions.handle(m); break;
                case "updateCheck": if (updater == null) updater = new Updater(this, this::send); updater.check(); break;
                case "updateInstall": if (updater == null) updater = new Updater(this, this::send); updater.install(); break;
                case "tvHello": {
                    android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo();
                    ((android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(mi);
                    JSONObject o = json("tvInfo", "model", android.os.Build.MODEL);
                    o.put("weak", TvPlayer.weak(this)); o.put("sdk", android.os.Build.VERSION.SDK_INT); o.put("mem", mi.totalMem / 1048576);
                    o.put("videoOut", TvPlayer.videoOutPref(this)); o.put("compatOut", TvPlayer.useCompatOutput(this)); o.put("projector", TvPlayer.overlayUnreliable());
                    // for the first-run setup: who made the set, its screen, its cores and the remotes paired with it
                    o.put("maker", android.os.Build.MANUFACTURER); o.put("release", android.os.Build.VERSION.RELEASE); o.put("cores", Runtime.getRuntime().availableProcessors());
                    try { android.view.Display dsp = getWindowManager().getDefaultDisplay(); android.view.Display.Mode md = dsp.getMode(); o.put("w", md.getPhysicalWidth()); o.put("h", md.getPhysicalHeight()); o.put("hz", Math.round(md.getRefreshRate())); } catch (Exception ignored) { }
                    org.json.JSONArray remotes = new org.json.JSONArray();
                    for (int id : android.view.InputDevice.getDeviceIds()) {
                        android.view.InputDevice dev = android.view.InputDevice.getDevice(id);
                        if (dev == null || dev.isVirtual() || dev.getName() == null || dev.getName().toLowerCase(java.util.Locale.ROOT).matches(".*(qwerty|virtual|gpio|keypad|power|button|sensor|touch|uinput).*")) continue;
                        int src = dev.getSources();
                        if ((src & android.view.InputDevice.SOURCE_DPAD) == android.view.InputDevice.SOURCE_DPAD || (src & android.view.InputDevice.SOURCE_GAMEPAD) == android.view.InputDevice.SOURCE_GAMEPAD || (dev.getKeyboardType() != android.view.InputDevice.KEYBOARD_TYPE_NONE && dev.getName() != null && dev.getName().toLowerCase(java.util.Locale.ROOT).matches(".*(remote|rc|control|mando|ir).*")))
                            if (remotes.length() < 4) remotes.put(dev.getName());
                    }
                    o.put("remotes", remotes);
                    send(o);
                    break;
                }
                case "tvScreen": {
                    boolean vid = m.optBoolean("video");
                    if (!vid) clearPlayerFs();
                    if (web != null) web.setBackgroundColor(vid ? Color.TRANSPARENT : Color.BLACK);
                    break;
                }
                case "tvBounds": {
                    if (tvPlayer != null && !tv) {
                        float d = getResources().getDisplayMetrics().density;
                        boolean isFs = m.optBoolean("fs", false);
                        if (playerFs != isFs) {
                            playerFs = isFs;
                            page.setPadding(isFs ? 0 : savedPadL, isFs ? 0 : savedPadT, isFs ? 0 : savedPadR, isFs ? 0 : savedPadB);
                        }
                        int lx = isFs ? 0 : Math.round((float) m.optDouble("x", 0) * d);
                        int ty = isFs ? 0 : Math.round((float) m.optDouble("y", 0) * d);
                        int bw = isFs ? root.getWidth() : Math.round((float) m.optDouble("w", 0) * d);
                        int bh = isFs ? root.getHeight() : Math.round((float) m.optDouble("h", 0) * d);
                        float br = isFs ? 0f : (float) m.optDouble("r", 0) * d;
                        int sx = web != null ? web.getScrollX() : 0;
                        int sy = web != null ? web.getScrollY() : 0;
                        tvPlayer.setBounds(lx, ty, bw, bh, br, m.optBoolean("visible", true), isFs, sx, sy);
                    }
                    break;
                }
                case "tvVolume": if (tvPlayer != null) tvPlayer.volume((float) m.optDouble("v", 1.0), m.optBoolean("muted", false)); break;
                case "tvFit": if (tvPlayer != null) tvPlayer.setFitMode(m.optString("mode", "contain")); break;
                case "tvVideoOut": {
                    String vo = m.optString("mode", "auto");
                    if (tvPlayer != null) tvPlayer.setVideoOut(vo); else TvPlayer.setVideoOutPref(this, vo);
                    JSONObject r = json("tvVideoOut", "mode", TvPlayer.useCompatOutput(this) ? "compat" : "direct");
                    r.put("pref", TvPlayer.videoOutPref(this));
                    send(r);
                    break;
                }
                case "tvPlay": {
                    final String localRelayPat = "^https://reotaku\\.com/api/(?:hls|(?:catalog|bk|brdub|esdub|escinema|hindi|turkish|altSrc|hentai)/(?:hls|seg))\\?.*";
                    String url = m.optString("url");
                    if (url.startsWith("/api/")) url = LocalOrigin.ORIGIN + url;
                    String audioUrl = m.optString("audioUrl", "");
                    if (audioUrl.startsWith("/api/")) audioUrl = LocalOrigin.ORIGIN + audioUrl;
                    if (!audioUrl.isEmpty() && !audioUrl.matches(localRelayPat)) {
                        audioUrl = "";
                    }
                    String fallbackUrl = m.optString("fallbackUrl", "");
                    if (fallbackUrl.startsWith("/api/")) fallbackUrl = LocalOrigin.ORIGIN + fallbackUrl;
                    if (!fallbackUrl.isEmpty() && !fallbackUrl.matches(localRelayPat)) {
                        fallbackUrl = "";
                    }
                    boolean addon = m.optBoolean("addon") && url.matches("(?i)https://\\S+");   // a stream from one of the viewer's addons
                    boolean localRelay = url.matches(localRelayPat);
                    if (tvPlayer != null && (localRelay || addon)) {
                        try {
                            String fitArg = m.optString("fit", "");
                            if (!fitArg.isEmpty()) tvPlayer.setFitMode(fitArg);
                            tvPlayer.load(url, audioUrl.isEmpty() ? null : audioUrl, fallbackUrl.isEmpty() ? null : fallbackUrl, m.optDouble("pos", 0), m.optInt("height", 0), m.optBoolean("paused", false), m.optLong("audioOffsetMs", 0L));
                        } catch (RuntimeException failure) {
                            Log.w(TAG, "TV player initialization failed: " + failure.getClass().getSimpleName());
                            try { tvPlayer.stop(); } catch (RuntimeException cleanup) {
                                Log.w(TAG, "TV player cleanup failed: " + cleanup.getClass().getSimpleName());
                            }
                            send(json("tvError", "code", "PLAYER_INIT_FAILED"));
                            clearPlayerFs();
                        }
                    }
                    else {
                        clearPlayerFs();
                        if (tvPlayer != null) tvPlayer.stop();
                        send(json("tvError", "code", "SOURCE_REJECTED"));
                    }
                    break;
                }
                case "tvPause": if (tvPlayer != null) tvPlayer.pause(m.optBoolean("on")); break;
                case "tvSeek": if (tvPlayer != null) tvPlayer.seek(m.optDouble("pos", 0)); break;
                case "tvAudio": if (tvPlayer != null) tvPlayer.audio(m.optString("language"), m.optInt("groupIndex", -1), m.optInt("trackIndex", -1)); break;
                case "tvAudioOffset": if (tvPlayer != null) tvPlayer.audioOffset(m.optLong("ms", 0L)); break;
                case "tvQuality": if (tvPlayer != null) tvPlayer.quality(m.optInt("height", 0), m.optInt("groupIndex", -1), m.optInt("trackIndex", -1)); break;
                case "tvRate": if (tvPlayer != null) tvPlayer.rate((float) m.optDouble("rate", 1.0)); break;
                case "tvSfx": {
                    if (tv) {
                        try {
                            android.media.AudioManager am = (android.media.AudioManager) getSystemService(AUDIO_SERVICE);
                            if (am != null) {
                                String k = m.optString("kind", "move");
                                int fx = "ok".equals(k) ? android.media.AudioManager.FX_KEY_CLICK
                                        : "back".equals(k) ? android.media.AudioManager.FX_KEYPRESS_DELETE
                                        : android.media.AudioManager.FX_FOCUS_NAVIGATION_RIGHT;
                                am.playSoundEffect(fx, 0.45f);
                            }
                        } catch (Exception ignored) {}
                    }
                    break;
                }
                case "tvStop":
                    clearPlayerFs();
                    if (tvPlayer != null) tvPlayer.stop();
                    break;
                case "tvPreview": if (tvPlayer != null) tvPlayer.preview(m.optBoolean("off"), m.optDouble("t", -1), m.optDouble("x", .5), m.optDouble("y", .7), m.optDouble("w", .18), m.optBoolean("force")); break;
                case "appearance": {
                    boolean light = m.optBoolean("light");
                    int canvas = light ? 0xFFF6F4EF : Color.BLACK;
                    root.setBackgroundColor(canvas);
                    if (tvPlayer == null || !tvPlayer.active()) web.setBackgroundColor(canvas);
                    WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), root);
                    controller.setAppearanceLightStatusBars(light);
                    controller.setAppearanceLightNavigationBars(light);
                    break;
                }
                case "openAuth": { String au = m.optString("url"); if (au.startsWith("https://anilist.co/api/v2/oauth/authorize")) openSignInWindow(au); else openAuth(au); break; }
                case "tvSignIn": openSignInWindow(m.optString("url")); break;
                case "ime": setIme(m.optBoolean("on")); break;
                case "tvSignInClose": closeSignInWindow(false); break;
                case "external": { Uri x = Uri.parse(m.optString("url")); if (inAppHost(x)) openInAppWindow(x, false); else openExternal(x); break; }
                case "share": {
                    String text = (m.optString("text") + " " + m.optString("url")).trim();
                    Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text).putExtra(Intent.EXTRA_SUBJECT, m.optString("title"));
                    startActivity(Intent.createChooser(send, m.optString("title", "RE:OTAKU")));
                    break;
                }
                case "saveLibraryBackup": {
                    String name = m.optString("name");
                    String data = m.optString("data");
                    uiLang = m.optString("lang", uiLang);
                    if (libraryBackup != null || !name.matches("reotaku-biblioteca-[0-9-]{10}\\.(json|xml)") || data.isEmpty()) break;
                    byte[] encoded = data.getBytes(StandardCharsets.UTF_8);
                    if (encoded.length > 5 * 1024 * 1024) {
                        android.widget.Toast.makeText(this, say("La copia supera los 5 MB", "The backup is larger than 5 MB"), android.widget.Toast.LENGTH_SHORT).show();
                        break;
                    }
                    libraryBackup = encoded;
                    try { saveLibraryBackup.launch(name); }
                    catch (ActivityNotFoundException e) {
                        libraryBackup = null;
                        android.widget.Toast.makeText(this, say("No hay un gestor de archivos disponible", "No file manager available"), android.widget.Toast.LENGTH_SHORT).show();
                    }
                    break;
                }
                case "haptic": performNativeHaptic(m.optString("style", "light"), m.optString("strength", "normal")); break;
                case "setBrightness": {
                    float b = (float) m.optDouble("value", -1.0);
                    WindowManager.LayoutParams lp = getWindow().getAttributes();
                    if (b < 0f) {
                        lp.screenBrightness = WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
                        savedBrightness = -1f;
                    } else {
                        float clamped = Math.max(0.05f, Math.min(1.0f, b));
                        lp.screenBrightness = clamped;
                        savedBrightness = clamped;
                    }
                    getWindow().setAttributes(lp);
                    break;
                }
                case "setVolume": {
                    android.media.AudioManager am = (android.media.AudioManager) getSystemService(AUDIO_SERVICE);
                    if (am != null) {
                        int max = Math.max(1, am.getStreamMaxVolume(android.media.AudioManager.STREAM_MUSIC));
                        float f = Math.max(0f, Math.min(1f, (float) m.optDouble("value", 0.5)));
                        int target = Math.round(f * max);
                        try { am.setStreamVolume(android.media.AudioManager.STREAM_MUSIC, target, 0); } catch (Exception ignored) {}
                    }
                    break;
                }
                case "getDeviceMedia": {
                    float curB = savedBrightness;
                    if (curB < 0f) {
                        try {
                            int sysB = android.provider.Settings.System.getInt(getContentResolver(), android.provider.Settings.System.SCREEN_BRIGHTNESS, 128);
                            curB = Math.max(0.05f, Math.min(1f, sysB / 255f));
                        } catch (Exception ignored) { curB = 0.5f; }
                    }
                    float curV = 0.5f;
                    android.media.AudioManager am = (android.media.AudioManager) getSystemService(AUDIO_SERVICE);
                    if (am != null) {
                        int max = Math.max(1, am.getStreamMaxVolume(android.media.AudioManager.STREAM_MUSIC));
                        curV = Math.max(0f, Math.min(1f, am.getStreamVolume(android.media.AudioManager.STREAM_MUSIC) / (float) max));
                    }
                    JSONObject dm = json("deviceMedia", "brightness", curB);
                    dm.put("volume", curV);
                    send(dm);
                    break;
                }
                case "playerPlaying": {
                    videoPlayingForPip = m.optBoolean("playing", false);
                    autoPipEnabled = m.optBoolean("autoPip", true);
                    if (!videoPlayingForPip && savedBrightness >= 0f) {
                        WindowManager.LayoutParams lp = getWindow().getAttributes();
                        lp.screenBrightness = WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
                        getWindow().setAttributes(lp);
                        savedBrightness = -1f;
                    }
                    break;
                }
                case "enterPip": enterNativePip(); break;
                case "castStart": {
                    ensureCastBridge().start(
                            m.optString("url", ""),
                            m.optString("title", "RE:OTAKU"),
                            m.optString("poster", ""),
                            m.optString("subtitleUrl", ""),
                            m.optDouble("position", 0));
                    break;
                }
                case "castSendDlna": {
                    if (lanCast != null) lanCast.sendToDlna(m.optString("deviceId", ""));
                    break;
                }
                case "castExternal": {
                    String streamUrl = lanCast != null && !lanCast.getStreamLanUrl().isEmpty()
                            ? lanCast.getStreamLanUrl() : m.optString("url", "");
                    if (!streamUrl.isEmpty()) {
                        try {
                            Intent vi = new Intent(Intent.ACTION_VIEW);
                            vi.setDataAndType(Uri.parse(streamUrl), "video/*");
                            vi.putExtra("title", m.optString("title", "RE:OTAKU"));
                            startActivity(Intent.createChooser(vi, say("Enviar a reproductor / TV", "Cast with TV / video app")));
                        } catch (Exception e) {
                            android.widget.Toast.makeText(this, say("No hay ninguna app de TV o vídeo instalada", "No external TV or video app found"), android.widget.Toast.LENGTH_SHORT).show();
                        }
                    }
                    break;
                }
                case "castSystem": {
                    try {
                        startActivity(new Intent(android.provider.Settings.ACTION_CAST_SETTINGS));
                    } catch (Exception e) {
                        try { startActivity(new Intent(android.provider.Settings.ACTION_DISPLAY_SETTINGS)); } catch (Exception ignored) {}
                    }
                    break;
                }
                case "castStop": {
                    if (lanCast != null) lanCast.stop();
                    break;
                }
                case "hello": send(json("net", "online", connected == null ? isOnline() : connected)); break;
                default: break;
            }
        } catch (Exception e) { Log.w(TAG, "bad page message", e); }
    }

    @SuppressLint("RequiresFeature")
    private void send(JSONObject o) { if (reply != null) main.post(() -> { try { reply.postMessage(o.toString()); } catch (Exception ignored) {} }); }
    private static JSONObject json(String type, String k, Object v) { try { return new JSONObject().put("type", type).put(k, v); } catch (Exception e) { return new JSONObject(); } }
    /* ---------------- boot check: old or broken WebViews on TV boxes ----------------
     * Cheap Android TV boxes often ship a System WebView that never updates. If the page cannot run there it never
     * reports "appReady" and the viewer only sees black. Then we say why, show the WebView version and offer the fix. */
    private boolean pageReady;
    private View bootHelp;

    private String webViewLabel() {
        try {
            android.content.pm.PackageInfo pi = androidx.webkit.WebViewCompat.getCurrentWebViewPackage(this);
            if (pi != null) return pi.packageName + " " + pi.versionName;
        } catch (Throwable ignored) {}
        return "?";
    }

    private void logWebView() { Log.i(TAG, "webview " + webViewLabel() + " tv=" + tv + " sdk=" + android.os.Build.VERSION.SDK_INT + " model=" + android.os.Build.MODEL); }

    private void checkBoot() {
        if (pageReady || bootHelp != null || isFinishing() || root == null) return;
        Log.w(TAG, "page did not report ready in 20 s; webview " + webViewLabel());
        boolean es = java.util.Locale.getDefault().getLanguage().startsWith("es");
        float dp = getResources().getDisplayMetrics().density;
        android.widget.LinearLayout box = new android.widget.LinearLayout(this);
        box.setOrientation(android.widget.LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(Color.BLACK);
        int pad = Math.round(32 * dp);
        box.setPadding(pad, pad, pad, pad);
        android.widget.TextView title = new android.widget.TextView(this);
        title.setText(es ? "RE:OTAKU no pudo arrancar en este dispositivo" : "RE:OTAKU could not start on this device");
        title.setTextColor(Color.WHITE); title.setTextSize(22); title.setGravity(Gravity.CENTER);
        android.widget.TextView body = new android.widget.TextView(this);
        String pkg = webViewLabel();
        body.setText((es
                ? "El componente web del sistema (Android System WebView) está desactualizado o desactivado. Actualízalo (o Chrome) desde Play Store y vuelve a abrir la app."
                : "The system web component (Android System WebView) is outdated or disabled. Update it (or Chrome) from the Play Store and open the app again.")
                + "\n\nWebView: " + pkg + " · Android " + android.os.Build.VERSION.RELEASE + " · " + android.os.Build.MODEL);
        body.setTextColor(0xB3FFFFFF); body.setTextSize(15); body.setGravity(Gravity.CENTER);
        body.setPadding(0, Math.round(12 * dp), 0, Math.round(24 * dp));
        android.widget.Button update = new android.widget.Button(this);
        update.setText(es ? "Actualizar WebView" : "Update WebView");
        update.setOnClickListener(v -> {
            String id = pkg.contains(" ") ? pkg.substring(0, pkg.indexOf(' ')) : "com.google.android.webview";
            if ("?".equals(id)) id = "com.google.android.webview";
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + id)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
            catch (Exception e) { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + id))); } catch (Exception ignored) {} }
        });
        android.widget.Button retry = new android.widget.Button(this);
        retry.setText(es ? "Reintentar" : "Retry");
        retry.setOnClickListener(v -> { removeBootHelp(); recreate(); });
        android.widget.Button wait = new android.widget.Button(this);
        wait.setText(es ? "Seguir esperando" : "Keep waiting");
        wait.setOnClickListener(v -> { removeBootHelp(); main.postDelayed(this::checkBoot, 20_000); });
        box.addView(title); box.addView(body); box.addView(update); box.addView(retry); box.addView(wait);
        root.addView(box, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        bootHelp = box;
        update.requestFocus(); // remote controls start on the fix
    }

    private void removeBootHelp() {
        View b = bootHelp; if (b == null) return; bootHelp = null;
        if (root != null) root.removeView(b);
    }

    /* ---------------- launch cover: the brand mark from the first frame until the page is ready ---------------- */
    private View launchCover;

    private void addLaunchCover() {
        FrameLayout cover = new FrameLayout(this);
        cover.setBackgroundColor(Color.BLACK);
        android.widget.ImageView mark = new android.widget.ImageView(this);
        mark.setImageResource(R.drawable.brand_mark);
        float dp = getResources().getDisplayMetrics().density;
        cover.addView(mark, new FrameLayout.LayoutParams(Math.round(176 * dp), Math.round(123 * dp), Gravity.CENTER));
        root.addView(cover, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        cover.setClickable(true);
        launchCover = cover;
        cover.postDelayed(this::removeLaunchCover, 6000); // never trap anyone behind it
    }

    private void removeLaunchCover() {
        View cover = launchCover;
        if (cover == null) return;
        launchCover = null;
        cover.setClickable(false);
        cover.animate().alpha(0f).setDuration(260).withEndAction(() -> { if (root != null) root.removeView(cover); }).start();
    }

    private void js(String code) { main.post(() -> web.evaluateJavascript(code, null)); }

    /* ---------------- back ---------------- */
    /** Remote control: every key goes straight to the TV page, so the WebView never moves its own focus. */
    @Override public boolean dispatchKeyEvent(android.view.KeyEvent e) {
        if (bootHelp != null) return super.dispatchKeyEvent(e); // the start-up help screen uses normal focus navigation
        if (signIn != null) {                                   // the AniList window moves its own focus; Back closes it
            int c = e.getKeyCode();
            if (c == android.view.KeyEvent.KEYCODE_BACK || c == android.view.KeyEvent.KEYCODE_ESCAPE || c == android.view.KeyEvent.KEYCODE_BUTTON_B) {
                if (e.getAction() == android.view.KeyEvent.ACTION_UP) { if (signIn.canGoBack()) signIn.goBack(); else closeSignInWindow(false); }
                return true;
            }
            return super.dispatchKeyEvent(e);
        }
        // Android Back belongs to OnBackPressedDispatcher. Handling it here as well
        // can close a dialog and pop its detail page in the same key press.
        if (tv && (e.getKeyCode() == android.view.KeyEvent.KEYCODE_ESCAPE
                || e.getKeyCode() == android.view.KeyEvent.KEYCODE_BUTTON_B)) {
            if (e.getAction() == android.view.KeyEvent.ACTION_UP) onBack();
            return true;
        }
        if (!tv || customView != null) return super.dispatchKeyEvent(e);
        String k = null;
        switch (e.getKeyCode()) {
            case android.view.KeyEvent.KEYCODE_DPAD_UP: k = "up"; break;
            case android.view.KeyEvent.KEYCODE_DPAD_DOWN: k = "down"; break;
            case android.view.KeyEvent.KEYCODE_DPAD_LEFT: k = "left"; break;
            case android.view.KeyEvent.KEYCODE_DPAD_RIGHT: k = "right"; break;
            case android.view.KeyEvent.KEYCODE_DPAD_CENTER: case android.view.KeyEvent.KEYCODE_ENTER: case android.view.KeyEvent.KEYCODE_NUMPAD_ENTER: case android.view.KeyEvent.KEYCODE_BUTTON_A: k = "ok"; break;
            case android.view.KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: case android.view.KeyEvent.KEYCODE_MEDIA_PLAY: case android.view.KeyEvent.KEYCODE_MEDIA_PAUSE: k = "play"; break;
            case android.view.KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: k = "ff"; break;
            case android.view.KeyEvent.KEYCODE_MEDIA_REWIND: k = "rw"; break;
            case android.view.KeyEvent.KEYCODE_MEDIA_NEXT: k = "next"; break;
            case android.view.KeyEvent.KEYCODE_SEARCH: k = "search"; break;
            case android.view.KeyEvent.KEYCODE_DEL: k = "char:\u232b"; break;
            default:
                int ch = e.getUnicodeChar();
                if (ch >= 32 && ch < 0x2000 && !Character.isISOControl(ch)) k = "char:" + new String(Character.toChars(ch)).toLowerCase(java.util.Locale.ROOT);
        }
        if (k == null) return super.dispatchKeyEvent(e);
        if (e.getAction() == android.view.KeyEvent.ACTION_DOWN && web != null)
            web.evaluateJavascript("window.tvKey&&tvKey(" + JSONObject.quote(k) + "," + e.getRepeatCount() + ")", null);
        // the release of OK, so "hold OK" works on remotes that send no key repeat (Fire TV)
        else if (e.getAction() == android.view.KeyEvent.ACTION_UP && "ok".equals(k) && web != null)
            web.evaluateJavascript("window.tvKey&&tvKey('okup',0)", null);
        return true;
    }

    private void onBack() {
        if (signIn != null) { if (signIn.canGoBack()) signIn.goBack(); else closeSignInWindow(false); return; }
        if (customView != null) { exitFullscreen(); return; }
        web.evaluateJavascript("(function(r){return r==='leave'?2:r?1:0})(window.__appBack && window.__appBack())", r -> {
            if ("2".equals(r)) { moveTaskToBack(true); return; } // Back on the first page
            if ("1".equals(r)) return;                      // a sheet, menu or dialog was closed
            if (web.canGoBack()) web.goBack();              // previous page (the site routes by hash)
            else moveTaskToBack(true);                       // like leaving any app: it stays where you were
        });
    }

    /* ---------------- fullscreen video ---------------- */
    private boolean playerRotates = true;

    private void clearPlayerFs() {
        if (!tv && playerFs) {
            playerFs = false;
            if (page != null) page.setPadding(savedPadL, savedPadT, savedPadR, savedPadB);
        }
    }

    private void setPlayerImmersive(boolean active) {
        playerImmersive = active;
        if (!active) clearPlayerFs();
        applyImmersive(active || customView != null);
        // Phones turn sideways for the full-screen player and come back afterwards. Tablets and TV keep their own rotation.
        if (getResources().getConfiguration().smallestScreenWidthDp < 600) {
            setRequestedOrientation(active && playerRotates ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                    : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        }
    }

    private void applyImmersive(boolean active) {
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), root);
        if (active) {
            controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            controller.hide(WindowInsetsCompat.Type.systemBars());
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        } else {
            controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            controller.show(WindowInsetsCompat.Type.statusBars());
            controller.hide(WindowInsetsCompat.Type.navigationBars());
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && !playerImmersive && customView == null) applyImmersive(false);
    }

    private void enterFullscreen(View view, WebChromeClient.CustomViewCallback cb) {
        if (customView != null) { cb.onCustomViewHidden(); return; }
        customView = view; customCallback = cb;
        fullscreen.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        fullscreen.setVisibility(View.VISIBLE);
        page.setVisibility(View.INVISIBLE);
        applyImmersive(true);
        if (getResources().getConfiguration().smallestScreenWidthDp < 600 && playerRotates) {
            setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        }
        if (Build.SDK_INT_OK()) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    }

    private void exitFullscreen() {
        if (customView == null) return;
        fullscreen.removeView(customView);
        fullscreen.setVisibility(View.GONE);
        page.setVisibility(View.VISIBLE);
        customView = null;
        if (customCallback != null) customCallback.onCustomViewHidden();
        customCallback = null;
        applyImmersive(playerImmersive);
        if (getResources().getConfiguration().smallestScreenWidthDp < 600 && !playerImmersive) {
            setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        }
    }

    /** Tiny helper so the cutout attribute is only touched where it exists (API 28+). */
    private static final class Build { static boolean SDK_INT_OK() { return android.os.Build.VERSION.SDK_INT >= 28; } }

    /* ---------------- connectivity ---------------- */
    private boolean isOnline() {
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        NetworkCapabilities nc = cm == null ? null : cm.getNetworkCapabilities(cm.getActiveNetwork());
        return nc != null && (nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                || nc.hasTransport(NetworkCapabilities.TRANSPORT_VPN));
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private void addNetworkStatus() {
        networkStatus = new TextView(this);
        networkStatus.setGravity(Gravity.CENTER);
        networkStatus.setTextSize(14);
        networkStatus.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        networkStatus.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        networkStatus.setPadding(dp(16), dp(10), dp(16), dp(10));
        GradientDrawable background = new GradientDrawable();
        background.setColor(0xF5221F20);
        background.setCornerRadius(dp(20));
        background.setStroke(dp(1), 0x35FFFFFF);
        networkStatus.setBackground(background);
        networkStatus.setElevation(dp(6));
        networkStatus.setVisibility(View.GONE);
        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.TOP | Gravity.CENTER_HORIZONTAL);
        params.setMargins(dp(16), dp(8), dp(16), 0);
        page.addView(networkStatus, params);
    }

    private void updateConnection() {
        if (isDestroyed()) return;
        boolean online = isOnline();
        if (connected != null && connected == online) return;
        connected = online;
        main.removeCallbacks(hideNetworkStatus);
        main.removeCallbacks(imeWatch);
        // The page shows its own translated offline pill (app-hub.js .gh-net); the native one was Spanish-only.
        networkStatus.setVisibility(View.GONE);
        send(json("net", "online", online));
    }

    private void watchNetwork() {
        updateConnection();
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        if (cm == null) return;
        netCallback = new ConnectivityManager.NetworkCallback() {
            @Override public void onAvailable(@NonNull Network n) { main.post(WebActivity.this::updateConnection); }
            @Override public void onCapabilitiesChanged(@NonNull Network n, @NonNull NetworkCapabilities caps) {
                main.post(WebActivity.this::updateConnection);
            }
            @Override public void onLost(@NonNull Network n) { main.postDelayed(WebActivity.this::updateConnection, 400); }
        };
        try { cm.registerDefaultNetworkCallback(netCallback); } catch (Exception e) { Log.w(TAG, "network callback", e); }
    }

    /* ---------------- optional public APK updates ----------------
     * Check a public GitHub release in a background thread. Never block app boot
     * or silently install packages: Android must confirm sideloaded updates. */
    /* ---------------- lifecycle ---------------- */
    /* WebView serialises its history at roughly 23 KB per entry, so after ~40 pages the
       saved bundle passes the ~1 MB binder transaction limit and the framework kills the
       process in activityStopped with TransactionTooLargeException. Keep the snapshot only
       when it fits; without it restoreState() returns null and the page reloads, while
       local storage (session, library, downloads) is untouched. */
    private static final int MAX_WEB_STATE_BYTES = 700 * 1024;

    @Override protected void onSaveInstanceState(@NonNull Bundle out) {
        super.onSaveInstanceState(out);
        if (web == null) return;
        Bundle snapshot = new Bundle();
        if (web.saveState(snapshot) == null) return;
        Parcel size = Parcel.obtain();
        try {
            size.writeBundle(snapshot);
            if (size.dataSize() <= MAX_WEB_STATE_BYTES) out.putAll(snapshot);
            else Log.i(TAG, "Skipping WebView state: " + size.dataSize() + " bytes over " + MAX_WEB_STATE_BYTES);
        } catch (RuntimeException e) {
            Log.w(TAG, "Cannot measure WebView state; skipping it", e);
        } finally {
            size.recycle();
        }
    }
    @Override protected void onResume() {
        super.onResume(); web.onResume();
        if (updater != null) updater.onResume();
    }
    private void enterNativePip() {
        if (tv || android.os.Build.VERSION.SDK_INT < 26) return;
        try {
            if (!getPackageManager().hasSystemFeature(android.content.pm.PackageManager.FEATURE_PICTURE_IN_PICTURE)) return;
            android.app.PictureInPictureParams.Builder b = new android.app.PictureInPictureParams.Builder()
                    .setAspectRatio(new android.util.Rational(16, 9));
            enterPictureInPictureMode(b.build());
        } catch (Exception e) {
            Log.w(TAG, "enterNativePip failed", e);
        }
    }

    @Override protected void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (videoPlayingForPip && autoPipEnabled && !tv && signIn == null) {
            enterNativePip();
        }
    }

    @Override public void onPictureInPictureModeChanged(boolean isInPictureInPictureMode, @NonNull Configuration newConfig) {
        super.onPictureInPictureModeChanged(isInPictureInPictureMode, newConfig);
        send(json("pipState", "active", isInPictureInPictureMode));
        if (web != null) {
            js("if(document.documentElement)document.documentElement.classList.toggle('app-pip'," + isInPictureInPictureMode + ");");
            if (isInPictureInPictureMode) {
                // Keep WebView video playing seamlessly inside PiP window
                web.onResume();
            }
        }
    }

    @Override protected void onPause() {
        boolean inPip = android.os.Build.VERSION.SDK_INT >= 24 && isInPictureInPictureMode();
        if (tvPlayer != null && !inPip) tvPlayer.pause(true);
        if (!inPip) web.onPause();
        if (web.getUrl() != null) rememberRoute(web.getUrl());
        if (lastRoute != null) getSharedPreferences(NAV_PREFS, MODE_PRIVATE).edit().putString(KEY_LAST_ROUTE, lastRoute).apply();
        CookieManager.getInstance().flush();
        super.onPause();
    }
    @Override protected void onStop() {
        if (tvPlayer != null) tvPlayer.pause(true);
        super.onStop();
    }
    @Override public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        if (level >= TRIM_MEMORY_RUNNING_MODERATE && origin != null) origin.trimMemory();
        if (level >= TRIM_MEMORY_RUNNING_LOW) ExtensionHost.trimImages();
    }

    @Override protected void onDestroy() {
        if (lanCast != null) lanCast.stop();
        if (tvPlayer != null) tvPlayer.stop();
        if (extensions != null) extensions.destroy();
        if (captionTranslator != null) captionTranslator.close();
        main.removeCallbacks(hideNetworkStatus);
        try { ConnectivityManager cm = getSystemService(ConnectivityManager.class); if (cm != null && netCallback != null) cm.unregisterNetworkCallback(netCallback); } catch (Exception ignored) {}
        Log.i(TAG, "local requests: " + LocalOrigin.servedLocally.get() + ", reotaku.com network hits: " + LocalOrigin.networkHitsForOrigin.get());
        LocalOrigin.clearWebCache = null;
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}
