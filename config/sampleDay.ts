/**
 * The sample day drawn on the "Angels dashboards" canvas (docs/design/app/).
 *
 * Every figure here comes from those approved designs, with the canvas's old region names
 * replaced by the live ones. Nothing here is a real Angels number. Screens that use it say
 * "sample data" on screen. Phase 0 replaces this file with the database; do not add to it
 * and do not store it in the browser.
 */
export const SAMPLE_LEAD_NURSE_REGION = 'Almería';

export interface SampleRegion {
  name: string; leadNurse: string; open: number; visits: number; carersOn: number; liveIn: number; onTime: string;
  where: { en: string; es: string };
}

export const SAMPLE_REGIONS: SampleRegion[] = [
  { name: 'Almería', leadNurse: 'Lead Nurse 1', open: 5, visits: 31, carersOn: 9, liveIn: 1, onTime: '94%', where: { en: 'assessment at 15:00', es: 'valoración a las 15:00' } },
  { name: 'Murcia', leadNurse: 'Lead Nurse 2', open: 2, visits: 18, carersOn: 14, liveIn: 9, onTime: '97%', where: { en: 'in the office', es: 'en la oficina' } },
  { name: 'Alicante', leadNurse: 'Lead Nurse 3', open: 4, visits: 29, carersOn: 12, liveIn: 4, onTime: '91%', where: { en: 'on a visit until 12:00', es: 'en una visita hasta las 12:00' } },
];

/** The five launch gates for a new region (docs/PLATFORM-BRIEF.md, Compliance). */
export const SAMPLE_OPENING: Array<{ name: string; passed: number; needed: { en: string; es: string } }> = [
  { name: 'Costa Blanca North', passed: 1, needed: { en: 'lead nurse, five vetted carers, rate card, on-call cover', es: 'enfermera responsable, cinco cuidadores verificados, tarifas, guardia' } },
  { name: 'Costa del Sol', passed: 0, needed: { en: 'registration, lead nurse, five vetted carers, rate card, on-call cover', es: 'registro, enfermera responsable, cinco cuidadores verificados, tarifas, guardia' } },
];

export const SAMPLE_TOTALS = {
  visitsToday: 78,
  openExceptions: 11,
  seniorEye: 5,
  assessmentsThisWeek: 9,
  writeUpsOverdue: 2,
  familyWaiting: 3,
  longestWaitHours: 5,
  liveInHomes: 14,
};

/** Week 46 on Tracy's sign-off screen. Prices before 10% IVA. */
export const SAMPLE_WEEK = {
  number: 46,
  cleanLines: 68,
  exceptions: 6,
  lines: 74,
  draftTotal: '€18,940',
  unpaidTotal: '€3,260',
  unpaidCount: 7,
  cardDue: { n: 12, total: '€2,310' },
  cardWaiting: { n: 3, total: '€412' },
  cardFailed: { n: 1, total: '€133' },
};

export const SAMPLE_JOINING = { inProgress: 6, waitingForYou: 2, withLawyer: 1, needsSignature: 1, startingNotCleared: 2 };
