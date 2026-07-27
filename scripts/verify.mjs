#!/usr/bin/env node
/**
 * Angels Nursing Care — Quality Gate (FULL-PROJECT loop)
 * Ten numbered checks over the entire repository. ALL must pass. 9/10 is a fail.
 * See docs/QUALITY-GATES.md for the contract.
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TOKENS, USED_PAIRS, PUBLIC_FILES, ratio, whiteAlphaOver, AA_NORMAL, AA_LARGE } from "./contrast.mjs";

const root = process.cwd();
const results = [];
const G = "\x1b[32m", R = "\x1b[31m", B = "\x1b[1m", X = "\x1b[0m", D = "\x1b[2m";

const SKIP_DIRS = new Set(["node_modules", "dist", ".git", ".vercel"]);
const TEXT_EXT = /\.(tsx?|jsx?|mjs|cjs|html|css|json|md|svg|prisma)$/;

function* walk(dir = ".") {
  for (const f of readdirSync(join(root, dir))) {
    if (SKIP_DIRS.has(f)) continue;
    const rel = dir === "." ? f : `${dir}/${f}`;
    const st = statSync(join(root, rel));
    if (st.isDirectory()) yield* walk(rel);
    else yield rel;
  }
}

function check(num, name, fn) {
  try {
    const detail = fn();
    results.push({ num, name, ok: true });
    console.log(`${G}✔ ${num}. ${name} — GREEN${X}${detail ? `${D} · ${detail}${X}` : ""}`);
  } catch (e) {
    results.push({ num, name, ok: false });
    console.log(`${R}✘ ${num}. ${name} — RED${X}\n   ${R}${e.message}${X}`);
  }
}

const read = (p) => readFileSync(join(root, p), "utf8");
const sh = (cmd) => execSync(cmd, { cwd: root, stdio: "pipe", encoding: "utf8" });

console.log(`\n${B}Angels Nursing Care — FULL-PROJECT verify loop (every check must be GREEN)${X}\n`);

/* 1 ── Clean dependencies, front and back */
check(1, "Clean dependencies (frontend/backend separation)", () => {
  const pkg = JSON.parse(read("package.json"));
  // Server-only packages, per CLAUDE.md. @google/genai is here because only
  // backend/src/services/geminiClient.ts imports it — the frontend's
  // services/geminiService.ts proxies to the backend over fetch instead.
  const banned = ["express", "cors", "fs", "path", "zod", "prisma", "@prisma/client", "bcrypt", "jsonwebtoken", "helmet", "dotenv", "@google/genai", "archiver", "express-rate-limit"];
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const found = banned.filter((b) => deps[b]);
  if (found.length) throw new Error(`Server-only packages in root package.json: ${found.join(", ")}`);
  if (existsSync(join(root, "backend/package.json"))) {
    const bpkg = JSON.parse(read("backend/package.json")); // must parse
    const bdeps = { ...bpkg.dependencies };
    if (bdeps["react"] || bdeps["react-dom"]) throw new Error("backend/package.json contains frontend packages");
  }
  const ts = JSON.parse(read("tsconfig.json"));
  if (!(ts.exclude || []).includes("backend")) throw new Error("tsconfig.json must exclude backend/");
  return "root and backend deps in their lanes";
});

/* 2 ── No AI-builder traces, anywhere */
check(2, "No AI-builder traces (Lovable / AI Studio / CDN scaffolding)", () => {
  const banned = [/lovable/i, /loveable/i, /gpt-engineer/i, /aistudiocdn/i, /ai\.studio/i, /bolt\.new/i, /v0\.dev/i, /cdn\.tailwindcss\.com/, /<script type="importmap"/];
  const offenders = [];
  for (const rel of walk()) {
    if (!TEXT_EXT.test(rel)) continue;
    if (rel === "scripts/verify.mjs" || rel === "docs/QUALITY-GATES.md" || rel === "package-lock.json") continue;
    const src = read(rel);
    for (const rx of banned) if (rx.test(src)) { offenders.push(`${rel} (${rx})`); break; }
  }
  if (existsSync(join(root, "metadata.json"))) offenders.push("metadata.json (AI Studio manifest)");
  if (offenders.length) throw new Error(`Traces found: ${offenders.slice(0, 5).join("; ")}`);
  if (!existsSync(join(root, "tailwind.config.js")) || !existsSync(join(root, "postcss.config.js"))) throw new Error("Build-time Tailwind config missing");
  return "repository is builder-clean";
});

