/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.media.MediaCodec;
import android.media.MediaDataSource;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;
import android.util.Log;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InterruptedIOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Pure on-device, zero-disk-cache automatic audio lip-sync aligner.
 * Fetches short in-memory audio slices concurrently from the primary video stream and external dub
 * stream, decodes AAC via MediaExtractor + MediaCodec into 100 Hz RMS envelopes using a zero-copy
 * segmented MediaDataSource, and computes local-normalized Pearson cross-correlation (strictly in
 * [-1, 1]) in two passes (fast ±14.5s, wide ±30s fallback) to recover studio-intro offsets.
 */
public final class AudioSyncAligner {
    private static final String TAG = "ReotakuAudioSync";
    private static final String LOCAL_ORIGIN = "https://reotaku.com";
    private static final int MAX_SLICE_BYTES = 12 * 1024 * 1024;
    private static final int MAX_SEG_BYTES = 10 * 1024 * 1024;
    private static final int CHUNK_TARGET_BYTES = 8 * 1024 * 1024;
    private static final int CHUNK_MAX_SEGS = 4;
    private static final int MAX_SEG_CACHE_BYTES = 20 * 1024 * 1024;
    private static final long CACHE_TTL_MS = 6L * 60L * 60_000L;
    private static final long TOTAL_BUDGET_MS = 20_000L;
    private static final int MAX_OFFSET_MS = 30_000;

    private static final Pattern ATTR_URI = Pattern.compile("URI=\"([^\"]+)\"");
    private static final Pattern ATTR_BW = Pattern.compile("BANDWIDTH=(\\d+)");
    private static final Pattern ATTR_CH = Pattern.compile("CHANNELS=\"(\\d+)");

    private static final ExecutorService POOL = Executors.newFixedThreadPool(6, r -> {
        Thread t = new Thread(r, "reotaku-audio-sync");
        t.setDaemon(true);
        return t;
    });
    private static final ExecutorService SEG_POOL = Executors.newFixedThreadPool(10, r -> {
        Thread t = new Thread(r, "reotaku-audio-sync-seg");
        t.setDaemon(true);
        return t;
    });

    private static final class CacheEntry {
        final long at;
        final JSONObject result;
        CacheEntry(long at, JSONObject result) { this.at = at; this.result = result; }
    }

    private static final Map<String, CacheEntry> CACHE = Collections.synchronizedMap(
            new LinkedHashMap<String, CacheEntry>(65, 0.75f, true) {
                @Override protected boolean removeEldestEntry(Map.Entry<String, CacheEntry> e) { return size() > 64; }
            });

    // Fixed lock stripes eliminate unbounded per-key lock map growth on rotating URLs.
    private static final Object[] LOCK_STRIPES = new Object[64];
    static {
        for (int i = 0; i < LOCK_STRIPES.length; i++) LOCK_STRIPES[i] = new Object();
    }

    private AudioSyncAligner() {}

    public static ReotakuSources.Response sync(Uri req) {
        long t0 = System.currentTimeMillis();
        long deadlineNanos = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(TOTAL_BUDGET_MS);
        try {
            String videoUrl = normLocal(req.getQueryParameter("videoUrl"));
            String audioUrl = normLocal(req.getQueryParameter("audioUrl"));
            String logicalKey = req.getQueryParameter("key");
            boolean force = "1".equals(req.getQueryParameter("force"));
            double atSec = parseDouble(req.getQueryParameter("at"), 300.0);
            if (videoUrl == null || audioUrl == null) {
                return json(400, new JSONObject().put("ok", false).put("error", "BAD_PARAMS").toString());
            }

            String srcFp = sourceFingerprint(videoUrl) + ">" + sourceFingerprint(audioUrl);
            String cacheKey = (logicalKey != null && !logicalKey.trim().isEmpty())
                    ? ("k:" + logicalKey.trim() + "|" + srcFp)
                    : (videoUrl + "|" + audioUrl);
            if (!force) {
                CacheEntry hit = CACHE.get(cacheKey);
                if (hit != null && System.currentTimeMillis() - hit.at < CACHE_TTL_MS) {
                    return json(200, hit.result.toString());
                }
            }

            Object stripe = LOCK_STRIPES[Math.floorMod(cacheKey.hashCode(), LOCK_STRIPES.length)];
            synchronized (stripe) {
                if (!force) {
                    CacheEntry hit = CACHE.get(cacheKey);
                    if (hit != null && System.currentTimeMillis() - hit.at < CACHE_TTL_MS) {
                        return json(200, hit.result.toString());
                    }
                }

                JSONObject res = computeOffset(videoUrl, audioUrl, atSec, t0, deadlineNanos);
                if (res.optBoolean("ok", false)) {
                    CACHE.put(cacheKey, new CacheEntry(System.currentTimeMillis(), res));
                }
                return json(200, res.toString());
            }
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            return json(200, "{\"ok\":false,\"reason\":\"interrupted\"}");
        } catch (Exception e) {
            Log.w(TAG, "sync failed: " + e.getMessage());
            try {
                return json(200, new JSONObject().put("ok", false).put("error", String.valueOf(e.getMessage())).toString());
            } catch (Exception ignored) {
                return json(200, "{\"ok\":false}");
            }
        }
    }

