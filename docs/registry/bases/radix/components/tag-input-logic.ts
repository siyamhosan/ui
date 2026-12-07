export type RejectReason = "duplicate" | "invalid" | "max";

export type Validate = (
  token: string,
  ctx: { index: number; all: string[] },
) => string | null;

export type AddOptions = {
  normalize?: (raw: string) => string;
  validate?: Validate;
  allowInvalid?: boolean;
  max?: number;
  maxLength?: number;
  allowDuplicates?: boolean;
  caseSensitiveDuplicates?: boolean;
};

export type AddResult = {
  next: string[];
  added: string[];
  rejected: { token: string; reason: RejectReason; message?: string }[];
  invalid: { token: string; reason: string }[];
};

export const DEFAULT_DELIMITERS = [",", ";", "\n", "\t"];

export function tokenize(
  text: string,
  delimiters: readonly string[] = DEFAULT_DELIMITERS,
  { splitOnSpace = false }: { splitOnSpace?: boolean } = {},
): { tokens: string[]; partial: string } {
  const seps = new Set(delimiters);
  if (splitOnSpace) seps.add(" ");
  const parts: string[] = [];
  let current = "";
  let quoted = false;
  let hadQuote = false;
  const flush = () => {
    const token = hadQuote ? current : current.trim();
    if (token) parts.push(token);
    current = "";
    hadQuote = false;
  };
  const input = text.replace(/\r\n?/g, "\n");
  for (const ch of input) {
    if (ch === '"') {
      if (quoted) quoted = false;
      else if (current.trim() === "") {
        quoted = true;
        hadQuote = true;
        current = "";
      } else current += ch;
      continue;
    }
    if (!quoted && seps.has(ch)) {
      flush();
      continue;
    }
    current += ch;
  }
  const partial = quoted ? `"${current}` : hadQuote ? current : current.trim();
  return { tokens: parts, partial: text.endsWith("\n") ? "" : partial };
}

const keyOf = (token: string, caseSensitive?: boolean) =>
  caseSensitive ? token : token.toLowerCase();

export function findDuplicate(
  list: readonly string[],
  token: string,
  caseSensitive?: boolean,
  skip = -1,
): number {
  const key = keyOf(token, caseSensitive);
  return list.findIndex(
    (t, i) => i !== skip && keyOf(t, caseSensitive) === key,
  );
}

export function addTokens(
  current: readonly string[],
  raw: readonly string[],
  opts: AddOptions = {},
): AddResult {
  const {
    normalize = (s: string) => s.trim(),
    validate,
    allowInvalid = true,
    max,
    maxLength,
    allowDuplicates = false,
    caseSensitiveDuplicates = false,
  } = opts;
  const next = [...current];
  const result: AddResult = { next, added: [], rejected: [], invalid: [] };
  for (const item of raw) {
    const token = normalize(item);
    if (!token) continue;
    if (max !== undefined && next.length >= max) {
      result.rejected.push({ token, reason: "max" });
      continue;
    }
    if (
      !allowDuplicates &&
      findDuplicate(next, token, caseSensitiveDuplicates) !== -1
    ) {
      result.rejected.push({ token, reason: "duplicate" });
      continue;
    }
    const message =
      maxLength !== undefined && token.length > maxLength
        ? `Too long (${maxLength} characters at most)`
        : (validate?.(token, { index: next.length, all: [...next, token] }) ??
          null);
    if (message) {
      if (!allowInvalid) {
        result.rejected.push({ token, reason: "invalid", message });
        continue;
      }
      result.invalid.push({ token, reason: message });
    }
    next.push(token);
    result.added.push(token);
  }
  return result;
}

export function removeAt<T>(list: readonly T[], index: number): T[] {
  return list.filter((_, i) => i !== index);
}

export function invalidReasons(
  list: readonly string[],
  opts: Pick<AddOptions, "validate" | "maxLength">,
): (string | null)[] {
  return list.map((token, index) =>
    opts.maxLength !== undefined && token.length > opts.maxLength
      ? `Too long (${opts.maxLength} characters at most)`
      : (opts.validate?.(token, { index, all: [...list] }) ?? null),
  );
}

export function moveFocus(
  index: number | "input",
  key: string,
  length: number,
): number | "input" {
  if (length === 0) return "input";
  if (key === "Home") return 0;
  if (key === "End") return "input";
  if (index === "input") return key === "ArrowLeft" ? length - 1 : "input";
  if (key === "ArrowLeft") return Math.max(0, index - 1);
  if (key === "ArrowRight") return index + 1 >= length ? "input" : index + 1;
  return index;
}

export function editToken(
  list: readonly string[],
  index: number,
  raw: string,
  opts: AddOptions = {},
): { next: string[]; error: RejectReason | null } {
  const { normalize = (s: string) => s.trim(), caseSensitiveDuplicates } = opts;
  const token = normalize(raw);
  if (!token) return { next: removeAt(list, index), error: null };
  if (
    !opts.allowDuplicates &&
    findDuplicate(list, token, caseSensitiveDuplicates, index) !== -1
  )
    return { next: [...list], error: "duplicate" };
  const next = [...list];
  next[index] = token;
  return { next, error: null };
}

const plural = (n: number, one: string, many = one) => (n === 1 ? one : many);

export function summarize(result: AddResult): string {
  const count = (reason: RejectReason) =>
    result.rejected.filter((r) => r.reason === reason).length;
  const parts: string[] = [];
  if (result.added.length) parts.push(`${result.added.length} added`);
  const dupes = count("duplicate");
  if (dupes) parts.push(`${dupes} ${plural(dupes, "duplicate")} skipped`);
  const over = count("max");
  if (over) parts.push(`${over} over the limit skipped`);
  const bad = result.invalid.length + count("invalid");
  if (bad) parts.push(`${bad} invalid`);
  return parts.length ? parts.join(", ") : "Nothing added";
}

export function isEmail(token: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(token) ? null : "not an email";
}

export function isInteger({ min, max }: { min?: number; max?: number } = {}) {
  return (token: string): string | null => {
    if (!/^-?\d+$/.test(token)) return "not a whole number";
    const n = Number(token);
    if (min !== undefined && n < min) return `below ${min}`;
    if (max !== undefined && n > max) return `above ${max}`;
    return null;
  };
}

export function matches(regex: RegExp, message: string) {
  return (token: string): string | null => (regex.test(token) ? null : message);
}
