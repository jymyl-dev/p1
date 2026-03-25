import { describe, it, expect } from "vitest";
import { detectDayType } from "@/lib/payroll/day-type-detector";

const holidays = [
  { date: "2026-01-01", type: "regular" as const },          // Thursday
  { date: "2026-02-25", type: "special_non_working" as const }, // Wednesday
  { date: "2026-04-09", type: "regular" as const },          // Thursday
  { date: "2026-12-25", type: "regular" as const },          // Friday
  { date: "2026-12-31", type: "special_non_working" as const }, // Thursday
];

describe("detectDayType", () => {
  it("returns regular for a normal weekday", () => {
    expect(detectDayType("2026-03-10", holidays)).toBe("regular"); // Tuesday
  });

  it("returns rest_day for Sunday (default rest day)", () => {
    expect(detectDayType("2026-03-08", holidays)).toBe("rest_day"); // Sunday
  });

  it("returns rest_day for custom rest day (Saturday)", () => {
    expect(detectDayType("2026-03-07", holidays, [0, 6])).toBe("rest_day"); // Saturday
  });

  it("returns regular_holiday for a regular holiday on weekday", () => {
    expect(detectDayType("2026-01-01", holidays)).toBe("regular_holiday"); // Thursday
  });

  it("returns special_holiday for a special non-working holiday on weekday", () => {
    expect(detectDayType("2026-02-25", holidays)).toBe("special_holiday"); // Wednesday
  });

  it("returns regular_holiday_rest_day when regular holiday falls on rest day", () => {
    // Make Thursday a rest day for testing
    expect(detectDayType("2026-01-01", holidays, [4])).toBe("regular_holiday_rest_day");
  });

  it("returns special_holiday_rest_day when special holiday falls on rest day", () => {
    // Make Wednesday a rest day
    expect(detectDayType("2026-02-25", holidays, [3])).toBe("special_holiday_rest_day");
  });

  it("returns double_holiday when two regular holidays fall on same date", () => {
    const doubleHolidays = [
      { date: "2026-04-09", type: "regular" as const },
      { date: "2026-04-09", type: "regular" as const },
    ];
    expect(detectDayType("2026-04-09", doubleHolidays)).toBe("double_holiday");
  });

  it("returns double_holiday when regular + special on same date", () => {
    const combinedHolidays = [
      { date: "2026-12-25", type: "regular" as const },
      { date: "2026-12-25", type: "special_non_working" as const },
    ];
    expect(detectDayType("2026-12-25", combinedHolidays)).toBe("double_holiday");
  });

  it("returns double_holiday for explicit double type", () => {
    const doubleHolidays = [
      { date: "2026-06-12", type: "double" as const },
    ];
    expect(detectDayType("2026-06-12", doubleHolidays)).toBe("double_holiday");
  });

  it("returns double_holiday_rest_day when double holiday on rest day", () => {
    const doubleHolidays = [
      { date: "2026-06-14", type: "double" as const }, // Sunday
    ];
    expect(detectDayType("2026-06-14", doubleHolidays)).toBe("double_holiday_rest_day");
  });

  it("returns regular when no holidays match", () => {
    expect(detectDayType("2026-07-15", holidays)).toBe("regular"); // Wednesday
  });

  it("handles empty holidays array", () => {
    expect(detectDayType("2026-01-01", [])).toBe("regular"); // Thursday
  });
});
