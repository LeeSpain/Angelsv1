# Overnight Readiness Audit — working log

**STATE: Round 1 in progress.** Branch `audit/overnight-readiness`, based on `main` @ `ba8395c`.
Resume by reading the last "ROUND N" heading and continuing the dimension list beneath it.

Severity key: BLOCKER / HIGH / MEDIUM / LOW.
Decision key: FIXED / FLAGGED (needs Lee) / WONTFIX (+ reason).

---

# ROUND 1

## Dimension 1 — Accessibility: colour contrast

**Method.** Built `scripts/contrast.mjs` — pure sRGB relative-luminance maths per WCAG 2.2,
no browser. Enumerated every brand token pair actually used in the public files, classified
each usage as normal text (4.5:1), or large text / non-text (3:1), by reading the font-size
and font-weight on the element the class sits on.

**Evidence — baseline `node scripts/contrast.mjs`:**

```
FAIL  3.82:1  need 4.5  red on white       — body/label text in red
FAIL  3.59:1  need 4.5  red on page        — red text on page grey
FAIL  4.46:1  need 4.5  red-dark on red-soft — eyebrow pill, chips
FAIL  2.64:1  need 4.5  greylt on white    — disabled / faint text
FAIL  3.82:1  need 4.5  white on red       — primary button label
FAIL  3.97:1  need 4.5  red on char        — footer column headings
FAIL  4.27:1  white/45 on char             — footer legal line
7 failing pair(s)
```

The audit brief predicted red-on-white ≈3.5:1; measured 3.82:1 — same conclusion, it fails
AA for normal text.

### 1.1 Primary button label unreadable — **HIGH — FIXED**
`white on #E74C3C` = 3.82:1 on every primary CTA (Request Care, submit buttons, wizard
Continue). Normal-size text needs 4.5:1.
Fix: button surface → `red-dark` `#C93B2C` (**5.07:1**), hover → `red-deep` `#A32E22`
(**7.07:1**). The `shadow-red` glow still uses `#E74C3C`, so the button still reads brand-red.
Files: LandingPage, RegionPage, RequestCare, JoinTeam, NotFound, Login, PublicShell.

### 1.2 Footer column headings — **HIGH — FIXED**
`text-red` on charcoal = 3.97:1 at 12px bold. Also violated the design system's own
written rule ("never place red text on charcoal").
Fix: → `red-tint` `#F9D8D2` on charcoal (**11.41:1**). Same for `hover:text-red` on the
charcoal top bar and footer contact links.

### 1.3 Eyebrow pills and selected chips — **MEDIUM — FIXED**
`red-dark` on `red-soft` = 4.46:1 — fails by 0.04. Affects every eyebrow pill and the
selected state of availability / care-type chips.
Fix: → `red-deep` on `red-soft` (**6.22:1**).

### 1.4 Normal-size red text and link hovers — **MEDIUM — FIXED**
"Learn more", region links, `hover:text-red` on white. 3.82:1.
Fix: → `red-dark` (**5.07:1**).

### 1.5 Tick glyphs in soft-red discs — **MEDIUM — FIXED**
The `✓` character is text, not an icon: `red` on `red-soft` = 3.36:1.
Fix: → `red-deep` (**6.22:1**).

### 1.6 `greylt` used for text — **MEDIUM — FIXED**
`#9AA0A6` on white = 2.64:1, used for the hero proof-card label.
Fix: → `ink-mute` `#6B7076` (**4.99:1**). `greylt` is now documented as non-text only.

### 1.7 Faint footer legal line — **MEDIUM — FIXED**
`text-white/45` over charcoal composites to `#86888A` = 4.27:1.
Fix: → `text-white/60` (**6.38:1**). Every alpha now in use (60/65/70/80/90) passes.

### Not changed, and why
Brand `#E74C3C` is retained wherever it legitimately clears 3:1: Fraunces accent words in
36–48px headlines, the 24px+ extrabold stat values, all lucide icons, and decorative fills
(icon discs, wizard progress bar). Verified each by reading its font-size/weight. The brand
colour itself is untouched — only where it may appear changed, as the brief required.

**Evidence — after:** `node scripts/contrast.mjs` → `0 failures`,
14 token pairs + 5 alpha levels all meeting AA.

## Dimension 11 — locking the win