    private static final class MatchResult {
        final boolean confident;
        final long offsetMs;
        final long rawOffsetMs;
        final double bestCorr;
        final double margin;
        final String failReason;
        MatchResult(boolean confident, long offsetMs, long rawOffsetMs, double bestCorr, double margin, String failReason) {
            this.confident = confident;
            this.offsetMs = offsetMs;
            this.rawOffsetMs = rawOffsetMs;
            this.bestCorr = bestCorr;
            this.margin = margin;
            this.failReason = failReason;
        }
    }

    private static long remainingMs(long deadlineNanos) {
        return TimeUnit.NANOSECONDS.toMillis(deadlineNanos - System.nanoTime());
    }

    private static JSONObject computeOffset(String videoUrl, String audioUrl, double atSec, long t0, long deadlineNanos) throws Exception {
        Future<MediaPlaylist> fVid = POOL.submit(() -> resolveMediaPlaylist(videoUrl, true));
        Future<MediaPlaylist> fAud = POOL.submit(() -> resolveMediaPlaylist(audioUrl, true));
        MediaPlaylist vidPl = null;
        MediaPlaylist audPl = null;
        try {
            long w1 = Math.max(500L, Math.min(9_000L, remainingMs(deadlineNanos)));
            vidPl = fVid.get(w1, TimeUnit.MILLISECONDS);
            long w2 = Math.max(500L, Math.min(9_000L, remainingMs(deadlineNanos)));
            audPl = fAud.get(w2, TimeUnit.MILLISECONDS);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw ie;
        } catch (Exception ignored) {
        } finally {
            fVid.cancel(true);
            fAud.cancel(true);
        }

        if (vidPl == null || audPl == null) {
            return new JSONObject().put("ok", false).put("reason", "empty_playlist");
        }
        if (vidPl.unsupportedReason != null || audPl.unsupportedReason != null) {
            return new JSONObject().put("ok", false).put("reason",
                    vidPl.unsupportedReason != null ? vidPl.unsupportedReason : audPl.unsupportedReason);
        }
        if (vidPl.segs.isEmpty() || audPl.segs.isEmpty()) {
            return new JSONObject().put("ok", false).put("reason", "empty_playlist");
        }

        double minDur = Math.min(vidPl.totalDur, audPl.totalDur);
        if (minDur < 45.0) {
            return new JSONObject().put("ok", false).put("reason", "too_short");
        }

        // Avoid silent studio-logo intros (<90s) and end credits (>total-120s)
        double probeSec = (atSec >= 90.0 && atSec <= minDur - 120.0)
                ? atSec
                : Math.min(360.0, Math.max(75.0, minDur * 0.12));
        if (probeSec + 40.0 > minDur) probeSec = Math.max(30.0, minDur * 0.5 - 20.0);

        final ConcurrentHashMap<String, byte[]> segCache = new ConcurrentHashMap<>();
        final AtomicInteger segCacheBytes = new AtomicInteger(0);

        // Pass 1 (Fast): 16s ref (trimmed to exact window) + 48s tgt (±14.5s search) fetched concurrently.
        MatchResult m = runPass(vidPl, audPl, probeSec, 16.0, 16.0, 32.0, 14_500L, segCache, segCacheBytes, 1, deadlineNanos);

        // Pass 2 (Wide fallback): only if Pass 1 didn't lock and >=5s budget remains.
        if (!m.confident && remainingMs(deadlineNanos) >= 5_000L && !Thread.currentThread().isInterrupted()) {
            double wideProbe = probeSec;
            if ("silent_window".equals(m.failReason)) {
                if (probeSec + 220.0 < minDur - 60.0) wideProbe = probeSec + 180.0;
                else if (probeSec - 180.0 >= 60.0) wideProbe = probeSec - 180.0;
            }
            if (Math.abs(wideProbe - probeSec) > 1.0) {
                segCache.clear();
                segCacheBytes.set(0);
            }
            MatchResult m2 = runPass(vidPl, audPl, wideProbe, 24.0, 30.0, 54.0, MAX_OFFSET_MS, segCache, segCacheBytes, 2, deadlineNanos);
            if (m2.confident || m2.bestCorr > m.bestCorr) {
                m = m2;
                probeSec = wideProbe;
            }
        }

        segCache.clear();
        long elapsedMs = System.currentTimeMillis() - t0;
        Log.i(TAG, "sync ok=" + m.confident + " offsetMs=" + m.offsetMs + " rawMs=" + m.rawOffsetMs
                + " corr=" + String.format(Locale.US, "%.3f", m.bestCorr)
                + " margin=" + String.format(Locale.US, "%.3f", m.margin)
                + " reason=" + m.failReason + " elapsedMs=" + elapsedMs);

        JSONObject out = new JSONObject();
        out.put("ok", m.confident);
        out.put("offsetMs", m.confident ? m.offsetMs : 0L);
        out.put("rawOffsetMs", m.rawOffsetMs);
        out.put("confidence", Math.round(m.bestCorr * 1000.0) / 1000.0);
        out.put("margin", Math.round(m.margin * 1000.0) / 1000.0);
        out.put("probeSec", Math.round(probeSec * 10.0) / 10.0);
        out.put("videoDur", Math.round(vidPl.totalDur * 10.0) / 10.0);
        out.put("audioDur", Math.round(audPl.totalDur * 10.0) / 10.0);
        out.put("elapsedMs", elapsedMs);
        if (!m.confident && m.failReason != null) out.put("reason", m.failReason);
        return out;
    }

