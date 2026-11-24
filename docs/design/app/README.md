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
| `NickiStepThrough.dc.html` | Stepped through to a client | Nicki, Lee | APP8: built as the client record at `/clients/:id`, all nine tabs, real records |
| `StaffJoining.dc.html` | Staff joining | Tracy | APP3 |
| `AdminEmails.dc.html` | Emails and notifications | Lee | APP6 (nothing is sent; Dutch text not written) |
| `CarerVisit.dc.html` | Carer phone, during a visit | Carer | APP4 (held on screen only) |
| `LiveInTablet.dc.html` | Home tablet, live-in carer | Carer | APP4 |
| `ClientTablet.dc.html`, `MemberPhone.dc.html`, `Member.dc.html` | Member dashboard | Member | APP5 (reached by View as; members have no login yet) |
| `Family.dc.html`, `FamilyPhone.dc.html` | Family dashboard | Family | APP5 |
| `VideoIncomingTablet.dc.html`, `VideoCallPhone.dc.html`, `VideoCareReview.dc.html` | Video calls | Member, family, lead nurse | APP6 (layout only, no real call) |
| `RemoteCalls.dc.html` | Angels Remote, welfare calls | Remote caller | APP6 (marked coming soon) |
| `MemberIce.dc.html` | ICE upgrade card | Member | APP5 (on the member dashboard, both states) |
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

## Drawn on the canvas but not built yet
These need the database, a provider or a decision, so they were left out and not faked:
- the search box in the top bar;
- Messages: translate, attach, hand over, video call from a conversation;
- Diary: day and month views, booking an assessment, the reminders themselves;
- Tracy: approve lines, amend, record payment, credit note, resend, hold, charge card, export hours;
- Lead nurse tabs: Care records, Incidents, Scorecard; Nicki tabs: Families, Care quality, Incidents;
- Carer: directions, speaking a note, adding a photo;
- Staff joining: send invite, check documents, send revised contract, sign for Angels;
- Emails: brand settings, delivery log, edit wording, send test, earlier versions; Dutch text;
- real video calls; placing welfare calls and the ICE handover; joining ICE from the member dashboard.

## Screens that are not on the canvas
The canvas has no drawing for these, so they were built in the same frame and components as the
canvas screens (`components/app/ui.tsx`): Clients and enquiries, Rota, Team, Recruiting, Money,
Documents, Settings, and the carer's "My rota" and "Me". They work on real records from
`services/api.ts`. Still to be drawn and then extended: the rota planner, care plan and medication
editors, invoice and credit note screens (listed in `docs/PLATFORM-BRIEF.md`, "Screens not drawn yet").

Added in APP9, also not on the canvas and built in the same frame: Enquiries, Incidents and
complaints, Requests, carer Messages and incident report, family Messages and notice choices,
the member's care plan and Messages, and the public "Where is my application?" page.
