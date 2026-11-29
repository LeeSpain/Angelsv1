# Review: slice/app1-role-screens (APP1 to APP9 stack, tip 1368e2b)
Reviewed 24 Nov 2026. Tip is already merged into main (32d06d1) by another session, so this is an after-the-fact review.

**Verdict: ready for Lee, with three things to decide (below).**

## Evidence
- `npm run verify`: 10/10 GREEN on the tip. `npm test`: 10/10 pass.
- EN/ES parity: verify check 8 green (53 copy objects, 418 keys).
- `backend/`: no changes since WS14 (489d57b).
- localStorage: no new use in code (only the brief and a comment mentioning it). "View as" is in memory.
- No code path found that closes or ranks an application automatically.
- Bracketed placeholders kept (e.g. [margin %]).
- Brief checklist (APP1): frame + role tabs done; lead nurse, Nicki, Tracy, carer screens done; owner overview done; "View as" done; old screens later rebuilt in APP7. BUILD-PLAN, ROADMAP, CHANGELOG updated. Browser checks at 1440/390px were not re-run by the reviewer.

## Not met or to decide
1. Prices outside config/rates.ts: signed-in screens hold hard-coded sample figures (e.g. 945.00 euro, 247.00 euro invoices) in OwnerHome, TracySignOff and others. They are labelled sample data and not public, so no change forced, but they must be replaced when the database arrives.
2. `pages/app/Member.tsx` states "From 24.99 euro a month, paid to ICE Alarm España". I cannot find where Lee confirmed this. Confirm it or remove it before real members see it.
3. Open questions 10, 11 and 12 in docs/QUESTIONS.md (starting pay on adverts under the new law, who makes welfare calls, live-in outside our areas) are unanswered. Careers adverts must not be used for real hiring until 10 is answered.
4. Process: no draft pull request report exists, as the work went straight to main.


## Addendum 26 Nov 2026: commits 6c24c43 and b8260d4 (tip b8260d4)
Verdict: ready for Lee. verify 10/10 GREEN, npm test 10/10. Changes: Careers hero src with onError fallback to hero-home.jpg (no text added, EN/ES unaffected); four region JPGs in public/images/regions; docs/design/IMAGE-PROMPTS.md edited. No backend, services or price changes; no application-decision code touched. Already merged to main (caa7381) by another session.

## Addendum 29 Nov 2026: commit 90e51c5 (tip 90e51c5)
Reviewed. Already merged into main (648b136). One new photo (public/images/services/home-help.jpg) and a small change in pages/ServicePage.tsx so the Home help page shows it, with alt text in English and Spanish. Other service pages keep the placeholder.
- `npm run verify`: 10/10 GREEN. `npm test`: 10/10 pass.
- No new public claims, no prices, no localStorage change, backend/ untouched, no application decision logic.
- For Lee: confirm you hold the rights to the photo, and glance at it on a phone.
