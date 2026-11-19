# Review: WS6 (branch slice/ws6-homepage)

Reviewed commit: b9651e3 · Reviewed: 2026-11-18 (automated reviewer run)
Verdict: **ready for Lee**

## Evidence
- npm ci + npm run verify on this branch: 10/10 GREEN. npm test: passes.
- Diff read against docs/briefs/; stacked branch, so each slice contains the one before.
- EN/ES: verify check 8 passes (copy-object and translation key parity).
- backend/ untouched (0 files changed vs main). No new direct localStorage/sessionStorage use; new saves go through services/api.ts only.
- Bracketed placeholders kept ([Lead nurse name], [To confirm...], [First name, town]).
- No public claim found that Lee has not confirmed (see notes).
- Brief items: homepage v1 per Main.dc.html, cards link to service pages, prices teaser links to /get-prices with no prices shown, areas live/opening soon, welfare calls marked 'Coming soon', team names stay as placeholders: done.
- Tip commit also contains origin/main; a dry-run merge into main is clean.

## Open numbered changes
None.
