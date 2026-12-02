import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle, ArrowUpDown, CheckCircle2, Clipboard, Clock, ExternalLink, Info, Languages, Moon, Route as RouteIcon,
  Send, ShieldCheck, Star, Volume2, X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import PlaceInput from "../components/PlaceInput";
import RouteMap from "../components/RouteMap";
import { Eyebrow } from "../components/ui";
import { meterFare, regionFor, SOURCES } from "../data/fareRules";
import { DRIVER_PHRASES, providersFor, VEHICLE_CLASSES, type Provider, type VehicleClass } from "../data/providers";
import { api, type Place, type Route } from "../lib/api";
import { copy, handoffFor, tripText } from "../lib/handoff";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

function readTrip(): { a: Place | null; b: Place | null } {
  try {
    const s = JSON.parse(sessionStorage.getItem("rr-trip") || "{}");
    return { a: s.a ?? null, b: s.b ?? null };
  } catch { return { a: null, b: null }; }
}

export default function Compare() {
  const init = useMemo(readTrip, []);
  const [pickup, setPickup] = useState<Place | null>(init.a);
  const [drop, setDrop] = useState<Place | null>(init.b);
  const [route, setRoute] = useState<Route | null>(null);
  const [routeErr, setRouteErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [vehicle, setVehicle] = useState<VehicleClass>("auto");
  const [quote, setQuote] = useState("");
  const [handoff, setHandoff] = useState<Provider | null>(null);
  const [driverCard, setDriverCard] = useState(false);
  const [localDrop, setLocalDrop] = useState<{ name: string; address: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    sessionStorage.setItem("rr-trip", JSON.stringify({ a: pickup, b: drop }));
  }, [pickup, drop]);

  useEffect(() => {
    setRoute(null);
    setRouteErr(null);
    if (!pickup || !drop) return;
    let alive = true;
    setLoading(true);
    api.directions(pickup, drop)
      .then((r) => alive && setRoute(r))
      .catch((e) => alive && setRouteErr(e.message))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [pickup, drop]);

  const region = useMemo(() => (pickup ? regionFor(pickup) : null), [pickup]);
  const apps = useMemo(() => (pickup ? providersFor(pickup) : []), [pickup]);
  const km = route ? route.distanceM / 1000 : 0;

  useEffect(() => {
    setLocalDrop(null);
    let alive = true;
    if (drop && region) api.localName(drop, region.langCode).then((r) => alive && setLocalDrop(r));
    return () => { alive = false; };
  }, [drop, region]);

  const fares = useMemo(() => {
    if (!region || !route) return [];
    return VEHICLE_CLASSES.map((v) => {
      const t = region.tariffs[v.id];
      const f = t ? meterFare(t, km, now) : null;
      return { v, t, f };
    });
  }, [region, route, km, now]);
  const ranked = useMemo(() => [...fares].sort((x, y) => (x.f?.fare ?? Infinity) - (y.f?.fare ?? Infinity)), [fares]);
  const selected = fares.find((x) => x.v.id === vehicle);
  const bikeBlocked = !!region && /revoked|not authorised/i.test(region.bike);

  const appsForVehicle = apps.filter((p) => p.products[vehicle] && !(vehicle === "bike" && bikeBlocked));

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2600); };
  const swap = () => { setPickup(drop); setDrop(pickup); };
  const onMovePickup = useCallback((p: Place) => setPickup(p), []);
  const onMoveDrop = useCallback((p: Place) => setDrop(p), []);

  const speak = (text: string) => {
    if (!("speechSynthesis" in window) || !region) return flash("Speech is not supported on this device");
    const u = new SpeechSynthesisUtterance(text);
    u.lang = `${region.langCode}-IN`;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const quoteNum = parseInt(quote, 10);
  const verdict = useMemo(() => {
    if (!selected?.f || !quoteNum || !region?.appBand) return null;
    const m = quoteNum / selected.f.fare;
    const band = region.appBand;
    const lim = band.binding ? "limit" : "reference limit";
    if (m > band.cap) return { m, tone: "bad", text: `Above the ${band.cap}x ${lim} (${inr(selected.f.fare * band.cap)}). Consider another app or waiting.` };
    if (m > 1.25) return { m, tone: "warn", text: `Surge pricing: ${m.toFixed(2)}x the official fare, within the ${band.cap}x ${lim}.` };
    if (band.floor && m < band.floor) return { m, tone: "ok", text: "Unusually low. Check what's included before booking." };
    return { m, tone: "good", text: "Close to the official fare. This looks fair." };
  }, [selected, quoteNum, region]);

  const phrases = region ? DRIVER_PHRASES[region.langCode] ?? DRIVER_PHRASES.hi : [];

  return (
    <div className="bg-dusk min-h-screen pb-16 pt-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Eyebrow>Compare fares</Eyebrow>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight md:text-5xl">Where are you going?</h1>
        <p className="mt-2 max-w-2xl text-slate-600">Search any address or landmark in India, set the exact pin, and see the official fare for your route before you open a ride app.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          {/* ---------- left: search + results ---------- */}
          <div className="space-y-5">
            <div className="glass rounded-2xl p-4 md:p-5">
              <div className="relative space-y-3">
                <PlaceInput label="Pickup" tone="pickup" placeholder="Search pickup, or use current location" value={pickup} onChange={setPickup} allowCurrent />
                <PlaceInput label="Drop" tone="drop" placeholder="Search destination" value={drop} onChange={setDrop} near={pickup ?? undefined} />
                <button onClick={swap} disabled={!pickup && !drop} aria-label="Swap pickup and drop"
                  className="absolute right-[-10px] top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center surface rounded-full border border-slate-200 bg-white shadow-md transition hover:rotate-180 disabled:opacity-40">
                  <ArrowUpDown size={15} />
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {VEHICLE_CLASSES.map((v) => (
                  <button key={v.id} onClick={() => setVehicle(v.id)}
                    className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${vehicle === v.id ? "border-violet bg-violet/10 text-slate-900" : "border-slate-200 bg-white/60 text-slate-600 hover:bg-slate-900/5"}`}>
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            {!pickup || !drop ? (
              <div className="glass rounded-2xl p-6 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">How it works</p>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5">
                  <li>Search a pickup and drop. Any shop, society, landmark or street in India works.</li>
                  <li>Drag the A and B pins on the map to the exact gate or corner.</li>
                  <li>See the real road distance, travel time in current traffic, and the official fare.</li>
                  <li>Tap an app to open it with your trip filled in, or pasted in one tap.</li>
                </ol>
              </div>
            ) : (
              <>
                <div className="glass rounded-2xl p-5">
                  {loading && <p className="text-sm text-slate-500">Finding the best driving route…</p>}
                  {routeErr && <p className="flex items-center gap-2 text-sm text-rose"><AlertTriangle size={16} /> {routeErr}</p>}
                  {route && region && (
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <Stat icon={<RouteIcon size={16} />} label="Road distance" value={route.distanceText} />
                      <Stat icon={<Clock size={16} />} label="In current traffic" value={route.trafficText} />
                      <Stat icon={<Info size={16} />} label="Fare region" value={region.name} small />
                    </div>
                  )}
                  {route?.tolls && <p className="mt-3 text-xs text-sun">This route has tolls. Tolls are charged extra by every app.</p>}
                </div>

                {route && region && (
                  <div className="glass rounded-2xl p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="font-display text-lg font-bold">Official fare for this trip</h2>
                      <span className="text-xs text-slate-500">{km.toFixed(1)} km · {now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })} IST</span>
                    </div>
                    <ul className="mt-4 divide-y divide-slate-200">
                      {ranked.map(({ v, t, f }) => (
                        <li key={v.id}>
                          <button onClick={() => setVehicle(v.id)} className={`flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left ${vehicle === v.id ? "bg-violet/5" : ""}`}>
                            <span className="w-20 font-semibold">{v.label}</span>
                            <span className="min-w-0 flex-1 text-xs text-slate-500">
                              {t ? <>{t.label} · {inr(t.minFare)}{t.minKm ? ` for ${t.minKm} km` : " minimum"}, then ₹{t.perKm}/km</> : v.id === "bike" ? region.bike : "No government-notified fare for this category here"}
                              {f?.night && <span className="ml-1 inline-flex items-center gap-1 text-violet"><Moon size={11} /> night rate +{t!.night!.pct}%</span>}
                            </span>
                            <span className="text-right font-mono text-lg font-bold">{f ? `${f.approx ? "~" : ""}${inr(f.fare)}` : "—"}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs leading-relaxed text-slate-500">
                      Calculated from the government-notified meter fare for {region.name} and the Google Maps road distance. Waiting, luggage and tolls are extra.
                      {region.appBand && <> {region.appBand.binding ? "App prices are limited to" : "For reference, app prices are expected to stay"} {region.appBand.floor ? `between ${region.appBand.floor}x and ${region.appBand.cap}x` : `at or below ${region.appBand.cap}x`} of this fare ({region.appBand.basis}).</>}
                      {" "}Ride apps don't publish live prices, so the exact amount is always shown in the app.
                    </p>
                  </div>
                )}

                {route && selected && (
                  <div className="glass rounded-2xl p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="font-display text-lg font-bold">Book a {selected.v.label.toLowerCase()} in {appsForVehicle.length} app{appsForVehicle.length === 1 ? "" : "s"}</h2>
                      <span className="text-xs text-slate-500">Store ratings checked 29 Nov 2026</span>
                    </div>
                    {appsForVehicle.length === 0 && <p className="mt-3 text-sm text-slate-600">{vehicle === "bike" ? region?.bike : "No app we track offers this category here."}</p>}
                    <ul className="mt-4 space-y-2.5">
                      {appsForVehicle.map((p) => (
                        <li key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white/70 p-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-xs font-bold" style={{ background: p.color, color: p.text }}>{p.name.slice(0, 2)}</span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2 font-semibold">
                              {p.name} <span className="text-sm font-normal text-slate-500">{p.products[vehicle]}</span>
                              {p.prefill === "full" && <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-mint">TRIP PRE-FILLED</span>}
                              {p.prefill === "partner" && <span className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-600">TRIP SENT</span>}
                              {p.prefill === "none" && <span className="rounded bg-slate-900/5 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">TRIP COPIED</span>}
                            </span>
                            <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-500">
                              {p.play?.rating && <span className="inline-flex items-center gap-1"><Star size={11} className="fill-amber-400 text-amber-400" /> {p.play.rating} Google Play</span>}
                              {p.appStore?.rating && <span className="inline-flex items-center gap-1"><Star size={11} className="fill-amber-400 text-amber-400" /> {p.appStore.rating} App Store</span>}
                              <span>{p.model}</span>
                              <span className="w-full">Also: {p.more}</span>
                            </span>
                          </span>
                          <button onClick={() => setHandoff(p)} className="bg-sunset shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold">Book</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {route && selected?.f && (
                  <div className="glass rounded-2xl p-5">
                    <h2 className="font-display text-lg font-bold">Is the app's price fair?</h2>
                    <p className="mt-1 text-sm text-slate-600">Type the price an app shows you for a {selected.v.label.toLowerCase()}. We compare it with the official fare of {inr(selected.f.fare)}.</p>
                    <div className="mt-3 flex gap-2">
                      <input value={quote} onChange={(e) => setQuote(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="e.g. 240"
                        className="surface w-40 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-mono text-lg outline-none focus:border-violet" aria-label="Price shown in app" />
                      {verdict && (
                        <p className={`flex flex-1 items-center gap-2 rounded-xl px-3 text-sm font-medium ${verdict.tone === "good" ? "bg-emerald-500/10 text-mint" : verdict.tone === "bad" ? "bg-rose/10 text-rose" : "bg-amber-500/10 text-sun"}`}>
                          {verdict.tone === "good" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />} {verdict.m.toFixed(2)}x · {verdict.text}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* ---------- right: map + tools ---------- */}
          <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="h-[380px] md:h-[460px]">
              <RouteMap pickup={pickup} drop={drop} route={route} onMovePickup={onMovePickup} onMoveDrop={onMoveDrop} />
            </div>
            {pickup && drop && region && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="glass rounded-2xl p-4">
                  <p className="flex items-center gap-2 font-semibold"><Languages size={16} className="text-violet" /> {region.language} for the driver</p>
                  <button onClick={() => setDriverCard(true)} className="bg-sunset mt-3 w-full rounded-lg px-3 py-2 text-sm font-semibold">Show destination to driver</button>
                  <ul className="mt-3 space-y-1.5">
                    {phrases.map((p) => (
                      <li key={p.en} className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/5 px-3 py-1.5">
                        <span><span className="local-script block text-sm font-semibold">{p.local}</span><span className="text-[11px] text-slate-500">{p.en}</span></span>
                        <button onClick={() => speak(p.local)} className="rounded-md p-1.5 hover:bg-slate-900/10" aria-label={`Play ${p.en}`}><Volume2 size={14} /></button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="glass rounded-2xl p-4">
                  <p className="flex items-center gap-2 font-semibold"><ShieldCheck size={16} className="text-mint" /> Travel safe</p>
                  <button onClick={async () => { await copy(`I'm taking a ride from ${pickup.address} to ${drop.address}${route ? `, about ${route.trafficText}` : ""}. I'll share the vehicle number once I'm in.`); flash("Trip message copied. Paste it to family."); }}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900/5 px-3 py-2 text-sm font-semibold hover:bg-slate-900/10"><Send size={14} /> Copy message for family</button>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">Match the number plate and driver photo in the app before you get in. Emergency: <b>112</b> · Women helpline: <b>181</b> · Police: <b>100</b></p>
                </div>
              </div>
            )}
          </div>
        </div>

        <details className="mt-10 text-xs text-slate-500">
          <summary className="cursor-pointer font-semibold">Fare sources</summary>
          <ul className="mt-2 space-y-1">
            {SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-slate-300 hover:text-slate-900">{s.title}</a></li>)}
          </ul>
        </details>
      </div>

      {/* ---------- handoff sheet ---------- */}
      <AnimatePresence>
        {handoff && pickup && drop && (
          <HandoffSheet p={handoff} a={pickup} b={drop} vehicle={vehicle} onClose={() => setHandoff(null)} />
        )}
      </AnimatePresence>

      {/* ---------- driver card ---------- */}
      <AnimatePresence>
        {driverCard && drop && region && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/70 p-4 backdrop-blur" onClick={() => setDriverCard(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="animated-gradient relative w-full max-w-2xl rounded-3xl p-8 text-center shadow-2xl md:p-12">
              <button onClick={() => setDriverCard(false)} className="absolute right-4 top-4 rounded-full bg-black/20 p-2" aria-label="Close"><X size={18} /></button>
              <p className="text-xs font-semibold uppercase tracking-[0.3em]">Please take me to</p>
              <p className="local-script mt-4 text-3xl font-bold leading-tight md:text-5xl">{localDrop?.name ?? drop.name}</p>
              {localDrop && <p className="local-script mt-2 text-base opacity-90">{localDrop.address}</p>}
              <p className="mt-4 text-xl font-semibold opacity-90">{drop.name}</p>
              <p className="local-script mt-6 rounded-2xl bg-black/20 px-4 py-3 text-lg">{phrases[0]?.local}</p>
              <button onClick={() => speak(localDrop?.name ?? drop.name)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold" style={{ color: "#1e1b4b" }}><Volume2 size={16} /> Say it aloud</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold shadow-xl" style={{ color: "#fff" }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({ icon, label, value, small }: { icon: React.ReactNode; label: string; value: string; small?: boolean }) {
  return (
    <div>
      <p className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{icon} {label}</p>
      <p className={`mt-1 font-display font-bold ${small ? "text-sm" : "text-xl"}`}>{value}</p>
    </div>
  );
}

function HandoffSheet({ p, a, b, vehicle, onClose }: { p: Provider; a: Place; b: Place; vehicle: VehicleClass; onClose: () => void }) {
  const h = handoffFor(p, a, b);
  const [copied, setCopied] = useState<string | null>(null);
  const doCopy = async (what: string, text: string) => { if (await copy(text)) setCopied(what); };
  const go = async () => {
    await copy(tripText(a, b));
    window.open(h.url, "_blank", "noopener");
  };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} onClick={(e) => e.stopPropagation()} className="surface handoff w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl font-bold">Book on {p.name}</p>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-slate-900/5" aria-label="Close"><X size={18} /></button>
        </div>
        <p className="mt-1 text-sm text-slate-600">{p.products[vehicle]} · {h.how}</p>
        <div className="mt-4 space-y-2">
          {([["Pickup", a, "bg-emerald-500"], ["Drop", b, "bg-pink-500"]] as const).map(([label, pl, dot]) => (
            <div key={label} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3">
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
                <span className="block text-sm font-semibold">{pl.name}</span>
                <span className="block text-xs text-slate-500">{pl.address}</span>
              </span>
              <button onClick={() => doCopy(label, pl.address)} className="rounded-lg bg-slate-900/5 px-2 py-1.5 text-xs font-semibold hover:bg-slate-900/10">
                {copied === label ? "Copied" : <Clipboard size={14} />}
              </button>
            </div>
          ))}
        </div>
        <button onClick={go} className="bg-sunset mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold">
          Open {p.name} {h.prefilled ? "with this trip" : "and paste trip"} <ExternalLink size={16} />
        </button>
        <p className="mt-3 text-center text-[11px] text-slate-500">Your pickup and drop are copied to the clipboard as a backup. RideRadar does not store them.</p>
      </motion.div>
    </motion.div>
  );
}
