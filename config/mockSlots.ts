/**
 * Mock assessment diary for the lead nurses. Shaped like the future call will be —
 * area in, slots out — so swapping this for a real diary query later is a one-line change.
 * See docs/briefs/WS2-prices-flow.md and the booking-rules note in
 * docs/design/website/canvas.json.
 */
import { isPricedRegion } from "./rates";

export interface AssessmentSlot {
  id: string;
  /** ISO date, e.g. 2026-11-24 */
  date: string;
  /** Short weekday label, e.g. Mon */
  weekday: string;
  /** 24h time, e.g. 10:00 */
  time: string;
}

export interface AssessmentDay {
  date: string;
  weekday: string;
  slots: AssessmentSlot[];
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Deterministic per-day time pattern so the mock diary doesn't shuffle on every render. */
const TIME_PATTERNS: string[][] = [
  ["10:00", "16:00"],
  [],
  ["09:30", "12:00", "17:00"],
  ["11:00"],
  ["10:00", "15:30"],
];

function toIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Returns the open assessment days for the next two weeks (weekdays only) for a
 * given area. Areas without a lead nurse yet (Costa del Sol, "somewhere else")
 * have no diary, so they return no days at all.
 */
export function getAssessmentDays(area: string | undefined, from: Date = new Date()): AssessmentDay[] {
  if (!isPricedRegion(area)) return [];

  const days: AssessmentDay[] = [];
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);
  let weekdayIndex = 0;

  for (let i = 1; days.length < 10 && i <= 21; i++) {
    const d = new Date(cursor);
    d.setDate(d.getDate() + i);
    const dow = d.getDay();
    if (dow === 0 || dow === 6) continue; // weekends have no assessment slots

    const pattern = TIME_PATTERNS[weekdayIndex % TIME_PATTERNS.length];
    weekdayIndex++;
    days.push({
      date: toIso(d),
      weekday: WEEKDAY_LABELS[dow],
      slots: pattern.map((time) => ({ id: `${toIso(d)}-${time}`, date: toIso(d), weekday: WEEKDAY_LABELS[dow], time })),
    });
  }
  return days;
}

/** True when there is at least one open slot within the given number of days. */
export function hasOpenSlotWithin(area: string | undefined, windowDays = 14, from: Date = new Date()): boolean {
  const cutoff = new Date(from);
  cutoff.setDate(cutoff.getDate() + windowDays);
  return getAssessmentDays(area, from).some((day) => day.slots.length > 0 && new Date(day.date) <= cutoff);
}
