import { motion } from "framer-motion";
import {
  BadgeCheck, Bus, Camera, ChartLine, Clock3, Crosshair, Footprints, Gauge, Globe2, Languages, Link2, MapPinned, Mic,
  Route, Share2, ShieldCheck, Tags, Timer, Users, Volume2,
} from "lucide-react";
import { Link } from "wouter";
import Highway from "../components/Highway";
import { Eyebrow, Reveal, SectionHeading } from "../components/ui";
import { FinalCTA } from "./Home";

const LIVE = [
  [MapPinned, "Search any place in India", "Google Maps place search with suggestions as you type, biased towards your pickup."],
  [Crosshair, "Exact pickup and drop", "Use your current location, then drag the A and B pins to the exact gate or corner."],
  [Route, "Real route and traffic", "Road distance and travel time in current traffic from Google Directions, with toll warnings."],
  [Gauge, "Official fare estimate", "Government-notified meter fares for each vehicle category, including night surcharges, with sources."],
  [BadgeCheck, "Is this fair? check", "Enter an app's quote to see how it compares with the official fare and the legal surge limit."],
  [Tags, "Like-for-like categories", "Bike, Auto, Mini, Sedan and SUV are matched to each app's product names."],
  [Link2, "Trip handoff", "Uber and Ola open with pickup and drop filled in; other apps get both addresses copied, ready to paste."],
  [Languages, "Show to driver", "Your destination in the local script, from Google Maps in the state's language."],
  [Volume2, "Spoken driver phrases", "\"Please use the meter\", \"Please stop here\" and more, in eight Indian languages."],
  [Share2, "Share trip with family", "A one-tap message with your pickup, drop and travel time."],
  [ShieldCheck, "No login", "No account, phone number or email. Trips are kept only in your browser tab."],
] as const;

const ROADMAP = [
  [Clock3, "Live prices from apps", "Through official partner APIs and the ONDC mobility network, as platforms grant access."],
  [Users, "Community fare reports", "Anonymous \"I paid ₹180 at 9 pm\" reports to show real recent prices per route."],
  [Camera, "Screenshot-to-fare", "Read a quote from an app screenshot on the device and add it as a community report."],
  [Timer, "Wait and save", "Hints when fares on a route usually drop, built from community history."],
  [ChartLine, "Price history", "Hour-by-hour price patterns for airport, station and IT-park routes."],
  [Footprints, "Nearby pickup trick", "Suggest walking a short distance to a point with lower surge."],
  [Bus, "Metro, bus and train", "Public transport options when they beat a cab on time or cost."],
  [Mic, "Voice search", "Say the destination in an Indian language."],
  [Globe2, "Indian-language interface", "The full site in Hindi, Marathi, Kannada, Tamil, Telugu, Bengali and more."],
] as const;

export default function Features() {
  return (
    <div className="bg-dusk pt-28">
      <section className="mx-auto max-w-7xl px-6 pb-10">
        <Eyebrow>Features</Eyebrow>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
          Everything between <span className="text-gradient">"where to?"</span> and "booked".
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-600">What works today, and what is coming next. We only label a feature live when it uses real data.</p>
      </section>
      <Highway height={240} />

      <section className="mx-auto max-w-7xl px-6 py-16">
        <SectionHeading eyebrow={`${LIVE.length} features`} title="Live now" />
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {LIVE.map(([Icon, t, b], i) => (
            <Reveal key={t} delay={(i % 3) * 0.05}>
              <motion.div whileHover={{ y: -3 }} className="glass h-full rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet/10 text-violet"><Icon size={18} /></span>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-mint">LIVE</span>
                </div>
                <h3 className="mt-4 font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{b}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <SectionHeading eyebrow="Next" title="On the roadmap" />
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ROADMAP.map(([Icon, t, b], i) => (
            <Reveal key={t} delay={(i % 3) * 0.05} className="h-full rounded-2xl border border-dashed border-slate-300 p-5">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900/5 text-slate-500"><Icon size={18} /></span>
                <span className="rounded-full bg-slate-900/5 px-2 py-0.5 text-[10px] font-semibold text-slate-500">PLANNED</span>
              </div>
              <h3 className="mt-4 font-semibold">{t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{b}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10 text-center">
        <Link href="/compare" className="bg-sunset inline-flex rounded-xl px-6 py-3 font-semibold">Try it now</Link>
      </section>
      <FinalCTA />
    </div>
  );
}
