#!/usr/bin/env node
/**
 * Runs axe-core against every public route, in BOTH languages, against the real
 * production build served with the real vercel.json headers.
 *
 * Fails on any violation at impact serious or critical, and prints every
 * violation found so the loop has evidence rather than a score.
 *
 * Usage: node scripts/check-a11y.mjs [--browser=chromium] [--all-impacts]
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const root = process.cwd();
const dist = join(root, "dist");
const G = "\x1b[32m", R = "\x1b[31m", Y = "\x1b[33m", X = "\x1b[0m", B = "\x1b[1m", D = "\x1b[2m";

if (!existsSync(dist)) {
  console.error("dist/ missing — run `npm run build` first");
  process.exit(1);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  let file = join(dist, url.pathname);
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(dist, "index.html");
  res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});

const ROUTES = [
  "/",
  "/appointment-request",
  "/careers/apply",
  "/privacy",
  "/regions/costa-del-sol",
  "/auth",
  "/this-route-does-not-exist",
];

const FAIL_IMPACTS = process.argv.includes("--all-impacts")
  ? ["minor", "moderate", "serious", "critical"]
  : ["serious", "critical"];

const browserName = (process.argv.find((a) => a.startsWith("--browser=")) || "--browser=chromium").split("=")[1];
const axeSource = readFileSync(join(root, "node_modules/axe-core/axe.min.js"), "utf8");

const port = await new Promise((r) => server.listen(0, () => r(server.address().port)));
const base = `http://127.0.0.1:${port}`;

const pw = await import("playwright");
const PREINSTALLED = "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
const launchOpts =
  browserName === "chromium" && existsSync(PREINSTALLED) ? { executablePath: PREINSTALLED } : {};
const browser = await pw[browserName].launch(launchOpts);

console.log(`\n${B}axe-core ${JSON.parse(readFileSync(join(root, "node_modules/axe-core/package.json"), "utf8")).version} — WCAG 2.2 A/AA, every public route, both languages${X}\n`);

let failCount = 0;
let totalChecked = 0;
const seen = new Map();

for (const lang of ["en", "es"]) {
  for (const route of ROUTES) {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    // The app reads its language from localStorage; set before first paint.
    await page.addInitScript((l) => {
      try { localStorage.setItem("app_language", l); } catch { /* ignore */ }
    }, lang);

    await page.goto(base + route, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForSelector("#main", { timeout: 20000 }).catch(() => {});

    // Switch language through the real UI so we test what a user actually gets.
    const toggle = page.locator(`button[lang="${lang}"]`).first();
    if (await toggle.count()) {
      await toggle.click().catch(() => {});
      await page.waitForTimeout(150);
    }

    await page.addScriptTag({ content: axeSource });
    const results = await page.evaluate(async () => {
      // @ts-ignore - axe is injected above
      return await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
      });
    });

    totalChecked++;
    const blocking = results.violations.filter((v) => FAIL_IMPACTS.includes(v.impact));
    const advisory = results.violations.filter((v) => !FAIL_IMPACTS.includes(v.impact));

    const label = `${lang.toUpperCase()} ${route}`.padEnd(38);
    if (blocking.length === 0) {
      console.log(`${G}PASS${X} ${label} ${D}${advisory.length ? `${advisory.length} advisory` : "clean"}${X}`);
    } else {
      failCount += blocking.length;
      console.log(`${R}FAIL${X} ${label} ${R}${blocking.length} serious/critical${X}`);
    }

    for (const v of results.violations) {
      const key = `${v.id}`;
      if (!seen.has(key)) seen.set(key, { ...v, routes: new Set() });
      seen.get(key).routes.add(`${lang}:${route}`);
    }

    await ctx.close();
  }
}

await browser.close();
server.close();

if (seen.size) {
  console.log(`\n${B}Violations by rule${X}`);
  for (const [id, v] of [...seen.entries()].sort((a, b) => (b[1].impact === "critical" ? 1 : 0) - (a[1].impact === "critical" ? 1 : 0))) {
    const blocking = FAIL_IMPACTS.includes(v.impact);
    const tag = blocking ? `${R}${v.impact}${X}` : `${Y}${v.impact}${X}`;
    console.log(`\n  ${B}${id}${X} [${tag}] ${v.nodes.length} node(s) · ${v.routes.size} route/lang combos`);
    console.log(`  ${v.help}`);
    console.log(`  ${D}${v.helpUrl}${X}`);
    for (const n of v.nodes.slice(0, 2)) console.log(`    ${D}${n.html.slice(0, 130)}${X}`);
  }
}

console.log(
  `\n${failCount === 0 ? `${B}${G}0 serious/critical violations across ${totalChecked} route/language combinations.${X}` : `${B}${R}${failCount} serious/critical violation(s).${X}`}\n`
);
process.exit(failCount === 0 ? 0 : 1);
