import { describe, it, expect } from "vitest";
import { businessDaysElapsed, getApplicationReminder, routeApplication } from "./recruitment";

describe("routeApplication", () => {
  it("routes Almería, Murcia and Alicante to their lead nurse", () => {
    expect(routeApplication("Almería").routeTo).toBe("lead_nurse");
    expect(routeApplication("Murcia").routeTo).toBe("lead_nurse");
    expect(routeApplication("Alicante").routeTo).toBe("lead_nurse");
  });

  it("routes any other area to the office (Nicki and Tracy)", () => {
    expect(routeApplication("Costa del Sol").routeTo).toBe("office");
    expect(routeApplication("Somewhere else").routeTo).toBe("office");
  });
});

describe("businessDaysElapsed", () => {
  it("counts weekdays only, skipping the arrival day itself", () => {
    // Monday 2026-11-16 -> Tuesday 2026-11-17 is 1 business day
    expect(businessDaysElapsed(new Date(2026, 10, 16), new Date(2026, 10, 17))).toBe(1);
  });

  it("does not count weekends as waiting days", () => {
    // Friday 2026-11-20 -> Monday 2026-11-23: only Monday counts (1 business day)
    expect(businessDaysElapsed(new Date(2026, 10, 20), new Date(2026, 10, 23))).toBe(1);
    // Friday 2026-11-20 -> Saturday 2026-11-21: weekend, 0 business days
    expect(businessDaysElapsed(new Date(2026, 10, 20), new Date(2026, 10, 21))).toBe(0);
  });

  it("returns 0 when there is no elapsed time, or time runs backwards", () => {
    const d = new Date(2026, 10, 18);
    expect(businessDaysElapsed(d, d)).toBe(0);
    expect(businessDaysElapsed(new Date(2026, 10, 18), new Date(2026, 10, 17))).toBe(0);
  });
});

describe("getApplicationReminder", () => {
  const received = (createdAt: Date) => ({ status: "received" as const, createdAt });

  it("reminds nobody before 2 working days have passed", () => {
    // Monday applied, Tuesday is 1 business day later
    const r = getApplicationReminder(received(new Date(2026, 10, 16)), new Date(2026, 10, 17));
    expect(r.businessDaysWaiting).toBe(1);
    expect(r.remindLeadNurse).toBe(false);
    expect(r.escalateToTracy).toBe(false);
  });

  it("reminds the lead nurse at exactly 2 working days", () => {
    // Monday applied -> Wednesday is 2 business days later
    const r = getApplicationReminder(received(new Date(2026, 10, 16)), new Date(2026, 10, 18));
    expect(r.businessDaysWaiting).toBe(2);
    expect(r.remindLeadNurse).toBe(true);
    expect(r.escalateToTracy).toBe(false);
  });

  it("escalates to Tracy at exactly 4 working days", () => {
    // Monday applied -> Friday is 4 business days later
    const r = getApplicationReminder(received(new Date(2026, 10, 16)), new Date(2026, 10, 20));
    expect(r.businessDaysWaiting).toBe(4);
    expect(r.remindLeadNurse).toBe(true);
    expect(r.escalateToTracy).toBe(true);
  });

  it("does not let a weekend inflate the waiting count toward a reminder", () => {
    // Friday applied -> the following Monday is only 1 business day later, not 3 calendar days
    const r = getApplicationReminder(received(new Date(2026, 10, 20)), new Date(2026, 10, 23));
    expect(r.businessDaysWaiting).toBe(1);
    expect(r.remindLeadNurse).toBe(false);
  });

  it("never reminds once a person has moved the application past 'received'", () => {
    const longAgo = new Date(2026, 0, 1);
    const muchLater = new Date(2026, 10, 20);
    for (const status of ["read", "called", "meeting", "offered", "joining", "cleared", "closed"] as const) {
      const r = getApplicationReminder({ status, createdAt: longAgo }, muchLater);
      expect(r.remindLeadNurse).toBe(false);
      expect(r.escalateToTracy).toBe(false);
    }
  });
});
