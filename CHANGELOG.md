# Changelog

All notable changes to the Angels Nursing Care platform. Newest first.

## 2026-07-27 — Overnight readiness audit

Four-round audit against docs/OVERNIGHT-AUDIT.md. Full working record in
`docs/AUDIT-LOG.md`; the headline document is `docs/AUDIT-REPORT.md`.

**Accessibility (WCAG 2.2 AA).** Angels Red #E74C3C measures 3.82:1 on white and fails
AA for normal text — every primary button label, footer heading and small red link was
below standard. Brand colour unchanged; where it may appear is now governed by
DESIGN-SYSTEM §1a. Added skip link, visible focus ring, `<main>` landmarks on all six
public pages, full dialog semantics + focus trap for the service modal, bilingual
menu labelling, and `prefers-reduced-motion`. axe-core now reports **0 violations at any
impact across 14 route/language combinations**, up from 4 serious/critical.

**Legal.** Three consent checkboxes promised a privacy policy that did not exist while
collecting Article 9 health data. Added `/privacy`, bilingual, with every company-specific
fact marked `[LEE TO CONFIRM]`.

**Data loss.** `api.public.contact` accepted every homepage enquiry, discarded it, and
returned success. Now persisted. Storage failures surface honestly instead of showing a
false thank-you.

**Performance.** Route-level code splitting: landing-page JS **1,239,591 B → 422,444 B
(−66%)**. Explicit image dimensions; hero promoted to LCP priority.

**SEO.** Per-route bilingual metadata, Open Graph, canonical, hreflang, generated
sitemap.xml + robots.txt, and MedicalBusiness JSON-LD asserting only sourced facts.

**Security.** Full header set on vercel.json including a CSP that is tested in a real
browser on all 10 routes rather than assumed.

**Responsive.** Landing page scrolled sideways at 320px and 375px; fixed. 49/49
width×route combinations clean.

**Content.** Region pages listed 6 services while the landing page promoted 8 — Night
Care and Independent Living were missing from every region. Spanish settled on one
register (tú) after the parity batch introduced usted-form copy. Broken Spanish grammar
in the wizard corrected.

**Quality gates.** The verify loop grew **10 → 23 checks**, with a dynamic scoreboard so
it can never silently shrink. New gates cover contrast, external-asset centralisation,
a11y structure, axe-core, SEO, CSP, responsive, form persistence, service-catalogue
consistency, contact-detail single-sourcing, design-system conformance, Spanish register,
and stale check counts in docs.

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
