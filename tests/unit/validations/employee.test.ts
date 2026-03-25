import { describe, it, expect } from "vitest";
import { createEmployeeSchema, updateEmployeeSchema } from "@/lib/validations/employee";

describe("createEmployeeSchema", () => {
  const validDailyEmployee = {
    firstName: "Angelie",
    middleName: "R.",
    lastName: "Olantigue",
    employmentType: "regular" as const,
    employmentStart: "2025-01-02",
    payType: "daily" as const,
    dailyRate: "530.00",
    allowance: "0",
    fringeBenefits: "0",
  };

  const validMonthlyEmployee = {
    firstName: "Sajid",
    middleName: "Q.",
    lastName: "Garcia",
    employmentType: "regular" as const,
    employmentStart: "2025-01-02",
    payType: "monthly" as const,
    monthlyRate: "25000.00",
    allowance: "0",
    fringeBenefits: "0",
  };

  it("accepts valid daily employee", () => {
    const result = createEmployeeSchema.safeParse(validDailyEmployee);
    expect(result.success).toBe(true);
  });

  it("accepts valid monthly employee", () => {
    const result = createEmployeeSchema.safeParse(validMonthlyEmployee);
    expect(result.success).toBe(true);
  });

  it("accepts all employment types", () => {
    for (const type of ["regular", "contractual", "probationary"] as const) {
      const result = createEmployeeSchema.safeParse({
        ...validDailyEmployee,
        employmentType: type,
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects daily employee without dailyRate", () => {
    const { dailyRate: _, ...noRate } = validDailyEmployee;
    const result = createEmployeeSchema.safeParse(noRate);
    expect(result.success).toBe(false);
  });

  it("rejects monthly employee without monthlyRate", () => {
    const { monthlyRate: _, ...noRate } = validMonthlyEmployee;
    const result = createEmployeeSchema.safeParse(noRate);
    expect(result.success).toBe(false);
  });

  it("rejects empty firstName", () => {
    const result = createEmployeeSchema.safeParse({
      ...validDailyEmployee,
      firstName: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty lastName", () => {
    const result = createEmployeeSchema.safeParse({
      ...validDailyEmployee,
      lastName: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid date format", () => {
    const result = createEmployeeSchema.safeParse({
      ...validDailyEmployee,
      employmentStart: "not-a-date",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid payType", () => {
    const result = createEmployeeSchema.safeParse({
      ...validDailyEmployee,
      payType: "weekly",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid dailyRate format", () => {
    const result = createEmployeeSchema.safeParse({
      ...validDailyEmployee,
      dailyRate: "abc",
    });
    expect(result.success).toBe(false);
  });

  it("accepts rate with no decimal", () => {
    const result = createEmployeeSchema.safeParse({
      ...validDailyEmployee,
      dailyRate: "530",
    });
    expect(result.success).toBe(true);
  });

  it("accepts optional government IDs", () => {
    const result = createEmployeeSchema.safeParse({
      ...validDailyEmployee,
      tinNumber: "123-456-789",
      sssNumber: "12-3456789-0",
      philhealthNumber: "12-345678901-2",
      pagibigNumber: "1234-5678-9012",
    });
    expect(result.success).toBe(true);
  });
});

describe("updateEmployeeSchema", () => {
  it("accepts partial update", () => {
    const result = updateEmployeeSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      firstName: "Updated",
    });
    expect(result.success).toBe(true);
  });

  it("accepts status change", () => {
    const result = updateEmployeeSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      status: "resigned",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid status", () => {
    const result = updateEmployeeSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      status: "fired",
    });
    expect(result.success).toBe(false);
  });

  it("allows nullable fields", () => {
    const result = updateEmployeeSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      middleName: null,
      tinNumber: null,
      employmentEnd: null,
    });
    expect(result.success).toBe(true);
  });
});
