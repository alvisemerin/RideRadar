import { useEffect, useRef, useState } from "react";
import { api, decodePolyline, type Place, type Route } from "../lib/api";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window { google?: any; __rrMapsReady?: () => void; gm_authFailure?: () => void }
}

let loader: Promise<boolean> | null = null;
function loadGoogleMaps(): Promise<boolean> {
  if (window.google?.maps) return Promise.resolve(true);
  if (loader) return loader;
  loader = new Promise<boolean>((resolve) => {
    fetch("/api/maps-config")
      .then((r) => r.json())
      .then((cfg) => {
        if (!cfg.enabled) return resolve(false);
        const timer = setTimeout(() => resolve(false), 8000);
        window.__rrMapsReady = () => { clearTimeout(timer); resolve(!!window.google?.maps); };
        window.gm_authFailure = () => { clearTimeout(timer); resolve(false); };
        const s = document.createElement("script");
        s.src = cfg.scriptUrl;
        s.async = true;
        s.crossOrigin = "anonymous";
        s.onerror = () => { clearTimeout(timer); resolve(false); };
        document.head.appendChild(s);
      })
      .catch(() => resolve(false));
  });
  return loader;
}

interface Props {
  pickup: Place | null;
  drop: Place | null;
  route: Route | null;
  onMovePickup: (p: Place) => void;
  onMoveDrop: (p: Place) => void;
}

const INDIA = { lat: 22.5, lng: 79 };

export default function RouteMap({ pickup, drop, route, onMovePickup, onMoveDrop }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const markers = useRef<{ a?: any; b?: any; line?: any }>({});
  const [mode, setMode] = useState<"loading" | "interactive" | "static">("loading");

  useEffect(() => {
    let alive = true;
    loadGoogleMaps().then((ok) => {
      if (!alive) return;
      if (!ok || !el.current) return setMode("static");
      const g = window.google.maps;
      map.current = new g.Map(el.current, {
        center: INDIA, zoom: 5, disableDefaultUI: true, zoomControl: true, gestureHandling: "greedy",
        styles: [{ featureType: "poi.business", stylers: [{ visibility: "off" }] }],
      });
      setMode("interactive");
    });
    return () => { alive = false; };
  }, []);

  // keep markers and route in sync
  useEffect(() => {
    if (mode !== "interactive" || !map.current) return;
    const g = window.google.maps;
    const make = (key: "a" | "b", place: Place | null, color: string, label: string, onMove: (p: Place) => void) => {
      if (!place) { markers.current[key]?.setMap(null); markers.current[key] = undefined; return; }
      const pos = { lat: place.lat, lng: place.lng };
      if (!markers.current[key]) {
        const m = new g.Marker({
          map: map.current, position: pos, draggable: true, label: { text: label, color: "#fff", fontWeight: "700" },
          icon: { path: g.SymbolPath.CIRCLE, scale: 13, fillColor: color, fillOpacity: 1, strokeColor: "#fff", strokeWeight: 3 },
          title: "Drag to adjust",
        });
        m.addListener("dragend", async () => {
          const p = m.getPosition();
          try { onMove(await api.reverse(p.lat(), p.lng())); } catch { /* keep previous */ }
        });
        markers.current[key] = m;
      } else markers.current[key].setPosition(pos);
    };
    make("a", pickup, "#059669", "A", onMovePickup);
    make("b", drop, "#ec4899", "B", onMoveDrop);

    markers.current.line?.setMap(null);
    if (route) {
      const path = decodePolyline(route.polyline);
      markers.current.line = new g.Polyline({ map: map.current, path, strokeColor: "#6d4aff", strokeOpacity: 0.9, strokeWeight: 6 });
      const b = new g.LatLngBounds(route.bounds.southwest, route.bounds.northeast);
      map.current.fitBounds(b, 60);
    } else if (pickup || drop) {
      const p = (pickup || drop)!;
      map.current.panTo({ lat: p.lat, lng: p.lng });
      map.current.setZoom(15);
    }
  }, [mode, pickup, drop, route, onMovePickup, onMoveDrop]);

  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
      <div ref={el} className={`absolute inset-0 ${mode === "interactive" ? "" : "hidden"}`} />
      {mode === "static" && (
        <img
          key={`${pickup?.lat}-${drop?.lat}-${route?.polyline.length}`}
          src={api.staticMapUrl(pickup, drop, route?.polyline)}
          alt={pickup && drop ? `Route from ${pickup.name} to ${drop.name}` : "Map of India"}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {mode === "loading" && <div className="absolute inset-0 animate-pulse bg-slate-200" />}
      {mode === "interactive" && (pickup || drop) && (
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-600 shadow">Drag A or B to fine-tune the exact spot</span>
      )}
    </div>
  );
}
