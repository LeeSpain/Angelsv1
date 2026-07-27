# Overnight Readiness Audit — working log

**STATE: CONVERGED after 11 rounds.** Branch `audit/overnight-readiness`, based on `main` @ `ba8395c`.
Rounds 10 and 11 each produced zero new findings at MEDIUM or above, which is the
termination condition. Final verify: **24/24 GREEN** from a clean `npm ci`.
Headline document: `docs/AUDIT-REPORT.md`.

Severity key: BLOCKER / HIGH / MEDIUM / LOW.
Decision key: FIXED / FLAGGED (needs Lee) / WONTFIX (+ reason).

---

# ROUND 1

## Dimension 1 — Accessibility: colour contrast

**Method.** Built `scripts/contrast.mjs` — pure sRGB relative-luminance maths per WCAG 2.2,
no browser. Enumerated every brand token pair actually used in the public files, classified
each usage as normal text (4.5:1), or large text / non-text (3:1), by reading the font-size
and font-weight on the element the class sits on.

**Evidence — baseline `node scripts/contrast.mjs`:**

```
FAIL  3.82:1  need 4.5  red on white       — body/label text in red
FAIL  3.59:1  need 4.5  red on page        — red text on page grey
FAIL  4.46:1  need 4.5  red-dark on red-soft — eyebrow pill, chips
FAIL  2.64:1  need 4.5  greylt on white    — disabled / faint text
FAIL  3.82:1  need 4.5  white on red       — primary button label
FAIL  3.97:1  need 4.5  red on char        — footer column headings
FAIL  4.27:1  white/45 on char             — footer legal line
7 failing pair(s)
```

The audit brief predicted red-on-white ≈3.5:1; measured 3.82:1 — same conclusion, it fails
AA for normal text.

### 1.1 Primary button label unreadable — **HIGH — FIXED**
`white on #E74C3C` = 3.82:1 on every primary CTA (Request Care, submit buttons, wizard
Continue). Normal-size text needs 4.5:1.
Fix: button surface → `red-dark` `#C93B2C` (**5.07:1**), hover → `red-deep` `#A32E22`
(**7.07:1**). The `shadow-red` glow still uses `#E74C3C`, so the button still reads brand-red.
Files: LandingPage, RegionPage, RequestCare, JoinTeam, NotFound, Login, PublicShell.

### 1.2 Footer column headings — **HIGH — FIXED**
`text-red` on charcoal = 3.97:1 at 12px bold. Also violated the design system's own
written rule ("never place red text on charcoal").
Fix: → `red-tint` `#F9D8D2` on charcoal (**11.41:1**). Same for `hover:text-red` on the
charcoal top bar and footer contact links.

### 1.3 Eyebrow pills and selected chips — **MEDIUM — FIXED**
`red-dark` on `red-soft` = 4.46:1 — fails by 0.04. Affects every eyebrow pill and the
selected state of availability / care-type chips.
Fix: → `red-deep` on `red-soft` (**6.22:1**).

### 1.4 Normal-size red text and link hovers — **MEDIUM — FIXED**
"Learn more", region links, `hover:text-red` on white. 3.82:1.
Fix: → `red-dark` (**5.07:1**).

### 1.5 Tick glyphs in soft-red discs — **MEDIUM — FIXED**
The `✓` character is text, not an icon: `red` on `red-soft` = 3.36:1.
Fix: → `red-deep` (**6.22:1**).

### 1.6 `greylt` used for text — **MEDIUM — FIXED**
`#9AA0A6` on white = 2.64:1, used for the hero proof-card label.
Fix: → `ink-mute` `#6B7076` (**4.99:1**). `greylt` is now documented as non-text only.

### 1.7 Faint footer legal line — **MEDIUM — FIXED**
`text-white/45` over charcoal composites to `#86888A` = 4.27:1.
Fix: → `text-white/60` (**6.38:1**). Every alpha now in use (60/65/70/80/90) passes.

