/**
 * Government-notified fare rules, compiled from official notifications and reputable
 * reporting (see SOURCES). Checked 29 Nov 2026. Where no current notified figure was
 * verified, the category is left undefined; the UI then says so instead of guessing.
 */
import type { Place } from "../lib/api";
import type { VehicleClass } from "./providers";

export interface Tariff {
  label: string;
  minFare: number;
  /** km included in the minimum fare; undefined = not published (estimate uses max(min, km x rate)) */
  minKm?: number;
  perKm: number;
  night?: { pct: number; from: number; to: number };
  effective: string;
  source: number; // index into SOURCES
  note?: string;
}

export interface Region {
  id: string;
  name: string;
  state: string;
  match: (p: Place) => boolean;
  tariffs: Partial<Record<VehicleClass, Tariff>>;
  /** dynamic-pricing ceiling and floor for app aggregators (multiples of base) */
  appBand?: { floor?: number; cap: number; basis: string; binding: boolean; source: number };
  bike: string;
  language: string;
  langCode: string;
}

export const SOURCES: { title: string; url: string }[] = [
  { title: "Times of India: MMR auto and taxi fares effective 1 Sep 2026", url: "https://timesofindia.indiatimes.com/city/mumbai/mumbaikars-to-pay-more-for-autos-taxis-as-new-fares-kick-in-tonight-minimum-fare-up-by-rs-1-2/articleshow/133641237.cms" },
  { title: "Times of India: Pune revised auto fares from 1 Sep 2026", url: "https://timesofindia.indiatimes.com/city/pune/auto-drivers-start-to-charge-revised-fares-effective-from-sept-1/articleshow/133281308.cms" },
  { title: "Delhi Transport Department: auto-rickshaw and black-yellow taxi fare order", url: "https://transport.delhi.gov.in/transport/fare-chargeable-operators-auto-rickshaw-and-taxi-black-yellow-top-national-capital" },
  { title: "The Hindu: Bengaluru auto fares effective 1 Aug 2025", url: "https://www.thehindu.com/news/cities/bangalore/meter-off-fares-up/article69869058.ece" },
  { title: "Indian Express: Karnataka category-based app-cab fares", url: "https://indianexpress.com/article/cities/bangalore/karnataka-govt-ola-uber-fares-9143828/" },
  { title: "Hindustan Times: Tamil Nadu auto fare notification, 27 Oct 2026", url: "https://www.hindustantimes.com/india-news/tamil-nadu-revises-auto-rickshaw-fares-minimum-charge-rs-50-for-first-1-8-km-101793163821809.html" },
  { title: "The Hindu: Telangana auto fares, order of 2 Oct 2026", url: "https://www.thehindu.com/news/national/telangana/auto-fares-in-telangana-go-up-minimum-is-30-14-for-every-extra-km-and-15-times-between-11-pm-and-5-am/article71537162.ece" },
  { title: "Gujarat Samachar: Ahmedabad auto fare revision, June 2026", url: "https://english.gujaratsamachar.com/news/gujarat/minimum-auto-rickshaw-fare-raised-to-25-in-ahmedabad-per-kilometre-rate-increased-to-20-86300628540" },
  { title: "Kerala Kaumudi: current Kerala auto and taxi fares", url: "https://www.keralakaumudi.com/en/kerala/general/auto-taxi-fares-likely-to-go-up-in-kerala-1824990" },
  { title: "Babushahi: Chandigarh revised taxi, auto and bike-taxi fares, July 2025", url: "https://www.babushahi.com/view-news.php?id=207100&headline=Chandigarh-Revises-Taxi,-Auto,-and-Bike-Taxi-Fares;-New-Rates-Effective-Immediately" },
  { title: "ET Auto: Chandigarh aggregator fare ceiling, July 2025", url: "https://auto.economictimes.indiatimes.com/news/aftermarket/chandigarh-taxi-fare-reductions-new-regulations-bring-relief-to-commuters/122332557" },
  { title: "MoRTH Motor Vehicle Aggregator Guidelines 2025", url: "https://avantiscdnprodstorage.blob.core.windows.net/legalupdatedocs/44140/Motor-Vehicles-Aggregator-Guidelines-2025-July022025.pdf" },
  { title: "Maharashtra Draft Motor Vehicle Aggregator Rules 2025", url: "https://transport.maharashtra.gov.in/Site/Upload/GR/Aggregarot%20Draft%20Rules%20dt%2009102025.pdf" },
  { title: "Times of India: Uttar Pradesh aggregator rules 2026", url: "https://timesofindia.indiatimes.com/city/lucknow/now-app-based-cabs-cannot-charge-arbitrary-fare-in-up/articleshow/133413476.cms" },
  { title: "MediaNama: Maharashtra revokes bike-taxi licences, Mar 2026", url: "https://www.medianama.com/2026/03/223-maharashtra-revokes-bike-taxi-licenses-ola-uber-rapido/" },
  { title: "The Hindu: Supreme Court dismisses Karnataka appeal against bike taxis", url: "https://www.thehindu.com/news/national/karnataka/supreme-court-dismisses-karnataka-appeal-against-bike-taxis/article71723973.ece" },
  { title: "Deccan Herald: MVAG 2025 adoption status, Nov 2026", url: "https://www.deccanherald.com/india/transport-minister-nitin-gadkari-urges-states-to-adopt-bike-taxi-guidelines-for-youth-employment-4231238" },
];

