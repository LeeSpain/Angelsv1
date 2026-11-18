# Angels platform: full build brief

Nov 18, 2026 · @Lee Wakeman

## What we are building

One app that runs Angels end to end, so every enquiry, client, carer, visit, signature, invoice and payment lives in one place and the routine work runs itself.

The decisions made so far:

- **Angels stands on its own.** Its own code, database, hosting, logins and payment account. ICE Alarm runs separately, and the two connect later through a narrow link.

- **Clean build, proven pieces.** Angels starts fresh on the same technology as ICE and lifts specific tested parts, such as login, data isolation and clock-in.

- **Everything digital and signed.** Clients, families, staff and suppliers sign in the app, and each signed document files itself on the right record.

- **A stamped visit drives the money.** Carers clock in and out on a phone or the home tablet, and those stamps produce the invoice and the paid hours.

- **Regions run themselves.** Each lead nurse recruits, plans and rotas their own area, inside controls the app enforces.

- **Spanish and English from the first screen,** with Dutch available, because the Spanish market is the growth target.

- **In-house software, outside infrastructure only.** The tax agency, the bank, the card provider, hosting and message carriers are the only outside parties.

Decisions added on 18 November, after the first draft:

- **Messaging lives in the app.** Lead nurses, the office, Nicki, staff, families and members talk inside Angels, so client details leave personal WhatsApp groups.

- **Three people sign for the company:** Lee, Nicki and Tracy. One signature completes a contract.

- **Families see live updates,** including whether medication was taken, with the member's consent. Carers' notes are shown as written.

- **Members have their own dashboard** on a home tablet, a phone or a laptop, and they control what each relative sees.

- **Every email is branded and sent through Resend,** and every email and notification has its own on and off switch in the admin area.

- **A new service: daily welfare calls, remote only.** ICE Alarm membership is required and is joined from the Angels dashboard. The pendant is optional. An unanswered call hands over to ICE.

- **Payments stay in separate companies.** Angels bills the welfare calls, and ICE bills its membership.

Decisions added later on 18 November, for the website, recruitment and the assistant:

- **Two web addresses.** The public website sits at the main address. Members, families and staff log in at app.angelsnursingcare.com. Visitors never see a login screen by accident.

- **Prices only on request.** A visitor tells us who the care is for, what they need and where, on a short form. They then see a prices page that explains the services and shows the price. There is no public price list.

- **Booking checks the lead nurse.** A visitor who wants an assessment sees the open times in the diary of the lead nurse for their area. If none fits, the request goes to Nicki and the office.

- **Every service has its own page,** and each page leads to prices, booking and the app. Daily welfare calls show as "coming soon".

- **Ask Angels, the AI assistant,** answers on the website, WhatsApp and email at any hour. It always says it is an AI, and a person is one tap away. It never makes a care decision and never makes a hiring decision.

- **Recruitment runs through the app.** An application goes to the lead nurse of the area chosen, then to Tracy, the lawyer, the signers and the gestor, with reminders at every step. A person decides who is hired.

- **A new brand.** A logo of a heart with a stethoscope and a heartbeat, a written design system, and one look for the website, the app and every email.

## The business today

Angels turns over about €1 million a year and runs close to break-even, with staff costing about 90% of income. The figures come from the project files.

| Measure                                   | Figure                          | Source                         |
|-------------------------------------------|---------------------------------|--------------------------------|
| Turnover, Oct 2025 to Sep 2026            | €1,003,734                      | Turnover by client             |
| Income, Jan to Sep 2026                   | about €760,000                  | Company figures 2026           |
| Estimated profit, Jan to Sep 2026         | about €24,000                   | Company figures 2026           |
| Clients invoiced in 12 months             | 187                             | Turnover by client             |
| Clients active in September 2026          | 83                              | Turnover by client             |
| Clients who spent under €500 in total     | 53                              | Turnover by client             |
| Share of turnover from the top 10 clients | 36%                             | Turnover by client             |
| Live-in clients on the rota               | 15                              | Weekly hours, Nov 2026         |
| Hourly clients on the rota                | 58                              | Weekly hours, Nov 2026         |
| Hourly visits a week                      | 372, of which 79% last one hour | Weekly hours, Nov 2026         |
| Bank borrowing                            | None                            | Bank of Spain report, Sep 2026 |

What this means for the app:

- **Short visits are the pricing problem,** so the app must record travel time and show profit per visit.

- **A dozen live-in clients carry the business,** so losing one must be visible the same day.

- **Clients come and go fast,** so signing up a new client has to take minutes.

- **Monthly profit swings are an accounting effect** of weekly invoices against monthly wages, so the app reports by the date care was delivered.

## Group structure

A holding company owns Angels and ICE Alarm, and each business keeps its own app, data and bank account.

<img src="brief-media/image1.png" style="width:6in;height:2.51786in" alt="group structure · holding company and two businesses" />

group structure · holding company and two businesses

The dashed line is the only connection between the two apps, and it comes later. The holding company name is still being registered.

- **Lee** runs both businesses with admin roles.

- **Martijn** is a shareholder only.

- **Rogier** advises on legal, HR and finance.

- **The ICE call centre** takes Angels calls and messages around the clock, under a written agreement between the two companies.

## People and roles

Each lead nurse runs their region completely, and the central team gives them the app, the controls and the support.

<img src="brief-media/image2.png" style="width:6in;height:3.15178in" alt="organisation · leadership, central team, five regions" />

organisation · leadership, central team, five regions

Dashed boxes are the two new areas, which stay closed in the app until they pass the launch gates.

