import { describe, it, expect } from "vitest";
import { createUserSchema, updateUserSchema } from "@/lib/validations/user";

describe("createUserSchema", () => {
  it("accepts valid admin user", () => {
    const result = createUserSchema.safeParse({
      email: "admin@example.com",
      password: "password123",
      fullName: "John Doe",
      role: "admin",
      accountId: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });

  it("accepts super_admin with null accountId", () => {
    const result = createUserSchema.safeParse({
      email: "super@example.com",
      password: "password123",
      fullName: "Super Admin",
      role: "super_admin",
      accountId: null,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = createUserSchema.safeParse({
      email: "not-an-email",
      password: "password123",
      fullName: "Test",
      role: "admin",
      accountId: null,
    });
    expect(result.success).toBe(false);
  });

  it("rejects short password", () => {
    const result = createUserSchema.safeParse({
      email: "user@example.com",
      password: "short",
      fullName: "Test",
      role: "admin",
      accountId: null,
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid role", () => {
    const result = createUserSchema.safeParse({
      email: "user@example.com",
      password: "password123",
      fullName: "Test",
      role: "manager",
      accountId: null,
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty fullName", () => {
    const result = createUserSchema.safeParse({
      email: "user@example.com",
      password: "password123",
      fullName: "",
      role: "admin",
      accountId: null,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateUserSchema", () => {
  it("accepts valid partial update", () => {
    const result = updateUserSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      fullName: "Jane Doe",
    });
    expect(result.success).toBe(true);
  });

  it("accepts isActive toggle", () => {
    const result = updateUserSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      isActive: false,
    });
    expect(result.success).toBe(true);
  });
});
