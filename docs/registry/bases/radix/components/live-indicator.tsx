"use client";

import { PauseIcon, PlayIcon, RefreshCwIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Hint } from "@/registry/bases/radix/components/hint";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  compactUpdatedLabel,
  LIVE_META,
  type LiveState,
  refreshStatus,
  updatedLabel,
} from "@/registry/bases/radix/components/live-logic";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { StatusDot } from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { LiveState } from "@/registry/bases/radix/components/live-logic";

export function LiveIndicator({
  state,
  label,
  reason,
  size = "md",
  className,
}: {
  state: LiveState;
  /** Overrides the default word ("Live", "Stale", ...). */
  label?: string;
  reason?: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const meta = LIVE_META[state];
  const body = (
    <span
      data-slot="live-indicator"
      data-state={state}
      tabIndex={reason ? 0 : undefined}
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
        size === "sm" ? "text-xs" : "text-sm",
        className,
      )}
    >
      <StatusDot tone={meta.tone} pulse={meta.pulse} />
      <span className="truncate">{label ?? meta.label}</span>
      {reason ? <span className="sr-only">: {reason}</span> : null}
    </span>
  );
  return reason ? <Hint content={reason}>{body}</Hint> : body;
}

const QUIET_FETCH_MS = 400;

function useVisibleFetching(fetching: boolean | undefined, asked: boolean) {
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!fetching) {
      setLate(false);
      return;
    }
    const id = window.setTimeout(() => setLate(true), QUIET_FETCH_MS);
    return () => window.clearTimeout(id);
  }, [fetching]);
  return Boolean(fetching) && (late || asked);
}

export function LiveRefreshIndicator({
  fetching,
  intervalMs,
  updatedAt,
  paused,
  error,
  onRefresh,
  onPausedChange,
  compact,
  refreshLabel = "Refresh this page",
  className,
}: {
  fetching?: boolean;
  /** Refetch cadence in ms; 0 for manual only. */
  intervalMs: number;
  /** ISO string, epoch ms or Date of the last successful update. */
  updatedAt?: string | number | Date | null;
  paused?: boolean;
  /** The last refresh failed; the old data stays on screen. */
  error?: boolean;
  onRefresh?: () => void;
  /** Shows the pause / resume button when given. */
  onPausedChange?: (paused: boolean) => void;
  /** One icon button and a short "Updated 4s ago", with no status word or pause, for tight bars such as the top bar; the text is hidden on phones. */
  compact?: boolean;
  /** Accessible name of the compact button. */
  refreshLabel?: string;
  className?: string;
}) {
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    if (!fetching) {
      setAsked(false);
    }
  }, [fetching]);
  // A click that starts no read must not leave `asked` on, or the next quiet poll shows "Updating".
  // A read the click did start still shows, via `late`.
  const askedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(askedTimer.current), []);
  const shown = useVisibleFetching(fetching, asked);
  const status = refreshStatus({ fetching: shown, paused, error, intervalMs });
  const announced = refreshStatus({
    fetching: false,
    paused,
    error,
    intervalMs,
  }).text;
  const [, tick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => tick((n) => n + 1), 15_000);
    return () => window.clearInterval(id);
  }, []);
  const refresh = () => {
    setAsked(true);
    window.clearTimeout(askedTimer.current);
    askedTimer.current = window.setTimeout(
      () => setAsked(false),
      QUIET_FETCH_MS * 2,
    );
    onRefresh?.();
  };
  if (compact) {
    return (
      <div
        data-slot="live-refresh-indicator"
        data-variant="compact"
        data-state={status.state}
        aria-busy={shown || undefined}
        className={cn(
          "flex min-w-0 items-center gap-1 text-xs text-muted-foreground",
          error && "text-destructive",
          className,
        )}
      >
        <output aria-atomic="true" className="sr-only">
          {announced}
        </output>
        <span className="hidden min-w-0 truncate sm:inline">
          {updatedAt ? (
            <>
              {compactUpdatedLabel(error)} <RelativeTime value={updatedAt} />
            </>
          ) : (
            "Not updated yet"
          )}
        </span>
        {onRefresh ? (
          <IconButton
            tooltip
            aria-label={
              error ? `${refreshLabel}: couldn't refresh` : refreshLabel
            }
            disabled={shown}
            icon={
              <RefreshCwIcon
                className={cn(
                  shown && "animate-spin motion-reduce:animate-none",
                  // The line is hidden on a phone: the failure shows on the icon.
                  error && "text-destructive",
                )}
              />
            }
            onClick={refresh}
          />
        ) : null}
      </div>
    );
  }
  return (
    <div
      data-slot="live-refresh-indicator"
      data-state={status.state}
      aria-busy={shown || undefined}
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground",
        className,
      )}
    >
      <output aria-atomic="true" className="inline-flex items-center">
        <span aria-hidden>
          <LiveIndicator
            size="sm"
            state={paused ? "idle" : status.state}
            label={status.text}
            className="text-foreground"
          />
        </span>
        <span className="sr-only">{announced}</span>
      </output>
      <span className="min-w-0 truncate">
        {updatedAt ? (
          <>
            {updatedLabel(error)} <RelativeTime value={updatedAt} />
          </>
        ) : (
          "Not updated yet"
        )}
      </span>
      <span className="ml-auto inline-flex items-center gap-0.5">
        {onPausedChange ? (
          <IconButton
            size="xs"
            tooltip
            aria-label={paused ? "Resume auto-refresh" : "Pause auto-refresh"}
            aria-pressed={!!paused}
            icon={paused ? <PlayIcon /> : <PauseIcon />}
            onClick={() => onPausedChange(!paused)}
          />
        ) : null}
        {onRefresh ? (
          <IconButton
            size="xs"
            tooltip
            aria-label="Refresh now"
            disabled={shown}
            icon={
              <RefreshCwIcon
                className={cn(
                  shown && "animate-spin motion-reduce:animate-none",
                )}
              />
            }
            onClick={refresh}
          />
        ) : null}
      </span>
    </div>
  );
}
