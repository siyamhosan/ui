export function currencyExponent(code: string): number {
  try {
    return (
      new Intl.NumberFormat("en", {
        style: "currency",
        currency: code,
      }).resolvedOptions().maximumFractionDigits ?? 2
    );
  } catch {
    return 2;
  }
}

export function isSupportedCurrency(code: string): boolean {
  try {
    new Intl.NumberFormat("en", { style: "currency", currency: code });
    return true;
  } catch {
    return false;
  }
}

/** Sums minor-unit values and throws when a partial sum leaves the safe integer range. */
export function sumMinor(values: readonly number[]): number {
  let total = 0;
  for (const v of values) {
    if (!Number.isSafeInteger(v)) throw new RangeError("Not a safe integer.");
    total += v;
    if (!Number.isSafeInteger(total)) throw new RangeError("Sum overflow.");
  }
  return total;
}

export type MoneyFormatOptions = {
  currency: string;
  locale?: string;
  notation?: "standard" | "compact";
  showSymbol?: boolean;
  showCode?: boolean;
  accounting?: boolean;
};

/** Formats the magnitude of a minor-unit value; the caller adds any sign. */
export function formatMinorAbs(
  minor: number,
  options: MoneyFormatOptions,
): string {
  const exponent = currencyExponent(options.currency);
  const major = Math.abs(minor) / 10 ** exponent;
  // Below a thousand compact notation would round away cents, so it stays standard.
  const compact = options.notation === "compact" && major >= 1000;
  const shared: Intl.NumberFormatOptions = compact
    ? { notation: "compact", maximumFractionDigits: 1 }
    : {
        minimumFractionDigits: exponent,
        maximumFractionDigits: exponent,
      };
  if (options.showSymbol === false) {
    return new Intl.NumberFormat(options.locale, shared).format(major);
  }
  try {
    return new Intl.NumberFormat(options.locale, {
      ...shared,
      style: "currency",
      currency: options.currency,
      currencyDisplay: options.showCode ? "code" : "symbol",
    }).format(major);
  } catch {
    return `${options.currency} ${new Intl.NumberFormat(options.locale, shared).format(major)}`;
  }
}
