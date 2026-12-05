import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type ExportStatus =
  | "queued"
  | "running"
  | "ready"
  | "failed"
  | "expired";

export const EXPORT_STATUS: Record<
  ExportStatus,
  { tone: StatusTone; label: string }
> = {
  queued: { tone: "neutral", label: "Queued" },
  running: { tone: "info", label: "Preparing" },
  ready: { tone: "success", label: "Ready" },
  failed: { tone: "error", label: "Failed" },
  expired: { tone: "neutral", label: "Expired" },
};

export function normalizeStatus(
  raw: string,
  alias: Readonly<Record<string, ExportStatus>> = {},
): ExportStatus {
  const mapped = alias[raw] ?? raw;
  return Object.hasOwn(EXPORT_STATUS, mapped)
    ? (mapped as ExportStatus)
    : "queued";
}

export function exportActions(
  status: ExportStatus,
  retryOn: readonly ExportStatus[] = ["failed", "expired"],
): {
  download: boolean;
  retry: boolean;
} {
  return { download: status === "ready", retry: retryOn.includes(status) };
}

export function effectiveStatus(
  status: ExportStatus,
  expiresAt: string | undefined,
  now: Date,
): ExportStatus {
  if (status === "ready" && expiresAt && new Date(expiresAt) <= now)
    return "expired";
  return status;
}
