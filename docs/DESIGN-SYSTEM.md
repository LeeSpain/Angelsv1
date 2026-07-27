# Pure Angels — Design System (LOCKED)

Chosen by Lee (July 2026) from three candidate directions. This is the single source of
truth for everything visual. If a design decision isn't covered here, extend this file
first, then build.

## 1. Brand palette

| Token        | Hex       | Use |
|--------------|-----------|-----|
| `red`        | `#E74C3C` | Primary brand. CTAs, accents, key stats, icons |
| `red-dark`   | `#C93B2C` | Hover states on red |
| `red-deep`   | `#A32E22` | Gradients, pressed states |
| `red-soft`   | `#FDEDEA` | Tinted chips, icon backgrounds, blobs |
| `red-tint`   | `#F9D8D2` | Subtle fills, avatar fallbacks |
| `char`       | `#23262B` | Charcoal — top bar, dark cards, footer |
| `char-2`     | `#2C3036` | Charcoal hover / layered surfaces |
| `ink`        | `#1B1D21` | Headline text |
| `ink-soft`   | `#4A4F56` | Secondary text |
| `ink-mute`   | `#6B7076` | Tertiary text, captions |
| `greylt`     | `#9AA0A6` | Non-text only — 2.64:1 on white, never for text |
| `line`       | `#E6E8EA` | Borders, dividers |
| `page`       | `#F7F8F9` | Page-section background |
| `white`      | `#FFFFFF` | Primary surface |

Rules: white leads, red performs, charcoal grounds. Red backgrounds are reserved for
small elements (buttons, chips, icons) — full red sections only for short banner
moments, never whole pages.

## 1a. Contrast law — WCAG 2.2 AA (binding, gated by `npm run verify`)

The brand red `#E74C3C` measures **3.82:1 on white**. That clears the 3:1 bar for large
text and non-text, and **fails the 4.5:1 bar for normal-size text**. The colour does not
change; where it is allowed to appear does. Ratios below are computed by
`scripts/contrast.mjs`, which is check 11 of the verify loop.

**`#E74C3C` (`red`) may only be used for:**
- Fraunces accent words inside headlines ≥24px, and stat values ≥18.66px bold — 3.82:1
- Icons and graphical objects — 3.82:1 on white, 3.97:1 on charcoal, 3.36:1 on `red-soft`
- Decorative fills carrying no text (progress bars, icon discs)

**For normal-size text, use the darker steps instead:**

| Context | Token | Ratio |
|---|---|---|
| Red text/links on white | `red-dark` `#C93B2C` | 5.07:1 |
| Text on a `red-soft` chip | `red-deep` `#A32E22` | 6.22:1 |
| Form error text on white | `red-deep` `#A32E22` | 7.07:1 |
| Red text on charcoal | `red-tint` `#F9D8D2` | 11.41:1 |
| Primary button label | white on `red-dark` | 5.07:1 |
| Primary button hover | white on `red-deep` | 7.07:1 |

**Translucent white on charcoal:** `text-white/60` (6.38:1) is the faintest permitted.
`text-white/45` measures 4.27:1 and fails. The verify check scans the source for every
`text-white/NN` in the public files, so a new faint value cannot ship unnoticed.

## 1b. Editorial caution colours (scoped, temporary)

The palette above has no "caution" step. Brand red already means *act* (buttons, CTAs),
so reusing it for an editorial warning would read as something to click. One amber set is
therefore permitted, and **only** for the `[LEE TO CONFIRM]` markers and draft banner on
`/privacy`:

| Use | Hex | On | Ratio |
|---|---|---|---|
| Chip / banner heading text | `#7A5A00` | `#FFF4D6` chip | 5.82:1 |
| Banner body text | `#6B5310` | `#FFFBF0` banner | 7.08:1 |
| Banner border | `#F2D98B` | — | non-text |

All meet AA. **These are expected to disappear**: once Lee supplies the company details the
privacy policy needs, the markers go and so does this section. Do not use amber anywhere
else — verify check 21 fails on any raw hex in the public files outside this documented
set plus `#E74C3C` (needed literally for `accent-color` on checkboxes).

## 2. Typography

- **Inter** — everything. Headlines 700–800 weight, tight letter-spacing (−0.03em).
- **Fraunces (italic, 400)** — ONE accent word per headline, in `red`. Example:
  “Continue your life in Spain, *beautifully* supported.”
- Body: Inter 400/500, 16–18px, line-height 1.6–1.65, colour `#4A4F56`.
- Eyebrows: 11–12px, 700, uppercase, letter-spacing 0.2em, in `red-deep` on `red-soft` chip
  (`red-dark` on `red-soft` is only 4.46:1 and fails AA — see §1a).

## 3. Signature components

- **Charcoal utility top bar** — tagline left, phone `+34 711 080 462` right, 38px tall.
- **Primary button** — `red-dark` bg, white text (5.07:1), radius 14px, padding 17×30,
  shadow `0 14px 32px -12px rgba(231,76,60,.6)`, hover `red-deep` + translateY(-1px).
  The shadow keeps the `#E74C3C` glow, so the button still reads as brand red.
- **Secondary button** — white bg, 1.5px `line` border, hover border to red, text `red-dark`.
- **Floating proof cards** — white, radius 16px, soft shadow, layered over photos
  (visit-confirmed card, five-star family quote on charcoal, team face stack).
- **Stat strip** — `bg` background, 4 columns divided by `line`, red numbers, grey labels.
- **Photo treatment** — radius 24–26px, real photography (team/clients), soft red blob
  (`red-soft`) offset behind, never stock-clinical blue imagery.

## 4. Layout

- Max width 1200px, 40px gutters (22px mobile).
- Hero: 2 columns ~1.02fr/0.98fr, generous 64px+ vertical padding.
- Section rhythm: 80–112px vertical spacing; alternate `white` and `bg` sections.
- Radius scale: chips 999px · buttons 14px · cards 16–18px · photos 24–26px.

## 5. Voice & content

- Tagline everywhere: **Lifestyle Supported Living**.
- Headlines speak to the family decision-maker, warm and confident, never clinical-cold.
- Every string in EN and ES. Spanish is a first-class language, not an afterthought.
- Real people: use the genuine team photos and real contact details.
  Phones: +34 711 080 462 · +34 850 993 849. Email: info@angelsnursingcare.com.

## 6. Assets

- Logo (colour): `https://angelsnursingcare.com/wp-content/uploads/2022/05/angelsnursingcare-revised.svg`
- Logo (white): `.../angelsnursingcare-revised-white.svg`
- Team photos: `/wp-content/uploads/2021/08/*.jpg` (Nikki, Helen, Shannon, Kath, Lara, Jayne, Andrew)
- Hero photography: `/wp-content/uploads/2026/04/nurse-messaging-cropped.jpg` until a
  dedicated brand shoot replaces it.
- Reference mock: `hero-options-v2.html` → section `#optA` (“Pure Angels”).
