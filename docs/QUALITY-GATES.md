# Quality Gates — the verify loop

`npm run verify` runs `scripts/verify.mjs`: a set of numbered checks, in order. The loop
rule: run → fix the first red → run again → repeat until **every check is GREEN — PASS**.
A single red check fails the whole loop (exit code 1). CI, agents, and humans all use the
same command.

The scoreboard is dynamic — adding a check raises the target automatically, so the loop
cannot silently shrink. Check 24 fails if this table drifts out of step with the script.

| # | Check | What it proves |
|---|-------|----------------|
| 1 | **Clean dependencies** | No server-only packages (express, cors, fs, path, zod, prisma, @google/genai, archiver, express-rate-limit) in the root `package.json`; `backend/` carries no frontend packages; `tsconfig.json` excludes `backend/`. |
| 2 | **No AI-builder traces** | No Lovable / AI-Studio / bolt / v0 strings, no `cdn.tailwindcss.com`, no import-map scaffolding, no `metadata.json`; build-time Tailwind + PostCSS configs present. |
| 3 | **TypeScript** | `tsc --noEmit` passes on the app source. (`backend/` is excluded — legacy reference with its own package.json.) |
| 4 | **Production build** | `vite build` completes without errors. |
| 5 | **Bundle budget** | The **entry chunk** (what a visitor downloads before the landing page is interactive) stays ≤ 460 KB, and total JS ≤ 1.45 MB. Measures the number that matters, not just the sum. |
| 6 | **Clean URLs** | `BrowserRouter` in use; no `HashRouter` anywhere in app source. |
| 7 | **Routes resolve** | Every `./pages/X` imported by `App.tsx` exists on disk — no dead routes. |
| 8 | **Bilingual copy** | Every page/component defining a `copy`/`shellCopy`/`pageCopy` object has BOTH `en:` and `es:` blocks, and `config/translations.ts` has identical EN/ES key sets. |
| 9 | **Deploy config** | `vercel.json` has the SPA rewrite to `/index.html`; `public/favicon.svg` exists. |
| 10 | **Documentation** | README, CLAUDE.md, CHANGELOG and docs/ (DESIGN-SYSTEM, ARCHITECTURE, ROADMAP, QUALITY-GATES) all exist and are non-trivial. |
| 11 | **Colour contrast** | Every brand token pair in use meets WCAG 2.2 AA (4.5:1 normal text, 3:1 large/non-text), computed in `scripts/contrast.mjs`. Also scans the public source for `text-white/NN` on charcoal so a new faint value cannot ship. |
| 12 | **External assets centralised** | Every `angelsnursingcare.com/wp-content` hotlink lives in `config/assets.ts`, so the DNS cutover from the legacy WordPress host is a one-file change. |
| 13 | **Accessibility structure** | `<main id="main">` on all six public pages, skip link targeting it, `:focus-visible` ring, `prefers-reduced-motion` block, and real dialog semantics (`role`, `aria-modal`, `aria-labelledby`, Escape) on the service modal. |
| 14 | **SEO** | Every public page mounts `<Seo>` with bilingual title + description; sitemap.xml and robots.txt exist and cover every public route with hreflang; index.html carries canonical, Open Graph and JSON-LD. **Fails if the JSON-LD asserts `aggregateRating`, `reviewCount`, `ratingValue` or `numberOfEmployees`** — unverified business facts. |
| 15 | **axe-core** | axe-core 4.12 over every public route in **both languages** against the production build. Zero serious/critical violations. |
| 16 | **Production headers + CSP** | Serves `dist/` with the exact `vercel.json` headers and SPA rewrite, then drives all 10 routes through real Chromium. Fails on any CSP violation, page error, or empty `#root`. An untested CSP is a broken site. |
| 17 | **Responsive** | 7 routes × 7 widths (320–1920px). Fails on any horizontal overflow, naming the offending elements. |
| 18 | **Forms end to end** | Drives contact (EN+ES), the wizard's Self and Family paths, and careers to submission, then reads the api store back to prove the data persisted. Includes a storage-failure path that fails if the user is shown a false success. |
| 19 | **Service catalogue** | The landing page, `config/services.ts` and the region pages agree on the eight services. Region pages once listed six, silently omitting Night Care and Independent Living. |
| 20 | **Contact details** | Angels' phone numbers and email appear only in the `BRAND` constant, never retyped into page copy. |
| 21 | **Design-system conformance** | No raw hex outside the documented set and no off-palette Tailwind utilities in public files. See DESIGN-SYSTEM §1a and §1b. |
| 22 | **Spanish register** | Spanish copy addresses the reader as *tú* throughout; fails on a denylist of *usted*-form phrases. |
| 23 | **Docs check count** | README, CLAUDE.md, ARCHITECTURE, QUALITY-GATES and ROADMAP must not hardcode a check count that goes stale. |
| 24 | **This table** | Every check in `scripts/verify.mjs` has a row here, and every row maps to a real check. |

## Running

```bash
npm run verify        # the full loop

# Individual gates, for faster iteration:
npm run contrast      # WCAG maths, every ratio printed
npm run a11y          # axe-core, every route, both languages
npm run csp           # production headers in a real browser
npm run responsive    # 7 widths x 7 routes
npm run forms         # form submission + persistence
npm run sitemap       # regenerate sitemap.xml + robots.txt
```

Output shows each check as `✔ GREEN` or `✘ RED` with the reason, then a scoreboard.
Exit code is 0 only when every check is green.

Checks 15–18 drive real Chromium and take roughly a minute in total. Chromium is the only
engine available in CI; **WebKit and Firefox are not installed and could not be**, so
Safari behaviour is unverified — see `docs/AUDIT-REPORT.md`.

## Changing the gates

Gates may be tightened freely. Weakening or removing a gate requires Lee's explicit
sign-off, recorded in this file with a date and reason.

### History

- **27 Jul 2026** — added check 11 (colour contrast). Renumbered the table to match
  `scripts/verify.mjs`: the previous table listed TypeScript as #2 and builder-traces as
  #5, which was the reverse of the script's actual order.
- **27 Jul 2026 (overnight audit)** — grew the loop from 11 to 24 checks: 12 external
  assets, 13 a11y structure, 14 SEO, 15 axe-core, 16 CSP, 17 responsive, 18 forms,
  19 service catalogue, 20 contact details, 21 design system, 22 Spanish register,
  23 docs check count, 24 this table. Check 5 was rewritten to gate the entry chunk
  rather than total JS, because the old single 1.18 MB bundle passed a 1.6 MB total
  budget while being entirely front-loaded.
