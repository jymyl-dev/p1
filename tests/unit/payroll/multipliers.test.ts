import { describe, it, expect } from "vitest";
import { buildMultiplierMap, getMultiplier } from "@/lib/payroll/multipliers";
import type { DayTypeMultiplier } from "@/lib/payroll/types";

const MULTIPLIERS: DayTypeMultiplier[] = [
  { dayType: "regular", regularMultiplier: 1.0, overtimeMultiplier: 1.25 },
  { dayType: "rest_day", regularMultiplier: 1.3, overtimeMultiplier: 1.69 },
  { dayType: "regular_holiday", regularMultiplier: 2.0, overtimeMultiplier: 2.6 },
];

describe("multipliers", () => {
  it("builds map from array", () => {
    const map = buildMultiplierMap(MULTIPLIERS);
    expect(map.size).toBe(3);
    expect(map.get("regular")?.regularMultiplier).toBe(1.0);
  });

  it("looks up by day type", () => {
    const map = buildMultiplierMap(MULTIPLIERS);
    const m = getMultiplier(map, "rest_day");
    expect(m.regularMultiplier).toBe(1.3);
    expect(m.overtimeMultiplier).toBe(1.69);
  });

  it("throws for missing day type", () => {
    const map = buildMultiplierMap(MULTIPLIERS);
    expect(() => getMultiplier(map, "double_holiday")).toThrow(
      "No multiplier configured for day type: double_holiday",
    );
  });
});
