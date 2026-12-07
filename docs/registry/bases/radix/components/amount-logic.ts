import {
  formatMinorAbs,
  type MoneyFormatOptions,
} from "@/registry/bases/radix/lib/money-core";

export {
  currencyExponent,
  sumMinor,
} from "@/registry/bases/radix/lib/money-core";

export type AmountSign = "positive" | "negative" | "zero";
export type AmountDisplay = "plain" | "signed" | "accounting";
export type AmountTone = "positive" | "negative" | "muted" | "none";

export const MINUS = "−";

export type FormatAmountOptions = MoneyFormatOptions & {
  display?: AmountDisplay;
};

export type FormattedAmount = {
  text: string;
  /** Always the full standard form with the sign in words, for assistive tech. */
  srText: string;
  sign: AmountSign;
};

export function amountSign(minor: number): AmountSign {
  if (minor > 0) return "positive";
  if (minor < 0) return "negative";
  return "zero";
}

export function formatAmount(
  minor: number,
  options: FormatAmountOptions,
): FormattedAmount {
  const sign = amountSign(minor);
  const display = options.display ?? "plain";
  const abs = formatMinorAbs(minor, options);
  const full = formatMinorAbs(minor, { ...options, notation: "standard" });
  let text = abs;
  if (sign === "negative") {
    text = display === "accounting" ? `(${abs})` : `${MINUS}${abs}`;
  } else if (sign === "positive" && display === "signed") {
    text = `+${abs}`;
  }
  const srText =
    sign === "negative"
      ? `minus ${full}`
      : sign === "positive" && display === "signed"
        ? `plus ${full}`
        : full;
  return { text, srText, sign };
}

export function amountTone(
  sign: AmountSign,
  options: { invert?: boolean; counted?: boolean } = {},
): AmountTone {
  if (options.counted === false || sign === "zero") return "muted";
  const good = options.invert ? sign === "negative" : sign === "positive";
  return good ? "positive" : "negative";
}

export type FormattedRange = { text: string; srText: string };

export function formatRange(
  min: number | null,
  max: number | null,
  options: MoneyFormatOptions,
): FormattedRange | null {
  if (min === null && max === null) return null;
  const one = (v: number) => formatAmount(v, options);
  if (min !== null && max !== null) {
    const [lo, hi] = min <= max ? [min, max] : [max, min];
    if (lo === hi) return { text: one(lo).text, srText: one(lo).srText };
    const a = one(lo);
    const b = one(hi);
    return {
      text: `${a.text} – ${b.text}`,
      srText: `${a.srText} to ${b.srText}`,
    };
  }
  const only = one((min ?? max) as number);
  return min === null
    ? { text: `up to ${only.text}`, srText: `up to ${only.srText}` }
    : { text: `from ${only.text}`, srText: `from ${only.srText}` };
}