Every person has their own named login, and each role sees only what the job needs.

| Role                      | Who            | Sees and does                                                                     |
|---------------------------|----------------|-----------------------------------------------------------------------------------|
| Owner                     | Lee            | Everything. Approves credit notes, write-offs and prices below the floor          |
| Care and business adviser | Nicki          | All regions' care records and the Angels business numbers                         |
| Office admin              | Tracy          | Clients, rota, weekly invoice sign-off, payments, reminders, staff admin          |
| Lead nurse                | One per region | Their region only: recruiting, rota, assessments, care plans, medication sign-off |
| Carer                     | Care staff     | Their own visits and those clients, clock-in, notes, medication records           |
| Family                    | Per client     | What the client has consented to, plus invoices and documents to sign             |
| Accountant                | Gestor         | Finance, read-only, and the monthly export                                        |
| Adviser                   | Rogier         | Contracts, staff HR files and finance. No client health records                   |
| Shareholder               | Martijn        | Group numbers only                                                                |

Nicki is not a registered nurse in Spain, so clinical sign-off belongs to the lead nurses.

Roles added on 18 November:

| Role           | Who                                   | Sees and does                                                                                                                                                         |
|----------------|---------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Member         | The person receiving care             | Their own visits, care plan, team, documents and invoices. Controls what each relative sees                                                                           |
| Remote caller  | Nicki at first, then new remote staff | The welfare call list, call records, the no-answer steps and the handover to ICE                                                                                      |
| Lawyer         | External                              | Only the contracts sent to them for review, with comments. No client or staff data                                                                                    |
| Company signer | Lee, Nicki and Tracy                  | Signs staff and client contracts for the company                                                                                                                      |
| Applicant      | Anyone applying for work              | Their own application and where it has reached. Nothing else                                                                                                          |
| Ask Angels     | The AI assistant, not a person        | Answers questions, quotes the rate card, books visits and takes applications. Sees only what the visitor types and the open diary times. Never decides care or hiring |

Tracy also runs the staff joining process after a lead nurse has chosen someone, and Nicki oversees all regions with step-through to any member, family or staff record.

## The app at a glance

Five kinds of people use five screens, and all of them read and write the same core.

<img src="brief-media/image3.png" style="width:6in;height:3.78571in" alt="app structure · five screens, one core, autopilot, outside connections" />

app structure · five screens, one core, autopilot, outside connections

The bottom row shows the only outside parties. Everything above it is Angels' own software and data.

The autopilot handles each routine event, and a person steps in only for the exception.

| Trigger                             | The app does                                                                                     | A person steps in when               |
|-------------------------------------|--------------------------------------------------------------------------------------------------|--------------------------------------|
| Website or WhatsApp enquiry         | Answers, quotes from the rate card, books the assessment                                         | No slot fits, or it is urgent        |
| Assessment done and contract signed | Creates the visits and the rota pattern                                                          | A shift has no cover                 |
| Carer clocks out                    | Creates the invoice line and the paid hours                                                      | Hours differ from the plan           |
| Week closes                         | Builds draft invoices for Tracy's sign-off                                                       | A line is flagged as an exception    |
| Invoice unpaid                      | Sends a reminder every 36 hours                                                                  | 14 days pass, then Lee decides       |
| Document about to expire            | Chases the person                                                                                | It is still missing                  |
| Medication dose not recorded        | Alerts the carer, then the office                                                                | A lead nurse must review             |
| Visitor asks for prices             | Saves the enquiry first, shows the prices page, offers the lead nurse's open times               | No time fits, or it is urgent        |
| Job application arrives             | Confirms in the applicant's language, sends it to the area's lead nurse, starts the reminders    | It is not read within 2 working days |
| Lead nurse makes an offer           | Starts the joining list, fills in what is known, chases documents and sends the contract to sign | A document or signature is overdue   |

Three things never run themselves: clinical decisions, hiring decisions, and complaints or safeguarding. This holds for the AI assistant too. It may answer questions and take details, but a person reads every application and a person closes it.

## How everything connects

Each step hands its record to the next one, so nothing is typed twice and nothing falls between two people.

<img src="brief-media/image4.png" style="width:6in;height:3.15178in" alt="connection map · ten steps and the ICE link" />

connection map · ten steps and the ICE link

The highlighted step is the centre of the system. A stamped visit or call feeds the care record, the family's view, the invoice and the carer's paid hours. The dashed lines are the only two things that cross to ICE.

| Hand-over                  | From                                  | To                                         | What makes it safe                                                                       |
|----------------------------|---------------------------------------|--------------------------------------------|------------------------------------------------------------------------------------------|
| Enquiry to assessment      | AI agent                              | Lead nurse's diary                         | Reminders to nurse and family, and the office is told if the assessment is not opened    |
| Assessment to contract     | Lead nurse                            | Member or family, then Lee, Nicki or Tracy | Write-up reminder until the care plan and quote are sent                                 |
| Offer to first shift       | Lead nurse                            | Tracy, lawyer, signer, gestor              | Nobody goes on the rota until every joining step is done                                 |
| Contract to rota           | Signed contract                       | Lead nurse's rota                          | Visits are created from the care plan, and gaps are flagged                              |
| Rota to visit or call      | Rota                                  | Carer phone, home tablet, Angels Remote    | Late and missing stamps raise alerts                                                     |
| Visit to care record       | Carer                                 | Lead nurse                                 | Five parts to complete, and "something has changed" goes straight to the nurse           |
| Care record to family      | Carer's taps and notes                | Family and member dashboards               | Only what the member has agreed to share                                                 |
| Visit to invoice           | Stamps                                | Tracy's weekly sign-off                    | Exceptions are listed, and the original stamp is kept                                    |
| Invoice to payment         | Sent invoice                          | Card, transfer, reminders                  | Reminders every 36 hours, then Lee decides at 14 days                                    |
| Region to senior oversight | Lead nurse                            | Nicki and Lee                              | "Needs a senior eye" list and step-through to any record                                 |
| Welfare call to ICE        | Angels Remote                         | ICE Alarm                                  | Automatic handover after three tries, and ICE's result comes back                        |
| Website to enquiry         | Visitor's form or chat                | Enquiry pipeline                           | The enquiry is saved before anything is shown, so none is lost if the page fails         |
| Application to lead nurse  | Careers form, chat or a call typed in | Lead nurse of the area chosen              | Reminder after 2 working days, then Tracy is told. Anywhere else goes to Nicki and Tracy |