    private static MatchResult runPass(
            MediaPlaylist vidPl, MediaPlaylist audPl, double probeSec,
            double refLenSec, double tgtBeforeSec, double tgtAfterSec,
            long maxPassOffsetMs, ConcurrentHashMap<String, byte[]> segCache,
            AtomicInteger segCacheBytes, int passNum, long deadlineNanos) throws Exception {
        final double refStartWant = probeSec;
        final double refEndWant = Math.min(vidPl.totalDur, probeSec + refLenSec);
        final double tgtStartWant = Math.max(0.0, probeSec - tgtBeforeSec);
        final double tgtEndWant = Math.min(audPl.totalDur, probeSec + tgtAfterSec);

        long passRem = remainingMs(deadlineNanos);
        if (passRem < 1_200L) return new MatchResult(false, 0L, 0L, 0.0, 0.0, "timeout");

        Future<AudioEnvelope> fRef = POOL.submit(() ->
                extractEnvelopeForWindow("ref" + passNum, vidPl, refStartWant, refEndWant, true, segCache, segCacheBytes, deadlineNanos));
        Future<AudioEnvelope> fTgt = POOL.submit(() ->
                extractEnvelopeForWindow("tgt" + passNum, audPl, tgtStartWant, tgtEndWant, false, segCache, segCacheBytes, deadlineNanos));
        AudioEnvelope ref = null;
        AudioEnvelope tgt = null;
        try {
            long w1 = Math.max(400L, remainingMs(deadlineNanos));
            ref = fRef.get(w1, TimeUnit.MILLISECONDS);
            long w2 = Math.max(400L, remainingMs(deadlineNanos));
            tgt = fTgt.get(w2, TimeUnit.MILLISECONDS);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw ie;
        } catch (Exception ignored) {
        } finally {
            fRef.cancel(true);
            fTgt.cancel(true);
        }

        if (ref == null || tgt == null || ref.env.length < 600 || tgt.env.length < ref.env.length + 400) {
            return new MatchResult(false, 0L, 0L, 0.0, 0.0, "decode_short");
        }

        float[] rn = normalize(ref.env);
        if (rn == null) {
            return new MatchResult(false, 0L, 0L, 0.0, 0.0, "silent_window");
        }

        // Prefix sums on raw tgt.env for exact local-window Pearson NCC strictly in [-1, 1].
        final float[] te = tgt.env;
        final int tLen = te.length;
        final double[] pref = new double[tLen + 1];
        final double[] pref2 = new double[tLen + 1];
        for (int i = 0; i < tLen; i++) {
            double v = te[i];
            pref[i + 1] = pref[i] + v;
            pref2[i + 1] = pref2[i] + v * v;
        }
        double tgtMean = pref[tLen] / tLen;
        double tgtVar = (pref2[tLen] / tLen) - tgtMean * tgtMean;
        if (tgtVar < 1e-6) {
            return new MatchResult(false, 0L, 0L, 0.0, 0.0, "silent_window");
        }

        int refLen = rn.length;
        int maxLag = tLen - refLen;

        // Stage 1: coarse 50ms search (stride 5)
        int coarseBest = -1;
        double coarseScore = -2.0;
        for (int lag = 0; lag <= maxLag; lag += 5) {
            double c = correlateLocal(rn, te, pref, pref2, lag);
            if (c > coarseScore) {
                coarseScore = c;
                coarseBest = lag;
            }
        }
        if (coarseBest < 0 || coarseScore < -1.5) {
            return new MatchResult(false, 0L, 0L, 0.0, 0.0, "silent_window");
        }

        // Stage 2: fine 10ms refine around coarse peak (±20 bins)
        int lo = Math.max(0, coarseBest - 20);
        int hi = Math.min(maxLag, coarseBest + 20);
        int bestLag = coarseBest;
        double bestCorr = coarseScore;
        for (int lag = lo; lag <= hi; lag++) {
            double c = correlateLocal(rn, te, pref, pref2, lag);
            if (c > bestCorr) {
                bestCorr = c;
                bestLag = lag;
            }
        }

        // Measure strongest competing peak at least 2.0s (200 bins) away for confidence
        double secondPeak = -2.0;
        for (int lag = 0; lag <= maxLag; lag += 10) {
            if (Math.abs(lag - bestLag) < 200) continue;
            double c = correlateLocal(rn, te, pref, pref2, lag);
            if (c > secondPeak) secondPeak = c;
        }
        boolean hasSecond = secondPeak > -1.5;
        if (!hasSecond) secondPeak = 0.0;

        double margin = bestCorr - secondPeak;
        boolean confident = hasSecond && (passNum == 1
                ? ((bestCorr >= 0.36 && margin >= 0.10) || (bestCorr >= 0.52 && margin >= 0.06))
                : ((bestCorr >= 0.32 && margin >= 0.08) || (bestCorr >= 0.50 && margin >= 0.05)));

        double matchedTgtSec = tgt.baseSec + (bestLag * 0.01);
        long rawOffsetMs = Math.round((ref.baseSec - matchedTgtSec) * 1000.0);
        // Round to nearest 50ms for clean display & stable alignment
        long offsetMs = Math.round(rawOffsetMs / 50.0) * 50L;
        if (Math.abs(offsetMs) > maxPassOffsetMs) confident = false;
        // Guard both passes against boundary peaks hugging the search edge
        if (bestLag < 30 || bestLag > maxLag - 30) confident = false;
        // Deadband tiny sub-120ms jitter so already-synced releases stay at 0ms
        if (Math.abs(offsetMs) <= 120L) offsetMs = 0L;

        return new MatchResult(confident, offsetMs, rawOffsetMs, bestCorr, margin, confident ? "ok" : "low_confidence");
    }

