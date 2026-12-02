import { motion } from "framer-motion";
import { ArrowRight, Download, Gauge, Languages, MapPinned, Navigation, ShieldCheck, Smartphone, Users } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { Link, useLocation } from "wouter";
import Highway from "../components/Highway";
import PlaceInput from "../components/PlaceInput";
import { Eyebrow, Reveal, SectionHeading } from "../components/ui";
import { REGIONS, SOURCES } from "../data/fareRules";
import { VEHICLE_MODELS, type ModelId } from "../data/liveries";
import { PROVIDERS } from "../data/providers";
import type { Place } from "../lib/api";
import { useDarkMode } from "./Garage";

const TurntableScene = lazy(() => import("../components/Car3D").then((m) => ({ default: m.TurntableScene })));
const TrafficScene = lazy(() => import("../components/Car3D").then((m) => ({ default: m.TrafficScene })));

export function Loader3D() {
  return (
    <div className="grid h-full w-full place-items-center">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet border-t-transparent" /> Loading 3D models…
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Problem />
      <HowItWorks />
      <VerifiedFares />
      <ThreeD />
      <GifSection />
      <Wins />
      <FinalCTA />
    </>
  );
}

function Hero() {
  const [, navigate] = useLocation();
  const [pickup, setPickup] = useState<Place | null>(null);
  const [drop, setDrop] = useState<Place | null>(null);
  const go = () => {
    sessionStorage.setItem("rr-trip", JSON.stringify({ a: pickup, b: drop }));
    navigate("/compare");
  };
  return (
    <section className="bg-dusk relative pt-28">
      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 pb-12 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><Eyebrow>Across India · No login</Eyebrow></motion.div>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7 }}
            className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
            One search. <span className="text-gradient">Every ride app.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
            Find any place in India on Google Maps, see the real route and the government-notified fare, then open Uber, Ola, Rapido, Namma Yatri and others with your trip ready to book.
          </motion.p>
          <p className="mt-5 flex items-center gap-2 text-sm text-slate-500"><ShieldCheck size={16} className="text-mint" /> No login. No tracking profile. Your trip searches are not sold.</p>
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass border-gradient rounded-2xl p-5 md:p-6">
          <p className="font-display text-lg font-bold">Plan your ride</p>
          <div className="mt-4 space-y-3">
            <PlaceInput label="Pickup" tone="pickup" placeholder="Search pickup, or use current location" value={pickup} onChange={setPickup} allowCurrent />
            <PlaceInput label="Drop" tone="drop" placeholder="Where to?" value={drop} onChange={setDrop} near={pickup ?? undefined} />
          </div>
          <button onClick={go} disabled={!pickup || !drop} className="bg-sunset mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold shadow-lg shadow-rose/20 transition disabled:opacity-50">
            Compare fares <ArrowRight size={18} />
          </button>
          <p className="mt-3 text-center text-xs text-slate-500">Places and routes powered by Google Maps</p>
        </motion.div>
      </div>
      <Highway height={300} />
    </section>
  );
}

