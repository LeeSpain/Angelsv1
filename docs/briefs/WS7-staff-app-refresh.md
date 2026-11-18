# WS7: Staff app refresh (the old dashboards, in the new look)

Branch: `slice/ws7-staff-refresh`. Draft pull request. Stacks on WS6 (all of WS1 to WS6 merged or in the branch). Read `CLAUDE.md`, `docs/DESIGN-SYSTEM.md` (November 2026 section).

## Goal
The signed-in staff app (Dashboard, Clients, Schedule, HR, Documents, Messages, Finance, Accountant, Settings, Staff portal, visit app, onboarding) looks and reads like the new public site. Look and wording only. No new features, no data changes.

## Do
1. Use the new tokens: logo from `public/brand/` in the sidebar and login, button red `#C93B2C`, charcoal `#23262B`, Inter. Remove any leftover old palette or fonts. Keep layouts and behaviour as they are.
2. Region lists everywhere (selects, filters, tables, settings, onboarding): Almería, Murcia, Alicante. Remove Costa Blanca and Costa Cálida/Calida from lists. Costa del Sol and Costa Blanca North appear only as "opening soon" where a region list is shown for public-facing reasons, never as a place to assign staff or clients. If a stored record holds an old region value, map it through one function in `config/regions.ts` so nothing breaks (Costa Blanca to Alicante, Costa Cálida to Murcia).
3. Every user-facing string in EN and ES (the existing translation files).
4. Contact details and the company name in the footer or settings use the values in `CLAUDE.md`.
5. Demo and sample figures (for example in Finance and the Accountant view): label them "Sample data" on screen. Do not invent real-looking statistics. Do not remove the demo data yet.
6. Do not deepen the `localStorage` dependency. Do not touch `backend/`.

## Do not
- Add features, change roles or permissions, or change how any form saves.
- Redesign layouts or navigation (that is for the phase briefs).
- Guess anything in `docs/QUESTIONS.md`.

## Done when
- `npm run verify` 10/10 GREEN, scoreboard pasted. `npm test` passes.
- Search of `pages/` and `components/` finds no "Costa Blanca" or "Costa Calida" in region lists.
- Each staff page opens signed in, at 1440px and 320px, with no overflow and no old colours. Screenshots listed in the pull request.
- EN and ES for every new or changed string.
- `docs/BUILD-PLAN.md` updated.
