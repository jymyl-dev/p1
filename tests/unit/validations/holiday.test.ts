import { describe, it, expect } from "vitest";
import { createHolidaySchema, deleteHolidaySchema } from "@/lib/validations/holiday";

describe("createHolidaySchema", () => {
  const validHoliday = {
    name: "Company Anniversary",
    date: "2026-06-15",
    type: "regular" as const,
  };

  it("accepts valid holiday", () => {
    const result = createHolidaySchema.safeParse(validHoliday);
    expect(result.success).toBe(true);
  });

  it("accepts special_non_working type", () => {
    const result = createHolidaySchema.safeParse({
      ...validHoliday,
      type: "special_non_working",
    });
    expect(result.success).toBe(true);
  });

  it("accepts double type", () => {
    const result = createHolidaySchema.safeParse({
      ...validHoliday,
      type: "double",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = createHolidaySchema.safeParse({
      ...validHoliday,
      name: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid date format", () => {
    const result = createHolidaySchema.safeParse({
      ...validHoliday,
      date: "June 15, 2026",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid type", () => {
    const result = createHolidaySchema.safeParse({
      ...validHoliday,
      type: "holiday",
    });
    expect(result.success).toBe(false);
  });
});

describe("deleteHolidaySchema", () => {
  it("accepts valid UUID", () => {
    const result = deleteHolidaySchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid UUID", () => {
    const result = deleteHolidaySchema.safeParse({
      id: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });
});
