/**
 * Live, assignable regions for the signed-in staff app (clients, staff, documents).
 * Costa del Sol and Costa Blanca North are public "opening soon" regions
 * (see components/public/PublicShell.tsx REGIONS) and must never appear here —
 * there is no team to assign anyone to yet. See docs/briefs/WS7-staff-app-refresh.md.
 */
export const STAFF_REGIONS = ['Almería', 'Murcia', 'Alicante'] as const;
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
};

export function displayRegion(region?: string | null): string {
  if (!region) return '';
  return LEGACY_REGION_MAP[region] || region;
}
