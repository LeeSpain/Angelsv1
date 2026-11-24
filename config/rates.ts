/**
 * Single source of truth for Angels prices. See docs/briefs/WS2-prices-flow.md.
 * Prices apply to Almería, Murcia and Alicante only (the live regions). IVA is
 * quoted at 10%, already reflected in the copy strings below.
 */

export const IVA_RATE = 10;

export const RATES = {
  hourlyDay: 19,
  hourlyNight: 25,
  liveInWeek: 945,
  liveInWeekPerDay: 135,
  liveInByDay: 145,
} as const;

/** Regions with a lead nurse today — prices and booking apply here. */
export const PRICED_REGIONS = ["Almería", "Murcia", "Alicante"] as const;

export type CareTypeId = "home-help" | "live-in" | "nursing" | "dementia" | "respite" | "not-sure";

export interface CareTypeOption {
  id: CareTypeId;
  en: { title: string; text: string };
  es: { title: string; text: string };
}

/** The "What kind of care?" choices on the Get your prices form. */
export const CARE_TYPES: CareTypeOption[] = [
  {
    id: "home-help",
    en: { title: "Home help and personal care", text: "Visits from one hour, by day or night" },
    es: { title: "Ayuda en casa y cuidado personal", text: "Visitas desde una hora, de día o de noche" },
  },
  {
    id: "live-in",
    en: { title: "Live-in care", text: "A carer who lives with you" },
    es: { title: "Cuidador interno", text: "Un cuidador que convive contigo" },
  },
  {
    id: "nursing",
    en: { title: "Private nursing", text: "Nursing care at home" },
    es: { title: "Enfermería privada", text: "Cuidados de enfermería en casa" },
  },
  {
    id: "dementia",
    en: { title: "Dementia care", text: "Familiar carers and a steady routine" },
    es: { title: "Cuidado de demencia", text: "Cuidadores conocidos y una rutina estable" },
  },
  {
    id: "respite",
    en: { title: "Respite or holiday care", text: "Short stays and cover while family are away" },
    es: { title: "Respiro o cuidados vacacionales", text: "Estancias cortas y cobertura mientras la familia está fuera" },
  },
  {
    id: "not-sure",
    en: { title: "Not sure yet", text: "We'll show you everything" },
    es: { title: "No estoy seguro todavía", text: "Te mostraremos todas las opciones" },
  },
];

export interface CareComparisonRow {
  id: CareTypeId | "welfare-calls";
  en: { title: string; text: string; price: string; priceNote: string };
  es: { title: string; text: string; price: string; priceNote: string };
  comingSoon?: boolean;
}

/** "All our care, side by side" — the comparison grid shown on the prices page. */
export const CARE_COMPARISON: CareComparisonRow[] = [
  {
    id: "home-help",
    en: {
      title: "Home help and personal care",
      text: "Washing, dressing, meals, medication reminders, shopping and company.",
      price: `€${RATES.hourlyDay}`,
      priceNote: `an hour by day, €${RATES.hourlyNight} at night`,
    },
    es: {
      title: "Ayuda en casa y cuidado personal",
      text: "Aseo, vestido, comidas, recordatorios de medicación, compra y compañía.",
      price: `${RATES.hourlyDay} €`,
      priceNote: `la hora de día, ${RATES.hourlyNight} € de noche`,
    },
  },
  {
    id: "live-in",
    en: {
      title: "Live-in care",
      text: "A carer who lives with you, day and night, with handovers written down between carers.",
      price: `€${RATES.liveInWeek}`,
      priceNote: `a week, which is €${RATES.liveInWeekPerDay} a day`,
    },
    es: {
      title: "Cuidador interno",
      text: "Un cuidador que convive contigo, día y noche, con relevos por escrito entre cuidadores.",
      price: `${RATES.liveInWeek} €`,
      priceNote: `a la semana, es decir ${RATES.liveInWeekPerDay} € al día`,
    },
  },
  {
    id: "respite",
    en: {
      title: "Respite and short stays",
      text: "Live-in care by the day, so a family carer can rest or relatives can travel.",
      price: `€${RATES.liveInByDay}`,
      priceNote: "a day",
    },
    es: {
      title: "Respiro y estancias cortas",
      text: "Cuidador interno por día, para que un cuidador familiar descanse o puedan viajar los parientes.",
      price: `${RATES.liveInByDay} €`,
      priceNote: "al día",
    },
  },
  {
    id: "dementia",
    en: {
      title: "Dementia and Alzheimer's care",
      text: "Familiar carers and a steady routine, as hourly visits or live-in care.",
      price: `€${RATES.hourlyDay}`,
      priceNote: `an hour, or live-in from €${RATES.liveInWeekPerDay} a day`,
    },
    es: {
      title: "Cuidado de demencia y Alzheimer",
      text: "Cuidadores conocidos y una rutina estable, por horas o con cuidador interno.",
      price: `${RATES.hourlyDay} €`,
      priceNote: `la hora, o interno desde ${RATES.liveInWeekPerDay} € al día`,
    },
  },
  {
    id: "nursing",
    en: {
      title: "Private nursing",
      text: "Nursing care at home, planned and reviewed by your lead nurse.",
      price: "",
      priceNote: "Priced after your assessment visit",
    },
    es: {
      title: "Enfermería privada",
      text: "Cuidados de enfermería en casa, planificados y revisados por tu enfermera referente.",
      price: "",
      priceNote: "Precio tras tu valoración",
    },
  },
  {
    id: "welfare-calls",
    comingSoon: true,
    en: {
      title: "Daily welfare calls",
      text: "A call at the same time every day, with ICE Alarm's team stepping in if there's no answer.",
      price: "",
      priceNote: "Tell me when it starts",
    },
    es: {
      title: "Llamadas diarias de bienestar",
      text: "Una llamada a la misma hora cada día; el equipo de ICE Alarm interviene si no hay respuesta.",
      price: "",
      priceNote: "Avísame cuando empiece",
    },
  },
];

export function getCareType(id: string | undefined): CareTypeOption | undefined {
  return CARE_TYPES.find((c) => c.id === id);
}

/** The area value the forms store when someone chooses "Somewhere else". */
export const OTHER_AREA = "Somewhere else";

/**
 * Live-in care can be arranged anywhere in Spain, at extra cost (Lee, 24 Nov 2026). Everything else needs a local
 * team. This is the one rule the forms, the prices page and the staff enquiries all use. What the extra costs are,
 * and what they come to, is Lee's to supply (docs/QUESTIONS.md #12): nothing here invents an amount.
 */
export function isLiveInOutsideAreas(careType: string | undefined, area: string | undefined): boolean {
  return (careType || "").toLowerCase() === "live-in" && !isPricedRegion(area);
}

export function isPricedRegion(region: string | undefined): boolean {
  return !!region && (PRICED_REGIONS as readonly string[]).includes(region);
}