const has = (p: Place, ...names: string[]) => {
  const hay = `${p.locality ?? ""} | ${p.district ?? ""} | ${p.address}`.toLowerCase();
  return names.some((n) => hay.includes(n.toLowerCase()));
};

const MVAG = { floor: 0.5, cap: 2, basis: "MoRTH Aggregator Guidelines 2025, which each state must adopt; not verified as adopted here", binding: false, source: 11 };

export const REGIONS: Region[] = [
  {
    id: "mmr", name: "Mumbai Metropolitan Region", state: "Maharashtra", language: "Marathi", langCode: "mr",
    match: (p) => p.state === "Maharashtra" && has(p, "Mumbai", "Thane", "Navi Mumbai", "Mira", "Bhayandar", "Kalyan", "Dombivli", "Vasai", "Virar", "Bhiwandi", "Panvel", "Ulhasnagar", "Ambernath", "Badlapur"),
    tariffs: {
      auto: { label: "Auto-rickshaw (meter)", minFare: 27, minKm: 1.5, perKm: 18.22, night: { pct: 25, from: 0, to: 5 }, effective: "1 Sep 2026", source: 0 },
      mini: { label: "Black-and-yellow taxi, AC (+10%)", minFare: 36.3, minKm: 1.5, perKm: 24.09, night: { pct: 25, from: 0, to: 5 }, effective: "1 Sep 2026", source: 0, note: "Non-AC: ₹33 for 1.5 km, then ₹21.90/km" },
      sedan: { label: "Black-and-yellow taxi, AC (+10%)", minFare: 36.3, minKm: 1.5, perKm: 24.09, night: { pct: 25, from: 0, to: 5 }, effective: "1 Sep 2026", source: 0 },
    },
    appBand: { floor: 0.75, cap: 1.5, basis: "Maharashtra draft Aggregator Rules 2025 (1.5x peak, 25% off-peak discount), not yet confirmed as final", binding: false, source: 12 },
    bike: "Bike-taxi licences of Ola, Uber and Rapido were revoked on 9 Mar 2026; treat bike taxis as unavailable unless permits are reissued.",
  },
  {
    id: "pune", name: "Pune & Pimpri-Chinchwad", state: "Maharashtra", language: "Marathi", langCode: "mr",
    match: (p) => p.state === "Maharashtra" && has(p, "Pune", "Pimpri", "Chinchwad", "Hinjawadi", "Hinjewadi"),
    tariffs: {
      auto: { label: "Auto-rickshaw (meter)", minFare: 30, minKm: 1.5, perKm: 20, night: { pct: 25, from: 0, to: 5 }, effective: "1 Sep 2026", source: 1 },
    },
    appBand: { floor: 0.75, cap: 1.5, basis: "Maharashtra draft Aggregator Rules 2025 (1.5x peak, 25% off-peak discount), not yet confirmed as final", binding: false, source: 12 },
    bike: "Bike-taxi licences were revoked statewide in Maharashtra on 9 Mar 2026.",
  },
  {
    id: "delhi", name: "Delhi (NCT)", state: "Delhi", language: "Hindi", langCode: "hi",
    match: (p) => p.state === "Delhi",
    tariffs: {
      auto: { label: "Auto-rickshaw (meter)", minFare: 30, minKm: 1.5, perKm: 11, night: { pct: 25, from: 23, to: 5 }, effective: "Jan 2023", source: 2 },
      mini: { label: "Black-and-yellow taxi, AC", minFare: 40, minKm: 1, perKm: 20, night: { pct: 25, from: 23, to: 5 }, effective: "Jan 2023", source: 2, note: "Non-AC: ₹17/km" },
      sedan: { label: "Black-and-yellow taxi, AC", minFare: 40, minKm: 1, perKm: 20, night: { pct: 25, from: 23, to: 5 }, effective: "Jan 2023", source: 2 },
    },
    appBand: MVAG,
    bike: "Delhi has not authorised app-based bike taxis on private motorcycles.",
  },
  {
    id: "bengaluru", name: "Bengaluru", state: "Karnataka", language: "Kannada", langCode: "kn",
    match: (p) => p.state === "Karnataka" && has(p, "Bengaluru", "Bangalore"),
    tariffs: {
      auto: { label: "Auto-rickshaw (meter)", minFare: 36, minKm: 2, perKm: 18, night: { pct: 50, from: 22, to: 5 }, effective: "1 Aug 2025", source: 3 },
      mini: { label: "App cab, vehicle under ₹10 lakh", minFare: 100, minKm: 4, perKm: 24, night: { pct: 10, from: 0, to: 6 }, effective: "2024", source: 4 },
      sedan: { label: "App cab, vehicle ₹10–15 lakh", minFare: 115, minKm: 4, perKm: 28, night: { pct: 10, from: 0, to: 6 }, effective: "2024", source: 4 },
      suv: { label: "App cab, vehicle above ₹15 lakh", minFare: 130, minKm: 4, perKm: 32, night: { pct: 10, from: 0, to: 6 }, effective: "2024", source: 4 },
    },
    appBand: MVAG,
    bike: "Allowed after the Supreme Court dismissed Karnataka's appeal (20 Nov 2026), subject to permits. No notified bike fare.",
  },
  {
    id: "karnataka", name: "Karnataka (other cities)", state: "Karnataka", language: "Kannada", langCode: "kn",
    match: (p) => p.state === "Karnataka",
    tariffs: {
      mini: { label: "App cab, vehicle under ₹10 lakh", minFare: 100, minKm: 4, perKm: 24, night: { pct: 10, from: 0, to: 6 }, effective: "2024", source: 4 },
      sedan: { label: "App cab, vehicle ₹10–15 lakh", minFare: 115, minKm: 4, perKm: 28, night: { pct: 10, from: 0, to: 6 }, effective: "2024", source: 4 },
      suv: { label: "App cab, vehicle above ₹15 lakh", minFare: 130, minKm: 4, perKm: 32, night: { pct: 10, from: 0, to: 6 }, effective: "2024", source: 4 },
    },
    appBand: MVAG,
    bike: "Allowed after the Supreme Court ruling of 20 Nov 2026, subject to permits.",
  },
  {
    id: "tamilnadu", name: "Tamil Nadu", state: "Tamil Nadu", language: "Tamil", langCode: "ta",
    match: (p) => p.state === "Tamil Nadu",
    tariffs: {
      auto: { label: "Auto-rickshaw (meter)", minFare: 50, minKm: 1.8, perKm: 25, night: { pct: 50, from: 22, to: 5 }, effective: "Notified 27 Oct 2026", source: 5, note: "Commencement date not specified in the notification" },
    },
    appBand: MVAG,
    bike: "No notified bike-taxi fare verified.",
  },
  {
    id: "telangana", name: "Telangana", state: "Telangana", language: "Telugu", langCode: "te",
    match: (p) => p.state === "Telangana",
    tariffs: {
      auto: { label: "Auto-rickshaw (meter)", minFare: 30, minKm: 1.6, perKm: 14, night: { pct: 50, from: 23, to: 5 }, effective: "Order of 2 Oct 2026", source: 6 },
    },
    appBand: MVAG,
    bike: "No notified bike-taxi fare verified.",
  },
  {
    id: "ahmedabad", name: "Ahmedabad", state: "Gujarat", language: "Gujarati", langCode: "gu",
    match: (p) => p.state === "Gujarat" && has(p, "Ahmedabad"),
    tariffs: {
      auto: { label: "Auto-rickshaw (meter)", minFare: 25, perKm: 20, effective: "22 Jun 2026", source: 7, note: "Distance included in the minimum fare was not published" },
    },
    appBand: MVAG,
    bike: "No notified bike-taxi fare verified.",
  },
  {
    id: "kerala", name: "Kerala", state: "Kerala", language: "Malayalam", langCode: "ml",
    match: (p) => p.state === "Kerala",
    tariffs: {
      auto: { label: "Auto-rickshaw (meter)", minFare: 30, minKm: 1.5, perKm: 15, effective: "2022 revision", source: 8, note: "Revision planned from 1 Jan 2027" },
      mini: { label: "Taxi below 1,500 cc", minFare: 210, perKm: 18, effective: "22 Apr 2022", source: 8, note: "Distance included in the minimum fare not confirmed" },
      sedan: { label: "Taxi below 1,500 cc", minFare: 210, perKm: 18, effective: "22 Apr 2022", source: 8 },
      suv: { label: "Taxi above 1,500 cc", minFare: 240, perKm: 20, effective: "22 Apr 2022", source: 8 },
    },
    appBand: MVAG,
    bike: "Two-wheeler taxis permitted with yellow-plate compliance; no notified fare.",
  },
  {
    id: "chandigarh", name: "Chandigarh", state: "Chandigarh", language: "Hindi", langCode: "hi",
    match: (p) => p.state === "Chandigarh",
    tariffs: {
      bike: { label: "Bike taxi", minFare: 30, minKm: 3, perKm: 9, effective: "Jul 2025", source: 9 },
      auto: { label: "Auto / e-auto", minFare: 50, minKm: 3, perKm: 13, effective: "Jul 2025", source: 9 },
      mini: { label: "Taxi 4+1 seats", minFare: 90, minKm: 3, perKm: 25, effective: "Jul 2025", source: 9 },
      sedan: { label: "Taxi 4+1 seats", minFare: 90, minKm: 3, perKm: 25, effective: "Jul 2025", source: 9 },
      suv: { label: "Taxi 6+1 seats", minFare: 100, minKm: 3, perKm: 28, effective: "Jul 2025", source: 9 },
    },
    appBand: { floor: 0.8, cap: 1, basis: "Chandigarh notification: aggregators may not exceed the notified fare and may charge up to 20% less", binding: true, source: 10 },
    bike: "Notified bike-taxi fare: ₹30 for 3 km, then ₹9/km.",
  },
  {
    id: "up", name: "Uttar Pradesh", state: "Uttar Pradesh", language: "Hindi", langCode: "hi",
    match: (p) => p.state === "Uttar Pradesh",
    tariffs: {},
    appBand: { cap: 1.5, basis: "UP Aggregator Rules 2026 (dynamic pricing capped at base +50%)", binding: true, source: 13 },
    bike: "No notified bike-taxi fare verified.",
  },
];