Messages, alerts and branded emails run alongside every step, and each one can be switched on or off in the admin area.

Each fact is kept in one place only:

| Fact                              | Where it lives                             |
|-----------------------------------|--------------------------------------------|
| Prices                            | The rate card, by region and service       |
| Who may see what                  | The member's consent settings              |
| Hours worked                      | The stamps, never retyped                  |
| Wording of every email and notice | The templates in the admin area            |
| Who signed what                   | The signed document on the person's record |

## The website and first contact

The public website is where a family or a future carer first meets Angels. It is drawn as a set of linked pages, so every link leads somewhere real. It runs at its own address, apart from the app.

<img src="brief-media/image7.png" style="width:6in;height:3.1343in" alt="website journey · looking for care and work with us" />

website journey · looking for care, and work with us

The top rows follow a family from the homepage to a booked assessment. The row below follows a future carer from the careers page to a first shift. Ask Angels is on every page.

### From first visit to a booked assessment

1.  **Homepage.** Says plainly what Angels does, where, and who is behind it, with one clear action: get your prices.

2.  **Get your prices.** A short form: who the care is for, what is needed, where, and how soon. It carries the consent for health information and for being contacted.

3.  **Prices page.** Shown straight after the form. It explains the services the visitor chose and shows the price, with 10% IVA stated.

4.  **Book a visit.** Shows the open assessment times in the diary of the lead nurse for the area. The visitor picks one and receives a confirmation.

5.  **No time fits.** The visitor sends a request instead. Nicki and the office call to fix a time, aiming for one working day.

6.  **The enquiry is saved first,** before any page is shown, and the lead nurse and the office are alerted.

### The pages

| Page              | What it does                                                                                                                                                                                                                                               |
|-------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Homepage          | Two designs are drawn: a standard one and a bolder one with a day-of-care timeline, services as large type and a red band for the nurse's visit. Lee chooses one.                                                                                          |
| Get your prices   | The short form, then the prices page.                                                                                                                                                                                                                      |
| Book a visit      | The lead nurse's open times for the area, and a request page when no time fits.                                                                                                                                                                            |
| Six service pages | Home help and personal care, private nursing, dementia and Alzheimer's care, live-in care, respite and holiday care, and daily welfare calls (coming soon). Each has what is included, who it is for, how it works, common questions and a link to prices. |
| The app           | Shows the member's tablet and phone, the family view, and short guides, so a family sees what they will get.                                                                                                                                               |
| Careers and Apply | Open roles, what happens after applying, and the application form.                                                                                                                                                                                         |
| Ask Angels        | Explains the assistant, with example conversations and the rules it keeps.                                                                                                                                                                                 |

### Rules for the website

- **Real photographs only.** Placeholders are marked in square brackets until the photography is done, with consent from everyone shown.

- **No claim that is not proved.** "500+ families" and "24/7" stay out until verified.

- **Costa del Sol and the fifth region show as "opening soon".** Applications and enquiries there are saved and held.

- **English and Spanish from the first page,** with Dutch available.

- **Plain words, large type and strong contrast,** because many visitors are older or reading for a parent.

### Brand and design

| Item     | Decision                                                                                                                                                                                                      |
|----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Logo     | A heart with a stethoscope and a heartbeat inside it, stacked with the name, on a warm background. Locked on 18 November. Supplied as vector and image files in colour, white and reversed, with an app icon. |
| Colour   | Angels Red \#E74C3C for the logo and large shapes. A darker red \#C93B2C for buttons and small red text, because it is readable. Charcoal \#23262B, ink \#1B1D21, and a warm page \#FBF7F2.                   |
| Type     | Inter for everything. One word in Fraunces italic for accent in a headline. The logo name is set in Fraunces.                                                                                                 |
| Shape    | Buttons with 14 pixel corners, cards with 16, photographs with 24, and rounded labels.                                                                                                                        |
| Logo use | Used as supplied, never recoloured. Clear space equal to the height of the heart. Smallest sizes are 120 pixels stacked, 140 horizontal and 32 for the mark alone. Under 48 pixels, the app icon is used.     |
| Status   | The logo is locked. The app type scale, the status colours and the button red are proposed and wait for Lee's approval. A trademark search in Spain and the EU is needed before launch.                       |

## Module by module

Each module below is one part of the core, with what it must do on day one.

### Clients

- One record per client, with a separate billing account, because the payer is often a family member.

- An "about me" page: life story, routines, likes and dislikes.

- Key facts in one place: conditions, allergies, GP, emergency contacts and wishes.

- A one-page hospital summary in Spanish, ready to print.

