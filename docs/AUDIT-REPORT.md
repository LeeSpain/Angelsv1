# Overnight Readiness Audit — Report

**For Lee. Read this first.** The round-by-round working record is `docs/AUDIT-LOG.md`.

- **Rounds run:** 11. Converged — rounds 10 and 11 both produced zero new findings at
  MEDIUM or above.
- **Final verify state:** **24/24 GREEN**, from a clean `npm ci`.
- **Quality gates:** grown from **10 → 24** checks.
- **Commits:** 17, atomic, each revertible on its own.
- **Branch:** `audit/overnight-readiness`. **`main` was not touched** — still at `ba8395c`.
- **Preview URL:** <https://angels-git-audit-overnight-readiness-lee-wakemans-projects.vercel.app>
  (deployment `dpl_DEPvsXTKn7YB2ps2u2GmRjwBTMun`, state READY, commit `d8c5193`)

> **Note on the preview:** the brand images will render there, because the domain still
> points at WordPress and the hotlinks still resolve. That is exactly the dependency
> described under "What I could not fix" — it stops being true the moment you cut DNS over.

---

## VERDICT

**The public website is ready to represent Angels Nursing Care. The business behind it is
not yet ready to receive what the website collects.**

Those are two different questions and it matters that they get different answers.

The site itself is now in good shape: accessible to WCAG 2.2 AA with zero axe violations
in both languages, legally furnished with the privacy policy its consent boxes were
already promising, three times faster to load, discoverable by search engines, secure by
header, and correct on a 320px phone. I would be comfortable with a family judging Angels
by it.

But **no enquiry submitted through this site reaches Angels.** `services/api.ts` makes no
network calls whatsoever. Every contact form, every assessment request, every job
application is written to the *visitor's own browser storage* and transmitted nowhere. A
daughter in Manchester who fills in the four-step wizard at 2am reads "A care coordinator
will call you back within one working day." Nobody will call. Nobody can — the request
never left her laptop.

That is not a bug I can fix within this audit's rules: it needs the Supabase backend that
`docs/ROADMAP.md` schedules as phase 2, and no Supabase project exists yet. **Until it
does, the site must not be pointed at the live domain**, because a care company that
silently swallows enquiries from worried families does more damage than one with an old
WordPress site.

Everything else on this page is secondary to that sentence.

---

## WHAT I FIXED

### Accessibility — WCAG 2.2 AA (treated as highest priority)

**Colour contrast.** Angels Red `#E74C3C` measures **3.82:1 on white**. That clears the
3:1 bar for large text and non-text, and fails the 4.5:1 bar for normal text — so every
primary button label, footer heading and small red link on the site was below the legal
standard. The brand colour is unchanged; what changed is where it may appear.

| Element | Before | After |
|---|---|---|
| Primary button label | white on `red` — **3.82:1** | white on `red-dark` — **5.07:1** |
| Button hover | 5.07:1 | white on `red-deep` — **7.07:1** |
| Footer headings | red on charcoal — **3.97:1** | `red-tint` on charcoal — **11.41:1** |
| Eyebrow pills / chips | `red-dark` on `red-soft` — **4.46:1** | `red-deep` on `red-soft` — **6.22:1** |
| Small red text & links | **3.82:1** | `red-dark` — **5.07:1** |
| Tick glyphs | red on `red-soft` — **3.36:1** | `red-deep` — **6.22:1** |
| Hero card label | `greylt` on white — **2.64:1** | `ink-mute` — **4.99:1** |
| Footer legal line | `white/45` — **4.27:1** | `white/60` — **6.38:1** |
| 404 numeral | `red-tint` on white — **1.33:1** | `red` (72px = large) — **3.82:1** |

`#E74C3C` is kept everywhere it legitimately passes: Fraunces accent words in 36–48px
headlines, 24px+ stat values, every icon, decorative fills. Each was classified by reading
its actual font-size and weight. The rule is now written into `docs/DESIGN-SYSTEM.md` §1a
and enforced by check 11.

**Keyboard and screen reader.** There was no skip link, no visible focus indicator
anywhere, and the service modal was a plain `<div>` — a keyboard user who opened it tabbed
straight into the page behind and had no way back. LandingPage, RegionPage and JoinTeam had
**no `<main>` landmark at all**. The mobile menu button was labelled hardcoded English
"Menu" on Spanish pages. All fixed: skip link, `:focus-visible` ring, full dialog semantics
with focus trap and restore, `<main id="main">` on all six public pages, bilingual labels,
`aria-pressed`/`lang` on the EN/ES toggle, 44px touch targets.