const STATE_LANG: Record<string, [string, string]> = {
  Maharashtra: ["Marathi", "mr"], Karnataka: ["Kannada", "kn"], "Tamil Nadu": ["Tamil", "ta"], Telangana: ["Telugu", "te"],
  "Andhra Pradesh": ["Telugu", "te"], "West Bengal": ["Bengali", "bn"], Kerala: ["Malayalam", "ml"], Gujarat: ["Gujarati", "gu"],
  Punjab: ["Punjabi", "pa"], Odisha: ["Odia", "or"], Assam: ["Assamese", "as"],
};

export function regionFor(p: Place): Region {
  const r = REGIONS.find((x) => x.match(p));
  if (r) return r;
  const [language, langCode] = STATE_LANG[p.state ?? ""] ?? ["Hindi", "hi"];
  return {
    id: "other", name: p.locality ? `${p.locality}, ${p.state ?? ""}` : p.state ?? "India", state: p.state ?? "", language, langCode,
    match: () => true, tariffs: {}, appBand: MVAG, bike: "No notified bike-taxi fare verified for this area.",
  };
}

export function meterFare(t: Tariff, km: number, at: Date): { fare: number; night: boolean; approx: boolean } {
  const approx = t.minKm === undefined;
  let fare = approx ? Math.max(t.minFare, km * t.perKm) : km <= t.minKm! ? t.minFare : t.minFare + (km - t.minKm!) * t.perKm;
  const h = istHour(at);
  const night = !!t.night && (t.night.from < t.night.to ? h >= t.night.from && h < t.night.to : h >= t.night.from || h < t.night.to);
  if (night) fare *= 1 + t.night!.pct / 100;
  return { fare: Math.round(fare), night, approx };
}

export function istHour(d: Date) {
  return Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(d));
}

export const fmtHour = (h: number) => (h === 0 ? "12 am" : h < 12 ? `${h} am` : h === 12 ? "12 pm" : `${h - 12} pm`);