- Status changes that trigger the right actions: hospital pauses care and invoicing, death stops every reminder at once.

### Staff and HR

- Recruitment pipeline per region, run by the lead nurse.

- **Applications arrive from the careers page, from the assistant or from a call the office types in,** and land in one pipeline. The area chosen decides who reads them.

- **Each application keeps its history:** who read it, what was said, and why it moved or closed.

- Staff record with contract, pay band, documents, training and expiry dates.

- A carer cannot be put on the rota until their documents are verified.

- Carer profile for families: photo, experience and languages. No video for now.

### Signed documents

- Every document follows the same steps: template, send, sign on a phone, file on the record, track the expiry.

- Templates in Spanish and English, with Spanish as the master.

- A signature records who, when, how they were identified and a fingerprint of the document.

- Covers the client contract, consents, card agreement, staff contracts, policy pack and supplier agreements.

### Rota and clock-in

- Two patterns from the start: hourly visits and live-in days.

- Carers clock in and out on their phone, or with a personal PIN on the home tablet.

- Each stamp records who, the server's time and the location. A stamp never blocks a carer from starting work.

- Alerts for a late arrival, a stamp in the wrong place, an open visit and an unfilled shift.

- Travel time between visits is recorded, so each visit shows its real cost.

- Working-time and rest rules are checked when a shift is planned.

### Care records and the home tablet

- Care plan signed off by a lead nurse, with a review date.

- Visit notes, each stamped with name and time.

- Medication: every dose is marked given, refused or omitted with a reason. An unmarked dose raises an alert.

- Handover between live-in carers, written by one and confirmed by the next.

- Break and night-disturbance logs for live-in carers.

- The tablet is locked to one client and shows health details only after a carer's PIN.

- A printed fallback in each home for when the system is down.

### Finance

- Rate card and pay bands per region, each with a start date.

- Weekly draft invoices built from stamped visits, with IVA set per service line.

- Tracy's sign-off screen, described in the weekly money cycle below.

- Invoices numbered and chained for Verifactu. A sent invoice is corrected only by a credit note.

- Card on file with Stripe or Mollie, bank transfer, and direct debit later.

- Approved hours exported for the gestor, who runs payroll.

- Profit per client, per visit and per region.

### Family access

- A dashboard showing who is on duty, today's summary, what is coming up, messages and things to do.

- The client decides what each family member sees: everything, wellbeing only, or billing only.

- One lead family contact whose instruction counts.

- Notifications in four groups: urgent at any hour, care events, daily or weekly summaries, and admin.

- Video calls between family, client, carer and lead nurse, with no recording by default.

### AI assistant: Ask Angels

- Answers on the website, WhatsApp and email at any hour, in the person's language.

- Says it is an AI, quotes only from the rate card, and gives no medical advice.

- Books the assessment in the right lead nurse's calendar and follows up.

- Sends the quote and contract after the assessment.

- Passes emergencies and urgent cases to a person at once, with a person one tap away at every step.

- **Works the same way on the website, on WhatsApp and by email,** with one conversation record. If a visitor starts on the website and continues on WhatsApp, nobody asks them to repeat themselves.

- **Answers questions about work too,** such as areas, roles and what happens after applying, and can take an application in the chat. It does not give pay figures that are not confirmed.

- **Never ranks, scores or rejects an applicant.** A lead nurse reads every application and only a person closes it. This keeps Angels clear of the EU rules on automated hiring.

- **Never gives medical advice,** and any health question or sign of an emergency goes to a person at once, with the number for 112 shown first.

- **Quotes only from the live rate card.** If a price is not on it, the assistant says so and offers a person.

- **A person can take over any conversation,** with the full history, and the visitor is told who has joined.

- **Chats are saved on the enquiry or application,** with consent, and are kept under the same rules as other records.

### Compliance

- A log of every record opened and every change, which nobody can edit.

- Consent records for health data, family access and location stamps.

- Consent records for applicants' details and for chats with the assistant, with the period each is kept.

- Incident, complaint and safeguarding logs that escalate to a person.

- Launch gates for a new region: lead nurse, registration, five vetted carers, rate card and on-call cover.

### Diary and assessments

- A week calendar for each lead nurse, where initial assessments stand out from visits, reviews and interviews.

- Reminders when booked, the evening before, two hours before and at the time to leave.

- The office is told if an assessment is not opened ten minutes after its start.

- A write-up flag stays until the care plan and quote are sent.

### Messaging

- One conversation per member, shared by the family, the lead nurse and the office, and saved on the member's record.

- Direct messages and team groups for staff, a leadership group, and company announcements with a read count.

- Staff-only notes inside a conversation, clearly marked so they are never mistaken for a reply.

- A "needs reply" list with waiting times, and escalation to the office when a family waits too long.

- A translate button, and hand-over of a conversation to a colleague.

- Carers are not in family conversations, messages are not for emergencies, and nothing is deleted.

### Recruitment and careers

A person applies on the careers page or in the assistant chat. From there the application moves through nine steps, each with an owner, a deadline and a reminder if it is missed. The same record moves along, so nothing is typed twice.

<img src="brief-media/image8.png" style="width:6in;height:2.7313in" alt="recruitment flow · nine steps from application to first shift" />

recruitment flow · nine steps from application to first shift

The highlighted step is the only decision point. Everything after it is joining, run by Tracy. The bottom row shows what the app does when something stalls.