**Motion.** `prefers-reduced-motion` was ignored entirely. The hero animations are
large-displacement `translateY`, exactly what provokes vestibular symptoms in this
audience. Now honoured — verified in a browser with the setting on.

**axe-core: 4 serious/critical → 0 violations at any impact**, across 14 route/language
combinations.

### Legal & RGPD

Three consent checkboxes asked users to "accept the privacy policy" — a document that did
not exist, on a site collecting Article 9 special-category health data about vulnerable
people. Built `/privacy`: bilingual, ten sections covering controller identity, categories
collected, lawful basis under Art. 6 and 9, purposes, retention, recipients, transfers,
the seven data subject rights with the AEPD complaint route, cookies, and change
notification. Linked from all three consent boxes and the footer.

**No legal facts about the company were invented.** Eight `[LEE TO CONFIRM]` markers,
rendered as visible amber chips, mark everything only you can supply. See DECISIONS NEEDED.

### Data loss

`api.public.contact` accepted the homepage enquiry, **ignored the `data` argument**, and
returned success. Every landing-page contact enquiry was discarded — not an edge case in
private browsing, but 100% of submissions in every browser. Now persisted and tagged by
source. Storage failures now surface honestly instead of showing a false thank-you.

### Performance

| | Before | After |
|---|---|---|
| Landing-page JS | 1,239,591 B | **422,444 B (−66%)** |
| Gzipped over the wire | ~380 KB | **~125 KB** |
| Chunks | 1 | 70 |

Everything behind `/auth` is now lazy; the six public pages stay eager so there is no
loading flash where visitors land. recharts (363 KB) loads only for pages that draw charts.
The hero image was `loading="lazy"` — it is the LCP element, so that actively delayed the
metric it defines; now `eager` + `fetchpriority=high`. Explicit `width`/`height` throughout
to stop layout shift. The bundle budget now gates the entry chunk (460 KB) rather than the
total, because the old single 1.18 MB bundle passed a 1.6 MB *total* budget while being
entirely front-loaded.

### SEO

21 routes shared one static `<title>`. Now: per-route bilingual title, description, Open
Graph, Twitter card, canonical and hreflang; region pages get per-region titles and
`MedicalBusiness` JSON-LD with that region's real towns; generated `sitemap.xml` and
`robots.txt` (which disallows the authenticated platform routes); static site-wide JSON-LD
for crawlers that do not run JS.

Two font bugs found on the way: **Inter 800 was never loaded** despite `font-extrabold`
being used 34 times, so every heavy headline was a browser-synthesised fake bold; and
Fraunces was loading four roman weights when all six of its usages are italic.

### Security

`vercel.json` had a rewrite and no security headers at all. Added `X-Content-Type-Options`,
`Referrer-Policy`, `X-Frame-Options: DENY`, HSTS with preload, `Permissions-Policy`, asset
caching, and a CSP derived from what the app actually loads. **The CSP is tested, not
asserted** — check 16 replays the exact production headers over the real build and drives
all 10 routes through Chromium. All 10 render.

Bundle secrets scan: clean. Only the literal `mock_session_token` from the auth mock.

### Responsive

The landing page **scrolled sideways at 320px and 375px** — the two commonest phone
widths. Two causes: `info@angelsnursingcare.com` is a 26-character unbreakable word that
set a 363px min-content width inside a flex card; and the decorative hero blob hung 48px
past the viewport. Both fixed. 49/49 width × route combinations now clean.

### Content

Region pages listed **6 services while the landing page promoted 8** — Night Care and
Independent Living, the two just added, were missing from every region page. A family on
the Costa Blanca page would conclude overnight care is not offered on their coast. Now
driven from one canonical list.

Spanish addressed the reader as **tú** in the nav, hero, forms and wizard, and as **usted**
in the eight service descriptions — two authors on one page. Settled on tú (the established
majority, 25 "tu" vs 11 "su"). Broken Spanish grammar in the wizard corrected.

The assessment wizard **accepted care start dates in the past**. Now `min=today`.

### The gates (highest-leverage work)

The loop grew **10 → 24 checks**, with a dynamic scoreboard so it can never silently
shrink. Every fix above that could regress is now gated: contrast maths, external-asset
centralisation, a11y structure, axe-core in a real browser, SEO and structured data,
tested CSP, responsive overflow, form persistence, service-catalogue consistency,
contact-detail single-sourcing, design-system conformance, Spanish register, stale check
counts, and the gate table itself.

