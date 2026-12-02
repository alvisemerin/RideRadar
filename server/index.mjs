// RideRadar server: serves the SPA and proxies Google Maps Web Services with the
// project's server-side key so it never reaches the browser.
import express from "express";
import compression from "compression";
import path from "node:path";
import fs from "node:fs";
import http from "node:http";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const isProd = process.env.NODE_ENV === "production";
const PORT = Number(process.env.PORT) || 3000;

const app = express();
const server = http.createServer(app);
app.disable("x-powered-by");
app.use(compression());

/* ------------------------------ helpers ------------------------------ */

function mapsBase() {
  const base = process.env.MANUS_API_URL;
  const key = process.env.MANUS_API_KEY;
  if (!base || !key) throw new Error("Maps service is not configured");
  return { base: `${base.replace(/\/$/, "")}/v1/maps/proxy`, key };
}

async function maps(pathname, params) {
  const { base, key } = mapsBase();
  const qs = new URLSearchParams({ ...params, key });
  const r = await fetch(`${base}${pathname}?${qs.toString()}`);
  const body = await r.json().catch(() => ({ status: "BAD_RESPONSE" }));
  if (!r.ok || body.error) {
    const err = new Error(body.error_message || body.error || `Maps HTTP ${r.status}`);
    err.status = r.status === 429 ? 429 : 502;
    throw err;
  }
  return body;
}

const isCoord = (v) => typeof v === "string" && /^-?\d{1,3}(\.\d+)?$/.test(v);
const clean = (v, max = 200) => String(v ?? "").slice(0, max);

// tiny in-memory rate limit (per IP, per minute) to protect the shared key
const hits = new Map();
app.use("/api", (req, res, next) => {
  const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() || req.socket.remoteAddress || "?";
  const minute = Math.floor(Date.now() / 60000);
  const k = `${ip}:${minute}`;
  const n = (hits.get(k) || 0) + 1;
  hits.set(k, n);
  if (hits.size > 5000) for (const key of hits.keys()) if (!key.endsWith(`:${minute}`)) hits.delete(key);
  if (n > 120) return res.status(429).json({ error: "Too many requests, please slow down." });
  next();
});

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message || "Server error" });
  }
};

function pickComponents(components = []) {
  const get = (type) => components.find((c) => c.types.includes(type))?.long_name;
  return {
    locality: get("locality") || get("administrative_area_level_3") || get("administrative_area_level_2"),
    district: get("administrative_area_level_2"),
    state: get("administrative_area_level_1"),
    country: components.find((c) => c.types.includes("country"))?.short_name,
  };
}

/* ------------------------------ routes ------------------------------ */

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Place autocomplete, restricted to India, biased to the user's location if given
app.get("/api/places/autocomplete", wrap(async (req, res) => {
  const input = clean(req.query.input, 120).trim();
  if (input.length < 2) return res.json({ predictions: [] });
  const params = { input, components: "country:in", language: "en" };
  if (req.query.session) params.sessiontoken = clean(req.query.session, 64);
  if (isCoord(req.query.lat) && isCoord(req.query.lng)) {
    params.location = `${req.query.lat},${req.query.lng}`;
    params.radius = "50000";
  }
  const d = await maps("/maps/api/place/autocomplete/json", params);
  res.json({
    status: d.status,
    predictions: (d.predictions || []).slice(0, 6).map((p) => ({
      placeId: p.place_id,
      main: p.structured_formatting?.main_text || p.description,
      secondary: p.structured_formatting?.secondary_text || "",
      description: p.description,
    })),
  });
}));

// Place details -> exact coordinates and address
app.get("/api/places/details", wrap(async (req, res) => {
  const placeId = clean(req.query.placeId, 300);
  if (!placeId) return res.status(400).json({ error: "placeId is required" });
  const lang = /^[a-z]{2}$/.test(String(req.query.language || "")) ? String(req.query.language) : "en";
  const params = { place_id: placeId, fields: "name,formatted_address,geometry,address_components", language: lang };
  if (req.query.session) params.sessiontoken = clean(req.query.session, 64);
  const d = await maps("/maps/api/place/details/json", params);
  if (d.status !== "OK") return res.status(404).json({ error: `Place not found (${d.status})` });
  const r = d.result;
  res.json({
    name: r.name,
    address: r.formatted_address,
    lat: r.geometry.location.lat,
    lng: r.geometry.location.lng,
    ...pickComponents(r.address_components),
  });
}));

