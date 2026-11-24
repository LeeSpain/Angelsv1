# App design references (the Angels dashboards canvas)

These are the 25 approved app screens from the "Angels dashboards" design canvas, added to the
repository on 24 Nov 2026. Until that date they were missing, which is why the signed-in app was
only a reskin of the old dashboards. They are **references to port, not files to ship**: rebuild each
one as a React page in `pages/app/` with Tailwind, inside `components/app/AppShell.tsx`.

| File | Screen | Role | Built |
|------|--------|------|-------|
| `Main.dc.html` | Lead nurse, today (laptop and tablet) | Lead nurse | APP1 |
| `LeadNursePhone.dc.html` | Lead nurse, today (phone) | Lead nurse | APP1 (responsive) |
| `Nicki.dc.html` | All regions | Nicki | APP1 |
| `Tracy.dc.html` | Weekly sign-off (laptop and tablet) | Tracy | APP1 |
| `TracyPhone.dc.html` | Weekly sign-off (phone) | Tracy | APP1 (responsive) |
| `CarerToday.dc.html` | Carer phone, today | Carer, nurse | APP1 |
| `LeadNurseDiary.dc.html`, `LeadNurseDiaryPhone.dc.html` | Diary | Lead nurse | APP2 |
| `Messages.dc.html`, `MessagesPhone.dc.html` | Messages | All staff | APP2 (replies kept in memory only) |
| `NickiStepThrough.dc.html` | Stepped through to a client | Nicki, Lee | no |
| `StaffJoining.dc.html` | Staff joining | Tracy | no |
| `AdminEmails.dc.html` | Emails and notifications | Lee | no |
| `CarerVisit.dc.html` | Carer phone, during a visit | Carer | no (old visit app still used) |
| `LiveInTablet.dc.html` | Home tablet, live-in carer | Carer | no |
| `ClientTablet.dc.html`, `MemberPhone.dc.html`, `Member.dc.html` | Member dashboard | Member | no |
| `Family.dc.html`, `FamilyPhone.dc.html` | Family dashboard | Family | no |
| `VideoIncomingTablet.dc.html`, `VideoCallPhone.dc.html`, `VideoCareReview.dc.html` | Video calls | Member, family, lead nurse | no |
| `RemoteCalls.dc.html` | Angels Remote, welfare calls | Remote caller | no |
| `MemberIce.dc.html` | ICE upgrade card | Member | no |
| `canvas.json` | Board layout and titles | | |

Not on the canvas: **Lee's own overview** (the owner's home). It was designed directly in code in
APP1 (`pages/app/OwnerHome.tsx`) from the figures on the Nicki and Tracy screens.

Notes
- The canvas uses `#C0392B` for buttons. Use `red-dark` (`#C93B2C`) from `docs/DESIGN-SYSTEM.md`.
- The red "A" square is a stand-in. Use the logo files in `public/brand/`.
- Region names on the canvas are old. Use Almería, Murcia and Alicante (`config/regions.ts`).
- Figures on every screen are sample data and are labelled "sample data" on screen. Keep that label
  until the screen reads from the database (phase 0).
- The files use `<x-dc>` and a script wrapper. Ignore the wrapper; port the markup inside.
- Every visible string must exist in English and Spanish.
