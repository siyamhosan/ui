export type JobCounts = {
  total: number;
  succeeded: number;
  failed?: number;
  cancelled?: number;
};

export type JobSegments = {
  total: number;
  succeeded: number;
  failed: number;
  cancelled: number;
  remaining: number;
  processed: number;
  /** 0-100, rounded to one decimal, per segment. */
  pct: {
    succeeded: number;
    failed: number;
    cancelled: number;
    remaining: number;
  };
  /** Whole percent processed (succeeded + failed + cancelled). */
  donePct: number;
};

const n = (v: number | undefined) =>
  v !== undefined && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
const r1 = (v: number) => Math.round(v * 10) / 10;

export function jobSegments(c: JobCounts): JobSegments {
  const total = n(c.total);
  let succeeded = n(c.succeeded);
  let failed = n(c.failed);
  let cancelled = n(c.cancelled);
  // Trim overflow from cancelled, then failed, then succeeded.
  let over = succeeded + failed + cancelled - total;
  for (const k of ["cancelled", "failed", "succeeded"] as const) {
    if (over <= 0) break;
    const cut = Math.min(
      over,
      k === "succeeded" ? succeeded : k === "failed" ? failed : cancelled,
    );
    if (k === "succeeded") succeeded -= cut;
    else if (k === "failed") failed -= cut;
    else cancelled -= cut;
    over -= cut;
  }
  const processed = succeeded + failed + cancelled;
  const remaining = total - processed;
  const p = (v: number) => (total === 0 ? 0 : r1((v / total) * 100));
  return {
    total,
    succeeded,
    failed,
    cancelled,
    remaining,
    processed,
    pct: {
      succeeded: p(succeeded),
      failed: p(failed),
      cancelled: p(cancelled),
      remaining: p(remaining),
    },
    donePct: total === 0 ? 0 : Math.round((processed / total) * 100),
  };
}

export type JobState =
  | "queued"
  | "running"
  | "paused"
  | "completed"
  | "completed-with-failures"
  | "failed"
  | "cancelled";

export type JobHint = "running" | "paused" | "failed" | "cancelled";

export function jobState(s: JobSegments, hint?: JobHint): JobState {
  if (hint === "failed" || hint === "cancelled") return hint;
  if (s.remaining > 0) {
    if (hint === "paused") return "paused";
    if (s.processed === 0 && hint !== "running") return "queued";
    return "running";
  }
  if (s.total > 0 && s.cancelled === s.total) return "cancelled";
  return s.failed > 0 ? "completed-with-failures" : "completed";
}

export function etaText(remaining: number, perMinute?: number): string | null {
  if (!perMinute || perMinute <= 0 || remaining <= 0) return null;
  const mins = remaining / perMinute;
  if (mins < 1) return "less than a minute left";
  if (mins < 90) return `about ${Math.round(mins)} min left`;
  return `about ${Math.round(mins / 60)} h left`;
}