    /** Exact local-window Pearson correlation strictly bounded to [-1.0, 1.0]. Since rn is zero-mean unit-variance, dot(rn, te) / (n * localStd) equals exact NCC. */
    private static double correlateLocal(float[] rn, float[] te, double[] pref, double[] pref2, int lag) {
        int n = rn.length;
        double sumT = pref[lag + n] - pref[lag];
        double sumT2 = pref2[lag + n] - pref2[lag];
        double var = (sumT2 - (sumT * sumT) / n) / n;
        if (var < 1e-6) return -2.0; // Silent local window: do not lock on noise floor
        double dot = 0.0;
        for (int i = 0; i < n; i++) {
            dot += rn[i] * te[lag + i];
        }
        double c = (dot / n) / Math.sqrt(var);
        return Math.max(-1.0, Math.min(1.0, c));
    }

    private static float[] normalize(float[] a) {
        int n = a.length;
        if (n < 100) return null;
        double mean = 0.0;
        for (int i = 0; i < n; i++) mean += a[i];
        mean /= n;
        double var = 0.0;
        for (int i = 0; i < n; i++) {
            double d = a[i] - mean;
            var += d * d;
        }
        double std = Math.sqrt(var / n);
        // 1e-3 RMS std threshold filters quiet/ambient noise floors (~30x above 16-bit PCM LSB)
        if (std < 1e-3) return null;
        float[] out = new float[n];
        for (int i = 0; i < n; i++) out[i] = (float) ((a[i] - mean) / std);
        return out;
    }

    private static final class Seg {
        final String url;
        final String initUrl;
        final int discSeq;
        final double startSec;
        final double durSec;
        Seg(String url, String initUrl, int discSeq, double startSec, double durSec) {
            this.url = url;
            this.initUrl = initUrl;
            this.discSeq = discSeq;
            this.startSec = startSec;
            this.durSec = durSec;
        }
    }

    private static final class MediaPlaylist {
        final List<Seg> segs;
        final double totalDur;
        final String unsupportedReason;
        MediaPlaylist(List<Seg> segs, double totalDur, String unsupportedReason) {
            this.segs = segs;
            this.totalDur = totalDur;
            this.unsupportedReason = unsupportedReason;
        }
    }

    private static MediaPlaylist resolveMediaPlaylist(String localUrl, boolean preferAudioTrackIfSeparate) throws IOException {
        byte[] raw = fetchInternalBytes(localUrl, 2 * 1024 * 1024);
        if (raw == null || raw.length == 0) return null;
        String text = new String(raw, StandardCharsets.UTF_8);

        if (text.contains("#EXT-X-STREAM-INF:")) {
            String[] lines = text.split("\\r?\\n");
            String sepAudio = null;
            int bestAudScore = -1;
            String lowestVar = null;
            long lowestBw = Long.MAX_VALUE;
            for (int i = 0; i < lines.length; i++) {
                String l = lines[i].trim();
                if (preferAudioTrackIfSeparate && l.startsWith("#EXT-X-MEDIA:") && l.contains("TYPE=AUDIO")) {
                    String low = l.toLowerCase(Locale.ROOT);
                    if (low.contains("describes-video") || low.contains("commentary") || low.contains("coment")) continue;
                    Matcher um = ATTR_URI.matcher(l);
                    if (!um.find()) continue;
                    String cand = normLocal(um.group(1));
                    if (cand == null) continue;
                    int score = 10;
                    if (l.contains("DEFAULT=YES")) score += 20;
                    else if (l.contains("AUTOSELECT=YES")) score += 8;
                    Matcher cm = ATTR_CH.matcher(l);
                    if (cm.find()) {
                        int ch = 2;
                        try { ch = Integer.parseInt(cm.group(1)); } catch (Exception ignored) {}
                        if (ch <= 2) score += 12; // Prefer stereo AAC over 5.1 E-AC-3 for fast universal MediaCodec decode
                        else score -= 6;
                    }
                    if (score > bestAudScore) {
                        bestAudScore = score;
                        sepAudio = cand;
                    }
                } else if (l.startsWith("#EXT-X-STREAM-INF:")) {
                    long bw = Long.MAX_VALUE - 1;
                    Matcher bm = ATTR_BW.matcher(l);
                    if (bm.find()) {
                        try { bw = Long.parseLong(bm.group(1)); } catch (Exception ignored) {}
                    }
                    for (int j = i + 1; j < lines.length; j++) {
                        String nxt = lines[j].trim();
                        if (nxt.isEmpty() || nxt.startsWith("#")) continue;
                        if (bw < lowestBw) {
                            lowestBw = bw;
                            lowestVar = normLocal(nxt);
                        }
                        break;
                    }
                }
            }
            String pick = sepAudio != null ? sepAudio : lowestVar;
            if (pick == null) return null;
            raw = fetchInternalBytes(pick, 2 * 1024 * 1024);
            if (raw == null || raw.length == 0) return null;
            text = new String(raw, StandardCharsets.UTF_8);
        }

        String curInit = null;
        int discSeq = 0;
        List<Seg> segs = new ArrayList<>();
        double t = 0.0, curD = 0.0;
        for (String rawLine : text.split("\\r?\\n")) {
            String l = rawLine.trim();
            if (l.isEmpty()) continue;
            if (l.startsWith("#EXT-X-KEY:") && !l.contains("METHOD=NONE")) {
                return new MediaPlaylist(Collections.emptyList(), 0.0, "encrypted_hls");
            } else if (l.startsWith("#EXT-X-BYTERANGE:")) {
                return new MediaPlaylist(Collections.emptyList(), 0.0, "byterange_hls");
            } else if (l.startsWith("#EXT-X-DISCONTINUITY")) {
                discSeq++;
            } else if (l.startsWith("#EXT-X-MAP:")) {
                Matcher um = ATTR_URI.matcher(l);
                if (um.find()) curInit = normLocal(um.group(1));
            } else if (l.startsWith("#EXTINF:")) {
                int comma = l.indexOf(',');
                String num = comma > 8 ? l.substring(8, comma) : l.substring(8);
                curD = parseDouble(num, 0.0);
            } else if (!l.startsWith("#")) {
                String u = normLocal(l);
                if (u != null) segs.add(new Seg(u, curInit, discSeq, t, curD));
                t += curD;
                curD = 0.0;
            }
        }
        return new MediaPlaylist(segs, t, null);
    }

