"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  type BatchEntry,
  batchStatus,
  batchTsv,
  failedEntries,
  mergeEntries,
  parseRows,
  runBatch,
} from "@/registry/bases/radix/components/batch-run-logic";
import { useCopyToClipboard } from "@/registry/bases/radix/components/copy-button";

export type {
  BatchEntry,
  BatchOutcome,
} from "@/registry/bases/radix/components/batch-run-logic";

/** Runs a pasted list of rows one call at a time, keeping failed rows and retrying only those. */
export function useBatchRun<Row, Result>({
  parse,
  run,
  onDone,
  format,
}: {
  parse(text: string): readonly Row[];
  run(row: Row, index: number, signal?: AbortSignal): Promise<Result> | Result;
  /** After the last row (or after cancel), with every outcome so far. */
  onDone?(entries: readonly BatchEntry<Row, Result>[]): void;
  /** Columns of the copied sheet. Without it `copyAll` copies nothing. */
  format?: {
    header?: readonly string[];
    cells(
      row: Row,
      result: Result | null,
      error: string | null,
    ): readonly string[];
  };
}) {
  const [rows, setRows] = useState<readonly Row[]>([]);
  const [results, setResults] = useState<readonly BatchEntry<Row, Result>[]>(
    [],
  );
  const [running, setRunning] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const copier = useCopyToClipboard();

  // Latest callbacks without restarting a run in flight.
  const latest = useRef({ parse, run, onDone, format });
  useEffect(() => {
    latest.current = { parse, run, onDone, format };
  });
  const busy = useRef(false);
  const stop = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const resultsRef = useRef<readonly BatchEntry<Row, Result>[]>([]);
  const rowsRef = useRef<readonly Row[]>([]);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      // Leaving the page cancels the request in flight, not only the rows still queued.
      controller.current?.abort();
    };
  }, []);

  const execute = useCallback(
    async (
      toRun: readonly Row[],
      indices: readonly number[] | undefined,
      base: readonly BatchEntry<Row, Result>[],
    ) => {
      busy.current = true;
      stop.current = false;
      controller.current = new AbortController();
      setCancelled(false);
      setRunning(true);
      const entries = await runBatch(
        toRun,
        (row, i, signal) => latest.current.run(row, i, signal),
        {
          indices,
          signal: controller.current.signal,
          shouldStop: () => stop.current || !alive.current,
          onEntry: (entry) => {
            if (!alive.current) return;
            setResults((prev) => mergeEntries(prev, [entry]));
          },
        },
      );
      busy.current = false;
      if (!alive.current) return;
      const merged = mergeEntries(base, entries);
      resultsRef.current = merged;
      setCancelled(stop.current);
      setRunning(false);
      latest.current.onDone?.(merged);
    },
    [],
  );

  const start = useCallback(
    async (text: string) => {
      if (busy.current) return;
      const parsed = parseRows(latest.current.parse, text);
      if (!parsed.ok) {
        setParseError(parsed.error);
        return;
      }
      setParseError(null);
      rowsRef.current = parsed.rows;
      resultsRef.current = [];
      setRows(parsed.rows);
      setResults([]);
      await execute(parsed.rows, undefined, []);
    },
    [execute],
  );

  /** Re-run only the rows that failed; successes are kept as they are. */
  const retryFailed = useCallback(async () => {
    if (busy.current) return;
    const failed = failedEntries(resultsRef.current);
    if (failed.length === 0) return;
    await execute(
      failed.map((f) => f.row),
      failed.map((f) => f.index),
      resultsRef.current,
    );
  }, [execute]);

  /** Stop after the row in flight. */
  const cancel = useCallback(() => {
    stop.current = true;
    controller.current?.abort();
  }, []);

  const reset = useCallback(() => {
    if (busy.current) return;
    rowsRef.current = [];
    resultsRef.current = [];
    setRows([]);
    setResults([]);
    setParseError(null);
    setCancelled(false);
  }, []);

  const failures = failedEntries(results);
  const status = batchStatus({
    done: results.length,
    total: rows.length,
    failed: failures.length,
    running,
    cancelled,
  });
  const tsv = format ? batchTsv(results, format) : "";
  const copyAll = useCallback(
    () => (tsv ? copier.copy(tsv) : Promise.resolve(false)),
    [tsv, copier.copy],
  );

  return {
    rows,
    results,
    running,
    /** Entries that failed, with their messages. */
    failures,
    /** How many rows have an outcome so far, of how many. */
    progress: { done: results.length, total: rows.length },
    /** Why the paste was rejected, if it was. */
    parseError,
    /** True when the last run was stopped before every row had an outcome. */
    cancelled,
    /** Polite live-region text: "Processing: 3 of 10 done". */
    status,
    start,
    retryFailed,
    cancel,
    reset,
    copyAll,
    /** The sheet text `copyAll` copies. */
    tsv,
    copyStatus: copier.status,
  };
}