// Reverse geocode (current location / dragged pin)
app.get("/api/geocode/reverse", wrap(async (req, res) => {
  if (!isCoord(req.query.lat) || !isCoord(req.query.lng)) return res.status(400).json({ error: "lat and lng are required" });
  const lang = /^[a-z]{2}$/.test(String(req.query.language || "")) ? String(req.query.language) : "en";
  const d = await maps("/maps/api/geocode/json", { latlng: `${req.query.lat},${req.query.lng}`, language: lang });
  const r = d.results?.[0];
  if (!r) return res.status(404).json({ error: "No address found here" });
  const comps = pickComponents(r.address_components);
  const short = r.address_components.slice(0, 2).map((c) => c.long_name).join(", ");
  res.json({ name: short || r.formatted_address, address: r.formatted_address, lat: Number(req.query.lat), lng: Number(req.query.lng), ...comps });
}));

// Driving route with live-traffic duration
app.get("/api/directions", wrap(async (req, res) => {
  const { olat, olng, dlat, dlng } = req.query;
  if (![olat, olng, dlat, dlng].every(isCoord)) return res.status(400).json({ error: "origin and destination coordinates are required" });
  const d = await maps("/maps/api/directions/json", {
    origin: `${olat},${olng}`,
    destination: `${dlat},${dlng}`,
    mode: "driving",
    departure_time: "now",
    region: "in",
  });
  if (d.status !== "OK" || !d.routes?.length) return res.status(404).json({ error: `No driving route found (${d.status})` });
  const route = d.routes[0];
  const leg = route.legs[0];
  res.json({
    distanceM: leg.distance.value,
    distanceText: leg.distance.text,
    durationS: leg.duration.value,
    trafficS: leg.duration_in_traffic?.value ?? leg.duration.value,
    trafficText: leg.duration_in_traffic?.text ?? leg.duration.text,
    polyline: route.overview_polyline.points,
    bounds: route.bounds,
    summary: route.summary,
    tolls: (route.warnings || []).some((w) => /toll/i.test(w)),
    startAddress: leg.start_address,
    endAddress: leg.end_address,
  });
}));

// Static map image of the route (fallback when the interactive map cannot load)
app.get("/api/staticmap", wrap(async (req, res) => {
  const { base, key } = mapsBase();
  const { olat, olng, dlat, dlng } = req.query;
  const w = Math.min(640, Math.max(200, Number(req.query.w) || 640));
  const h = Math.min(640, Math.max(200, Number(req.query.h) || 400));
  const qs = new URLSearchParams({ size: `${w}x${h}`, scale: "2", maptype: "roadmap", key });
  const markers = [];
  if (isCoord(olat) && isCoord(olng)) markers.push(`color:0x059669|label:A|${olat},${olng}`);
  if (isCoord(dlat) && isCoord(dlng)) markers.push(`color:0xec4899|label:B|${dlat},${dlng}`);
  markers.forEach((m) => qs.append("markers", m));
  const poly = clean(req.query.path, 8000);
  if (poly) qs.append("path", `color:0x6d4affcc|weight:5|enc:${poly}`);
  if (!markers.length) qs.set("center", "22.5,79"), qs.set("zoom", "4");
  const r = await fetch(`${base}/maps/api/staticmap?${qs.toString()}`);
  if (!r.ok) return res.status(502).json({ error: "Map image unavailable" });
  res.setHeader("Content-Type", r.headers.get("content-type") || "image/png");
  res.setHeader("Cache-Control", "private, max-age=300");
  res.send(Buffer.from(await r.arrayBuffer()));
}));

// Public browser config for the interactive Google Maps JS API
app.get("/api/maps-config", (_req, res) => {
  const base = process.env.MANUS_API_URL;
  const key = process.env.MANUS_API_BROWSER_KEY;
  res.setHeader("Cache-Control", "no-store");
  if (!base || !key) return res.json({ enabled: false });
  res.json({ enabled: true, scriptUrl: `${base.replace(/\/$/, "")}/v1/maps/proxy/maps/api/js?key=${key}&libraries=geometry&loading=async&callback=__rrMapsReady` });
});

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

/* --------------------------- frontend serving --------------------------- */

if (isProd) {
  const dist = path.join(root, "dist");
  app.use(express.static(dist, { index: false, maxAge: "1h", setHeaders: (res, p) => {
    if (p.includes(`${path.sep}assets${path.sep}`)) res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  } }));
  const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  app.get(/.*/, (_req, res) => res.type("html").setHeader("Cache-Control", "no-cache").send(html));
} else {
  const { createServer } = await import("vite");
  // HMR shares the app's HTTP server so the WebSocket goes through the same Preview port
  const vite = await createServer({ root, server: { middlewareMode: true, allowedHosts: true, hmr: { server } }, appType: "spa" });
  app.use(vite.middlewares);
}

server.listen(PORT, "0.0.0.0", () => console.log(`RideRadar listening on :${PORT} (${isProd ? "production" : "development"})`));