    private static final class AudioEnvelope {
        final double baseSec;
        final float[] env;
        AudioEnvelope(double baseSec, float[] env) {
            this.baseSec = baseSec;
            this.env = env;
        }
    }

    /** Zero-copy MediaDataSource over contiguous downloaded segment byte[] slices (avoids 2x-3x ByteArrayOutputStream copying). */
    private static final class SegmentedMediaDataSource extends MediaDataSource {
        private final List<byte[]> parts;
        private final long[] starts;
        private final long totalLen;

        SegmentedMediaDataSource(List<byte[]> parts) {
            this.parts = parts;
            this.starts = new long[parts.size()];
            long pos = 0;
            for (int i = 0; i < parts.size(); i++) {
                starts[i] = pos;
                pos += parts.get(i).length;
            }
            this.totalLen = pos;
        }

        @Override public int readAt(long position, byte[] buffer, int offset, int size) {
            if (position < 0 || position >= totalLen) return -1;
            int lo = 0, hi = starts.length - 1;
            while (lo < hi) {
                int mid = (lo + hi + 1) >>> 1;
                if (starts[mid] <= position) lo = mid; else hi = mid - 1;
            }
            int written = 0;
            long curPos = position;
            for (int idx = lo; idx < parts.size() && written < size; idx++) {
                byte[] part = parts.get(idx);
                int innerOff = (int) (curPos - starts[idx]);
                if (innerOff >= part.length) continue;
                int n = Math.min(size - written, part.length - innerOff);
                System.arraycopy(part, innerOff, buffer, offset + written, n);
                written += n;
                curPos += n;
            }
            return written > 0 ? written : -1;
        }

        @Override public long getSize() { return totalLen; }
        @Override public void close() {}
    }

    private static byte[] fetchSegmentCached(String url, int maxBytes, ConcurrentHashMap<String, byte[]> segCache, AtomicInteger segCacheBytes) {
        byte[] hit = segCache.get(url);
        if (hit != null) return hit;
        if (Thread.currentThread().isInterrupted()) return null;
        try {
            byte[] got = fetchInternalBytes(url, maxBytes);
            if (got != null && got.length > 0 && !Thread.currentThread().isInterrupted()) {
                if (segCacheBytes.addAndGet(got.length) <= MAX_SEG_CACHE_BYTES) {
                    segCache.put(url, got);
                } else {
                    segCacheBytes.addAndGet(-got.length);
                }
            }
            return got;
        } catch (Exception e) {
            return null;
        }
    }

