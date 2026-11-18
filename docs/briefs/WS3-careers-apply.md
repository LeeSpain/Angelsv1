# WS3: Careers, apply, and routing

Branch: `slice/ws3-careers`. Draft pull request. Needs WS1 merged. Read `CLAUDE.md`, `docs/design/website/README.md`, and the Recruitment section of `docs/PLATFORM-BRIEF.md`.

## Goal
A future carer or nurse reads the open roles, applies, and the application is routed by area with reminders defined.

## Build (port from `docs/design/website/`)
- `Careers.dc.html` as `/careers`: open roles, what working here is like, what happens after applying.
- `Apply.dc.html` as `/careers/apply`, replacing the current `pages/JoinTeam.tsx` content. Keep the route working.
- Do not build `Recruitment-Flow.dc.html` as a page. It explains the rules below.

## Rules
1. Roles shown: live-in carer, home carer, night carer, registered nurse. Pay is `[Pay: to confirm]`. Do not invent pay, hours or benefits.
2. Form: name, phone, email, area, role, languages, qualification, right to work, availability, free text, consent with the retention period shown as `[period to confirm]`. No CV upload yet.
3. Save through `services/api.ts` as `api.application.create`, with `routeTo` set from the area: Almería, Murcia, Alicante go to that area's lead nurse (`[lead nurse name]` placeholder in config); any other area goes to Nicki and Tracy. Put the routing table in `config/recruitment.ts`.
4. Application status values, in order: received, read, called, meeting, offered, joining, cleared, closed. Define them in `types.ts`. Only a person closes an application: no code path may close or rank one automatically.
5. Define the reminder rules in `config/recruitment.ts` as data (read within 2 working days, then Tracy at 4 days) with a pure function that returns who should be reminded. Unit-test it. Nothing sends yet.
6. The thank-you screen shows the named area and the reply time as `[time to confirm]`.
7. Costa del Sol applicants are accepted and held.

## Done when
- `npm run verify` 10/10 GREEN, scoreboard pasted.
- EN and ES for everything; keyboard-only walk-through works.
- Reminder function has tests for the 2-day and 4-day cases and for weekends.
- Questions 2 to 6 stay in `docs/QUESTIONS.md`; do not guess answers.
