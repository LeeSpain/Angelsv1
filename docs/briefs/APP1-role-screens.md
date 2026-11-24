# APP1: The new app frame and the first five role screens

Branch: `slice/app1-role-screens`. Read `CLAUDE.md`, `docs/design/app/README.md`, `docs/DESIGN-SYSTEM.md`.

## Why
An audit on 24 Nov 2026 found that the signed-in app was still the old dashboards with a new skin,
because the 25 approved app screens ("Angels dashboards" canvas) had never been added to the
repository. Lee's instruction: build the app from those designs; he creates the database once the
screens exist.

## Do
1. Add the canvas to `docs/design/app/` with a README mapping each screen to its role.
2. Replace the old sidebar (`components/Layout.tsx`) with `components/app/AppShell.tsx`: charcoal top
   bar, then one row of tabs per role (`config/appNav.ts`). Tabs only point at screens that exist.
3. Build, in English and Spanish, from the canvas:
   - Lead nurse, today (`Main.dc.html`, `LeadNursePhone.dc.html`)
   - Nicki, all regions (`Nicki.dc.html`)
   - Tracy, weekly sign-off (`Tracy.dc.html`, `TracyPhone.dc.html`)
   - Carer phone, today (`CarerToday.dc.html`)
4. Design and build the owner's overview, which is not on the canvas, from the same figures.
5. Give the owner a "View as" switch so Lee can open every role's screen from his own login.
6. Old screens (Clients, Rota, Team, Money, Messages, Documents, Settings, Applications) stay
   reachable inside the new frame until each is rebuilt.

## Rules
- Figures come only from the canvas (`config/sampleDay.ts`) and every screen says "sample data".
  Region names are the live ones. No new invented numbers. `[margin %]` stays a placeholder.
- No new use of `localStorage`. "View as" is held in memory.
- Buttons that would change money or care records (approve, charge, credit note, medication) are
  not faked: actions open the existing screen that does the nearest real job.
- No roles or permissions changed. Role to screen mapping: `super_admin` owner, `regional_manager`
  Nicki's all-regions view, `lead_nurse` and `scheduler` lead nurse, `admin` Tracy's office view,
  `nurse` and `carer` the carer phone, `hr_finance` and `accountant` the old home for now.

## Done when
- `npm run verify` 10/10 GREEN, `npm test` passes.
- Each new screen opened in a browser at 1440px and 390px, EN and ES, no overflow, no page errors.
- `docs/BUILD-PLAN.md`, `docs/ROADMAP.md`, `CHANGELOG.md` updated.

## Next (APP2 onward, in this order)
Lead nurse diary · Messages · Tracy staff joining · Nicki step-through to a client · Carer visit
(five parts) · Live-in home tablet · Member (tablet, phone, laptop) · Family (laptop, phone) ·
Lee's emails and notifications · Video calls · Angels Remote · ICE card. Then phase 0 (database,
real login) replaces `config/sampleDay.ts` and `services/api.ts`.

## Update, same day
APP2 to APP6 were built straight after APP1 on Lee's instruction ("do everything, do not stop"). See `docs/BUILD-PLAN.md` and `docs/design/app/README.md` for what each slice covered and what was left out.
