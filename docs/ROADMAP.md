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
