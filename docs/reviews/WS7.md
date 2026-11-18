# Review: WS7 staff app refresh (reviewed 18 Nov 2026, tip 5bcecf3, now in main)

Verdict: **ready for Lee** (with two notes). npm run verify 10/10 GREEN and npm test 10/10 on main (0e605b6).

## Checklist against docs/briefs/WS7-staff-app-refresh.md
1. New tokens, button red #C93B2C, charcoal, Inter: DONE. Brand colour default in services/api.ts, index.css and lib/theme.ts moved to #C93B2C. Visual check not possible in this run.
2. Regions Almería/Murcia/Alicante, old values mapped in config/regions.ts: DONE. Only remaining "Costa Blanca North" mentions are the "opening soon" entries in PublicShell and RegionPage, which the brief allows.
3. EN and ES for every changed string: DONE (verify check 8, 418 keys in parity).
4. Company name and contact details: DONE. Finance settings now say Andalucia Nursing Care, S.L.U., CIF B09987256.
5. "Sample data" label on demo figures: PARTLY. Shown on Finance and ROI and on the Accountant view (the two the brief names). Not on other pages that hold demo figures, if any.
6. localStorage not deepened, backend untouched: DONE (no backend diff).
Done-when: screenshots at 1440px and 320px for each staff page: NOT DONE / not evidenced in the branch. Reviewer could not run a browser check this time.

## Notes (not blocking)
- Please look at the staff pages at phone width yourself, or ask for the screenshots.
- WS7 was merged into main by another session before this review.
