# Review: WS3 (branch slice/ws3-careers)

Reviewed commit: 192b315 · Reviewed: 2026-11-18 (automated reviewer run)
Verdict: **ready for Lee**

## Evidence
- npm ci + npm run verify on this branch: 10/10 GREEN. npm test: passes (10 tests).
- Diff read against docs/briefs/; stacked branch, so each slice contains the one before.
- EN/ES: verify check 8 passes (copy-object and translation key parity).
- backend/ untouched (0 files changed vs main). No new direct localStorage/sessionStorage use; new saves go through services/api.ts only.
- Bracketed placeholders kept ([Lead nurse name], [To confirm...], [First name, town]).
- No public claim found that Lee has not confirmed (see notes).
- Brief items: /careers, /careers/apply, routing (lead nurse for Almería, Murcia, Alicante; office elsewhere), 2 working days reply, two separate consents, 12 month retention, no pay on adverts: done.
- config/recruitment.ts: reminders only report who should be nudged; nothing closes, ranks or advances an application. Applications are saved as 'received' only.
- Lawyer/gestor still to confirm joining documents and retention (docs/LEGAL-CHECKS.md).

## Open numbered changes
None.
