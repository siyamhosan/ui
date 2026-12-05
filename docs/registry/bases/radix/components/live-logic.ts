import type { StatusTone } from "@/registry/bases/radix/components/status-tone-logic";

export type LiveState = "live" | "idle" | "stale" | "error" | "offline";

export const LIVE_META: Record<
  LiveState,
  { tone: StatusTone; label: string; pulse: boolean }
> = {
  live: { tone: "success", label: "Live", pulse: true },
  idle: { tone: "neutral", label: "Idle", pulse: false },
  stale: { tone: "warning", label: "Stale", pulse: false },
  error: { tone: "error", label: "Error", pulse: false },
  offline: { tone: "neutral", label: "Offline", pulse: false },
};

export function deriveLiveState(input: {
  lastEventAt?: number | null;
  now: number;
  staleAfterMs: number;
  error?: boolean;
  online?: boolean;
}): LiveState {
  if (input.online === false) return "offline";
  if (input.error) return "error";
  if (input.lastEventAt == null) return "idle";
  return input.now - input.lastEventAt > input.staleAfterMs ? "stale" : "live";
}

export function cadenceText(intervalMs: number): string {
  if (!Number.isFinite(intervalMs) || intervalMs <= 0) return "manual";
  const s = Math.round(intervalMs / 1000);
  if (s < 120) return `every ${Math.max(1, s)}s`;
  return `every ${Math.round(s / 60)}m`;
}

export function refreshStatus(input: {
  fetching?: boolean;
  paused?: boolean;
  error?: boolean;
  intervalMs: number;
}): { state: LiveState; text: string } {
  if (input.error) return { state: "error", text: "Couldn't refresh" };
  if (input.paused) return { state: "idle", text: "Paused" };
  if (input.fetching) return { state: "live", text: "Updating" };
  // Nothing polls it, so it is not "Live".
  if (input.intervalMs <= 0) return { state: "idle", text: "Manual refresh" };
  return { state: "live", text: `Live, ${cadenceText(input.intervalMs)}` };
}

export function updatedLabel(error?: boolean): string {
  return error ? "Showing data from" : "Updated";
}

export function compactUpdatedLabel(error?: boolean): string {
  return error
    ? `Couldn't refresh · ${updatedLabel(true).toLowerCase()}`
    : updatedLabel(false);
}
