import { describe, it, expect } from "vitest";
import { createAttendanceSchema, bulkCreateAttendanceSchema } from "@/lib/validations/attendance";

describe("createAttendanceSchema", () => {
  const validAttendance = {
    employeeId: "550e8400-e29b-41d4-a716-446655440000",
    date: "2026-03-10",
    dayType: "regular" as const,
    hoursWorked: "8",
    overtimeHours: "0",
    nightDiffHours: "0",
    isAbsent: false,
    absenceWithPay: false,
  };

  it("accepts valid attendance", () => {
    const result = createAttendanceSchema.safeParse(validAttendance);
    expect(result.success).toBe(true);
  });

  it("accepts all day types", () => {
    const dayTypes = [
      "regular",
      "rest_day",
      "special_holiday",
      "special_holiday_rest_day",
      "regular_holiday",
      "regular_holiday_rest_day",
      "double_holiday",
      "double_holiday_rest_day",
    ] as const;

    for (const dayType of dayTypes) {
      const result = createAttendanceSchema.safeParse({
        ...validAttendance,
        dayType,
      });
      expect(result.success).toBe(true);
    }
  });

  it("accepts decimal hours", () => {
    const result = createAttendanceSchema.safeParse({
      ...validAttendance,
      hoursWorked: "8.50",
      overtimeHours: "2.25",
      nightDiffHours: "3.5",
    });
    expect(result.success).toBe(true);
  });

  it("accepts absent with pay", () => {
    const result = createAttendanceSchema.safeParse({
      ...validAttendance,
      isAbsent: true,
      absenceWithPay: true,
      hoursWorked: "0",
    });
    expect(result.success).toBe(true);
  });

  it("accepts optional remarks", () => {
    const result = createAttendanceSchema.safeParse({
      ...validAttendance,
      remarks: "Late arrival",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid employee ID", () => {
    const result = createAttendanceSchema.safeParse({
      ...validAttendance,
      employeeId: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid date format", () => {
    const result = createAttendanceSchema.safeParse({
      ...validAttendance,
      date: "March 10, 2026",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid day type", () => {
    const result = createAttendanceSchema.safeParse({
      ...validAttendance,
      dayType: "weekend",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid hours format", () => {
    const result = createAttendanceSchema.safeParse({
      ...validAttendance,
      hoursWorked: "abc",
    });
    expect(result.success).toBe(false);
  });
});

describe("bulkCreateAttendanceSchema", () => {
  const validEntry = {
    employeeId: "550e8400-e29b-41d4-a716-446655440000",
    dayType: "regular" as const,
    hoursWorked: "8",
    overtimeHours: "0",
    nightDiffHours: "0",
    isAbsent: false,
    absenceWithPay: false,
  };

  it("accepts valid bulk attendance", () => {
    const result = bulkCreateAttendanceSchema.safeParse({
      date: "2026-03-10",
      entries: [validEntry],
    });
    expect(result.success).toBe(true);
  });

  it("accepts multiple entries", () => {
    const result = bulkCreateAttendanceSchema.safeParse({
      date: "2026-03-10",
      entries: [
        validEntry,
        {
          ...validEntry,
          employeeId: "660e8400-e29b-41d4-a716-446655440000",
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty entries array", () => {
    const result = bulkCreateAttendanceSchema.safeParse({
      date: "2026-03-10",
      entries: [],
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid date", () => {
    const result = bulkCreateAttendanceSchema.safeParse({
      date: "invalid",
      entries: [validEntry],
    });
    expect(result.success).toBe(false);
  });
});
