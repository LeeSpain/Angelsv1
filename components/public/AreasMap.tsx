import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BedDouble } from "lucide-react";
import { REGIONS } from "./PublicShell";

/**
 * "Where we care": a map of the south-east coast with one pin per area, and the areas as a plain
 * list beside it (no cards). Pin positions are real latitude and longitude, projected once.
 * Hovering or focusing a row lights its pin. Live areas are filled red; opening-soon areas are hollow.
 */

const LAND = "M15.5,409.4 Q25.8,405.5 50.0,380.7 Q74.3,355.9 98.0,342.1 Q121.8,328.4 168.2,327.1 Q214.7,325.8 240.5,325.8 Q266.3,325.8 295.2,320.6 Q324.1,315.4 338.1,321.9 Q352.0,328.4 366.9,310.1 Q381.9,291.9 385.5,282.8 Q389.2,273.6 402.1,256.6 Q415.0,239.6 428.9,229.1 Q442.8,218.7 459.4,216.8 Q475.9,214.8 491.4,212.2 Q506.8,209.5 505.2,195.2 Q503.7,180.8 505.8,172.3 Q507.9,163.8 514.6,150.1 Q521.3,136.4 524.9,126.6 Q528.5,116.8 546.5,103.8 Q564.6,90.7 573.4,84.2 Q582.2,77.6 592.0,71.7 Q601.8,65.8 595.6,58.6 Q589.4,51.5 576.0,43.0 Q562.6,34.5 555.9,22.8 L549.2,11.0 L700,0 L0,0 L0,409.4 Z";
const COAST = "M15.5,409.4 Q25.8,405.5 50.0,380.7 Q74.3,355.9 98.0,342.1 Q121.8,328.4 168.2,327.1 Q214.7,325.8 240.5,325.8 Q266.3,325.8 295.2,320.6 Q324.1,315.4 338.1,321.9 Q352.0,328.4 366.9,310.1 Q381.9,291.9 385.5,282.8 Q389.2,273.6 402.1,256.6 Q415.0,239.6 428.9,229.1 Q442.8,218.7 459.4,216.8 Q475.9,214.8 491.4,212.2 Q506.8,209.5 505.2,195.2 Q503.7,180.8 505.8,172.3 Q507.9,163.8 514.6,150.1 Q521.3,136.4 524.9,126.6 Q528.5,116.8 546.5,103.8 Q564.6,90.7 573.4,84.2 Q582.2,77.6 592.0,71.7 Q601.8,65.8 595.6,58.6 Q589.4,51.5 576.0,43.0 Q562.6,34.5 555.9,22.8 L549.2,11.0";

/** x, y inside the 640 x 440 map; label side so names never run off the edge. */
const PINS: Record<string, { x: number; y: number; label: Record<"en" | "es", string>; side: "l" | "r" }[]> = {
  almeria: [{ x: 324, y: 313, label: { en: "Almería", es: "Almería" }, side: "l" }, { x: 387, y: 274, label: { en: "Mojácar", es: "Mojácar" }, side: "r" }],
  murcia: [{ x: 461, y: 163, label: { en: "Murcia", es: "Murcia" }, side: "l" }, { x: 476, y: 214, label: { en: "Cartagena", es: "Cartagena" }, side: "r" }],
  alicante: [{ x: 528, y: 116, label: { en: "Alicante", es: "Alicante" }, side: "l" }, { x: 565, y: 91, label: { en: "Benidorm", es: "Benidorm" }, side: "r" }],
  "costa-del-sol": [{ x: 74, y: 356, label: { en: "Marbella", es: "Marbella" }, side: "r" }, { x: 122, y: 328, label: { en: "Málaga", es: "Málaga" }, side: "l" }],
  "costa-blanca-north": [{ x: 589, y: 52, label: { en: "Dénia", es: "Dénia" }, side: "l" }],
};

interface Copy { title: string; text: string; caringNow: string; soon: string; soonCta: string; mapLabel: string; sea: string; liveIn: string; liveInLink: string; }