### Not changed, and why
Brand `#E74C3C` is retained wherever it legitimately clears 3:1: Fraunces accent words in
36–48px headlines, the 24px+ extrabold stat values, all lucide icons, and decorative fills
(icon discs, wizard progress bar). Verified each by reading its font-size/weight. The brand
colour itself is untouched — only where it may appear changed, as the brief required.

**Evidence — after:** `node scripts/contrast.mjs` → `0 failures`,
14 token pairs + 5 alpha levels all meeting AA.

## Dimension 11 — locking the win

### 11.1 Contrast had no gate — **HIGH — FIXED**
Added **check 11** to `scripts/verify.mjs`, importing the same maths the audit used, so the
fix cannot regress. It also scans the public source for `text-white/NN` and fails on any
alpha below 60 — a new faint value cannot ship unnoticed.

### 11.2 Scoreboard hardcoded to 10 — **MEDIUM — FIXED**
`verify.mjs` compared `green === 10` and printed "10/10", so adding a check would have
made a passing loop report failure. Now derives `TOTAL` from the results array.

### 11.3 QUALITY-GATES.md numbering was wrong — **MEDIUM — FIXED**
The documented table listed TypeScript as check 2 and builder-traces as check 5; the script
has builder-traces at 2 and TypeScript at 3. Anyone reading the doc to diagnose a red check
would have looked at the wrong one. Table rewritten to match the script, with a history note.

**Verify after this group:** 11/11 GREEN. Committed as `567ad5f`.

## Dimension 2 — Legal & RGPD

### 2.1 Consent references a privacy policy that does not exist — **BLOCKER — FIXED**
**Evidence:**
```
$ grep -rn "privacy policy|política de privacidad" pages/*.tsx
pages/LandingPage.tsx:202  consent: "...accept the privacy policy (RGPD)."
pages/LandingPage.tsx:351  consent: "...la política de privacidad (RGPD)."
pages/RequestCare.tsx:60   consent: "...accept the privacy policy (RGPD)."
$ grep -n "privacy" App.tsx
(no output — no route existed)
```
Three consent checkboxes asked users to accept a document that was not reachable
anywhere on the site, while collecting Article 9 health data about vulnerable people.

**Fix:** built `/privacy` (`pages/Privacy.tsx`) — bilingual EN/ES, Pure Angels styling,
ten sections covering controller identity, categories collected (including the Art. 9
special-category warning on the free-text care box), lawful basis per Art. 6/9, purposes,
retention, recipients, international transfers, the seven data subject rights, cookies,
and change notification. Linked from all three consent checkboxes and the footer.

**Every company-specific fact is marked `[LEE TO CONFIRM]`** and renders as a visible
amber chip, so no unverified fact can be mistaken for a settled one. Blanks: CIF,
registered address, data protection contact, three retention periods, processor list,
hosting arrangement. A `draft` banner at the top states the policy needs review by a
Spanish data protection professional before the domain goes live. **No legal facts about
the company were invented** — see the brief's rule 4.

Full list of blanks reproduced in `docs/AUDIT-REPORT.md` → DECISIONS NEEDED.

### 2.2 Needs a lawyer, not a guess — **FLAGGED**
Beyond the blanks: whether Angels needs a formal DPO under Art. 37 (large-scale
special-category processing is one of the triggers), and whether a Data Protection Impact
Assessment is required. Both turn on facts about client volume and processing scale that
only Lee has. Flagged, not guessed at.

**Verify after this group:** 11/11 GREEN, 21 routes, 8 copy objects. Committed as `ea9f894`.

## Dimension 6 — Forms end to end

### 6.0 The brief's silent-`catch {}` claim — **CORRECTED, not reproduced**
The brief states: "the localStorage write is wrapped in a silent `catch {}` — a user in
private-browsing mode may see a success screen while their enquiry vanishes."

