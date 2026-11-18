# WS5: The app page and the Ask Angels page

Branch: `slice/ws5-app-ask`. Draft pull request. Needs WS1 merged. Read `CLAUDE.md`, `docs/design/website/README.md`.

## Goal
Two explainer pages. They describe the product; neither connects to a live service yet.

## Build
- `App.dc.html` as `/app`: the member's tablet and phone, the family view, short guides. The tablet and phone are drawn with HTML and Tailwind, not images.
- `Assistant.dc.html` as `/ask-angels`: what the assistant is, three example conversations, the rules it keeps, where to reach it.
- Add "The app" and "Ask Angels" to the public menu and footer.

## Rules
1. The example conversations are labelled as examples. Names, times and availability are illustrative.
2. The assistant is always described as an AI. It never gives medical advice, never decides care or hiring, quotes only the rate card, and a person is one tap away. Keep the six rules from the design.
3. Do not add a live chat widget. A live assistant is phase 6 and needs an AI account and a WhatsApp business account.
4. Guide video lengths are placeholders (`[guide length]`). Do not embed video.
5. The log-in link goes to `/auth` for now. The separate `app.` address comes later.

## Done when
- `npm run verify` 10/10 GREEN, scoreboard pasted.
- EN and ES for everything.
- Pages work at 320px and 1440px.
- The pages make no claim that the assistant is live.
