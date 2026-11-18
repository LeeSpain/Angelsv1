# WS2: Prices flow

Branch: `slice/ws2-prices-flow`. Draft pull request. Needs WS1 merged. Read `CLAUDE.md`, `docs/design/website/README.md`.

## Goal
A visitor sends the "Get your prices" form, sees a prices page, then books an assessment or sends a request.

## Pages to build (port from `docs/design/website/`)
- The "Get your prices" form (from `Main.dc.html`, the `#prices` section). Route `/get-prices`, also linked from the homepage and header.
- `Prices.dc.html` as `/prices`, shown only after the form is sent (redirect to the form if opened directly).
- `Book.dc.html` as `/book`. `Request.dc.html` as `/request`.

## Rules
1. Prices appear only after the form. No public price list. Quote IVA at 10%. Prices are Almería, Murcia, Alicante: hourly €19, night €25, live-in €945 a week (€135 a day) for new clients, live-in by the day €145. Take these from a single `config/rates.ts`, not scattered strings.
2. The prices page shows the services the visitor chose on the form (decided, question 7: the chosen services plus a button to see the full rate card for their area; Costa Blanca North also counts as opening soon, like Costa del Sol).
3. Form fields: who the care is for, what is needed, area, how soon, name, phone, email, consent (privacy, health information, contact). Validate. Bilingual messages.
4. Save through `services/api.ts` with a new `api.priceRequest.create`. The enquiry is saved **before** the prices page is shown. If saving fails, show an honest error with the phone number. Never show success on failure.
5. Booking: `/book` lists open assessment slots for the visitor's area. Until the diary exists, read slots from a `config/mockSlots.ts` function shaped like the future call (area in, slots out). Booking creates an appointment through `api.appointment.create`.
6. `/request` saves a request routed to Nicki and the office (`routeTo: "office"`). It confirms in plain words and shows both phone numbers.
7. Costa del Sol visitors can send the form but are told it is opening soon, and no slots are shown.

## Done when
- `npm run verify` 10/10 GREEN, scoreboard pasted.
- Every string in EN and ES.
- Keyboard-only walk-through works; focus is visible; labels are attached to fields.
- A test (or documented manual script) covers: form saved before prices shown; failure path honest; Costa del Sol path.
- `docs/BUILD-PLAN.md` updated.
