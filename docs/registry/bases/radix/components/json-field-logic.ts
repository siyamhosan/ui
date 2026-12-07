export type JsonCheck =
  | { ok: true; value: unknown; empty: boolean }
  | { ok: false; message: string; line: number; column: number };

function locate(text: string, pos: number) {
  const before = text.slice(0, Math.max(0, pos));
  const lines = before.split("\n");
  return { line: lines.length, column: (lines.at(-1)?.length ?? 0) + 1 };
}

export function checkJson(text: string, required = false): JsonCheck {
  if (!text.trim()) {
    return required
      ? { ok: false, message: "Enter some JSON.", line: 1, column: 1 }
      : { ok: true, value: undefined, empty: true };
  }
  try {
    return { ok: true, value: JSON.parse(text), empty: false };
  } catch (error) {
    const raw = error instanceof Error ? error.message : "Invalid JSON";
    const m = /position (\d+)/.exec(raw) ?? /line (\d+) column (\d+)/.exec(raw);
    let line = 1;
    let column = 1;
    if (m && m.length === 2) ({ line, column } = locate(text, Number(m[1])));
    else if (m) {
      line = Number(m[1]);
      column = Number(m[2]);
    }
    return {
      ok: false,
      message: raw.replace(/ in JSON at position \d+.*/, ""),
      line,
      column,
    };
  }
}

function respace(text: string, indent: number): string {
  const pad = (depth: number) =>
    indent ? `\n${" ".repeat(indent * depth)}` : "";
  let out = "";
  let depth = 0;
  let i = 0;
  const skipWs = (from: number) => {
    let j = from;
    while (j < text.length && /\s/.test(text[j] as string)) j++;
    return j;
  };
  while (i < text.length) {
    const c = text[i] as string;
    if (/\s/.test(c)) {
      i++;
    } else if (c === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') j += text[j] === "\\" ? 2 : 1;
      out += text.slice(i, j + 1);
      i = j + 1;
    } else if (c === "{" || c === "[") {
      const next = skipWs(i + 1);
      const close = c === "{" ? "}" : "]";
      if (text[next] === close) {
        out += c + close;
        i = next + 1;
      } else {
        depth++;
        out += c + pad(depth);
        i++;
      }
    } else if (c === "}" || c === "]") {
      depth--;
      out += pad(depth) + c;
      i++;
    } else if (c === ",") {
      out += `,${pad(depth)}`;
      i++;
    } else if (c === ":") {
      out += indent ? ": " : ":";
      i++;
    } else {
      let j = i;
      while (j < text.length && !/[\s,:\]}]/.test(text[j] as string)) j++;
      out += text.slice(i, j);
      i = j;
    }
  }
  return out;
}

export function reformatJson(
  text: string,
  indent: number | 0 = 2,
): string | null {
  const c = checkJson(text);
  if (!c.ok || c.empty) return null;
  return respace(text, indent);
}

export function jsonErrorText(c: JsonCheck): string | null {
  return c.ok ? null : `Line ${c.line}, column ${c.column}: ${c.message}`;
}
