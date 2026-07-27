#!/usr/bin/env node
/**
 * Angels Nursing Care — WCAG 2.2 contrast calculator.
 * Pure maths, no browser. Used by the audit and by verify check 11.
 * Exports TOKENS + ratio() so scripts/verify.mjs can gate on it.
 */

export const TOKENS = {
  white: "#FFFFFF",
  page: "#F7F8F9",
  "red": "#E74C3C",
  "red-dark": "#C93B2C",
  "red-deep": "#A32E22",
  "red-soft": "#FDEDEA",
  "red-tint": "#F9D8D2",
  char: "#23262B",
  "char-2": "#2C3036",
  ink: "#1B1D21",
  "ink-soft": "#4A4F56",
  "ink-mute": "#6B7076",
  greylt: "#9AA0A6",
  line: "#E6E8EA",
  "gold-star": "#F5B84F",
};

const srgb = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

export function luminance(hex) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
}

export function ratio(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** Composite a translucent white (e.g. white/70) over an opaque background. */
export function whiteAlphaOver(alpha, bgHex) {
  const h = bgHex.replace("#", "");
  const mix = (i) => {
    const bgc = parseInt(h.slice(i, i + 2), 16);
    return Math.round(255 * alpha + bgc * (1 - alpha));
  };
  const to2 = (n) => n.toString(16).padStart(2, "0");
  return `#${to2(mix(0))}${to2(mix(2))}${to2(mix(4))}`.toUpperCase();
}

/* AA thresholds: 4.5 normal text, 3.0 large text (>=24px, or >=18.66px bold)
   and non-text UI components / graphical objects. */
export const AA_NORMAL = 4.5;
export const AA_LARGE = 3.0;

/* Pairs that actually appear in the public site, with the size class each is
   used at. `large` marks pairs only ever used at large-text or non-text sizes. */
export const USED_PAIRS = [
  /* Normal-size text — must clear 4.5:1 */
  { fg: "red-dark", bg: "white", where: "red links + normal-size red text", large: false },
  { fg: "red-deep", bg: "white", where: "form error text", large: false },
  { fg: "red-deep", bg: "red-soft", where: "eyebrow pills, selected chips", large: false },
  { fg: "ink", bg: "white", where: "body copy", large: false },
  { fg: "ink-soft", bg: "white", where: "secondary copy", large: false },
  { fg: "ink-mute", bg: "white", where: "tertiary copy, captions", large: false },
  { fg: "ink-mute", bg: "page", where: "tertiary copy on page grey", large: false },
  { fg: "white", bg: "red-dark", where: "primary button label", large: false },
  { fg: "white", bg: "red-deep", where: "primary button label, hover", large: false },
  { fg: "white", bg: "char", where: "footer + dark section copy", large: false },
  { fg: "red-tint", bg: "char", where: "footer headings, dark-bg red text", large: false },

  /* Brand red at large-text / non-text sizes only — 3:1 bar.
     #E74C3C is 3.82:1 on white: valid for >=24px (or >=18.66px bold),
     icons, and graphical objects. Never for normal-size text. */
  { fg: "red", bg: "white", where: "Fraunces accent words (36-48px), 24px stats, icons", large: true },
  { fg: "red", bg: "char", where: "footer contact icons", large: true },
  { fg: "red", bg: "red-soft", where: "icons inside soft-red chips", large: true },
];

function fmt(n) {
  return n.toFixed(2).padStart(5);
}

/* Files whose colour usage this audit governs (the public site). */
export const PUBLIC_FILES = [
  "pages/LandingPage.tsx",
  "pages/RegionPage.tsx",
  "pages/RequestCare.tsx",
  "pages/JoinTeam.tsx",
  "pages/NotFound.tsx",
  "pages/Login.tsx",
  "components/public/PublicShell.tsx",
];

/**
 * Full contrast audit. Returns { pairs, alphas, failures }.
 * `alphas` is scanned out of the source so a newly-introduced faint
 * `text-white/NN` on charcoal is caught rather than silently shipped.
 */
export async function auditContrast(root = process.cwd()) {
  const { readFileSync, existsSync } = await import("node:fs");
  const { join } = await import("node:path");
  const failures = [];

  const pairs = USED_PAIRS.map((p) => {
    const r = ratio(TOKENS[p.fg], TOKENS[p.bg]);
    const need = p.large ? AA_LARGE : AA_NORMAL;
    const ok = r >= need;
    if (!ok) failures.push(`${p.fg} on ${p.bg} = ${r.toFixed(2)}:1 (needs ${need})`);
    return { ...p, ratio: r, need, ok };
  });

  const found = new Set();
  for (const rel of PUBLIC_FILES) {
    if (!existsSync(join(root, rel))) continue;
    const src = readFileSync(join(root, rel), "utf8");
    for (const m of src.matchAll(/text-white\/(\d{1,3})\b/g)) found.add(Number(m[1]));
  }
  const alphas = [...found].sort((a, b) => a - b).map((a) => {
    const hex = whiteAlphaOver(a / 100, TOKENS.char);
    const r = ratio(hex, TOKENS.char);
    const ok = r >= AA_NORMAL;
    if (!ok) failures.push(`text-white/${a} on charcoal = ${r.toFixed(2)}:1 (needs ${AA_NORMAL})`);
    return { alpha: a, hex, ratio: r, ok };
  });

  return { pairs, alphas, failures };
}

/* CLI mode */
if (import.meta.url === `file://${process.argv[1]}`) {
  const G = "\x1b[32m", R = "\x1b[31m", Y = "\x1b[33m", X = "\x1b[0m", B = "\x1b[1m";
  console.log(`\n${B}WCAG 2.2 contrast — Pure Angels tokens${X}\n`);
  const { pairs, alphas, failures } = await auditContrast();
  for (const p of pairs) {
    const tag = p.ok ? `${G}PASS${X}` : `${R}FAIL${X}`;
    const lg = !p.ok && p.ratio >= AA_LARGE ? `${Y}(ok at large only)${X}` : "";
    console.log(`${tag} ${fmt(p.ratio)}:1  need ${p.need.toFixed(1)}  ${p.fg} on ${p.bg}  — ${p.where} ${lg}`);
  }
  console.log(`\n${B}Translucent white over charcoal (scanned from source)${X}`);
  for (const a of alphas) {
    console.log(`${a.ok ? `${G}PASS${X}` : `${R}FAIL${X}`} ${fmt(a.ratio)}:1  text-white/${a.alpha} → ${a.hex} on char`);
  }
  console.log(`\n${failures.length === 0 ? `${G}0 failures${X}` : `${R}${failures.length} failing pair(s)${X}`}\n`);
  process.exit(failures.length ? 1 : 0);
}
