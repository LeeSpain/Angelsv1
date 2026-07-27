# Roadmap

## Phase 0 — Foundation repair ✅ (done, July 2026)
- Removed AI Studio scaffolding (Tailwind CDN, React import-map, server deps in frontend).
- Build-time Tailwind, BrowserRouter clean URLs, `vercel.json` SPA rewrite.
- 4 duplicated region pages → one data-driven `RegionPage`.
- New public forms (`RequestCare`, `JoinTeam`) replacing the old-style public pages.

## Phase 1 — Public site in Pure Angels 🔄 (current)
- [x] Hero direction chosen: **Pure Angels** (white + Angels Red + charcoal).
- [x] Docs written: README, CLAUDE.md, DESIGN-SYSTEM, ARCHITECTURE, ROADMAP, QUALITY-GATES.
- [x] `npm run verify` 10-check loop green.
- [x] Re-theme the full public site to Pure Angels (landing, regions, forms, shell).
- [x] Deploy preview to Vercel — READY 27 Jul (preview URL verified before production).
- [x] Production deployed automatically via GitHub push (Vercel git integration) — 27 Jul, commit 6937327.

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