| \#  | Step                    | Owner           | What the app does                                                                                                                                         | So nothing is missed                                                                  |
|-----|-------------------------|-----------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------|
| 1   | Application arrives     | Applicant       | Creates the record, saves consent, sends a confirmation in the applicant's language                                                                       | Routed by area. Anywhere else goes to Nicki and Tracy                                 |
| 2   | Read and reply          | Lead nurse      | Puts a task on the lead nurse's board. Nurses also go to Nicki for a check on registration                                                                | No reply in 2 working days: reminder. At 4 days: Tracy is told                        |
| 3   | First call              | Lead nurse      | Saves the outcome with a written reason                                                                                                                   | Only a person closes an application. "Not now" sends a kind reply from a named person |
| 4   | Meet the team           | Lead nurse      | Records the interview and asks the applicant for references from their phone                                                                              | References not returned in 5 days: one nudge                                          |
| 5   | Choose                  | Lead nurse      | Makes the offer in the app and hands Tracy the joining task, already filled in                                                                            | A pay band outside the range goes to Nicki                                            |
| 6   | Documents               | Tracy           | Checks the list on the person's phone: ID or NIE, social security number, bank, qualifications, references, criminal record certificate and right to work | Missing items are chased. Expiry dates are saved                                      |
| 7   | Contract and signatures | Lawyer, signers | Sends the approved template. The joiner signs with an SMS code and Lee, Nicki or Tracy signs for the company                                              | Unsigned in 3 days: reminder to the right person                                      |
| 8   | Registered and cleared  | Gestor          | Records the registration and completes the carer profile for families                                                                                     | No rota place until this is done. The app enforces it                                 |
| 9   | First shift             | Lead nurse      | Adds the carer to the rota, switches on clock-in and notes, and books check-ins at day 3 and day 7                                                        | Lead nurse is on call for the first week                                              |

### Rules for recruitment

- **A person decides.** The assistant never ranks or rejects. Every application is read by a lead nurse.

- **The area decides who reads it.** Almería, Murcia and Alicante go to their lead nurse. Other areas go to Nicki and Tracy until a lead nurse is in place.

- **Nobody goes on a rota half-joined.** Documents verified, contract signed and registration done, all three.

- **Documents expire, and the app notices.** Sixty days before a date, the carer and the lead nurse are told.

- **Applicants' details are kept for a limited time.** Unsuccessful applicants are asked if Angels may keep them. If not, they are deleted. The period is still to be decided.

- **Open roles shown first:** live-in carer, home carer, night carer and registered nurse. This list is a draft.

### Staff joining

- Five stages: offer accepted, details and documents, contract, signatures, registered and cleared.

- Tracy runs it. The lead nurse chooses the person, and the gestor registers them before day one.

<!-- -->

- Joining starts by itself when the lead nurse makes an offer, with everything already known from the application filled in.

<!-- -->

- The lawyer approves each contract template once, and only a contract that differs goes for review.

- The joiner signs on their phone with a code by SMS. Lee, Nicki or Tracy signs for the company.

### Carer app

- A "Clock in" button on the next visit, with directions and key facts.

- Each visit has five parts: tasks, medication, how the member is today, a note that can be spoken, and finish.

- "Has something changed?" tells the lead nurse at once.

- Unfinished visits follow the carer until they are completed, and the lead nurse can see them.

### Member dashboard

- Three forms: a simple big-button screen for a home tablet, a phone version and a laptop version.

- Next visit, the week ahead, their team, their care plan to read and agree, documents and invoices.

- "Who sees my information", set by the member for each relative.

- "How was your care today?", answered privately to the lead nurse.

- "I need help now" rings the office.

### Video calls

- Family to member, member to family, and care reviews with the lead nurse, member and family together.

- Only people the member has approved can ring the home tablet.

- No recording. Each call is logged on the member's record, and a weak connection drops to sound only.

- The care review screen has private notes beside the call and saves the outcome to the care record.

### Emails and notifications

- Every message the app sends is a branded template, listed in the admin area in English, Spanish and Dutch.

- Each template has its own switches for email, SMS and app alert, and one button pauses all optional messages.

- Legal and safety messages are always on: signed copies, invoices, price change notices, logins and safety alerts.

- Emails carry no health details. They link into the app.

<!-- -->

- Applicant emails, such as the confirmation and the "not this time" reply, are templates in English and Spanish like any other.

<!-- -->

- Sent through Angels' own Resend account, with a delivery log and bounce alerts.

### Welfare calls and the ICE link

- A daily remote call in an agreed window, with a short checklist and a note, shown live to the family.

- For people with no home care, and as an extra for hourly clients.

- ICE Alarm membership is required and is joined from the Angels dashboard, with details pre-filled once the member agrees to share them. The pendant is optional.

- After three unanswered tries the call hands over to ICE, and ICE's result comes back to the record.

- Members who have joined ICE get a "Speak to ICE now" button on their Angels dashboard.

- Nicki makes the calls first, seven days a week with a trained stand-in, and new remote staff get the Angels Remote dashboard.

- A key holder on every record, and an "I'm out today" option to avoid false alarms.

## The weekly money cycle

Billing stays weekly, and Tracy signs off every invoice by checking stamped hours against the invoice and the payment.

<img src="brief-media/image5.png" style="width:6in;height:2.91964in" alt="weekly money cycle · 5 steps, 2 side paths" />

weekly money cycle · 5 steps, 2 side paths

Clean lines go straight along the top row. An exception drops to Tracy, who amends it and sends it back to the draft.

**The sign-off screen** shows one line per client with three checks: hours stamped, invoice, payment. Clean lines are approved in one click. The app flags a line when:

- a clock-in or clock-out is missing;