export default function AreasMap({ c, language }: { c: Copy; language: "en" | "es" }) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-x-16 lg:gap-y-0">
      <div className="lg:self-end">
        <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.title}</h2>
        <p className="mt-3 max-w-lg text-lg leading-relaxed text-ink-soft">{c.text}</p>
      </div>
      <div className="order-3 lg:order-none lg:col-start-1 lg:row-start-2">
        <ul className="mt-2 flex flex-col lg:mt-8" onMouseLeave={() => setActive(null)}>
          {REGIONS.map((r) => {
            const live = r.status === "live";
            const row = (
              <>
                <span aria-hidden="true" className={`mt-1.5 h-3.5 w-3.5 flex-none rounded-full ${live ? "bg-red" : "border-2 border-dashed border-ink-mute"}`} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={`text-xl font-bold tracking-tight ${live ? "" : "text-ink-soft"}`}>{r.name}</span>
                  <span className="text-[15px] text-ink-soft">{r.towns}</span>
                </span>
                {live ? (
                  <span className="flex flex-none items-center gap-2 text-[13px] font-bold text-status-ok">
                    <span className="hidden sm:inline">{c.caringNow}</span>
                    <ArrowRight className="h-4 w-4 text-ink-mute transition-transform group-hover:translate-x-1" />
                  </span>
                ) : (
                  <span className="flex-none text-[13px] font-bold text-status-due">{c.soon}</span>
                )}
              </>
            );
            const cls = "group flex min-h-[64px] items-start gap-4 border-t border-line py-4 transition-colors hover:bg-page/60 focus-visible:bg-page/60";
            return (
              <li key={r.slug} onMouseEnter={() => setActive(r.slug)} onFocus={() => setActive(r.slug)} onBlur={() => setActive(null)}>
                {live ? (
                  <Link to={`/regions/${r.slug}`} className={cls}>{row}</Link>
                ) : (
                  <Link to="/get-prices" className={cls} aria-label={`${r.name}: ${c.soon}. ${c.soonCta}`}>{row}</Link>
                )}
              </li>
            );
          })}
          <li className="border-t border-line" aria-hidden="true" />
        </ul>
        <p className="mt-4 text-[15px] text-ink-soft">
          <Link to="/get-prices" className="font-semibold text-red-dark hover:text-red-deep">{c.soonCta}</Link>
        </p>
        <p className="mt-6 flex items-start gap-3 text-[16px] leading-relaxed text-ink">
          <span aria-hidden="true" className="mt-1 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-red-soft text-red-dark"><BedDouble className="h-3.5 w-3.5" /></span>
          <span>{c.liveIn}{" "}<Link to="/get-prices" className="font-bold text-red-dark hover:text-red-deep">{c.liveInLink}</Link></span>
        </p>
      </div>

      <figure className="relative order-2 overflow-hidden rounded-[28px] shadow-soft lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" style={{ background: "#EAF1F6" }}>
        <svg viewBox="0 0 700 440" role="img" aria-label={c.mapLabel} className="block h-auto w-full">
          <defs>
            <linearGradient id="landFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FBF6EF" />
              <stop offset="1" stopColor="#F4EADB" />
            </linearGradient>
          </defs>
          <path d={LAND} fill="url(#landFill)" />
          <path d={COAST} fill="none" stroke="#D9C9AE" strokeWidth="2.5" strokeLinejoin="round" />
          <text x="500" y="372" fontFamily="Inter, sans-serif" fontSize="15" fontStyle="italic" letterSpacing="3" fill="#8AA3B5">{c.sea.toUpperCase()}</text>
          {REGIONS.map((r) => {
            const live = r.status === "live";
            const on = active === r.slug;
            return (PINS[r.slug] || []).map((p, i) => (
              <g key={r.slug + i} className={i === 0 ? undefined : "max-sm:[&>circle]:hidden"} opacity={active && !on ? 0.35 : 1} style={{ transition: "opacity .2s" }}>
                {on && <circle cx={p.x} cy={p.y} r="17" fill="#E74C3C" opacity="0.18" />}
                <circle cx={p.x} cy={p.y} r={i === 0 ? 10 : 6} fill={live ? "#E74C3C" : "#FFFFFF"} stroke={live ? "#FFFFFF" : "#6B7280"} strokeWidth={live ? 3 : 2.5} strokeDasharray={live ? undefined : "3 3"} />
                <text
                  x={p.side === "r" ? p.x + 15 : p.x - 15}
                  y={p.y + 5}
                  textAnchor={p.side === "r" ? "start" : "end"}
                  fontFamily="Inter, sans-serif"
                  fontSize={i === 0 ? 22 : 15}
                  className={i === 0 ? undefined : "hidden sm:inline"}
                  fontWeight={i === 0 ? 800 : 600}
                  fill={live ? "#23262B" : "#6B7280"}
                  stroke="#FBF6EF"
                  strokeWidth="4"
                  paintOrder="stroke"
                >
                  {p.label[language]}
                </text>
              </g>
            ));
          })}
        </svg>
      </figure>
    </div>
  );
}
