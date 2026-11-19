# Review: WS9 to WS14 (reviewed 19 Nov 2026, after merge)

Reviewed at main 489d57b (Merge WS14). Slice tips: ws9 caaddad, ws10 beb8bb1, ws11 1112f62, ws12 d6205db, ws13 5d1dd8f, ws14 631a461.
These six slices have no brief in docs/briefs/, so there is no checklist to tick. Reviewed against the standing rules instead.

Verdict: ready for Lee (no numbered changes), with notes below.

## Evidence
- npm ci, npm run verify: 10/10 GREEN. npm test: 10/10 pass.
- Bilingual: verify check 8 shows 17 copy objects and 418 translation keys in EN/ES parity. WS14 is specifically the Spanish pass for staff screens.
- backend/ untouched since 0e605b6 (no diff).
- No code path closes or ranks a job application automatically (searched the diff).
- Bracketed placeholders: none removed.
- Prices: the only new euro amounts are staff demo figures (fiscal KPIs, invoice totals) in staff pages. No public price added outside config/rates.ts.
- localStorage: no new direct use. services/api.ts gained two read-only list() functions on the existing leads and price_requests keys. Not deepened in kind; moves to Supabase in phase 2.

## Notes (not blockers)
1. No briefs or BUILD-PLAN reports for WS10 to WS14 (BUILD-PLAN names only WS9). Please add a line each so the history is clear.
2. These were merged into main by other sessions before review.
3. Still true from WS8: confirm the live Vercel build does not set VITE_DEMO_MODE=true.
4. No screenshots were checked on a phone; please glance at the staff pages and the new hero photo.
