#!/usr/bin/env node
/**
 * Drives every public form to successful submission in a real browser and
 * asserts the data actually landed in the services/api.ts store — not merely
 * that a thank-you screen appeared.
 *
 * Covers: landing contact, the 4-step assessment wizard (BOTH the "myself" and
 * "family member" paths), and the careers application. Also exercises the
 * failure path by making the storage layer throw, to prove the user is told
 * rather than shown a false success.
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

const port = await new Promise((r) => server.listen(0, () => r(server.address().port)));
const base = `http://127.0.0.1:${port}`;

const pw = await import("playwright");
const PREINSTALLED = "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
const browser = await pw.chromium.launch(existsSync(PREINSTALLED) ? { executablePath: PREINSTALLED } : {});

const results = [];
const record = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? `${G}PASS${X}` : `${R}FAIL${X}`} ${name.padEnd(46)} ${D}${detail}${X}`);
};

async function newPage(lang = "en") {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  await ctx.route("**/*", (r) => (r.request().url().startsWith("http://127.0.0.1") ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  await page.addInitScript((l) => {
    try { localStorage.setItem("app_language", l); } catch { /* ignore */ }
  }, lang);
  return { ctx, page };
}

/** Read a key out of the app's localStorage-backed store. */
const readStore = (page, key) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(`angels_db_${k}`) || "[]"), key);

console.log(`\n${B}Form submission checks — real browser, real build${X}\n`);

/* ── 1. Landing contact form ─────────────────────────────────────────────── */
for (const lang of ["en", "es"]) {
  const { ctx, page } = await newPage(lang);
  try {
    await page.goto(`${base}/`, { waitUntil: "load" });
    await page.waitForSelector("#main", { timeout: 20000 });
    const form = page.locator("#contact form");
    const plain = form.locator("input:not([type])");
    await plain.nth(0).fill("Test Family");
    await form.locator('input[type="email"]').first().fill("test@example.com");
    if ((await plain.count()) > 1) await plain.nth(1).fill("+34 600 000 000");
    await form.locator("textarea").first().fill("Testing the contact route end to end.");
    await form.locator('input[type="checkbox"]').first().check();
    await form.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(700);

    const leads = await readStore(page, "leads");
    const mine = leads.filter((l) => l.source === "landing-contact");
    const ok = mine.length === 1 && mine[0].email === "test@example.com";
    record(`contact form (${lang}) reaches api`, ok, ok ? `leads[] += 1, source=landing-contact` : `stored ${JSON.stringify(mine).slice(0, 90)}`);
  } catch (e) {
    record(`contact form (${lang}) reaches api`, false, String(e).slice(0, 100));
  }
  await ctx.close();
}

/* ── 2. The 4-step assessment wizard, both paths ─────────────────────────── */
for (const path of ["Self", "Family"]) {
  const { ctx, page } = await newPage("en");
  try {
    await page.goto(`${base}/appointment-request`, { waitUntil: "load" });
    await page.waitForSelector("#main", { timeout: 20000 });

    await page.getByRole("button", { name: path === "Self" ? "Myself" : "A family member" }).click();

    // Step 1 — requester
    await page.locator("form input:not([type])").first().fill("Requester Name");
    await page.locator("form input[type='email']").first().fill(`${path.toLowerCase()}@example.com`);
    await page.locator("form input[type='tel']").first().fill("+34 611 111 111");
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 2 — patient / location
    if (path === "Family") {
      const txt = page.locator("form input:not([type])");
      await txt.nth(0).fill("Loved");
      await txt.nth(1).fill("One");
      await txt.nth(2).fill("Marbella");
    } else {
      await page.locator("form input:not([type])").first().fill("Marbella");
    }
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 3 — care type + start date
    await page.getByRole("button", { name: /Night Care/ }).first().click();
    await page.locator("form input[type='date']").first().fill("2026-09-01");
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 4 — situation + consent
    await page.locator("form textarea").first().fill("End-to-end wizard test.");
    await page.locator("form input[type='checkbox']").first().check();
    await page.getByRole("button", { name: /Request my free assessment/ }).click();
    await page.waitForTimeout(800);

    const leads = await readStore(page, "leads");
    const mine = leads.filter((l) => l.source === "assessment-wizard");
    const rec = mine[0];
    const ok =
      mine.length === 1 &&
      rec.bookingFor === path &&
      rec.careType === "Night Care" &&
      rec.preferredStartDate === "2026-09-01" &&
      !!rec.patientFirstName; // Self path derives this from the requester name
    record(`wizard "${path}" path reaches api`, ok, ok ? `careType=${rec.careType}, patient=${rec.patientFirstName} ${rec.patientLastName}`.trim() : JSON.stringify(rec || null).slice(0, 110));
  } catch (e) {
    record(`wizard "${path}" path reaches api`, false, String(e).slice(0, 100));
  }
  await ctx.close();
}

