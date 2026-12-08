/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.util.Log;
import android.util.LruCache;

import com.google.android.gms.tasks.Task;
import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.common.model.RemoteModelManager;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.TranslateRemoteModel;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;

import org.json.JSONArray;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

/** Translates cue texts independently so the player can preserve their timing. */
final class CaptionTranslator implements AutoCloseable {
    private final LruCache<String, String> cache = new LruCache<>(2048);
    private final ConnectivityManager connectivity;
    private TranslateRemoteModel targetModel;
    private String target = "";
    private Translator translator;
    private Task<Void> model;
    private String pendingId;
    private boolean closed;

    CaptionTranslator(Context context) {
        connectivity = context.getSystemService(ConnectivityManager.class);
    }

    void translate(String id, JSONArray input, String to, Consumer<JSONArray> callback) {
        if (closed || input == null || input.length() == 0 || input.length() > 35) {
            callback.accept(null);
            return;
        }
        List<String> lines = new ArrayList<>();
        int length = 0;
        for (int i = 0; i < input.length(); i++) {
            Object value = input.opt(i);
            if (!(value instanceof String) || ((String) value).trim().isEmpty()) {
                callback.accept(null);
                return;
            }
            String line = (String) value;
            length += line.length();
            lines.add(line);
        }
        if (length > 1800) {
            callback.accept(null);
            return;
        }
        String rawTo = to == null ? "" : to.trim().toLowerCase(java.util.Locale.ROOT);
        if (rawTo.isEmpty()) rawTo = "es";
        if (rawTo.contains("-")) rawTo = rawTo.substring(0, rawTo.indexOf('-'));
        String wanted = rawTo.matches("[a-z]{2,3}") ? TranslateLanguage.fromLanguageTag(rawTo) : null;
        if (wanted == null) {
            callback.accept(null);
            return;
        }
        if (translator == null || !wanted.equals(target)) {
            if (translator != null) translator.close();
            target = wanted;
            model = null;
            cache.evictAll();
            targetModel = new TranslateRemoteModel.Builder(wanted).build();
            translator = Translation.getClient(new TranslatorOptions.Builder()
                    .setSourceLanguage(TranslateLanguage.ENGLISH)
                    .setTargetLanguage(wanted).build());
        }
        pendingId = id;
        final Translator active = translator;
        ensureModel().onSuccessTask(ignored -> {
            if (closed || !id.equals(pendingId)) return Tasks.forCanceled();
            List<Task<String>> requests = new ArrayList<>();
            for (String line : lines) {
                String cached = cache.get(line);
                requests.add(cached == null ? active.translate(line) : Tasks.forResult(cached));
            }
            return Tasks.<String>whenAllSuccess(requests);
        }).addOnCompleteListener(result -> {
            if (closed || !id.equals(pendingId)) return;
            pendingId = null;
            if (!result.isSuccessful()) {
                if (model != null && !model.isSuccessful()) model = null;
                Log.w("CaptionTranslator", "On-device caption translation failed", result.getException());
                callback.accept(null);
                return;
            }
            List<String> translated = result.getResult();
            for (int i = 0; i < lines.size(); i++) {
                String text = translated.get(i);
                if (text != null && !text.trim().isEmpty()) cache.put(lines.get(i), text);
            }
            callback.accept(new JSONArray(translated));
        });
    }

    private Task<Void> ensureModel() {
        return RemoteModelManager.getInstance().isModelDownloaded(targetModel).onSuccessTask(downloaded -> {
            if (downloaded) return Tasks.forResult(null);
            if (!hasValidatedWifi()) {
                return Tasks.forException(new IllegalStateException(
                        "The translation model is not installed and validated Wi-Fi is unavailable"));
            }
            if (model == null || model.isComplete()) {
                model = translator.downloadModelIfNeeded(
                        new DownloadConditions.Builder().requireWifi().build());
            }
            return model;
        });
    }

    private boolean hasValidatedWifi() {
        if (connectivity == null) return false;
        Network network = connectivity.getActiveNetwork();
        NetworkCapabilities capabilities = network == null ? null : connectivity.getNetworkCapabilities(network);
        return capabilities != null
                && capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                && capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                && capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
    }

    void cancel(String id) {
        if (id.equals(pendingId)) pendingId = null;
    }

    @Override public void close() {
        closed = true;
        if (translator != null) translator.close();
        cache.evictAll();
    }
}
