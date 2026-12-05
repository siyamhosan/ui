export type WindowValue = {
  enabled: boolean;
  opensAt: string | null;
  closesAt: string | null;
  timezone: string;
};

export type WindowPhase =
  | "disabled"
  | "incomplete"
  | "invalid"
  | "before"
  | "open"
  | "after";

export function windowPhase(w: WindowValue, now: Date): WindowPhase {
  if (!w.enabled) return "disabled";
  if (!w.opensAt || !w.closesAt) return "incomplete";
  const o = Date.parse(w.opensAt);
  const c = Date.parse(w.closesAt);
  if (Number.isNaN(o) || Number.isNaN(c) || c <= o) return "invalid";
  const t = now.getTime();
  if (t < o) return "before";
  if (t >= c) return "after";
  return "open";
}

export function formatCountdown(ms: number): string {
  const mins = Math.floor(Math.abs(ms) / 60_000);
  if (mins < 1) return "under a minute";
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  return `${m}m`;
}

export function phaseSummary(w: WindowValue, now: Date): string {
  const phase = windowPhase(w, now);
  const o = w.opensAt ? Date.parse(w.opensAt) : 0;
  const c = w.closesAt ? Date.parse(w.closesAt) : 0;
  switch (phase) {
    case "disabled":
      return "No window is scheduled.";
    case "incomplete":
      return "Set both an open and a close time.";
    case "invalid":
      return "Closing time must be after the opening time.";
    case "before":
      return `Opens in ${formatCountdown(o - now.getTime())}`;
    case "open":
      return `Closes in ${formatCountdown(c - now.getTime())}`;
    case "after":
      return `Closed ${formatCountdown(now.getTime() - c)} ago`;
  }
}
