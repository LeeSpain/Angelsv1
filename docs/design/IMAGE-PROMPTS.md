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
- People and the main subject in the **middle third** (a phone shows only the centre).
- Bottom third calm and not too bright (the title sits there). Sky or sea at the top is good.
- No text, signs with readable words, logos, watermarks or badges anywhere.

## Shared style block (paste first, every time)

```
Photorealistic editorial photograph, shot on a full-frame camera with a 35mm lens, shallow depth of field.
Warm, natural late-morning Mediterranean light, soft shadows, gentle golden tones, clear pale-blue sky.
Match the colour grade, lighting and realism of the attached reference photo. Do not copy its people.
Calm, warm, dignified and family-first: a professional carer and an older person who are relaxed together.
The carer wears plain white scrubs with no logo. Natural skin, natural hands with five fingers, kind real
expressions, not posed like stock photography. Spanish coastal setting, authentic and specific to the place.
Wide cinematic 21:9 composition, subjects in the middle third, calm uncluttered lower third, space at the top
for sky. No text, no signs with words, no logos, no watermark, no frames or borders.
```

## Scenes (paste after the style block)

### Almería → `public/images/regions/almeria.jpg`
```
Scene: a whitewashed terrace above Mojácar, with the sea far below and dry golden hills behind. A carer in
white scrubs sits at a small iron table sharing a late breakfast of toast, tomatoes and coffee with a smiling
older man in a linen shirt. Agave and a pot of geraniums in the foreground, a few white cube houses on the
hillside behind them, soft sea haze. Quiet, sunny, independent, unhurried.
```

### Murcia → `public/images/regions/murcia.jpg`
```
Scene: a garden path under orange and lemon trees in the Murcia countryside, ripe fruit on the branches. A
carer in white scrubs walks slowly beside an older woman who holds her arm and laughs, a straw hat in her
other hand. In the soft background a calm shallow lagoon (the Mar Menor) and a thin strip of land on the
horizon. Fresh, green, gentle, supportive.
```

### Alicante → `public/images/regions/alicante.jpg`
```
Scene: a palm-lined seafront promenade in Alicante in the morning, the bay behind and a castle on a rocky
hill in the soft distance. A carer in white scrubs and an older woman in a light cardigan sit on a bench
looking at a tablet together and smiling. A few distant, out-of-focus walkers. Bright, lively, reassuring.
```

### Costa del Sol (opening soon) → `public/images/regions/costa-del-sol.jpg`
```
Scene: a bright white villa terrace near Marbella with pink bougainvillea, a blue sea behind and a hazy
mountain range above it. A live-in carer in white scrubs pours tea for an older couple sitting together at a
round table; the couple hold hands. Relaxed, homely, secure. Slightly softer, "coming soon" feel: a little
more empty space around the people.
```

### Costa Blanca North (opening soon) → `public/images/regions/costa-blanca-north.jpg`
```
Scene: a sunny balcony overlooking the bay at Calpe, with a great rock rising from the sea in the distance
and terracotta pots with lavender and rosemary in the foreground. A carer in white scrubs kneels beside an
older man in a blue shirt, showing him something on a tablet, both smiling. Warm, open, hopeful, spacious.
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
