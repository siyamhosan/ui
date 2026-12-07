import { describe, expect, it } from "vitest";

import {
  batchSummary,
  batchTsv,
  failedEntries,
  runBatch,
} from "@/registry/bases/radix/components/batch-run-logic";

describe("runBatch", () => {
  it("runs rows one at a time, in order", async () => {
    const order: string[] = [];
    let active = 0;
    let maxActive = 0;
    await runBatch(["a", "b", "c"], async (row) => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise((r) => setTimeout(r, 2));
      order.push(row);
      active--;
    });
    expect(order).toEqual(["a", "b", "c"]);
    expect(maxActive).toBe(1);
  });

  it("continues past a failing row and records it (partial failure)", async () => {
    const entries = await runBatch([1, 2, 3], async (n) => {
      if (n === 2) throw new Error("duplicate username");
      return n * 10;
    });
    expect(entries.map((e) => e.ok)).toEqual([true, false, true]);
    const failed = failedEntries(entries);
    expect(failed).toHaveLength(1);
    expect(failed[0]).toMatchObject({ index: 1, error: "duplicate username" });
  });

  it("uses a fallback message for non-Error throws", async () => {
    const [e] = await runBatch([1], () => {
      throw "boom";
    });
    expect(e).toMatchObject({ ok: false, error: "Failed." });
  });

  it("stops early when asked and reports each row as it lands", async () => {
    let stop = false;
    const seen: number[] = [];
    const entries = await runBatch([1, 2, 3], (n) => n, {
      shouldStop: () => stop,
      onEntry: (e) => {
        seen.push(e.index);
        if (e.index === 0) stop = true;
      },
    });
    expect(entries).toHaveLength(1);
    expect(seen).toEqual([0]);
  });
});

describe("batchTsv", () => {
  const format = {
    header: ["Username", "Password"],
    cells: (
      row: { u: string },
      result: string | null,
      error: string | null,
    ) => [row.u, result ?? `FAILED: ${error}`],
  };
  it("writes a header and one line per row, failures included", async () => {
    const entries = await runBatch([{ u: "ann" }, { u: "bob" }], async (r) => {
      if (r.u === "bob") throw new Error("taken");
      return "pw1";
    });
    expect(batchTsv(entries, format)).toBe(
      "Username\tPassword\nann\tpw1\nbob\tFAILED: taken",
    );
  });
  it("flattens tabs and line breaks inside cells", async () => {
    const entries = await runBatch([{ u: "a\tb\nc" }], () => "x");
    expect(batchTsv(entries, format)).toBe("Username\tPassword\na b c\tx");
  });
  it("omits the header when none is given", async () => {
    const entries = await runBatch([{ u: "a" }], () => "x");
    expect(batchTsv(entries, { cells: format.cells })).toBe("a\tx");
  });
});

describe("batchSummary", () => {
  it("mentions failures only when there are some", () => {
    expect(batchSummary(4, 4, 0)).toBe("4 of 4 done");
    expect(batchSummary(3, 4, 1)).toBe("3 of 4 done, 1 failed");
  });
});

import {
  batchStatus,
  mergeEntries,
  parseRows,
} from "@/registry/bases/radix/components/batch-run-logic";

describe("parseRows", () => {
  const lines = (t: string) => t.split("\n").filter(Boolean);
  it("returns rows", () => {
    expect(parseRows(lines, "a\nb")).toEqual({ ok: true, rows: ["a", "b"] });
  });
  it("rejects empty input", () => {
    expect(parseRows(lines, "\n\n")).toEqual({
      ok: false,
      error: "Add at least one row.",
    });
  });
  it("uses the thrown message, or a fallback for non-Errors", () => {
    expect(
      parseRows(() => {
        throw new Error("line 3: bad");
      }, "x"),
    ).toEqual({ ok: false, error: "line 3: bad" });
    expect(
      parseRows(() => {
        throw "x";
      }, "x"),
    ).toEqual({ ok: false, error: "Could not read the rows." });
  });
});

describe("runBatch indices (retry)", () => {
  it("reports original indices and passes them to run", async () => {
    const seen: number[] = [];
    const out = await runBatch(
      ["b", "d"],
      (_r, i) => {
        seen.push(i);
      },
      { indices: [1, 3] },
    );
    expect(seen).toEqual([1, 3]);
    expect(out.map((e) => e.index)).toEqual([1, 3]);
  });
  it("passes the abort signal through", async () => {
    const ctl = new AbortController();
    let got: AbortSignal | undefined;
    await runBatch(
      [1],
      (_r, _i, s) => {
        got = s;
      },
      { signal: ctl.signal },
    );
    expect(got).toBe(ctl.signal);
  });
});

describe("mergeEntries", () => {
  it("replaces retried rows by index and keeps order", async () => {
    const first = await runBatch([1, 2, 3], (n) => {
      if (n === 2) throw new Error("x");
      return n;
    });
    const retry = await runBatch([2], (n) => n * 100, { indices: [1] });
    const merged = mergeEntries(first, retry);
    expect(merged.map((e) => e.ok)).toEqual([true, true, true]);
    expect(merged[1]).toMatchObject({ index: 1, result: 200 });
  });
});

describe("batchStatus", () => {
  it("covers idle, running, done, failed and cancelled", () => {
    expect(batchStatus({ done: 0, total: 0, failed: 0 })).toBe("");
    expect(batchStatus({ done: 3, total: 10, failed: 0, running: true })).toBe(
      "Processing: 3 of 10 done",
    );
    expect(batchStatus({ done: 4, total: 4, failed: 0 })).toBe("4 of 4 done");
    expect(batchStatus({ done: 4, total: 4, failed: 2 })).toBe(
      "4 of 4 done, 2 failed",
    );
    expect(
      batchStatus({ done: 3, total: 10, failed: 1, cancelled: true }),
    ).toBe("Stopped: 3 of 10 done, 1 failed");
  });
});
