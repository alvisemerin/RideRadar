import { AlertTriangle, ArrowRight, Bike, Scale } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { Eyebrow, Reveal, SectionHeading } from "../components/ui";
import { REGIONS, SOURCES } from "../data/fareRules";
import { providersFor, VEHICLE_CLASSES } from "../data/providers";

const MAIN_CITY: Record<string, string> = { mmr: "Mumbai", pune: "Pune", delhi: "Delhi", bengaluru: "Bengaluru", karnataka: "Mysuru", tamilnadu: "Chennai", telangana: "Hyderabad", ahmedabad: "Ahmedabad", kerala: "Kochi", chandigarh: "Chandigarh", up: "Lucknow" };
import { FinalCTA } from "./Home";

export default function Cities() {
  const [sel, setSel] = useState(REGIONS[0].id);
  const r = REGIONS.find((x) => x.id === sel)!;
  const city = MAIN_CITY[r.id] ?? r.name;
  const apps = providersFor({ name: city, address: city, lat: 0, lng: 0, locality: city, state: r.state });
  return (
    <div className="bg-dusk pt-28">
      <section className="mx-auto max-w-7xl px-6">
        <Eyebrow>Fare rules by region</Eyebrow>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-extrabold tracking-tight md:text-6xl">Every state sets <span className="text-gradient">its own fares.</span></h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-600">
          Search works everywhere in India. These are the regions where we have verified a current government-notified fare. Elsewhere, RideRadar still shows the route and opens every app, and tells you that no official fare was found.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((x) => (
            <button key={x.id} onClick={() => setSel(x.id)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${x.id === sel ? "border-violet bg-violet/10 text-slate-900" : "border-slate-200 bg-white/60 text-slate-600 hover:bg-slate-900/5"}`}>
              {x.name}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Reveal className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/70">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-sunset">
                <tr>{["Vehicle", "Notified category", "Minimum fare", "Per km", "Night", "Effective"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody>
                {VEHICLE_CLASSES.map((v) => {
                  const t = r.tariffs[v.id];
                  return (
                    <tr key={v.id} className="border-t border-slate-200 align-top">
                      <td className="px-4 py-3 font-semibold">{v.label}</td>
                      {t ? (
                        <>
                          <td className="px-4 py-3">{t.label}{t.note && <span className="block text-xs text-slate-500">{t.note}</span>}</td>
                          <td className="px-4 py-3 font-mono">₹{t.minFare}{t.minKm ? ` / ${t.minKm} km` : ""}</td>
                          <td className="px-4 py-3 font-mono">₹{t.perKm}</td>
                          <td className="px-4 py-3">{t.night ? `+${t.night.pct}% (${t.night.from}:00–${t.night.to}:00)` : "—"}</td>
                          <td className="px-4 py-3"><a href={SOURCES[t.source].url} target="_blank" rel="noreferrer" className="text-slate-600 underline decoration-slate-300">{t.effective}</a></td>
                        </>
                      ) : (
                        <td colSpan={5} className="px-4 py-3 text-slate-500">{v.id === "bike" ? r.bike : "No current government-notified fare verified"}</td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Reveal>

          <Reveal delay={0.08} className="space-y-4">
            {r.appBand && (
              <div className="glass rounded-2xl p-5">
                <p className="flex items-center gap-2 font-semibold"><Scale size={18} className="text-violet" /> App fare limits</p>
                <p className="mt-2 text-sm text-slate-600">{r.appBand.floor ? `${r.appBand.floor}x to ${r.appBand.cap}x` : `Up to ${r.appBand.cap}x`} of the base fare{r.appBand.binding ? "" : " (reference only)"}. <a href={SOURCES[r.appBand.source].url} target="_blank" rel="noreferrer" className="underline decoration-slate-300">{r.appBand.basis}</a>.</p>
              </div>
            )}
            <div className="glass rounded-2xl p-5">
              <p className="flex items-center gap-2 font-semibold"><Bike size={18} className="text-saffron" /> Bike taxis</p>
              <p className="mt-2 text-sm text-slate-600">{r.bike}</p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="font-semibold">Apps available in {city}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {apps.map((p) => <span key={p.id} className="rounded-md px-2 py-1 text-xs font-semibold" style={{ background: p.color, color: p.text }}>{p.name}</span>)}
              </div>
              <p className="mt-3 text-xs text-slate-500">Uber, Ola and Rapido cover hundreds of cities. Other apps list specific cities in their store pages.</p>
            </div>
            <Link href="/compare" className="bg-sunset flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold">Compare a trip <ArrowRight size={16} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <SectionHeading eyebrow="National rules" title="MoRTH Motor Vehicle Aggregator Guidelines 2025" />
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            ["Base fare", "The state-notified fare for the vehicle category is the app's base fare, covering a minimum of 3 km."],
            ["Surge band", "Apps may charge from 50% below the base fare up to 2x the base fare."],
            ["Cancellation", "Driver or rider cancelling without a valid reason pays 10% of the fare, capped at ₹100."],
            ["Adoption", "States must adopt the guidelines. As of Nov 2026, Rajasthan had fully implemented them; Haryana and Uttar Pradesh partly."],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={i * 0.06} className="glass rounded-2xl p-5">
              <p className="font-semibold">{t}</p>
              <p className="mt-1.5 text-sm text-slate-600">{b}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          Sources: <a href={SOURCES[11].url} className="underline" target="_blank" rel="noreferrer">MoRTH guidelines</a>, <a href={SOURCES[16].url} className="underline" target="_blank" rel="noreferrer">adoption status (Deccan Herald, Nov 2026)</a>. Fares change often; always confirm the final price in the app.
        </p>
      </section>
      <FinalCTA />
    </div>
  );
}
