import { Pause, Play, RotateCcw } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "wouter";
import { Eyebrow, Reveal, SectionHeading } from "../components/ui";
import { VEHICLE_MODELS, type ModelId } from "../data/liveries";
import { Loader3D } from "./Home";

const TurntableScene = lazy(() => import("../components/Car3D").then((m) => ({ default: m.TurntableScene })));
const TrafficScene = lazy(() => import("../components/Car3D").then((m) => ({ default: m.TrafficScene })));

export function useDarkMode() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const o = new MutationObserver(() => setDark(document.documentElement.classList.contains("dark")));
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => o.disconnect();
  }, []);
  return dark;
}

export default function Garage() {
  const [id, setId] = useState<ModelId>("sedan");
  const [spin, setSpin] = useState(true);
  const [key, setKey] = useState(0);
  const dark = useDarkMode();
  const spec = VEHICLE_MODELS.find((m) => m.id === id)!;

  return (
    <div className="bg-dusk pt-28">
      <section className="mx-auto max-w-7xl px-6">
        <Eyebrow>3D showroom</Eyebrow>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-6xl">Know the vehicle <span className="text-gradient">before you book.</span></h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">Every ride category in India, as a real 3D model. Drag to rotate, scroll or pinch to zoom.</p>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-10 lg:grid-cols-[1.8fr_1fr]">
        <Reveal className="scene-panel relative h-[520px] overflow-hidden rounded-2xl border border-slate-200" style={{ background: "linear-gradient(160deg, #eef2ff, #fdf2f8 60%, #fff7ed)" }}>
          <Suspense fallback={<Loader3D />}>
            <TurntableScene key={key} id={id} spin={spin} dark={dark} />
          </Suspense>
          <div className="absolute right-4 top-4 flex gap-2">
            <button onClick={() => setSpin(!spin)} className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold">
              {spin ? <Pause size={12} /> : <Play size={12} />} {spin ? "Pause" : "Rotate"}
            </button>
            <button onClick={() => setKey((k) => k + 1)} className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"><RotateCcw size={12} /> Reset view</button>
          </div>
        </Reveal>
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Vehicle category</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {VEHICLE_MODELS.map((m) => (
                <button key={m.id} onClick={() => setId(m.id)}
                  className={`rounded-xl border px-3 py-3 text-left text-sm font-semibold transition ${m.id === id ? "border-violet bg-violet/10 text-slate-900" : "border-slate-200 bg-white/60 text-slate-600 hover:bg-slate-900/5"}`}>
                  {m.name}
                  <span className="block text-xs font-normal text-slate-500">{m.seats}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="font-display text-2xl font-bold">{spec.name}</p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Category</dt><dd className="text-right font-semibold">{spec.category}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Capacity</dt><dd className="text-right font-semibold">{spec.seats}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Approx. length</dt><dd className="text-right font-semibold">{spec.lengthM.toFixed(1)} m</dd></div>
              <div><dt className="text-slate-500">Booked as</dt><dd className="mt-1 font-semibold">{spec.typical}</dd></div>
            </dl>
            <Link href="/compare" className="bg-sunset mt-5 block rounded-xl px-4 py-2.5 text-center text-sm font-semibold">Compare fares for this category</Link>
          </div>
          <p className="text-xs text-slate-400">3D models are representative of each category, not of a specific brand's vehicle.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <SectionHeading eyebrow="Live 3D traffic" title="Four lanes, every category" sub="Cabs, SUVs, autos and bike taxis sharing the road, as they do in every Indian city. Orbit the camera to follow any vehicle." />
        <Reveal className="scene-panel mt-8 h-[560px] overflow-hidden rounded-2xl border border-slate-200" style={{ background: "linear-gradient(160deg, #eef2ff, #fdf2f8 60%, #fff7ed)" }}>
          <Suspense fallback={<Loader3D />}>
            <TrafficScene dark={dark} />
          </Suspense>
        </Reveal>
      </section>
    </div>
  );
}
