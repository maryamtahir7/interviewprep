import { describe, expect, it } from "vitest";
import { canAccess, homeForRole } from "@/config/navigation";
import { matches, strongPassword, validate, required, email } from "@/utils/validation";

describe("role access", () => {
  it("lets each role open only its own area", () => {
    expect(canAccess("user", "/dashboard/history")).toBe(true);
    expect(canAccess("worker", "/worker/evaluations")).toBe(true);
    expect(canAccess("admin", "/admin/users")).toBe(true);
  });
  it("keeps workers and users out of admin pages", () => {
    expect(canAccess("worker", "/admin/settings")).toBe(false);
    expect(canAccess("worker", "/admin/users")).toBe(false);
    expect(canAccess("user", "/admin")).toBe(false);
    expect(canAccess("user", "/worker/sessions")).toBe(false);
  });
  it("leaves public pages open and sends each role to its home", () => {
    expect(canAccess("user", "/about")).toBe(true);
    expect(homeForRole("admin")).toBe("/admin");
    expect(homeForRole("worker")).toBe("/worker");
    expect(homeForRole("user")).toBe("/dashboard");
  });
});

describe("form validation", () => {
  it("rejects weak and mismatched passwords", () => {
    expect(strongPassword()("short1")).not.toBe("");
    expect(strongPassword()("longenough")).not.toBe("");
    expect(strongPassword()("longenough1")).toBe("");
    expect(matches("password", "x")("a", { password: "b" })).toBe("x");
  });
  it("reports the first failing rule per field", () => {
    const errors = validate({ name: "", email: "nope" }, { name: [required("Name")], email: [required("Email"), email()] });
    expect(errors).toEqual({ name: "Name is required.", email: "Enter a valid email address." });
  });
});