**Two of those gates were found to be lying, and both were my fault.** Round 7 found the
responsive check measuring the Suspense loading spinner for `/auth` instead of the login
page — my code-splitting commit made that route lazy and the harness never waited for it.
Round 8 found check 7 had silently dropped from 21 routes to 6 for the same reason. A gate
that cannot fail is worse than no gate, because it reads as evidence.

---

## DECISIONS NEEDED FROM LEE

### 1. Unverifiable business claims — currently live, written as design placeholders

None of these were supplied by you. **I have neither deleted nor quietly kept them.**
Every one is on the landing page in both languages.

| # | File:line | Current text | Proposed honest alternative |
|---|---|---|---|
| 1 | `LandingPage.tsx:58,238` | **"500+"** — "Families supported to stay in Spain" | Replace with a true figure, or drop the number: "Families across four costas" |
| 2 | `LandingPage.tsx:59,239` | **"100%"** — "Vetted, licensed & insured team" | Defensible if literally true of every hire. If so, keep. If not: "Every carer vetted, licensed and insured" |
| 3 | `LandingPage.tsx:56,236` | **"24/7"** — "A real person answers, any hour" | Only keep if someone genuinely answers at 3am. Otherwise "Extended hours, 7 days" |
| 4 | `LandingPage.tsx:154` | "we hire **fewer than 1 in 10** applicants" | A specific ratio you can evidence, or "a rigorous, multi-stage hiring process" |
| 5 | `LandingPage.tsx:171,177,183` + `336,338` | Testimonials attributed to **"Sarah W."**, **"James & Elena R."**, **"Margaret H."** | Real testimonials with consent, or clearly mark as illustrative. Fabricated reviews are an unfair-practice risk in Spain |
| 6 | `LandingPage.tsx:51,231` | Hero quote: *"They gave Dad his independence back — and gave us our sleep back."* | Unattributed but reads as a real client quote. Same decision as #5 |
| 7 | `LandingPage.tsx:48,153` | "**Licensed & insured in Spain**", "**Fully registered in Spain**, RGPD-compliant" | Regulatory claims. Confirm the registrations exist and are current |
| 8 | `LandingPage.tsx:134` | Assessment "usually **within 48 hours**" | A service level you can meet, or soften to "as quickly as we can" |

Two claims the audit brief listed are **not present** in the code and need no decision:
`120+ carers & nurses`, and `RN · Colegiada nº 29/8841`.

### 2. Privacy policy blanks — 8 markers on `/privacy`

CIF (company number) · registered address · data protection contact · retention period for
enquiries · retention period for care records · retention period for unsuccessful job
applications · list of data processors · hosting arrangement.

**Also needs a lawyer, not a guess:** whether Angels requires a formal DPO under Art. 37
(large-scale special-category processing is a trigger), and whether a Data Protection
Impact Assessment is required. Both turn on client volume only you know.

### 3. Partner logos

Cudeca, TCS, Heniam & Associates and Collyfer marks are reproduced from the live site.
Confirm each partnership is current and that Angels has permission to display each logo.

### 4. Spanish register

I settled the site on **tú** because that is what most of it already used. **Usted** is the
more formal option and some Spanish care providers prefer it when addressing elderly
clients and their families. Flipping wholesale is now a one-file change — your call.

### 5. Region photography

All four region heroes are generic Unsplash stock coastline. `DESIGN-SYSTEM.md` §3 calls
for real photography. Left in place (removing them leaves empty heroes) but they should be
replaced at the brand shoot.

---

## WHAT I COULD NOT FIX, AND WHY

**1. Enquiries do not reach the business.** The decisive issue, described in the verdict.
Needs the phase 2 Supabase backend; no project or credentials exist. `services/api.ts` now
carries a header warning so the mock is not mistaken for a working intake path.

**2. Every image breaks at DNS cutover.** All 14 brand assets — both logos, seven team
photos, the hero, four partner logos — are hotlinked from `angelsnursingcare.com/wp-content/`,
which *is* the WordPress site the domain currently points at. The moment you repoint DNS to
Vercel, that path is served by this SPA, which has no `/wp-content`, so **every image 404s
at exactly the moment the new site goes live, including the header logo**. Degradation is
graceful (logo falls back to a Heart mark and wordmark text) but it launches with no
photography.

