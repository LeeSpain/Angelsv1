# Architecture

## Today (phase 1)

```
Browser ──► Vite/React SPA (Vercel)
             ├── pages/            route components (public site + legacy platform)
             ├── components/public PublicShell (nav, footer, SmartImage)
             ├── contexts/         LanguageContext (EN/ES)
             └── services/api.ts   MOCK layer (localStorage) — being retired
```

- The public site (Landing, Regions, RequestCare, JoinTeam) is the rebuilt, brand-locked part.
- The internal platform pages (Dashboard, HR, Finance, Schedule, Messages…) still run on the
  localStorage mock and the pre-rebuild visual style. They are phase 2.
- `backend/` contains the legacy Express server and a 629-line Prisma schema. It is NOT
  deployed and is excluded from the root typecheck. It survives as the blueprint for the
  Supabase schema.

## Target (phase 2)

```
Browser ──► React SPA (Vercel)
             └── services/api.ts  ──► Supabase JS client
                                       ├── Postgres (schema from backend/prisma/schema.prisma)
                                       ├── Auth (email + magic link; roles via RLS policies)
                                       ├── Storage (documents, contracts, photos)
                                       └── Edge Functions (Gemini AI: assistant, doc ingestion)
```

Migration order:
1. Supabase project created by Lee (we need his account) → schema migrated from Prisma.
2. Public forms first: contact / care request / job application write to Postgres tables
   (`enquiries`, `care_requests`, `applications`) — instant business value, zero risk.
3. Auth replaces the mock login (roles: super_admin, coordinator, nurse, carer, accountant, family).
4. Platform modules migrate one by one: clients → staff → schedule → visits → finance.
   Each module keeps `services/api.ts` as its only data door — pages never call Supabase directly.
5. Nurse-CEO workflows wired end to end:
   enquiry → assessment → care plan → rota → visit check-in/notes → invoice → payroll,
   with compliance (document expiry, training, incidents) tracked throughout.

## Rules

- `services/api.ts` is the single data-access layer. UI components never talk to storage,
  Supabase, or fetch directly.
- Server-only dependencies never enter the root `package.json`.
- Clean URLs only (BrowserRouter + `vercel.json` SPA rewrite).
- Every deploy goes through `npm run verify` (see QUALITY-GATES.md) — all green or it doesn't ship.
