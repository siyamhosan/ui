export function clampRating(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, value));
}

function snap(value: number, precision: number): number {
  return Number((Math.round(value / precision) * precision).toFixed(2));
}

// Each fill is 0..1 for one star, rounded to `precision`.
export function starFills(
  value: number,
  max: number,
  precision: 0.5 | 1 | 0.1 = 0.5,
): number[] {
  const v = snap(clampRating(value, max), precision);
  return Array.from({ length: max }, (_, i) =>
    Number(Math.min(1, Math.max(0, v - i)).toFixed(2)),
  );
}

export type RatingKey =
  | "ArrowRight"
  | "ArrowUp"
  | "ArrowLeft"
  | "ArrowDown"
  | "Home"
  | "End"
  | "Backspace"
  | "Delete";

// `value` 0 means no rating. Arrow keys are not mirrored here; the caller swaps them for RTL.
export function stepRating(
  value: number,
  key: string,
  max: number,
  step: 0.5 | 1 = 1,
  allowClear = false,
): number {
  const v = clampRating(value, max);
  switch (key) {
    case "ArrowRight":
    case "ArrowUp":
      return Math.min(max, v + step);
    case "ArrowLeft":
    case "ArrowDown":
      return Math.max(allowClear ? 0 : step, v - step);
    case "Home":
      return 1;
    case "End":
      return max;
    case "Backspace":
    case "Delete":
      return allowClear ? 0 : v;
    default:
      return v;
  }
}

export function ratingLabel(
  value: number | null,
  max: number,
  count?: number,
): string {
  if (value === null || !Number.isFinite(value) || value <= 0)
    return "Not rated";
  const base = `${formatAverage(clampRating(value, max))} out of ${max}`;
  if (count === undefined) return base;
  return `${base}, ${count.toLocaleString("en-US")} ${count === 1 ? "review" : "reviews"}`;
}

export function valueFromPointer(
  x: number,
  rect: { left: number; width: number },
  max: number,
  half = false,
  rtl = false,
): number {
  if (rect.width <= 0) return 0;
  const raw = (x - rect.left) / rect.width;
  const frac = Math.min(1, Math.max(0, rtl ? 1 - raw : raw));
  const units = frac * max * (half ? 2 : 1);
  const step = half ? 0.5 : 1;
  return Math.min(max, Math.max(step, Math.ceil(units) * step));
}

export function formatAverage(value: number): string {
  return String(Number(value.toFixed(1)));
}
