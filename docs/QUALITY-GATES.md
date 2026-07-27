# Quality Gates — the ten checks

`npm run verify` runs `scripts/verify.mjs`: ten numbered checks, in order. The loop rule:
run → fix the first red → run again → repeat until **10/10 GREEN — PASS**. A single red
check fails the whole loop (exit code 1). CI, agents, and humans all use the same command.

| # | Check | What it proves |
|---|-------|----------------|
| 1 | **Clean dependencies** | No server-only packages (express, cors, fs, path, zod, prisma) in the root `package.json`. Frontend stays a frontend. |
| 2 | **TypeScript** | `tsc --noEmit` passes on the app source. (`backend/` is excluded — it's legacy reference with its own package.json.) |
| 3 | **Production build** | `vite build` completes without errors. |
| 4 | **Bundle budget** | Total JS in `dist/assets` ≤ 1.6 MB (raw). Guards against dependency bloat. |
| 5 | **No legacy scaffolding** | `index.html` contains no Tailwind CDN script, no AI-Studio import-map; `tailwind.config.js` + `postcss.config.js` exist. |
| 6 | **Clean URLs** | `BrowserRouter` in use; no `HashRouter` anywhere in app source. |
| 7 | **Routes resolve** | Every `./pages/X` imported by `App.tsx` exists on disk — no dead routes. |
| 8 | **Bilingual copy** | Every public page/component that defines a `copy`/`shellCopy` object has BOTH `en:` and `es:` blocks. |
| 9 | **Deploy config** | `vercel.json` has the SPA rewrite to `/index.html`; `public/favicon.svg` exists. |
| 10 | **Documentation** | README.md, CLAUDE.md and docs/ (DESIGN-SYSTEM, ARCHITECTURE, ROADMAP, QUALITY-GATES) all exist and are non-trivial. |

## Running

```bash
npm run verify          # full loop, checks 1–10
```

Output shows each check as `✔ GREEN` or `✘ RED` with the reason, then a scoreboard.
Exit code is 0 only on 10/10.

## Changing the gates

Gates may be tightened freely. Weakening or removing a gate requires Lee's explicit
sign-off, recorded in this file with a date and reason.
