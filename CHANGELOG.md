# Changelog

## 2026-12-02 — Click-through dashboards, carer time off
- Every number tile and list row on the Owner, Nicki, Lead Nurse, Tracy sign-off and Carer home screens now opens the screen where you act on it (money, rota, team, incidents, enquiries, joining). Exceptions and Clean tiles on sign-off filter the table; status chips such as "Check hours" go to the right screen.
- Carer: Today shows the carer's own visits when the account is linked to a staff record, a Time off card, and an "I am unwell today" button. My rota has a holiday summary, a day count and a clash warning when asking for time off, a Withdraw button, "Can't make it" beside "Ask to swap" on each visit, and a message-the-office link.
- Office: a fourth live count, "Time off to answer"; each leave request shows how many visits need cover with a link to the rota; new request types "can't make it" and "sick today" appear in Requests.
- Open question 13 (holiday allowance, out-of-hours sick cover, extra carer features).

## 2026-11-24 — CV upload, live-in care anywhere in Spain, area image prompts
- Apply form: an optional CV (PDF or Word, up to 5 MB) with checks for the wrong kind and too large a file. The lead nurse downloads it from Recruiting. It is deleted when an application is closed unless the applicant ticked the keep box. Until the database exists the file stays in the browser it was sent from.
- Live-in care can be arranged anywhere in Spain, at extra cost. Said the same way on: the Get prices form (new "town" box and note), the price page (live-in price in our areas, extra costs elsewhere, no amounts), the request form (now pre-filled from the prices form), the live-in service page FAQ, every area page, and the homepage Areas section. Coming-soon area pages now list only live-in care as available. Staff: enquiries outside our areas are flagged "quote the extra costs"; Clients, Team and Rota have an "Elsewhere in Spain" region (Resto de España).
- `docs/design/IMAGE-PROMPTS.md`: Gemini prompts for the five area hero images and a separate Careers photo. Area pages use `public/images/regions/<area>.jpg` once it exists and the current stock photo until then.

## 2026-11-24 — Areas and Careers redesigned with visuals, fewer boxes
- Homepage "Where we care": a map of the south-east coast with a pin for each area (red = caring now, hollow = opening soon) and the five areas as one plain list instead of five boxes. Hovering a row lights its pin. On phones the map comes first.
- Careers: a photograph beside the opening words; one area switch (Almería, Murcia, Alicante) and one button per role instead of twelve small buttons; a picture of a carer's phone instead of four bordered columns.
- Apply page: removed the "Where your application goes" panel (with its [Lead nurse name] placeholders) and the call prompt; the form is now one centred column.
- Roles can now carry a starting pay line (`pay` in `config/recruitment.ts`). Empty until Lee supplies the figures (QUESTIONS 10), so nothing new shows.

## 2026-11-24 — APP9: the gaps found by walking through as each person
- Carers: a Messages tab to their lead nurse, a "Running late?" button (10, 20 or 30 minutes), an incident report form, and "Ask to swap" on a shift. One bottom menu on every carer screen.
- Families: messages with the team, a form to ask for a change, and a page to choose which notices they want (saved; nothing is sent until email exists, and the page says so).
- Members: their care plan in plain words with "I agree" or "I want to talk about it", "I am out today", ask to change a visit, messages, and care feedback that is saved. Photo placeholders for the carer.
- Office: an Enquiries list (price requests, appointments and phone enquiries typed in, moved through five steps), an Incidents and complaints log (an outcome is required to close one), and a Requests inbox for everything carers, families and members send.
- Home screens for Lee, Nicki, lead nurses and Tracy now start with three live counts: new enquiries, requests to answer, incidents open.
- Applicants: a "Where is my application?" page. The apply page no longer says a confirmation was emailed, because no email is sent yet.
- Legal: `docs/LEGAL-CHECKS.md` now records the new pay-in-adverts law (19 Nov 2026) as not done, and two questions were added for Lee.
- Still true: there is no database or email. Everything above is saved in the browser it was typed in, so a carer's phone and the office computer do not see each other's records yet.

## 2026-11-24 — APP8: everything connects; one client record; Nicki as clinical advisor; phone and tablet fit
- Every link and button on the public site and in the app was followed as every role. Fixed: the footer link to a section that did not exist, links that bounced a lead nurse back to her home, and a link shown to roles who could not open it.
- The separate sample "Client record" tab is gone. Clients is one list; each client opens a full record with nine working tabs (overview, care plan, visits, medication, family, care team, messages, documents, invoices) on real records. Notes, care plan tasks, medicines and contacts can be added.
- Nicki's view is clinical oversight: she sees clients, team, rota, recruiting, joining, money (read-only), messages, documents and emails (read-only). Family conversations are read-only for her and for Lee, with staff-only notes. Welfare calls are no longer in her menu.
- Phone and tablet: every screen tested at 390, 768, 1024 and 1440 wide with no sideways scrolling. The member's home tablet screen fits one screen in both directions. Small tap targets enlarged to 44px.

