"use client";

import { ArrowRightIcon, LockIcon } from "lucide-react";
import Link from "next/link";
import { type ComponentType, type ReactNode, useId } from "react";

import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { Sparkline } from "@/registry/bases/radix/components/stat-tile";
import { StatusDot } from "@/registry/bases/radix/components/status-badge";
import {
  formatQueueCount,
  QUEUE_TONE,
  type QueueTone,
  queueTone,
} from "@/registry/bases/radix/components/work-queue-card-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type { QueueTone } from "@/registry/bases/radix/components/work-queue-card-logic";

type CardState = "loading" | "error" | "ready";

export type WorkQueuePreview = {
  id: string;
  label: string;
  meta?: string;
  href: string;
};

export function WorkQueueCard({
  title,
  icon: Icon,
  count,
  countCap,
  description,
  detail,
  trend,
  trendLabel,
  tone,
  oldestAt,
  now,
  preview,
  href,
  openLabel,
  emptyLabel,
  disabledReason,
  loading,
  error,
  onRetry,
  retrying,
  className,
}: {
  title: string;
  /** Small icon beside the title, on a tile tinted with the card's tone. */
  icon?: ComponentType<{ className?: string }>;
  /** Count shown on the tile; null when the viewer may not see the list. */
  count?: number | null;
  /** Counts above this show as "99+" style. Default 99. */
  countCap?: number;
  /** Line under the title on a link-only tile (no `count`). */
  description?: string;
  /** Extra content under the count, e.g. a breakdown or a deadline. */
  detail?: ReactNode;
  /** Day-by-day series (oldest first) drawn as a small trend line beside the count. */
  trend?: readonly number[];
  /** What the trend shows, for screen readers, e.g. "Arrived over the last 7 days: 0, 1, 3". */
  trendLabel?: string;
  tone?: QueueTone;
  oldestAt?: string;
  now?: Date;
  preview?: readonly WorkQueuePreview[];
  /** Where the open button goes. Omit when it cannot be opened yet. */
  href?: string;
  openLabel: string;
  /** Shown when nothing is waiting, e.g. "No items waiting". */
  emptyLabel: string;
  /** Why there is no link (shown instead of the button). */
  disabledReason?: string;
  loading?: boolean;
  /** The card failed to load; shows a retry when `onRetry` is given. */
  error?: boolean;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}) {
  const headingId = useId();
  const state: CardState = loading ? "loading" : error ? "error" : "ready";
  // The tone tints the whole card once it has a count, so "9 waiting" and "0, clear" look different at a glance.
  const queue =
    state === "ready" && typeof count === "number"
      ? queueTone(count, tone)
      : null;
  const toneVar = TONE_VAR[queue ? QUEUE_TONE[queue].dot : "neutral"];
  return (
    <article
      data-slot="work-queue-card"
      data-state={state}
      data-queue={queue ?? undefined}
      aria-labelledby={headingId}
      aria-busy={state === "loading" || undefined}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-lg border border-edge bg-surface p-4 shadow-[var(--depth-sm)]",
        toneVar,
        (queue === "attention" || queue === "urgent") &&
          "border-[color-mix(in_oklab,var(--tone)_38%,var(--edge))] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--tone)_10%,var(--surface)),var(--surface)_72%)]",
        className,
      )}
    >
      <h3
        id={headingId}
        className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-muted-foreground"
      >
        {Icon ? (
          <span
            aria-hidden
            data-slot="work-queue-icon"
            className="grid size-7 shrink-0 place-items-center rounded-md bg-[color-mix(in_oklab,var(--tone)_16%,var(--surface))] text-[color:color-mix(in_oklab,var(--tone)_80%,var(--foreground))]"
          >
            <Icon className="size-4" />
          </span>
        ) : null}
        <span className="truncate">{title}</span>
      </h3>
      <Body
        count={count}
        countCap={countCap}
        description={description}
        detail={detail}
        trend={trend}
        trendLabel={trendLabel}
        tone={tone}
        oldestAt={oldestAt}
        now={now}
        preview={preview}
        emptyLabel={emptyLabel}
        state={state}
        onRetry={onRetry}
        retrying={retrying}
        title={title}
      />
      {state === "ready" && count !== null ? (
        href ? (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="mt-auto self-start"
          >
            <Link href={href}>
              {openLabel}
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
        ) : disabledReason ? (
          <p className="mt-auto text-xs text-muted-foreground">
            {disabledReason}
          </p>
        ) : null
      ) : null}
    </article>
  );
}

