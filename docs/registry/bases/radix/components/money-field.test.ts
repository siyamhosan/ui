import { describe, expect, it } from "vitest";

import {
  clampMinor,
  currencyExponent,
  detectDecimalSeparator,
  formatMoney,
  moneyIssueMessage,
  parseMoney,
  suggestionChips,
  symbolPlacement,
  validateMinor,
} from "@/registry/bases/radix/components/money-field-logic";

const en = { locale: "en-US", exponent: 2 };

describe("currencyExponent", () => {
  it("reads decimals", () => {
    expect(currencyExponent("USD")).toBe(2);
    expect(currencyExponent("JPY")).toBe(0);
    expect(currencyExponent("KWD")).toBe(3);
    expect(currencyExponent("nope")).toBe(2);
  });
});

describe("detectDecimalSeparator", () => {
  it("follows the locale", () => {
    expect(detectDecimalSeparator("en-US")).toBe(".");
    expect(detectDecimalSeparator("de-DE")).toBe(",");
    expect(detectDecimalSeparator("fr-FR")).toBe(",");
    expect(detectDecimalSeparator("en-IN")).toBe(".");
  });
});

describe("parseMoney", () => {
  it("parses common shapes in en", () => {
    expect(parseMoney("1,234.5", en).minor).toBe(123450);
    expect(parseMoney("$12", en).minor).toBe(1200);
    expect(parseMoney("  12.50  ", en).minor).toBe(1250);
    expect(parseMoney("12.", en).minor).toBe(1200);
    expect(parseMoney(".5", en).minor).toBe(50);
    expect(parseMoney("0.07", en).minor).toBe(7);
  });

  it("parses other locales", () => {
    expect(parseMoney("1.234,50", { locale: "de-DE", exponent: 2 }).minor).toBe(
      123450,
    );
    expect(parseMoney("1 234,50", { locale: "fr-FR", exponent: 2 }).minor).toBe(
      123450,
    );
    expect(parseMoney("1 234,50", { locale: "fr-FR", exponent: 2 }).minor).toBe(
      123450,
    );
    expect(
      parseMoney("12,34,567.8", { locale: "en-IN", exponent: 2 }).minor,
    ).toBe(123456780);
  });

  it("normalises Arabic-Indic digits", () => {
    expect(parseMoney("١٢.٥", { ...en }).minor).toBe(1250);
    expect(parseMoney("۱۲", { ...en }).minor).toBe(1200);
  });

  it("treats empty and lone separators as empty without an issue", () => {
    expect(parseMoney("", en)).toEqual({ minor: null, issue: null });
    expect(parseMoney("   ", en)).toEqual({ minor: null, issue: null });
    expect(parseMoney(".", en)).toEqual({ minor: null, issue: null });
    expect(parseMoney("-", { ...en, allowNegative: true })).toEqual({
      minor: null,
      issue: null,
    });
  });

  it("rejects junk", () => {
    expect(parseMoney("1e3", en).issue).toBe("malformed");
    expect(parseMoney("12abc", en).issue).toBe("malformed");
    expect(parseMoney("1.2.3", en).issue).toBe("malformed");
  });

  it("flags extra decimals instead of rounding", () => {
    expect(parseMoney("12.345", en)).toEqual({
      minor: null,
      issue: "too-many-decimals",
    });
    expect(parseMoney("12.500", en).minor).toBe(1250);
    expect(parseMoney("12.5", { locale: "en-US", exponent: 0 }).issue).toBe(
      "too-many-decimals",
    );
  });

  it("avoids float errors", () => {
    expect(parseMoney("1.005", { locale: "en-US", exponent: 3 }).minor).toBe(
      1005,
    );
    expect(parseMoney("0.29", en).minor).toBe(29);
    expect(parseMoney("19.99", en).minor).toBe(1999);
  });

  it("handles negatives", () => {
    expect(parseMoney("-5", en).issue).toBe("negative");
    expect(parseMoney("-5", { ...en, allowNegative: true }).minor).toBe(-500);
    expect(parseMoney("−5", { ...en, allowNegative: true }).minor).toBe(-500);
    expect(
      Object.is(parseMoney("-0", { ...en, allowNegative: true }).minor, 0),
    ).toBe(true);
  });

  it("rejects numbers beyond the safe range", () => {
    expect(parseMoney("999999999999999999", en).issue).toBe("too-large");
  });
});

describe("formatMoney", () => {
  it("pads and groups", () => {
    expect(formatMoney(123450, { currency: "USD", locale: "en-US" })).toBe(
      "1,234.50",
    );
    expect(
      formatMoney(123450, { currency: "USD", locale: "en-US", group: false }),
    ).toBe("1234.50");
  });

  it("respects the exponent and locale", () => {
    expect(formatMoney(1234, { currency: "JPY", locale: "en-US" })).toBe(
      "1,234",
    );
    expect(formatMoney(1234, { currency: "KWD", locale: "en-US" })).toBe(
      "1.234",
    );
    expect(formatMoney(123450, { currency: "EUR", locale: "de-DE" })).toBe(
      "1.234,50",
    );
  });

  it("never shows negative zero", () => {
    expect(formatMoney(-0, { currency: "USD", locale: "en-US" })).toBe("0.00");
  });

  it("round-trips with parseMoney", () => {
    for (const minor of [0, 1, 99, 100, 123456789]) {
      const text = formatMoney(minor, { currency: "USD", locale: "en-US" });
      expect(parseMoney(text, en).minor).toBe(minor);
    }
  });
});

describe("limits", () => {
  it("clamps", () => {
    expect(clampMinor(5, 10, 20)).toBe(10);
    expect(clampMinor(25, 10, 20)).toBe(20);
    expect(clampMinor(15)).toBe(15);
  });

  it("validates", () => {
    expect(validateMinor(5, { min: 10 })).toBe("below-min");
    expect(validateMinor(25, { max: 20 })).toBe("above-max");
    expect(validateMinor(10, { min: 10, max: 10 })).toBeNull();
  });
});

describe("suggestionChips", () => {
  const chips = [
    { id: "max", label: "Use max", value: 12000 },
    { id: "same", label: "Same", value: 12000 },
    { id: "tip", label: "Tip", value: 2450 },
    { id: "big", label: "Big", value: 99999 },
  ];

  it("dedupes and drops values outside the limits", () => {
    expect(suggestionChips(chips, { max: 12000 }).map((c) => c.id)).toEqual([
      "max",
      "tip",
    ]);
    expect(
      suggestionChips(chips, { min: 5000, max: 12000 }).map((c) => c.id),
    ).toEqual(["max"]);
  });
});

describe("symbolPlacement", () => {
  it("places the symbol by locale", () => {
    expect(symbolPlacement("USD", "en-US")).toEqual({
      symbol: "$",
      side: "prefix",
    });
    expect(symbolPlacement("EUR", "de-DE").side).toBe("suffix");
  });
});

describe("moneyIssueMessage", () => {
  it("has a message for every issue", () => {
    for (const issue of [
      "malformed",
      "too-many-decimals",
      "too-large",
      "below-min",
      "above-max",
      "negative",
    ] as const) {
      expect(moneyIssueMessage(issue, { exponent: 2 }).length).toBeGreaterThan(
        0,
      );
    }
  });

  it("names the limits and the decimals", () => {
    expect(moneyIssueMessage("above-max", { exponent: 2, max: "120.00" })).toBe(
      "Enter at most 120.00.",
    );
    expect(moneyIssueMessage("too-many-decimals", { exponent: 0 })).toBe(
      "Enter a whole amount, without decimals.",
    );
  });
});
