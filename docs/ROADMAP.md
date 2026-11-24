# Roadmap

## Phase 0 — Foundation repair ✅ (done, July 2026)
- Removed AI Studio scaffolding (Tailwind CDN, React import-map, server deps in frontend).
- Build-time Tailwind, BrowserRouter clean URLs, `vercel.json` SPA rewrite.
- 4 duplicated region pages → one data-driven `RegionPage`.
- New public forms (`RequestCare`, `JoinTeam`) replacing the old-style public pages.

## Phase 1 — Public site in Pure Angels ✅ (complete, 27 Jul 2026)
- [x] Hero direction chosen: **Pure Angels** (white + Angels Red + charcoal).
- [x] Docs written: README, CLAUDE.md, CHANGELOG, DESIGN-SYSTEM, ARCHITECTURE, ROADMAP, QUALITY-GATES.
- [x] `npm run verify` 10-check full-project loop green.
- [x] Full public site in Pure Angels: landing, region pages, forms, shell, login.
- [x] Feature parity with the old site: 8 services with detail modals (Night Care,
      Independent Living), 4-step assessment booking wizard, team section, partner logos,
      deep careers application. Bilingual EN/ES throughout.
- [x] **Continuous deployment live.** Vercel is Git-connected to LeeSpain/Angels: every
      push to `main` builds and deploys production automatically; branches get previews.
      Verified working through 6937327 → 31bbc10 → fa50b64.

### Outstanding for handover (not blocking)
- [ ] Point `angelsnursingcare.com` DNS at the Vercel project (deliberately deferred —
      the domain still serves the old WordPress site until Lee switches it).

## Handoff — 18 Nov 2026
- Build now follows `docs/BUILD-PLAN.md` (slices WS1 to WS6, then phases 0 to 7 of `docs/PLATFORM-BRIEF.md`).
- The new repository is `LeeSpain/Angelsv1`. Vercel is still connected to `LeeSpain/Angels` until Lee reconnects it.
- [x] **WS1 — Brand, tokens, logo, regions.** New Nov 2026 logo and button red wired into the
      public shell, login and favicon. Live regions are now Almería, Murcia and Alicante;
      Costa del Sol shows "opening soon". Fifth region name still open — `docs/QUESTIONS.md` #8.
- [x] **WS2 — Prices flow.** `/get-prices` → `/prices` → `/book` or `/request`, all reading
      from one `config/rates.ts`. The enquiry saves before prices are shown; Costa del Sol
      and other areas get an honest "not there yet" message instead of prices or slots.
- [x] **WS3 — Careers, apply and routing.** `/careers` and `/careers/apply`, routed by area
      via `config/recruitment.ts`; the 2-day/4-day reminder rule is a unit-tested pure
      function (first `vitest` tests in this repo, run with `npm test` — not part of the
      10-check `npm run verify` loop). Pay, reply time and retention period still open —
      `docs/QUESTIONS.md` #2–6.
- [x] **WS4 — Service pages.** One template (`pages/ServicePage.tsx`), six data sets
      (`config/services.ts`) at `/services/:slug`. Every CTA goes to `/get-prices`.
- [x] **WS5 — The app page and Ask Angels.** `/app` (member tablet + family phone views,
      drawn in Tailwind, no images) and `/ask-angels` (three labelled example
      conversations, the assistant's six rules). Both "coming soon"; no live chat widget.
- [ ] **WS6 — Homepage.** Still blocked on Lee's choice between `Main.dc.html` and
      `Home-v2.dc.html` — `docs/QUESTIONS.md` #1.

## Phase 2 — Real backend (Supabase) + platform rebuild
- [ ] Lee creates Supabase project; schema migrated from `backend/prisma/schema.prisma`.
- [ ] Public forms write to Postgres (enquiries, care requests, applications).
- [ ] Real authentication + roles (replaces mock login).
- [ ] Platform UI rebuilt in Pure Angels, module by module:
      clients → staff/HR → schedule/rota → visit app → messages → finance/VAT.
- [ ] Nurse-CEO operational flow wired end to end
      (enquiry → assessment → care plan → rota → visit log → invoice → payroll).
- [ ] Compliance engine: document expiry, training matrix, incident reports.

## Phase 3 — Intelligence & polish
- [ ] Gemini AI assistant re-enabled against real data (Supabase Edge Functions).
- [ ] Family portal (read-only updates, visit summaries, invoices).
- [ ] SEO pass on public site (per-region metadata, sitemap, Spanish URLs).
- [ ] Brand photo shoot replaces interim photography.

*Update this file whenever scope moves — it is checked by the verify loop.*

## App build from the dashboards canvas — started 24 Nov 2026
- [x] **APP1.** Canvas added (`docs/design/app/`), new frame with a menu per role, owner overview,
      lead nurse today, Nicki all regions, Tracy weekly sign-off, carer today. Sample data, labelled.
- [x] APP2 to APP6: the other 20 screens. All 25 canvas screens plus the owner overview built (24 Nov 2026).
- [x] APP7 to APP9: old dashboards retired, everything connected, and the gaps for carers, families,
      members, office and applicants built (messages, requests, incident log, enquiries, application status).
- [ ] Phase 0 after the screens: database, real login, forms saving. Lee creates the accounts then.
