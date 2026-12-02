import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="relative inline-block" style={{ width: size, height: size }}>
        <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7b2ff7" />
              <stop offset=".55" stopColor="#ff3d81" />
              <stop offset="1" stopColor="#ff7a1a" />
            </linearGradient>
            <linearGradient id="sw" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity=".85" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="18" fill="url(#lg)" />
          <circle cx="32" cy="32" r="19" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="10" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2.5" />
          <g className="radar-sweep">
            <path d="M32 32 L32 12 A20 20 0 0 1 49 22 Z" fill="url(#sw)" />
          </g>
          <circle cx="44" cy="24" r="3.2" fill="#ffc25c" />
          <circle cx="32" cy="32" r="3" fill="#fff" />
        </svg>
      </span>
      <span className="font-display text-xl font-extrabold tracking-tight">
        Ride<span className="text-gradient">Radar</span>
      </span>
    </span>
  );
}

export function Reveal({ children, delay = 0, y = 28, className, ...rest }: { children: ReactNode; delay?: number; y?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-900/5 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-sun">
      <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
      {children}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, sub, align = "left" }: { eyebrow: string; title: ReactNode; sub?: ReactNode; align?: "left" | "center" }) {
  return (
    <Reveal className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-lg leading-relaxed text-slate-600">{sub}</p>}
    </Reveal>
  );
}

export function SourceBadge({ source }: { source: "LIVE" | "ESTIMATED" | "COMMUNITY" }) {
  const styles = {
    LIVE: "bg-mint/15 text-mint border-mint/40",
    ESTIMATED: "bg-sun/10 text-sun border-sun/40",
    COMMUNITY: "bg-violet/20 text-violet border-violet/50",
  }[source];
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${styles}`}>
      {source === "LIVE" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />}
      {source}
    </span>
  );
}