## 2026-11-24 — APP7: old dashboards retired
- Clients, Rota, Team, Recruiting, Money, Documents, Settings and the carer's rota and profile rebuilt in the new frame and layout (EN and ES). Every signed-in screen now shares one layout.
- Top bar, menu and content aligned on one centred grid. Owner menu shortened so it fits without scrolling.
- Removed all old dashboard pages and the components and packages only they used. Old addresses redirect.
- Old joining links that stored ID and bank details in the browser are switched off.

## 2026-11-24 — APP3 to APP6: every screen on the dashboards canvas is built
- New, EN and ES: staff joining board, client record (step-through), carer visit in five parts, live-in home tablet, member dashboard with the ICE card, member home tablet, family dashboard, three video screens, emails and notifications, Angels Remote welfare calls.
- "View as" now also opens Family, Member, the home tablets and Angels Remote from the owner's login.
- Sample data only, labelled on screen. Nothing is saved, sent, charged or called. Welfare calls stay marked "coming soon".

## 2026-11-24 — APP2: lead nurse diary and messages
- Lead nurse diary: week grid with assessments, reviews, interviews and visits; a list by day on phones (EN and ES).
- New Messages screen: conversation list with filters, staff-only notes marked so they are never mistaken for a reply. Replies stay in memory; nothing is sent until the database and email exist.

## 2026-11-24 — APP1: the app, rebuilt from the dashboards canvas (first six screens)
- Added the 25 approved app designs to `docs/design/app/`. They had never been in the repository.
- New app frame: charcoal top bar and a row of tabs that belongs to each role. The old shared sidebar is no longer used.
- New screens, EN and ES: owner overview, lead nurse today, Nicki all regions, Tracy weekly sign-off, carer phone today.
- The owner can open every role's screen with "View as".
- Figures are the canvas's sample day and are labelled "sample data". The owner's "From the website" block shows real counts.
- Old screens stay reachable inside the new frame until rebuilt.

## WS14 — Staff screens final pass
- Spanish for every staff screen (config/staffEs.ts + components/StaffTranslator.tsx; add a line there to cover new text).
- Oversized rounded corners flattened across staff pages; remaining jargon replaced with plain wording (EN and ES).
- Fixed staff routes that printed `user ?` text.

## WS12 — Hero photo
- Homepage hero now shows the balcony nurse-and-client photo (EN/ES alt text). AI-generated placeholder, to be replaced with a real photo before launch.

All notable changes to the Angels Nursing Care platform. Newest first.

## 2026-11-19 — WS11: flat staff design
- Removed the giant framed shells around Team, Documents, Settings and Money. Content sits on the page.
- Cards are 16px with soft shadows; dark blocks are charcoal, not navy; heavy shadows and thick borders removed (`index.css` staff skin).
- Staff portal uses the Angels logo and palette instead of pink-tinted red. Profile title is plain.
- No longer forces Spanish for HR and accountant roles (screens are mostly English).

## 2026-11-19 — WS10: a different home screen for each role
- Admin, HR manager, accountant and lead nurse/scheduler each see their own tiles and lists on the home screen (HR: applications, staff to check, leave; accountant: invoices and expenses; admin: everything).

## 2026-11-19 — WS9: staff app redesign
- New admin home: what needs you today, using real enquiries, applications and the rota. No demo figures, no "Neural" wording.
- New sidebar and page headers: plain sentence case, Angels red, bilingual page titles (Clients, Documents, Schedule, Team, Money, Messages, Settings).
- Staff skin in `index.css` turns shouting labels into readable sentence case on every staff screen; primary buttons are Angels red.
- Demo records use live regions only.

## 2026-11-18 — WS8: sign-in demo fix, legal pages, staff applications list
- Quick access buttons now sign in with one click, in dev builds only (`isDemoMode`); hidden on production builds.
- Draft Privacy, Terms and Cookies pages at `/legal/:doc` (EN/ES), linked from the footer and every consent box. Waiting for lawyer review (`docs/LEGAL-CHECKS.md`).
- Staff page `/applications` lists job applications with status control and the 2-day and 4-day reminder flags. Only a person changes a status.

## 2026-11-18 — WS7: Staff app refresh (look and wording only)
- New tokens in the signed-in staff app: real Angels logo (`public/brand/`) in the
  sidebar and mobile header, replacing the heart-icon-and-"Angels Care" placeholder
  (`components/Layout.tsx`); button red is now `#C93B2C` everywhere via the shared
  `--primary` CSS variable (`index.css`, `lib/theme.ts`), not the lighter logo red.
  No layout or navigation changes.
