/**
 * Live, assignable regions for the signed-in staff app (clients, staff, documents).
 * Costa del Sol and Costa Blanca North are public "opening soon" regions
 * (see components/public/PublicShell.tsx REGIONS) and must never appear here —
 * there is no team to assign anyone to yet. See docs/briefs/WS7-staff-app-refresh.md.
 */
/**
 * Live-in care can be arranged anywhere in Spain, at extra cost (Lee, 24 Nov 2026). A client, enquiry or live-in
 * carer outside the three areas is filed under ELSEWHERE. It is for live-in care only: there is no local team.
 */
export const ELSEWHERE = 'Elsewhere in Spain';
export const STAFF_REGIONS = ['Almería', 'Murcia', 'Alicante', ELSEWHERE] as const;
export type StaffRegion = (typeof STAFF_REGIONS)[number];

/**
 * Older records (seeded before the province names were adopted) hold the old
 * descriptive coast names. Map them to their live equivalent for display and
 * for filter matching only — never mutate a stored record.
 */
const LEGACY_REGION_MAP: Record<string, string> = {
  'Costa Blanca': 'Alicante',
  'Costa Cálida': 'Murcia',
  'Costa Calida': 'Murcia',
  'Costa Almeria': 'Almería',
  'Costa Almería': 'Almería',
  'Somewhere else': ELSEWHERE,
};

export function displayRegion(region?: string | null, lang: 'en' | 'es' = 'en'): string {
  if (!region) return '';
  const r = LEGACY_REGION_MAP[region] || region;
  return r === ELSEWHERE && lang === 'es' ? 'Resto de España' : r;
}
