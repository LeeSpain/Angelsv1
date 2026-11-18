# Website design references

These are the approved page designs from the Angels website canvas (18 Nov 2026), as plain HTML with
inline styles. They are **references to port, not files to ship**. Rebuild each page as a React page in
`pages/` using Tailwind and the shared shell, matching layout, spacing, type and copy.

| File | Page |
|------|------|
| `Main.dc.html` | Homepage, version 1 (standard). Holds the "Get your prices" form |
| `Home-v2.dc.html` | Homepage, version 2 (bolder). Waiting for Lee's choice |
| `Prices.dc.html` | Prices page, shown after the form |
| `Book.dc.html` | Book an assessment: the lead nurse's open times |
| `Request.dc.html` | No suitable time: request to Nicki and the office |
| `Service-*.dc.html` | Six service pages (one template, six data sets) |
| `App.dc.html` | The Angels app for members and families |
| `Careers.dc.html`, `Apply.dc.html` | Open roles and the application form |
| `Assistant.dc.html` | Ask Angels, the AI assistant page |
| `Recruitment-Flow.dc.html` | Design explainer for recruitment. Not a public page |
| `canvas.json` | Board layout, notes on booking rules (`notes.bookingrules`) |

Notes
- Images such as `/_blob/8a3d1dd0...` are the logo. Use `public/brand/angels-logo-horizontal.svg`
  (colour) and `public/brand/angels-logo-horizontal-white.svg` (on charcoal).
- Square-bracket text (`[Lead nurse name]`, `[Pay: to confirm]`) is a deliberate placeholder. Keep it.
- The canvas files use `<x-dc>` and a small script wrapper. Ignore the wrapper; port the markup inside.
- Photo placeholders become a neutral box with the bracketed label until real photography exists.
- Every visible string must exist in English and Spanish.
