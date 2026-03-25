import { describe, it, expect } from "vitest";
import { updateAccountSettingsSchema } from "@/lib/validations/account-settings";

describe("updateAccountSettingsSchema", () => {
  const validSettings = {
    workingDaysPerMonth: 26,
    standardHoursPerDay: 8,
    nightDiffStart: "22:00",
    nightDiffEnd: "06:00",
    nightDiffRate: "0.1000",
    payrollFrequency: "monthly" as const,
  };

  it("accepts valid settings", () => {
    const result = updateAccountSettingsSchema.safeParse(validSettings);
    expect(result.success).toBe(true);
  });

  it("accepts semi_monthly frequency", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      payrollFrequency: "semi_monthly",
    });
    expect(result.success).toBe(true);
  });

  it("rejects working days below 1", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      workingDaysPerMonth: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects working days above 31", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      workingDaysPerMonth: 32,
    });
    expect(result.success).toBe(false);
  });

  it("rejects hours above 24", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      standardHoursPerDay: 25,
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid time format", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      nightDiffStart: "10pm",
    });
    expect(result.success).toBe(false);
  });

  it("rejects night diff rate above 1", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      nightDiffRate: "1.5",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid payroll frequency", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      payrollFrequency: "weekly",
    });
    expect(result.success).toBe(false);
  });

  it("accepts edge case: 1 working day", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      workingDaysPerMonth: 1,
    });
    expect(result.success).toBe(true);
  });

  it("accepts edge case: night diff rate 0", () => {
    const result = updateAccountSettingsSchema.safeParse({
      ...validSettings,
      nightDiffRate: "0",
    });
    expect(result.success).toBe(true);
  });
});
