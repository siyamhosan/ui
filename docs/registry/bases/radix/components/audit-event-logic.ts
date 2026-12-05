import type { ActiveFilter } from "@/registry/bases/radix/components/filter-bar";
import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type AuditSeverity = "info" | "warning" | "critical";

export type AuditEvent = {
  id: string;
  /** ISO timestamp. */
  at: string;
  actor: { id: string; name?: string; role?: string | null };
  /** Machine action, e.g. "registration.approved". */
  action: string;
  target: { type: string; id: string };
  reason?: string;
  severity: AuditSeverity;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
};

export const SEVERITY: Record<
  AuditSeverity,
  { label: string; tone: StatusTone }
> = {
  info: { label: "Info", tone: "neutral" },
  warning: { label: "Warning", tone: "warning" },
  critical: { label: "Critical", tone: "error" },
};

export const RANGES = [
  { value: "all", label: "All time", ms: 0 },
  { value: "1h", label: "Last hour", ms: 3_600_000 },
  { value: "24h", label: "Last 24 hours", ms: 86_400_000 },
  { value: "7d", label: "Last 7 days", ms: 7 * 86_400_000 },
] as const;

export type AuditRange = (typeof RANGES)[number]["value"];

export type AuditFilters = {
  query: string;
  action: string;
  severity: string;
  range: AuditRange;
};

export const NO_FILTERS: AuditFilters = {
  query: "",
  action: "",
  severity: "",
  range: "all",
};

export function actorLabel(actor: AuditEvent["actor"]): string {
  return actor.name ?? actor.id;
}

export function filterAuditEvents(
  events: readonly AuditEvent[],
  filters: AuditFilters,
  now: Date,
): AuditEvent[] {
  const q = filters.query.trim().toLowerCase();
  const span = RANGES.find((r) => r.value === filters.range)?.ms ?? 0;
  const since = span ? now.getTime() - span : -Infinity;
  return events.filter((e) => {
    if (filters.action && e.action !== filters.action) return false;
    if (filters.severity && e.severity !== filters.severity) return false;
    if (new Date(e.at).getTime() < since) return false;
    if (!q) return true;
    return [
      e.actor.id,
      e.actor.name,
      e.target.id,
      e.target.type,
      e.action,
      e.reason,
    ].some((v) => v?.toLowerCase().includes(q));
  });
}

export function actionOptions(
  events: readonly AuditEvent[],
  known: readonly string[] = [],
  selected = "",
) {
  return [
    ...new Set([
      ...known,
      ...events.map((e) => e.action),
      ...(selected ? [selected] : []),
    ]),
  ]
    .sort()
    .map((value) => ({ value, label: value }));
}

export function activeAuditFilters(filters: AuditFilters): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  if (filters.query.trim())
    out.push({ key: "query", label: "Search", value: filters.query.trim() });
  if (filters.action)
    out.push({ key: "action", label: "Action", value: filters.action });
  if (filters.severity)
    out.push({
      key: "severity",
      label: "Severity",
      value:
        SEVERITY[filters.severity as AuditSeverity]?.label ?? filters.severity,
    });
  if (filters.range !== "all")
    out.push({
      key: "range",
      label: "Range",
      value:
        RANGES.find((r) => r.value === filters.range)?.label ?? filters.range,
    });
  return out;
}

export function clearAuditFilter(
  filters: AuditFilters,
  key: string,
): AuditFilters {
  return { ...filters, [key]: NO_FILTERS[key as keyof AuditFilters] };
}
