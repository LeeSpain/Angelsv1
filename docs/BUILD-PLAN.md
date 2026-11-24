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
| WS7 | Staff app refresh: new look and regions on the old dashboards | WS1 to WS6 | done |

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

## The app build (from 24 Nov 2026)

The signed-in app is now built screen by screen from `docs/design/app/` (the 25-screen dashboards
canvas). The old dashboards are being retired one at a time. Lee creates the database after the
screens exist, so screens use the canvas's sample day (`config/sampleDay.ts`) until phase 0.

| Id | Slice | Status |
|----|-------|--------|
| APP1 | New frame, per-role tabs, owner overview, lead nurse today, Nicki all regions, Tracy sign-off, carer today | done |
| APP2 | Lead nurse diary, Messages | done |
| APP3 | Tracy staff joining, Nicki step-through to a client | done |
| APP4 | Carer visit (five parts), live-in home tablet | done |
| APP5 | Member (tablet, phone, laptop), Family (laptop, phone) | done |
| APP6 | Lee's emails and notifications, video calls, Angels Remote, ICE card | done |
| APP8 | Click-through audit, one client record under Clients, Nicki as clinical advisor, phone and tablet fit | done |
| APP9 | Gaps for carers, families, members, office and applicants: messages, late and swap requests, incident log, enquiries list, requests inbox, care plan view, notice choices, application status | done |
| APP7 | Old dashboards retired: Clients, Rota, Team, Recruiting, Money, Documents, Settings, carer rota and profile rebuilt in the new frame | done |

## Done so far

- APP9 (24 Nov 2026): built what each person was missing. New screens `/enquiries`, `/incidents`,
  `/requests`, `/carer-messages`, `/report-incident`, `/family/messages`, `/family/notifications`,
  `/member/plan`, `/member/messages`, `/careers/application`. All records go through
  `services/api.ts` (threads, requests, incident log, enquiry steps, prefs). Tested end to end as
  carer, family, member and office; swept in EN and ES at 390, 768, 1024 and 1440; every link and
  button followed as every role. Not real yet: no database or email, so records stay in the
  browser they were typed in. Lee to answer questions 10 and 11 in `docs/QUESTIONS.md`.
- APP8 (24 Nov 2026): crawl of every link and button as every role, with nothing left that goes
  nowhere; `/clients/:id` is the one client record (the sample `ClientRecord` screen and its tab
  were removed); the `regional_manager` role is now Nicki as clinical advisor with read-only
  oversight; guards tightened so each role only sees links it can open; all screens checked at
  390, 768, 1024 and 1440px. The carer's live-in tablet screen still scrolls (it holds a full day).
- APP7 (24 Nov 2026): **the old dashboard system is gone.** Clients (with website enquiries), Rota,
  Team (with leave), Recruiting, Money (invoices, expenses, download), Documents, Settings and the
  carer's "My rota" and "Me" were rebuilt in the same frame, layout and components as the canvas
  screens, EN and ES, on real records from `services/api.ts`. The top bar, menu and page content now
  share one centred 1440px grid. The rota refuses a carer whose documents are not verified.
  Deleted: every old page (`Dashboard`, `Clients`, `Schedule`, `HRPersonnel`, `FinanceROI`,
  `AccountantDashboard`, `Documents`, `Settings`, `Messages`, `Applications`, `AIAssistant`,
  `StaffPortal`, `StaffVisitApp`, both onboarding forms), `Layout`, `StaffTranslator`, the old
  message, chat and contract components, and three unused packages (`@google/genai`,
  `react-signature-canvas`, `recharts`). Old addresses redirect to the new ones.
  Deliberately dropped, not rebuilt: the AI assistant settings screen, theme and "visual assets"
  controls, the demo "fiscal" reports and charts, pay rates on staff records, and the old joining
  links that collected ID and bank details into the browser (now a "not active yet" page).
  The note above this one saying old screens remain is superseded.
- APP3 to APP6 (24 Nov 2026): the remaining 17 canvas screens. Staff joining, client record
  (step-through), carer visit in five parts, live-in home tablet, member dashboard with the ICE
  card, member home tablet, family dashboard, three video screens, emails and notifications, and
  Angels Remote. **All 25 canvas screens plus the owner overview are built, in EN and ES.**
  Members, the home tablet and Angels Remote have no login yet and are reached through the
  owner's "View as". Everything is on the canvas's sample day; taps are held on screen only and
  nothing is saved, sent or charged. What was left out is listed in `docs/design/app/README.md`.
  Not rebuilt (still the old screens, inside the new frame): Clients, Rota, Team, Money,
  Documents, Settings, Recruiting, Accountant view, the old staff portal and onboarding forms.
  `components/Layout.tsx` and `pages/Messages.tsx` are no longer routed and can be deleted.
- **Next: phase 0** (database, real login with passwords checked, roles for member and remote
  caller, forms saving, audit log). Blocked on Lee creating the Supabase project and Resend account.
- APP2 (24 Nov 2026): lead nurse diary (week grid on laptop, list by day on phone) and the new
  Messages screen (family, staff and team conversations, staff-only notes). Replies are kept in
  memory only; nothing is sent. The old Messages page is no longer routed. 8 of 26 screens built.
- APP1 (24 Nov 2026): app designs added to the repo; new app frame with a menu per role; owner
  overview (designed in code, not on the canvas), lead nurse today, Nicki all regions, Tracy weekly
  sign-off and carer today built in EN and ES; owner "View as". 6 of 26 screens built. Old screens
  still open inside the new frame. See `docs/briefs/APP1-role-screens.md`.