    private static AudioEnvelope extractEnvelopeForWindow(
            String tag, MediaPlaylist pl, double s0, double s1, boolean trimToWindow,
            ConcurrentHashMap<String, byte[]> segCache, AtomicInteger segCacheBytes,
            long deadlineNanos) throws IOException {
        List<Seg> chosen = new ArrayList<>();
        int targetDisc = -1;
        String targetInit = null;
        for (Seg s : pl.segs) {
            if (s.startSec + s.durSec > s0 && s.startSec < s1) {
                if (targetDisc < 0) {
                    targetDisc = s.discSeq;
                    targetInit = s.initUrl;
                } else if (s.discSeq != targetDisc || (targetInit == null ? s.initUrl != null : !targetInit.equals(s.initUrl))) {
                    break; // Keep one continuous segment run with matching init map
                }
                chosen.add(s);
            }
        }
        if (chosen.isEmpty()) return null;

        final String initUrl = targetInit;
        byte[] initBytes = null;
        if (initUrl != null) {
            long rem = remainingMs(deadlineNanos);
            if (rem <= 200L) return null;
            initBytes = fetchSegmentCached(initUrl, 2 * 1024 * 1024, segCache, segCacheBytes);
            if (initBytes == null || initBytes.length == 0) return null; // fMP4 without init map is undecodable
        }

        // Incremental chunked fetch + decode: keeps peak RAM under ~10 MB even on 1080p muxed fMP4 (zilla-networks)
        // so full 48s/84s windows never truncate at MAX_SLICE_BYTES and never blind 0ms/negative offsets.
        final double firstSegStart = chosen.get(0).startSec;
        double[] sumSq = new double[12000];
        int[] cnt = new int[12000];
        int maxBin = -1;
        long totalDecodedBytes = 0;

        int cursor = 0;
        while (cursor < chosen.size() && !Thread.currentThread().isInterrupted()) {
            long rem = remainingMs(deadlineNanos);
            if (rem <= 250L) break;

            int chunkEnd = Math.min(chosen.size(), cursor + CHUNK_MAX_SEGS);
            List<Future<byte[]>> segFutures = new ArrayList<>(chunkEnd - cursor);
            for (int i = cursor; i < chunkEnd; i++) {
                final String segUrl = chosen.get(i).url;
                segFutures.add(SEG_POOL.submit(() -> fetchSegmentCached(segUrl, MAX_SEG_BYTES, segCache, segCacheBytes)));
            }

            List<byte[]> segData = new ArrayList<>(chunkEnd - cursor);
            try {
                for (int i = 0; i < segFutures.size(); i++) {
                    long r = remainingMs(deadlineNanos);
                    if (r <= 200L) break;
                    byte[] b = segFutures.get(i).get(r, TimeUnit.MILLISECONDS);
                    if (b == null || b.length == 0) break;
                    segData.add(b);
                }
            } catch (InterruptedException ie) {
                Thread.currentThread().interrupt();
                return null;
            } catch (Exception ignored) {
            } finally {
                for (Future<byte[]> f : segFutures) f.cancel(true);
            }
            if (segData.isEmpty()) break;

            // Sub-batch downloaded segments so each MediaExtractor slice stays under ~10 MB
            int subIdx = 0;
            while (subIdx < segData.size() && !Thread.currentThread().isInterrupted()) {
                List<byte[]> parts = new ArrayList<>();
                long sliceBytes = 0;
                if (initBytes != null) {
                    parts.add(initBytes);
                    sliceBytes += initBytes.length;
                }
                int segStartIdx = cursor + subIdx;
                while (subIdx < segData.size()) {
                    byte[] sb = segData.get(subIdx);
                    if (parts.size() > (initBytes != null ? 1 : 0) && sliceBytes + sb.length > CHUNK_TARGET_BYTES) {
                        break;
                    }
                    parts.add(sb);
                    sliceBytes += sb.length;
                    subIdx++;
                }
                if (sliceBytes < 2048 || (initBytes != null && parts.size() < 2)) continue;
                totalDecodedBytes += sliceBytes;

                int binOffset = Math.max(0, (int) Math.round((chosen.get(segStartIdx).startSec - firstSegStart) * 100.0));
                AudioEnvelope chunkEnv = decodeToEnvelope(tag + "@" + segStartIdx, parts, sliceBytes, chosen.get(segStartIdx).startSec, deadlineNanos);
                if (chunkEnv == null || chunkEnv.env.length == 0) continue;
                int needLen = binOffset + chunkEnv.env.length;
                if (needLen > sumSq.length) {
                    int newLen = Math.min(20000, Math.max(needLen + 256, sumSq.length * 2));
                    double[] ns = new double[newLen];
                    int[] nc = new int[newLen];
                    System.arraycopy(sumSq, 0, ns, 0, sumSq.length);
                    System.arraycopy(cnt, 0, nc, 0, cnt.length);
                    sumSq = ns;
                    cnt = nc;
                }
                for (int k = 0; k < chunkEnv.env.length && (binOffset + k) < sumSq.length; k++) {
                    double v = chunkEnv.env[k];
                    int bi = binOffset + k;
                    sumSq[bi] += v * v;
                    cnt[bi]++;
                    if (bi > maxBin) maxBin = bi;
                }
            }
            if (segData.size() < (chunkEnd - cursor)) break;
            cursor = chunkEnd;
        }

        if (Thread.currentThread().isInterrupted() || maxBin < 100) {
            return null;
        }
        int nBins = maxBin + 1;
        float[] fullEnv = new float[nBins];
        for (int i = 0; i < nBins; i++) {
            fullEnv[i] = cnt[i] > 0 ? (float) Math.sqrt(sumSq[i] / cnt[i]) : 0f;
        }
        Log.i(TAG, "extractEnvelope[" + tag + "] segs=" + cursor + "/" + chosen.size()
                + " decodedBytes=" + totalDecodedBytes + " bins=" + nBins + " baseSec=" + firstSegStart);
        AudioEnvelope env = new AudioEnvelope(firstSegStart, fullEnv);

        // Trim ref envelope to the requested [s0, s1] span so oversized 10s boundary segments never shrink search range
        if (trimToWindow) {
            int startBin = Math.max(0, (int) Math.round((s0 - env.baseSec) * 100.0));
            int endBin = Math.min(env.env.length, (int) Math.round((s1 - env.baseSec) * 100.0));
            if (endBin - startBin >= 600) {
                float[] trimmed = new float[endBin - startBin];
                System.arraycopy(env.env, startBin, trimmed, 0, trimmed.length);
                return new AudioEnvelope(env.baseSec + (startBin * 0.01), trimmed);
            }
        }
        return env;
    }

