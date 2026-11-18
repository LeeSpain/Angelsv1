# WS4: Service pages

Branch: `slice/ws4-services`. Draft pull request. Needs WS1 merged. Read `CLAUDE.md`, `docs/design/website/README.md`.

## Goal
Each service has its own professional page. One template, six data sets.

## Build
Port `Service-*.dc.html` as one component, `pages/ServicePage.tsx`, route `/services/:slug`. Slugs: `home-help`, `nursing`, `dementia`, `live-in`, `respite`, `welfare-calls`. Put all content in `config/services.ts`, in EN and ES, taken from the six design files (title, intro, what is included, who it is for, how it works, questions, related services).

## Rules
1. Sections in order: hero, what is included, who it is for, how it works, common questions, call to action, other care we offer, footer.
2. Every call to action goes to `/get-prices`. Welfare calls say "coming soon" and the button reads "Register your interest".
3. Keep the bracketed placeholders from the designs (`[Nursing tasks Angels offers, to confirm]`, `[Training and experience to confirm]`, `[Minimum stay to confirm]`, `[Price to be set before launch]`).
4. Unknown slug shows the existing not-found page.
5. Update the homepage and menu links so each service card and menu item opens its page. The existing modals can stay until WS6.
6. Add a `<title>` and meta description per page, in the active language.

## Done when
- `npm run verify` 10/10 GREEN, scoreboard pasted.
- All six pages render at 320px and 1440px with no overflow.
- Strings in EN and ES with parity.
- FAQ uses native disclosure elements and is keyboard operable.