- WS9 (19 Nov 2026): full staff app redesign (home, sidebar, headers, plain wording, red actions).
- WS8 (18 Nov 2026): demo-only Quick access sign-in, draft legal pages, staff job-applications list.
- Public site in Pure Angels (July 2026).
- Handoff pack, brand files and design references added 18 Nov 2026.
- **WS1 to WS7 built, 18 Nov 2026**, as seven stacked branches with draft pull
  requests (each based on the previous slice's branch, since none has merged yet):
  - `slice/ws1-brand` — PR #1. New logo, button red (`#C93B2C`), live regions
    (Almería, Murcia, Alicante). Amended twice after Lee's answers landed (questions
    8–9): a fifth region, Costa Blanca North (Dénia, Calpe), shown "opening soon"
    next to Costa del Sol, no booking slots, EN and ES, Alicante unaffected; and the
    real legal entity — Andalucia Nursing Care, S.L.U. · CIF B09987256 · Avenida la
    Luz (CC El Zoco) 16, 04638 Mojácar, Almería — in the shared public footer,
    replacing the `[Legal company name]` placeholder.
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
    `/get-prices` instead of duplicating the form, areas (now five cards: Almería,
    Murcia and Alicante live, Costa del Sol and Costa Blanca North "opening soon"),
    a welfare-calls banner, a simplified team section, an enquire block and a
    careers teaser linking to `/careers`. One `<h1>`, a per-page `<title>`/meta
    description.
  - `slice/ws7-staff-refresh` — PR #7 (base `slice/ws6-homepage`). The signed-in
    staff app (Dashboard, Clients, Schedule, HR Personnel, Documents, Messages,
    Finance & ROI, Accountant view, Settings, Staff Portal, visit app, onboarding)
    now looks and reads like the new public site — look and wording only, no new
    features, no data changes, per `docs/briefs/WS7-staff-app-refresh.md`:
    - The real Angels logo (`public/brand/`) replaces the old heart-icon-and-
      "Angels Care" placeholder in the sidebar and mobile header
      (`components/Layout.tsx`); the Settings-configurable logo override still
      takes priority over it.
    - Button red is now `#C93B2C` everywhere in the dashboard, via the shared
      `--primary`/`--ring` CSS variables (`index.css`, computed with the repo's own
      `hexToHsl`) rather than the lighter logo red — a one-line token change, zero
      per-page edits.
    - New `config/regions.ts`: `STAFF_REGIONS` (Almería, Murcia, Alicante) is now
      the only option in every region-assignment select (new client, new staff,
      staff onboarding, document scope) across `Clients.tsx`, `HRPersonnel.tsx`,
      `Documents.tsx`, `Dashboard.tsx`, `Schedule.tsx`, `AccountantDashboard.tsx`,
      `StaffOnboarding.tsx`, `ClientProfile.tsx` and the `Settings.tsx` regional-hub
      headings. "Costa Blanca", "Costa Almeria" and "Costa Calida" — the old
      descriptive coast names — no longer appear as a pickable option anywhere. A
      `displayRegion()` helper maps those three to their live province name for
      every table, badge, profile and filter comparison, so existing demo records
      (e.g. a staff member or client seeded with the old "Costa Blanca" value)
      keep showing and filtering correctly under "Alicante" — no stored data was
      touched. "Costa del Sol" is untouched everywhere it already appears (it is a
      real, distinct, genuinely-not-yet-live region, the same one the public site
      shows as "opening soon", not a legacy alias) but is no longer offered as a
      place to assign a new client, staff member or document; new-record defaults
      that used to be "Costa del Sol" now default to "Almería".
    - The Login page footer and `services/api.ts`'s finance-settings mock default
      now give the real legal entity (Andalucia Nursing Care, S.L.U. · CIF
      B09987256 · Mojácar) in EN and ES, matching the public footer, instead of
      the old "Angels Nursing Care S.L.".
    - Finance & ROI and the Accountant view now carry a small "Sample data" /
      "Datos de ejemplo" badge next to their figures; the demo numbers themselves
      are unchanged, and the illustrative per-region breakdowns use the three live
      region names instead of the old coast names.
    - Scope note, not a gap: this dashboard was not internationalized before this
      slice (most of its UI text is plain English and bypasses `t()` entirely,
      e.g. `Layout.tsx`'s nav labels). Retrofitting the whole app's i18n is a
      separate, much larger job than "look and wording only" — only the strings
      this slice introduced or changed are bilingual.
  - Every slice: `npm run verify` 10/10 GREEN, `npm test` passing, EN/ES parity
    (for the strings each slice touched), 320px/1440px checked in a browser. Each
    PR's description (and follow-up comments, where a slice was later amended or
    merged forward) has the full report.
  - **`origin/main` was merged forward through all branches twice** during the
    build: first through WS1–WS6 once Lee had answered questions 1, 2–6 and 4,
    then again through WS1–WS6 (and WS7 built fresh on top) once Lee answered
    questions 7, 8 and 9. Conflicts were only ever in `CHANGELOG.md` and
    `docs/BUILD-PLAN.md`, resolved by keeping every entry from both sides, newest
    first — no code conflicts.
  - **Merge order matters**: merge PR #1 first, then #2 through #7 in that order
    (or rebase later ones) — each branch's diff only makes sense on top of the one
    before it.
  - Nothing was guessed. `docs/QUESTIONS.md` has nine answered questions and none
    open. `[Lead nurse name]` and the family quote placeholder are still the only
    open content placeholders, left deliberately until Lee supplies the facts.
    `docs/LEGAL-CHECKS.md` lists everything a lawyer/gestor must still sign off
    before the recruitment flow or any public form takes real data.
- **No phase-0+ work has started.** WS1–WS7 are all public-site-and-dashboard
  polish on the existing mock `services/api.ts`/localStorage data door; the real
  database, login, roles and audit log (Phase 0) are still blocked on Lee creating
  the Supabase project and Resend account, per the phases table above.
