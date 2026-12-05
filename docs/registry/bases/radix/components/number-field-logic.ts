// `onChange` always reflects the text: a complete number commits as that number, and an empty or incomplete text ("-", ".", "1e") commits `null`.
// A trailing dot ("1.") commits 1 and keeps its text while typing.
export type ParsedNumber =
  | { kind: "empty"; value: null }
  | { kind: "partial"; value: null }
  | { kind: "number"; value: number };

const PARTIAL = /^[+-]?\.?$/;
const INTEGER_TEXT = /^[+-]?\d+(\.\d*)?$/;

export function parseNumberText(raw: string, integer?: boolean): ParsedNumber {
  const text = raw.trim();
  if (text === "") return { kind: "empty", value: null };
  if (PARTIAL.test(text)) return { kind: "partial", value: null };
  // parseInt("12abc") is 12: junk after the digits must not commit a number.
  const n = integer
    ? INTEGER_TEXT.test(text)
      ? Math.trunc(Number(text))
      : Number.NaN
    : Number(text);
  if (Number.isFinite(n)) return { kind: "number", value: n };
  return { kind: "partial", value: null };
}

export function clampNumber(n: number, min?: number, max?: number) {
  let out = n;
  if (min !== undefined) out = Math.max(min, out);
  if (max !== undefined) out = Math.min(max, out);
  return out;
}