**That specific claim does not hold.** Checked before acting:
```
$ grep -n -A3 'catch' services/api.ts
21:        } catch (e) {
22-            return defaultValue;      <- this is db.get's JSON.parse guard, correct
$ sed -n '25,28p' services/api.ts
    set: (key, value) => { localStorage.setItem(...) }   <- no catch at all
```
`db.set` had no catch, so a QuotaExceededError would have propagated into each form's
`} catch { setError(...) }` and the user *would* have seen the failure. Reported here
because rule 3 requires traceable claims, and this one was wrong in the brief.

### 6.1 Landing contact form discarded every enquiry — **BLOCKER — FIXED**
Looking for the above turned up something worse, and real:
```
$ sed -n '369,371p' services/api.ts
    public: {
        contact: async (data) => { await delay(); return { success: true }; },
    },
```
`api.public.contact` took the enquiry, **ignored the `data` argument entirely**, and
returned success. The homepage contact form — the site's primary enquiry route — showed
every visitor a thank-you screen while their name, phone and message were dropped on the
floor. Not an edge case: 100% of submissions, every browser.
**Fix:** persists to the same `leads` key the wizard uses, tagged `source:
'landing-contact'`; the wizard is now tagged `'assessment-wizard'` so the two are
distinguishable.

### 6.2 Storage failure now fails honestly — **MEDIUM — FIXED**
`db.set` wraps `setItem` and rethrows a named error rather than relying on the raw
DOMException, with a comment explaining that swallowing it would show a success screen
for a submission that was never stored.

### 6.3 **No form on this site can reach the business — BLOCKER — CANNOT FIX (needs phase 2)**
The decisive finding of this audit.
```
$ grep -n "fetch(|axios|XMLHttpRequest" services/api.ts
(no matches — zero network calls)
$ grep -rn "recruitment.list|appointment.list" pages/ components/
(no matches — written, never read)
```
`services/api.ts` is a pure client-side mock. Every submission — contact, 4-step
assessment, careers — is written to **the visitor's own browser localStorage** and
transmitted nowhere. Angels Nursing Care cannot receive a single enquiry from this site.
A family filling in the assessment wizard at 2am gets "A care coordinator will call you
back within one working day." Nobody will call. Nobody can.

This is not fixable within the audit's rules: it needs the Supabase backend that
`docs/ROADMAP.md` schedules as phase 2, and no Supabase project or credentials exist yet.
Escalated to the top of the report. Documented in `services/api.ts` with a header warning
so no one mistakes the mock for a working intake path.

**Verify after this group:** 11/11 GREEN. Committed as `ad940aa`.

## Dimension 5 — Links, routes and external assets

### 5.1 External asset reachability — **COULD NOT VERIFY** (sandbox egress)
```
$ curl -o /dev/null -w '%{http_code}' https://angelsnursingcare.com/...  ->  000  (all 14)
$ curl -o /dev/null -w '%{http_code}' https://example.com                ->  000
$ curl -o /dev/null -w '%{http_code}' https://registry.npmjs.org         ->  200
```
`example.com` fails too and only allowlisted hosts resolve, so the 000s are **this
sandbox's egress allowlist, not broken assets**. No claim is made either way about whether
these 14 URLs are live. Lee, or any session with open egress, should re-check. Reported
per rule 3 rather than guessed at.

### 5.2 Every image breaks at DNS cutover — **HIGH — MITIGATED, Lee to finish**
Established from the code, no network needed. All 14 brand assets — both logos, seven team
photos, the hero, four partner logos — are hotlinked from `angelsnursingcare.com/wp-content/`.
That host *is the WordPress site the domain currently points at*. The moment Lee repoints
DNS to Vercel, `/wp-content/...` is served by this SPA, which has no such path, so **every
image 404s at exactly the moment the new site goes live** — including the header logo.

Degradation is graceful (Wordmark → Heart + wordmark text, SmartImage → tinted panel,
team/partner imgs hide on error), so the site stays usable but launches with no photography
and no logo.

