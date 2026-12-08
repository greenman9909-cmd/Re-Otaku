/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.content.Context;
import android.util.Log;

import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.FutureTask;

/**
 * Everything the app has ever learnt about a series, kept on the device.
 * A catalogue that is busy, slow or offline can no longer empty a page: the last good answer is served instead, and the
 * same question asked twice at the same moment is sent once.
 */
final class Catalogue {
    private static final String TAG = "ReotakuCatalogue";
    private static final long MAX_BYTES = 72L * 1024 * 1024, KEEP = 90L * 86_400_000L;
    private static final long MEM_MAX_BYTES = 12L * 1024 * 1024;
    private static final int MEM_MAX_ENTRIES = 600;
    private static volatile File dir;
    private static final ConcurrentHashMap<String, FutureTask<byte[]>> live = new ConcurrentHashMap<>();
    private static final Map<String, Long> next = new HashMap<>();
    private static final Map<String, Long> dynamicGap = new HashMap<>();
    private static final java.util.LinkedHashMap<String, Entry> mem = new java.util.LinkedHashMap<String, Entry>(128, .75f, true);
    private static long memBytes = 0;
    private static final ExecutorService io = Executors.newSingleThreadExecutor(r -> { Thread t = new Thread(r, "ReotakuCatIO"); t.setDaemon(true); return t; });
    private static final ExecutorService refresh = Executors.newFixedThreadPool(4, r -> { Thread t = new Thread(r, "ReotakuCatSWR"); t.setDaemon(true); return t; });

    static final class Entry { final long at; final byte[] body; Entry(long at, byte[] body) { this.at = at; this.body = body; } boolean fresh(long ttl) { return System.currentTimeMillis() - at < ttl; } }

    static void attach(Context c) {
        File d = new File(c.getFilesDir(), "catalogue");
        if (d.isDirectory() || d.mkdirs()) dir = d;
        io.execute(Catalogue::trim);
    }

    static void clearMemory() {
        synchronized (mem) { mem.clear(); memBytes = 0; }
    }

    private static void memPut(String key, Entry e) {
        if (e == null || e.body == null || e.body.length > 1024 * 1024) return;
        synchronized (mem) {
            Entry old = mem.put(key, e);
            if (old != null) memBytes -= old.body.length;
            memBytes += e.body.length;
            java.util.Iterator<Map.Entry<String, Entry>> it = mem.entrySet().iterator();
            while ((mem.size() > MEM_MAX_ENTRIES || memBytes > MEM_MAX_BYTES) && it.hasNext()) {
                Map.Entry<String, Entry> rm = it.next();
                if (rm.getKey().equals(key)) continue;
                memBytes -= rm.getValue().body.length;
                it.remove();
            }
        }
    }

    private static File file(String key) throws Exception {
        byte[] h = MessageDigest.getInstance("SHA-1").digest(key.getBytes(StandardCharsets.UTF_8));
        StringBuilder s = new StringBuilder(); for (byte b : h) s.append(String.format("%02x", b));
        return new File(dir, s.toString());
    }

    static Entry get(String key) {
        synchronized (mem) {
            Entry m = mem.get(key);
            if (m != null && System.currentTimeMillis() - m.at <= KEEP) return m;
        }
        if (dir == null) return null;
        try {
            File f = file(key); if (!f.isFile()) return null;
            try (DataInputStream in = new DataInputStream(new java.io.BufferedInputStream(new FileInputStream(f)))) {
                long at = in.readLong(); int n = in.readInt();
                if (n < 0 || n > 4 * 1024 * 1024 || System.currentTimeMillis() - at > KEEP) return null;
                byte[] b = new byte[n]; in.readFully(b);
                Entry e = new Entry(at, b);
                memPut(key, e);
                return e;
            }
        } catch (Exception e) { return null; }
    }

    static void put(String key, byte[] body) {
        if (body == null || body.length > 2 * 1024 * 1024) return;
        final byte[] copy = Arrays.copyOf(body, body.length);
        final long now = System.currentTimeMillis();
        memPut(key, new Entry(now, copy));
        if (dir == null) return;
        io.execute(() -> {
            File tmp = null;
            try {
                File f = file(key); tmp = new File(dir, f.getName() + ".new");
                try (DataOutputStream o = new DataOutputStream(new java.io.BufferedOutputStream(new FileOutputStream(tmp)))) { o.writeLong(now); o.writeInt(copy.length); o.write(copy); }
                if (!tmp.renameTo(f)) { f.delete(); tmp.renameTo(f); }
            } catch (Exception e) { if (tmp != null) tmp.delete(); }
        });
    }