- stamped hours differ from the plan;

- hours were corrected by hand;

- a late cancellation is chargeable under the contract;

- the price does not match the signed contract.

**Tracy's controls.** Before sending she can change lines, add extras, apply a credit with a reason, hold or split an invoice, and change the payer or payment method. After sending she can resend, record a payment by hand, charge the card, refund, or issue a credit note.

**Two rules the app enforces:**

- A sent invoice is never edited. It is corrected with a credit note.

- A stamp is never overwritten. The original stays beside the change, with name, time and reason. The carer and lead nurse are told, and Lee gets a weekly list.

**Cards on file.** The payer enters the card once on a secure Stripe or Mollie page and signs a card agreement. Each payer chooses a mode:

| Mode          | What happens each week                                                                     |
|---------------|--------------------------------------------------------------------------------------------|
| Confirm first | The invoice arrives with an approve button, and the card is charged after approval         |
| Automatic     | The invoice is sent, the card is charged a set number of days later, and a receipt follows |

**Reminders** start 36 hours after the invoice is sent and repeat every 36 hours, in daytime only. They stop when the invoice is paid, when Tracy pauses them, when a query is open, or when the client is in hospital or has died.

## Prices and regions

Prices are set per region and per service, and 10% IVA is added on top of the prices below. The current prices come from the March 2026 client contract.

| Service               | Current areas, today | New areas, suggested |
|-----------------------|----------------------|----------------------|
| Hourly care, per hour | €19.00               | €23 to €25           |
| Night hours, per hour | €25.00               | To set               |
| Live-in, per week     | €945 (€135 a day)    | €160 to €170 a day   |
| Live-in, by the day   | €145                 | To set               |

The new-area prices are starting points to test against competitors, because no competitor prices have been checked yet.

Pricing changes still to decide for the current areas:

- **A higher rate or a minimum for one-hour visits,** because four in five visits last one hour and carry the travel cost.

- **A setup fee or minimum first booking,** to cover clients who use very little care.

- **Supplements** for weekends, bank holidays, couples and high dependency.

- **A yearly review clause** in every contract.

How the app holds prices:

1.  Each price has a service, a unit, a region and a start date, so old invoices keep old prices.

2.  Pay bands sit beside the rate card, so every quote shows its margin before it is sent.

3.  A quote below the margin floor needs Lee's approval.

4.  Each client's signed price is stored on their record.

5.  A price rise is one run: the app sends the 30-day notices the contract requires and switches the price on the date.

Prices differ by region and by service, never by the client's nationality or language.

## Build order

Eight phases, started in this order, with phase 0 first because nothing real can go in before it.

<img src="brief-media/image6.png" style="width:6in;height:2.53571in" alt="build roadmap · phases 0 to 6" />

build roadmap · phases 0 to 6

The highlighted phase is the one to start now. Each phase runs beside the existing spreadsheet for one full cycle before the spreadsheet is retired.

| Phase                     | What gets built                                                                                                                                                                                                                                                                                                         | It is done when                                                                                         |
|---------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|
| 0\. Foundations           | EU database, real login with two-step sign-in, all roles, five regions with two marked "opening soon", audit log, Angels' own Resend account with the branded email layout and the on and off switches, website forms saving, including the price request and the careers application, and alerting, demo doors removed | A website enquiry reaches Tracy by branded email, and a lead nurse can log in and see only their region |
| 1\. People and documents  | Members and billing accounts imported, staff records, document vault, online signing with three company signers, the 2026 contract and consents, the recruitment pipeline and applicant routing, staff joining with the lawyer's restricted login                                                                       | A new member signs on a phone, and a new carer goes from offer to cleared without paper                 |
| 2\. Rota and clock-in     | Hourly and live-in patterns, the lead nurse diary and assessment reminders, phone and tablet stamps, alerts, travel time, in-app messaging                                                                                                                                                                              | One region runs a full week with no Excel rota and no WhatsApp group                                    |
| 3\. Care records          | Care plans, the carer app's five-part visit, medication, handover, incidents, the home tablet, printed fallback                                                                                                                                                                                                         | One live-in home and five hourly members run a month beside paper, with no gaps                         |
| 4\. Money                 | Rate card and pay bands per region, weekly run, Tracy's sign-off, Verifactu chain, card on file, reminders every 36 hours, hours export, margin per member                                                                                                                                                              | A week's invoices match the stamped hours, and the gestor accepts the hours export                      |
| 5\. Family and members    | Family and member dashboards, live updates, consent controls, video calls                                                                                                                                                                                                                                               | Five families and their members use it for a month                                                      |
| 6\. Autopilot             | the Ask Angels assistant on the website, WhatsApp and email for enquiries and applicants, automatic chasing, regional scorecards, Nicki's overview and step-through, launch gates                                                                                                                                       | An enquiry goes from first message to booked assessment with no staff time                              |
| 7\. Welfare calls and ICE | Angels Remote dashboard, the welfare call record, the ICE upgrade card, pre-filled joining and the no-answer handover                                                                                                                                                                                                   | Ten members receive daily calls, and a test handover reaches ICE and comes back                         |

The welfare service can be piloted by hand with a few members before phase 7, because Nicki can keep the call notes in the app from phase 3.

The new website is built beside phase 0 and goes live when its forms save to the database, so no enquiry or application is lost. Until the assistant arrives in phase 6, the forms and the two phone numbers carry the load.

If John's leaving date is close, the invoicing part of phase 4 moves up beside phase 2, so what he knows is captured before he goes.

## How we build

