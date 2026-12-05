"use client";

import {
  Loader2Icon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  RotateCwIcon,
} from "lucide-react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  clampSeek,
  DEFAULT_RATES,
  formatClock,
  formatRate,
  markerPercent,
  nextRate,
} from "@/registry/bases/radix/components/playback-logic";
import { SelectableList } from "@/registry/bases/radix/components/selectable-list";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";
import { Slider } from "@/registry/bases/radix/ui/slider";

export type PlaybackMarker = {
  atSec: number;
  label: string;
  tone?: StatusTone;
};

const SKIP_SEC = 10;

export function PlaybackControls({
  playing,
  currentSec,
  durationSec,
  rate,
  rates = DEFAULT_RATES,
  markers,
  loading,
  disabled,
  label = "Playback",
  onToggle,
  onSeek,
  onRate,
  className,
}: {
  playing: boolean;
  currentSec: number;
  durationSec: number;
  rate: number;
  rates?: readonly number[];
  markers?: readonly PlaybackMarker[];
  /** Media is buffering: play is replaced by a spinner and the bar is busy. */
  loading?: boolean;
  disabled?: boolean;
  /** Accessible name of the control group. */
  label?: string;
  onToggle: () => void;
  onSeek: (sec: number) => void;
  onRate: (rate: number) => void;
  className?: string;
}) {
  const inactive = disabled || !(durationSec > 0);
  return (
    <fieldset
      data-slot="playback-controls"
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn(
        "m-0 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-edge bg-surface px-3 py-2 shadow-[var(--depth-sm)]",
        disabled && "opacity-60",
        className,
      )}
    >
      <div className="flex items-center gap-1">
        <IconButton
          aria-label={`Back ${SKIP_SEC} seconds`}
          tooltip
          icon={<RotateCcwIcon />}
          disabled={inactive}
          onClick={() => onSeek(clampSeek(currentSec - SKIP_SEC, durationSec))}
        />
        <Button
          type="button"
          size="icon"
          aria-label={loading ? "Buffering" : playing ? "Pause" : "Play"}
          aria-disabled={loading || undefined}
          disabled={inactive}
          onClick={loading ? undefined : onToggle}
        >
          {loading ? (
            <Loader2Icon
              aria-hidden
              className="animate-spin motion-reduce:animate-none"
            />
          ) : playing ? (
            <PauseIcon aria-hidden />
          ) : (
            <PlayIcon aria-hidden />
          )}
        </Button>
        <IconButton
          aria-label={`Forward ${SKIP_SEC} seconds`}
          tooltip
          icon={<RotateCwIcon />}
          disabled={inactive}
          onClick={() => onSeek(clampSeek(currentSec + SKIP_SEC, durationSec))}
        />
      </div>
      <span className="order-2 min-w-[7.5rem] text-xs text-muted-foreground tabular-nums sm:order-none">
        <span className="font-medium text-foreground">
          {formatClock(currentSec)}
        </span>{" "}
        / {formatClock(durationSec)}
      </span>
      <div className="relative order-4 min-w-0 flex-[1_1_100%] py-2 sm:order-none sm:flex-[1_1_12rem]">
        <Slider
          min={0}
          max={Math.max(durationSec, 1)}
          step={1}
          value={[clampSeek(currentSec, durationSec)]}
          disabled={inactive}
          thumbLabel="Seek"
          thumbValueText={`${formatClock(currentSec)} of ${formatClock(durationSec)}`}
          onValueChange={([v]) => onSeek(v ?? 0)}
        />
        {markers?.length ? (
          <>
            <ul
              aria-hidden
              className="pointer-events-none absolute inset-x-2 top-0 h-1.5"
            >
              {markers.map((m) => (
                <li
                  key={`${m.atSec}-${m.label}`}
                  title={`${m.label} at ${formatClock(m.atSec)}`}
                  className={cn(
                    "absolute top-0 h-1.5 w-0.5 -translate-x-1/2 rounded-full bg-[color:var(--tone)]",
                    TONE_VAR[m.tone ?? "neutral"],
                  )}
                  style={{ left: `${markerPercent(m.atSec, durationSec)}%` }}
                ></li>
              ))}
            </ul>
            <ul className="sr-only">
              {markers.map((m) => (
                <li key={`sr-${m.atSec}-${m.label}`}>
                  {m.label} at {formatClock(m.atSec)}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        aria-label={`Playback speed ${formatRate(rate)}, change`}
        onClick={() => onRate(nextRate(rate, rates))}
        className="ml-auto tabular-nums sm:ml-0"
      >
        {formatRate(rate)}
      </Button>
    </fieldset>
  );
}

export type Recording = {
  id: string;
  title: string;
  /** e.g. "Cam 2 · 3 Nov, 18:02". */
  meta: string;
  durationSec: number;
  status: { tone: StatusTone; label: string };
};

export function RecordingList({
  recordings,
  activeId,
  onActiveChange,
  loading,
  className,
}: {
  recordings: readonly Recording[];
  activeId?: string | null;
  onActiveChange: (id: string) => void;
  loading?: boolean;
  className?: string;
}) {
  return (
    <SelectableList
      className={className}
      label="recordings"
      items={recordings}
      getId={(r) => r.id}
      activeId={activeId}
      onActiveChange={(id) => onActiveChange(id)}
      loading={loading}
      searchText={(r) => `${r.title} ${r.meta}`}
      emptyTitle="No recordings yet"
      emptyDescription="Recordings appear here once a feed has been captured."
      getRow={(r) => ({
        title: r.title,
        subtitle: `${r.meta} · ${formatClock(r.durationSec)}`,
        status: (
          <StatusBadge
            tone={r.status.tone}
            label={r.status.label}
            density="compact"
          />
        ),
      })}
    />
  );
}