- `config/regions.ts` (new): `STAFF_REGIONS` (Almería, Murcia, Alicante) is now the
  only option in every region-assignment select (new client, new staff, staff
  onboarding, document scope) across `pages/Clients.tsx`, `pages/HRPersonnel.tsx`,
  `pages/Documents.tsx`, `pages/Dashboard.tsx`, `pages/Schedule.tsx`,
  `pages/AccountantDashboard.tsx`, `pages/StaffOnboarding.tsx`,
  `components/ClientProfile.tsx` and the `pages/Settings.tsx` regional-hub headings.
  "Costa Blanca", "Costa Almeria" and "Costa Calida" no longer appear anywhere as a
  pickable option. A `displayRegion()` helper maps those three old descriptive coast
  names to their live province name for every table, badge, profile and filter
  comparison, so existing demo records (e.g. a staff member or client seeded with
  the old "Costa Blanca" value) keep showing and filtering correctly under
  "Alicante" without any stored data being touched. "Costa del Sol" is left exactly
  as it is everywhere (it is a real, distinct, genuinely-not-yet-live region, the
  same one the public site shows as "opening soon" — not a legacy alias), but it is
  no longer offered as a place to assign a new client, staff member or document.
  New-record defaults that used to be "Costa del Sol" now default to "Almería".
- `pages/Login.tsx`'s footer line now reads "Andalucia Nursing Care, S.L.U. · CIF
  B09987256 · Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería" in EN and ES,
  matching the public footer, instead of "Angels Nursing Care S.L."; the login page
  already used the real Angels wordmark, so no further change was needed there.
  `services/api.ts`'s finance settings mock default is corrected the same way.
- `pages/FinanceROI.tsx` and `pages/AccountantDashboard.tsx` now show a small
  "Sample data" / "Datos de ejemplo" badge next to their figures (new
  `common.sample_data` key) — the demo numbers themselves are unchanged. The three
  illustrative per-region breakdowns in `FinanceROI.tsx` (payroll, profit split)
  now use the three live region names instead of the old coast names.
- Scope note: this dashboard was not internationalized before this slice (most of
  its UI text is plain English, bypassing `t()` entirely, e.g. `Layout.tsx`'s nav
  labels). Retrofitting the whole app's i18n is a separate, much larger job, not
  "look and wording" — only the strings this slice introduced or changed
  (the sample-data badge, the login legal line, the logo `alt` text) are bilingual.
- `npm run verify` 10/10 GREEN, `npm test` 10/10 passed, `tsc --noEmit` clean.
  Checked signed in at 1440px and 320px: Dashboard, Clients, Schedule, HR
  Personnel, Documents, Messages, Finance & ROI, Settings, Accountant view and
  Staff Portal — no horizontal overflow, no old-palette colours, new logo visible.