**Fix applied:** all 14 URLs centralised into `config/assets.ts` behind a single
`WP_UPLOADS` constant, with the cutover risk documented at the top of the file. Vendoring
the files into `public/brand/` then becomes a one-line change. Could not vendor them here —
the sandbox cannot fetch them (5.1).
**Gated:** new check 12 fails if a hotlink is reintroduced outside the registry. It caught a
straggler in `LandingPage.tsx` on its first run, which is the gate earning its place.

### 5.3 Region imagery is stock, not Angels — **MEDIUM — FLAGGED**
All four region heroes are generic Unsplash coastline
(`images.unsplash.com/photo-1512917774080…`). `docs/DESIGN-SYSTEM.md` §3 requires "real
photography (team/clients)". Not deleted (the heroes would be empty) and not silently kept
— recorded in `config/assets.ts` with the deviation noted, and raised in DECISIONS NEEDED
for the brand shoot.

### 5.4 Partner logos are third-party marks — **FLAGGED**
Cudeca, TCS, Heniam & Associates and Collyfer logos are reproduced from the live site.
Whether each partnership is current, and whether Angels holds permission to display each
mark, are business/legal facts only Lee can confirm. Noted in `config/assets.ts`.

**Verify after this group:** 12/12 GREEN. Committed as `c98f1fe`.

## Dimension 1 (cont.) — Accessibility beyond contrast

### 1.8 No keyboard access story at all — **HIGH — FIXED** (`19c40d8`)
No skip link; no visible focus indicator anywhere (`:focus-visible` undefined); the
service modal was a plain `<div>` with no `role`, no Escape, no focus trap — a keyboard
user who opened it tabbed straight into the page behind and could not get back.
LandingPage, RegionPage and JoinTeam had **no `<main>` landmark at all**. Mobile menu
button was labelled hardcoded English `"Menu"` on Spanish pages.
Fixed: skip link → `#main`, `:focus-visible` ring, full dialog semantics + focus
trap/restore + body scroll lock, `<main id="main">` on all six public pages, bilingual
`aria-label` + `aria-expanded`/`aria-controls`, `aria-pressed`/`lang` on the EN/ES toggle,
touch target raised to 44px. Gated as check 13.

### 1.9 `prefers-reduced-motion` ignored — **MEDIUM — FIXED**
The hero and step animations are large-displacement `translateY(24px)`, the kind that
provokes vestibular symptoms in exactly this audience. Now honoured for all animations,
transitions and scroll behaviour.

### 1.10 axe-core, real browser, both languages — **HIGH — FIXED** (`c4e0534`)
`scripts/check-a11y.mjs`, axe-core 4.12, 14 route/language combinations. Baseline found
four issues the static analysis could not:

| Rule | Impact | Detail |
|---|---|---|
| `color-contrast` | serious | hero proof-card label 3.03:1 — `ink-mute` on charcoal |
| `color-contrast` | serious | 404 numeral 1.33:1 — `red-tint` on white |
| `heading-order` | moderate | footer headings jumped h2 → h4 |
| `region` / `landmark-one-main` | moderate | charcoal top bar and login toggle outside any landmark |

**Self-correction worth recording:** the 3.03:1 failure was *introduced by my own commit
`567ad5f`*. Fixing `greylt`-on-white, I rewrote every `text-greylt` to `text-ink-mute`,
but this instance sits on a charcoal card, so I made it worse. The static pair-list
cannot see which background an element actually renders against — the browser can. That
is precisely why check 15 exists and why the brief demanded axe rather than reasoning.
**After: 0 violations at any impact level, all 14 combinations.**

