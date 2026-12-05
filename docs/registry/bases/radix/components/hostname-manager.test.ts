import { expect, test } from "vitest";

import {
  addReady,
  hostnameError,
  hostnameRemoveCopy,
  normalizeHostname,
  resolveAccess,
  summarizeHostnames,
} from "@/registry/bases/radix/components/hostname-manager-logic";

test("normalize", () => {
  expect(normalizeHostname(" HTTPS://Reg.Example.com/path?x ")).toBe(
    "reg.example.com",
  );
  expect(normalizeHostname("a.b.")).toBe("a.b");
});

test("validation", () => {
  expect(hostnameError("")).toBe("Enter a hostname");
  expect(hostnameError("localhost")).toContain("full hostname");
  expect(hostnameError("bad_host.com")).toContain("letters");
  expect(hostnameError("ok.example.com", ["OK.example.com"])).toBe(
    "Already added",
  );
  expect(hostnameError("ok.example.com")).toBeNull();
});

test("summary", () => {
  expect(summarizeHostnames([]).text).toBe("No hostnames");
  expect(
    summarizeHostnames([{ state: "verified" }, { state: "failed" }]).text,
  ).toBe("1 of 2 verified, 1 need attention");
});

test("access: defaults allow, reasons explain, legacy reason blocks add and remove", () => {
  expect(resolveAccess().add.allowed).toBe(true);
  const a = resolveAccess({ verify: false }, { verify: "Admins only" });
  expect(a.verify).toEqual({ allowed: false, reason: "Admins only" });
  expect(a.remove.allowed).toBe(true);
  const legacy = resolveAccess({}, {}, "Plan limit");
  expect(legacy.add.reason).toBe("Plan limit");
  expect(legacy.remove.reason).toBe("Plan limit");
  expect(legacy.verify.allowed).toBe(true);
});

test("add is gated by a passing pre-check for the exact host typed", () => {
  const ok = { host: "go.example.com", valid: true };
  expect(addReady("go.example.com", null, false)).toBe(true);
  expect(addReady("go.example.com", null, true)).toBe(false);
  expect(addReady(" GO.example.com ", ok, true)).toBe(true);
  expect(addReady("other.example.com", ok, true)).toBe(false);
  expect(addReady("go.example.com", { ...ok, valid: false }, true)).toBe(false);
});

test("remove copy follows the label and overrides", () => {
  const h = { host: "go.example.com" };
  expect(hostnameRemoveCopy(h, "Disable hostname").title).toBe(
    "Disable hostname go.example.com?",
  );
  const c = hostnameRemoveCopy(h, "Disable", {
    title: (x) => `Turn off ${x.host}?`,
    successTitle: "Turned off",
  });
  expect(c.title).toBe("Turn off go.example.com?");
  expect(c.successTitle).toBe("Turned off");
  expect(c.confirmLabel).toBe("Disable");
});

test("remove copy follows the noun", () => {
  const c = hostnameRemoveCopy(
    { host: "a.example.com" },
    "Remove",
    {},
    "domain",
  );
  expect(c.description).toContain("this domain");
  expect(c.successTitle).toBe("Domain removed");
});
