# Review: WS2 (branch slice/ws2-prices-flow)

Reviewed commit: 15db9c9 · Reviewed: 2026-11-18 (automated reviewer run)
Verdict: **ready for Lee**

## Evidence
- npm ci + npm run verify on this branch: 10/10 GREEN. npm test: no test script yet (added in WS3).
- Diff read against docs/briefs/; stacked branch, so each slice contains the one before.
- EN/ES: verify check 8 passes (copy-object and translation key parity).
- backend/ untouched (0 files changed vs main). No new direct localStorage/sessionStorage use; new saves go through services/api.ts only.
- Bracketed placeholders kept ([Lead nurse name], [To confirm...], [First name, town]).
- No public claim found that Lee has not confirmed (see notes).
- Brief items: /get-prices, /prices, /book, /request; prices only after the form is saved (api.priceRequest.create before navigation; /prices redirects to the form with no state); IVA 10%; all prices read from config/rates.ts (grep found no euro amounts elsewhere in public pages): done.
- Rates match Lee's price list for new clients (19, 25, 945, 135). Live-in by the day EUR 145 comes from the WS2 brief; the platform brief marks it 'To set'. Lee please confirm 145.

## Open numbered changes
None.