## Dimension 3 — SEO — **HIGH — FIXED** (`035040a`)
21 routes shared one static `<title>` and description. No sitemap, robots, canonical,
hreflang or structured data existed.
Built `components/Seo.tsx` (dependency-free, ~40 lines of DOM work rather than adding
react-helmet) for per-route title/description/OG/Twitter/canonical/hreflang in the active
language; region pages get per-region titles and `MedicalBusiness` JSON-LD with that
region's real towns as `areaServed`; `scripts/gen-sitemap.mjs` generates sitemap.xml and
robots.txt from the route list at prebuild, parsing region slugs from PublicShell so the
two cannot drift; static site-wide JSON-LD in index.html for crawlers that do not run JS.
Structured data asserts only repo-sourced facts, and check 14 **fails the build** if
`aggregateRating`, `reviewCount`, `ratingValue` or `numberOfEmployees` ever appear.

### 3.1 Two font bugs found en route — **MEDIUM — FIXED**
`font-extrabold` (weight 800) is used 34 times but Inter 800 was never requested, so
every heavy headline was a browser-synthesised fake bold. Now loaded. Fraunces was
loading four roman weights while all six of its usages are italic — now italic-only,
removing four unused font files from the critical path.

### 3.2 Client-rendered meta — **LIMITATION, DISCLOSED**
Tags exist only after JS runs. Google renders JS; WhatsApp/iMessage/LinkedIn preview
scrapers generally do not and fall back to index.html. Real per-route social previews
need prerendering or SSR. Recorded, not papered over.

## Dimension 4 — Performance — **HIGH — FIXED** (`422a1f1`)
```
before:  1 chunk,  1,239,591 B — all of it loaded on the landing page
after :  entry      422,444 B (125 KB gzip) · 70 chunks · total 1.22 MB
```
**−66% on what a visiting family actually downloads.** Everything behind `/auth` is
`React.lazy`; the six public pages stay eager so there is no loading flash where visitors
land. recharts (363 KB) now loads only for pages that draw charts.
Budget check rewritten: it previously measured *total* against 1.6 MB, which the old
fully-front-loaded 1.18 MB bundle passed. It now reads the entry chunk from
`dist/index.html` and holds it to 460 KB.
Images: explicit `width`/`height` throughout (CLS), hero marked `priority`
(eager + `fetchpriority=high` + sync decode) — it is the LCP element and was `loading="lazy"`,
actively delaying the metric it defines.

**LCP/CLS not measured numerically.** Lighthouse needs network access for a real trace and
this sandbox blocks egress, so no LCP/CLS figures are claimed. The structural causes
(lazy LCP image, missing dimensions, 1.18 MB blocking bundle) are fixed and evidenced by
byte counts; the metrics themselves should be read off the Vercel preview.

## Dimension 7 — Responsive — **HIGH — FIXED** (`bf9a07c`)
7 routes x 7 widths (320/375/414/768/1024/1440/1920) in real Chromium.
**Baseline: the landing page scrolled sideways at 320px and 375px** — the two commonest
phone widths. Two independent causes:
1. `info@angelsnursingcare.com` is a 26-character unbreakable word; inside a flex card
   with an icon and `p-5` it set a 363px min-content width, giving the document a 379px
   scrollWidth. Fixed with `min-w-0` + `break-all`, and `flex-none` on the icons.
2. The decorative hero blob hung 48px past the viewport; hidden below `sm`.
**After: 49/49 combinations clean.** Gated as check 17.

### 7.1 WebKit and Firefox untested — **COVERAGE GAP, DISCLOSED**
Neither is in this image, and `npx playwright install webkit` fails — the sandbox egress
allowlist blocks Playwright's CDN. The brief specifically flags WebKit as mattering for an
iPhone/iPad-heavy audience. Both fixes above are layout-engine-independent, but Safari
must be checked by hand before launch. Reported as untested, not implied covered.

## Dimension 8 — Security — **FIXED** (`c4e0534`)
`vercel.json` had a rewrite and **no security headers whatsoever**. Added
`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, HSTS w/ preload,
`Permissions-Policy` (camera/microphone/payment off), immutable asset caching, and a CSP
derived from what the app actually loads.
**The CSP is tested, not asserted:** `scripts/check-csp.mjs` replays the exact vercel.json
headers and SPA rewrite over the real build and drives all 10 routes through Chromium,
failing on any violation, page error or empty `#root`. All 10 render. Gated as check 16.
That run also satisfies dimension 5's deep-link requirement — every route resolves when
loaded directly, unknown paths included.

