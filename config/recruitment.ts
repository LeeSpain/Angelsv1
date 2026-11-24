/**
 * Recruitment routing and reminder rules, as data. See docs/briefs/WS3-careers-apply.md
 * and the "Rules for recruitment" section of docs/PLATFORM-BRIEF.md.
 *
 * A person decides, always. Nothing here closes, ranks or auto-advances an application —
 * getApplicationReminder only reports who SHOULD be nudged; a person still acts on it.
 */
import { ApplicationRouteTo, ApplicationStatus } from "../types";

export interface RoutingEntry {
  area: string;
  routeTo: ApplicationRouteTo;
  /** [[lead nurse name]] placeholder until Lee supplies it — see docs/QUESTIONS.md. */
  leadNurseName?: string;
}

/** Almería, Murcia and Alicante go to their lead nurse; anywhere else goes to Nicki and Tracy. */
export const RECRUITMENT_ROUTING: RoutingEntry[] = [
  { area: "Almería", routeTo: "lead_nurse", leadNurseName: "[Lead nurse name]" },
  { area: "Murcia", routeTo: "lead_nurse", leadNurseName: "[Lead nurse name]" },
  { area: "Alicante", routeTo: "lead_nurse", leadNurseName: "[Lead nurse name]" },
];

export function routeApplication(area: string): RoutingEntry {
  return RECRUITMENT_ROUTING.find((r) => r.area === area) || { area, routeTo: "office" };
}

/**
 * How long an unsuccessful applicant's details are kept, in months, if they tick the
 * optional "keep me for future vacancies" consent. Otherwise details are deleted at the
 * end of selection. See docs/QUESTIONS.md #6 and docs/LEGAL-CHECKS.md (lawyer to confirm).
 */
export const RECRUITMENT_RETENTION_MONTHS = 12;

/**
 * Open roles shown on /careers. Real Decreto-ley 39/2026 (in force 19 Nov 2026) says adverts must state
 * the starting pay. Lee has not supplied it yet (docs/QUESTIONS.md #10), so `pay` is empty and nothing is
 * shown. When Lee supplies it, fill `pay` on each role and /careers shows it under the role. Never invent it.
 */
export type RoleId = "live-in-carer" | "home-carer" | "night-carer" | "registered-nurse";

export interface RoleOption {
  id: RoleId;
  areas: string[];
  en: { title: string; text: string };
  es: { title: string; text: string };
  /** Starting pay or band, exactly as Lee supplies it. Leave undefined until then. */
  pay?: { en: string; es: string };
}

export const OPEN_ROLES: RoleOption[] = [
  {
    id: "live-in-carer",
    areas: ["Almería", "Murcia", "Alicante"],
    en: { title: "Live-in carer", text: "Move in with one person for a week or more and become part of the household. You are not alone: your lead nurse is a phone call away, day or night." },
    es: { title: "Cuidador/a interno/a", text: "Convive con una persona durante una semana o más y forma parte del hogar. No estás solo: tu enfermera referente está a una llamada, día y noche." },
  },
  {
    id: "home-carer",
    areas: ["Almería", "Murcia", "Alicante"],
    en: { title: "Home carer", text: "Visits of a few hours to people in your own area. Help with washing, dressing, meals, medication reminders and company." },
    es: { title: "Cuidador/a a domicilio", text: "Visitas de unas horas a personas de tu zona. Ayuda con aseo, vestido, comidas, recordatorios de medicación y compañía." },
  },
  {
    id: "night-carer",
    areas: ["Almería", "Murcia", "Alicante"],
    en: { title: "Night carer", text: "Be there overnight so a person and their family can sleep. Awake or sleeping nights, agreed at the start." },
    es: { title: "Cuidador/a nocturno/a", text: "Acompaña por la noche para que la persona y su familia puedan dormir. Noches de vigilia o de descanso, acordadas desde el principio." },
  },
  {
    id: "registered-nurse",
    areas: ["Almería", "Murcia", "Alicante"],
    en: { title: "Registered nurse", text: "Private nursing at home: wound care, injections, medication and review visits. We check your nursing college registration." },
    es: { title: "Enfermero/a titulado/a", text: "Enfermería privada a domicilio: curas, inyecciones, medicación y visitas de revisión. Comprobamos tu colegiación." },
  },
];

/**
 * Reminder rules (data). The "read and reply" step: no reply in 2 working days gets the
 * lead nurse a reminder; at 4 working days Tracy is told. Weekends never count as waiting days.
 */
export const RECRUITMENT_REMINDER_RULES = {
  remindLeadNurseAfterBusinessDays: 2,
  escalateToTracyAfterBusinessDays: 4,
} as const;

/** Only an application still sitting in "received" (unread) is ever reminded about. */
const AWAITING_FIRST_READ: ApplicationStatus = "received";

/**
 * Counts whole working days (Mon–Fri) that have elapsed from `from` up to `to`,
 * not counting the day the application arrived. Pure, deterministic, no side effects.
 */
export function businessDaysElapsed(from: Date, to: Date): number {
  if (to <= from) return 0;
  let count = 0;
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  while (cursor < end) {
    cursor.setDate(cursor.getDate() + 1);
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) count++;
  }
  return count;
}

export interface ApplicationReminder {
  businessDaysWaiting: number;
  remindLeadNurse: boolean;
  escalateToTracy: boolean;
}

/**
 * Pure function: given an application's status and when it arrived, says who (if anyone)
 * should be reminded right now. It never changes the application or sends anything —
 * only a person acts on what this returns.
 */
export function getApplicationReminder(
  application: { status: ApplicationStatus; createdAt: string | Date },
  now: Date = new Date()
): ApplicationReminder {
  if (application.status !== AWAITING_FIRST_READ) {
    return { businessDaysWaiting: 0, remindLeadNurse: false, escalateToTracy: false };
  }
  const createdAt = typeof application.createdAt === "string" ? new Date(application.createdAt) : application.createdAt;
  const businessDaysWaiting = businessDaysElapsed(createdAt, now);
  return {
    businessDaysWaiting,
    remindLeadNurse: businessDaysWaiting >= RECRUITMENT_REMINDER_RULES.remindLeadNurseAfterBusinessDays,
    escalateToTracy: businessDaysWaiting >= RECRUITMENT_REMINDER_RULES.escalateToTracyAfterBusinessDays,
  };
}
