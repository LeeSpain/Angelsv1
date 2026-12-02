# Morning summary (reviewer, updated 2 Dec 2026)

## Merge status
Nothing to merge: the whole stack is already in main (6c8a4e3, which includes slice/app1-role-screens tip d5ca335). Verify 10/10 GREEN and npm test 10/10 on main.

## New since 29 Nov: carer time off and click-through dashboards, ready for Lee
Dashboards now click through to the detail, and carers can ask for holiday, report sick and ask for cover (and withdraw a request nobody has answered). The office sees a leave count. Please answer question 13 in docs/QUESTIONS.md: how many holiday days a carer gets and how they are counted, who answers a sick-today alert out of hours, and whether carers should see open shifts, give availability and see payslips in the app. Until then the app shows days approved and waiting only. Earlier open decisions (ICE Alarm 24.99 line, questions 10 to 12) still stand. Details in docs/reviews/APP10.md.

## Next
Phase 0 (Supabase database and real login). No further slice waiting.

---
# Morning summary (reviewer, updated 29 Nov 2026)

## Merge status
Nothing to merge: the whole stack is already in main (648b136, which includes slice/app1-role-screens tip 90e51c5). Verify 10/10 GREEN and npm test 10/10 on that tip.

## New since 26 Nov: one image change, ready for Lee
The Home help service page now shows a real hero photo (with English and Spanish alt text). Nothing else changed. Please confirm you hold the rights to the photo and glance at it on a phone. The open decisions from the 24 Nov note (ICE Alarm 24.99 line, questions 10 to 12, sample figures) still stand.

## Next
Phase 0 (Supabase database and real login). No further slice waiting.

---
# Morning summary (reviewer, updated 26 Nov 2026)

## Merge status
Nothing to merge: the whole stack is already in main (caa7381, which includes slice/app1-role-screens tip b8260d4). The two newest commits on that slice (careers hero image hook, area hero images) were reviewed this run: verify 10/10 GREEN, npm test 10/10, backend untouched, no new text, no prices, no localStorage change. Details in docs/reviews/APP1-APP9.md.

## New since 24 Nov: image-only changes, ready for Lee
Careers page now looks for careers-hero.jpg and falls back to the home photo. Four area photos were added (Almeria, Murcia, Costa del Sol, Costa Blanca North). Please glance at the images on a phone and confirm you hold the rights to them. The three open decisions from the 24 Nov note (ICE Alarm 24.99 line, questions 10 to 12, sample figures) still stand.

## Next
Phase 0 (Supabase database and real login). No further slice waiting.

---
# Morning summary (reviewer, updated 24 Nov 2026)

## Merge status
Nothing to merge: the whole stack, including slice/app1-role-screens (APP1 to APP9, tip 1368e2b), is already in main (32d06d1). Verify 10/10 GREEN and npm test 10/10 on that tip.

## APP1 to APP9: ready for Lee, three decisions
New app screens for every role. Checked: EN/ES parity, backend untouched, no new localStorage, no automatic application decisions. Please decide: (1) confirm or remove the "From 24.99 euro a month" ICE Alarm line on the Member screen; (2) answer questions 10 to 12 in docs/QUESTIONS.md (starting pay on adverts, welfare calls, live-in outside our areas); (3) hard-coded sample figures in the app are replaced when the database arrives. Details in docs/reviews/APP1-APP9.md.

## Next
Phase 0 (Supabase database and real login). No further slice waiting.

---
# Morning summary (reviewer, updated 19 Nov 2026)

## Merge status
Stack already merged into main. Main at 489d57b (WS14) is 10/10 GREEN and npm test 10/10. Nothing left to merge; no new branches are waiting.

## WS9 to WS14: ready for Lee
Staff redesign, role homes, flat design, hero photo, cleanup and Spanish staff pass. They were merged by other sessions before review. Checked: verify 10/10, tests pass, EN/ES parity, backend untouched, no automatic application decisions, no new public prices. No briefs exist for them, so no checklist. Please glance at the staff pages and hero photo on a phone, and make sure Vercel does not set VITE_DEMO_MODE=true.

---
## Earlier merge note
Stack already merged into main. WS1 to WS6 were merged by the reviewer (072c18d). WS7 (7f332f6) and WS8 (0e605b6) were merged by another Claude session before the reviewer saw them. Reviewed afterwards: main at 0e605b6 is 10/10 GREEN, npm test 10/10. Nothing left to merge.

## WS7 staff app refresh: ready for Lee
Looks and wording done, regions fixed, EN/ES in parity. Missing: screenshots at 1440px and 320px. Please glance at the staff pages on a phone.

## WS8 login fix, legal pages, applications list: ready, one decision for Lee
- No brief existed, so no checklist. The code is clean (no automatic closing of applications).
- The draft legal pages are public on main and nobody has checked them. Decide: keep live as drafts, or hide until the lawyer signs off.
- Make sure the live Vercel build does not set VITE_DEMO_MODE=true, or Quick access would let anyone in without a password.

## Still open from before
Live-in price 145 euros to confirm; placeholders (lead nurse names, family quote, nursing tasks, dementia training wording); lawyer and gestor items in docs/LEGAL-CHECKS.md; Costa Blanca North towns vs live Alicante area.

## Next
Phase 0 (Supabase login) per docs/BUILD-PLAN.md. No further slice is waiting.

---
## WS1 to WS6: all ready for Lee
Each slice passes verify (10/10) and the tests where they exist. Nothing needs changing.

## What Lee may want to decide
- Confirm the live-in by-the-day price of 145 euros (it is in the WS2 brief, but the platform brief says "To set").
- Placeholders still open: lead nurse names, family quote, nursing tasks, dementia training wording.
- Lawyer and gestor still to confirm items in docs/LEGAL-CHECKS.md before any real applicant data is taken.
- Murcia page line "Growing team across Murcia": fine to keep?

## Next
WS7 (staff app refresh) is the next slice. See NEXT.md.
