# WS3: Careers, apply, and routing

Branch: `slice/ws3-careers`. Draft pull request. Needs WS1 merged. Read `CLAUDE.md`, `docs/design/website/README.md`, and the Recruitment section of `docs/PLATFORM-BRIEF.md`.

## Goal
A future carer or nurse reads the open roles, applies, and the application is routed by area with reminders defined.

## Build (port from `docs/design/website/`)
- `Careers.dc.html` as `/careers`: open roles, what working here is like, what happens after applying.
- `Apply.dc.html` as `/careers/apply`, replacing the current `pages/JoinTeam.tsx` content. Keep the route working.
- Do not build `Recruitment-Flow.dc.html` as a page. It explains the rules below.

## Rules
1. Roles shown: live-in carer, home carer, night carer, registered nurse. All four are advertised in all three live areas (Almería, Murcia, Alicante); each area's adverts link to `/careers/apply` with that area prefilled. All roles are employed, never self-employed. Adverts and role cards show no pay at all (Lee's decision): no pay line, no placeholder. Do not invent hours or benefits.
2. Form: name, phone, email, area, role, languages, qualification, right to work, availability, free text, two separate consents: (a) required, to process the application for this vacancy; (b) optional and unticked by default, to keep the details for future vacancies for 12 months. If (b) is not ticked, details are deleted at the end of selection. Put the period (`retentionMonths: 12`) in `config/recruitment.ts` and show it in the consent text. No CV upload yet. Collect only the fields listed: no ID numbers, bank or health data at this stage.
3. Save through `services/api.ts` as `api.application.create`, with `routeTo` set from the area: Almería, Murcia, Alicante go to that area's lead nurse (`[lead nurse name]` placeholder in config); any other area goes to Nicki and Tracy. Put the routing table in `config/recruitment.ts`.
4. Application status values, in order: received, read, called, meeting, offered, joining, cleared, closed. Define them in `types.ts`. Only a person closes an application: no code path may close or rank one automatically.
5. Define the reminder rules in `config/recruitment.ts` as data (read within 2 working days, then Tracy at 4 days; the 2-day rule backs the applicant promise) with a pure function that returns who should be reminded. Unit-test it. Nothing sends yet.
6. The thank-you screen shows the named area and the promise: "We will reply within two working days." (EN and ES).
7. Costa del Sol applicants are accepted and held.

## Done when
- `npm run verify` 10/10 GREEN, scoreboard pasted.
- EN and ES for everything; keyboard-only walk-through works.
- Reminder function has tests for the 2-day and 4-day cases and for weekends.
- Questions 2 to 6 are answered in `docs/QUESTIONS.md`; all are closed.

## Joining documents (draft for lawyer and gestor to confirm)
Not collected on the application form. Used in the joining step (status `joining`), after an offer. Do not build upload yet; list them in the thank-you email copy and the Recruitment-Flow reference only if the brief for a later slice asks.
- Photo ID: DNI, NIE or passport, and the tax number (NIF/NIE).
- Right to work in Spain (residence and work permit for non-EU applicants).
- Social Security affiliation number (the gestor registers the employee before day one).
- Bank details (IBAN) for payroll.
- Qualifications: care certificate or equivalent; for nurses, the degree and the nursing college (colegio de enfermería) registration number.
- Two references, with the referee's permission.
- Criminal record certificate: the lawyer decides which certificate is lawful and proportionate for care work.
- Signed contract, privacy notice, and health and safety induction.
- Emergency contact.

## Retention (decided 18 Nov, lawyer to confirm)
Spanish data-protection guidance is to delete applications when selection ends, and keep them only with the applicant's consent. So: delete at end of selection unless optional consent (b) is ticked; if ticked, keep 12 months, then delete. Hired applicants' data moves to the employee record under employment law.