Angels is built clean in its own repository, on the same technology as ICE, lifting proven pieces one at a time.

**What stays separate from ICE:** the code repository, database, hosting and web address, staff logins, payment account, AI account, and the email and SMS sender.

**Pieces lifted from the ICE platform and adapted:**

| Piece in ICE                                                | Use in Angels                                          |
|-------------------------------------------------------------|--------------------------------------------------------|
| Staff invites, two-step login, password rules               | Login for every role                                   |
| Data-isolation rules and their automatic test               | Each lead nurse sees only their region                 |
| Automatic database updates and release checks               | The same release process from day one                  |
| Clock in and out with location, corrections, overlap checks | Carer clock-in on phone and tablet                     |
| Monthly hours report for the gestoría                       | Hours export for payroll                               |
| Shift handover                                              | Live-in carer handover                                 |
| Invoice layout with QR code and the Verifactu record chain  | Weekly client invoices                                 |
| Accountant portal and monthly export                        | The gestor's read-only login                           |
| Consent model, data deletion, activity log                  | Client and family consents, audit trail                |
| Notification rules for email, SMS, WhatsApp and push        | Staff and family alerts                                |
| The AI assistant's safety gates and human handoff           | The Ask Angels assistant, for enquiries and applicants |
| Lead board and automatic follow-up                          | The enquiry pipeline                                   |

**Built fresh for Angels:** clients, care plans, visits, medication records, the home tablet, the family dashboard, regions and regional rate cards.

**Left behind:** pendants, SOS, GPS, partners and commissions, social media and the old data imports.

**Kept from the current Angels repository:** the public website, rebuilt to the new design. The old dashboard screens are a reference only.

**Working method:**

1.  One Claude Code brief per slice, under 4,000 characters, ready to paste.

2.  Every change goes to main through a pull request with the checks passing.

3.  Each Claude Code report is checked against what was asked before the next brief.

4.  Security lessons from the ICE review apply from day one: signed checks on every provider callback, two-step login enforced on the server, logs nobody can edit, and request limits held in the database.

5.  Verifactu is built first and tested against the tax agency once Angels has its own company certificate.

## Open decisions and risks

These points are not settled yet. The first group is yours to decide, the second needs the lawyer or gestor, and the third is housekeeping before go-live.

### For Lee to decide

- [ ] The largest credit or discount Tracy can give without your approval.

- [ ] How many days pass between sending an invoice and an automatic card charge.

- [ ] Stripe or Mollie for Angels' own payment account.

- [ ] The rate or minimum for one-hour visits, and whether to add a setup fee.

- [ ] New-area prices, after checking competitors.

- [ ] Which new area opens first, and who the lead nurses will be.

- [ ] Which lead nurse is the named clinical lead, and the wording of Nicki's title.

- [ ] John's leaving date, which decides whether invoicing moves earlier.

Added on 18 November:

- [ ] Whether the app says "member" or "client" throughout.

- [ ] Whether carers all have their own smartphones, or some need a company phone.

- [ ] Who covers a lead nurse's assessments and region when she is away.

- [ ] Whether Tracy sees all regions together or one at a time.

- [ ] Whether Tracy may sign a contract she has changed from the template.

- [ ] Whether Nicki can act on a medication alert or only alert the nurses.

- [ ] The hours in which families may ring a member's tablet.

- [ ] The price of the welfare call packages, and the discount for ICE members.

- [ ] The named stand-in for Nicki's welfare calls, so seven days can be offered.

- [ ] Which region pilots the app first.

Added later on 18 November, for the website and recruitment:

- [ ] Which homepage design to build, the standard one or the bolder one.

- [ ] How much the prices page shows: only the services chosen on the form, or the whole rate card.

- [ ] The name of the fifth region, so it can show as "opening soon".

- [ ] Whether each role is employed or self-employed. This decides the contract, the social security and what Tracy and the gestor collect.

- [ ] The documents a joiner must supply.

- [ ] Which roles to advertise first and where, and whether adverts show pay.

- [ ] The reply time promised to applicants, such as a call within two working days.

- [ ] How long unsuccessful applicants' details are kept.

- [ ] The hours in which a person takes over a chat from the assistant.

- [ ] The legal company name and CIF for the footer, and who is photographed for the website, with consent.

### For the lawyer and the gestor

- [ ] **Ownership.** The filed 2024 accounts name John Charles Campbell as 100% owner and sole administrator, updated June 2025. Get a current registry extract.

- [ ] **Negative equity.** Net worth was minus €4,264 at the end of 2024, with a further loss in 2025. Confirm what must be done to restore it.

- [ ] **IVA per service,** and the date Verifactu applies to Angels.

- [ ] **Live-in working time.** Review a live-in carer contract against the hours and rest rules.

- [ ] **The five self-employed workers.** Confirm the arrangement is safe.

- [ ] **Insurance.** The liability policy dates from 2023, is priced on €700,000 turnover and has a €1 million limit.

- [ ] **Data protection.** An impact assessment, and a new client consent, because the current contract promises no data goes to third parties while the ICE call centre takes calls.

- [ ] **Company name.** The contract uses both S.L. and S.L.U.

- [ ] **Regional registrations,** including the two new areas.

- [ ] **Signature level** needed for each type of document.

- [ ] **Shareholders' agreement** for the holding company, and a written licence for code lifted from ICE.

- [ ] **Car lease.** It runs to August 2028. Check who guaranteed it.

Added on 18 November:

- [ ] **Authority to sign.** What Nicki and Tracy need in writing to sign contracts for the company.

