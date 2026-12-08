/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.Context;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Display;
import android.view.Gravity;
import android.graphics.Outline;
import android.view.SurfaceView;
import android.view.TextureView;
import android.view.View;
import android.view.ViewOutlineProvider;
import android.view.WindowManager;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;
import androidx.annotation.OptIn;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.Format;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.common.StreamKey;
import androidx.media3.common.TrackGroup;
import androidx.media3.common.TrackSelectionOverride;
import androidx.media3.common.Tracks;
import androidx.media3.common.VideoSize;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.datasource.BaseDataSource;
import androidx.media3.datasource.DataSource;
import androidx.media3.datasource.DataSpec;
import androidx.media3.decoder.DecoderInputBuffer;
import androidx.media3.exoplayer.DefaultLoadControl;
import androidx.media3.exoplayer.DefaultRenderersFactory;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.FormatHolder;
import androidx.media3.exoplayer.LoadingInfo;
import androidx.media3.exoplayer.SeekParameters;
import androidx.media3.exoplayer.mediacodec.MediaCodecInfo;
import androidx.media3.exoplayer.mediacodec.MediaCodecSelector;
import androidx.media3.exoplayer.hls.HlsMediaSource;
import androidx.media3.exoplayer.source.FilteringMediaSource;
import androidx.media3.exoplayer.source.MediaPeriod;
import androidx.media3.exoplayer.source.MediaSource;
import androidx.media3.exoplayer.source.MergingMediaSource;
import androidx.media3.exoplayer.source.SampleStream;
import androidx.media3.exoplayer.source.TrackGroupArray;
import androidx.media3.exoplayer.source.WrappingMediaSource;
import androidx.media3.exoplayer.trackselection.AdaptiveTrackSelection;
import androidx.media3.exoplayer.trackselection.DefaultTrackSelector;
import androidx.media3.exoplayer.trackselection.ExoTrackSelection;
import androidx.media3.exoplayer.upstream.Allocator;
import androidx.media3.exoplayer.upstream.DefaultBandwidthMeter;

import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.Consumer;

/**
 * Video for televisions: Android's own decoder on a SurfaceView behind the (transparent) page, so a weak TV never decodes or
 * composites video inside the WebView. The page draws the controls and subtitles and talks to this class with short messages.
 */
@OptIn(markerClass = UnstableApi.class)
final class TvPlayer implements Player.Listener {
    private static final String TAG = "TvPlayer";
    private final Activity activity;
    private final FrameLayout host;
    private final Consumer<JSONObject> send;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final boolean weak;
    private final boolean inlineMode;
    private SurfaceView surface;
    // Compatibility output for TVs/projectors whose compositor never shows a SurfaceView overlay (e.g. HY300 keystone
    // projectors: sound and subtitles play, picture stays black). The picture is drawn into the app's own layer instead.
    private TextureView compatTex;
    private boolean compatOut = false;
    private boolean firstFrame = false;
    private long playStartedAt = 0L;
    private String extAudioUrl, fbUrl;
    private long lastOffsetMs = 0L;
    private FrameLayout videoBox;
    private TextureView mobTex;
    private float boxRadius = 0f;
    private int boxX = 0, boxY = 0, boxW = 0, boxH = 0;
    private boolean hdrWindowActive = false;
    private Boolean cachedDisplayHdr = null;
    private int docX = 0, docY = 0, lastScrollX = 0, lastScrollY = 0, topInsetPx = 0;
    private boolean boxVisible = true, boxFs = false;
    private static volatile DefaultBandwidthMeter sharedMeter;
    private ExoPlayer player;
    private DefaultTrackSelector selector;
    private float aspect = 16f / 9f;
    private int maxHeight;
    private String url;
    private String mergeFallbackUrl;
    private boolean hasExternalAudio = false;
    private boolean tried1080Fallback = false;
    private int loadGen = 0;
    private Runnable pendingFallback = null;
    private final AtomicLong pendingAudioOffsetUs = new AtomicLong(0L);

    private static DefaultBandwidthMeter bandwidthMeter(Context ctx, boolean weak) {
        DefaultBandwidthMeter m = sharedMeter;
        if (m == null) {
            synchronized (TvPlayer.class) {
                m = sharedMeter;
                if (m == null) {
                    m = new DefaultBandwidthMeter.Builder(ctx.getApplicationContext())
                            .setInitialBitrateEstimate(weak ? 6_000_000 : 16_000_000)
                            .setResetOnNetworkTypeChange(true)
                            .build();
                    sharedMeter = m;
                }
            }
        }
        return m;
    }

    private static final androidx.media3.exoplayer.upstream.LoadErrorHandlingPolicy RESILIENT_ERRORS =
            new androidx.media3.exoplayer.upstream.DefaultLoadErrorHandlingPolicy(6) {
                @Override public long getRetryDelayMsFor(LoadErrorInfo info) {
                    int n = Math.max(1, info.errorCount);
                    return Math.min(2_500L, 180L * (1L << Math.min(n - 1, 4)));
                }
            };
    // seek preview: a second, muted player on the lowest rendition, decoded in software so it never takes the TV's hardware decoder
    private ExoPlayer pre;
    private TextureView tex;
    private long preAt;
    private double preWant = -1;

    TvPlayer(Activity activity, FrameLayout host, Consumer<JSONObject> send) {
        this(activity, host, send, false);
    }

