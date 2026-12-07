export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export function formatPercent(value: number): string {
  return `${Math.round(clampPercent(value))}%`;
}

export type ProgressTone = "default" | "info" | "success" | "warning" | "error";

export const TONE_CLASS: Record<ProgressTone, string | undefined> = {
  default: undefined,
  info: "bg-info/20 [&>*]:bg-info",
  success: "bg-success/20 [&>*]:bg-success",
  warning: "bg-warning/20 [&>*]:bg-warning",
  error: "bg-destructive/20 [&>*]:bg-destructive",
};

export const SWEEP_CLASS: Record<ProgressTone, string> = {
  default: "bg-primary",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-destructive",
};
