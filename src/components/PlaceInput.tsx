import { Crosshair, Loader2, MapPin, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, newSession, type Place, type Prediction } from "../lib/api";

interface Props {
  label: string;
  placeholder: string;
  value: Place | null;
  onChange: (p: Place | null) => void;
  near?: { lat: number; lng: number };
  allowCurrent?: boolean;
  tone: "pickup" | "drop";
}

export default function PlaceInput({ label, placeholder, value, onChange, near, allowCurrent, tone }: Props) {
  const [text, setText] = useState(value?.name ?? "");
  const [items, setItems] = useState<Prediction[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const session = useRef(newSession());
  const box = useRef<HTMLDivElement>(null);

  const typing = useRef(false);
  useEffect(() => {
    if (value) setText(value.name);
    else if (!typing.current) setText("");
    typing.current = false;
  }, [value]);

  useEffect(() => {
    const q = text.trim();
    if (!open || q.length < 2 || (value && q === value.name)) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setBusy(true);
      setErr(null);
      try {
        const r = await api.autocomplete(q, session.current, near, ctrl.signal);
        setItems(r.predictions);
        setActive(-1);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setErr((e as Error).message);
      } finally {
        setBusy(false);
      }
    }, 220);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [text, open, near, value]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const choose = async (p: Prediction) => {
    setOpen(false);
    setBusy(true);
    setText(p.main);
    try {
      const place = await api.details(p.placeId, session.current);
      onChange({ ...place, placeId: p.placeId, name: p.main, address: place.address || p.description });
      session.current = newSession();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const useCurrent = () => {
    if (!navigator.geolocation) return setErr("Location is not available in this browser");
    setBusy(true);
    setErr(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const p = await api.reverse(pos.coords.latitude, pos.coords.longitude);
          onChange({ ...p, name: `Current location · ${p.name}` });
        } catch (e) {
          setErr((e as Error).message);
        } finally {
          setBusy(false);
        }
      },
      (e) => { setBusy(false); setErr(e.code === 1 ? "Location permission denied. Type your pickup instead." : "Could not get your location"); },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  const dot = tone === "pickup" ? "bg-emerald-500" : "bg-pink-500";

  return (
    <div ref={box} className="relative">
      <div className="flex items-center gap-3 surface rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm focus-within:border-violet focus-within:ring-2 focus-within:ring-violet/15">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} />
        <div className="min-w-0 flex-1">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</label>
          <input
            value={text}
            onChange={(e) => { setText(e.target.value); setOpen(true); if (value) { typing.current = true; onChange(null); } }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === "Enter" && active >= 0 && items[active]) { e.preventDefault(); choose(items[active]); }
              if (e.key === "Escape") setOpen(false);
            }}
            placeholder={placeholder}
            className="w-full bg-transparent text-[15px] font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
            autoComplete="off"
            aria-label={label}
          />
          {value && <p className="truncate text-xs text-slate-500">{value.address}</p>}
        </div>
        {busy && <Loader2 size={16} className="animate-spin text-slate-400" />}
        {value && !busy && (
          <button onClick={() => { onChange(null); setText(""); }} className="rounded-full p-1 text-slate-400 hover:bg-slate-900/5" aria-label={`Clear ${label}`}><X size={14} /></button>
        )}
        {allowCurrent && !value && (
          <button onClick={useCurrent} title="Use my current location" className="inline-flex items-center gap-1 rounded-lg bg-slate-900/5 px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-900/10">
            <Crosshair size={14} /> <span className="hidden sm:inline">Current</span>
          </button>
        )}
      </div>
      {err && <p className="mt-1 text-xs text-rose">{err}</p>}
      {open && items.length > 0 && (
        <ul className="absolute z-40 mt-2 max-h-80 w-full overflow-auto surface rounded-xl border border-slate-200 bg-white py-1 shadow-xl dropdown">
          {items.map((p, i) => (
            <li key={p.placeId}>
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => choose(p)}
                className={`flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-slate-900/5 ${i === active ? "bg-slate-900/5" : ""}`}>
                <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">{p.main}</span>
                  <span className="block truncate text-xs text-slate-500">{p.secondary}</span>
                </span>
              </button>
            </li>
          ))}
          <li className="px-4 pb-1 pt-2 text-right text-[10px] text-slate-400">Powered by Google</li>
        </ul>
      )}
    </div>
  );
}