function Problem() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <SectionHeading eyebrow="The problem" title={<>The cheapest app <span className="text-gradient">changes every time.</span></>}
          sub="In a new city, every app shows a different price for the same trip, and the order flips within half an hour. Riders open four to six apps, type the destination each time, and still don't know what a fair price is." />
        <Reveal className="glass rounded-2xl p-6">
          <p className="text-sm font-semibold text-slate-500">A real example, same trip 30 minutes apart</p>
          <table className="mt-4 w-full text-left">
            <thead><tr className="text-xs uppercase tracking-wider text-slate-500"><th className="py-2">Time</th><th>Rapido</th><th>Uber</th><th>Cheapest</th></tr></thead>
            <tbody className="font-mono">
              <tr className="border-t border-slate-200"><td className="py-3 font-sans">Check 1</td><td>₹1,000</td><td className="text-mint">₹500</td><td className="font-sans font-semibold">Uber</td></tr>
              <tr className="border-t border-slate-200"><td className="py-3 font-sans">Check 2</td><td className="text-mint">₹600</td><td>₹900</td><td className="font-sans font-semibold">Rapido</td></tr>
            </tbody>
          </table>
          <p className="mt-4 text-sm text-slate-600">
            The MoRTH Aggregator Guidelines of July 2025 allow app fares from 50% below to 2x the state base fare in states that adopt them, so large swings are expected. Knowing the official fare is the best way to judge a price.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: MapPinned, t: "Search anywhere in India", b: "Google Maps place search covers every city, town, street and landmark. Use your current location or drag the pin to the exact gate." },
    { icon: Gauge, t: "See the real route and fare", b: "Road distance and travel time in current traffic, with the government-notified meter fare for your city and vehicle." },
    { icon: Smartphone, t: "Open the app, trip ready", b: "Uber and Ola open with pickup and drop filled in. For other apps, both addresses are copied so you paste once." },
    { icon: Languages, t: "Talk to the driver", b: "Show your destination in the local script and play phrases like \"Please use the meter\" in the local language." },
  ];
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <SectionHeading eyebrow="How it works" title="From search to seat in four steps" />
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal key={s.t} delay={i * 0.07} className="glass rounded-2xl p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet/10 text-violet"><s.icon size={20} /></span>
            <p className="mt-4 font-display font-bold">{s.t}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.b}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function VerifiedFares() {
  const rows = REGIONS.filter((r) => r.tariffs.auto);
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <SectionHeading eyebrow="Verified data" title={<>Official auto fares, <span className="text-gradient">sourced.</span></>}
        sub="Every number comes from a government notification or reputable reporting of one. Where we could not verify a current fare, we say so instead of guessing." />
      <Reveal className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white/70">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-sunset">
            <tr>{["Region", "Minimum fare", "Then per km", "Night surcharge", "Effective"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const t = r.tariffs.auto!;
              return (
                <tr key={r.id} className="border-t border-slate-200">
                  <td className="px-4 py-3 font-semibold">{r.name}</td>
                  <td className="px-4 py-3 font-mono">₹{t.minFare}{t.minKm ? ` / ${t.minKm} km` : ""}</td>
                  <td className="px-4 py-3 font-mono">₹{t.perKm}</td>
                  <td className="px-4 py-3">{t.night ? `+${t.night.pct}%` : "—"}</td>
                  <td className="px-4 py-3 text-slate-500"><a href={SOURCES[t.source].url} target="_blank" rel="noreferrer" className="underline decoration-slate-300">{t.effective}</a></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Reveal>
      <p className="mt-3 text-sm text-slate-500">See cab, SUV and bike-taxi rules for each region on the <Link href="/cities" className="font-semibold text-violet">Cities page</Link>.</p>
    </section>
  );
}

function ThreeD() {
  const [mode, setMode] = useState<"traffic" | "turntable">("traffic");
  const [id, setId] = useState<ModelId>("sedan");
  const dark = useDarkMode();
  return (
    <section className="relative py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="3D · drag to explore" title={<>Every ride category, <span className="text-gradient">in 3D.</span></>}
            sub="Realistic 3D models of the cabs, SUVs, autos and bike taxis you can book in India." />
          <div className="flex rounded-xl bg-slate-900/5 p-1 text-sm font-semibold">
            <button onClick={() => setMode("traffic")} className={`rounded-lg px-4 py-2 ${mode === "traffic" ? "bg-sunset" : "text-slate-600"}`}>Highway</button>
            <button onClick={() => setMode("turntable")} className={`rounded-lg px-4 py-2 ${mode === "turntable" ? "bg-sunset" : "text-slate-600"}`}>Turntable</button>
          </div>
        </div>
        <Reveal className="scene-panel relative mt-10 h-[500px] overflow-hidden rounded-2xl border border-slate-200" style={{ background: "linear-gradient(160deg, #eef2ff, #fdf2f8 60%, #fff7ed)" }}>
          <Suspense fallback={<Loader3D />}>
            {mode === "traffic" ? <TrafficScene dark={dark} /> : <TurntableScene id={id} dark={dark} />}
          </Suspense>
          {mode === "turntable" && (
            <div className="absolute inset-x-0 bottom-4 flex flex-wrap justify-center gap-2 px-4">
              {VEHICLE_MODELS.map((m) => (
                <button key={m.id} onClick={() => setId(m.id)} className={`glass rounded-full px-4 py-1.5 text-xs font-semibold ${m.id === id ? "ring-2 ring-violet" : ""}`}>{m.name}</button>
              ))}
            </div>
          )}
        </Reveal>
        <p className="mt-4 text-center text-sm text-slate-500">See every model up close in the <Link href="/garage" className="font-semibold text-violet">3D showroom →</Link></p>
      </div>
    </section>
  );
}

function GifSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
        <Reveal>
          <img src="/manus-storage/highway_bc0c094c.gif" alt="Looping animation of cabs, SUVs, autos and bike taxis driving on an Indian expressway" className="w-full rounded-2xl border border-slate-200 shadow-xl" />
        </Reveal>
        <Reveal delay={0.1}>
          <Eyebrow>Shareable GIF</Eyebrow>
          <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight">Share it with your family group.</h3>
          <p className="mt-3 text-slate-600">A looping highway GIF with every ride category on the road, ready for WhatsApp, Telegram or travel communities.</p>
          <a href="/manus-storage/highway_bc0c094c.gif" download="rideradar-highway.gif" className="bg-sunset mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold"><Download size={18} /> Download GIF</a>
        </Reveal>
      </div>
    </section>
  );
}

function Wins() {
  const rows = [
    ["Truly no login, privacy-first", "Search, compare and hand off without an account"],
    ["Official fares, with sources", "Every fare links to the notification or report it came from"],
    ["'Is this fair?' check", "Compares an app's quote with the government fare and legal surge limit"],
    ["Newcomer toolkit", "Destination in the local script, plus spoken driver phrases"],
    ["Trip handoff", "Pickup and drop pre-filled or copied, so you never retype them"],
    ["Neutral, no paid ranking", "Apps can't pay to appear first"],
  ];
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <SectionHeading eyebrow="Why RideRadar" title="Built on accurate data, not guesses" />
      <Reveal className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white/70">
        <table className="w-full text-left text-sm">
          <tbody>
            {rows.map(([a, b]) => (
              <tr key={a} className="border-t border-slate-200 first:border-t-0">
                <td className="w-2/5 px-5 py-4 font-semibold">{a}</td>
                <td className="px-5 py-4 text-slate-600">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-semibold text-slate-500">
        {PROVIDERS.map((p) => <span key={p.id} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />{p.name}</span>)}
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 pt-10">
      <Reveal className="animated-gradient relative overflow-hidden rounded-3xl p-10 md:p-14">
        <div className="relative grid items-center gap-8 md:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">Know the fair price before you book.</h2>
            <p className="mt-3 max-w-xl text-lg opacity-90">Search any place in India. Free for riders, no login.</p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <Link href="/compare" className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-lg font-semibold shadow-xl transition hover:scale-[1.02]" style={{ color: "#1e1b4b" }}><Navigation size={18} /> Start comparing</Link>
            <span className="flex items-center gap-2 text-sm font-semibold opacity-90"><Users size={16} /> {PROVIDERS.length} ride apps covered</span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
