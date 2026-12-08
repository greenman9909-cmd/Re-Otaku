/* Keep artwork decoding and pixel reads off the scrolling document. */
"use strict";
const size = 12;
const canvas = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(size, size) : null;
const context = canvas?.getContext("2d", { willReadFrequently: true });
const colors = new Map();
let batch;

async function sample(source, signal) {
  if (!source || !context || typeof createImageBitmap !== "function") return null;
  const cached = colors.get(source);
  if (cached && cached.until > Date.now()) {
    colors.delete(source);
    colors.set(source, cached);
    return cached.value;
  }

  let bitmap;
  let value = null;
  try {
    const response = await fetch(source, { signal, credentials: "omit" });
    if (!response.ok) throw new Error("Artwork unavailable");
    if (signal.aborted) return null;
    bitmap = await createImageBitmap(await response.blob(), { resizeWidth: size, resizeHeight: size });
    if (signal.aborted) return null;
    context.clearRect(0, 0, size, size);
    context.drawImage(bitmap, 0, 0);
    const pixels = context.getImageData(0, 0, size, size).data;
    let red = 0, green = 0, blue = 0, weight = 0;
    for (let offset = 0; offset < pixels.length; offset += 4) {
      const r = pixels[offset], g = pixels[offset + 1], b = pixels[offset + 2];
      const peak = Math.max(r, g, b);
      const chroma = peak - Math.min(r, g, b);
      if (peak < 40 || chroma < 20 || pixels[offset + 3] < 200) continue;
      const w = chroma * chroma;
      red += r * w;
      green += g * w;
      blue += b * w;
      weight += w;
    }
    if (weight) value = [red, green, blue].map((channel) => Math.round(channel / weight)).join(" ");
  } catch {
    // Missing or unreadable artwork leaves the catalogue tint available.
  } finally {
    bitmap?.close();
  }
  if (!signal.aborted) {
    if (colors.size >= 96) colors.delete(colors.keys().next().value);
    colors.set(source, { value, until: value ? Infinity : Date.now() + 30000 });
  }
  return value;
}

self.onmessage = async ({ data }) => {
  batch?.abort();
  if (!data.sources) return;
  const request = batch = new AbortController();
  const deadline = setTimeout(() => request.abort(), 1200);
  try {
    // One batch and at most three unique thumbnails in flight.
    const unique = new Map();
    for (const source of data.sources) {
      if (!unique.has(source)) unique.set(source, sample(source, request.signal));
    }
    const palette = await Promise.all(data.sources.map((source) => unique.get(source)));
    if (batch === request) self.postMessage({ id: data.id, palette });
  } finally {
    clearTimeout(deadline);
  }
};