### 8.1 Secrets — **CLEAN**
Bundle grep for keys/tokens/credentials returns only the literal `mock_session_token`
from the auth mock. No `.env` tracked; `.gitignore` covers root and backend.

### 8.2 npm audit — **2 high, NOT exploitable here — WONTFIX this round**
Both are GHSA-qwww-vcr4-c8h2 on react-router 7.18.1. The advisory is specific to **RSC
mode** CSRF allowing server action execution. This app is a client-only SPA: plain
`BrowserRouter` (App.tsx), no `createBrowserRouter`, no `RouterProvider`, no server
actions, served as static files. `npm audit fix` resolves it inside the existing `^7.9.6`
range. Left for Lee: it is a dependency bump with no exploitable exposure here, and the
brief's rule 6 asks for atomic, revertible changes rather than opportunistic upgrades.

## Dimension 9 — Code quality — **PARTIAL**
### 9.1 `@google/genai` in the wrong package.json — **MEDIUM — FIXED** (`7f40a3d`)
Root dependency, but the only import in the repo is `backend/src/services/geminiClient.ts`;
the frontend proxies over fetch. `backend/package.json` did not declare it at all. Moved,
and check 1's banned list extended.
### 9.2 Unreferenced files — **NONE FOUND.** Every file under `pages/` and `components/`
is reachable from `App.tsx`.
### 9.3 TypeScript `strict` — **NOT ATTEMPTED — reported instead.** See report.
### 9.4 Region vs landing service divergence — **carried to Round 2.**

## Dimension 6 (cont.) — Forms driven end to end — **FIXED** (`6fbc2eb`)
`scripts/check-forms.mjs` drives six paths in a real browser and reads the api store back
to prove persistence: contact EN + ES, wizard "Self" and "Family", careers (asserting the
four parity-patch fields actually persist), and a failure path where `Storage.setItem` is
patched to throw `QuotaExceededError` — the check fails if the user is shown success.
They are shown the error. All 6 pass. Gated as check 18.

---

**END OF ROUND 1.** Verify: **18/18 GREEN**. Checks grew 10 → 18.
Findings: 2 BLOCKER, 7 HIGH, 11 MEDIUM. Fixed: 19. Flagged for Lee: 6. Could not verify: 2.

---

# ROUND 2 — 3 new MEDIUM findings

### 2.1 Region pages contradicted the landing page — **MEDIUM — FIXED** (`cba3734`)
Landing promoted 8 services; every region page listed 6. Missing: **Night Care** and
**Independent Living** — the two the parity batch had just added. A family on the Costa
Blanca page reads "Available in this region" and concludes overnight care is not offered
on their coast. `config/services.ts` now owns the canonical eight; RegionPage reads from
it. Gated as check 19.

### 2.2 Broken Spanish in the wizard — **MEDIUM — FIXED** (`2160504`)
`"Elige la opción más cercana — la valoración lo afinará juntos."` Singular subject with a
plural adverb — a literal carry-over from English that reads as broken Spanish. The English
carried the same subject mismatch. Both rewritten.

### 2.3 Phone number retyped into the success screen — **MEDIUM — FIXED**
`RequestCare.sentText` hardcoded `+34 711 080 462` in both languages instead of reading
`BRAND.phone1` — the worst possible place for a stale number, since it is what an urgent
caller is told to ring. Now interpolated. Gated as check 20, scoped to Angels' own details
(the dashboard mock's fictional client/supplier numbers are unrelated; the first, broader
version of the check flagged those and would have been wrong to act on).

---

# ROUND 3 — 2 new MEDIUM findings

