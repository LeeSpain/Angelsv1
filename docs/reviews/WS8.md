# Review: WS8 login fix, draft legal pages, applications list (reviewed 18 Nov 2026, tip a9855b0, now in main)

Verdict: **ready for Lee, but Lee must decide on the legal pages.** No brief exists for WS8 in docs/briefs/, so it could not be marked against a checklist. verify 10/10 and npm test 10/10 on main.

## Checks
- Quick access sign-in: passwordless demo login exists only when isDemoMode() is true (dev build or VITE_DEMO_MODE=true). OK, provided the Vercel production build never sets VITE_DEMO_MODE=true. Lee to confirm.
- Applications list: only a person can change status (select box); no code closes, ranks or rejects automatically. OK. EN and ES present.
- localStorage: the list and updateStatus reuse the existing job_applications key; no new storage. Not deepened in kind, but new reads/writes were added. Moves to Supabase in phase 2.
- Prices: no prices in the new pages. Backend untouched. Placeholders untouched.
- Legal pages (/legal/:doc) are public drafts written by Claude. docs/LEGAL-CHECKS.md says nothing is lawyer-checked. They are live on main, so either keep them off the live site until the lawyer signs off, or accept them as drafts.
