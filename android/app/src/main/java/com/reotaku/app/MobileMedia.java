/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.net.Uri;
import android.webkit.WebResourceResponse;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * On-device, generated-media QA source. All assets are served by LocalOrigin
 * from the APK; neither Windows nor a LAN server is involved.
 * Only enabled for DEBUG builds so synthetic test material is never
 * misrepresented as an anime episode in production.
 */
final class MobileMedia {
    private MobileMedia() {}

    static WebResourceResponse source(Uri uri) {
        if (!BuildConfig.DEBUG) return LocalOrigin.json(404, "{\"code\":\"NOT_FOUND\",\"available\":false}");
        String id = uri.getQueryParameter("anilist");
        String ep = uri.getQueryParameter("episode");
        if (ep == null) ep = uri.getQueryParameter("ep");
        String lang = uri.getQueryParameter("lang");
        if (!"16498".equals(id) || !"1".equals(ep) || (!"sub".equals(lang) && !"dub".equals(lang)))
            return LocalOrigin.json(404, "{\"code\":\"SOURCE_UNAVAILABLE\",\"available\":false}");
        try {
            JSONArray subs = new JSONArray()
                .put(new JSONObject().put("lang", "es").put("label", "Español (QA)").put("mimeType", "text/vtt")
                    .put("url", LocalOrigin.ORIGIN + "/demo-media/spanish.vtt"))
                .put(new JSONObject().put("lang", "en").put("label", "English (QA)").put("mimeType", "text/vtt")
                    .put("url", LocalOrigin.ORIGIN + "/demo-media/english.vtt"));
            JSONObject source = new JSONObject()
                .put("kind", "hls")
                .put("url", LocalOrigin.ORIGIN + "/demo-media/" + lang + "/master.m3u8")
                .put("provider", "RE:OTAKU generated on-device QA")
                .put("audio", lang)
                .put("audioFallback", false)
                .put("subtitles", subs)
                .put("intro", new JSONObject().put("start", 0).put("end", 5))
                .put("outro", new JSONObject().put("start", 16).put("end", 20));
            return LocalOrigin.json(200, new JSONObject().put("source", source).toString());
        } catch (Exception e) {
            return LocalOrigin.json(500, "{\"code\":\"INTERNAL_ERROR\",\"available\":false}");
        }
    }
}