### 3.1 I introduced undocumented colours — **MEDIUM — FIXED** (`1cde059`)
The `[LEE TO CONFIRM]` chips I added to `/privacy` brought five amber literals into a
LOCKED design system. Colours are the right call (brand red already means *act*), but the
system's own rule is extend-then-build. DESIGN-SYSTEM §1b now documents them, scoped to
the privacy markers, with measured ratios (5.82 / 7.08 / 6.17 — all AA) and a note that
the section is expected to be deleted once the blanks are filled. Gated as check 21.
Full palette scan found no off-palette Tailwind utilities anywhere.

### 3.2 Spanish spoke to the reader two ways — **MEDIUM — FIXED** (`3e7b9fa`)
Nav, hero, forms and wizard use **tú**; the eight parity-batch service descriptions use
**usted**. Counted before choosing: tú wins 25 "tu" + 7 "tus" + verb forms vs 11 "su".
Seven reader-addressing usted phrases converted. Three "su" left alone as correct
third-person (testimonials, coordinators' own "su zona"). Gated as check 22 — a narrow
denylist, not a blanket `\bsu\b` scan that would have fired on the legitimate three.

---

# ROUND 4 — 1 new MEDIUM finding

### 4.1 Docs asserted a check count that kept going stale — **MEDIUM — FIXED** (`fda1698`)
README ("the rule of ten"), **CLAUDE.md** ("It runs ten numbered checks", "if any check
1–10 is red"), ARCHITECTURE ("10/10 or it doesn't ship") and ROADMAP all still said ten
while the loop ran 23. CLAUDE.md is the working agreement every agent is bound by, so it
was actively misinforming. Docs now describe the rule; the dynamic scoreboard carries the
number. Gated as check 23. CHANGELOG updated.

---

# ROUND 5 — 1 new MEDIUM finding

### 5.1 Half the loop was undocumented — **MEDIUM — FIXED** (`b94c549`)
`docs/QUALITY-GATES.md` carried 11 rows while `verify.mjs` ran 23 checks — every
browser-driven gate was missing from the reference people consult when a check goes red.
Table rewritten to cover all 24 with per-gate npm scripts and the WebKit caveat. Gated as
check 24, which parses both sides and fails on drift in either direction.

---

# ROUND 6 — 1 new MEDIUM finding

### 6.1 Care could be requested for a date in the past — **MEDIUM — FIXED** (`69ed482`)
The wizard's "anticipated start date" was `required` but had no `min`, so 01/01/2020 was
accepted. That date drives when a vulnerable person expects someone to arrive. Now
`min=today`. The browser check asserts both that the attribute exists **and** that
`checkValidity()` actually returns false for a past date — an attribute present but
ineffective would pass a naive grep. Also added a check that wizard state survives Back
navigation (it does; `form` is independent of `step`) — verified rather than reasoned about.

---

# ROUND 7 — 1 new MEDIUM finding

### 7.1 A gate that could not fail — **MEDIUM — FIXED** (`cb9087c`)
Turned the audit on my own tooling. My code-splitting commit made `/auth` lazy; the
responsive harness waited for `#root > *`, and the **Suspense fallback is a child of
`#root`**. So `/auth` was measured as a centred 32px spinner — which overflows nothing —
and reported seven green ticks without ever rendering the login page. Proved:
```
immediately after "#root > *" : {"h1":0,"spinner":true}
after waiting for h1          : {"h1":1,"spinner":false}
```
All four harnesses now wait for `#main`, which the fallback does not render. `/auth` is
now genuinely measured and still passes — the conclusion was right but had not been earned.
Also fixed a dead line in the a11y harness seeding `angels_language` when the app reads
`app_language`.

---

# ROUND 8 — 1 new MEDIUM finding

### 8.1 Check 7 silently lost 71% of its coverage — **MEDIUM — FIXED** (`b877c04`)
Same root cause as 7.1, different victim. Check 7's regex matched `from './pages/X'`.
Code splitting turned 15 of 21 routes into `lazy(() => import('./pages/X'))`, which that
regex does not match, so the check dropped from **21 routes to 6** and kept reporting
green. Now matches both forms and asserts it finds ≥20, so a third import style fails
loudly rather than shrinking the gate again. Also extended check 7 to in-page anchors —
all 6 (`#services`, `#areas`, `#careers`, `#contact`, `#standards`, `#main`) resolve.

---

# ROUND 9 — 1 new MEDIUM finding (flagged, not fixed)

### 9.1 TypeScript `strict` — **COST MEASURED, NOT ENABLED**
The brief says enable it only if the loop stays green, otherwise report the cost. Measured:
**14 errors across 4 files, zero in the public site.**

| File | Errors | Kind |
|---|---|---|
| `pages/HRPersonnel.tsx` | 7 | TS7006 implicit `any` on callback params |
| `services/api.ts` | 4 | `never` inference from `db.get(key, [])` |
| `services/shiftService.ts` | 2 | TS2322 `string \| undefined` → `string` |
| `pages/Settings.tsx` | 1 | TS7006 implicit `any` |

Not enabled. The eight TS7006s are trivial annotations, but the api.ts and shiftService
ones are genuine type weaknesses in the legacy platform, which has **no test coverage** —
my browser harnesses cover public routes only. "Fixing" a `string | undefined` with a `!`
or a fallback, unsupervised and untested, risks masking a real defect rather than
resolving it. Phase 2 replaces this layer. Lee's call; the cost is now known precisely.

### 9.2 Latent typing bug in the legacy scheduler — **MEDIUM — FLAGGED**
`services/shiftService.ts:73-74` assigns `slot.startTime` / `slot.endTime`
(`string | undefined`) to `Shift.startTime` / `endTime` (`string`, required). A care-plan
slot missing either field produces a draft shift with `undefined` times. Non-strict TS
hides it. Not in the public site; not fixed for the reasons in 9.1. Worth a look before
the scheduler is relied on operationally.


---

# ROUND 10 — CLEAN (zero new MEDIUM+ findings)

Full re-run of every dimension. All 24 checks green. Additional sweeps beyond the gates:

- **Code hygiene:** no TODO/FIXME/HACK in public code (the one `grep` hit is the Spanish
  word "TODOS" in a staff policy document).
- **Image alt text:** every `<img>` in the public site has an `alt`, verified with a
  multiline parser rather than a line-based grep; axe's `image-alt` rule agrees.
- **Build output:** `sitemap.xml`, `robots.txt` and `favicon.svg` all present in `dist/`.
- **Console:** no errors or warnings on `/`, `/appointment-request` or `/privacy`. The
  `ERR_FAILED` entries are external images my own harness deliberately blocks.
- **Live verification of rounds 2–9 in a browser:** region page renders all 8 services
  including Night Care and Independent Living; `/privacy` renders 8 `[LEE TO CONFIRM]`
  chips plus the draft banner; with `reducedMotion: "reduce"` the computed
  `animation-name` on `.animate-fade-up` is `none`.

# ROUND 11 — CLEAN (zero new MEDIUM+ findings)

Confirmation round. **CONVERGED.**

- `rm -rf node_modules && npm ci` → **24/24 GREEN**. Reproducible from the lockfile, with
  the rollup native module resolving without the `--no-save` workaround.
- Git hygiene: working tree clean, no tracked binaries or screenshots, `.gitignore` covers
  `node_modules`, `dist` and both `.env` paths.
- All 24 checks re-run and green, including the four browser-driven gates.

---

## Final tally

| | |
|---|---|
| Rounds | 11 (converged: 10 and 11 both clean) |
| Findings | 2 BLOCKER · 8 HIGH · 21 MEDIUM |
| Fixed | 28 |
| Flagged for Lee | 13 (see AUDIT-REPORT.md → DECISIONS NEEDED) |
| Could not verify | 3 (external assets, WebKit/Firefox, LCP/CLS — all egress-blocked) |
| Checks | 10 → 24 |
| Commits | 17, atomic |
