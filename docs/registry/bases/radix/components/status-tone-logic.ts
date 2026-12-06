export type StatusTone = "success" | "warning" | "error" | "info" | "neutral";

export function statusLabel(status: string): string {
  const text = status.replace(/[_-]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
