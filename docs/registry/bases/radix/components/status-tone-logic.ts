export type StatusTone = "success" | "warning" | "error" | "info" | "neutral";

export interface StatusRegistry<D extends string = string> {
  readonly map: Readonly<Record<D, Readonly<Record<string, StatusTone>>>>;
  tone(domain: D, status: string): StatusTone;
}

export function createStatusRegistry<
  const M extends Record<string, Record<string, StatusTone>>,
>(map: M): StatusRegistry<Extract<keyof M, string>> {
  return {
    map,
    tone(domain, status) {
      return map[domain]?.[status] ?? "neutral";
    },
  };
}

export const genericStatusRegistry = createStatusRegistry({
  generic: {
    active: "success",
    inactive: "neutral",
    enabled: "success",
    disabled: "neutral",
    pending: "warning",
    in_progress: "info",
    success: "success",
    completed: "success",
    approved: "success",
    confirmed: "success",
    rejected: "error",
    cancelled: "neutral",
    canceled: "neutral",
    failed: "error",
    error: "error",
    warning: "warning",
    draft: "neutral",
    archived: "neutral",
  },
});

export function statusLabel(status: string): string {
  const text = status.replace(/[_-]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
