# CLAUDE.md — Working agreement for AI agents on this repo

This file is the contract for any AI agent (Claude or otherwise) writing code in this repository.

## The non-negotiable: the all-green loop

Before declaring ANY task complete, run:

```bash
npm run verify
```

It runs a set of numbered checks (see `docs/QUALITY-GATES.md`). The scoreboard is
dynamic, so adding a check raises the target automatically. The rule:

1. Run the loop.
2. If any check is red, fix the failing check.
3. Run the loop again.
4. Repeat until the output says **N/N GREEN — PASS**.

Never deliver, commit, or report success on a red loop. One red check is a fail. There is no
"mostly passing". If a check cannot pass for a structural reason, raise it with Lee —
do not weaken, skip, or delete the check.

## Design language — LOCKED

The design direction is **“Pure Angels”** (chosen by Lee, July 2026). Do not invent new
palettes or fonts. Everything visual must follow `docs/DESIGN-SYSTEM.md`:

- Angels Red `#E74C3C` on crisp white; charcoal `#23262B` for contrast blocks.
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
- Real contact details: +34 711 080 462 · +34 850 993 849 · info@angelsnursingcare.com.
- Regions: Costa del Sol, Costa Blanca, Costa Almería, Costa Cálida.
- Never invent clinical claims, regulatory numbers, or statistics not provided by Lee.

## Definition of done (every task)

- [ ] `npm run verify` → all checks GREEN
- [ ] New user-facing text exists in EN and ES
- [ ] Visuals conform to `docs/DESIGN-SYSTEM.md`
- [ ] `docs/ROADMAP.md` updated if the plan moved