function Body({
  count,
  countCap,
  description,
  detail,
  trend,
  trendLabel,
  tone,
  oldestAt,
  now,
  preview,
  emptyLabel,
  state,
  onRetry,
  retrying,
  title,
}: {
  count?: number | null;
  countCap?: number;
  description?: string;
  detail?: ReactNode;
  trend?: readonly number[];
  trendLabel?: string;
  tone?: QueueTone;
  oldestAt?: string;
  now?: Date;
  preview?: readonly WorkQueuePreview[];
  emptyLabel: string;
  state: CardState;
  onRetry?: () => void;
  retrying?: boolean;
  title: string;
}): ReactNode {
  if (state === "loading")
    return (
      <output className="grid gap-2">
        <span className="sr-only">Loading {title}</span>
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-3 w-32" />
      </output>
    );
  if (state === "error")
    return (
      <div role="alert" className="grid justify-items-start gap-2">
        <p className="text-sm">Could not load {title}.</p>
        {onRetry ? (
          <LoadingButton
            size="sm"
            variant="outline"
            loading={retrying}
            loadingText="Retrying"
            onClick={onRetry}
          >
            Try again
          </LoadingButton>
        ) : null}
      </div>
    );
  if (count === null)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <LockIcon aria-hidden className="size-4 shrink-0" />
        You do not have access to {title}.
      </p>
    );
  if (count === undefined)
    return (
      <>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
        {detail}
      </>
    );
  const t = QUEUE_TONE[queueTone(count, tone)];
  const showTrend =
    count > 0 && (trend?.length ?? 0) >= 2 && trend?.some((v) => v > 0);
  return (
    <>
      <div className="grid gap-1">
        <div className="flex items-end gap-3">
          <p className="flex min-w-0 flex-1 items-baseline gap-2">
            <span
              data-slot="work-queue-count"
              className={cn(
                "text-[2rem] leading-none font-bold tracking-tight tabular-nums",
                count === 0 && "text-muted-foreground",
              )}
            >
              {formatQueueCount(count, countCap)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <StatusDot tone={t.dot} />
              {t.word}
            </span>
          </p>
          {showTrend && trend ? (
            <span
              data-slot="work-queue-trend"
              className={cn("w-20 shrink-0", TONE_VAR[t.dot])}
            >
              <Sparkline points={trend} tone={t.dot} />
              {trendLabel ? (
                <span className="sr-only">{trendLabel}</span>
              ) : null}
            </span>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">
          {count === 0 ? (
            emptyLabel
          ) : oldestAt ? (
            <>
              Oldest waiting <RelativeTime value={oldestAt} now={now} compact />
            </>
          ) : null}
        </p>
      </div>
      {detail}
      {preview?.length && count > 0 ? (
        <ul className="grid divide-y divide-edge border-y border-edge">
          {preview.map((p) => (
            <li key={p.id}>
              <Link
                href={p.href}
                className="flex min-w-0 items-center gap-2 py-1.5 text-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0 flex-1 truncate">{p.label}</span>
                {p.meta ? (
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {p.meta}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export function WorkQueueGrid({
  label,
  children,
  className,
}: {
  /** Accessible name of the group, e.g. "Work queues". */
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      data-slot="work-queue-grid"
      aria-label={label}
      className={cn(
        "grid gap-3 sm:grid-cols-2 xl:grid-cols-4 [&>*]:h-full",
        className,
      )}
    >
      {children}
    </section>
  );
}
