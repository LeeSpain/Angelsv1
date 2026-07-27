/**
 * The canonical list of care services Angels offers.
 *
 * Single source of truth for service NAMES. The landing page owns the rich
 * presentation (icon, long description, five clinical benefits per service);
 * this file owns the authoritative set and its EN/ES names, so a service can
 * never appear on the landing page while being silently absent from the region
 * pages — which is exactly what had happened to Night Care and Independent
 * Living. Verify check 19 asserts the two stay in step.
 *
 * Order matches the landing page.
 */
export const SERVICE_IDS = [
  "home-help",
  "private-nursing",
  "night-care",
  "dementia",
  "post-operative",
  "respite",
  "live-in",
  "independent-living",
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

/** Short names, as used in region-page service lists. */
export const SERVICE_NAMES: Record<"en" | "es", Record<ServiceId, string>> = {
  en: {
    "home-help": "Personal care at home",
    "private-nursing": "Private nursing",
    "night-care": "Night care",
    dementia: "Dementia care",
    "post-operative": "Post-operative recovery",
    respite: "Respite & holiday care",
    "live-in": "Live-in care",
    "independent-living": "Independent living support",
  },
  es: {
    "home-help": "Cuidado personal en casa",
    "private-nursing": "Enfermería privada",
    "night-care": "Cuidado nocturno",
    dementia: "Cuidado de demencia",
    "post-operative": "Recuperación postoperatoria",
    respite: "Respiro y vacaciones",
    "live-in": "Cuidador interno",
    "independent-living": "Apoyo de vida independiente",
  },
};

/** Ordered service names for a language. */
export const serviceNames = (lang: "en" | "es"): string[] =>
  SERVICE_IDS.map((id) => SERVICE_NAMES[lang][id]);
