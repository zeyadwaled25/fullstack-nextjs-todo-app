import { describe, expect, it } from "vitest";
import { BODY_MAX, TITLE_MAX, todoFormSchema } from "@/schema";

describe("todoFormSchema", () => {
  it("accepts a valid todo and trims whitespace", () => {
    const result = todoFormSchema.parse({ title: "  Buy milk  ", body: " 2 liters ", completed: false });
    expect(result).toEqual({ title: "Buy milk", body: "2 liters", completed: false });
  });

  it("rejects an empty or whitespace-only title", () => {
    expect(todoFormSchema.safeParse({ title: "   ", completed: false }).success).toBe(false);
  });

  it("enforces max lengths", () => {
    expect(todoFormSchema.safeParse({ title: "a".repeat(TITLE_MAX + 1), completed: false }).success).toBe(false);
    expect(
      todoFormSchema.safeParse({ title: "ok", body: "a".repeat(BODY_MAX + 1), completed: false }).success
    ).toBe(false);
  });

  it("rejects wrong types (e.g. a tampered request)", () => {
    expect(todoFormSchema.safeParse({ title: "ok", completed: "yes" }).success).toBe(false);
    expect(todoFormSchema.safeParse(null).success).toBe(false);
  });
});
