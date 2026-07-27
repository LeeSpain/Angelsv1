/**
 * Central registry for every externally-hosted image the public site uses.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ⚠️  DNS CUTOVER RISK — READ BEFORE POINTING angelsnursingcare.com AT VERCEL
 * ─────────────────────────────────────────────────────────────────────────────
 * Everything under WP_UPLOADS is hotlinked from the *existing WordPress site* at
 * angelsnursingcare.com. That includes both brand logos, all seven team photos,
 * the hero photograph and all four partner logos.
 *
 * At the moment the domain is repointed to Vercel, angelsnursingcare.com stops
 * resolving to WordPress. `/wp-content/uploads/...` will then be served by this
 * SPA, which has no such path — so **every one of these images breaks at once,
 * at exactly the moment the new site goes live**, including the logo in the
 * header and footer.
 *
 * The components degrade rather than crash (Wordmark falls back to a Heart mark
 * plus wordmark text; SmartImage falls back to a tinted panel; team and partner
 * images hide themselves on error) — so the site stays usable, but it goes live
 * with no photography and no logo.
 *
 * REMEDIATION, before the cutover: download these files and commit them under
 * `public/brand/`, then change WP_UPLOADS to "/brand". That is the only edit
 * required — every consumer reads from this file. Verify check 12 fails if a new
 * hotlink is introduced outside this registry.
 *
 * Not done during the overnight audit: the audit sandbox has an egress allowlist
 * that blocks angelsnursingcare.com, so the files could not be fetched or their
 * availability verified. See docs/AUDIT-REPORT.md.
 */

/** Base for assets still served by the legacy WordPress host. */
export const WP_UPLOADS = "https://angelsnursingcare.com/wp-content/uploads";

export const LOGO = {
  colour: `${WP_UPLOADS}/2022/05/angelsnursingcare-revised.svg`,
  white: `${WP_UPLOADS}/2022/05/angelsnursingcare-revised-white.svg`,
};

export const HERO_PHOTO = `${WP_UPLOADS}/2026/04/nurse-messaging-cropped.jpg`;

/** The real Angels team, as published on the live site. */
export const TEAM = [
  { name: "Nikki Wakeman", region: "Angels Nursing Care", img: `${WP_UPLOADS}/2021/08/nikki-wakeman-300x300.jpg` },
  { name: "Helen Wilkins", region: "Angels Nursing Care", img: `${WP_UPLOADS}/2021/08/helen_wilkins-300x300.jpg` },
  { name: "Kath Pope", region: "Costa Almería", img: `${WP_UPLOADS}/2021/08/kath-pope-costa-almeria-1-300x300.jpg` },
  { name: "Shannon", region: "Costa Blanca", img: `${WP_UPLOADS}/2021/08/shannon-costa-blanca-300x300.jpg` },
  { name: "Lara", region: "Angels Nursing Care", img: `${WP_UPLOADS}/2021/08/Lara-300x300.jpg` },
  { name: "Jayne", region: "Angels Nursing Care", img: `${WP_UPLOADS}/2021/08/jayne-sensara-300x300.jpg` },
  { name: "Andrew Bartram", region: "Costa Cálida", img: `${WP_UPLOADS}/2021/08/andrew-bartram-costa-calida-300x300.jpg` },
];

/** Face stack shown on the hero proof card — a subset of TEAM. */
export const TEAM_FACES = [TEAM[0].img, TEAM[1].img, TEAM[3].img];

/**
 * Partner organisations. These are third-party marks reproduced from the live
 * site; Lee should confirm each partner is current and that Angels holds
 * permission to display the logo. See DECISIONS NEEDED in the audit report.
 */
export const PARTNERS = [
  { name: "Cudeca", img: `${WP_UPLOADS}/2021/08/cudeca-logo-colored-1.jpg` },
  { name: "TCS", img: `${WP_UPLOADS}/2021/08/cropped-cropped-TCS-Web-Logo-1-1.png` },
  { name: "Heniam & Associates", img: `${WP_UPLOADS}/2021/08/HENIAM-ASSOCIATES.svg` },
  { name: "Collyfer", img: `${WP_UPLOADS}/2021/08/collyfer.png` },
];

/**
 * Region hero imagery — currently generic Unsplash stock coastline, NOT Angels
 * photography. docs/DESIGN-SYSTEM.md §3 calls for real photography, so this is a
 * known deviation awaiting a brand shoot. Flagged, not silently kept or deleted.
 */
export const REGION_IMAGES: Record<string, string> = {
  "costa-del-sol": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=900",
  "costa-blanca": "https://images.unsplash.com/photo-1548263514-07d0f98e6b9c?auto=format&fit=crop&q=80&w=900",
  "costa-almeria": "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=900",
  "costa-calida": "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&q=80&w=900",
};

/** Every WordPress-hosted URL in one list, for the verify gate. */
export const ALL_WP_ASSETS = [
  LOGO.colour,
  LOGO.white,
  HERO_PHOTO,
  ...TEAM.map((t) => t.img),
  ...PARTNERS.map((p) => p.img),
];
