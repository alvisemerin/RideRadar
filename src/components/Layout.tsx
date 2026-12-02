import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Moon, Sun, X, ShieldCheck } from "lucide-react";
import { Logo } from "./ui";

const NAV = [
  { href: "/compare", label: "Compare" },
  { href: "/features", label: "Features" },
  { href: "/cities", label: "Cities" },
  { href: "/garage", label: "3D Showroom" },
  { href: "/privacy", label: "Privacy" },
];

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("rr-theme", next ? "dark" : "light"); } catch { /* ignore */ }
  };
  return (
    <button onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"}
      className="grid h-9 w-9 place-items-center rounded-full bg-slate-900/10 transition hover:bg-slate-900/20">
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function Navbar() {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [loc]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "py-2" : "py-4"}`}>
      <div className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all md:px-5 ${scrolled ? "glass mx-3 shadow-2xl shadow-black/30 md:mx-auto" : ""}`}>
        <Link href="/" aria-label="RideRadar home"><Logo /></Link>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${loc === n.href ? "bg-slate-900/10 text-slate-900" : "text-slate-600 hover:bg-slate-900/10 hover:text-slate-900"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-mint"><ShieldCheck size={14} /> No login</span>
          <Link href="/compare" className="bg-sunset rounded-xl px-4 py-2 text-sm font-bold text-slate-900 shadow-lg shadow-rose/30 transition hover:scale-[1.03]">
            Find cheapest ride
          </Link>
        </div>
        <div className="flex items-center gap-2 md:hidden"><ThemeToggle />
        <button className="rounded-lg p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button></div>
      </div>
      {open && (
        <div className="glass mx-3 mt-2 rounded-2xl p-3 md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-xl px-4 py-3 font-semibold text-slate-600 hover:bg-slate-900/10">{n.label}</Link>
          ))}
          <Link href="/compare" className="bg-sunset mt-2 block rounded-xl px-4 py-3 text-center font-bold">Find cheapest ride</Link>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-slate-200 bg-white/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
            One search, every ride app's price, all over India. No login. No tracking profile. Your trip searches are not sold.
          </p>
          <p className="mt-4 text-xs text-slate-400">
            Fares are calculated from government-notified rates with sources. Ride apps set their own prices; the final price is always shown in the app. Maps data © Google.
          </p>
        </div>
        <FooterCol title="Product" links={[["/compare", "Compare fares"], ["/features", "Features"], ["/garage", "3D showroom"]]} />
        <FooterCol title="India" links={[["/cities", "Fare rules by region"], ["/compare", "Show-to-driver card"], ["/privacy#data", "Data sources"]]} />
        <FooterCol title="Trust" links={[["/privacy", "Privacy promise"], ["/privacy#data", "Where prices come from"], ["/privacy#roadmap", "Roadmap"]]} />
      </div>
      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 RideRadar. Brand names belong to their owners and are used only to identify services.
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-sun">{title}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map(([h, l]) => (
          <li key={l}><Link href={h} className="text-sm text-slate-500 hover:text-slate-900">{l}</Link></li>
        ))}
      </ul>
    </div>
  );
}
