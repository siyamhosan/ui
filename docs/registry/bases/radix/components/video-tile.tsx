"use client";

import type { ReactNode } from "react";

import { Loader2Icon, TriangleAlertIcon, VideoOffIcon } from "lucide-react";

import {
  StatusBadge,
  StatusDot,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import {
  ASPECT,
  resolveVideoStatus,
  showsChrome,
  type VideoChrome,
  type VideoStatus,
} from "@/registry/bases/radix/components/video-tile-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { VideoStatus } from "@/registry/bases/radix/components/video-tile-logic";

export type VideoStat = { label: string; value: string; tone?: StatusTone };

function Fallback({
  status,
  error,
  label,
}: {
  status: VideoStatus;
  error?: string;
  label: string;
}) {
  const Icon =
    status === "connecting"
      ? Loader2Icon
      : status === "error"
        ? TriangleAlertIcon
        : VideoOffIcon;
  return (
    <div className="absolute inset-0 grid place-content-center justify-items-center gap-2 p-4 text-center text-sm text-muted-foreground">
      <Icon
        aria-hidden
        className={cn(
          "size-6",
          status === "connecting" && "animate-spin motion-reduce:animate-none",
          status === "error" && "text-destructive",
        )}
      />
      <span className="text-balance">
        {status === "error"
          ? (error ?? "Feed failed")
          : status === "connecting"
            ? "Connecting to feed"
            : label}
      </span>
    </div>
  );
}

export function VideoTile({
  title,
  subtitle,
  status,
  statusLabel,
  statusTone,
  media,
  overlay,
  placeholder,
  chips,
  description,
  chrome = "full",
  error,
  stats,
  actions,
  footer,
  selected,
  onClick,
  aspect = "16/9",
  className,
}: {
  title: string;
  subtitle?: string;
  status: VideoStatus;
  /** Wording of the status chip when the built-in one does not fit. */
  statusLabel?: string;
  statusTone?: StatusTone;
  /** The <video>, canvas or iframe. Only rendered for live, recording and idle. */
  media?: ReactNode;
  /** Top-right, decorative (audio meter, bitrate). Not interactive. */
  overlay?: ReactNode;
  /** Replaces the fallback panel while the media is not shown. */
  placeholder?: ReactNode;
  /** Extra pills beside the status chip (flip state, plan badge). Not interactive. */
  chips?: readonly ReactNode[];
  /** What the overlay shows, in words: the figure's accessible description (the overlay itself is decoration). */
  description?: string;
  /** "none" hides every chip and the overlay so native media controls stay clear. */
  chrome?: VideoChrome;
  /** Shown in the error fallback. */
  error?: string;
  stats?: readonly VideoStat[];
  /** Footer controls (mute, fullscreen, record). */
  actions?: ReactNode;
  /** Full-width row below the actions. */
  footer?: ReactNode;
  selected?: boolean;
  /** Makes the stage a button, e.g. to focus this feed. */
  onClick?: () => void;
  aspect?: keyof typeof ASPECT;
  className?: string;
}) {
  const info = resolveVideoStatus(status, {
    label: statusLabel,
    tone: statusTone,
  });
  const chromeOn = showsChrome(chrome);
  const stage = (
    <>
      {info.showMedia ? (
        <div className="absolute inset-0 [&>*]:size-full [&>video]:object-cover">
          {media}
        </div>
      ) : placeholder != null ? (
        // In the fallback's centred panel, clear of the chips at the edges.
        <div className="absolute inset-0 grid place-content-center justify-items-center px-4 py-10 text-center text-sm text-muted-foreground">
          {placeholder}
        </div>
      ) : (
        <Fallback status={status} error={error} label={info.label} />
      )}
      {chromeOn ? (
        <>
          <span className="absolute top-2 left-2 z-10 flex max-w-[70%] flex-wrap items-center gap-1">
            <StatusBadge
              tone={info.tone}
              label={info.label}
              live={info.pulse}
              density="compact"
            />
            {chips?.map((c, i) => (
              // Chips are positional slots, so the index is a stable key.
              <span key={i}>{c}</span>
            ))}
          </span>
          {overlay ? (
            <span className="pointer-events-none absolute top-2 right-2 z-10">
              {overlay}
            </span>
          ) : null}
          <span className="absolute bottom-2 left-2 z-10 max-w-[calc(100%-1rem)] truncate rounded-md border border-edge bg-surface/85 px-2 py-0.5 text-xs font-medium backdrop-blur">
            {title}
          </span>
        </>
      ) : null}
    </>
  );
  const stageClass = cn(
    "relative block w-full overflow-hidden rounded-t-xl bg-muted outline-none",
    ASPECT[aspect],
  );
  return (
    <figure
      data-slot="video-tile"
      data-status={status}
      data-selected={selected || undefined}
      aria-label={`${title}, ${info.label}`}
      aria-description={description}
      aria-busy={status === "connecting" || undefined}
      className={cn(
        "min-w-0 overflow-hidden rounded-xl border bg-surface shadow-[var(--depth-sm)] transition-[border-color,box-shadow] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
        selected ? "border-primary ring-1 ring-primary" : "border-edge",
        className,
      )}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-pressed={selected}
          aria-label={`Focus ${title}`}
          className={cn(
            stageClass,
            "cursor-pointer focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset",
          )}
        >
          {stage}
        </button>
      ) : (
        <div className={stageClass}>{stage}</div>
      )}
      {subtitle || stats?.length || actions || footer ? (
        <figcaption className="grid gap-1.5 border-t border-edge px-3 py-2">
          {subtitle ? (
            <span className="truncate text-xs text-muted-foreground">
              {subtitle}
            </span>
          ) : null}
          {stats?.length ? (
            <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {stats.map((s) => (
                <div key={s.label} className="flex items-center gap-1.5">
                  <StatusDot tone={s.tone ?? "neutral"} />
                  <dt className="text-muted-foreground">{s.label}</dt>
                  <dd className="font-medium tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {actions ? (
            <div className="flex flex-wrap items-center gap-1">{actions}</div>
          ) : null}
          {footer}
        </figcaption>
      ) : null}
    </figure>
  );
}