## 2026-11-18 — WS6: Homepage, version 1
- `pages/LandingPage.tsx` rebuilt from scratch to match `Main.dc.html` (Lee chose
  version 1 on 18 Nov — `docs/QUESTIONS.md` #1): hero, services, how it works, the
  app teaser, a "Get your prices" teaser, areas, a welfare-calls banner, a team
  section and a careers teaser, then the shared footer.
- The old 8-service grid with click-through modals (including Night Care and
  Independent Living, which aren't part of the six canonical services) is gone.
  Each service card's title and "Read more" link now open its real
  `/services/:slug` page (WS4); "Get prices" on every card goes to `/get-prices`.
- The app teaser links to `/app` and reuses the tablet/phone mockups built for WS5
  (now exported from `pages/AppPage.tsx` as `TabletMock`/`PhoneMock`), so the two
  pages show the exact same example dashboard.
- The "Get your prices" section is a short intro and a single CTA into `/get-prices`
  — it does not duplicate the multi-step form.
- Areas pull live from `REGIONS`: Almería, Murcia and Alicante show "Caring now" and
  link to their region page; Costa del Sol shows "Opening soon" and links to
  `/get-prices` instead.
- The careers teaser links to `/careers` (WS3).
- Kept every placeholder in brackets (`[Real Angels photo: …]`, `[Lead nurse name]`,
  `[A real quote from an Angels family…]`).
- Sets `document.title` and `<meta name="description">`; exactly one `<h1>` on the
  page.

## 2026-11-18 — WS5: The app page and Ask Angels
- `pages/AppPage.tsx` (`/app`): the member tablet dashboard and the family phone view,
  both drawn entirely with HTML/Tailwind (no images) — "For members" and "For family"
  sections, the three sharing levels, four "getting started" guide cards (non-clickable
  placeholders with `[guide length]`, since no video is embedded), an FAQ, and a final
  "Already with Angels? / New to Angels?" CTA. Marked "Coming soon" throughout; the
  log-in link goes to `/auth` for now, not the future `app.` subdomain.
  "Already with Angels" also uses `/auth`, not the `app.` address.
- `pages/AskAngels.tsx` (`/ask-angels`): what the assistant is, three example
  conversations (pricing, an emergency, a job application) each explicitly labelled as
  an example, the assistant's six rules (always says it's an AI, quotes only the rate
  card, gives no medical advice, books and follows up, never decides who's hired, a
  person is always one tap away), and where to reach it. The pricing example quotes the
  live-in rate from `config/rates.ts` rather than a hardcoded number, so it can't drift
  from the real price list. No live chat widget was added — that's phase 6.
- "The app" and "Ask Angels" added to the header nav (desktop + mobile) and the footer.

## 2026-11-18 — WS4: Service pages
- One template (`pages/ServicePage.tsx`), six data sets (`config/services.ts`), route
  `/services/:slug` — home-help, nursing, dementia, live-in, respite, welfare-calls. Ported
  from the six `Service-*.dc.html` design files: hero, what's included, who it's for, how
  it works (plus the shared "led by a nurse / small steady team / English+Spanish / clear
  and fair" standards block), common questions (native `<details>`/`<summary>`, keyboard
  operable), a "see your prices" CTA and three related-service cards, then the shared footer.
- Every CTA goes to `/get-prices`; welfare calls keeps its "Coming soon" badge and a
  "Register your interest" label on that same link, per the brief.
- Kept the design's bracket placeholders verbatim: `[Nursing tasks Angels offers, to
  confirm]`, `[Training and experience to confirm]`, `[Minimum stay to confirm]`,
  `[Price to be set before launch]`.
- An unknown slug renders the existing `NotFound` page directly.
- Sets `document.title` and the page's `<meta name="description">` per service, in the
  active language.
- Footer "Care" column now links to the six real service pages (added Respite and Welfare
  Calls, which weren't linked before) instead of the homepage `#services` anchor. The
  homepage's own service cards and their detail modals are left as they are, as the brief
  allows, until WS6.

## 2026-11-18 — WS3 amendment: answers applied, no pay, two consents
Lee answered questions 2–6 (`docs/QUESTIONS.md`), and the updated
`docs/briefs/WS3-careers-apply.md` asked for the following:
- All four roles (live-in carer, home carer, night carer, registered nurse) are now
  advertised in all three live areas — night carer gained Alicante.
- Removed the pay line entirely from `/careers` (no placeholder either, per Lee's
  decision). Each role card now shows one "Apply in [area]" link per area, each
  prefilling both the role and that area on `/careers/apply` via router state.
- `config/recruitment.ts`: added `RECRUITMENT_RETENTION_MONTHS = 12`.
- `/careers/apply` now has two separate consents: a required one to process the
  application, and an optional, unticked-by-default one to keep details for future
  vacancies for the retention period. `types.ts` `JobApplication` updated
  (`consentApplication` / `consentFutureVacancies` replace the single `consent` field).
- The thank-you screen's reply promise is now "We will reply within two working days"
  (EN/ES), replacing the `[time to confirm]` placeholder.
- `docs/LEGAL-CHECKS.md` (new, from main) lists what still needs a lawyer/gestor
  sign-off before this goes live on real applications — nothing here changes that.

## 2026-11-18 — WS3: Careers, apply and routing
- New `/careers` page (open roles — live-in carer, home carer, night carer, registered
  nurse — "what it's like to work with us", the 7-step "what happens after you apply", and
  a closing CTA), ported from `Careers.dc.html`.
- `pages/JoinTeam.tsx` (`/careers/apply`, route unchanged) rewritten to match `Apply.dc.html`:
  name/phone/email, area, role, languages, qualification, right to work, availability,
  free text and a single consent with the retention period left as `[period to confirm]`.
  No CV upload yet.
- `config/recruitment.ts`: the area → lead-nurse routing table (Almería, Murcia, Alicante go
  to their lead nurse; anywhere else — including Costa del Sol — goes to Nicki and Tracy),
  the open-roles data, and `getApplicationReminder` — a pure function implementing "no reply
  in 2 working days: reminder; at 4 days: Tracy is told," which never closes, ranks or
  advances an application itself. Unit-tested in `config/recruitment.test.ts` (10 tests,
  including the weekend-doesn't-count-as-waiting case) via a new `vitest` dev dependency
  and `npm test` script.
- `ApplicationStatus` (received → closed) and `JobApplication` added to `types.ts`.
- New `api.application.create`, which stamps `status: "received"` and routes via
  `config/recruitment.ts` — no code path advances a status past that.
- Header "Careers" nav link and footer "Work with us" now go to `/careers` instead of the
  homepage anchor.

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
