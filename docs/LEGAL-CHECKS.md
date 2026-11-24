# Legal checks before going live

Claude's best understanding of what Spanish and EU law needs, written 18 Nov 2026. **None of this has been checked by a lawyer or gestor.** Each item below must be signed off before the site takes real applications or customer enquiries. Lee decides who checks which part.

## 1. Recruitment (careers and apply)

| Item | What we built it to do | Who checks | Signed off |
|---|---|---|---|
| Legal basis for handling applications | Required consent to process the application for the vacancy applied for | Lawyer | |
| Retention of unsuccessful applicants | Delete at end of selection. If the applicant ticks a separate optional box, keep 12 months, then delete. Guidance from the Spanish data agency (AEPD) is to delete when selection ends and keep only with consent | Lawyer | |
| Privacy notice at the form | Who we are, why we hold the data, how long, rights (access, correction, deletion), contact. Must exist in EN and ES | Lawyer | |
| Data collected on the form | Only name, phone, email, area, role, languages, qualification, right to work, availability, free text. No ID, bank or health data | Lawyer | |
| Reply promise | "We will reply within two working days." Backed by an internal reminder rule | Lee | |
| **Pay in job adverts (new law, 19 Nov 2026)** | **Not done.** Real Decreto-ley 39/2026 (BOE 18 Nov 2026, in force 19 Nov 2026) says job offers must state the starting pay, and an employer may not ask a candidate what they earn or earned before. Our adverts on `/careers` show no pay (Lee's decision of 18 Nov, made before this law). The form does not ask about pay history, which is right. Lee to supply the starting pay or pay band for each role; do not publish the adverts for real use until then. See question 10 in `docs/QUESTIONS.md` | Lawyer or gestor | |
| Never ask pay history | Not asked on the form. Interviewers must not ask it on a call or at a meeting either. Add to the interview notes for lead nurses | Lawyer | |
| Duties for employers with 50 or more staff | Angels has more than 50 people on payroll, so these probably apply and are outside the app: an equality plan with a pay audit, a pay register, and planned LGTBI equality measures that include how staff who interview are trained. Gestor to confirm which are already in place | Gestor | |
| No trawling of candidates' social media | The app has no such step. Lead nurses should not look up candidates' personal social media as part of selection | Lawyer | |
| CV attached to an application (new, 24 Nov 2026) | Optional PDF or Word file, up to 5 MB, seen only by the people who read applications. It is personal data covered by the same consent as the form. It is deleted when an application is closed unless the applicant ticked the keep-for-12-months box. The privacy notice must name CVs. Today the file stays in the browser it was sent from (no storage yet), so nobody but that device sees it | Lawyer |
| No automatic decisions | The AI assistant never ranks, rejects or shortlists a person. Only a person closes an application (EU AI Act treats hiring tools as high risk) | Lawyer | |

## 2. Joining documents (asked only after an offer)

| Document | Why | Who checks |
|---|---|---|
| Photo ID (DNI, NIE or passport) and tax number | Identity and payroll | Gestor |
| Right to work in Spain (residence and work permit if non-EU) | Employer must verify | Gestor |
| Social Security number | Gestor registers the employee before day one | Gestor |
| Bank details (IBAN) | Payroll | Gestor |
| Qualifications; for nurses, degree and nursing college registration number | Care and nursing roles | Lawyer |
| Two references, with the referee's permission | Safe recruitment | Lawyer |
| Criminal record certificate | Which certificate is lawful and proportionate for care of adults is **not decided**. The Spanish data agency's published position is that an employer cannot require one unless a law authorises it; a court ruling in August 2026 annulled a fine in a case about negative certificates, so the position is unsettled. Do not ask for one until the lawyer says which | Lawyer |
| Signed contract, privacy notice, health and safety induction | All roles are employed | Lawyer and gestor |
| Emergency contact | Safety | Lawyer |

## 3. Website and customers

| Item | Notes | Who checks |
|---|---|---|
| Prices only after the "Get your prices" form | No public price list. The form collects data, so it needs its own privacy notice and consent | Lawyer |
| Legal company name, CIF, registered address in the footer | Footer shows Andalucia Nursing Care, S.L.U., CIF B09987256, Mojácar address, from Lee's filings. The tax filings say "S.L." and the client contract says "S.L.U.": gestor to confirm the correct form. Also confirm any care-sector registration number to show (none shown now) | Gestor |
| Cookie notice and policy | Needed if any analytics or non-essential cookies are used | Lawyer |
| Terms of use and privacy policy pages | EN and ES | Lawyer |
| AI assistant ("Ask Angels") | Says it is an AI, never a person, never makes a care or hiring decision. Chat logs are personal data: retention to decide | Lawyer |
| Welfare calls | Shown as "coming soon" only. Do not sell as live | Lee |
| Clinical wording, regulatory numbers, registration claims | None invented. Add only what Lee supplies and a professional confirms | Lee |

## 4. Care records (later phases)

Health information is special-category data. Before the app holds any care record: lawful basis, who can see what, how long records are kept, and a data protection impact assessment. Not built yet.

## How to use this file

Send it to the lawyer and gestor as it stands. Record each answer in the "Signed off" column and change the matching brief in `docs/briefs/`. Nothing goes live on real data until section 1 and the privacy notice are signed off.

## 5. Wording already on the site that makes a claim (check before launch)

| Where | Wording | Why check |
|---|---|---|
| Homepage and footer | "Licensed, insured and always personal" | Needs the licence and insurance to be real and current. If unsure, remove "licensed, insured" |
| Footer | "RGPD/GDPR compliant" | A compliance claim. Keep only once the lawyer confirms the privacy work is done |
| `/legal/privacy`, `/legal/terms`, `/legal/cookies` | Draft text written by Claude, with `[to confirm]` gaps | Lawyer to review and fill the gaps. Remove the "draft" banner only after sign-off |
| Staff Quick access buttons | Demo only, shown in dev builds, hidden in production | Never switch on `VITE_DEMO_MODE` for the live site |

## Hero photo (added 19 Nov 2026)
The homepage hero photo (`public/images/hero-home.jpg`) is AI-generated (Gemini). It shows no real team member or client. Replace it with a real Angels photo, with consent, before launch, or keep it only if you are happy to use an AI-generated image on a care website.

## 6. Records the app now holds (added 24 Nov 2026, APP9)

| Item | Notes | Who checks |
|---|---|---|
| Incident, complaint and safeguarding log | Holds health details and names. Who may read it, how long it is kept, and which incidents must be reported outside Angels are not decided | Lawyer |
| Messages with families, members and carers | Personal data, sometimes health data. Retention and who has oversight access (Lee, Nicki) to confirm | Lawyer |
| "Where is my application?" page | Shows an application's step to anyone who types its email. Fine while records stay on one device. Before the database goes live it must send a one-time link to that email instead | Lawyer |
