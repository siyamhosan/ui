import { formatMinorAbs } from "@/registry/bases/radix/lib/money-core";

export type DeltaKind = "percent" | "number" | "money";
export type DeltaDirection = "up" | "down" | "flat" | "none";
export type DeltaTone = "positive" | "negative" | "neutral";

const MINUS = "−";

export function deltaDirection(
  value: number | null | undefined,
  threshold = 0,
): DeltaDirection {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "none";
  }
  if (Math.abs(value) <= threshold || value === 0) return "flat";
  return value > 0 ? "up" : "down";
}

export function deltaTone(
  direction: DeltaDirection,
  invert = false,
): DeltaTone {
  if (direction === "up") return invert ? "negative" : "positive";
  if (direction === "down") return invert ? "positive" : "negative";
  return "neutral";
}

export type DeltaFormatOptions = {
  kind?: DeltaKind;
  precision?: number;
  locale?: string;
  /** ISO code for `kind: "money"`, where the value is in minor units. */
  currency?: string;
  neutralThreshold?: number;
};

export type ResolvedDelta = {
  direction: DeltaDirection;
  /** Visible text with its sign, e.g. "+12.3%". */
  text: string;
  /** The same without a sign, for sentences. */
  magnitude: string;
  isNew: boolean;
};

function round(value: number, precision: number): number {
  const factor = 10 ** precision;
  const r = Math.round(Math.abs(value) * factor) / factor;
  return value < 0 ? -r : r;
}

function magnitudeText(abs: number, o: DeltaFormatOptions): string {
  const kind = o.kind ?? "percent";
  if (kind === "money") {
    return formatMinorAbs(abs, {
      currency: o.currency ?? "USD",
      locale: o.locale,
    });
  }
  const precision = o.precision ?? (kind === "percent" ? 1 : 0);
  const n = new Intl.NumberFormat(o.locale, {
    maximumFractionDigits: precision,
  }).format(abs);
  return kind === "percent" ? `${n}%` : n;
}

export function resolveDelta(
  value: number | null | undefined,
  options: DeltaFormatOptions = {},
): ResolvedDelta {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return { direction: "none", text: "—", magnitude: "", isNew: false };
  }
  if (value === Number.POSITIVE_INFINITY) {
    return { direction: "up", text: "New", magnitude: "new", isNew: true };
  }
  const kind = options.kind ?? "percent";
  const precision = options.precision ?? (kind === "percent" ? 1 : 0);
  // Money is already in minor units, so it never rounds further.
  const rounded = kind === "money" ? value : round(value, precision);
  const direction = deltaDirection(rounded, options.neutralThreshold ?? 0);
  const magnitude = magnitudeText(Math.abs(rounded), options);
  const text =
    direction === "up"
      ? `+${magnitude}`
      : direction === "down"
        ? `${MINUS}${magnitude}`
        : magnitude;
  return { direction, text, magnitude, isNew: false };
}

export function formatDelta(
  value: number | null | undefined,
  options: DeltaFormatOptions = {},
): string {
  return resolveDelta(value, options).text;
}

export function deltaSentence({
  subject,
  direction,
  text,
  comparison,
  isNew,
}: {
  subject?: string;
  direction: DeltaDirection;
  /** Magnitude without a sign. */
  text: string;
  comparison?: string;
  isNew?: boolean;
}): string {
  const who = subject ?? "Change";
  const tail = comparison ? ` ${comparison}` : "";
  if (direction === "none") return `${who}: no data`;
  if (isNew) return `${who} is new${tail}`;
  if (direction === "flat") return `${who} unchanged${tail}`;
  return `${who} ${direction} ${text}${tail}`;
}

/** Percent change from `prev` to `next`; null when `prev` is 0, or Infinity when `infinite` is set and `next` is positive. */
export function percentChange(
  prev: number,
  next: number,
  options: { infinite?: boolean } = {},
): number | null {
  if (!Number.isFinite(prev) || !Number.isFinite(next)) return null;
  if (prev === 0) {
    return options.infinite && next > 0 ? Number.POSITIVE_INFINITY : null;
  }
  return ((next - prev) / Math.abs(prev)) * 100;
}
