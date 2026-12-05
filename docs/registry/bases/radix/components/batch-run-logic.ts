export type BatchOutcome<Result> =
  | { ok: true; result: Result }
  | { ok: false; error: string };

export type BatchEntry<Row, Result> = {
  row: Row;
  index: number;
} & BatchOutcome<Result>;

function messageOf(err: unknown): string {
  return err instanceof Error && err.message ? err.message : "Failed.";
}

export async function runBatch<Row, Result>(
  rows: readonly Row[],
  run: (
    row: Row,
    index: number,
    signal?: AbortSignal,
  ) => Promise<Result> | Result,
  options: {
    /** Original index of each row (a retry runs a subset of the rows). */
    indices?: readonly number[];
    signal?: AbortSignal;
    shouldStop?: () => boolean;
    onEntry?: (entry: BatchEntry<Row, Result>) => void;
  } = {},
): Promise<BatchEntry<Row, Result>[]> {
  const out: BatchEntry<Row, Result>[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (options.shouldStop?.()) break;
    const index = options.indices?.[i] ?? i;
    const row = rows[i] as Row;
    let entry: BatchEntry<Row, Result>;
    try {
      entry = {
        row,
        index,
        ok: true,
        result: await run(row, index, options.signal),
      };
    } catch (error) {
      entry = { row, index, ok: false, error: messageOf(error) };
    }
    out.push(entry);
    options.onEntry?.(entry);
  }
  return out;
}

export function failedEntries<Row, Result>(
  entries: readonly BatchEntry<Row, Result>[],
): Extract<BatchEntry<Row, Result>, { ok: false }>[] {
  return entries.filter(
    (e): e is Extract<BatchEntry<Row, Result>, { ok: false }> => !e.ok,
  );
}

function cell(value: string): string {
  return value.replace(/[\t\r\n]+/g, " ");
}

export function batchTsv<Row, Result>(
  entries: readonly BatchEntry<Row, Result>[],
  format: {
    header?: readonly string[];
    cells(
      row: Row,
      result: Result | null,
      error: string | null,
    ): readonly string[];
  },
): string {
  const lines = entries.map((e) =>
    format
      .cells(e.row, e.ok ? e.result : null, e.ok ? null : e.error)
      .map(cell)
      .join("\t"),
  );
  if (format.header) lines.unshift(format.header.map(cell).join("\t"));
  return lines.join("\n");
}

export function batchSummary(done: number, total: number, failed: number) {
  const tail = failed > 0 ? `, ${failed} failed` : "";
  return `${done} of ${total} done${tail}`;
}

export function parseRows<Row>(
  parse: (text: string) => readonly Row[],
  text: string,
): { ok: true; rows: readonly Row[] } | { ok: false; error: string } {
  try {
    const rows = parse(text);
    if (rows.length === 0) return { ok: false, error: "Add at least one row." };
    return { ok: true, rows };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error && error.message
          ? error.message
          : "Could not read the rows.",
    };
  }
}

export function mergeEntries<Row, Result>(
  previous: readonly BatchEntry<Row, Result>[],
  retried: readonly BatchEntry<Row, Result>[],
): BatchEntry<Row, Result>[] {
  const byIndex = new Map(previous.map((e) => [e.index, e]));
  for (const e of retried) byIndex.set(e.index, e);
  return [...byIndex.values()].sort((a, b) => a.index - b.index);
}

export function batchStatus(p: {
  done: number;
  total: number;
  failed: number;
  running?: boolean;
  cancelled?: boolean;
}): string {
  if (p.total === 0) return "";
  const line = batchSummary(p.done, p.total, p.failed);
  if (p.running) return `Processing: ${line}`;
  if (p.cancelled) return `Stopped: ${line}`;
  return line;
}