    TvPlayer(Activity activity, FrameLayout host, Consumer<JSONObject> send, boolean inlineMode) {
        this.activity = activity;
        this.host = host;
        this.send = send;
        this.weak = weak(activity);
        this.inlineMode = inlineMode;
        host.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> { if (r - l != or - ol || b - t != ob - ot) main.post(this::fit); });
    }

    /** Little memory or an old system: smaller buffers, 720p at most unless the viewer asks for more. */
    static boolean weak(Context c) {
        ActivityManager am = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE);
        ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
        am.getMemoryInfo(m);
        return am.isLowRamDevice() || m.totalMem < 1600L * 1024 * 1024 || Runtime.getRuntime().availableProcessors() < 4;
    }

    void load(String url, double seconds, int height) {
        load(url, null, null, seconds, height);
    }

    void load(String url, String externalAudioUrl, double seconds, int height) {
        load(url, externalAudioUrl, null, seconds, height);
    }

    void load(String url, String externalAudioUrl, String fallbackUrl, double seconds, int height) {
        load(url, externalAudioUrl, fallbackUrl, seconds, height, false);
    }

    void load(String url, String externalAudioUrl, String fallbackUrl, double seconds, int height, boolean startPaused) {
        load(url, externalAudioUrl, fallbackUrl, seconds, height, startPaused, 0L);
    }

    private static final String PREFS = "reotaku_player";

    /** "auto" (default), "compat" (always draw into the app layer) or "direct" (always use the hardware overlay). */
    static String videoOutPref(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("videoOut", "auto");
    }

    static void setVideoOutPref(Context c, String mode) {
        // "compat-auto" = switched by the no-picture watchdog; kept apart from a manual "compat" choice
        String m = ("compat".equals(mode) || "direct".equals(mode) || "compat-auto".equals(mode)) ? mode : "auto";
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("videoOut", m).apply();
    }

    /** Projectors and sets known to drop SurfaceView overlays (keystone/scaler pipelines on Allwinner H713 and similar). */
    static boolean overlayUnreliable() {
        String id = (Build.MODEL + "|" + Build.PRODUCT + "|" + Build.DEVICE + "|" + Build.BOARD + "|" + Build.HARDWARE + "|" + Build.MANUFACTURER)
                .toLowerCase(java.util.Locale.ROOT);
        return id.matches(".*(hy3\\d\\d|hy4\\d\\d|magcubic|sun50iw12|h713|projector|proyector).*");
    }

    /** Whether TV playback should use the compatibility (TextureView) output. */
    static boolean useCompatOutput(Context c) {
        String p = videoOutPref(c);
        if ("compat".equals(p) || "compat-auto".equals(p)) return true;
        if ("direct".equals(p)) return false;
        return overlayUnreliable();
    }

    String videoOutMode() { return inlineMode ? "inline" : (compatOut ? "compat" : "direct"); }

    /** Switches the TV video output and, if something is playing, reloads it at the same moment. */
    void setVideoOut(String mode) {
        setVideoOutPref(activity, mode);
        if (inlineMode || player == null || url == null) return;
        boolean want = useCompatOutput(activity);
        if (want == compatOut) return;
        long at = Math.max(0L, player.getCurrentPosition());
        boolean paused = !player.getPlayWhenReady();
        load(url, extAudioUrl, fbUrl, at / 1000.0, maxHeight, paused, lastOffsetMs);
    }

    void load(String url, String externalAudioUrl, String fallbackUrl, double seconds, int height, boolean startPaused, long initialAudioOffsetMs) {
        stop();
        this.url = url;
        this.extAudioUrl = externalAudioUrl;
        this.fbUrl = fallbackUrl;
        this.lastOffsetMs = initialAudioOffsetMs;
        this.firstFrame = false;
        this.playStartedAt = 0L;
        this.aspect = 16f / 9f;
        this.mergeFallbackUrl = (externalAudioUrl != null && !externalAudioUrl.isEmpty() && fallbackUrl != null && !fallbackUrl.isEmpty()) ? fallbackUrl : null;
        long clampedOffUs = Math.max(-30_000L, Math.min(30_000L, initialAudioOffsetMs)) * 1000L;
        pendingAudioOffsetUs.set(clampedOffUs);
        maxHeight = height;
        tried1080Fallback = (height > 0 && height <= 1080);
        if (inlineMode) {
            videoBox = new FrameLayout(activity);
            videoBox.setBackgroundColor(android.graphics.Color.BLACK);
            videoBox.setOutlineProvider(new ViewOutlineProvider() {
                @Override public void getOutline(View v, Outline o) {
                    o.setRoundRect(0, 0, v.getWidth(), v.getHeight(), Math.max(0f, boxRadius));
                }
            });
            videoBox.setClipToOutline(true);
            mobTex = new TextureView(activity);
            mobTex.setOpaque(false);
            mobTex.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or2, ob) -> {
                if ((r - l) != (or2 - ol) || (b - t) != (ob - ot)) fit();
            });
            videoBox.addView(mobTex, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT, Gravity.CENTER));
            FrameLayout.LayoutParams boxLp = new FrameLayout.LayoutParams(
                    boxW > 0 ? boxW : FrameLayout.LayoutParams.MATCH_PARENT,
                    boxH > 0 ? boxH : FrameLayout.LayoutParams.MATCH_PARENT,
                    Gravity.TOP | Gravity.START);
            host.addView(videoBox, 0, boxLp);
            applyInlinePosition();
            fit();
        } else if (useCompatOutput(activity)) {
            compatOut = true;
            // the app layer has to compose every frame, so keep 4K off weak projector GPUs unless the viewer asks for it
            if (height == 0) { maxHeight = 1080; tried1080Fallback = true; }
            compatTex = new TextureView(activity);
            compatTex.setOpaque(true);
            host.addView(compatTex, 0, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT, Gravity.CENTER));
        } else {
            compatOut = false;
            surface = new SurfaceView(activity);
            host.addView(surface, 0, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT, Gravity.CENTER));
        }
        DefaultBandwidthMeter meter = bandwidthMeter(activity, weak);
        selector = new DefaultTrackSelector(activity, new AdaptiveTrackSelection.Factory(6_000, 18_000, 18_000, 0.72f));
        caps();
        DefaultLoadControl load = new DefaultLoadControl.Builder()
                .setBufferDurationsMs(weak ? 16_000 : 22_000, weak ? 45_000 : 65_000, 1_800, 3_500)
                .setTargetBufferBytes(weak ? 28 * 1024 * 1024 : 76 * 1024 * 1024)
                .setPrioritizeTimeOverSizeThresholds(true).build();
        DefaultRenderersFactory rf = new DefaultRenderersFactory(activity)
                .setEnableDecoderFallback(true)
                .setAllowedVideoJoiningTimeMs(5_000);
        if (android.os.Build.VERSION.SDK_INT >= 31) {
            rf.forceEnableMediaCodecAsynchronousQueueing();
        }
        player = new ExoPlayer.Builder(activity, rf)
                .setTrackSelector(selector).setBandwidthMeter(meter).setLoadControl(load).build();
        player.setVideoScalingMode(C.VIDEO_SCALING_MODE_SCALE_TO_FIT);
        player.setVideoChangeFrameRateStrategy(inlineMode || compatOut
                ? C.VIDEO_CHANGE_FRAME_RATE_STRATEGY_OFF
                : C.VIDEO_CHANGE_FRAME_RATE_STRATEGY_ONLY_IF_SEAMLESS);
        player.setAudioAttributes(new AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_MOVIE).build(), true);
        player.setHandleAudioBecomingNoisy(true);
        player.addListener(this);
        if (inlineMode && mobTex != null) player.setVideoTextureView(mobTex);
        else if (compatTex != null) { player.setVideoTextureView(compatTex); fit(); }
        else player.setVideoSurfaceView(surface);
        long at = seconds > 0 ? (long) (seconds * 1000) : C.TIME_UNSET;
        MediaSource src = mediaSource(url, true);
        if (externalAudioUrl != null && !externalAudioUrl.isEmpty()) {
            // Native Media3 hardware-clock dual mux: highest-quality video track + external dub audio track (zero re-encode, zero lag).
            // Disable chunkless prep on externalAudioUrl so muxed TS dub playlists always expose their audio track to FilteringMediaSource.
            // clipDurations=false ensures shorter external audio credits never truncate the 4K video timeline.
            hasExternalAudio = true;
            MediaSource videoOnly = new FilteringMediaSource(src, C.TRACK_TYPE_VIDEO);
            MediaSource audioOnly = new OffsetMediaSource(
                    new FilteringMediaSource(mediaSource(externalAudioUrl, false), C.TRACK_TYPE_AUDIO),
                    pendingAudioOffsetUs);
            src = new MergingMediaSource(/* adjustPeriodTimeOffsets= */ true, /* clipDurations= */ false, videoOnly, audioOnly);
        }
        player.setMediaSource(src, at);
        player.setPlayWhenReady(!startPaused);
        player.prepare();
        activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        main.removeCallbacks(tick);
        main.postDelayed(tick, 250);
    }

    // Use identical source routing for the main player and its muted preview (supports HLS + progressive MP4/MKV/WebM on both LocalOrigin and external URLs).
    private static androidx.media3.exoplayer.source.MediaSource mediaSource(String url) {
        return mediaSource(url, true);
    }

    private static androidx.media3.exoplayer.source.MediaSource mediaSource(String url, boolean allowChunkless) {
        DataSource.Factory relay = Relay::new;
        if (url.startsWith(LocalOrigin.ORIGIN)) {
            String path = Uri.parse(url).getPath();
            boolean progressive = path != null && (path.endsWith("/seg") || path.matches("(?i).*\\.(mp4|mkv|webm|mov)$"));
            if (progressive) {
                MediaItem item = new MediaItem.Builder().setUri(url).build();
                return new androidx.media3.exoplayer.source.ProgressiveMediaSource.Factory(relay)
                        .setLoadErrorHandlingPolicy(RESILIENT_ERRORS)
                        .createMediaSource(item);
            }
            return new HlsMediaSource.Factory(relay)
                    .setAllowChunklessPreparation(allowChunkless)
                    .setLoadErrorHandlingPolicy(RESILIENT_ERRORS)
                    .createMediaSource(new MediaItem.Builder().setUri(url).setMimeType(MimeTypes.APPLICATION_M3U8).build());
        } else {
            // an addon's own link: HLS, or a direct file (MP4/MKV/WebM) that ExoPlayer decodes in hardware
            androidx.media3.datasource.DefaultHttpDataSource.Factory web = new androidx.media3.datasource.DefaultHttpDataSource.Factory()
                    .setUserAgent("Mozilla/5.0 (Linux; Android) RE:OTAKU").setAllowCrossProtocolRedirects(true).setConnectTimeoutMs(15_000).setReadTimeoutMs(20_000);
            boolean hls = url.toLowerCase(java.util.Locale.ROOT).matches(".*\\.m3u8(\\?.*)?$");
            MediaItem item = new MediaItem.Builder().setUri(url).setMimeType(hls ? MimeTypes.APPLICATION_M3U8 : null).build();
            return hls ? new HlsMediaSource.Factory(web).setAllowChunklessPreparation(allowChunkless).setLoadErrorHandlingPolicy(RESILIENT_ERRORS).createMediaSource(item)
                    : new androidx.media3.exoplayer.source.ProgressiveMediaSource.Factory(web).setLoadErrorHandlingPolicy(RESILIENT_ERRORS).createMediaSource(item);
        }
    }

    private void caps() {
        if (selector == null) return;
        int h = maxHeight > 0 ? maxHeight : (weak ? 1080 : 2160);   // 4K UHD ready on capable TVs; 1080p cap on low-RAM sticks
        int maxW = maxHeight > 0 ? (int) Math.round(h * 16.0 / 9.0) + 260 : Integer.MAX_VALUE; // +260 preserves DCI 4K (4096x2160)
        // The emulator's decoder cannot change picture size adaptively without green frames, and decoding 4K 16Mbps
        // in Auto mode causes audio/video stutter; cap Auto to 1080p/anamorphic-1440p on emulator while keeping explicit
        // user quality() picks (including 4K UHD) unrestricted.
        boolean oneSize = android.os.Build.HARDWARE.contains("ranchu") || android.os.Build.HARDWARE.contains("goldfish");
        int effMaxW = (oneSize && maxHeight == 0) ? 2700 : maxW;
        int effMaxH = (oneSize && maxHeight == 0) ? 1144 : (h + 64);
        DefaultTrackSelector.Parameters.Builder b = selector.buildUponParameters()
                .clearOverridesOfType(C.TRACK_TYPE_VIDEO)
                .setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true)
                .setExceedAudioConstraintsIfNecessary(true)
                .setMaxVideoSize(effMaxW, effMaxH)
                .setExceedVideoConstraintsIfNecessary(true)
                .setAllowVideoNonSeamlessAdaptiveness(!oneSize);
        if (oneSize && maxHeight == 0) {
            b.setMinVideoSize(0, 0).setForceHighestSupportedBitrate(true);
        } else {
            // Keep smooth ABR active within the chosen height cap on real devices so slow networks never stall
            b.setMinVideoSize(0, 0).setForceHighestSupportedBitrate(false);
        }
        selector.setParameters(b);
    }

    void audio(String language, int groupIndex, int trackIndex) {
        if (selector == null) return;
        if (player != null && groupIndex >= 0 && trackIndex >= 0) {
            Tracks current = player.getCurrentTracks();
            int audioGroupCursor = 0;
            for (Tracks.Group g : current.getGroups()) {
                if (g.getType() != C.TRACK_TYPE_AUDIO) continue;
                if (audioGroupCursor == groupIndex && trackIndex < g.getMediaTrackGroup().length) {
                    if (g.isTrackSelected(trackIndex)) return; // Already active: avoid track churn / audio glitch
                    Format picked = g.getMediaTrackGroup().getFormat(trackIndex);
                    DefaultTrackSelector.Parameters.Builder ab = selector.buildUponParameters()
                            .clearOverridesOfType(C.TRACK_TYPE_AUDIO)
                            .addOverride(new TrackSelectionOverride(g.getMediaTrackGroup(), trackIndex));
                    if (picked.language != null && !picked.language.isEmpty() && !"und".equals(picked.language)) {
                        ab.setPreferredAudioLanguage(picked.language);
                    }
                    selector.setParameters(ab);
                    // Flush buffered audio from the previous rendition immediately so the newly chosen language plays at once
                    long pos = Math.max(0L, player.getCurrentPosition());
                    player.seekTo(pos);
                    return;
                }
                audioGroupCursor++;
            }
        }
        if (language != null && language.matches("[a-zA-Z]{2,3}([_-][a-zA-Z0-9]{2,8})*")) {
            selector.setParameters(selector.buildUponParameters()
                    .clearOverridesOfType(C.TRACK_TYPE_AUDIO)
                    .setPreferredAudioLanguage(language));
            if (player != null) {
                long pos = Math.max(0L, player.getCurrentPosition());
                player.seekTo(pos);
            }
        }
    }

    void quality(int height, int groupIndex, int trackIndex) {
        maxHeight = height;
        tried1080Fallback = (height > 0 && height <= 1080);
        if (selector == null) return;
        boolean oneSize = android.os.Build.HARDWARE.contains("ranchu") || android.os.Build.HARDWARE.contains("goldfish");
        if (player != null && groupIndex >= 0 && trackIndex >= 0) {
            Tracks current = player.getCurrentTracks();
            int videoGroupCursor = 0;
            for (Tracks.Group g : current.getGroups()) {
                if (g.getType() != C.TRACK_TYPE_VIDEO) continue;
                if (videoGroupCursor == groupIndex && trackIndex < g.getMediaTrackGroup().length) {
                    boolean alreadySelected = g.isTrackSelected(trackIndex);
                    selector.setParameters(selector.buildUponParameters()
                            .clearOverridesOfType(C.TRACK_TYPE_VIDEO)
                            .setMinVideoSize(0, 0)
                            .setMaxVideoSize(Integer.MAX_VALUE, Integer.MAX_VALUE)
                            .setForceHighestSupportedBitrate(false)
                            .addOverride(new TrackSelectionOverride(g.getMediaTrackGroup(), trackIndex)));
                    if (oneSize && !alreadySelected) {
                        long pos = Math.max(0, player.getCurrentPosition());
                        player.seekTo(pos);
                    }
                    return;
                }
                videoGroupCursor++;
            }
        }
        caps();
        if (oneSize && player != null) {
            long pos = Math.max(0, player.getCurrentPosition());
            player.seekTo(pos);
        }
    }
    void pause(boolean p) { if (player != null) player.setPlayWhenReady(!p); }
    void seek(double s) { if (player != null) player.seekTo(Math.max(0, (long) (s * 1000))); }
    void rate(float r) { if (player != null) player.setPlaybackSpeed(Math.max(.5f, Math.min(2f, r))); }
    void audioOffset(long offsetMs) {
        long clamped = Math.max(-30_000L, Math.min(30_000L, offsetMs));
        long targetUs = clamped * 1000L;
        long prev = pendingAudioOffsetUs.getAndSet(targetUs);
        if (player != null && hasExternalAudio && prev != targetUs) {
            // OffsetMediaPeriod swaps appliedAudioOffsetUs = pendingAudioOffsetUs inside seekToUs()
            // on the ExoPlayer playback thread so DefaultAudioSink is flushed before timestamps shift.
            long pos = Math.max(0L, player.getCurrentPosition());
            player.seekTo(pos);
        }
        state();
    }
    private String fitMode = "contain";
    void setFitMode(String mode) {
        String m = ("cover".equals(mode) || "fill".equals(mode)) ? mode : "contain";
        if (!m.equals(this.fitMode)) {
            this.fitMode = m;
            fit();
        }
    }
    void volume(float v, boolean muted) { if (player != null) player.setVolume(muted ? 0f : Math.max(0f, Math.min(1f, v))); }
    void setTopInset(int insetPx) {
        topInsetPx = Math.max(0, insetPx);
        if (inlineMode && videoBox != null) applyInlinePosition();
    }
    void onWebScroll(int scrollX, int scrollY) {
        if (!inlineMode) return;
        lastScrollX = scrollX;
        lastScrollY = scrollY;
        if (videoBox != null && !boxFs) applyInlinePosition();
    }
    void setBounds(int leftPx, int topPx, int widthPx, int heightPx, float radiusPx, boolean visible, boolean fs, int scrollX, int scrollY) {
        if (!inlineMode) return;
        boxRadius = Math.max(0f, radiusPx);
        boxFs = fs;
        boxX = fs ? 0 : leftPx;
        boxY = fs ? 0 : topPx;
        lastScrollX = scrollX;
        lastScrollY = scrollY;
        docX = fs ? 0 : (leftPx + scrollX);
        docY = fs ? 0 : (topPx + scrollY);
        boxW = fs ? FrameLayout.LayoutParams.MATCH_PARENT : Math.max(0, widthPx);
        boxH = fs ? FrameLayout.LayoutParams.MATCH_PARENT : Math.max(0, heightPx);
        boxVisible = visible && (fs || (boxW >= 8 && boxH >= 8));
        if (videoBox == null) return;
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) videoBox.getLayoutParams();
        if (lp.width != boxW || lp.height != boxH || lp.leftMargin != 0 || lp.topMargin != 0) {
            lp.width = boxW;
            lp.height = boxH;
            lp.leftMargin = 0;
            lp.topMargin = 0;
            lp.gravity = Gravity.TOP | Gravity.START;
            videoBox.setLayoutParams(lp);
        }
        videoBox.invalidateOutline();
        applyInlinePosition();
        fit();
        videoBox.post(this::fit);
    }
    private void applyInlinePosition() {
        if (!inlineMode || videoBox == null) return;
        if (!boxVisible || (!boxFs && (boxW < 8 || boxH < 8))) {
            videoBox.setVisibility(View.GONE);
            return;
        }
        int curX = boxFs ? 0 : (docX - lastScrollX);
        int curY = boxFs ? 0 : (docY - lastScrollY);
        int clipTop = boxFs ? 0 : topInsetPx;
        int hostH = host.getHeight();
        if (!boxFs && (curY + boxH <= clipTop || (hostH > 0 && curY >= hostH))) {
            videoBox.setVisibility(View.GONE);
            return;
        }
        videoBox.setVisibility(View.VISIBLE);
        videoBox.setTranslationX(curX);
        videoBox.setTranslationY(curY);
    }
    boolean active() { return player != null; }

    void stop() {
        loadGen++;
        if (pendingFallback != null) { main.removeCallbacks(pendingFallback); pendingFallback = null; }
        main.removeCallbacks(tick);
        main.removeCallbacks(preKill); preKill.run();
        hasExternalAudio = false;
        tried1080Fallback = false;
        pendingAudioOffsetUs.set(0L);
        if (player != null) { player.removeListener(this); player.release(); player = null; selector = null; }
        if (surface != null) { host.removeView(surface); surface = null; }
        if (compatTex != null) { host.removeView(compatTex); compatTex = null; }
        compatOut = false;
        if (videoBox != null) { host.removeView(videoBox); videoBox = null; mobTex = null; }
        boxFs = false; boxW = 0; boxH = 0; boxVisible = false;
        syncHdrColorMode(false);
        activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    private boolean displaySupportsHdr() {
        if (cachedDisplayHdr != null) return cachedDisplayHdr;
        boolean ok = false;
        try {
            if (Build.VERSION.SDK_INT >= 24) {
                Display d = Build.VERSION.SDK_INT >= 30 ? activity.getDisplay() : activity.getWindowManager().getDefaultDisplay();
                if (d != null) {
                    Display.HdrCapabilities caps = d.getHdrCapabilities();
                    if (caps != null) {
                        int[] types = caps.getSupportedHdrTypes();
                        ok = types != null && types.length > 0;
                    }
                }
            }
            if (!ok && Build.VERSION.SDK_INT >= 26) {
                ok = activity.getResources().getConfiguration().isScreenHdr();
            }
        } catch (Throwable ignored) { }
        cachedDisplayHdr = ok;
        return ok;
    }

    private static String detectHdrFormat(Format vf) {
        if (vf == null) return "";
        if (MimeTypes.VIDEO_DOLBY_VISION.equals(vf.sampleMimeType)) return "Dolby Vision";
        if (vf.colorInfo != null) {
            if (vf.colorInfo.colorTransfer == C.COLOR_TRANSFER_ST2084) return "HDR10";
            if (vf.colorInfo.colorTransfer == C.COLOR_TRANSFER_HLG) return "HLG";
        }
        return "";
    }

    private void syncHdrColorMode(boolean streamIsHdr) {
        if (Build.VERSION.SDK_INT < 26) return;
        boolean want = streamIsHdr && !compatOut && displaySupportsHdr();
        if (want == hdrWindowActive) return;
        hdrWindowActive = want;
        try {
            WindowManager.LayoutParams lp = activity.getWindow().getAttributes();
            int targetMode = want ? ActivityInfo.COLOR_MODE_HDR : ActivityInfo.COLOR_MODE_DEFAULT;
            if (lp.getColorMode() != targetMode) {
                lp.setColorMode(targetMode);
                activity.getWindow().setAttributes(lp);
            }
        } catch (Throwable t) {
            Log.w(TAG, "HDR colorMode switch ignored", t);
        }
    }

    /** Shows the frame at t (seconds) in a small window centred on x, its foot at y (fractions of the screen), w wide. */
    void preview(boolean off, double t, double x, double y, double w, boolean force) {
        main.removeCallbacks(preKill);
        if (off || url == null || player == null || (weak && !force) || t < 0) {
            main.removeCallbacks(preSeek);
            preWant = -1;
            if (tex != null) tex.setVisibility(View.GONE);
            main.postDelayed(preKill, 8000);
            return;
        }
        try {
            if (pre == null) makePreview();
            int W = host.getWidth(), H = host.getHeight(), pw = (int) Math.round(W * Math.max(.08, Math.min(.3, w))), ph = Math.round(pw / Math.max(1f, aspect));
            int pad = Math.round(W * .03f), left = (int) Math.round(W * x - pw / 2.0), top = (int) Math.round(H * y) - ph;
            left = Math.max(pad, Math.min(W - pw - pad, left)); top = Math.max(pad, top);
            FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) tex.getLayoutParams();
            if (lp.width != pw || lp.height != ph || lp.leftMargin != left || lp.topMargin != top) { lp.width = pw; lp.height = ph; lp.leftMargin = left; lp.topMargin = top; lp.gravity = Gravity.TOP | Gravity.START; tex.setLayoutParams(lp); }
            tex.setVisibility(View.VISIBLE);
            preWant = t;
            long now = android.os.SystemClock.uptimeMillis();
            if (now - preAt > 180) seekPreview(); else { main.removeCallbacks(preSeek); main.postDelayed(preSeek, 180 - (now - preAt)); }
        } catch (Exception e) { Log.w(TAG, "preview", e); preKill.run(); }
    }

    private final Runnable preSeek = this::seekPreview;
    private void seekPreview() {
        if (pre == null || preWant < 0) return;
        preAt = android.os.SystemClock.uptimeMillis();
        pre.seekTo((long) (preWant * 1000));
    }

    private void makePreview() {
        tex = new TextureView(activity);
        final float r = activity.getResources().getDisplayMetrics().density * 10;
        tex.setOutlineProvider(new ViewOutlineProvider() { @Override public void getOutline(View v, Outline o) { o.setRoundRect(0, 0, v.getWidth(), v.getHeight(), r); } });
        tex.setClipToOutline(true);
        tex.setElevation(r * 1.2f);
        tex.setAlpha(0f);
        host.addView(tex, surface != null ? 1 : 0, new FrameLayout.LayoutParams(16, 9));
        MediaCodecSelector soft = (mime, secure, tunneling) -> {
            List<MediaCodecInfo> all = MediaCodecSelector.DEFAULT.getDecoderInfos(mime, secure, tunneling), out = new ArrayList<>();
            for (MediaCodecInfo i : all) if (i.softwareOnly) out.add(i);
            for (MediaCodecInfo i : all) if (!i.softwareOnly) out.add(i);
            return out;
        };
        DefaultTrackSelector ps = new DefaultTrackSelector(activity);
        ps.setParameters(ps.buildUponParameters().setForceLowestBitrate(true).setMaxVideoSize(854, 480)
                .setTrackTypeDisabled(C.TRACK_TYPE_AUDIO, true).setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true));
        DefaultLoadControl lc = new DefaultLoadControl.Builder().setBufferDurationsMs(800, 1600, 300, 300).setTargetBufferBytes(3 * 1024 * 1024).build();
        pre = new ExoPlayer.Builder(activity, new DefaultRenderersFactory(activity).setMediaCodecSelector(soft).setEnableDecoderFallback(true))
                .setTrackSelector(ps).setLoadControl(lc).build();
        pre.setVolume(0f);
        pre.setSeekParameters(SeekParameters.CLOSEST_SYNC);
        pre.setVideoTextureView(tex);
        pre.addListener(new Player.Listener() {
            @Override public void onRenderedFirstFrame() { if (tex != null) tex.setAlpha(1f); }
            @Override public void onPlayerError(@NonNull PlaybackException e) { Log.w(TAG, "preview " + e.getErrorCodeName()); main.post(preKill); }
        });
        pre.setMediaSource(mediaSource(url));
        pre.setPlayWhenReady(false);
        pre.prepare();
    }

    private final Runnable preKill = this::killPreview;
    private void killPreview() {
        main.removeCallbacks(preSeek);
        if (pre != null) { pre.release(); pre = null; }
        if (tex != null) { host.removeView(tex); tex = null; }
        preWant = -1;
    }

    private final Runnable tick = new Runnable() {
        @Override public void run() {
            if (player == null) return;
            state();
            noPictureWatchdog();
            if (player == null) return;
            main.postDelayed(this, player.isPlaying() ? 250 : 1000);
        }
    };

    private void state() {
        if (player == null) return;
        try {
            JSONObject o = new JSONObject();
            o.put("type", "tv");
            o.put("t", player.getCurrentPosition() / 1000.0);
            long d = player.getDuration();
            o.put("d", d == C.TIME_UNSET ? 0 : d / 1000.0);
            o.put("b", player.getBufferedPosition() / 1000.0);
            o.put("playing", player.isPlaying());
            o.put("paused", !player.getPlayWhenReady());
            o.put("wait", player.getPlaybackState() == Player.STATE_BUFFERING);
            o.put("end", player.getPlaybackState() == Player.STATE_ENDED);
            o.put("rate", player.getPlaybackParameters().speed);
            VideoSize v = player.getVideoSize();
            int effW = v.width > 0 ? Math.round(v.width * (v.pixelWidthHeightRatio > 0 ? v.pixelWidthHeightRatio : 1f)) : 0;
            o.put("w", effW);
            o.put("h", v.height);
            Format vf = player.getVideoFormat();
            String hdrFmt = detectHdrFormat(vf);
            boolean dispHdr = displaySupportsHdr();
            boolean hdrActive = !hdrFmt.isEmpty() && dispHdr;
            syncHdrColorMode(!hdrFmt.isEmpty());
            if (vf != null) {
                if (vf.frameRate > 0) o.put("fps", Math.round(vf.frameRate * 100.0) / 100.0);
                if (vf.sampleMimeType != null) o.put("vCodec", vf.sampleMimeType.replace("video/", "").toUpperCase(java.util.Locale.ROOT));
                if (vf.bitrate > 0) o.put("vBitrate", vf.bitrate / 1000);
            }
            if (!hdrFmt.isEmpty()) o.put("hdr", hdrFmt);
            o.put("hdrActive", hdrActive);
            o.put("displayHdr", dispHdr);
            DefaultBandwidthMeter bm = sharedMeter;
            if (bm != null) {
                long est = bm.getBitrateEstimate();
                if (est > 0) o.put("bw", est / 1000);
            }
            Format af = player.getAudioFormat();
            if (af != null) {
                if (af.sampleMimeType != null) o.put("aCodec", af.sampleMimeType.replace("audio/", "").toUpperCase(java.util.Locale.ROOT));
                if (af.channelCount > 0) o.put("aCh", af.channelCount);
                if (af.sampleRate > 0) o.put("aRate", af.sampleRate);
            }
            if (hasExternalAudio) o.put("aOff", pendingAudioOffsetUs.get() / 1000L);
            androidx.media3.exoplayer.DecoderCounters dc = player.getVideoDecoderCounters();
            if (dc != null) {
                o.put("dropped", dc.droppedBufferCount);
            }
            send.accept(o);
        } catch (Exception e) { Log.w(TAG, "state", e); }
    }

    @Override public void onRenderedFirstFrame() { firstFrame = true; }

    /**
     * Sound and subtitles running but the decoder never delivered a frame to the overlay surface: switch this set to the
     * compatibility output once, remember it, and carry on from the same moment.
     */
    private void noPictureWatchdog() {
        if (inlineMode || compatOut || firstFrame || player == null) return;
        if (!player.isPlaying()) return;
        long now = android.os.SystemClock.uptimeMillis();
        if (playStartedAt == 0L) { playStartedAt = now; return; }
        if (now - playStartedAt < 6_000L) return;
        if (player.getVideoFormat() == null) return;              // audio-only stream: nothing to show
        if ("direct".equals(videoOutPref(activity))) return;      // the viewer chose the overlay explicitly
        Log.w(TAG, "no video frame after 6s of playback; switching to compatibility output");
        setVideoOutPref(activity, "compat-auto");
        try { JSONObject o = new JSONObject(); o.put("type", "tvVideoOut").put("mode", "compat").put("auto", true); send.accept(o); } catch (Exception ignored) { }
        long at = Math.max(0L, player.getCurrentPosition());
        boolean paused = !player.getPlayWhenReady();
        load(url, extAudioUrl, fbUrl, at / 1000.0, maxHeight, paused, lastOffsetMs);
    }

    @Override public void onPlaybackStateChanged(int s) { state(); }
    @Override public void onIsPlayingChanged(boolean p) { state(); main.removeCallbacks(tick); main.postDelayed(tick, p ? 250 : 1000); }
    @Override public void onVideoSizeChanged(@NonNull VideoSize v) {
        if (v.width > 0 && v.height > 0) { aspect = v.width * v.pixelWidthHeightRatio / v.height; fit(); }
        state();
    }

    @Override public void onTracksChanged(@NonNull Tracks tracks) {
        try {
            JSONObject o = new JSONObject();
            o.put("type", "tvTracks");
            org.json.JSONArray hs = new org.json.JSONArray(), audio = new org.json.JSONArray(), audioTracks = new org.json.JSONArray(), videoTracks = new org.json.JSONArray();
            String selectedAudio = null;
            int audioGroupCursor = 0, videoGroupCursor = 0;
            for (Tracks.Group g : tracks.getGroups()) {
                if (g.getType() == C.TRACK_TYPE_AUDIO) {
                    TrackGroup group = g.getMediaTrackGroup();
                    for (int i = 0; i < group.length; i++) {
                        Format format = group.getFormat(i);
                        boolean sel = g.isTrackSelected(i);
                        if (g.isTrackSupported(i, true) || sel) {
                            if (format.language != null) audio.put(format.language);
                            JSONObject tr = new JSONObject();
                            tr.put("groupIndex", audioGroupCursor);
                            tr.put("trackIndex", i);
                            String rawLbl = cleanPlayerLabel(format.label);
                            String cleanLang = (format.language != null && !"und".equalsIgnoreCase(format.language)) ? format.language : "";
                            tr.put("lang", cleanLang);
                            tr.put("label", !rawLbl.isEmpty() ? rawLbl : (!cleanLang.isEmpty() ? cleanLang : (audioTracks.length() == 0 ? "Original" : "Audio " + (audioTracks.length() + 1))));
                            if (format.channelCount > 0) tr.put("channels", format.channelCount);
                            if (format.bitrate > 0) tr.put("bitrate", format.bitrate / 1000);
                            tr.put("selected", sel);
                            audioTracks.put(tr);
                        }
                        if (sel && format.language != null) selectedAudio = format.language;
                    }
                    audioGroupCursor++;
                }
                if (g.getType() != C.TRACK_TYPE_VIDEO) continue;
                TrackGroup tg = g.getMediaTrackGroup();
                for (int i = 0; i < tg.length; i++) {
                    Format f = tg.getFormat(i);
                    if (f.height > 0 || f.width > 0) {
                        int effH = Math.max(f.height, (int) Math.round(f.width * 9.0 / 16.0));
                        int tier = effH >= 1800 ? 2160 : effH >= 1300 ? 1440 : effH >= 960 ? 1080 : effH >= 640 ? 720 : effH >= 420 ? 480 : 360;
                        hs.put(tier);
                        boolean vsel = g.isTrackSelected(i);
                        if (g.isTrackSupported(i, true) || vsel) {
                            JSONObject vt = new JSONObject();
                            vt.put("groupIndex", videoGroupCursor);
                            vt.put("trackIndex", i);
                            vt.put("w", f.width);
                            vt.put("h", f.height);
                            vt.put("tier", tier);
                            vt.put("bitrate", f.bitrate > 0 ? f.bitrate / 1000 : 0);
                            vt.put("selected", vsel);
                            videoTracks.put(vt);
                        }
                    }
                }
                videoGroupCursor++;
            }
            o.put("heights", hs).put("videoTracks", videoTracks).put("audioLanguages", audio).put("audioTracks", audioTracks)
                    .put("selectedAudio", selectedAudio == null ? JSONObject.NULL : selectedAudio);
            send.accept(o);
        } catch (Exception ignored) { }
    }

    private static final java.util.regex.Pattern BRACKET_TAG_PAT = java.util.regex.Pattern.compile("\\[([^\\]]+)\\]");
    private static final java.util.regex.Pattern MEANINGFUL_TAG_PAT = java.util.regex.Pattern.compile(
            "(?i)(latino|latam|castellano|espa[nñ]ol|spain|es-419|es-es|pt-br|brasil|brazil|dub|sub|orig|jp|ja|en|es|pt|fr|de|it|tr|hi|ru|ar|ko|zh|5\\.1|7\\.1|2\\.0|atmos|stereo|surround|mono)");

    private static String cleanPlayerLabel(String raw) {
        if (raw == null || raw.isEmpty()) return "";
        java.util.regex.Matcher m = BRACKET_TAG_PAT.matcher(raw);
        StringBuffer sb = new StringBuffer();
        while (m.find()) {
            String inner = m.group(1) != null ? m.group(1).trim() : "";
            if (!inner.isEmpty() && MEANINGFUL_TAG_PAT.matcher(inner).find()) {
                m.appendReplacement(sb, java.util.regex.Matcher.quoteReplacement(" (" + inner + ") "));
            } else {
                m.appendReplacement(sb, " ");
            }
        }
        m.appendTail(sb);
        return sb.toString().replaceAll("\\s+", " ").trim();
    }

    @Override public void onPlayerError(@NonNull PlaybackException e) {
        Log.w(TAG, "error " + e.getErrorCodeName(), e);
        int code = e.errorCode;
        if (!tried1080Fallback && player != null && (maxHeight == 0 || maxHeight > 1080)
                && (code == PlaybackException.ERROR_CODE_DECODER_INIT_FAILED
                || code == PlaybackException.ERROR_CODE_DECODING_FAILED
                || code == PlaybackException.ERROR_CODE_DECODING_FORMAT_EXCEEDS_CAPABILITIES
                || code == PlaybackException.ERROR_CODE_DECODING_FORMAT_UNSUPPORTED)) {
            tried1080Fallback = true;
            maxHeight = 1080;
            long pos = Math.max(0L, player.getCurrentPosition());
            boolean play = player.getPlayWhenReady();
            Log.w(TAG, "4K decoder error (" + e.getErrorCodeName() + "), stepping down to 1080p at " + (pos / 1000.0) + "s");
            caps();
            player.seekTo(pos);
            player.setPlayWhenReady(play);
            player.prepare();
            return;
        }
        if (mergeFallbackUrl != null && !mergeFallbackUrl.isEmpty()) {
            final String fb = mergeFallbackUrl;
            final double at = player == null ? 0 : Math.max(0, player.getCurrentPosition() / 1000.0);
            final int h = maxHeight;
            final boolean wasPaused = player != null && !player.getPlayWhenReady();
            final int gen = loadGen;
            mergeFallbackUrl = null;
            Log.w(TAG, "HD+audio merge error (" + e.getErrorCodeName() + "), falling back cleanly to native dub stream at " + at + "s");
            try {
                JSONObject o = new JSONObject();
                o.put("type", "tvMergeFallback").put("code", e.getErrorCodeName()).put("t", at);
                send.accept(o);
            } catch (Exception ignored) { }
            if (pendingFallback != null) main.removeCallbacks(pendingFallback);
            pendingFallback = () -> {
                pendingFallback = null;
                if (gen != loadGen) return;
                load(fb, null, null, at, h, wasPaused, 0L);
            };
            main.post(pendingFallback);
            return;
        }
        try {
            JSONObject o = new JSONObject();
            o.put("type", "tvError").put("code", e.getErrorCodeName()).put("t", player == null ? 0 : player.getCurrentPosition() / 1000.0);
            send.accept(o);
        } catch (Exception ignored) { }
    }

    private void fit() {
        if (inlineMode) {
            if (mobTex == null || videoBox == null) return;
            // Keep mobTex MATCH_PARENT inside videoBox so layout always matches videoBox cleanly across orientation/fullscreen flips
            FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) mobTex.getLayoutParams();
            if (p.width != FrameLayout.LayoutParams.MATCH_PARENT || p.height != FrameLayout.LayoutParams.MATCH_PARENT) {
                p.width = FrameLayout.LayoutParams.MATCH_PARENT;
                p.height = FrameLayout.LayoutParams.MATCH_PARENT;
                p.gravity = Gravity.CENTER;
                mobTex.setLayoutParams(p);
            }
            int w = mobTex.getWidth() > 0 ? mobTex.getWidth() : (boxFs ? host.getWidth() : (boxW > 0 ? boxW : videoBox.getWidth()));
            int h = mobTex.getHeight() > 0 ? mobTex.getHeight() : (boxFs ? host.getHeight() : (boxH > 0 ? boxH : videoBox.getHeight()));
            if (w <= 0 || h <= 0) return;
            float vidAspect = aspect > 0.2f ? aspect : (16f / 9f);
            float boxAspect = (float) w / (float) h;
            float sx = 1f, sy = 1f;
            if ("cover".equals(fitMode)) {
                if (vidAspect > boxAspect) sx = vidAspect / boxAspect;
                else sy = boxAspect / vidAspect;
            } else if (!"fill".equals(fitMode)) {
                // default "contain"
                if (vidAspect > boxAspect) sy = boxAspect / vidAspect;
                else sx = vidAspect / boxAspect;
            }
            android.graphics.Matrix mx = new android.graphics.Matrix();
            mx.setScale(sx, sy, w * 0.5f, h * 0.5f);
            mobTex.setTransform(mx);
            return;
        }
        View target = surface != null ? surface : compatTex;
        if (target == null || host.getWidth() == 0) return;
        int w = host.getWidth(), h = host.getHeight(), vw = w, vh = Math.round(w / aspect);
        if ("fill".equals(fitMode)) {
            vw = w; vh = h;
        } else if ("cover".equals(fitMode)) {
            if (vh < h) { vh = h; vw = Math.round(h * aspect); }
        } else {
            if (vh > h) { vh = h; vw = Math.round(h * aspect); }
        }
        FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) target.getLayoutParams();
        if (p.width != vw || p.height != vh) { p.width = vw; p.height = vh; p.gravity = Gravity.CENTER; target.setLayoutParams(p); }
        target.setVisibility(View.VISIBLE);
    }

    /** Reads the app's own signed relay links without going through a web server. */
    private static final class Relay extends BaseDataSource {
        private InputStream in;
        private Uri uri;
        private long left;
        private boolean opened;

        Relay() { super(true); }

        @Override public long open(@NonNull DataSpec spec) throws IOException {
            uri = spec.uri;
            transferInitializing(spec);
            String path = uri.getPath();
            if (!"reotaku.com".equals(uri.getHost()) || path == null) throw new IOException("not a relay link");
            java.util.Map<String, String> reqHeaders = new java.util.HashMap<>();
            if (spec.position > 0 || spec.length != C.LENGTH_UNSET) {
                String range = "bytes=" + spec.position + "-" + (spec.length != C.LENGTH_UNSET ? (spec.position + spec.length - 1) : "");
                reqHeaders.put("Range", range);
            }
            ReotakuSources.Response r;
            switch (path) {
                case "/api/hls": r = ReotakuSources.relay(uri, reqHeaders); break;
                case "/api/reotaku-media/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/reotaku-media/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/reotaku-media/subs": r = ReotakuSources.subtitleRelay(uri); break;
                case "/api/reotaku-backup/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/reotaku-backup/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/reotaku-backup/sub": r = ReotakuSources.subtitleRelay(uri); break;
                case "/api/reotaku-pt/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/reotaku-pt/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/reotaku-es/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/reotaku-es/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/reotaku-audio/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/reotaku-audio/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/reotaku-hi/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/reotaku-hi/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/reotaku-hi/subs": r = ReotakuSources.subtitleRelay(uri); break;
                case "/api/reotaku-series/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/reotaku-series/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/reotaku-series/sub": r = ReotakuSources.subtitleRelay(uri); break;
                case "/api/altSrc/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/altSrc/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/altSrc/sub": r = ReotakuSources.subtitleRelay(uri); break;
                case "/api/reotaku-private/hls": r = ReotakuSources.hlsRelay(uri); break;
                case "/api/reotaku-private/seg": r = ReotakuSources.segmentRelay(uri, reqHeaders); break;
                case "/api/reotaku-private/subs": r = ReotakuSources.subtitleRelay(uri); break;
                default: throw new IOException("not a relay link: " + path);
            }
            if (r == null || (r.status != 200 && r.status != 206)) throw new IOException("relay " + (r == null ? 0 : r.status));
            in = (r.body instanceof java.io.BufferedInputStream) ? r.body : new java.io.BufferedInputStream(r.body, 64 * 1024);
            if (r.status == 200 && spec.position > 0) {
                long skip = spec.position;
                while (skip > 0) { long n = in.skip(skip); if (n <= 0) { if (in.read() < 0) break; n = 1; } skip -= n; }
            }
            long resolvedLen = spec.length;
            if (resolvedLen == C.LENGTH_UNSET && r.headers != null) {
                String cl = r.headers.get("Content-Length");
                if (cl == null) cl = r.headers.get("content-length");
                if (cl != null && cl.matches("\\d+")) {
                    try {
                        long parsedCl = Long.parseLong(cl);
                        if (parsedCl > 0) {
                            resolvedLen = (r.status == 200 && spec.position > 0) ? Math.max(0L, parsedCl - spec.position) : parsedCl;
                        }
                    } catch (NumberFormatException ignored) {}
                }
            }
            left = resolvedLen;
            opened = true;
            transferStarted(spec);
            return resolvedLen;
        }

        @Override public int read(@NonNull byte[] buffer, int offset, int length) throws IOException {
            if (length == 0) return 0;
            if (left == 0) return C.RESULT_END_OF_INPUT;
            int n = in.read(buffer, offset, left > 0 ? (int) Math.min(left, length) : length);
            if (n < 0) return C.RESULT_END_OF_INPUT;
            if (left > 0) left -= n;
            bytesTransferred(n);
            return n;
        }

        @Override public Uri getUri() { return uri; }

        @Override public void close() throws IOException {
            try { if (in != null) in.close(); }
            finally { in = null; if (opened) { opened = false; transferEnded(); } }
        }
    }

    /** Live sample-level time shift for external merged audio tracks (zero stream reload, handles studio-intro deltas). */
    private static final class OffsetMediaSource extends WrappingMediaSource {
        private final AtomicLong pendingOffsetUs;

        OffsetMediaSource(MediaSource mediaSource, AtomicLong pendingOffsetUs) {
            super(mediaSource);
            this.pendingOffsetUs = pendingOffsetUs;
        }

        @Override public MediaPeriod createPeriod(MediaPeriodId id, Allocator allocator, long startPositionUs) {
            long off = pendingOffsetUs.get();
            return new OffsetMediaPeriod(
                    mediaSource.createPeriod(id, allocator, Math.max(0L, startPositionUs - off)),
                    pendingOffsetUs,
                    off);
        }

        @Override public void releasePeriod(MediaPeriod mediaPeriod) {
            mediaSource.releasePeriod(((OffsetMediaPeriod) mediaPeriod).inner);
        }
    }

    private static final class OffsetMediaPeriod implements MediaPeriod, MediaPeriod.Callback {
        final MediaPeriod inner;
        private final AtomicLong pendingOffsetUs;
        long activeOffsetUs; // playback-thread only: latched only on prepare/selectTracks/seekToUs after AudioSink flush
        private Callback cb;

        OffsetMediaPeriod(MediaPeriod inner, AtomicLong pendingOffsetUs, long initialOffsetUs) {
            this.inner = inner;
            this.pendingOffsetUs = pendingOffsetUs;
            this.activeOffsetUs = initialOffsetUs;
        }

        @Override public void prepare(Callback callback, long positionUs) {
            this.cb = callback;
            this.activeOffsetUs = pendingOffsetUs.get();
            inner.prepare(this, Math.max(0L, positionUs - activeOffsetUs));
        }

        @Override public void maybeThrowPrepareError() throws IOException { inner.maybeThrowPrepareError(); }
        @Override public TrackGroupArray getTrackGroups() { return inner.getTrackGroups(); }
        @Override public List<StreamKey> getStreamKeys(List<ExoTrackSelection> trackSelections) { return inner.getStreamKeys(trackSelections); }

        @Override public long selectTracks(ExoTrackSelection[] selections, boolean[] mayRetainStreamFlags,
                                           SampleStream[] streams, boolean[] streamResetFlags, long positionUs) {
            SampleStream[] childStreams = new SampleStream[streams.length];
            for (int i = 0; i < streams.length; i++) {
                childStreams[i] = streams[i] instanceof OffsetSampleStream ? ((OffsetSampleStream) streams[i]).inner : null;
            }
            this.activeOffsetUs = pendingOffsetUs.get();
            inner.selectTracks(selections, mayRetainStreamFlags, childStreams, streamResetFlags, Math.max(0L, positionUs - activeOffsetUs));
            for (int i = 0; i < streams.length; i++) {
                if (childStreams[i] == null) {
                    streams[i] = null;
                } else if (!(streams[i] instanceof OffsetSampleStream) || ((OffsetSampleStream) streams[i]).inner != childStreams[i]) {
                    streams[i] = new OffsetSampleStream(childStreams[i], this);
                }
            }
            return positionUs;
        }

        @Override public void discardBuffer(long positionUs, boolean toKeyframe) {
            inner.discardBuffer(Math.max(0L, positionUs - activeOffsetUs), toKeyframe);
        }

        @Override public long readDiscontinuity() {
            long d = inner.readDiscontinuity();
            return d == C.TIME_UNSET ? C.TIME_UNSET : Math.max(0L, d + activeOffsetUs);
        }

        @Override public long seekToUs(long positionUs) {
            this.activeOffsetUs = pendingOffsetUs.get();
            inner.seekToUs(Math.max(0L, positionUs - activeOffsetUs));
            return positionUs;
        }

        @Override public long getAdjustedSeekPositionUs(long positionUs, SeekParameters seekParameters) {
            long off = pendingOffsetUs.get();
            return Math.max(0L, inner.getAdjustedSeekPositionUs(Math.max(0L, positionUs - off), seekParameters) + off);
        }

        @Override public long getBufferedPositionUs() {
            long p = inner.getBufferedPositionUs();
            if (p == C.TIME_END_OF_SOURCE) return C.TIME_END_OF_SOURCE;
            if (p <= 0L) return 0L;
            return Math.max(0L, p + activeOffsetUs);
        }

        @Override public long getNextLoadPositionUs() {
            long p = inner.getNextLoadPositionUs();
            if (p == C.TIME_END_OF_SOURCE) return C.TIME_END_OF_SOURCE;
            if (p <= 0L) return 0L;
            return Math.max(0L, p + activeOffsetUs);
        }

        @Override public boolean continueLoading(LoadingInfo loadingInfo) {
            long off = activeOffsetUs;
            LoadingInfo adj = off == 0L ? loadingInfo
                    : loadingInfo.buildUpon().setPlaybackPositionUs(Math.max(0L, loadingInfo.playbackPositionUs - off)).build();
            return inner.continueLoading(adj);
        }

        @Override public boolean isLoading() { return inner.isLoading(); }
        @Override public void reevaluateBuffer(long positionUs) { inner.reevaluateBuffer(Math.max(0L, positionUs - activeOffsetUs)); }
        @Override public void onPrepared(MediaPeriod mediaPeriod) { if (cb != null) cb.onPrepared(this); }
        @Override public void onContinueLoadingRequested(MediaPeriod source) { if (cb != null) cb.onContinueLoadingRequested(this); }
    }

    private static final class OffsetSampleStream implements SampleStream {
        final SampleStream inner;
        private final OffsetMediaPeriod period;

        OffsetSampleStream(SampleStream inner, OffsetMediaPeriod period) {
            this.inner = inner;
            this.period = period;
        }

        @Override public boolean isReady() { return inner.isReady(); }
        @Override public void maybeThrowError() throws IOException { inner.maybeThrowError(); }

        @Override public int readData(FormatHolder formatHolder, DecoderInputBuffer buffer, int readFlags) {
            long off = period.activeOffsetUs;
            if (off == 0L) return inner.readData(formatHolder, buffer, readFlags);
            boolean canDrop = (readFlags & FLAG_PEEK) == 0 && (readFlags & FLAG_OMIT_SAMPLE_DATA) == 0;
            while (true) {
                int res = inner.readData(formatHolder, buffer, readFlags);
                if (res != C.RESULT_BUFFER_READ || buffer.isEndOfStream()) return res;
                long shifted = buffer.timeUs + off;
                if (shifted < 0L && canDrop) {
                    buffer.clear();
                    continue;
                }
                buffer.timeUs = shifted;
                return res;
            }
        }

        @Override public int skipData(long positionUs) {
            return inner.skipData(Math.max(0L, positionUs - period.activeOffsetUs));
        }
    }
}
