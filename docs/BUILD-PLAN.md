# Build plan

Source of truth for what is built and what is next. Update it in every pull request.
The full reasoning is in `docs/PLATFORM-BRIEF.md`. This file is the working view.

## How work runs

- One slice per session. A slice is one file in `docs/briefs/`, small enough for one pull request.
- Branch name: `slice/<id>-<short-name>`. Open a **draft** pull request. Never push code to `main`.
- Run `npm run verify` until it reports 10/10 GREEN. Paste the scoreboard in the pull request.
- A reviewer (Claude, working for Lee) checks the pull request against the brief before the next slice starts.
- Anything Lee must decide goes in `docs/QUESTIONS.md`. Do not guess.

## Report format (pull request description)

1. What changed, in plain words.
2. Brief checklist, each item marked done / partly / not done.
3. `npm run verify` result.
4. What was not done and why.
5. Questions added to `docs/QUESTIONS.md`.

## Slices ready now (no input needed from Lee)

| Id | Slice | Depends on | Status |
|----|-------|-----------|--------|
| WS1 | Brand, tokens, logo, regions | none | ready |
| WS2 | Prices flow: form, prices page, booking, request | WS1 | ready |
| WS3 | Careers, apply and applicant routing | WS1 | ready |
| WS4 | Service pages (six, data-driven) | WS1 | ready |
| WS5 | The app page and Ask Angels page | WS1 | ready |
| WS6 | Homepage, version 1 (`Main.dc.html`) | WS1, WS2, WS4 | ready after those |
| WS7 | Staff app refresh: new look and regions on the old dashboards | WS1 to WS6 | ready after those |

All of WS1 to WS5 use the existing `services/api.ts` as the only data door, so each form saves
through one function that Supabase replaces later. Do not deepen the localStorage dependency.

## Phases from the platform brief (later)

| Phase | What | Blocked on |
|-------|------|-----------|
| 0 | Foundations: EU database, real login, roles, regions, audit log, Resend, forms saving | Lee creates the database project and Resend account |
| 1 | People and documents, signing, staff joining, recruitment pipeline in the database | "Member" or "client", signer authority, contract wording |
| 2 | Rota and clock-in | Carers' phones, cover rules, pilot region |
| 3 | Care records and home tablet | Tablets, medication consent wording |
| 4 | Money: rate card, weekly run, sign-off, Verifactu, cards | IVA per service, payment provider, limits |
| 5 | Family and member dashboards, video | Calling hours, lawyer's line on video |
| 6 | Autopilot: Ask Angels on website, WhatsApp, email | AI account, WhatsApp business account |
| 7 | Welfare calls and the ICE link | Prices, ICE agreement |

Briefs for phases 0 to 7 are written just before each starts. Do not start a phase without one.

## Done so far

- Public site in Pure Angels (July 2026).
- Handoff pack, brand files and design references added 18 Nov 2026.