/* 3 ── TypeScript */
check(3, "TypeScript typecheck (tsc --noEmit, full app)", () => {
  try { sh("npx tsc --noEmit"); }
  catch (e) {
    const lines = ((e.stdout || "") + (e.stderr || "")).trim().split("\n").filter(Boolean);
    throw new Error(`${lines.length} type error(s). First: ${lines[0] || "unknown"}`);
  }
  return "0 errors";
});

/* 4 ── Production build */
check(4, "Production build (vite build)", () => {
  try { sh("npx vite build"); }
  catch (e) {
    const out = (e.stdout || "") + (e.stderr || "");
    throw new Error(out.split("\n").filter((l) => l.toLowerCase().includes("error")).slice(0, 2).join(" | ") || "build failed");
  }
  return "dist/ built";
});

/* 5 ── Bundle budget */
check(5, "Bundle budget (entry chunk ≤ 460 KB, total ≤ 1.45 MB)", () => {
  const assets = join(root, "dist", "assets");
  if (!existsSync(assets)) throw new Error("dist/assets missing — build first");

  let total = 0;
  for (const f of readdirSync(assets)) if (f.endsWith(".js")) total += statSync(join(assets, f)).size;

  // The number that actually matters: what a visitor downloads before the
  // landing page is interactive. Everything behind /auth is lazy, so the entry
  // chunk must not quietly reabsorb the dashboard.
  const entryMatch = read("dist/index.html").match(/assets\/([\w.-]+\.js)/);
  if (!entryMatch) throw new Error("could not find the entry chunk in dist/index.html");
  const entry = statSync(join(assets, entryMatch[1])).size;

  const entryKb = entry / 1024;
  const totalMb = total / 1024 / 1024;
  // Budgets set just above the measured result of the code-splitting work
  // (entry 412 KB, total 1.22 MB) so a regression trips the loop.
  if (entryKb > 460) throw new Error(`entry chunk is ${entryKb.toFixed(0)} KB (budget 460 KB) — did a dashboard import leak into a public page?`);
  if (totalMb > 1.45) throw new Error(`total JS is ${totalMb.toFixed(2)} MB (budget 1.45 MB)`);
  return `entry ${entryKb.toFixed(0)} KB · total ${totalMb.toFixed(2)} MB across ${readdirSync(assets).filter((f) => f.endsWith(".js")).length} chunks`;
});

/* 6 ── Clean URLs, full repo */
check(6, "Clean URLs (BrowserRouter only, full-repo scan)", () => {
  if (!read("App.tsx").includes("BrowserRouter")) throw new Error("App.tsx does not use BrowserRouter");
  const offenders = [];
  for (const rel of walk()) {
    if (!/\.(tsx?|jsx?)$/.test(rel) || rel === "scripts/verify.mjs") continue;
    if (read(rel).includes("HashRouter")) offenders.push(rel);
  }
  if (offenders.length) throw new Error(`HashRouter found in: ${offenders.join(", ")}`);
  return "BrowserRouter everywhere";
});