### 11.1 Contrast had no gate — **HIGH — FIXED**
Added **check 11** to `scripts/verify.mjs`, importing the same maths the audit used, so the
fix cannot regress. It also scans the public source for `text-white/NN` and fails on any
alpha below 60 — a new faint value cannot ship unnoticed.

### 11.2 Scoreboard hardcoded to 10 — **MEDIUM — FIXED**
`verify.mjs` compared `green === 10` and printed "10/10", so adding a check would have
made a passing loop report failure. Now derives `TOTAL` from the results array.

### 11.3 QUALITY-GATES.md numbering was wrong — **MEDIUM — FIXED**
The documented table listed TypeScript as check 2 and builder-traces as check 5; the script
has builder-traces at 2 and TypeScript at 3. Anyone reading the doc to diagnose a red check
would have looked at the wrong one. Table rewritten to match the script, with a history note.

**Verify after this group:** 11/11 GREEN. Committed as `567ad5f`.

## Dimension 2 — Legal & RGPD

### 2.1 Consent references a privacy policy that does not exist — **BLOCKER — FIXED**
**Evidence:**
```
$ grep -rn "privacy policy|política de privacidad" pages/*.tsx
pages/LandingPage.tsx:202  consent: "...accept the privacy policy (RGPD)."
pages/LandingPage.tsx:351  consent: "...la política de privacidad (RGPD)."
pages/RequestCare.tsx:60   consent: "...accept the privacy policy (RGPD)."
$ grep -n "privacy" App.tsx
(no output — no route existed)
```
Three consent checkboxes asked users to accept a document that was not reachable
anywhere on the site, while collecting Article 9 health data about vulnerable people.

**Fix:** built `/privacy` (`pages/Privacy.tsx`) — bilingual EN/ES, Pure Angels styling,
ten sections covering controller identity, categories collected (including the Art. 9
special-category warning on the free-text care box), lawful basis per Art. 6/9, purposes,
retention, recipients, international transfers, the seven data subject rights, cookies,
and change notification. Linked from all three consent checkboxes and the footer.

**Every company-specific fact is marked `[LEE TO CONFIRM]`** and renders as a visible
amber chip, so no unverified fact can be mistaken for a settled one. Blanks: CIF,
registered address, data protection contact, three retention periods, processor list,
hosting arrangement. A `draft` banner at the top states the policy needs review by a
Spanish data protection professional before the domain goes live. **No legal facts about
the company were invented** — see the brief's rule 4.

Full list of blanks reproduced in `docs/AUDIT-REPORT.md` → DECISIONS NEEDED.

### 2.2 Needs a lawyer, not a guess — **FLAGGED**
Beyond the blanks: whether Angels needs a formal DPO under Art. 37 (large-scale
special-category processing is one of the triggers), and whether a Data Protection Impact
Assessment is required. Both turn on facts about client volume and processing scale that
only Lee has. Flagged, not guessed at.

**Verify after this group:** 11/11 GREEN, 21 routes, 8 copy objects. Committed as `ea9f894`.

## Dimension 6 — Forms end to end

### 6.0 The brief's silent-`catch {}` claim — **CORRECTED, not reproduced**
The brief states: "the localStorage write is wrapped in a silent `catch {}` — a user in
private-browsing mode may see a success screen while their enquiry vanishes."

**That specific claim does not hold.** Checked before acting:
```
$ grep -n -A3 'catch' services/api.ts
21:        } catch (e) {
22-            return defaultValue;      <- this is db.get's JSON.parse guard, correct
$ sed -n '25,28p' services/api.ts
    set: (key, value) => { localStorage.setItem(...) }   <- no catch at all
```
`db.set` had no catch, so a QuotaExceededError would have propagated into each form's
`} catch { setError(...) }` and the user *would* have seen the failure. Reported here
because rule 3 requires traceable claims, and this one was wrong in the brief.

### 6.1 Landing contact form discarded every enquiry — **BLOCKER — FIXED**
Looking for the above turned up something worse, and real:
```
$ sed -n '369,371p' services/api.ts
    public: {
        contact: async (data) => { await delay(); return { success: true }; },
    },
```
`api.public.contact` took the enquiry, **ignored the `data` argument entirely**, and
returned success. The homepage contact form — the site's primary enquiry route — showed
every visitor a thank-you screen while their name, phone and message were dropped on the
floor. Not an edge case: 100% of submissions, every browser.
**Fix:** persists to the same `leads` key the wizard uses, tagged `source:
'landing-contact'`; the wizard is now tagged `'assessment-wizard'` so the two are
distinguishable.

