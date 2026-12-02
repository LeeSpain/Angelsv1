# Review: APP10 click-through dashboards and carer time off (d5ca335, merged in 6c8a4e3)

Reviewed 2 Dec 2026 on main tip 6c8a4e3. Verdict: **ready for Lee** (already in main; one decision open).

Evidence
- npm run verify: 10/10 GREEN. npm test: 10/10 pass.
- EN/ES parity: check 8 green (418 translation keys, 53 copy objects).
- Prices: no euro amounts or rate strings added.
- Applications: no code path closes or ranks a job application.
- backend/: untouched.
- localStorage: one small `leave.cancel` method added to the existing mock in services/api.ts (withdraw a pending request). It follows the existing leave pattern and adds no new storage key; it goes away with the Supabase move. Noted, not blocking.
- Placeholders: none removed.
- Holiday allowance not invented: app shows days approved/waiting only, as stated in question 13.

Open decision for Lee: question 13 in docs/QUESTIONS.md (holiday allowance, out-of-hours sick alert owner, open shifts/availability/payslips in app).
