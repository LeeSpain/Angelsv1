# WS1: Brand, tokens, logo, regions

Branch: `slice/ws1-brand`. Draft pull request. Read `CLAUDE.md`, `docs/BUILD-PLAN.md`, `docs/DESIGN-SYSTEM.md`.

## Goal
Bring the existing public site onto the new logo and tokens, and fix the region wording. No new pages.

## Do
1. Add Tailwind tokens for the November 2026 colours in `docs/DESIGN-SYSTEM.md` (button red `#C93B2C`, deep red, soft, tint, warm page `#FBF7F2`, status colours). Keep existing token names working.
2. Use `#C93B2C` for button backgrounds and small red text. Keep `#E74C3C` for the logo and large shapes.
3. Replace the logo in `components/public/PublicShell.tsx` (header on white, footer on charcoal) and in the login page with the files in `public/brand/`. Use the SVGs. Set the favicon from `public/brand/angels-app-icon.svg`.
4. Regions: live are Almería, Murcia, Alicante. Costa del Sol shows "opening soon" with no booking. Update the region data behind `pages/RegionPage.tsx`, the landing page and the booking form options, in EN and ES. Remove Costa Blanca and Costa Cálida wording. Keep old URLs working with redirects.
5. Do not change layout, copy or behaviour beyond this.

## Done when
- `npm run verify` is 10/10 GREEN. Paste the scoreboard.
- Both logos render on every public page, at 320px and 1440px wide.
- No `Costa Blanca` or `Costa Cálida` remains in user-facing text.
- Contrast: white text on the new button red passes 4.5:1.
- `docs/ROADMAP.md` and `CHANGELOG.md` updated.

## Questions
Opening soon: Costa del Sol and Costa Blanca North (Dénia, Calpe) (`docs/QUESTIONS.md` #8). Both show as "opening soon" with no booking slots. Do not remove the live Alicante area.
