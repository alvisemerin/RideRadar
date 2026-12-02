/* Photoreal highway strip: studio-shot vehicles driving across a real road background. */

export const VEHICLE_IMG = {
  sedan: "/manus-storage/sedan-trim_8c6fa795.webp",
  suv: "/manus-storage/suv-trim_5c47dfe0.webp",
  auto: "/manus-storage/auto-trim_fde27321.webp",
  bike: "/manus-storage/bike-trim_550d3395.webp",
  hatch: "/manus-storage/hatch-trim_91eefd9c.webp",
} as const;
export const SKYLINE = "/manus-storage/skyline_9a6518fa.webp";

type Kind = keyof typeof VEHICLE_IMG;

interface V { tag: string; dot: string; kind: Kind; lane: 0 | 1; duration: number; delay: number }

// widths follow real vehicle length (sedan ~4 m = 170 px at 320 px strip height)
const WIDTH: Record<Kind, number> = { sedan: 170, suv: 194, auto: 118, bike: 96, hatch: 156 };

const VEHICLES: V[] = [
  { tag: "Uber Go", dot: "#000000", kind: "sedan", lane: 0, duration: 14, delay: 0 },
  { tag: "Rapido Bike", dot: "#f9c80e", kind: "bike", lane: 1, duration: 10, delay: -2 },
  { tag: "Ola Mini", dot: "#9acd32", kind: "hatch", lane: 0, duration: 14, delay: -7 },
  { tag: "Namma Yatri Auto", dot: "#16a34a", kind: "auto", lane: 1, duration: 10, delay: -6.5 },
  { tag: "UberXL", dot: "#000000", kind: "suv", lane: 0, duration: 14, delay: -10.5 },
  { tag: "Rapido Auto", dot: "#f9c80e", kind: "auto", lane: 1, duration: 10, delay: -9 },
  { tag: "Ola Prime SUV", dot: "#9acd32", kind: "suv", lane: 0, duration: 14, delay: -3.5 },
];

export default function Highway({ height = 320 }: { height?: number; compact?: boolean }) {
  return (
    <div className="highway relative w-full overflow-hidden" style={{ height }}>
      <div className="absolute inset-x-0 top-0 bg-cover bg-bottom" style={{ height: "62%", backgroundImage: `url(${SKYLINE})` }} />
      <div className="highway-fade absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#f5f3ff] to-transparent opacity-80" />
      <div className="absolute inset-x-0 bottom-0" style={{ top: "62%", background: "linear-gradient(180deg, #474a52 0%, #2a2c33 100%)" }}>
        <div className="h-1 bg-slate-300" />
        <div className="lane-dashes absolute inset-x-0 h-1" style={{ top: "48%" }} />
      </div>
      {VEHICLES.map((v, i) => {
        const w = WIDTH[v.kind] * (height / 320);
        return (
          <div
            key={i}
            className="vehicle-right"
            style={{
              bottom: v.lane === 0 ? `${height * 0.2}px` : `${height * 0.02}px`,
              animationDuration: `${v.duration}s`,
              animationDelay: `${v.delay}s`,
              zIndex: 10 + v.lane,
            }}
          >
            <div className="flex flex-col items-center">
              <span className="mb-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-800 shadow">
                <span className="h-2 w-2 rounded-full" style={{ background: v.dot }} /> {v.tag}
              </span>
              <img src={VEHICLE_IMG[v.kind]} alt="" width={w} className="vehicle-body select-none drop-shadow-[0_10px_8px_rgba(0,0,0,0.35)]" draggable={false} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
