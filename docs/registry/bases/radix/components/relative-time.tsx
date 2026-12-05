"use client";

import { ClockIcon } from "lucide-react";

import { LocalTime } from "@/registry/bases/radix/components/local-time";
import {
  agoText,
  compactAge,
  timeDetails,
} from "@/registry/bases/radix/components/relative-time-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/bases/radix/ui/tooltip";

// The live clock differs between server and client, so the hydration warning is suppressed.
export function RelativeTime({
  value,
  now,
  compact,
  icon,
  focusable = true,
  className,
}: {
  value: string | number | Date;
  now?: Date;
  compact?: boolean;
  icon?: boolean;
  focusable?: boolean;
  className?: string;
}) {
  const reference = now ?? new Date();
  const text = compact
    ? compactAge(value, reference)
    : agoText(value, reference);
  if (text === null)
    return (
      <LocalTime
        value={value}
        format="recent"
        now={reference}
        className={className}
        fallback="Unknown"
      />
    );
  const iso = new Date(value).toISOString();
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <time
            data-slot="relative-time"
            dateTime={iso}
            tabIndex={focusable ? 0 : undefined}
            suppressHydrationWarning
            className={cn(
              "inline-flex cursor-default items-center gap-1 rounded-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring",
              className,
            )}
          >
            {icon ? (
              <ClockIcon aria-hidden className="size-3 shrink-0" />
            ) : null}
            {text}
          </time>
        </TooltipTrigger>
        <TooltipContent side="top" className="px-2.5 py-2">
          <TimeCard value={value} now={reference} />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Renders only while open, so the viewer's zone is read on the client only.
function TimeCard({
  value,
  now,
}: {
  value: string | number | Date;
  now: Date;
}) {
  const d = timeDetails(value, now);
  if (!d) return null;
  const rows: [string, string][] = [["Local", d.local]];
  if (d.local !== d.utc) rows.push(["UTC", d.utc]);
  return (
    <dl className="grid gap-1 text-xs tabular-nums">
      <dt className="sr-only">Relative</dt>
      <dd className="font-medium">{d.relative}</dd>
      {rows.map(([k, v]) => (
        <div key={k} className="flex gap-2">
          <dt className="w-9 shrink-0 text-background/60">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
