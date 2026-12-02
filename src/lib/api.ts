export interface Place {
  placeId?: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  locality?: string;
  district?: string;
  state?: string;
  country?: string;
}

export interface Prediction {
  placeId: string;
  main: string;
  secondary: string;
  description: string;
}

export interface Route {
  distanceM: number;
  distanceText: string;
  durationS: number;
  trafficS: number;
  trafficText: string;
  polyline: string;
  bounds: { northeast: { lat: number; lng: number }; southwest: { lat: number; lng: number } };
  summary: string;
  tolls: boolean;
  startAddress: string;
  endAddress: string;
}

async function get<T>(url: string, signal?: AbortSignal): Promise<T> {
  const r = await fetch(url, { signal });
  const body = await r.json().catch(() => ({ error: "Unexpected server response" }));
  if (!r.ok || body.error) throw new Error(body.error || `Request failed (${r.status})`);
  return body as T;
}

export const api = {
  autocomplete: (input: string, session: string, near?: { lat: number; lng: number }, signal?: AbortSignal) => {
    const q = new URLSearchParams({ input, session });
    if (near) q.set("lat", String(near.lat)), q.set("lng", String(near.lng));
    return get<{ predictions: Prediction[] }>(`/api/places/autocomplete?${q}`, signal);
  },
  details: (placeId: string, session: string) => get<Place>(`/api/places/details?${new URLSearchParams({ placeId, session })}`),
  reverse: (lat: number, lng: number, language = "en") => get<Place>(`/api/geocode/reverse?lat=${lat.toFixed(6)}&lng=${lng.toFixed(6)}&language=${language}`),
  localName: async (p: Place, language: string) => {
    if (language === "en") return null;
    try {
      const r = p.placeId
        ? await get<Place>(`/api/places/details?${new URLSearchParams({ placeId: p.placeId, session: "local", language })}`)
        : await get<Place>(`/api/geocode/reverse?lat=${p.lat}&lng=${p.lng}&language=${language}`);
      return { name: r.name, address: r.address };
    } catch { return null; }
  },
  directions: (a: Place, b: Place) =>
    get<Route>(`/api/directions?olat=${a.lat}&olng=${a.lng}&dlat=${b.lat}&dlng=${b.lng}`),
  staticMapUrl: (a?: Place | null, b?: Place | null, polyline?: string, w = 640, h = 420) => {
    const q = new URLSearchParams({ w: String(w), h: String(h) });
    if (a) q.set("olat", String(a.lat)), q.set("olng", String(a.lng));
    if (b) q.set("dlat", String(b.lat)), q.set("dlng", String(b.lng));
    if (polyline && polyline.length < 7000) q.set("path", polyline);
    return `/api/staticmap?${q}`;
  },
};

export const newSession = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2));

/** Decode a Google encoded polyline into lat/lng pairs. */
export function decodePolyline(str: string): { lat: number; lng: number }[] {
  let index = 0, lat = 0, lng = 0;
  const out: { lat: number; lng: number }[] = [];
  while (index < str.length) {
    let b, shift = 0, result = 0;
    do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;
    shift = 0; result = 0;
    do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;
    out.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return out;
}
