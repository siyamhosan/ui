import { currencyExponent } from "@/registry/bases/radix/lib/money-core";

export { currencyExponent };

export type MoneyIssue =
  | "malformed"
  | "too-many-decimals"
  | "too-large"
  | "below-min"
  | "above-max"
  | "negative";

export type ParsedMoney = { minor: number | null; issue: MoneyIssue | null };

export type ParseMoneyOptions = {
  locale?: string;
  exponent: number;
  allowNegative?: boolean;
};

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const EXTENDED_INDIC = "۰۱۲۳۴۵۶۷۸۹";

function asciiDigits(text: string): string {
  let out = "";
  for (const ch of text) {
    const a = ARABIC_INDIC.indexOf(ch);
    const b = EXTENDED_INDIC.indexOf(ch);
    out += a >= 0 ? String(a) : b >= 0 ? String(b) : ch;
  }
  return out;
}

export function detectDecimalSeparator(locale?: string): string {
  try {
    const part = new Intl.NumberFormat(locale)
      .formatToParts(1.1)
      .find((p) => p.type === "decimal");
    return part?.value ?? ".";
  } catch {
    return ".";
  }
}

export function parseMoney(
  text: string,
  { locale, exponent, allowNegative = false }: ParseMoneyOptions,
): ParsedMoney {
  const decimal = detectDecimalSeparator(locale);
  let t = asciiDigits(text).replace(/[\p{Sc}\s  ]/gu, "");
  if (t === "") return { minor: null, issue: null };

  let negative = false;
  if (t.startsWith("-") || t.startsWith("−")) {
    negative = true;
    t = t.slice(1);
  }
  if (negative && !allowNegative) return { minor: null, issue: "negative" };

  // Anything that is not a digit or a separator is junk, including "e" in "1e3".
  if (/[^\d.,'’٫٬·]/u.test(t)) {
    return { minor: null, issue: "malformed" };
  }
  const groupless = Array.from(t)
    .map((ch) => (ch === decimal ? "." : /\d/.test(ch) ? ch : ""))
    .join("");
  const dots = groupless.split(".").length - 1;
  if (dots > 1) return { minor: null, issue: "malformed" };
  if (groupless === "" || groupless === ".")
    return { minor: null, issue: null };

  const [int = "", frac = ""] = groupless.split(".");
  if (frac.length > exponent) {
    if (/[^0]/.test(frac.slice(exponent))) {
      return { minor: null, issue: "too-many-decimals" };
    }
  }
  const digits = `${int || "0"}${frac.slice(0, exponent).padEnd(exponent, "0")}`;
  const minor = Number(digits.replace(/^0+(?=\d)/, ""));
  if (!Number.isSafeInteger(minor)) return { minor: null, issue: "too-large" };
  return { minor: negative && minor !== 0 ? -minor : minor, issue: null };
}

export type FormatMoneyOptions = {
  currency: string;
  locale?: string;
  /** Group thousands; off while typing. */
  group?: boolean;
};

/** Number text without a currency symbol, padded to the currency's decimals. */
export function formatMoney(
  minor: number,
  { currency, locale, group = true }: FormatMoneyOptions,
): string {
  const exponent = currencyExponent(currency);
  const value = minor === 0 ? 0 : minor / 10 ** exponent;
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
    useGrouping: group,
  }).format(value);
}

export function clampMinor(minor: number, min?: number, max?: number): number {
  let out = minor;
  if (min !== undefined) out = Math.max(min, out);
  if (max !== undefined) out = Math.min(max, out);
  return out;
}

export function validateMinor(
  minor: number,
  { min, max }: { min?: number; max?: number },
): MoneyIssue | null {
  if (min !== undefined && minor < min) return "below-min";
  if (max !== undefined && minor > max) return "above-max";
  return null;
}

export type MoneyShortcut = { id: string; label: string; value: number };

/** Drops shortcuts outside the limits and repeats of an earlier value. */
export function suggestionChips(
  shortcuts: readonly MoneyShortcut[],
  { min, max }: { min?: number; max?: number } = {},
): MoneyShortcut[] {
  const seen = new Set<number>();
  return shortcuts.filter((s) => {
    if (validateMinor(s.value, { min, max }) !== null) return false;
    if (seen.has(s.value)) return false;
    seen.add(s.value);
    return true;
  });
}

export function symbolPlacement(
  currency: string,
  locale?: string,
): { symbol: string; side: "prefix" | "suffix" } {
  try {
    const parts = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).formatToParts(1);
    const at = parts.findIndex((p) => p.type === "currency");
    const integer = parts.findIndex((p) => p.type === "integer");
    return {
      symbol: parts[at]?.value ?? currency,
      side: at > integer ? "suffix" : "prefix",
    };
  } catch {
    return { symbol: currency, side: "prefix" };
  }
}

export function currencyName(currency: string, locale?: string): string {
  try {
    return (
      new Intl.DisplayNames(locale, { type: "currency" }).of(currency) ??
      currency
    );
  } catch {
    return currency;
  }
}

export function moneyIssueMessage(
  issue: MoneyIssue,
  { exponent, min, max }: { exponent: number; min?: string; max?: string },
): string {
  switch (issue) {
    case "malformed":
      return "Enter an amount using digits only.";
    case "too-many-decimals":
      return exponent === 0
        ? "Enter a whole amount, without decimals."
        : `Use at most ${exponent} decimal places.`;
    case "too-large":
      return "That amount is too large.";
    case "negative":
      return "Enter an amount of zero or more.";
    case "below-min":
      return min ? `Enter at least ${min}.` : "That amount is too small.";
    case "above-max":
      return max ? `Enter at most ${max}.` : "That amount is too large.";
  }
}
