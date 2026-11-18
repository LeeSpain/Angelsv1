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
| `grey`       | `#6B7076` | Secondary text |
| `grey-lt`    | `#9AA0A6` | Muted text on dark |
| `line`       | `#E6E8EA` | Borders, dividers |
| `bg`         | `#F7F8F9` | Page-section background |
| `white`      | `#FFFFFF` | Primary surface |

Rules: white leads, red performs, charcoal grounds. Never place red text on charcoal.
Red backgrounds are reserved for small elements (buttons, chips, icons) — full red
sections only for short banner moments, never whole pages.

## 2. Typography

- **Inter** — everything. Headlines 700–800 weight, tight letter-spacing (−0.03em).
- **Fraunces (italic, 400)** — ONE accent word per headline, in `red`. Example:
  “Continue your life in Spain, *beautifully* supported.”
- Body: Inter 400/500, 16–18px, line-height 1.6–1.65, colour `#4A4F56`.
- Eyebrows: 11–12px, 700, uppercase, letter-spacing 0.2em, in `red-dark` on `red-soft` chip.

## 3. Signature components

- **Charcoal utility top bar** — tagline left, phone `+34 711 080 462` right, 38px tall.
- **Primary button** — red bg, white text, radius 14px, padding 17×30, shadow
  `0 14px 32px -12px rgba(231,76,60,.6)`, hover `red-dark` + translateY(-1px).
- **Secondary button** — white bg, 1.5px `line` border, hover border/text to red.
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

## November 2026 additions

Added on 18 Nov 2026 with the new logo. Items marked *proposed* wait for Lee's approval.

- **Logo (locked).** Heart with stethoscope and heartbeat, stacked on warm. Files in `public/brand/`
  (colour, white, reverse; stacked and horizontal; mark; app icon). Use as supplied, never recoloured.
  Clear space equals the height of the heart. Minimum sizes: 120px stacked, 140px horizontal,
  32px mark. Below 48px use the app icon.
- **Button red (proposed).** `#C93B2C` for buttons and small red text, because `#E74C3C` is too
  light for white text at small sizes. `#E74C3C` stays for the logo and large shapes.
  Deeper red `#A32E22`, soft red `#FDEDEA`, tint `#F9D8D2`.
- **Page colours.** White `#FFFFFF`, page `#F7F8F9`, warm `#FBF7F2`, line `#E6E8EA`.
- **Text.** Ink `#1B1D21`, soft `#4A4F56`, grey `#6B7076`.
- **Status colours (proposed).** ok `#176B3F`, due `#8A5A00`, info `#1F5FA8`, each with a soft background.
- **Shape.** Buttons 14px, cards 16px, photographs 24px, labels fully rounded.
- **Motif.** The red heartbeat line from the logo is used as a divider and a timeline rail.
- **Photography.** Real photographs only. Placeholders are shown in square brackets until supplied.
