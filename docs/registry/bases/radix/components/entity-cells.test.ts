import { describe, expect, test } from "vitest";

import {
  cellText,
  countryName,
  privateText,
  safeHref,
  socialLabel,
  whatsappHref,
} from "@/registry/bases/radix/components/entity-cells-logic";

describe("entity cells", () => {
  test("cellText: trimmed value, else a dash", () => {
    expect(cellText(" a@b.co ")).toBe("a@b.co");
    expect(cellText("  ")).toBe("—");
    expect(cellText(null)).toBe("—");
  });

  test("privateText: Hidden for the role wins over the value", () => {
    expect(privateText(true, "secret")).toBe("Hidden");
    expect(privateText(false, "x")).toBe("x");
    expect(privateText(undefined, "")).toBe("—");
  });

  test("countryName: ISO code to name, else the code", () => {
    expect(countryName("bd")).toBe("Bangladesh");
    expect(countryName("not a code")).toBe("not a code");
    expect(countryName(null)).toBeNull();
  });

  test("safeHref: http(s) only", () => {
    expect(safeHref("https://x.com/a")).toBe("https://x.com/a");
    expect(safeHref("http://x.com")).toBe("http://x.com/");
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,hi")).toBeNull();
    expect(safeHref("not a url")).toBeNull();
  });

  test("socialLabel: own label, else host without www", () => {
    expect(socialLabel({ label: " Page ", href: "https://x.com" })).toBe(
      "Page",
    );
    expect(socialLabel({ href: "https://www.facebook.com/t" })).toBe(
      "facebook.com",
    );
    expect(socialLabel({ href: "junk" })).toBe("junk");
  });

  test("whatsappHref: digits only, null when none", () => {
    expect(whatsappHref("+880 1711-000000")).toBe(
      "https://wa.me/8801711000000",
    );
    expect(whatsappHref("none")).toBeNull();
    expect(whatsappHref(null)).toBeNull();
  });
});