    private static AudioEnvelope decodeToEnvelope(
            final String tag, final List<byte[]> parts, long totalBytes,
            double fallbackStartSec, long deadlineNanos) {
        MediaExtractor extractor = new MediaExtractor();
        MediaCodec codec = null;
        MediaFormat fmt = null;
        try {
            extractor.setDataSource(new SegmentedMediaDataSource(parts));

            int audioTrack = -1;
            for (int i = 0; i < extractor.getTrackCount(); i++) {
                MediaFormat f = extractor.getTrackFormat(i);
                String mime = f.getString(MediaFormat.KEY_MIME);
                if (mime != null && mime.startsWith("audio/")) {
                    audioTrack = i;
                    fmt = f;
                    break;
                }
            }
            if (audioTrack < 0 || fmt == null) {
                Log.w(TAG, "decodeToEnvelope[" + tag + "] no audio track in " + totalBytes + " bytes (tracks=" + extractor.getTrackCount() + ")");
                return null;
            }
            extractor.selectTrack(audioTrack);

            String mime = fmt.getString(MediaFormat.KEY_MIME);
            int sampleRate = fmt.containsKey(MediaFormat.KEY_SAMPLE_RATE) ? fmt.getInteger(MediaFormat.KEY_SAMPLE_RATE) : 44100;
            int channels = fmt.containsKey(MediaFormat.KEY_CHANNEL_COUNT) ? fmt.getInteger(MediaFormat.KEY_CHANNEL_COUNT) : 2;
            if (sampleRate <= 0) sampleRate = 44100;
            if (channels <= 0) channels = 2;
            fmt.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 256 * 1024);

            codec = MediaCodec.createDecoderByType(mime);
            codec.configure(fmt, null, null, 0);
            codec.start();

            double[] sumSq = new double[12000];
            int[] cnt = new int[12000];
            int maxBin = 0;
            long totalFrames = 0;

            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
            boolean inputDone = false;
            boolean outputDone = false;
            long decodeDeadline = Math.min(deadlineNanos, System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(7_000L));

            while (!outputDone && System.nanoTime() < decodeDeadline && !Thread.currentThread().isInterrupted()) {
                if (!inputDone) {
                    int inIdx = codec.dequeueInputBuffer(5_000);
                    if (inIdx >= 0) {
                        ByteBuffer inBuf = codec.getInputBuffer(inIdx);
                        if (inBuf != null) {
                            inBuf.clear();
                            int sz = extractor.readSampleData(inBuf, 0);
                            if (sz < 0) {
                                codec.queueInputBuffer(inIdx, 0, 0, 0L, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                                inputDone = true;
                            } else {
                                long pts = Math.max(0L, extractor.getSampleTime());
                                codec.queueInputBuffer(inIdx, 0, sz, pts, 0);
                                extractor.advance();
                            }
                        }
                    }
                }

                int outIdx = codec.dequeueOutputBuffer(info, 5_000);
                if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    MediaFormat outFmt = codec.getOutputFormat();
                    if (outFmt.containsKey(MediaFormat.KEY_SAMPLE_RATE)) {
                        int sr = outFmt.getInteger(MediaFormat.KEY_SAMPLE_RATE);
                        if (sr > 0) sampleRate = sr;
                    }
                    if (outFmt.containsKey(MediaFormat.KEY_CHANNEL_COUNT)) {
                        int ch = outFmt.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
                        if (ch > 0) channels = ch;
                    }
                } else if (outIdx >= 0) {
                    if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) outputDone = true;
                    ByteBuffer outBuf = codec.getOutputBuffer(outIdx);
                    if (outBuf != null && info.size > 0) {
                        outBuf.position(info.offset);
                        outBuf.limit(info.offset + info.size);
                        ByteBuffer slice = outBuf.slice().order(ByteOrder.LITTLE_ENDIAN);
                        int shorts = info.size / 2;
                        int frames = shorts / channels;
                        for (int f = 0; f < frames; f++) {
                            double mono = 0.0;
                            for (int c = 0; c < channels; c++) mono += slice.getShort();
                            mono = (mono / channels) / 32768.0;
                            // Exact 100 Hz bin index avoids 22.05 kHz integer-division drift
                            int bin = (int) ((totalFrames * 100L) / sampleRate);
                            if (bin >= sumSq.length) {
                                int newLen = Math.min(20000, sumSq.length * 2);
                                if (bin >= newLen) { outputDone = true; break; }
                                double[] ns = new double[newLen];
                                int[] nc = new int[newLen];
                                System.arraycopy(sumSq, 0, ns, 0, sumSq.length);
                                System.arraycopy(cnt, 0, nc, 0, cnt.length);
                                sumSq = ns;
                                cnt = nc;
                            }
                            sumSq[bin] += mono * mono;
                            cnt[bin]++;
                            if (bin > maxBin) maxBin = bin;
                            totalFrames++;
                        }
                    }
                    codec.releaseOutputBuffer(outIdx, false);
                }
            }

