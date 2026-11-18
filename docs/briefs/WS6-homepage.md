# WS6: Homepage, version 1

Branch: `slice/ws6-homepage`, started from the WS4 branch (or `main` once WS1 to WS5 are merged). Draft pull request.
Read `CLAUDE.md`, `docs/design/website/README.md`. Lee chose version 1 on 18 Nov 2026 (`docs/QUESTIONS.md` #1).

## Goal
Rebuild the landing page (`pages/LandingPage.tsx`) to match `docs/design/website/Main.dc.html`. Do not build `Home-v2.dc.html`.

## Do
1. Match layout, copy, spacing and type of `Main.dc.html`: header, hero, services, how it works, areas, the app section, careers teaser, the "Get your prices" section, footer.
2. The "Get your prices" section is a link and short intro into `/get-prices` (built in WS2). Do not duplicate the form.
3. Each service card opens its page `/services/<slug>` (WS4). Remove the old service modals once the links work.
4. The app section links to `/app` and the careers teaser to `/careers`.
5. Areas: Almería, Murcia, Alicante live; Costa del Sol "opening soon".
6. Placeholders stay in square brackets: `[Real Angels photo: ...]`, `[Legal company name]`, `[Lead nurse name]`.
7. Keep SEO basics: one h1, a title and meta description in the active language.

## Done when
- `npm run verify` 10/10 GREEN, scoreboard pasted.
- EN and ES parity. Works at 320px and 1440px, keyboard-only walk-through works.
- No old Costa Blanca or Costa Cálida wording remains.
- `docs/BUILD-PLAN.md` updated.
