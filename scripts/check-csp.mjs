#!/usr/bin/env node
/**
 * Serves dist/ with the EXACT headers from vercel.json (including the SPA
 * rewrite) and drives every public route in a real browser, failing on any CSP
 * violation, console error, or failed request.
 *
 * The point: a Content-Security-Policy that has never been loaded in a browser
 * is a guess. This turns it into a test.
 *
 * Usage: node scripts/check-csp.mjs [--browser=chromium|firefox|webkit]
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const root = process.cwd();
const dist = join(root, "dist");
const G = "\x1b[32m", R = "\x1b[31m", X = "\x1b[0m", B = "\x1b[1m", D = "\x1b[2m";

if (!existsSync(dist)) {
  console.error("dist/ missing — run `npm run build` first");
  process.exit(1);
}

const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));

/** Headers vercel.json would apply to a given path. */
function headersFor(pathname) {
  const out = {};
  for (const rule of vercel.headers || []) {
    const re = new RegExp("^" + rule.source.replace(/\/\((\.\*)\)/, "/(.*)") + "$");
    if (re.test(pathname)) for (const h of rule.headers) out[h.key] = h.value;
  }
  return out;
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
};

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  let file = join(dist, url.pathname);
  // SPA rewrite, matching vercel.json
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(dist, "index.html");
  const headers = headersFor(url.pathname);
  headers["Content-Type"] = MIME[extname(file)] || "application/octet-stream";
  res.writeHead(200, headers);
  res.end(readFileSync(file));
});

const ROUTES = [
  "/",
  "/appointment-request",
  "/careers/apply",
  "/privacy",
  "/regions/costa-del-sol",
  "/regions/costa-blanca",
  "/regions/costa-almeria",
  "/regions/costa-calida",
  "/auth",
  "/this-route-does-not-exist",
];

const browserName = (process.argv.find((a) => a.startsWith("--browser=")) || "--browser=chromium").split("=")[1];

const port = await new Promise((resolve) => {
  server.listen(0, () => resolve(server.address().port));
});
const base = `http://127.0.0.1:${port}`;

const pw = await import("playwright");

/* The image ships a preinstalled Chromium that may not match the Playwright
   build number. Prefer it over downloading (PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD is
   set in this environment), falling back to Playwright's own resolution. */
const PREINSTALLED = "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
const launchOpts =
  browserName === "chromium" && existsSync(PREINSTALLED) ? { executablePath: PREINSTALLED } : {};
const browser = await pw[browserName].launch(launchOpts);
const failures = [];

console.log(`\n${B}CSP + runtime check — ${browserName}, headers live from vercel.json${X}\n`);

for (const route of ROUTES) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const problems = [];

  page.on("console", (m) => {
    const t = m.text();
    if (m.type() !== "error") return;
    // A blocked external image is expected in this sandbox (no egress) and is
    // not a CSP failure — the CSP explicitly allows those hosts.
    if (/ERR_(NAME_NOT_RESOLVED|CONNECTION|INTERNET|PROXY|TIMED_OUT|EMPTY_RESPONSE)/.test(t)) return;
    if (/Failed to load resource/i.test(t) && !/Content Security Policy/i.test(t)) return;
    problems.push(`console: ${t.slice(0, 160)}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${String(e).slice(0, 160)}`));

  await page.goto(base + route, { waitUntil: "networkidle", timeout: 30000 }).catch((e) => {
    problems.push(`navigation: ${String(e).slice(0, 120)}`);
  });

  // Did the app actually render? A CSP that blocks the bundle yields an empty root.
  const rendered = await page.evaluate(() => {
    const r = document.getElementById("root");
    return { children: r ? r.children.length : 0, title: document.title, h1: document.querySelector("h1")?.textContent?.slice(0, 60) ?? null };
  });
  if (!rendered.children) problems.push("#root is empty — the app did not mount (CSP blocking the bundle?)");
  if (!rendered.title) problems.push("document has no title");

  const cspViolations = problems.filter((p) => /Content Security Policy/i.test(p));
  const ok = problems.length === 0;
  console.log(
    `${ok ? `${G}PASS${X}` : `${R}FAIL${X}`} ${route.padEnd(30)} ${D}${rendered.h1 ? `h1="${rendered.h1}"` : ""}${X}`
  );
  for (const p of problems) console.log(`     ${R}${p}${X}`);
  if (!ok) failures.push({ route, problems, cspViolations });

  await ctx.close();
}

await browser.close();
server.close();

if (failures.length) {
  console.log(`\n${B}${R}${failures.length}/${ROUTES.length} route(s) failed${X}\n`);
  process.exit(1);
}
console.log(`\n${B}${G}All ${ROUTES.length} routes render cleanly with the production CSP applied.${X}\n`);
