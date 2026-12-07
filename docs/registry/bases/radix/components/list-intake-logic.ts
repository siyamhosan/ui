export type IntakeStatus = "valid" | "duplicate" | "invalid";

export type IntakeLine = {
  line: number;
  raw: string;
  value: string;
  status: IntakeStatus;
  reason?: string;
};

export type ParsedList = {
  lines: IntakeLine[];
  valid: string[];
  duplicates: IntakeLine[];
  invalid: IntakeLine[];
  truncated: boolean;
};

export type ParseOptions = {
  normalize?: (raw: string) => string;
  validate?: (value: string) => string | null;
  dedupe?: boolean;
  caseSensitive?: boolean;
  max?: number;
  delimiters?: readonly string[];
};

export function splitLines(
  text: string,
  { delimiters = [] }: { delimiters?: readonly string[] } = {},
): { line: number; raw: string }[] {
  const out: { line: number; raw: string }[] = [];
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const physical = source.split(/\r\n|\r|\n/);
  const splitter = delimiters.length
    ? new RegExp(
        `[${delimiters.map((d) => d.replace(/[\\\]^-]/g, "\\$&")).join("")}]`,
      )
    : null;
  physical.forEach((raw, i) => {
    for (const part of splitter ? raw.split(splitter) : [raw]) {
      if (part.trim() !== "") out.push({ line: i + 1, raw: part });
    }
  });
  return out;
}

export function parseList(text: string, opts: ParseOptions = {}): ParsedList {
  const {
    normalize = (s: string) => s.trim(),
    validate,
    dedupe = true,
    caseSensitive = false,
    max,
    delimiters,
  } = opts;
  const result: ParsedList = {
    lines: [],
    valid: [],
    duplicates: [],
    invalid: [],
    truncated: false,
  };
  const seen = new Map<string, number>();
  for (const { line, raw } of splitLines(text, { delimiters })) {
    const value = normalize(raw);
    const entry: IntakeLine = { line, raw, value, status: "valid" };
    const problem = value === "" ? "Empty value" : (validate?.(value) ?? null);
    if (problem) {
      entry.status = "invalid";
      entry.reason = problem;
    } else {
      const key = caseSensitive ? value : value.toLowerCase();
      const first = seen.get(key);
      if (dedupe && first !== undefined) {
        entry.status = "duplicate";
        entry.reason = `Same as line ${first}`;
      } else if (max !== undefined && result.valid.length >= max) {
        entry.status = "invalid";
        entry.reason = `Over the limit of ${max}`;
        result.truncated = true;
      } else {
        seen.set(key, line);
        result.valid.push(value);
      }
    }
    result.lines.push(entry);
    if (entry.status === "duplicate") result.duplicates.push(entry);
    else if (entry.status === "invalid") result.invalid.push(entry);
  }
  return result;
}

export function summaryText(result: ParsedList): string {
  if (result.lines.length === 0) return "Nothing to add yet.";
  const parts: string[] = [];
  const valid = result.valid.length;
  if (valid) parts.push(`${valid} valid`);
  const dupes = result.duplicates.length;
  if (dupes)
    parts.push(`${dupes} ${dupes === 1 ? "duplicate" : "duplicates"} removed`);
  const bad = result.invalid.length;
  if (bad) parts.push(`${bad} invalid`);
  return `${parts.join(", ")}.`;
}

export function confirmText(
  count: number,
  noun: { one: string; many: string } = { one: "line", many: "lines" },
): string {
  return `Add ${count} ${count === 1 ? noun.one : noun.many}`;
}

export function lineRange(text: string, line: number): [number, number] {
  let start = 0;
  let current = 1;
  const eol = /\r\n|\r|\n/g;
  let match = eol.exec(text);
  while (match && current < line) {
    start = match.index + match[0].length;
    current += 1;
    match = eol.exec(text);
  }
  if (current < line) return [text.length, text.length];
  const next = new RegExp(eol.source, "g");
  next.lastIndex = start;
  const end = next.exec(text);
  return [start, end ? end.index : text.length];
}

const encoder = new TextEncoder();

export function isTooLarge(
  input: string | { size: number },
  maxBytes: number | undefined,
): boolean {
  if (maxBytes === undefined) return false;
  const size =
    typeof input === "string" ? encoder.encode(input).length : input.size;
  return size > maxBytes;
}

export function trimLines(text: string): string {
  return text
    .replace(/^﻿/, "")
    .split(/\r\n|\r|\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");
}

export function sameParsed(a: ParsedList, b: ParsedList): boolean {
  return (
    a.truncated === b.truncated &&
    a.lines.length === b.lines.length &&
    a.lines.every((l, i) => {
      const o = b.lines[i];
      return (
        o !== undefined &&
        l.line === o.line &&
        l.value === o.value &&
        l.status === o.status &&
        l.reason === o.reason
      );
    })
  );
}
