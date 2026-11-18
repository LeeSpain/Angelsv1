# CLAUDE.md — Working agreement for AI agents on this repo

This file is the contract for any AI agent (Claude or otherwise) writing code in this repository.

## Start here (every session)

1. Read `docs/BUILD-PLAN.md`: what is built, what is next, what is blocked.
2. Read your slice brief in `docs/briefs/`. It is the whole task. Do not widen it.
3. For the why, read `docs/PLATFORM-BRIEF.md` (the full platform brief, 18 Nov 2026).
4. For how pages should look, read `docs/design/website/` (see its README).
5. Work on a branch, open a **draft pull request**, and finish with the report in `docs/BUILD-PLAN.md`.
   Never push code straight to `main`. Lee's reviewer checks each pull request against its brief.
6. If a decision belongs to Lee, do not guess. Add it to `docs/QUESTIONS.md`, finish what you can
   around it, and say so in the report.

## The non-negotiable: the 10/10 loop

Before declaring ANY task complete, run:

```bash
npm run verify
```

It runs ten numbered checks (see `docs/QUALITY-GATES.md`). The rule:

1. Run the loop.
2. If any check 1–10 is red, fix the failing check.
3. Run the loop again.
4. Repeat until the output says **10/10 GREEN — PASS**.

Never deliver, commit, or report success on a red loop. 9/10 is a fail. There is no
"mostly passing". If a check cannot pass for a structural reason, raise it with Lee —
do not weaken, skip, or delete the check.

## Design language — LOCKED

The design direction is **“Pure Angels”** (chosen by Lee, July 2026), extended on 18 Nov 2026 with a
new logo and a darker button red. Do not invent new palettes or fonts. Everything visual must
follow `docs/DESIGN-SYSTEM.md` (see its November 2026 section):

- Angels Red `#E74C3C` for the logo and large shapes; buttons and small red text use `#C93B2C`. Crisp white; charcoal `#23262B` for contrast blocks.
- Logo files are in `public/brand/`. Use them as supplied, never recoloured.
- Inter for UI and headlines (700/800); Fraunces *italic* for a single accent word only.
- Rounded-14px buttons, soft red shadows, floating proof cards, charcoal utility top bar.
- Bilingual EN/ES everywhere — every user-facing string exists in both languages.

## Architecture rules

- Public site pages live in `pages/` and use the shared shell in `components/public/PublicShell.tsx`.
- Routing is BrowserRouter with clean URLs. Never reintroduce HashRouter or `/#/` links.
- No CDN script tags for libraries. Tailwind is compiled at build time. React comes from npm.
- Server-only packages (express, cors, zod, prisma) live in `backend/package.json` only —
  never in the root `package.json`.
- The mock localStorage API in `services/api.ts` is being replaced by Supabase (phase 2).
  New features must not deepen the localStorage dependency.
- `backend/` is legacy reference material for the Supabase migration; it is excluded from
  the root typecheck and must stay excluded.

## Voice & content

- Brand: warm, professional, family-first. Tagline: **Lifestyle Supported Living**.
- Legal entity for the footer: Andalucia Nursing Care, S.L.U. · CIF B09987256 · Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería. Brand name stays Angels Nursing Care.
- Real contact details: +34 711 080 462 · +34 850 993 849 · info@angelsnursingcare.com.
- Regions live today: Almería, Murcia, Alicante. Costa del Sol and Costa Blanca North (Dénia, Calpe) are "opening soon". Replace the old Costa Blanca / Costa Cálida wording as you touch each page.
- Prices are shown only after a visitor sends the "Get your prices" form. No public price list.
- Square-bracket text such as `[Lead nurse name]` is a deliberate placeholder. Leave it until Lee supplies the fact.
- Welfare calls are "coming soon". Do not sell them as live.
- Never present the AI assistant as a person. It says it is an AI, and it never makes a care or hiring decision.
- Never invent clinical claims, regulatory numbers, or statistics not provided by Lee.

## Definition of done (every task)

- [ ] `npm run verify` → 10/10 GREEN
- [ ] New user-facing text exists in EN and ES
- [ ] Visuals conform to `docs/DESIGN-SYSTEM.md`
- [ ] `docs/ROADMAP.md` updated if the plan moved
