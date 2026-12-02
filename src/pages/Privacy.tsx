import { Check, X } from "lucide-react";
import { Eyebrow, Reveal, SectionHeading } from "../components/ui";
import { FinalCTA } from "./Home";

const PROMISES = [
  "No account, phone number or email needed to search or compare.",
  "Location is used only for the search. It is sent to Google Maps through our server and never stored.",
  "Your current trip is kept only in this browser tab and cleared when you close it.",
  "An anonymous, random session ID protects against abuse and is deleted regularly.",
  "Clear cookie and consent notice, following India's Digital Personal Data Protection Act, 2023.",
  "Sorting stays by price. No platform can pay for a higher rank.",
];

const SOURCES = [
  ["1", "Google Maps Platform", "Place search, exact coordinates, road distance and live-traffic travel time.", "Covers all of India, precise", "Requests pass through our server; nothing is stored", true],
  ["2", "Government fare notifications", "State and city meter fares, night surcharges and app-fare limits, each linked to its source.", "Official, verifiable", "Not every state has a current notified fare", true],
  ["3", "Official deep links", "Uber and Ola links that open the app with pickup and drop filled in.", "No retyping", "Other apps publish no such link, so we copy the trip instead", true],
  ["4", "Store listings", "Google Play and App Store ratings, product names and named cities, checked 29 Nov 2026.", "Public and current", "Ratings change over time", true],
  ["5", "Official APIs / ONDC", "Live app prices through partner APIs or the ONDC mobility network.", "Real live quotes", "Needs platform approval", false],
  ["6", "Scraping private app APIs", "Pulling prices from apps without permission.", "Fast to prototype", "Breaks terms, fragile, legal risk. We will not do this", false],
] as const;

const ROADMAP = [
  ["Phase 0", "Validate", "2–4 weeks", "Collect prices on 20 routes in 1–2 cities, talk to 30–50 riders, decide the data strategy."],
  ["Phase 1", "MVP", "2–3 months", "Mumbai and Bengaluru. Web/PWA search, sorted list, vehicle filter, badges, deep links, ratings, no login."],
  ["Phase 2", "Trust & community", "Next", "City reviews and tags, fare reports, screenshot-to-fare, fairness meter, driver card, ETA comparison."],
  ["Phase 3", "Scale across India", "Later", "City by city, Android app, price history, wait-and-save, metro/bus/train, more languages."],
  ["Phase 4", "Business", "Later", "Affiliate partnerships, optional premium extras, B2B and aggregated city insights."],
];

export default function Privacy() {
  return (
    <div className="bg-dusk pt-28">
      <section className="mx-auto max-w-7xl px-6">
        <Eyebrow>Privacy & how it works</Eyebrow>
        <h1 className="mt-4 max-w-4xl font-display text-5xl font-extrabold leading-[1] tracking-tight md:text-7xl">
          No login. No tracking profile. <span className="text-gradient">Searches never sold.</span>
        </h1>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-4 md:grid-cols-2">
          {PROMISES.map((p, i) => (
            <Reveal key={p} delay={(i % 2) * 0.08} className="glass flex items-start gap-3 rounded-2xl p-5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mint/20 text-mint"><Check size={16} /></span>
              <p className="text-slate-600">{p}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="data" className="mx-auto max-w-7xl px-6 py-14">
        <SectionHeading eyebrow="Where prices come from" title={<>Honest data, <span className="text-gradient">clearly labelled.</span></>}
          sub="Ride apps in India do not publish live prices. So RideRadar shows the official fare and the real route, and hands your trip to the app, where the final price is shown. We never invent a price." />
        <Reveal className="mt-8 overflow-x-auto rounded-3xl border border-slate-200">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-sunset">
              <tr>{["", "Source", "What it gives", "Strength", "Limit", "Live"].map((h) => <th key={h} className="px-4 py-3 font-display">{h}</th>)}</tr>
            </thead>
            <tbody>
              {SOURCES.map(([k, n, w, p, c, ok], i) => (
                <tr key={k} className={i % 2 ? "bg-slate-900/10" : "bg-slate-900/10"}>
                  <td className="px-4 py-3 font-mono font-bold text-sun">{k}</td>
                  <td className="px-4 py-3 font-semibold">{n}</td>
                  <td className="px-4 py-3 text-slate-500">{w}</td>
                  <td className="px-4 py-3 text-slate-500">{p}</td>
                  <td className="px-4 py-3 text-slate-500">{c}</td>
                  <td className="px-4 py-3">{ok ? <Check className="text-mint" size={18} /> : <X className="text-rose" size={18} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <SectionHeading eyebrow="How we make money" title="Without hurting trust" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["Referral fees", "When a rider books through a deep link, where platforms allow it."],
            ["Optional premium", "Price alerts, synced routes and ad-free. Core comparison stays free."],
            ["Aggregated insights", "Anonymous, aggregated mobility data for cities and researchers. Never individual trips."],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={i * 0.08} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-violet/25 to-transparent p-5">
              <p className="font-bold">{t}</p>
              <p className="mt-1.5 text-sm text-slate-500">{b}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-sm text-rose/90">We will never sell location data or let platforms pay for a higher rank.</p>
      </section>

      <section id="roadmap" className="mx-auto max-w-5xl px-6 py-14">
        <SectionHeading eyebrow="Roadmap" title={<>From validation to <span className="text-gradient">all-India.</span></>} />
        <div className="relative mt-10 border-l-2 border-dashed border-slate-200 pl-8">
          {ROADMAP.map(([ph, t, d, b], i) => (
            <Reveal key={ph} delay={i * 0.06} className="relative mb-8">
              <span className={`absolute -left-[45px] top-1 h-6 w-6 rounded-full border-4 border-white ${i <= 1 ? "bg-saffron" : "bg-plum"}`} />
              <p className="font-mono text-xs text-sun">{ph} · {d}</p>
              <p className="font-display text-2xl font-bold">{t}</p>
              <p className="mt-1 text-slate-500">{b}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <SectionHeading eyebrow="Success metrics" title="What we measure" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Savings", "Average rupees saved per search"],
            ["Accuracy", "LIVE quotes within ±10% of final price"],
            ["Speed", "Full results in under 5 seconds"],
            ["Coverage", "Searches showing 3+ apps"],
            ["Retention", "Repeat visits per device, no accounts"],
            ["Trust", "Riders rating results 'accurate'"],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={(i % 3) * 0.06} className="glass rounded-2xl p-5">
              <p className="font-display text-xl font-bold text-gradient">{t}</p>
              <p className="mt-1 text-sm text-slate-500">{b}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <FinalCTA />
    </div>
  );
}
