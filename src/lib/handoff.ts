import type { Place } from "./api";
import { appStoreUrl, playUrl, type Provider } from "../data/providers";

export type Platform = "android" | "ios" | "desktop";

export function platform(): Platform {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  return "desktop";
}

/** Uber's documented universal link (developer.uber.com, /looking format) */
function uberLink(a: Place, b: Place) {
  const loc = (p: Place) => JSON.stringify({ latitude: p.lat, longitude: p.lng, addressLine1: p.name, addressLine2: p.address });
  return `https://m.uber.com/looking?pickup=${encodeURIComponent(loc(a))}&drop%5B0%5D=${encodeURIComponent(loc(b))}`;
}

/** Ola's documented web deep link (developers.olacabs.com). Full prefill can need an Ola partner token. */
function olaLink(a: Place, b: Place) {
  const q = new URLSearchParams({
    lat: String(a.lat), lng: String(a.lng), drop_lat: String(b.lat), drop_lng: String(b.lng),
    pickup_name: a.address, drop_name: b.address, dsw: "yes",
  });
  return `https://book.olacabs.com/?${q}`;
}

export interface Handoff {
  url: string;
  prefilled: boolean;
  how: string;
}

export function handoffFor(p: Provider, a: Place, b: Place): Handoff {
  if (p.id === "uber") return { url: uberLink(a, b), prefilled: true, how: "Opens Uber with your pickup and drop already set." };
  if (p.id === "ola") return { url: olaLink(a, b), prefilled: true, how: "Sends your pickup and drop to Ola's booking page using Ola's documented link. Ola may ask you to confirm them; both are also copied to your clipboard." };
  const pf = platform();
  const url = pf === "android" ? playUrl(p) : pf === "ios" ? appStoreUrl(p) : p.website;
  const where = pf === "desktop" ? "website" : "app (tap Open in the store page)";
  return { url, prefilled: false, how: `${p.name} doesn't publish a link that fills in a trip. We copy your pickup and drop, and you paste them in the ${where}.` };
}

export function tripText(a: Place, b: Place) {
  return `Pickup: ${a.address}\nDrop: ${b.address}`;
}

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