/* ── 3. Careers application ──────────────────────────────────────────────── */
{
  const { ctx, page } = await newPage("en");
  try {
    await page.goto(`${base}/careers/apply`, { waitUntil: "load" });
    await page.waitForSelector("#main", { timeout: 20000 });
    const form = page.locator("form");
    const txt = form.locator("input:not([type])");
    await txt.nth(0).fill("Nurse Applicant");
    await form.locator("input[type='email']").first().fill("nurse@example.com");
    const tel = form.locator("input[type='tel']");
    if (await tel.count()) await tel.first().fill("+34 622 222 222");
    else await txt.nth(1).fill("+34 622 222 222");
    await form.locator("textarea").first().fill("Ten years of dementia care.");
    await form.locator("input[type='checkbox']").first().check();
    await form.locator("button[type='submit']").first().click();
    await page.waitForTimeout(800);

    const apps = await readStore(page, "applications");
    const rec = apps[0];
    // The parity patch added these four fields; prove they are actually persisted.
    const ok = apps.length === 1 && !!rec.availability && !!rec.hasCar && !!rec.experienceRange && "qualifications" in rec;
    record("careers form reaches api (incl. new fields)", ok, ok ? `availability=${rec.availability}, car=${rec.hasCar}, exp=${rec.experienceRange}` : JSON.stringify(rec || null).slice(0, 110));
  } catch (e) {
    record("careers form reaches api (incl. new fields)", false, String(e).slice(0, 100));
  }
  await ctx.close();
}

/* ── 4. Failure path — storage unavailable must NOT show success ─────────── */
{
  const { ctx, page } = await newPage("en");
  try {
    // Simulate Safari private mode / quota exhaustion.
    await page.addInitScript(() => {
      const real = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (String(k).startsWith("angels_db_")) throw new DOMException("QuotaExceededError", "QuotaExceededError");
        return real.call(this, k, v);
      };
    });
    await page.goto(`${base}/`, { waitUntil: "load" });
    await page.waitForSelector("#main", { timeout: 20000 });
    const form = page.locator("#contact form");
    const plain = form.locator("input:not([type])");
    await plain.nth(0).fill("Private Mode");
    await form.locator('input[type="email"]').first().fill("private@example.com");
    if ((await plain.count()) > 1) await plain.nth(1).fill("+34 600 000 000");
    await form.locator("textarea").first().fill("Storage is blocked.");
    await form.locator('input[type="checkbox"]').first().check();
    await form.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(700);

    const body = await page.locator("#contact").innerText();
    const showsError = /went wrong|salió mal/i.test(body);
    const showsFalseSuccess = /thank you|gracias/i.test(body) && !showsError;
    record("storage failure shows an honest error", showsError && !showsFalseSuccess,
      showsError ? "user sees the failure message" : "NO error shown — silent data loss");
  } catch (e) {
    record("storage failure shows an honest error", false, String(e).slice(0, 100));
  }
  await ctx.close();
}

/* ── 5. Wizard state survives step navigation, and the date rejects the past ── */
{
  const { ctx, page } = await newPage("en");
  try {
    await page.goto(`${base}/appointment-request`, { waitUntil: "load" });
    await page.waitForSelector("#main", { timeout: 20000 });
    await page.getByRole("button", { name: "A family member" }).click();

    await page.locator("form input:not([type])").first().fill("Persist Me");
    await page.locator("form input[type='email']").first().fill("persist@example.com");
    await page.locator("form input[type='tel']").first().fill("+34 699 999 999");
    await page.getByRole("button", { name: "Continue" }).click();

    // Forward to step 3, then back twice to step 1.
    const t = page.locator("form input:not([type])");
    await t.nth(0).fill("Back");
    await t.nth(1).fill("Forth");
    await t.nth(2).fill("Nerja");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Back" }).click();
    await page.getByRole("button", { name: "Back" }).click();

    const name = await page.locator("form input:not([type])").first().inputValue();
    const email = await page.locator("form input[type='email']").first().inputValue();
    const kept = name === "Persist Me" && email === "persist@example.com";
    record("wizard state survives back navigation", kept, kept ? "step 1 values intact after 2 x Back" : `name="${name}" email="${email}"`);

    // Walk forward again and check the date field refuses the past.
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    const date = page.locator("form input[type='date']").first();
    const min = await date.getAttribute("min");
    await date.fill("2020-01-01");
    const valid = await date.evaluate((el) => el.checkValidity());
    const rejects = !!min && valid === false;
    record("start date rejects dates in the past", rejects, rejects ? `min=${min}, 2020-01-01 rejected` : `min=${min}, checkValidity=${valid}`);
  } catch (e) {
    record("wizard state survives back navigation", false, String(e).slice(0, 100));
  }
  await ctx.close();
}

await browser.close();
server.close();

const failed = results.filter((r) => !r.ok);
console.log(
  `\n${failed.length === 0 ? `${B}${G}All ${results.length} form checks passed.${X}` : `${B}${R}${failed.length}/${results.length} form check(s) failed.${X}`}\n`
);
process.exit(failed.length ? 1 : 0);
