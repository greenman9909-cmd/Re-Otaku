/*
 * RE:OTAKU Open-Core — Copyright (c) 2026 RE:OTAKU. All UI, brand, and design rights reserved.
 * Source-Available License: see LICENSE in repository root.
 * Private extraction sources, external APIs, and security/anti-abuse modules are omitted
 * from this public repository for DMCA compliance and infrastructure protection.
 * RE:OTAKU Design Ownership Fingerprint: REOTAKU-CORE-V426-7F3A9C
 */
package com.reotaku.app;

import android.net.Uri;
import android.util.Log;
import android.webkit.WebResourceResponse;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.HttpURLConnection;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Pure-Java LAN TV Cast server & UPnP/DLNA MediaRenderer bridge.
 * Exposes the active stream over local Wi-Fi (so Smart TVs, DLNA devices, TV browsers,
 * and external cast apps can reach LocalOrigin's relayed HLS playlists/segments) without
 * requiring proprietary Cast SDK keys.
 */
final class LanCastBridge {
    private static final String TAG = "ReotakuCast";
    private static final Pattern URI_ATTR = Pattern.compile("URI=\"([^\"]+)\"");

    interface Listener {
        void onState(JSONObject state);
    }

    static final class DlnaDevice {
        final String id;
        final String name;
        final String controlUrl;
        final String host;
        DlnaDevice(String id, String name, String controlUrl, String host) {
            this.id = id; this.name = name; this.controlUrl = controlUrl; this.host = host;
        }
        JSONObject toJson() {
            JSONObject o = new JSONObject();
            try { o.put("id", id); o.put("name", name); o.put("host", host); } catch (Exception ignored) {}
            return o;
        }
    }

    private final LocalOrigin origin;
    private final Listener listener;
    private volatile ServerSocket server;
    private volatile boolean running;
    private volatile String lanIp = "127.0.0.1";
    private volatile int port = 0;
    private volatile String activeStreamUrl = "";
    private volatile String activeTitle = "RE:OTAKU";
    private volatile String activePoster = "";
    private volatile String activeSubUrl = "";
    private volatile double activePos = 0;
    private final Map<String, DlnaDevice> devices = Collections.synchronizedMap(new LinkedHashMap<>());
    private ExecutorService pool;

    LanCastBridge(LocalOrigin origin, Listener listener) {
        this.origin = origin;
        this.listener = listener;
    }

    synchronized void start(String streamUrl, String title, String poster, String subUrl, double pos) {
        this.activeStreamUrl = streamUrl == null ? "" : streamUrl.trim();
        this.activeTitle = (title == null || title.trim().isEmpty()) ? "RE:OTAKU" : title.trim();
        this.activePoster = poster == null ? "" : poster.trim();
        this.activeSubUrl = subUrl == null ? "" : subUrl.trim();
        this.activePos = Math.max(0, pos);
        this.lanIp = findLanIp();

        if (!running || server == null || server.isClosed()) {
            try {
                server = new ServerSocket(0);
                port = server.getLocalPort();
                running = true;
                pool = Executors.newCachedThreadPool();
                pool.execute(this::acceptLoop);
                Log.i(TAG, "LAN cast server started on http://" + lanIp + ":" + port + "/");
            } catch (IOException e) {
                Log.w(TAG, "LAN cast server failed", e);
                emitState(false, "Could not start local cast server");
                return;
            }
        }
        emitState(true, null);
        // Trigger fresh SSDP/DLNA discovery on the local Wi-Fi network
        if (pool != null) pool.execute(this::discoverDlna);
    }

    synchronized void stop() {
        running = false;
        if (server != null) {
            try { server.close(); } catch (IOException ignored) {}
            server = null;
        }
        if (pool != null) {
            pool.shutdownNow();
            pool = null;
        }
        port = 0;
        devices.clear();
        emitState(false, null);
    }

    String getStreamLanUrl() {
        if (!running || port <= 0) return "";
        return "http://" + lanIp + ":" + port + "/stream.m3u8";
    }

    String getReceiverLanUrl() {
        if (!running || port <= 0) return "";
        return "http://" + lanIp + ":" + port + "/";
    }

    void sendToDlna(String deviceId) {
        final DlnaDevice dev = devices.get(deviceId);
        if (dev == null || !running) {
            emitState(running, "TV device not available");
            return;
        }
        if (pool == null) return;
        pool.execute(() -> {
            try {
                String mediaUrl = getStreamLanUrl();
                String meta = "&lt;DIDL-Lite xmlns=&quot;urn:schemas-upnp-org:metadata-1-0/DIDL-Lite/&quot; "
                        + "xmlns:dc=&quot;http://purl.org/dc/elements/1.1/&quot; "
                        + "xmlns:upnp=&quot;urn:schemas-upnp-org:metadata-1-0/upnp/&quot;&gt;"
                        + "&lt;item id=&quot;0&quot; parentID=&quot;-1&quot; restricted=&quot;1&quot;&gt;"
                        + "&lt;dc:title&gt;" + xmlEsc(activeTitle) + "&lt;/dc:title&gt;"
                        + "&lt;upnp:class&gt;object.item.videoItem&lt;/upnp:class&gt;"
                        + "&lt;res protocolInfo=&quot;http-get:*:application/vnd.apple.mpegurl:*&quot;&gt;"
                        + xmlEsc(mediaUrl) + "&lt;/res&gt;&lt;/item&gt;&lt;/DIDL-Lite&gt;";

                String setBody = "<?xml version=\"1.0\" encoding=\"utf-8\"?>"
                        + "<s:Envelope xmlns:s=\"http://schemas.xmlsoap.org/soap/envelope/\" s:encodingStyle=\"http://schemas.xmlsoap.org/soap/encoding/\">"
                        + "<s:Body><u:SetAVTransportURI xmlns:u=\"urn:schemas-upnp-org:service:AVTransport:1\">"
                        + "<InstanceID>0</InstanceID>"
                        + "<CurrentURI>" + xmlEsc(mediaUrl) + "</CurrentURI>"
                        + "<CurrentURIMetaData>" + meta + "</CurrentURIMetaData>"
                        + "</u:SetAVTransportURI></s:Body></s:Envelope>";
                postSoap(dev.controlUrl, "urn:schemas-upnp-org:service:AVTransport:1#SetAVTransportURI", setBody);

                String playBody = "<?xml version=\"1.0\" encoding=\"utf-8\"?>"
                        + "<s:Envelope xmlns:s=\"http://schemas.xmlsoap.org/soap/envelope/\" s:encodingStyle=\"http://schemas.xmlsoap.org/soap/encoding/\">"
                        + "<s:Body><u:Play xmlns:u=\"urn:schemas-upnp-org:service:AVTransport:1\">"
                        + "<InstanceID>0</InstanceID><Speed>1</Speed>"
                        + "</u:Play></s:Body></s:Envelope>";
                postSoap(dev.controlUrl, "urn:schemas-upnp-org:service:AVTransport:1#Play", playBody);

                JSONObject st = buildState(true, null);
                st.put("connectedDevice", dev.name);
                listener.onState(st);
            } catch (Exception e) {
                Log.w(TAG, "DLNA play failed for " + dev.name, e);
                emitState(true, "Could not start playback on " + dev.name);
            }
        });
    }

    private void emitState(boolean active, String error) {
        try {
            listener.onState(buildState(active, error));
        } catch (Exception ignored) {}
    }

    private JSONObject buildState(boolean active, String error) throws Exception {
        JSONObject o = new JSONObject();
        o.put("type", "castState");
        o.put("active", active);
        o.put("lanIp", lanIp);
        o.put("port", port);
        o.put("receiverUrl", active ? getReceiverLanUrl() : "");
        o.put("streamUrl", active ? getStreamLanUrl() : "");
        o.put("title", activeTitle);
        if (error != null && !error.isEmpty()) o.put("error", error);
        JSONArray arr = new JSONArray();
        synchronized (devices) {
            for (DlnaDevice d : devices.values()) arr.put(d.toJson());
        }
        o.put("devices", arr);
        return o;
    }

    /* ---------------- HTTP Server ---------------- */
    private void acceptLoop() {
        while (running && server != null && !server.isClosed()) {
            try {
                final Socket s = server.accept();
                if (pool != null) pool.execute(() -> handleClient(s));
            } catch (IOException e) {
                if (running) Log.w(TAG, "accept error: " + e.getMessage());
                break;
            }
        }
    }

    private void handleClient(Socket sock) {
        try (Socket s = sock) {
            s.setSoTimeout(25_000);
            BufferedInputStream in = new BufferedInputStream(s.getInputStream());
            OutputStream out = s.getOutputStream();
            String reqLine = readLine(in);
            if (reqLine == null || reqLine.isEmpty()) return;
            String[] parts = reqLine.split(" ");
            if (parts.length < 2) return;
            String method = parts[0].toUpperCase(Locale.ROOT);
            String rawTarget = parts[1];

            Map<String, String> headers = new HashMap<>();
            String line;
            while ((line = readLine(in)) != null && !line.isEmpty()) {
                int idx = line.indexOf(':');
                if (idx > 0) headers.put(line.substring(0, idx).trim().toLowerCase(Locale.ROOT), line.substring(idx + 1).trim());
            }

            if ("OPTIONS".equals(method)) {
                writeSimple(out, 204, "No Content", "text/plain", new byte[0]);
                return;
            }

            Uri target = Uri.parse("http://localhost" + rawTarget);
            String path = target.getPath() == null ? "/" : target.getPath();

            if ("/".equals(path) || "/index.html".equals(path)) {
                byte[] html = buildReceiverHtml().getBytes(StandardCharsets.UTF_8);
                writeSimple(out, 200, "OK", "text/html; charset=utf-8", html);
                return;
            }
            if ("/stream.m3u8".equals(path)) {
                serveProxiedResource(out, activeStreamUrl, headers, true);
                return;
            }
            if ("/sub.vtt".equals(path) && !activeSubUrl.isEmpty()) {
                serveProxiedResource(out, activeSubUrl, headers, false);
                return;
            }
            if ("/proxy".equals(path)) {
                String p = target.getQueryParameter("u");
                if (p == null || p.isEmpty()) {
                    writeSimple(out, 400, "Bad Request", "text/plain", "missing u".getBytes(StandardCharsets.UTF_8));
                    return;
                }
                serveProxiedResource(out, p, headers, false);
                return;
            }
            writeSimple(out, 404, "Not Found", "text/plain", "not found".getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            Log.d(TAG, "client error: " + e.getMessage());
        }
    }

    private void serveProxiedResource(OutputStream out, String urlStr, Map<String, String> reqHeaders, boolean forceManifest) throws Exception {
        if (urlStr == null || urlStr.isEmpty()) {
            writeSimple(out, 404, "Not Found", "text/plain", "no stream".getBytes(StandardCharsets.UTF_8));
            return;
        }
        Uri u = Uri.parse(urlStr);
        if (LocalOrigin.isOrigin(u)) {
            Map<String, String> fwd = new HashMap<>();
            if (reqHeaders.containsKey("range")) fwd.put("Range", reqHeaders.get("range"));
            if (reqHeaders.containsKey("if-range")) fwd.put("If-Range", reqHeaders.get("if-range"));
            WebResourceResponse resp = origin.handleInternal(u, fwd);
            if (resp == null) {
                writeSimple(out, 404, "Not Found", "text/plain", "unavailable".getBytes(StandardCharsets.UTF_8));
                return;
            }
            int code = resp.getStatusCode() > 0 ? resp.getStatusCode() : 200;
            String mime = resp.getMimeType() != null ? resp.getMimeType() : "application/octet-stream";
            boolean isM3u8 = forceManifest || mime.contains("mpegurl") || (u.getPath() != null && u.getPath().endsWith("/hls"));
            if (isM3u8 && code == 200) {
                byte[] raw = readAll(resp.getData());
                String body = new String(raw, StandardCharsets.UTF_8);
                String rewritten = rewriteForLan(body);
                writeSimple(out, 200, "OK", "application/vnd.apple.mpegurl; charset=utf-8", rewritten.getBytes(StandardCharsets.UTF_8));
                return;
            }
            // Stream binary segments directly
            StringBuilder hdr = new StringBuilder();
            hdr.append("HTTP/1.1 ").append(code).append(' ').append(code == 206 ? "Partial Content" : "OK").append("\r\n");
            hdr.append("Content-Type: ").append(mime).append("\r\n");
            hdr.append("Access-Control-Allow-Origin: *\r\n");
            hdr.append("Connection: close\r\n");
            Map<String, String> rh = resp.getResponseHeaders();
            if (rh != null) {
                for (Map.Entry<String, String> e : rh.entrySet()) {
                    String k = e.getKey();
                    if (k != null && ("Content-Length".equalsIgnoreCase(k) || "Content-Range".equalsIgnoreCase(k) || "Accept-Ranges".equalsIgnoreCase(k))) {
                        hdr.append(k).append(": ").append(e.getValue()).append("\r\n");
                    }
                }
            }
            hdr.append("\r\n");
            out.write(hdr.toString().getBytes(StandardCharsets.US_ASCII));
            try (InputStream data = resp.getData()) {
                if (data != null) {
                    byte[] buf = new byte[16384];
                    int n;
                    while ((n = data.read(buf)) > 0) out.write(buf, 0, n);
                }
            }
            out.flush();
            return;
        }

        // Direct external HTTPS stream fallback: redirect client directly
        String hdr = "HTTP/1.1 302 Found\r\nLocation: " + urlStr + "\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n";
        out.write(hdr.getBytes(StandardCharsets.US_ASCII));
        out.flush();
    }

    private String rewriteForLan(String body) {
        String basePrefix = "http://" + lanIp + ":" + port + "/proxy?u=";
        StringBuilder out = new StringBuilder();
        for (String line : body.split("\\r?\\n", -1)) {
            String t = line.trim();
            if (t.isEmpty()) { out.append(line).append('\n'); continue; }
            if (t.startsWith("#")) {
                if (t.contains("URI=\"")) {
                    Matcher m = URI_ATTR.matcher(line);
                    StringBuffer sb = new StringBuffer();
                    while (m.find()) {
                        String u = m.group(1);
                        if (u.startsWith("https://reotaku.com/") || u.startsWith("/api/")) {
                            String full = u.startsWith("/") ? LocalOrigin.ORIGIN + u : u;
                            m.appendReplacement(sb, Matcher.quoteReplacement("URI=\"" + basePrefix + urlEnc(full) + "\""));
                        } else {
                            m.appendReplacement(sb, Matcher.quoteReplacement(m.group(0)));
                        }
                    }
                    m.appendTail(sb);
                    out.append(sb).append('\n');
                } else {
                    out.append(line).append('\n');
                }
            } else {
                if (t.startsWith("https://reotaku.com/") || t.startsWith("/api/")) {
                    String full = t.startsWith("/") ? LocalOrigin.ORIGIN + t : t;
                    out.append(basePrefix).append(urlEnc(full)).append('\n');
                } else {
                    out.append(line).append('\n');
                }
            }
        }
        return out.toString();
    }

    private String buildReceiverHtml() {
        String titleEsc = htmlEsc(activeTitle);
        String hasSub = activeSubUrl.isEmpty() ? "false" : "true";
        return "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
                + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
                + "<title>" + titleEsc + " — RE:OTAKU TV Cast</title>"
                + "<style>html,body{margin:0;height:100%;background:#000;color:#fff;font-family:system-ui,sans-serif;overflow:hidden}"
                + ".wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#000}"
                + "video{width:100%;height:100%;object-fit:contain;background:#000}"
                + ".hud{position:fixed;left:24px;top:20px;z-index:5;padding:10px 16px;border-radius:14px;background:rgba(16,16,20,.72);backdrop-filter:blur(12px);font-weight:700;font-size:18px;transition:opacity .4s}"
                + ".hud.fade{opacity:0;pointer-events:none}"
                + "video::cue{background:transparent;color:#fff;font-weight:700;text-shadow:-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000,2px 2px 0 #000,0 2px 6px #000}"
                + "</style>"
                + "<script src=\"https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js\"></script>"
                + "</head><body><div class=\"wrap\">"
                + "<div class=\"hud\" id=\"hud\">RE:OTAKU · " + titleEsc + "</div>"
                + "<video id=\"v\" controls autoplay playsinline>"
                + (activeSubUrl.isEmpty() ? "" : "<track kind=\"subtitles\" src=\"/sub.vtt\" srclang=\"en\" label=\"Subtitles\" default>")
                + "</video></div><script>"
                + "const v=document.getElementById('v'),hud=document.getElementById('hud'),startAt=" + String.format(Locale.US, "%.1f", activePos) + ";"
                + "setTimeout(()=>hud.classList.add('fade'),4500);"
                + "const url='/stream.m3u8';"
                + "if(window.Hls&&Hls.isSupported()){const h=new Hls({startPosition:startAt});h.loadSource(url);h.attachMedia(v);h.on(Hls.Events.MANIFEST_PARSED,()=>v.play().catch(()=>{}));}"
                + "else{v.src=url;v.addEventListener('loadedmetadata',()=>{if(startAt>2)v.currentTime=startAt;v.play().catch(()=>{});},{once:true});}"
                + "if(" + hasSub + "&&v.textTracks&&v.textTracks[0])v.textTracks[0].mode='showing';"
                + "</script></body></html>";
    }

    /* ---------------- SSDP / UPnP DLNA Discovery ---------------- */
    private void discoverDlna() {
        List<String> locations = new ArrayList<>();
        try (DatagramSocket sock = new DatagramSocket()) {
            sock.setSoTimeout(1800);
            String query = "M-SEARCH * HTTP/1.1\r\n"
                    + "HOST: 239.255.255.250:1900\r\n"
                    + "MAN: \"ssdp:discover\"\r\n"
                    + "MX: 2\r\n"
                    + "ST: urn:schemas-upnp-org:device:MediaRenderer:1\r\n\r\n";
            byte[] qBytes = query.getBytes(StandardCharsets.US_ASCII);
            InetAddress group = InetAddress.getByName("239.255.255.250");
            sock.send(new DatagramPacket(qBytes, qBytes.length, group, 1900));

            long until = System.currentTimeMillis() + 2100;
            byte[] buf = new byte[2048];
            while (running && System.currentTimeMillis() < until) {
                try {
                    DatagramPacket pkt = new DatagramPacket(buf, buf.length);
                    sock.receive(pkt);
                    String resp = new String(pkt.getData(), 0, pkt.getLength(), StandardCharsets.US_ASCII);
                    Matcher m = Pattern.compile("(?im)^LOCATION:\\s*(http://\\S+)").matcher(resp);
                    if (m.find()) {
                        String loc = m.group(1).trim();
                        if (!locations.contains(loc)) locations.add(loc);
                    }
                } catch (SocketTimeoutException ignored) { break; }
            }
        } catch (Exception e) {
            Log.d(TAG, "SSDP scan note: " + e.getMessage());
        }

        for (String loc : locations) {
            if (!running) break;
            try {
                DlnaDevice dev = fetchDlnaDescription(loc);
                if (dev != null) {
                    devices.put(dev.id, dev);
                    emitState(true, null);
                }
            } catch (Exception ignored) {}
        }
    }

    private DlnaDevice fetchDlnaDescription(String location) throws Exception {
        URL u = new URL(location);
        HttpURLConnection c = (HttpURLConnection) u.openConnection();
        c.setConnectTimeout(2500);
        c.setReadTimeout(2500);
        try {
            if (c.getResponseCode() != 200) return null;
            String xml = new String(readAll(c.getInputStream()), StandardCharsets.UTF_8);
            Matcher nm = Pattern.compile("<friendlyName>([^<]+)</friendlyName>", Pattern.CASE_INSENSITIVE).matcher(xml);
            String name = nm.find() ? nm.group(1).trim() : u.getHost();
            // Locate AVTransport controlURL
            Matcher svc = Pattern.compile("<service>[\\s\\S]*?AVTransport:1[\\s\\S]*?<controlURL>([^<]+)</controlURL>[\\s\\S]*?</service>", Pattern.CASE_INSENSITIVE).matcher(xml);
            if (!svc.find()) return null;
            String ctrl = new URL(u, svc.group(1).trim()).toString();
            String id = "dlna:" + u.getHost() + ":" + u.getPort();
            return new DlnaDevice(id, name, ctrl, u.getHost());
        } finally {
            c.disconnect();
        }
    }

    private void postSoap(String controlUrl, String soapAction, String xmlBody) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(controlUrl).openConnection();
        c.setConnectTimeout(4000);
        c.setReadTimeout(6000);
        c.setRequestMethod("POST");
        c.setDoOutput(true);
        c.setRequestProperty("Content-Type", "text/xml; charset=\"utf-8\"");
        c.setRequestProperty("SOAPACTION", "\"" + soapAction + "\"");
        byte[] b = xmlBody.getBytes(StandardCharsets.UTF_8);
        c.setFixedLengthStreamingMode(b.length);
        try (OutputStream o = c.getOutputStream()) { o.write(b); }
        int code = c.getResponseCode();
        c.disconnect();
        if (code < 200 || code >= 300) throw new IOException("SOAP HTTP " + code);
    }

    private static String findLanIp() {
        try {
            Enumeration<NetworkInterface> ifaces = NetworkInterface.getNetworkInterfaces();
            while (ifaces != null && ifaces.hasMoreElements()) {
                NetworkInterface ni = ifaces.nextElement();
                if (!ni.isUp() || ni.isLoopback() || ni.isVirtual()) continue;
                Enumeration<InetAddress> addrs = ni.getInetAddresses();
                while (addrs.hasMoreElements()) {
                    InetAddress a = addrs.nextElement();
                    if (a instanceof Inet4Address && !a.isLoopbackAddress() && !a.isLinkLocalAddress()) {
                        return a.getHostAddress();
                    }
                }
            }
        } catch (Exception ignored) {}
        return "127.0.0.1";
    }

    private static String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        int b, prev = -1;
        while ((b = in.read()) != -1) {
            if (b == '\n') {
                byte[] arr = buf.toByteArray();
                int len = arr.length;
                if (len > 0 && arr[len - 1] == '\r') len--;
                return new String(arr, 0, len, StandardCharsets.US_ASCII);
            }
            buf.write(b);
            if (buf.size() > 8192) break;
            prev = b;
        }
        return buf.size() == 0 && prev == -1 ? null : buf.toString("US-ASCII");
    }

    private static void writeSimple(OutputStream out, int code, String reason, String mime, byte[] body) throws IOException {
        String hdr = "HTTP/1.1 " + code + " " + reason + "\r\n"
                + "Content-Type: " + mime + "\r\n"
                + "Content-Length: " + body.length + "\r\n"
                + "Access-Control-Allow-Origin: *\r\n"
                + "Connection: close\r\n\r\n";
        out.write(hdr.getBytes(StandardCharsets.US_ASCII));
        if (body.length > 0) out.write(body);
        out.flush();
    }

    private static byte[] readAll(InputStream in) throws IOException {
        if (in == null) return new byte[0];
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        try (InputStream s = in) {
            while ((n = s.read(buf)) > 0) out.write(buf, 0, n);
        }
        return out.toByteArray();
    }

    private static String urlEnc(String s) {
        try { return URLEncoder.encode(s, "UTF-8"); } catch (Exception e) { return s; }
    }

    private static String htmlEsc(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private static String xmlEsc(String s) {
        return htmlEsc(s).replace("'", "&apos;");
    }
}
