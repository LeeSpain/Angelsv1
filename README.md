# Angels Nursing Care — Platform & Website

**Lifestyle Supported Living** · Private nursing and home care across Spain's southern coast
(Costa del Sol · Costa Blanca · Costa Almería · Costa Cálida)

This repository contains the Angels Nursing Care public website and care-management platform.

## Stack

| Layer     | Technology                                              |
|-----------|---------------------------------------------------------|
| Frontend  | React 19 · TypeScript · Vite 6 · Tailwind CSS 3 (build-time) |
| Routing   | react-router-dom 7 (BrowserRouter, clean URLs)          |
| Backend   | Supabase (Postgres + Auth + Storage) — phase 2, in progress |
| Hosting   | Vercel (`vercel.json` provides the SPA rewrite)         |
| AI        | Google Gemini (assistant + document ingestion, phase 2) |

## Getting started

```bash
npm install
npm run dev        # local dev server
npm run build      # production build
npm run verify     # THE quality gate — every check must be green
```

## The all-green rule

Nothing is merged, deployed or handed over unless `npm run verify` reports **N/N GREEN**.
The checks are documented in [docs/QUALITY-GATES.md](docs/QUALITY-GATES.md), and the
scoreboard is dynamic — adding a check raises the target automatically.
If any check is red, fix it and run the loop again — one red is a fail.

## Repository layout

```
├── pages/               # Route-level components (public site + platform)
├── components/          # Shared components (components/public = public-site shell)
├── contexts/            # React contexts (language EN/ES)
├── config/              # Translations, permissions, policies
├── services/            # API layer (being migrated from mock → Supabase)
├── backend/             # Legacy Express server + Prisma schema (reference for phase 2)
├── scripts/verify.mjs   # The quality gate (dynamic scoreboard)
└── docs/                # Design system, architecture, roadmap, quality gates
```

## Documentation

- [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md) — the “Pure Angels” design language (locked)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how the pieces fit, and the Supabase migration plan
- [docs/ROADMAP.md](docs/ROADMAP.md) — phased delivery plan
- [docs/QUALITY-GATES.md](docs/QUALITY-GATES.md) — every check explained
- [CLAUDE.md](CLAUDE.md) — working agreement for AI agents contributing to this repo

## Brand quick reference

Angels Red `#E74C3C` · Charcoal `#23262B` · Ink `#1B1D21` · Soft Red `#FDEDEA` · Page `#F7F8F9`
Type: Inter (UI/headlines) + Fraunces italic (accent words only). Tagline: **Lifestyle Supported Living**.

© Angels Nursing Care S.L. · RGPD/GDPR compliant
