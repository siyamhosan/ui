import { describe, expect, it } from "vitest";

import {
  amountTone,
  formatAmount,
  formatRange,
} from "@/registry/bases/radix/components/amount-logic";
import {
  currencyExponent,
  sumMinor,
} from "@/registry/bases/radix/lib/money-core";

describe("currencyExponent", () => {
  it("reads the decimals of each currency", () => {
    expect(currencyExponent("USD")).toBe(2);
    expect(currencyExponent("JPY")).toBe(0);
    expect(currencyExponent("KWD")).toBe(3);
  });

  it("falls back to 2 for a bad code", () => {
    expect(currencyExponent("US")).toBe(2);
  });
});

describe("formatAmount", () => {
  const usd = { currency: "USD", locale: "en-US" };

  it("formats plain amounts by exponent", () => {
    expect(formatAmount(1234, usd).text).toBe("$12.34");
    expect(formatAmount(1234, { currency: "JPY", locale: "en-US" }).text).toBe(
      "¥1,234",
    );
    expect(formatAmount(1234, { currency: "KWD", locale: "en-US" }).text).toBe(
      "KWD 1.234",
    );
  });

  it("handles values above 2^31", () => {
    expect(formatAmount(10_000_000_000, usd).text).toBe("$100,000,000.00");
  });

  it("never shows negative zero", () => {
    const f = formatAmount(-0, { ...usd, display: "signed" });
    expect(f.text).toBe("$0.00");
    expect(f.sign).toBe("zero");
  });

  it("shows a sign for positive values only when signed", () => {
    expect(formatAmount(500, usd).text).toBe("$5.00");
    expect(formatAmount(500, { ...usd, display: "signed" }).text).toBe(
      "+$5.00",
    );
    expect(formatAmount(-500, { ...usd, display: "signed" }).text).toBe(
      "−$5.00",
    );
  });

  it("writes the sign in words for screen readers", () => {
    expect(formatAmount(-500, usd).srText).toBe("minus $5.00");
    expect(formatAmount(500, { ...usd, display: "signed" }).srText).toBe(
      "plus $5.00",
    );
  });

  it("wraps negatives in parentheses for accounting", () => {
    expect(formatAmount(-1200, { ...usd, display: "accounting" }).text).toBe(
      "($12.00)",
    );
  });

  it("formats compact notation from minor units", () => {
    expect(formatAmount(999, { ...usd, notation: "compact" }).text).toBe(
      "$9.99",
    );
    expect(formatAmount(123456, { ...usd, notation: "compact" }).text).toBe(
      "$1.2K",
    );
    expect(formatAmount(123456, { ...usd, notation: "compact" }).srText).toBe(
      "$1,234.56",
    );
  });

  it("can drop the symbol or show the code", () => {
    expect(formatAmount(1234, { ...usd, showSymbol: false }).text).toBe(
      "12.34",
    );
    expect(formatAmount(1234, { ...usd, showCode: true }).text).toContain(
      "USD",
    );
  });

  it("follows the locale", () => {
    expect(
      formatAmount(123456, { currency: "EUR", locale: "de-DE" }).text,
    ).toBe("1.234,56 €");
  });

  it("falls back to the code for an unsupported currency", () => {
    expect(formatAmount(1234, { currency: "US", locale: "en-US" }).text).toBe(
      "US 12.34",
    );
  });
});

describe("amountTone", () => {
  it("colours by sign", () => {
    expect(amountTone("positive")).toBe("positive");
    expect(amountTone("negative")).toBe("negative");
    expect(amountTone("zero")).toBe("muted");
  });

  it("inverts when lower is better", () => {
    expect(amountTone("negative", { invert: true })).toBe("positive");
    expect(amountTone("positive", { invert: true })).toBe("negative");
  });

  it("mutes uncounted amounts", () => {
    expect(amountTone("positive", { counted: false })).toBe("muted");
  });
});

describe("formatRange", () => {
  const o = { currency: "USD", locale: "en-US" };

  it("joins both ends with an en dash", () => {
    expect(formatRange(1000, 2500, o)?.text).toBe("$10.00 – $25.00");
    expect(formatRange(1000, 2500, o)?.srText).toBe("$10.00 to $25.00");
  });

  it("swaps a reversed range", () => {
    expect(formatRange(2500, 1000, o)?.text).toBe("$10.00 – $25.00");
  });

  it("collapses equal ends", () => {
    expect(formatRange(1000, 1000, o)?.text).toBe("$10.00");
  });

  it("handles one open end", () => {
    expect(formatRange(1000, null, o)?.text).toBe("from $10.00");
    expect(formatRange(null, 1000, o)?.text).toBe("up to $10.00");
  });

  it("returns null when both are empty", () => {
    expect(formatRange(null, null, o)).toBeNull();
  });
});

describe("sumMinor", () => {
  it("adds integers", () => {
    expect(sumMinor([100, 250, -50])).toBe(300);
    expect(sumMinor([])).toBe(0);
  });

  it("throws on overflow or non-integers", () => {
    expect(() => sumMinor([Number.MAX_SAFE_INTEGER, 1])).toThrow(RangeError);
    expect(() => sumMinor([1.5])).toThrow(RangeError);
  });
});
