import type { MapColumn } from "@/registry/bases/radix/components/column-mapper-logic";
import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type MatchKind =
  | "ignored"
  | "attention"
  | "duplicate"
  | "auto"
  | "chosen"
  | "repeat"
  | "skipped";

export function columnMatchState(
  column: Pick<
    MapColumn,
    "target" | "autoMatched" | "repeatOf" | "attention" | "ignored"
  >,
  duplicates: Readonly<Record<string, readonly string[]>>,
  autoLabel = "Name match",
): { kind: MatchKind; label: string; tone: StatusTone } {
  if (column.ignored)
    return { kind: "ignored", label: "Ignored", tone: "neutral" };
  if (column.attention)
    return { kind: "attention", label: column.attention, tone: "warning" };
  if (column.target && duplicates[column.target])
    return { kind: "duplicate", label: "Matched twice", tone: "error" };
  if (column.target && column.autoMatched)
    return { kind: "auto", label: autoLabel, tone: "success" };
  if (column.target)
    return { kind: "chosen", label: "Your choice", tone: "info" };
  if (column.repeatOf)
    return { kind: "repeat", label: "Repeats", tone: "info" };
  return { kind: "skipped", label: "Not imported", tone: "neutral" };
}

export function rowTone(kind: MatchKind): StatusTone | null {
  switch (kind) {
    case "auto":
    case "chosen":
      return "success";
    case "repeat":
      return "info";
    case "attention":
      return "warning";
    case "duplicate":
      return "error";
    case "skipped":
    case "ignored":
      return null;
  }
}