    private static void trim() {
        File d = dir; File[] all = d == null ? null : d.listFiles(); if (all == null) return;
        long sum = 0; for (File f : all) sum += f.length();
        if (sum <= MAX_BYTES) return;
        Arrays.sort(all, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
        for (File f : all) { if (sum <= MAX_BYTES * 3 / 4) break; sum -= f.length(); f.delete(); }
    }

    /** Adjusts per-host pacing dynamically from upstream rate-limit headers (X-RateLimit-Remaining / Retry-After). */
    static void reportRateLimit(String host, int remaining, long retryAfterMs) {
        if (host == null) return;
        synchronized (next) {
            if (retryAfterMs > 0) {
                long clamped = Math.max(2000L, Math.min(30_000L, retryAfterMs));
                long at = System.currentTimeMillis() + clamped;
                Long old = next.get(host);
                if (old == null || old < at) next.put(host, at);
            }
            if (remaining >= 0) {
                long gap = remaining >= 25 ? 140L : remaining >= 12 ? 320L : remaining >= 5 ? 750L : 1400L;
                dynamicGap.put(host, gap);
            }
        }
    }

    static boolean isPaused(String host) {
        if (host == null) return false;
        synchronized (next) {
            Long at = next.get(host);
            return at != null && at - System.currentTimeMillis() > 1500L;
        }
    }

    /** Waits for this host's turn. Returns false when the queue is already too long to be worth waiting for. */
    private static boolean turn(String host, long gap, long max) throws InterruptedException {
        long wait;
        synchronized (next) {
            long effectiveGap = dynamicGap.containsKey(host) ? Math.max(gap, dynamicGap.get(host)) : gap;
            long now = System.currentTimeMillis(), at = Math.max(now, next.containsKey(host) ? next.get(host) : 0L);
            wait = at - now; if (wait > max) return false;
            next.put(host, at + effectiveGap);
        }
        if (wait > 0) Thread.sleep(wait);
        return true;
    }
    static void pause(String host, long ms) { synchronized (next) { long at = System.currentTimeMillis() + ms; Long old = next.get(host); if (old == null || old < at) next.put(host, at); } }

    /** The same question at the same moment is asked once. */
    static byte[] once(String key, Callable<byte[]> ask) throws Exception {
        FutureTask<byte[]> mine = new FutureTask<>(ask), job = live.putIfAbsent(key, mine);
        if (job == null) { job = mine; try { mine.run(); } finally { live.remove(key, mine); } }
        try { return job.get(); } catch (java.util.concurrent.ExecutionException e) { throw e.getCause() instanceof Exception ? (Exception) e.getCause() : e; }
    }

    interface Ask { byte[] run() throws Exception; }
    static final class Answer { final byte[] body; final boolean stale; Answer(byte[] b, boolean s) { body = b; stale = s; } }

    /**
     * Fresh copy -> at once (<1ms RAM). Old copy -> at once when `quick` or host is rate-limited, renewed behind it.
     * Nothing -> asked once (in-flight deduped); if that fails, the old copy.
     */
    static Answer answer(String key, long ttl, boolean quick, String host, long gap, long maxWait, Ask ask) throws Exception {
        Entry e = get(key);
        if (e != null && e.fresh(ttl)) return new Answer(e.body, false);
        Callable<byte[]> go = () -> {
            if (host != null && !turn(host, gap, maxWait)) throw new IOException("busy");
            byte[] b = ask.run(); put(key, b); return b;
        };
        if (e != null && (quick || isPaused(host))) {
            if (!isPaused(host) && !live.containsKey(key)) {
                refresh.execute(() -> { try { once(key, go); } catch (Exception x) { Log.d(TAG, "refresh " + x.getMessage()); } });
            }
            return new Answer(e.body, true);
        }
        try { return new Answer(once(key, go), false); }
        catch (Exception x) { if (e != null) return new Answer(e.body, true); throw x; }
    }

    static byte[] read(InputStream in) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); return o.toByteArray(); }
    private Catalogue() {}
}