            if (!outputDone) {
                Log.w(TAG, "decodeToEnvelope[" + tag + "] incomplete decode (bins=" + maxBin + ", bytes=" + totalBytes + ")");
                return null;
            }

            int nBins = maxBin + 1;
            Log.i(TAG, "decodeToEnvelope[" + tag + "] bytes=" + totalBytes + " bins=" + nBins + " baseSec=" + fallbackStartSec);
            if (nBins < 100) return null;
            float[] env = new float[nBins];
            for (int i = 0; i < nBins; i++) {
                env[i] = cnt[i] > 0 ? (float) Math.sqrt(sumSq[i] / cnt[i]) : 0f;
            }
            return new AudioEnvelope(fallbackStartSec, env);
        } catch (Throwable t) {
            Log.w(TAG, "decodeToEnvelope[" + tag + "] failed bytes=" + totalBytes + " fmt=" + fmt + " err=" + t);
            return null;
        } finally {
            if (codec != null) {
                try { codec.stop(); } catch (Throwable ignored) {}
                try { codec.release(); } catch (Throwable ignored) {}
            }
            try { extractor.release(); } catch (Throwable ignored) {}
        }
    }

    private static byte[] fetchInternalBytes(String localUrl, int maxBytes) throws IOException {
        if (Thread.currentThread().isInterrupted()) throw new InterruptedIOException("cancelled");
        Uri u = Uri.parse(localUrl);
        String path = u.getPath();
        if (path == null) return null;
        Map<String, String> empty = Collections.emptyMap();
        ReotakuSources.Response r;
        switch (path) {
            case "/api/hls": r = ReotakuSources.relay(u, empty); break;
            case "/api/reotaku-media/hls": r = ReotakuSources.hlsRelay(u); break;
            case "/api/reotaku-media/seg": r = ReotakuSources.segmentRelay(u, empty); break;
            case "/api/reotaku-audio/hls": r = ReotakuSources.hlsRelay(u); break;
            case "/api/reotaku-audio/seg": r = ReotakuSources.segmentRelay(u, empty); break;
            case "/api/reotaku-es/hls": r = ReotakuSources.hlsRelay(u); break;
            case "/api/reotaku-es/seg": r = ReotakuSources.segmentRelay(u, empty); break;
            default: return null;
        }
        if (r == null || (r.status != 200 && r.status != 206) || r.body == null) return null;
        try (InputStream in = r.body) {
            ByteArrayOutputStream out = new ByteArrayOutputStream(32768);
            byte[] buf = new byte[16384];
            int n, total = 0;
            while ((n = in.read(buf)) >= 0) {
                if (Thread.currentThread().isInterrupted()) throw new InterruptedIOException("cancelled");
                total += n;
                if (total > maxBytes) throw new IOException("slice limit exceeded");
                out.write(buf, 0, n);
            }
            return out.toByteArray();
        }
    }

    private static String sourceFingerprint(String localUrl) {
        try {
            Uri u = Uri.parse(localUrl);
            String path = u.getPath() == null ? "" : u.getPath();
            String m = u.getQueryParameter("m");
            if (m != null && !m.isEmpty()) return path + ":m=" + m;
            String t = u.getQueryParameter("t");
            if (t != null && !t.isEmpty()) {
                int dot = t.indexOf('.');
                String b64 = dot > 0 ? t.substring(0, dot) : t;
                try {
                    String decoded = new String(android.util.Base64.decode(b64, android.util.Base64.URL_SAFE), StandardCharsets.UTF_8);
                    Matcher hm = Pattern.compile("https?://([^/\\s\"']+)").matcher(decoded);
                    if (hm.find()) return path + ":" + hm.group(1).toLowerCase(Locale.ROOT);
                } catch (Exception ignored) {}
            }
            String inner = u.getQueryParameter("u");
            if (inner != null && !inner.isEmpty()) {
                Uri iu = Uri.parse(inner);
                if (iu.getHost() != null) return path + ":" + iu.getHost().toLowerCase(Locale.ROOT);
            }
            return path;
        } catch (Exception e) {
            return "unk";
        }
    }

    private static String normLocal(String u) {
        if (u == null) return null;
        String s = u.trim();
        if (s.startsWith("/api/")) return LOCAL_ORIGIN + s;
        if (s.startsWith(LOCAL_ORIGIN + "/api/")) return s;
        return null;
    }

    private static double parseDouble(String s, double def) {
        try { return Double.parseDouble(s == null ? "" : s.trim()); } catch (Exception e) { return def; }
    }

    private static ReotakuSources.Response json(int status, String body) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store, no-cache, must-revalidate");
        h.put("Pragma", "no-cache");
        h.put("Access-Control-Allow-Origin", LOCAL_ORIGIN);
        return new ReotakuSources.Response("application/json", "UTF-8", status, status == 200 ? "OK" : "Error",
                h, new ByteArrayInputStream(body.getBytes(StandardCharsets.UTF_8)));
    }
}
