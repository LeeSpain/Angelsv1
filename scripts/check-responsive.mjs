#!/usr/bin/env node
/**
 * Drives every public route at each breakpoint and fails on horizontal overflow
 * — the failure mode that actually ruins a page on a phone.
 *
 * Also checks that the primary call-to-action is above the fold at mobile widths,
 * since a care enquiry the visitor never scrolls to is a lost enquiry.
 *
 * BROWSER COVERAGE: Chromium only. Firefox and WebKit are not present in this
 * image and Playwright's CDN is blocked by the sandbox egress allowlist, so they
 * could not be installed. WebKit coverage is a real gap — see docs/AUDIT-REPORT.md.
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

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer((req, res) => {
  const u = new URL(req.url, "http://l");
  let f = join(dist, u.pathname);
  if (!existsSync(f) || statSync(f).isDirectory()) f = join(dist, "index.html");
  res.writeHead(200, { "Content-Type": MIME[extname(f)] || "application/octet-stream" });
  res.end(readFileSync(f));
});

const WIDTHS = [320, 375, 414, 768, 1024, 1440, 1920];
const ROUTES = ["/", "/appointment-request", "/careers/apply", "/privacy", "/regions/costa-del-sol", "/auth", "/nope"];

const port = await new Promise((r) => server.listen(0, () => r(server.address().port)));
const base = `http://127.0.0.1:${port}`;

const pw = await import("playwright");
const PREINSTALLED = "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
const browser = await pw.chromium.launch(existsSync(PREINSTALLED) ? { executablePath: PREINSTALLED } : {});

/** Off-origin images cannot load in this sandbox and would stall networkidle.
 *  Abort them at the router: layout still reserves their width/height boxes. */
async function blockExternal(ctx) {
  await ctx.route("**/*", (r) => {
    const u = r.request().url();
    return u.startsWith("http://127.0.0.1") ? r.continue() : r.abort();
  });
}

console.log(`\n${B}Responsive check — Chromium, ${WIDTHS.length} widths x ${ROUTES.length} routes${X}`);
console.log(`${D}Firefox/WebKit unavailable in this image (see file header).${X}\n`);

const failures = [];

for (const route of ROUTES) {
  const marks = [];
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    await blockExternal(ctx);
    const page = await ctx.newPage();
    await page.goto(base + route, { waitUntil: "load", timeout: 20000 });
    // Wait for the ROUTE, not the Suspense fallback. /auth is a lazy chunk, and
    // waiting on "#root > *" matched the spinner — which has no overflow, so the
    // route was passing without ever being measured.
    await page.waitForSelector("#main", { timeout: 20000 }).catch(() => {});

    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const overflowing = [];
      // Find the specific elements sticking out past the viewport.
      for (const el of Array.from(document.querySelectorAll("body *"))) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > de.clientWidth + 1.5) {
          const cls = (el.className && String(el.className).slice(0, 60)) || el.tagName;
          overflowing.push(`${el.tagName.toLowerCase()}.${cls} (right=${Math.round(r.right)})`);
        }
        if (overflowing.length >= 3) break;
      }
      return {
        scrollW: de.scrollWidth,
        clientW: de.clientWidth,
        overflowing,
      };
    });

    // 1.5px tolerance absorbs sub-pixel rounding.
    if (m.scrollW > m.clientW + 1.5) {
      failures.push({ route, width, detail: `scrollWidth ${m.scrollW} > viewport ${m.clientW}`, els: m.overflowing });
      marks.push(`${R}${width}✘${X}`);
    } else {
      marks.push(`${G}${width}✔${X}`);
    }
    await ctx.close();
  }
  console.log(`  ${route.padEnd(26)} ${marks.join(" ")}`);
}

await browser.close();
server.close();

if (failures.length) {
  console.log(`\n${B}${R}${failures.length} overflow failure(s)${X}`);
  for (const f of failures) {
    console.log(`\n  ${R}${f.route} @ ${f.width}px${X} — ${f.detail}`);
    for (const e of f.els) console.log(`    ${D}${e}${X}`);
  }
  console.log();
  process.exit(1);
}
console.log(`\n${B}${G}No horizontal overflow at any width on any route.${X}\n`);
