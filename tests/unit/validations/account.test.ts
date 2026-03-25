import { describe, it, expect } from "vitest";
import { createAccountSchema, updateAccountSchema } from "@/lib/validations/account";

describe("createAccountSchema", () => {
  it("accepts valid input", () => {
    const result = createAccountSchema.safeParse({
      name: "BARO ENTERPRISES",
      tinNumber: "123-456-789-000",
      address: "Manila, Philippines",
    });
    expect(result.success).toBe(true);
  });

  it("accepts input without optional address", () => {
    const result = createAccountSchema.safeParse({
      name: "Test Company",
      tinNumber: "000-000-000-000",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = createAccountSchema.safeParse({
      name: "",
      tinNumber: "123-456-789-000",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing TIN", () => {
    const result = createAccountSchema.safeParse({
      name: "Test Company",
    });
    expect(result.success).toBe(false);
  });

  it("rejects name exceeding 255 characters", () => {
    const result = createAccountSchema.safeParse({
      name: "A".repeat(256),
      tinNumber: "123-456-789-000",
    });
    expect(result.success).toBe(false);
  });
});

describe("updateAccountSchema", () => {
  it("accepts valid partial update", () => {
    const result = updateAccountSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "Updated Name",
    });
    expect(result.success).toBe(true);
  });

  it("accepts isActive toggle", () => {
    const result = updateAccountSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      isActive: false,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid UUID", () => {
    const result = updateAccountSchema.safeParse({
      id: "not-a-uuid",
      name: "Test",
    });
    expect(result.success).toBe(false);
  });
});