- [ ] **Welfare calls with required ICE membership.** The sign-up wording for two companies and two agreements, and the member's consent to share details with ICE.

- [ ] **Agreement between Angels and ICE** for the no-answer handover and for the call centre taking Angels calls.

- [ ] **Insurance and registration for a remote service,** and where clinical advice by video would begin.

- [ ] **Location stamps and family access to medication.** Confirm the consent wording for staff and for members.

- [ ] **Resend and the payment provider.** Data agreements and EU processing.

Added later on 18 November, for the website and recruitment:

- [ ] Applicants' data. A privacy notice, the consent wording on the form and the period details are kept.

- [ ] Automated hiring. Confirm that an assistant that answers questions and takes applications, with people making every decision, stays outside the EU high-risk rules for recruitment.

- [ ] The assistant. The wording that says it is an AI, health details typed into a chat, how chats are kept, and where they are processed.

- [ ] Contract templates for each type of worker, once employed or self-employed is decided.

- [ ] Prices shown only after a form. Confirm this meets the consumer information rules before a contract.

### Before the website goes live

- [ ] Make the ICE platform repository private again, and move the Angels repository out of the ICE organisation.

- [ ] Correct the legal name on the website, privacy page and footer.

- [ ] Verify or remove "500+ families" and "24/7".

- [ ] Mark Costa del Sol as "opening soon". Today's clients are in Almería, Murcia and Alicante only.

- [ ] Copy the images still loading from the old website into the Angels repository.

<!-- -->

- [ ] Replace every bracketed placeholder on the website: legal name, CIF, lead nurse names and photos, pay, the fifth region and the reply times.

- [ ] Put the new logo files into the website, the app and the email layout, and run the trademark search.

- [ ] Point app.angelsnursingcare.com at the app, and keep the main address for the public site.

- [ ] Take real photographs, with consent, to replace every photo placeholder.

### Risks to keep in view

- **Too much change at once.** New owner, John leaving, new app, new prices and new areas all land together, so the phases go one at a time.

- **Thin cash.** At the end of 2024 the company held €34,000 against €76,500 owed, so new areas need their own agreed budget.

- **One person holds it together.** The system and the business both run through Lee, so a named deputy and written procedures matter.

- **Medication records are safety-critical.** That module runs beside paper for a month before paper is dropped.

## Are we ready?

The design is ready to start building phase 0 today. It is not ready to build straight through to the end, because later phases wait on decisions and legal checks listed above.

### What is ready

- The structure: one core, a screen for every role, and one record that flows from enquiry to paid invoice.

- The look: 25 screens drawn on the design canvas in Angels Red, for laptop, tablet and phone. The website is drawn as well: two homepage designs, prices, booking, six service pages, the app page, careers, the application form and the Ask Angels assistant, with a design system and the new logo.

- The rules: who sees what, who signs, what is always on, and what never runs itself.

- The order: eight phases, each going live before the next starts.

### What each phase still needs from you

| Phase                     | Needs before it can start                                                                                                                                                                                                                    |
|---------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 0\. Foundations           | Nothing to decide for the app. You create the EU database project, the Resend account and give access to the website domain. Choose the homepage design, and settle the careers decisions so the careers page can go live with real answers. |
| 1\. People and documents  | "Member" or "client". Authority for the three signers. Updated contract wording. The member and staff lists from the spreadsheets                                                                                                            |
| 2\. Rota and clock-in     | Carers' phones. Cover for an absent lead nurse. The pilot region                                                                                                                                                                             |
| 3\. Care records          | Tablets chosen and locked down. The consent wording for sharing medication with family                                                                                                                                                       |
| 4\. Money                 | IVA per service. Stripe or Mollie. Tracy's credit limit. Days before an automatic charge. One-hour visit pricing. The company certificate for Verifactu                                                                                      |
| 5\. Family and members    | Calling hours. The lawyer's line on video and clinical advice                                                                                                                                                                                |
| 6\. Autopilot             | The AI account, a WhatsApp business account and the hours when a person takes over a chat                                                                                                                                                    |
| 7\. Welfare calls and ICE | Prices. An ICE membership without a pendant. The stand-in caller. The agreement between Angels and ICE                                                                                                                                       |

### Screens not drawn yet

These can be designed just before their phase:

- the rota planner, where a lead nurse builds the week;

- the care plan and medication list editors;

- the invoice and credit note screens;

- Lee's own overview of money and margin;

- the AI enquiry conversation inside WhatsApp and email, since the website version is drawn;

- first login and training screens.

### Before any real member or staff data goes in

- [ ] Registry extract confirming who owns and administers the company.

- [ ] The negative equity point answered by the lawyer or gestor.

- [ ] Data protection impact assessment and updated consents.

- [ ] Insurance brought up to date.

- [ ] The ICE platform repository made private, and the Angels repository moved.

### Three things still open in the design

1.  **Moving the existing data in.** There is no plan yet for importing today's members, staff, rota and prices from the spreadsheets, or for capturing what John knows.

2.  **Working without signal.** We have said the carer app and tablet must work offline, but not exactly what they can do offline.

3.  **Wording.** The Spanish text for every screen and website page, and the wording of the email templates and the assistant's replies, are not written.

### First steps this week

1.  Start phase 0, which also fixes the website forms that are losing enquiries today.

2.  Settle the recruitment decisions, so the careers page and the application form can go live with real answers.

3.  Send the lawyer and gestor their lists from this brief.

4.  Answer the phase 1 decisions, so phase 1 can follow without a gap.

5.  Choose the homepage design, so the website build can start beside phase 0.
