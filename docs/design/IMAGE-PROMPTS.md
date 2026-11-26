# Image prompts for Gemini (area hero images and Careers)

Written 24 Nov 2026. These make the five area page heroes and one Careers photo so they match the
homepage hero (`public/images/hero-home.jpg`). Nothing is wired to a prompt: save each result at the
file name below and the page picks it up. Until a file exists, the page shows the stock photo it has now.

## How to use

1. Open Gemini, choose image generation, and **attach `public/images/hero-home.jpg` as the style reference**.
2. Paste the **Shared style block**, then one **Scene** below. Ask for one image at a time.
3. If Gemini gives a different shape, ask: "Same image, 21:9 wide, subject kept in the middle third."
4. Check hands, faces and any text or logos. Regenerate if anything looks wrong.
5. Save as JPG, 2400 × 1000 px, under 400 KB (squoosh.app, quality 75), at the exact path shown.

## Why the shape matters

The area pages show the picture full width, 480 px tall on a laptop and 420 px tall on a phone, with a dark
fade across the bottom and the page title over it, bottom left. So:

- Wide, 21:9 (about 2400 × 1000).
- The landmark in the **middle third** (a phone shows only the centre).
- Bottom third calm and not too bright (the title sits there). Sky or sea at the top is good.
- No people, text, signs with readable words, logos, watermarks or badges anywhere.

## Shared style block (paste first, every time)

```
Photorealistic travel and editorial photograph, shot on a full-frame camera with a 24mm lens at golden-morning
light, crisp and clean. Warm, natural Mediterranean light, soft long shadows, gentle golden tones, clear
pale-blue sky with a few thin clouds. Match the colour grade, warmth and realism of the attached reference
photo. No people in the frame (or only tiny, distant, out-of-focus figures). Authentic and specific to the
place, not a generic postcard. Wide cinematic 21:9 composition with the main landmark in the middle third,
open sky across the top, and a calm, uncluttered, slightly darker foreground in the lower third. No text, no
signs with words, no logos, no watermark, no frames or borders, no drones-eye distortion.
```

## Scenes (paste after the style block). Area heroes show the place and its landmark, not people.

### Almería → `public/images/regions/almeria.jpg` (in use, 26 Nov 2026)
```
Scene: the Alcazaba of Almería, the great sandy-stone Moorish fortress on its hill, its long walls climbing
the slope above the white city, with the bay and the deep-blue Mediterranean behind it. Golden morning light
on the ramparts. Palm trees and agave in the foreground. Dry, warm, majestic.
```

### Murcia → `public/images/regions/murcia.jpg` (in use, 26 Nov 2026)
```
Scene: the baroque bell tower of Murcia Cathedral rising above terracotta rooftops and orange trees heavy
with fruit, the calm Segura river in the foreground reflecting the warm stone. Soft golden light, a clear
blue sky. Green, fertile and elegant.
```

### Alicante → `public/images/regions/alicante.jpg` (still to do; the page shows a stock photo until then)
```
Scene: Santa Bárbara Castle on its rocky hill above Alicante, seen across the bay, with the palm-lined
Explanada promenade and its wavy mosaic paving in the foreground and the sea sparkling to one side. Bright
morning light. Lively, open and sunny.
```

### Costa del Sol (opening soon) → `public/images/regions/costa-del-sol.jpg` (in use, 26 Nov 2026)
```
Scene: the white old town of Marbella spilling down to the sea, with the rounded mountain La Concha rising
behind it and a gentle blue sea in front. Bougainvillea in the foreground. Calm, bright and unhurried, with
a little more open sky than the others.
```

### Costa Blanca North (opening soon) → `public/images/regions/costa-blanca-north.jpg` (in use, 26 Nov 2026)
```
Scene: the Peñón de Ifach, the huge rock rising from the sea at Calpe, seen across a calm blue bay with a
sweep of white buildings and a pale beach below it. Soft morning haze on the rock. Lavender and rosemary in
the foreground. Spacious and hopeful.
```

## Careers photo (a different picture, so Careers does not reuse the homepage hero)

Replaces the homepage photo on `/careers`. Portrait, not wide. Save as `public/images/careers-hero.jpg`,
1600 × 2000 px (4:5), under 400 KB. The Careers page already looks for this file and shows the homepage
photo until it exists, so there is nothing to change in the code.

```
Photorealistic editorial photograph, portrait 4:5, shot on a full-frame camera with a 50mm lens, shallow
depth of field, warm natural morning light, matching the colour grade and realism of the attached reference
photo (do not copy its people). Scene: a confident, friendly Spanish carer in her thirties wearing plain white
scrubs with no logo, walking up a sunlit whitewashed village street in southern Spain towards a front door
with blue shutters, holding a phone in one hand, smiling, about to start her shift. Terracotta pots, a lemon
tree, soft shadows. Authentic, unposed, warm. Her face and upper body in the upper-middle of the frame, calm
space at the bottom. No text, no logos, no watermark, natural hands with five fingers.
```

## Before they go live

- These are AI-generated. They show no real client or team member. `docs/LEGAL-CHECKS.md` already says
  to replace the homepage photo with a real Angels photo, with consent, before launch. The same applies here.
- Do not use a recognisable real person's likeness.
- Add alt text only if the image carries meaning. The area heroes already take the area name as alt text.