/* 7 ── Routes resolve */
check(7, "Routes resolve (every page import in App.tsx exists)", () => {
  const app = read("App.tsx");
  // Must match BOTH static imports and lazy dynamic ones. When route-level code
  // splitting landed, 15 of 21 routes became `lazy(() => import('./pages/X'))`
  // and a `from`-only regex silently stopped checking them — the check went from
  // 21 routes to 6 while still reporting green.
  const imports = [
    ...[...app.matchAll(/from\s+['"]\.\/pages\/([\w-]+)['"]/g)].map((m) => m[1]),
    ...[...app.matchAll(/import\(\s*['"]\.\/pages\/([\w-]+)['"]\s*\)/g)].map((m) => m[1]),
  ];
  if (imports.length < 20)
    throw new Error(`only ${imports.length} page imports found in App.tsx — expected 20+; is the parser missing an import form?`);
  const missing = imports.filter((n) => !existsSync(join(root, "pages", `${n}.tsx`)) && !existsSync(join(root, "pages", `${n}.ts`)));
  if (missing.length) throw new Error(`Imported pages missing on disk: ${missing.join(", ")}`);

  // In-page anchors too: the nav and footer link to #services, #areas, #careers,
  // #contact and #standards. Renaming a section id would break them silently.
  const anchors = new Set();
  for (const rel of ["components/public/PublicShell.tsx", "pages/LandingPage.tsx"]) {
    const src = read(rel);
    for (const m of src.matchAll(/href="\/?#([a-z][a-z-]*)"/g)) anchors.add(m[1]);
    for (const m of src.matchAll(/anchor\("([a-z][a-z-]*)"\)/g)) anchors.add(m[1]);
  }
  const landingIds = new Set([...read("pages/LandingPage.tsx").matchAll(/id="([a-z][a-z-]*)"/g)].map((m) => m[1]));
  const brokenAnchors = [...anchors].filter((a) => !landingIds.has(a));
  if (brokenAnchors.length)
    throw new Error(`in-page anchors with no matching section id: ${brokenAnchors.map((a) => "#" + a).join(", ")}`);

  return `${imports.length} page routes + ${anchors.size} in-page anchors, all resolve`;
});

/* 8 ── Bilingual copy, deep */
check(8, "Bilingual EN/ES (copy objects + translations.ts key parity)", () => {
  // 8a: every copy/shellCopy/pageCopy object anywhere has en+es blocks
  const bad = [];
  let count = 0;
  for (const rel of walk()) {
    if (!rel.endsWith(".tsx")) continue;
    const src = read(rel);
    if (!/const\s+(copy|shellCopy|pageCopy)\s*=/.test(src)) continue;
    count++;
    if (!(/\ben:\s*{/.test(src) && /\bes:\s*{/.test(src))) bad.push(rel);
  }
  if (bad.length) throw new Error(`Missing en/es blocks in: ${bad.join(", ")}`);
  // 8b: config/translations.ts — en and es must expose IDENTICAL key sets
  const tmp = mkdtempSync(join(tmpdir(), "anc-tr-"));
  try {
    sh(`npx esbuild config/translations.ts --bundle --format=cjs --outfile=${join(tmp, "tr.cjs")} --log-level=silent`);
    const { translations } = createRequire(import.meta.url)(join(tmp, "tr.cjs"));
    const en = Object.keys(translations.en), es = Object.keys(translations.es);
    const miss = en.filter((k) => !translations.es[k]);
    const extra = es.filter((k) => !(k in translations.en));
    if (miss.length || extra.length)
      throw new Error(`translations.ts drift — missing in ES: ${miss.length} (e.g. ${miss.slice(0, 3).join(", ") || "—"}); extra in ES: ${extra.length}`);
    return `${count} copy objects + ${en.length} translation keys in perfect EN/ES parity`;
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

/* 9 ── Deploy config */
check(9, "Deploy config (SPA rewrite + favicon)", () => {
  const v = JSON.parse(read("vercel.json"));
  if (!(v.rewrites || []).some((r) => r.destination === "/index.html")) throw new Error("vercel.json has no SPA rewrite to /index.html");
  if (!existsSync(join(root, "public", "favicon.svg"))) throw new Error("public/favicon.svg missing");
  return "vercel.json + favicon present";
});

/* 10 ── Documentation */
check(10, "Documentation set (README, CLAUDE, CHANGELOG, docs/*)", () => {
  const required = ["README.md", "CLAUDE.md", "CHANGELOG.md", "docs/DESIGN-SYSTEM.md", "docs/ARCHITECTURE.md", "docs/ROADMAP.md", "docs/QUALITY-GATES.md"];
  const missing = required.filter((f) => !existsSync(join(root, f)) || statSync(join(root, f)).size < 300);
  if (missing.length) throw new Error(`Missing or too thin: ${missing.join(", ")}`);
  return `${required.length} docs present and substantial`;
});

/* 11 ── Colour contrast, WCAG 2.2 AA */
check(11, "Colour contrast (WCAG 2.2 AA, computed)", () => {
  const failures = [];
  for (const p of USED_PAIRS) {
    const r = ratio(TOKENS[p.fg], TOKENS[p.bg]);
    const need = p.large ? AA_LARGE : AA_NORMAL;
    if (r < need) failures.push(`${p.fg} on ${p.bg} ${r.toFixed(2)}:1 < ${need}`);
  }
  // Scan the public source for translucent white text on charcoal.
  const alphas = new Set();
  for (const rel of PUBLIC_FILES) {
    if (!existsSync(join(root, rel))) continue;
    for (const m of read(rel).matchAll(/text-white\/(\d{1,3})\b/g)) alphas.add(Number(m[1]));
  }
  for (const a of alphas) {
    const r = ratio(whiteAlphaOver(a / 100, TOKENS.char), TOKENS.char);
    if (r < AA_NORMAL) failures.push(`text-white/${a} on charcoal ${r.toFixed(2)}:1 < ${AA_NORMAL}`);
  }
  if (failures.length) throw new Error(`${failures.length} contrast failure(s): ${failures.slice(0, 3).join("; ")}`);
  return `${USED_PAIRS.length} token pairs + ${alphas.size} alpha levels all meet AA`;
});

/* 12 ── External asset discipline */
check(12, "External assets centralised (DNS-cutover safe)", () => {
  // Every WordPress hotlink must live in config/assets.ts, so the cutover from the
  // legacy WP host is a one-file change rather than a hunt through components.
  if (!existsSync(join(root, "config/assets.ts"))) throw new Error("config/assets.ts missing");
  const offenders = [];
  for (const rel of walk()) {
    if (!/\.(tsx?|jsx?)$/.test(rel)) continue;
    if (rel === "config/assets.ts" || rel.startsWith("scripts/")) continue;
    if (/angelsnursingcare\.com\/wp-content/.test(read(rel))) offenders.push(rel);
  }
  if (offenders.length)
    throw new Error(`Hotlinked WP asset outside config/assets.ts in: ${offenders.join(", ")}`);
  const src = read("config/assets.ts");
  const count = (src.match(/\$\{WP_UPLOADS\}/g) || []).length;
  if (count < 13) throw new Error(`config/assets.ts lists only ${count} WP assets — expected 13+`);
  return `${count} WP-hosted assets, all behind one swappable constant`;
});

/* 13 ── Accessibility structure */
check(13, "Accessibility structure (landmarks, skip link, reduced motion)", () => {
  const problems = [];

  // Every public page needs a <main id="main"> for the skip link to land on.
  const pages = ["LandingPage", "RegionPage", "RequestCare", "JoinTeam", "NotFound", "Privacy"];
  for (const p of pages) {
    const src = read(`pages/${p}.tsx`);
    if (!/<main\b/.test(src)) problems.push(`pages/${p}.tsx has no <main> landmark`);
    if (!/id="main"/.test(src)) problems.push(`pages/${p}.tsx <main> has no id="main"`);
  }

  // The skip link itself, in the shared shell.
  const shell = read("components/public/PublicShell.tsx");
  if (!/className="skip-link"/.test(shell)) problems.push("skip-to-content link missing from PublicShell");
  if (!/href="#main"/.test(shell)) problems.push("skip link does not target #main");

  // Reduced motion + visible focus ring.
  const css = read("index.css");
  if (!/prefers-reduced-motion/.test(css)) problems.push("index.css has no prefers-reduced-motion block");
  if (!/:focus-visible/.test(css)) problems.push("index.css defines no :focus-visible ring");
  if (!/\.skip-link/.test(css)) problems.push("index.css has no .skip-link styles");

  // The service dialog must be a real dialog.
  const landing = read("pages/LandingPage.tsx");
  for (const attr of ['role="dialog"', 'aria-modal="true"', "aria-labelledby"]) {
    if (!landing.includes(attr)) problems.push(`service modal missing ${attr}`);
  }
  if (!/e\.key === "Escape"/.test(landing)) problems.push("service modal has no Escape handler");

  if (problems.length) throw new Error(`${problems.length} issue(s): ${problems.slice(0, 3).join("; ")}`);
  return `${pages.length} pages with main landmarks, skip link, focus ring, reduced motion, dialog semantics`;
});

/* 14 ── SEO */
check(14, "SEO (per-route meta, sitemap, robots, structured data)", () => {
  const problems = [];

  // Every public page must mount <Seo> with bilingual title + description.
  const pages = ["LandingPage", "RegionPage", "RequestCare", "JoinTeam", "NotFound", "Privacy"];
  for (const p of pages) {
    const src = read(`pages/${p}.tsx`);
    if (!/<Seo\b/.test(src)) problems.push(`pages/${p}.tsx does not mount <Seo>`);
    if (p !== "RegionPage") {
      const en = (src.match(/seoTitle:/g) || []).length;
      if (en < 2) problems.push(`pages/${p}.tsx has ${en} seoTitle (needs EN + ES)`);
    }
  }

  // Generated artefacts must exist and cover every public route.
  for (const f of ["public/sitemap.xml", "public/robots.txt"]) {
    if (!existsSync(join(root, f))) problems.push(`${f} missing — run npm run sitemap`);
  }
  if (existsSync(join(root, "public/sitemap.xml"))) {
    const sm = read("public/sitemap.xml");
    const shell = read("components/public/PublicShell.tsx");
    const slugs = [...shell.matchAll(/slug:\s*"([a-z-]+)"/g)].map((m) => m[1]);
    for (const s of slugs) {
      if (!sm.includes(`/regions/${s}`)) problems.push(`sitemap.xml missing region /regions/${s}`);
    }
    for (const r of ["/appointment-request", "/careers/apply", "/privacy"]) {
      if (!sm.includes(r)) problems.push(`sitemap.xml missing ${r}`);
    }
    if (!/hreflang="es"/.test(sm)) problems.push("sitemap.xml has no hreflang alternates");
  }

  // Static head essentials for crawlers that do not run JS.
  const html = read("index.html");
  if (!/application\/ld\+json/.test(html)) problems.push("index.html has no JSON-LD block");
  if (!/rel="canonical"/.test(html)) problems.push("index.html has no canonical link");
  if (!/property="og:title"/.test(html)) problems.push("index.html has no Open Graph tags");
  // Guard against re-asserting unverified business facts in structured data.
  for (const bad of ["aggregateRating", "reviewCount", "ratingValue", "numberOfEmployees"]) {
    if (html.includes(bad)) problems.push(`index.html JSON-LD asserts unverified "${bad}"`);
  }

  if (problems.length) throw new Error(`${problems.length} issue(s): ${problems.slice(0, 3).join("; ")}`);
  return `${pages.length} pages with bilingual meta, sitemap + robots generated, JSON-LD present`;
});

/* 15 ── axe-core, in a real browser */
check(15, "Accessibility violations (axe-core, real browser, EN+ES)", () => {
  try {
    const out = sh("node scripts/check-a11y.mjs");
    const m = out.match(/across (\d+) route\/language combinations/);
    return `0 serious/critical across ${m ? m[1] : "?"} route/language combinations`;
  } catch (e) {
    const out = (e.stdout || "") + (e.stderr || "");
    const rules = [...out.matchAll(/^\s{2}\x1b\[1m(\S+)\x1b\[0m \[/gm)].map((r) => r[1]);
    const count = (out.match(/(\d+) serious\/critical violation/) || [])[1] || "?";
    throw new Error(`${count} serious/critical axe violation(s)${rules.length ? `: ${rules.slice(0, 4).join(", ")}` : ""}`);
  }
});

/* 16 ── The production CSP, actually loaded */
check(16, "Production headers + CSP (every route renders)", () => {
  try {
    const out = sh("node scripts/check-csp.mjs");
    const m = out.match(/All (\d+) routes render cleanly/);
    return `${m ? m[1] : "?"} routes render with the real vercel.json CSP applied`;
  } catch (e) {
    const out = (e.stdout || "") + (e.stderr || "");
    const failed = [...out.matchAll(/FAIL\x1b\[0m (\S+)/g)].map((r) => r[1]);
    throw new Error(`CSP/runtime failure on: ${failed.slice(0, 4).join(", ") || "unknown route"}`);
  }
});

/* 17 ── Responsive */
check(17, "Responsive (no horizontal overflow, 320–1920px)", () => {
  try {
    const out = sh("node scripts/check-responsive.mjs");
    const m = out.match(/(\d+) widths x (\d+) routes/);
    return m ? `${m[1]} widths x ${m[2]} routes, no overflow` : "no overflow at any width";
  } catch (e) {
    const out = (e.stdout || "") + (e.stderr || "");
    const hits = [...out.matchAll(/(\/\S*) @ (\d+)px/g)].map((r) => `${r[1]}@${r[2]}px`);
    throw new Error(`horizontal overflow on: ${hits.slice(0, 4).join(", ") || "unknown"}`);
  }
});

/* 18 ── Forms end to end */
check(18, "Forms submit and persist (contact, wizard x2, careers)", () => {
  try {
    const out = sh("node scripts/check-forms.mjs");
    const m = out.match(/All (\d+) form checks passed/);
    return `${m ? m[1] : "?"} submission paths verified against the api store`;
  } catch (e) {
    const out = (e.stdout || "") + (e.stderr || "");
    const failed = [...out.matchAll(/FAIL\x1b\[0m (.+?)\s{2,}/g)].map((r) => r[1].trim());
    throw new Error(`form failure: ${failed.slice(0, 3).join("; ") || "see npm run forms"}`);
  }
});

/* 19 ── Service catalogue consistency */
check(19, "Service catalogue consistent (landing vs regions)", () => {
  // A service promoted on the landing page but missing from the region pages
  // tells a family in that region we do not offer it. Night Care and
  // Independent Living had drifted exactly that way.
  const svc = read("config/services.ts");
  const ids = (svc.match(/^\s{2}"[a-z-]+",$/gm) || []).length;
  if (ids < 8) throw new Error(`config/services.ts lists ${ids} service ids — expected 8`);

  // Landing page: count entries in its services array (each has a benefits list).
  const landing = read("pages/LandingPage.tsx");
  const enBlock = landing.slice(landing.indexOf("  en: {"), landing.indexOf("  es: {"));
  const landingCount = (enBlock.match(/\n\s{8}benefits: \[/g) || []).length;
  if (landingCount !== ids)
    throw new Error(`landing page has ${landingCount} services but config/services.ts has ${ids}`);

  // Region page must read from the shared list, not hardcode its own.
  const region = read("pages/RegionPage.tsx");
  if (!/serviceNames\("en"\)/.test(region) || !/serviceNames\("es"\)/.test(region))
    throw new Error("RegionPage does not read from config/services.ts");
  if (/services: \["/.test(region)) throw new Error("RegionPage still hardcodes a service list");

  const icons = (region.match(/const serviceIcons = \[([^\]]+)\]/) || [])[1];
  const iconCount = icons ? icons.split(",").length : 0;
  if (iconCount !== ids) throw new Error(`RegionPage has ${iconCount} service icons for ${ids} services`);

  return `${ids} services, landing and regions in step, ${iconCount} icons`;
});

/* 20 ── Single source for contact details */
check(20, "Contact details come only from the BRAND constant", () => {
  // A phone number retyped into page copy goes stale the day Lee changes it —
  // and the worst place for that is the assessment success screen, which tells
  // an urgent caller which number to ring.
  // Scoped to ANGELS' OWN details. The dashboard mock data contains fictional
  // client, staff and supplier numbers, which are unrelated to the BRAND
  // constant and correctly live in services/mockData.ts.
  const offenders = [];
  const ANGELS = [
    { rx: /\+34\s?711\s?080\s?462|tel:\+34711080462/, what: "phone1" },
    { rx: /\+34\s?850\s?993\s?849|tel:\+34850993849/, what: "phone2" },
    { rx: /info@angelsnursingcare\.com/, what: "email" },
  ];
  for (const rel of walk()) {
    if (!/\.(tsx?|jsx?)$/.test(rel)) continue;
    if (rel === "components/public/PublicShell.tsx" || rel.startsWith("scripts/") || rel.startsWith("backend/")) continue;
    const src = read(rel);
    for (const a of ANGELS) if (a.rx.test(src)) offenders.push(`${rel} (${a.what})`);
  }
  if (offenders.length)
    throw new Error(`contact details hardcoded outside BRAND in: ${offenders.slice(0, 4).join(", ")}`);
  return "phones and email defined once, in BRAND";
});

/* 21 ── Design-system conformance */
check(21, "Design-system conformance (no undocumented colours)", () => {
  // docs/DESIGN-SYSTEM.md is LOCKED. Every colour in a public file must be a
  // Tailwind brand token, or one of the few literals documented there.
  const ALLOWED_HEX = new Set([
    "#E74C3C", // accent-color on checkboxes needs a literal
    "#FFF4D6", "#7A5A00", "#FFFBF0", "#6B5310", "#F2D98B", // §1b editorial caution
  ]);
  const OFF_PALETTE = /\b(?:text|bg|border|ring|from|via|to)-(?:slate|gray|zinc|neutral|stone|blue|green|amber|yellow|indigo|violet|purple|fuchsia|pink|rose|emerald|teal|cyan|sky|lime|orange)-\d{2,3}\b/;

  const problems = [];
  for (const rel of PUBLIC_FILES.concat(["pages/Privacy.tsx"])) {
    if (!existsSync(join(root, rel))) continue;
    const src = read(rel);
    for (const m of src.matchAll(/#[0-9A-Fa-f]{6}\b/g)) {
      if (!ALLOWED_HEX.has(m[0].toUpperCase())) problems.push(`${rel}: undocumented hex ${m[0]}`);
    }
    const off = src.match(OFF_PALETTE);
    if (off) problems.push(`${rel}: off-palette utility ${off[0]}`);
  }
  if (problems.length) throw new Error(`${problems.length}: ${problems.slice(0, 3).join("; ")}`);
  return `${PUBLIC_FILES.length + 1} public files use brand tokens only`;
});

/* 22 ── Spanish register consistency */
check(22, "Spanish addresses the reader as tú throughout", () => {
  // The site settles on tú (25 "tu" + 7 "tus" + tú verb forms across nav, hero,
  // forms and wizard). The frontend-parity batch brought in usted-form service
  // copy, so the same page addressed the reader two ways.
  //
  // Deliberately a narrow denylist of unambiguous READER-addressing phrases, not
  // a blanket /\bsu\b/ scan: third-person "su" is correct Spanish and appears
  // legitimately in the testimonials ("su enfermera") and in coordinators'
  // "su zona".
  const BANNED = [
    "con su médico", "con su cirujano", "sus seres queridos", "a su ser querido",
    "con su ser querido", "durante sus vacaciones", "apoyarle", "su estancia",
  ];
  const offenders = [];
  for (const rel of PUBLIC_FILES.concat(["pages/Privacy.tsx"])) {
    if (!existsSync(join(root, rel))) continue;
    const src = read(rel);
    for (const b of BANNED) if (src.includes(b)) offenders.push(`${rel}: "${b}"`);
  }
  if (offenders.length)
    throw new Error(`usted-form copy mixed with tú: ${offenders.slice(0, 3).join("; ")}`);
  return "one consistent register across all Spanish copy";
});

/* 23 ── Docs must not hardcode a check count */
check(23, "Docs don't hardcode a stale check count", () => {
  // README, CLAUDE.md and ARCHITECTURE all said "ten checks" / "10/10" long
  // after the loop had grown. A frozen number in a doc is a lie with a
  // timestamp, so the docs now describe the rule and the scoreboard carries
  // the number.
  const STALE = /\b(10\/10|9\/10|rule of ten|ten checks|ten numbered checks|10-check|all 10 checks)\b/i;
  const offenders = [];
  for (const f of ["README.md", "CLAUDE.md", "docs/ARCHITECTURE.md", "docs/QUALITY-GATES.md", "docs/ROADMAP.md"]) {
    if (!existsSync(join(root, f))) continue;
    const m = read(f).match(STALE);
    if (m) offenders.push(`${f}: "${m[0]}"`);
  }
  if (offenders.length) throw new Error(`stale check count in ${offenders.join(", ")}`);
  return "docs describe the rule, the scoreboard carries the number";
});

/* 24 ── The gate table documents the gates */
check(24, "QUALITY-GATES.md documents every check", () => {
  // docs/QUALITY-GATES.md is the reference anyone reaches for when a check goes
  // red. It had drifted to 11 rows while the script ran 23 checks, so half the
  // loop was undocumented.
  const self = read("scripts/verify.mjs");
  const nums = [...self.matchAll(/^check\((\d+),/gm)].map((m) => Number(m[1]));
  const doc = read("docs/QUALITY-GATES.md");
  const rows = [...doc.matchAll(/^\|\s*(\d+)\s*\|/gm)].map((m) => Number(m[1]));

  const undocumented = nums.filter((n) => !rows.includes(n));
  const phantom = rows.filter((n) => !nums.includes(n));
  if (undocumented.length) throw new Error(`checks with no row in QUALITY-GATES.md: ${undocumented.join(", ")}`);
  if (phantom.length) throw new Error(`QUALITY-GATES.md documents checks that do not exist: ${phantom.join(", ")}`);
  return `${nums.length} checks, ${rows.length} documented rows, in step`;
});

/* ── Scoreboard ── */
const TOTAL = results.length;
const green = results.filter((r) => r.ok).length;
console.log("\n" + "─".repeat(56));
console.log(results.map((r) => (r.ok ? `${G}${r.num}✔${X}` : `${R}${r.num}✘${X}`)).join(" "));
if (green === TOTAL) {
  console.log(`${B}${G}\n  ${green}/${TOTAL} GREEN — PASS. Ship it.\n${X}`);
  process.exit(0);
} else {
  console.log(`${B}${R}\n  ${green}/${TOTAL} — FAIL. Fix the red checks and run the loop again.\n${X}`);
  process.exit(1);
}
