# Build plan

Source of truth for what is built and what is next. Update it in every pull request.
The full reasoning is in `docs/PLATFORM-BRIEF.md`. This file is the working view.

## How work runs

- One slice per session. A slice is one file in `docs/briefs/`, small enough for one pull request.
- Branch name: `slice/<id>-<short-name>`. Open a **draft** pull request. Never push code to `main`.
- Run `npm run verify` until it reports 10/10 GREEN. Paste the scoreboard in the pull request.
- A reviewer (Claude, working for Lee) checks the pull request against the brief before the next slice starts.
- Anything Lee must decide goes in `docs/QUESTIONS.md`. Do not guess.

## Report format (pull request description)

1. What changed, in plain words.
2. Brief checklist, each item marked done / partly / not done.
3. `npm run verify` result.
4. What was not done and why.
5. Questions added to `docs/QUESTIONS.md`.

## Slices ready now (no input needed from Lee)

| Id | Slice | Depends on | Status |
|----|-------|-----------|--------|
| WS1 | Brand, tokens, logo, regions | none | done |
| WS2 | Prices flow: form, prices page, booking, request | WS1 | done |
| WS3 | Careers, apply and applicant routing | WS1 | done |
| WS4 | Service pages (six, data-driven) | WS1 | done |
| WS5 | The app page and Ask Angels page | WS1 | done |
| WS6 | Homepage, version 1 (`Main.dc.html`) | WS1, WS2, WS4 | done |
| WS7 | Staff app refresh: new look and regions on the old dashboards | WS1 to WS6 | ready after those |

All of WS1 to WS5 use the existing `services/api.ts` as the only data door, so each form saves
through one function that Supabase replaces later. Do not deepen the localStorage dependency.

## Phases from the platform brief (later)

| Phase | What | Blocked on |
|-------|------|-----------|
| 0 | Foundations: EU database, real login, roles, regions, audit log, Resend, forms saving | Lee creates the database project and Resend account |
| 1 | People and documents, signing, staff joining, recruitment pipeline in the database | "Member" or "client", signer authority, contract wording |
| 2 | Rota and clock-in | Carers' phones, cover rules, pilot region |
| 3 | Care records and home tablet | Tablets, medication consent wording |
| 4 | Money: rate card, weekly run, sign-off, Verifactu, cards | IVA per service, payment provider, limits |
| 5 | Family and member dashboards, video | Calling hours, lawyer's line on video |
| 6 | Autopilot: Ask Angels on website, WhatsApp, email | AI account, WhatsApp business account |
| 7 | Welfare calls and the ICE link | Prices, ICE agreement |

Briefs for phases 0 to 7 are written just before each starts. Do not start a phase without one.

## Done so far

- Public site in Pure Angels (July 2026).
- Handoff pack, brand files and design references added 18 Nov 2026.
- **WS1 to WS6 built, 18 Nov 2026**, as six stacked branches with draft pull requests
  (each based on the previous slice's branch, since none has merged yet):
  - `slice/ws1-brand` — PR #1. New logo, button red (`#C93B2C`), live regions
    (Almería, Murcia, Alicante) with Costa del Sol "opening soon".
  - `slice/ws2-prices-flow` — PR #2 (base `slice/ws1-brand`). `/get-prices`, `/prices`,
    `/book`, `/request`; `config/rates.ts`, `config/mockSlots.ts`,
    `api.priceRequest.create`.
  - `slice/ws3-careers` — PR #3 (base `slice/ws2-prices-flow`). `/careers`,
    `/careers/apply`; `config/recruitment.ts` (routing + the 2-day/4-day reminder
    rule, pure and unit-tested); added `vitest` and an `npm test` script (first test
    runner in this repo — `scripts/verify.mjs`'s 10 checks are unchanged). Amended
    after Lee's answers (questions 2–6): all four roles now advertised in all three
    areas with no pay shown anywhere, two separate consents (required application
    consent + optional 12-month future-vacancies consent), and the thank-you screen
    promises a reply within two working days.
  - `slice/ws4-services` — PR #4 (base `slice/ws3-careers`). `pages/ServicePage.tsx` +
    `config/services.ts`, route `/services/:slug` for all six services.
  - `slice/ws5-app-ask` — PR #5 (base `slice/ws4-services`). `/app` and `/ask-angels`;
    added both to the header nav and footer.
  - `slice/ws6-homepage` — PR #6 (base `slice/ws5-app-ask`). `pages/LandingPage.tsx`
    rebuilt to match `Main.dc.html` (version 1, per Lee's answer to question 1):
    hero, services (cards link to their `/services/:slug` page, old 8-card modal
    removed), how it works, the app teaser (links to `/app`, reusing the tablet/phone
    mockups from WS5's `AppPage.tsx`), a "Get your prices" teaser that links to
    `/get-prices` instead of duplicating the form, areas (Almería/Murcia/Alicante live,
    Costa del Sol opening soon), a welfare-calls banner, a simplified team section,
    an enquire block and a careers teaser linking to `/careers`. One `<h1>`, a
    per-page `<title>`/meta description.
  - Every slice: `npm run verify` 10/10 GREEN, EN/ES parity, 320px/1440px checked in a
    browser. Each PR's description (and follow-up comments, where a slice was later
    amended or merged forward) has the full report.
  - **`origin/main` was merged forward** through all six branches (WS1 → WS2 → … →
    WS6) partway through the build, once Lee had answered questions 1, 2–6 and 4 in
    `docs/QUESTIONS.md` and the WS3/WS6 briefs were updated accordingly; the only
    conflicts were in `CHANGELOG.md` and `docs/BUILD-PLAN.md` (both resolved by
    keeping every entry, newest first) — no code conflicts.
  - **Merge order matters**: merge PR #1 first, then #2, #3, #4, #5, #6 in that order
    (or rebase later ones) — each branch's diff only makes sense on top of the one
    before it.
  - Nothing was guessed: Lee has since answered questions 7, 8 and 9 (prices page
    shows the chosen service plus a button to the full rate card, matching what WS2
    already shipped; the fifth "opening soon" region is Costa Blanca North, Dénia and
    Calpe; the legal entity is Andalucia Nursing Care, S.L.U., CIF B09987256, Mojácar).
    `slice/ws1-brand` was amended with both of these once the answers landed (see its
    PR #1 and the amendment entry in `CHANGELOG.md`), then merged forward through
    WS2–WS6. `[Lead nurse name]` and the family quote placeholder are still open.
    `docs/LEGAL-CHECKS.md` lists everything a lawyer/gestor must still sign off before
    the recruitment flow or any public form takes real data.