I mitigated but could not finish it: all 14 URLs are centralised in `config/assets.ts`
behind one `WP_UPLOADS` constant, so vendoring them into `public/brand/` is a one-line
change. I could not download the files — this sandbox's egress allowlist blocks
`angelsnursingcare.com`. **This must be done before cutover.**

**3. External asset availability is unverified.** All 14 URLs returned `000` from here, but
so did `example.com`, so that is the sandbox allowlist and not evidence the assets are
broken. I make no claim either way.

**4. WebKit and Firefox are untested.** Neither is in this image and
`npx playwright install webkit` fails against the same egress block. The brief specifically
flags WebKit for an iPhone/iPad-heavy audience. The two responsive bugs I fixed are
layout-engine-independent, but **Safari should be checked by hand before launch.**

**5. LCP and CLS are not measured numerically.** A real Lighthouse trace needs network
access. The structural causes are fixed and evidenced by byte counts, but read the actual
metrics off the Vercel preview.

**6. TypeScript `strict` is not enabled.** Cost measured precisely: **14 errors across 4
files, zero in the public site** — 7 in `HRPersonnel.tsx`, 4 in `api.ts`, 2 in
`shiftService.ts`, 1 in `Settings.tsx`. Eight are trivial implicit-`any` annotations, but
the `api.ts` and `shiftService.ts` ones are genuine type weaknesses in the legacy platform,
which has **no test coverage**. Silencing a `string | undefined` unsupervised risks masking
a real defect. Your call; the cost is now known.

**7. Latent bug in the legacy scheduler — worth a look.** `services/shiftService.ts:73-74`
assigns `slot.startTime` / `slot.endTime` (`string | undefined`) to required `string`
fields. A care-plan slot missing either produces a draft shift with `undefined` times.
Non-strict TypeScript hides it. Not in the public site, not fixed for the reason above.

**8. Browser-native validation messages are not bilingual.** Native `required` / `type=email`
messages follow the *browser's* language, not the page's, so an English-browser user
reading the Spanish site sees English errors. Fixing properly means custom validation UI on
every field across three forms — a substantial rewrite with regression risk on the critical
enquiry path, which I judged wrong to do unsupervised. Impact is limited (Spanish users
generally have Spanish browsers). Recommended if you want full polish.

**9. Soft 404s.** Unknown paths return HTTP 200 with the 404 page, inherent to the SPA
rewrite. Search engines may index them. Only fixable with prerendering or an edge function.

---

## MEASURED RESULTS

| Metric | Before | After |
|---|---|---|
| Verify checks | 10 | **24** |
| Verify state | 10/10 | **24/24 GREEN** (from clean `npm ci`) |
| axe-core serious/critical | 4 | **0** |
| axe-core, any impact | 8 rules | **0** |
| Contrast failures (computed) | 7 pairs | **0** |
| Landing-page JS | 1,239,591 B | **422,444 B (−66%)** |
| Total JS | 1.18 MB (1 chunk) | 1.22 MB (70 chunks) |
| Routes with unique meta | 0 | **all public routes, EN + ES** |
| Security headers | 0 | **6, CSP browser-tested** |
| Responsive overflow failures | 2 (320px, 375px) | **0 / 49 combinations** |
| Form paths proven to persist | 0 | **8** |
| Region services listed | 6 of 8 | **8 of 8** |
| Privacy policy | did not exist | **bilingual, 10 sections** |

---

## RECOMMENDED NEXT ACTIONS, RANKED BY IMPACT

1. **Do not point the domain at this site until enquiries can reach you.** Stand up the
   phase 2 Supabase backend and wire the four forms to it. Everything else is cosmetic
   next to a family whose request vanishes.
2. **Vendor the 14 brand images into `public/brand/`** and change `WP_UPLOADS` in
   `config/assets.ts`. One line, but the site launches without a logo if it is skipped.
3. **Work through DECISIONS NEEDED §1** — the eight unverifiable claims. These are the
   sentences a regulator or an unhappy family would quote back at you.
4. **Have a Spanish data protection professional review `/privacy`** and fill the eight
   blanks.
5. **Check the site on a real iPhone.** WebKit is the one engine I could not test.
6. **Read LCP and CLS off the Vercel preview** to confirm the performance work landed.
7. Consider TypeScript `strict` (14 errors) and the `shiftService.ts` typing bug, before
   the scheduler is relied on operationally.

---

*Every claim in this report is traceable to a command run during the audit. Where something
could not be verified, it says so.*
