export const REDACTED = "[redacted]";

export const SENSITIVE_KEY =
  /(?:^|_)(?:pass(?:word|wd|phrase)?|pwd|secret|tokens?|api_?key|private_?key|access_?key|signing_?key|authorization|cookies?|signature|sig|credentials?|pin|otp|session(?:_?id)?|ssn|jwt|bearer|cvv|cvc)(?:_|$)/;

/** A key test: a RegExp (tested on the raw key) or a function. */
export type KeyMatcher = RegExp | ((key: string) => boolean);

function normalizeKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .toLowerCase();
}

export function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEY.test(normalizeKey(key));
}

function matches(matcher: KeyMatcher, key: string): boolean {
  if (matcher === isSensitiveKey) return isSensitiveKey(key);
  if (typeof matcher === "function") return matcher(key);
  matcher.lastIndex = 0;
  return matcher.test(key);
}

export type Redaction = { value: unknown; count: number };

const HEADER_NAME_FIELDS = ["name", "key", "header"] as const;
const MAX_JSON_DEPTH = 4;

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export function redactString(
  input: string,
  matcher: KeyMatcher = isSensitiveKey,
  depth = 0,
): Redaction {
  let count = 0;
  let s = input;

  const embedded = redactEmbeddedJson(s, matcher, depth);
  s = embedded.value;
  count += embedded.count;

  s = s.replace(
    /(^|[?&;\s])([\w.%[\]-]{1,80})=([^&#\s"']*)/g,
    (m, pre: string, key: string, val: string) => {
      if (!val || val === REDACTED || !matches(matcher, safeDecode(key))) {
        return m;
      }
      count += 1;
      return `${pre}${key}=${REDACTED}`;
    },
  );
  s = s.replace(
    /(\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]*:)([^\s/@]+)(@)/gi,
    (m, a: string, pw: string, b: string) => {
      if (pw === REDACTED) return m;
      count += 1;
      return `${a}${REDACTED}${b}`;
    },
  );
  s = s.replace(/\b(Bearer\s+)([\w.~+/=-]+)/gi, (m, a: string, tok: string) => {
    if (tok === REDACTED || tok.startsWith("[")) return m;
    count += 1;
    return `${a}${REDACTED}`;
  });
  return { value: s, count };
}

function redactEmbeddedJson(
  s: string,
  matcher: KeyMatcher,
  depth: number,
): { value: string; count: number } {
  if (depth >= MAX_JSON_DEPTH) return { value: s, count: 0 };
  const open = s.search(/[{[]/);
  if (open < 0) return { value: s, count: 0 };
  const closer = s[open] === "{" ? "}" : "]";
  const close = s.lastIndexOf(closer);
  if (close <= open) return { value: s, count: 0 };
  const slice = s.slice(open, close + 1);
  let parsed: unknown;
  try {
    parsed = JSON.parse(slice);
  } catch {
    return { value: s, count: 0 };
  }
  if (!parsed || typeof parsed !== "object") return { value: s, count: 0 };
  const r = redactValue(parsed, matcher, depth + 1);
  if (r.count === 0) return { value: s, count: 0 };
  const text = JSON.stringify(r.value, null, slice.includes("\n") ? 2 : 0);
  return {
    value: s.slice(0, open) + text + s.slice(close + 1),
    count: r.count,
  };
}

export function redactValue(
  input: unknown,
  keyPattern: KeyMatcher = isSensitiveKey,
  depth = 0,
): Redaction {
  let count = 0;
  const hide = () => {
    count += 1;
    return REDACTED;
  };
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") {
      const r = redactString(v, keyPattern, depth);
      count += r.count;
      return r.value;
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      const rec = v as Record<string, unknown>;
      // Header-shaped: { name: "Authorization", value: "..." }.
      const nameField = HEADER_NAME_FIELDS.find(
        (f) => typeof rec[f] === "string",
      );
      const headerSensitive =
        nameField !== undefined &&
        "value" in rec &&
        matches(keyPattern, rec[nameField] as string);
      const out: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(rec)) {
        const hidden =
          val !== null &&
          val !== undefined &&
          (matches(keyPattern, k) || (headerSensitive && k === "value"));
        out[k] = hidden ? hide() : walk(val);
      }
      return out;
    }
    return v;
  };
  return { value: walk(input), count };
}

export function prettyJson(input: unknown): string {
  if (typeof input === "string") {
    try {
      return JSON.stringify(JSON.parse(input), null, 2);
    } catch {
      return input;
    }
  }
  try {
    return JSON.stringify(input, null, 2) ?? "";
  } catch {
    return String(input);
  }
}

export function headersText(
  headers: readonly { name: string; value: string }[],
  redact: boolean,
  keyPattern: KeyMatcher = isSensitiveKey,
): { text: string; count: number } {
  let count = 0;
  const text = headers
    .map((h) => {
      if (!redact) return `${h.name}: ${h.value}`;
      if (matches(keyPattern, h.name)) {
        count += 1;
        return `${h.name}: ${REDACTED}`;
      }
      const r = redactString(h.value, keyPattern);
      count += r.count;
      return `${h.name}: ${r.value}`;
    })
    .join("\n");
  return { text, count };
}
