# Changelog

All notable changes to the Angels Nursing Care platform. Newest first.

## 2026-11-18 — WS2: Prices flow
- New `/get-prices` form (care type, who it's for, area, timing, contact details, three
  separate consents for privacy/health information/contact). Saves through the new
  `api.priceRequest.create` **before** the prices page is shown.
- New `/prices` page: shows the chosen service's price plus the full comparison grid
  (home help, live-in, respite, dementia, nursing "priced after assessment", welfare calls
  "coming soon"), all from a single `config/rates.ts`. Redirects to `/get-prices` if opened
  directly (no submitted enquiry in the page's navigation state).
- Costa del Sol (and any out-of-area answer) gets an honest "we're not there yet" message
  instead of prices, with a link straight to `/request` — no slots are shown.
- New `/book` page lists open assessment times from `config/mockSlots.ts` (a pure
  `area -> days/slots` function standing in for the future lead-nurse diary) for Almería,
  Murcia and Alicante only; booking a slot calls `api.appointment.create` with
  `routeTo: "lead_nurse"`.
- New `/request` page ("Ask us to arrange it", or no local team yet) saves through the same
  `api.appointment.create` with `routeTo: "office"`, and confirms with both office phone
  numbers.
- "Get prices" linked from the header nav (desktop + mobile) and the homepage hero.

## 2026-11-18 — WS1 amendment: Costa Blanca North region, legal entity in footer
Per Lee's answers to `docs/QUESTIONS.md` #8 and #9:
- Added **Costa Blanca North** (Dénia, Calpe) as a second "opening soon" region,
  alongside Costa del Sol — no booking slots, same honest "not there yet" treatment
  everywhere a region list already handles `status: "comingSoon"` (get-prices form,
  careers form, booking page, prices page). Alicante stays live and unchanged.
- The shared public footer now shows the real legal entity instead of the old
  placeholder value: **Andalucia Nursing Care, S.L.U. · CIF B09987256 · Avenida la Luz
  (CC El Zoco) 16, 04638 Mojácar, Almería**, in EN and ES. The brand name stays
  "Angels Nursing Care". (The internal staff app's own copyright line and mock
  finance settings still show the old value — that's WS7's job.)

## 2026-11-18 — WS1: Brand, tokens, logo, regions
- Added the November 2026 design tokens to `tailwind.config.js`: `warm` page background
  and `status.ok/due/info` (+ soft variants), alongside the existing `red-dark/deep/soft/tint`.
- Buttons and small red text now use `#C93B2C` (`red-dark`); `#E74C3C` stays for the logo,
  icons, large headline accents and key stat numbers — passes 4.5:1 white-on-button contrast.
- Swapped the public header/footer/login logos and the favicon for the real brand files in
  `public/brand/` (horizontal + white SVGs, app icon), replacing the old WordPress CDN URLs.
- Regions re-cut to match where Angels actually operates: **Almería, Murcia, Alicante** are
  live; **Costa del Sol** shows an "opening soon" badge with no booking CTA (register
  interest instead). Old slugs (`costa-blanca`, `costa-almeria`, `costa-calida`) redirect to
  their new region pages. All "Costa Blanca"/"Costa Cálida" wording removed from the public
  site, EN and ES.

## 2026-07-27 — Frontend parity batch (old-site features restored)
- Landing services expanded to EIGHT with click-through detail modals (long description
  + 5 clinical benefits each): Home Help, Private Nursing, **Night Care** (restored),
  Dementia, Post-op, Respite, Live-in, **Independent Living** (new, matches WordPress).
- New 'Your Angels' team section (7 real team members with photos from the live site)
  + partner logo strip (Cudeca, TCS, Heniam & Associates, Collyfer).
- Careers application deepened: availability chips, own-car/driving-licence, experience
  range, qualifications field, CV-by-email-after-vetting note.
- /auth login page fully restyled to Pure Angels (logic unchanged; real auth in phase 2).
- All bilingual EN/ES. Verify loop: 10/10 GREEN.

## 2026-07-27 — Full 4-step assessment booking wizard restored
- /appointment-request rebuilt as the multi-step wizard from the original app, now in
  Pure Angels: self/family toggle, requester vs patient details, visual care-type cards
  (Home Help, Private Nursing, **Night Care**, Live-in), anticipated start date, situation
  step with RGPD consent, animated progress bar. Bilingual EN/ES; still submits through
  services/api.ts (api.appointment.create) — Supabase-ready.

## 2026-07-27 — Pure Angels re-theme (full public site)
- Re-themed the entire public site to the locked **Pure Angels** design: crisp white,
  Angels Red #E74C3C, charcoal #23262B; Inter extrabold headlines with a single Fraunces
  italic accent word. Pages: LandingPage, RegionPage, RequestCare, JoinTeam, NotFound,
  PublicShell (nav/footer).
- Real brand assets wired in: official logo SVGs from angelsnursingcare.com (with text
  fallback), team photos (Nikki, Helen, Shannon, Jayne), hero photography.
- Real contact details everywhere via a single BRAND constant: +34 711 080 462,
  +34 850 993 849, info@angelsnursingcare.com. Tagline: Lifestyle Supported Living.
- Numeric red scale preserved in Tailwind config so legacy dashboard styling is unaffected.
- All form/API wiring untouched (contact, care request, job application still submit
  through services/api.ts). Verify loop: 10/10 GREEN.

## 2026-07-26 — Cleanup & full-project quality loop
- **Removed all AI-builder traces**: deleted `metadata.json` (AI Studio manifest); repo-wide
  scan for third-party builder scaffolding is now enforced by verify check #2.
- Removed orphan component `components/StatCard.tsx` (imported nowhere).
- Verify loop upgraded to **full-project scope**: every check now sweeps the entire
  repository (backend included where relevant), and check #8 now proves *exact* EN/ES
  key parity across the 900-line `config/translations.ts`, not just per-page copy objects.
- Added `CHANGELOG.md` to the required documentation set (verify check #10).

## 2026-07-26 — Documentation & quality gates
- Added README.md (rewritten), CLAUDE.md, docs/DESIGN-SYSTEM.md, docs/ARCHITECTURE.md,
  docs/ROADMAP.md, docs/QUALITY-GATES.md.
- Added `npm run verify` — the 10-check quality gate. Rule: 10/10 GREEN or it doesn't ship.
- Design direction locked: **Pure Angels** (white + Angels Red #E74C3C + charcoal).

## 2026-07-26 — Foundation repair & public site rebuild
- Replaced Tailwind CDN + AI-Studio import-map with build-time Tailwind 3 + PostCSS.
- Removed server-only packages (express, cors, fs, path) from the frontend package.json.
- HashRouter → BrowserRouter with `vercel.json` SPA rewrite (clean, SEO-friendly URLs).
- Rebuilt public site bilingually (EN/ES): LandingPage, RegionPage (replaces 4 duplicated
  Costa pages), RequestCare + JoinTeam (replace old public forms), shared PublicShell.

## Pre-history
- Original repository: AI Studio export of the Angels platform (localStorage mock API,
  legacy Express backend + Prisma schema kept under `backend/` as phase-2 reference).

## 2026-11-18
- Added the handoff pack: `docs/PLATFORM-BRIEF.md`, `docs/BUILD-PLAN.md`, `docs/QUESTIONS.md`, slice briefs in `docs/briefs/`.
- Added brand files in `public/brand/` and website design references in `docs/design/website/`.
- Updated `CLAUDE.md` and `docs/DESIGN-SYSTEM.md` for the new logo, regions and working method.
