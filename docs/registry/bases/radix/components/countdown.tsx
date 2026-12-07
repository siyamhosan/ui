"use client";

import { AlertTriangleIcon, CircleAlertIcon, ClockIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  ariaText,
  type CountdownLevel,
  type CountdownThresholds,
  DEFAULT_THRESHOLDS,
  formatRemaining,
  levelFor,
  nextBoundary,
  remaining,
  staticDate,
  tickInterval,
} from "@/registry/bases/radix/components/countdown-logic";
import { agoText } from "@/registry/bases/radix/components/relative-time-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_PANEL, TONE_VAR } from "@/registry/bases/radix/ui/badge";

type CountdownTone = "neutral" | "info" | "warning" | "error";

type CountdownProps = {
  to: Date | string | number;
  /** A fixed clock in milliseconds. It stops the timer, for tests and frozen demos. */
  now?: number;
  variant?: "pill" | "inline" | "block";
  /** Milliseconds left at which the tone changes. Default 7 days and 24 hours. */
  thresholds?: CountdownThresholds;
  tones?: Partial<Record<CountdownLevel, CountdownTone>>;
  /** Text before the time, e.g. "Renews in". */
  prefix?: ReactNode;
  expiredLabel?: ReactNode | ((agoText: string) => ReactNode);
  showSeconds?: boolean;
  /** Milliseconds before the deadline when the countdown appears. */
  hideUntil?: number;
  onExpire?: () => void;
  onThreshold?: (level: "warn" | "critical") => void;
  size?: "sm" | "md";
  icon?: boolean;
  locale?: string;
  className?: string;
};

const DEFAULT_TONES: Record<CountdownLevel, CountdownTone> = {
  far: "neutral",
  warn: "warning",
  critical: "error",
  expired: "error",
};

const TONE_TEXT: Record<CountdownTone, string> = {
  neutral: "text-muted-foreground",
  info: "text-info",
  warning: "text-warning",
  error: "text-destructive",
};

function Countdown({
  to,
  now: fixedNow,
  variant = "pill",
  thresholds = DEFAULT_THRESHOLDS,
  tones,
  prefix,
  expiredLabel,
  showSeconds = false,
  hideUntil,
  onExpire,
  onThreshold,
  size = "md",
  icon = true,
  locale,
  className,
}: CountdownProps) {
  const [mounted, setMounted] = useState(false);
  const [clock, setClock] = useState(() => Date.now());
  const [bump, setBump] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const lastLevel = useRef<CountdownLevel | null>(null);

  const now = fixedNow ?? clock;
  const parts = remaining(to, now);
  const level = parts ? levelFor(parts.ms, thresholds) : null;
  const frozen = fixedNow !== undefined;
  const ms = parts?.ms ?? 0;
  const warn = thresholds.warn;
  const critical = thresholds.critical;
  const stringPrefix = typeof prefix === "string" ? prefix : undefined;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (frozen || !mounted || level === null || level === "expired") return;
    const wait = Math.max(
      250,
      Math.min(
        tickInterval(ms, showSeconds),
        nextBoundary(ms, { warn, critical }) ?? Number.POSITIVE_INFINITY,
      ),
    );
    const id = setTimeout(() => {
      if (document.hidden) setBump((n) => n + 1);
      else setClock(Date.now());
    }, wait);
    const onVisible = () => {
      if (!document.hidden) setClock(Date.now());
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [frozen, mounted, level, ms, showSeconds, warn, critical, bump]);

  const coarse = parts ? ariaText(parts, stringPrefix) : "";
  useEffect(() => {
    if (!mounted || level === null) return;
    const previous = lastLevel.current;
    lastLevel.current = level;
    if (previous === null || previous === level) return;
    if (level === "expired") {
      setAnnouncement("Expired");
      onExpire?.();
    } else if (level === "warn" || level === "critical") {
      setAnnouncement(coarse);
      onThreshold?.(level);
    }
  }, [mounted, level, coarse, onExpire, onThreshold]);

  if (!parts || level === null) {
    return (
      <span data-slot="countdown" data-level="invalid" className={className}>
        <span aria-hidden>—</span>
        <span className="sr-only">No date</span>
      </span>
    );
  }
  if (hideUntil !== undefined && parts.ms > hideUntil) return null;

  const iso = new Date(to).toISOString();
  const tone = { ...DEFAULT_TONES, ...tones }[level];
  const expired = level === "expired";
  const showSecs = showSeconds && parts.ms <= 3_600_000;

  const ago = agoText(to, new Date(now)) ?? "just now";
  const expiredText =
    typeof expiredLabel === "function"
      ? expiredLabel(ago)
      : (expiredLabel ?? `Expired ${ago}`);
  const visual = !mounted && !frozen ? staticDate(to, locale) : null;
  const text = expired
    ? expiredText
    : formatRemaining(parts, { showSeconds: showSecs });
  const label = expired ? `Expired ${ago}` : coarse;

  const Glyph = expired
    ? CircleAlertIcon
    : level === "critical"
      ? AlertTriangleIcon
      : ClockIcon;
  const glyph =
    icon && variant !== "block" ? (
      <Glyph
        aria-hidden
        className={cn(
          size === "sm" ? "size-3" : "size-3.5",
          level === "critical" && "animate-pulse motion-reduce:animate-none",
        )}
      />
    ) : null;

  const content =
    variant === "block" && !expired && !visual ? (
      <span className="inline-flex items-start gap-3">
        {prefix ? (
          <span className="self-center text-sm text-muted-foreground">
            {prefix}
          </span>
        ) : null}
        {(
          [
            ["d", parts.days],
            ["h", parts.hours],
            ["m", parts.minutes],
            ...(showSecs ? [["s", parts.seconds] as const] : []),
          ] as const
        ).map(([unit, value]) => (
          <span key={unit} className="flex flex-col items-center">
            <span className="text-2xl leading-none font-semibold tabular-nums">
              {String(value).padStart(2, "0")}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">{unit}</span>
          </span>
        ))}
      </span>
    ) : (
      <>
        {glyph}
        {prefix && !expired && !visual ? <span>{prefix}</span> : null}
        <span className="tabular-nums">{visual ?? text}</span>
      </>
    );

  return (
    <>
      <time
        data-slot="countdown"
        data-level={level}
        data-variant={variant}
        dateTime={iso}
        title={staticDate(to, locale)}
        className={cn(
          "inline-flex w-fit items-center gap-1.5",
          TONE_VAR[tone],
          size === "sm" ? "text-xs" : "text-sm",
          variant === "pill" &&
            cn("rounded-full border px-2 py-0.5 font-medium", TONE_PANEL),
          variant !== "pill" && TONE_TEXT[tone],
          variant === "block" && !expired && "text-foreground",
          className,
        )}
      >
        <span aria-hidden className="inline-flex items-center gap-1.5">
          {content}
        </span>
        <span className="sr-only">{visual ?? label}</span>
      </time>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </>
  );
}

export { Countdown };
export type { CountdownProps, CountdownTone };
