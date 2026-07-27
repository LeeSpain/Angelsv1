# Quality Gates — the verify loop

`npm run verify` runs `scripts/verify.mjs`: a set of numbered checks, in order. The loop
rule: run → fix the first red → run again → repeat until **every check is GREEN — PASS**.
A single red check fails the whole loop (exit code 1). CI, agents, and humans all use the
same command.

The scoreboard is dynamic — adding a check raises the target automatically, so the loop
cannot silently shrink.

| # | Check | What it proves |
|---|-------|----------------|
| 1 | **Clean dependencies** | No server-only packages (express, cors, fs, path, zod, prisma) in the root `package.json`; `backend/` carries no frontend packages; `tsconfig.json` excludes `backend/`. |
| 2 | **No AI-builder traces** | No Lovable / AI-Studio / bolt / v0 strings, no `cdn.tailwindcss.com`, no import-map scaffolding, no `metadata.json`; build-time Tailwind + PostCSS configs present. |
| 3 | **TypeScript** | `tsc --noEmit` passes on the app source. (`backend/` is excluded — legacy reference with its own package.json.) |
| 4 | **Production build** | `vite build` completes without errors. |
| 5 | **Bundle budget** | Total JS in `dist/assets` stays under budget (raw bytes). Guards against dependency bloat. |
| 6 | **Clean URLs** | `BrowserRouter` in use; no `HashRouter` anywhere in app source. |
| 7 | **Routes resolve** | Every `./pages/X` imported by `App.tsx` exists on disk — no dead routes. |
| 8 | **Bilingual copy** | Every page/component defining a `copy`/`shellCopy`/`pageCopy` object has BOTH `en:` and `es:` blocks, and `config/translations.ts` has identical EN/ES key sets. |
| 9 | **Deploy config** | `vercel.json` has the SPA rewrite to `/index.html`; `public/favicon.svg` exists. |
| 10 | **Documentation** | README, CLAUDE.md, CHANGELOG and docs/ (DESIGN-SYSTEM, ARCHITECTURE, ROADMAP, QUALITY-GATES) all exist and are non-trivial. |
| 11 | **Colour contrast** | Every brand token pair in use meets WCAG 2.2 AA (4.5:1 normal text, 3:1 large/non-text), computed in `scripts/contrast.mjs`. Also scans the public source for `text-white/NN` on charcoal so a new faint value cannot ship. |

## Running

```bash
npm run verify          # the full loop
node scripts/contrast.mjs   # contrast detail on its own, with every ratio printed
```

Output shows each check as `✔ GREEN` or `✘ RED` with the reason, then a scoreboard.
Exit code is 0 only when every check is green.

## Changing the gates

Gates may be tightened freely. Weakening or removing a gate requires Lee's explicit
sign-off, recorded in this file with a date and reason.

### History

- **27 Jul 2026** — added check 11 (colour contrast). Renumbered the table to match
  `scripts/verify.mjs`: the previous table listed TypeScript as #2 and builder-traces as
  #5, which was the reverse of the script's actual order.