### 6.2 Storage failure now fails honestly — **MEDIUM — FIXED**
`db.set` wraps `setItem` and rethrows a named error rather than relying on the raw
DOMException, with a comment explaining that swallowing it would show a success screen
for a submission that was never stored.

### 6.3 **No form on this site can reach the business — BLOCKER — CANNOT FIX (needs phase 2)**
The decisive finding of this audit.
```
$ grep -n "fetch(|axios|XMLHttpRequest" services/api.ts
(no matches — zero network calls)
$ grep -rn "recruitment.list|appointment.list" pages/ components/
(no matches — written, never read)
```
`services/api.ts` is a pure client-side mock. Every submission — contact, 4-step
assessment, careers — is written to **the visitor's own browser localStorage** and
transmitted nowhere. Angels Nursing Care cannot receive a single enquiry from this site.
A family filling in the assessment wizard at 2am gets "A care coordinator will call you
back within one working day." Nobody will call. Nobody can.

This is not fixable within the audit's rules: it needs the Supabase backend that
`docs/ROADMAP.md` schedules as phase 2, and no Supabase project or credentials exist yet.
Escalated to the top of the report. Documented in `services/api.ts` with a header warning
so no one mistakes the mock for a working intake path.

**Verify after this group:** 11/11 GREEN. Committed as `ad940aa`.

## Dimension 5 — Links, routes and external assets

### 5.1 External asset reachability — **COULD NOT VERIFY** (sandbox egress)
```
$ curl -o /dev/null -w '%{http_code}' https://angelsnursingcare.com/...  ->  000  (all 14)
$ curl -o /dev/null -w '%{http_code}' https://example.com                ->  000
$ curl -o /dev/null -w '%{http_code}' https://registry.npmjs.org         ->  200
```
`example.com` fails too and only allowlisted hosts resolve, so the 000s are **this
sandbox's egress allowlist, not broken assets**. No claim is made either way about whether
these 14 URLs are live. Lee, or any session with open egress, should re-check. Reported
per rule 3 rather than guessed at.

### 5.2 Every image breaks at DNS cutover — **HIGH — MITIGATED, Lee to finish**
Established from the code, no network needed. All 14 brand assets — both logos, seven team
photos, the hero, four partner logos — are hotlinked from `angelsnursingcare.com/wp-content/`.
That host *is the WordPress site the domain currently points at*. The moment Lee repoints
DNS to Vercel, `/wp-content/...` is served by this SPA, which has no such path, so **every
image 404s at exactly the moment the new site goes live** — including the header logo.

Degradation is graceful (Wordmark → Heart + wordmark text, SmartImage → tinted panel,
team/partner imgs hide on error), so the site stays usable but launches with no photography
and no logo.

**Fix applied:** all 14 URLs centralised into `config/assets.ts` behind a single
`WP_UPLOADS` constant, with the cutover risk documented at the top of the file. Vendoring
the files into `public/brand/` then becomes a one-line change. Could not vendor them here —
the sandbox cannot fetch them (5.1).
**Gated:** new check 12 fails if a hotlink is reintroduced outside the registry. It caught a
straggler in `LandingPage.tsx` on its first run, which is the gate earning its place.

### 5.3 Region imagery is stock, not Angels — **MEDIUM — FLAGGED**
All four region heroes are generic Unsplash coastline
(`images.unsplash.com/photo-1512917774080…`). `docs/DESIGN-SYSTEM.md` §3 requires "real
photography (team/clients)". Not deleted (the heroes would be empty) and not silently kept
— recorded in `config/assets.ts` with the deviation noted, and raised in DECISIONS NEEDED
for the brand shoot.

### 5.4 Partner logos are third-party marks — **FLAGGED**
Cudeca, TCS, Heniam & Associates and Collyfer logos are reproduced from the live site.
Whether each partnership is current, and whether Angels holds permission to display each
mark, are business/legal facts only Lee can confirm. Noted in `config/assets.ts`.

**Verify after this group:** 12/12 GREEN.
