import type { ComponentType, ReactNode } from "react";

import {
  genericStatusRegistry,
  statusLabel,
  type StatusRegistry,
  type StatusTone,
} from "@/registry/bases/radix/components/status-tone-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Badge, TONE_VAR } from "@/registry/bases/radix/ui/badge";

export type { StatusRegistry, StatusTone };
export {
  createStatusRegistry,
  genericStatusRegistry,
  statusLabel,
} from "@/registry/bases/radix/components/status-tone-logic";

export function toneFromStatus<S extends string>(
  map: Partial<Record<S, StatusTone>>,
  status: S,
  fallback: StatusTone = "neutral",
): StatusTone {
  return map[status] ?? fallback;
}

// Decorative, so pair it with text; the pulse is static under reduced motion.
export function StatusDot({
  tone = "neutral",
  pulse = false,
  size = "sm",
  className,
}: {
  tone?: StatusTone;
  pulse?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  const md = size === "md";
  return (
    <span
      aria-hidden
      data-slot="status-dot"
      data-tone={tone}
      data-pulse={pulse || undefined}
      className={cn(
        "relative inline-grid shrink-0 place-items-center",
        md ? "size-2.5" : "size-2",
        TONE_VAR[tone],
        className,
      )}
    >
      {pulse ? (
        <span
          data-slot="status-dot-ping"
          className="absolute inset-0 animate-ping rounded-full bg-[color-mix(in_oklab,var(--tone)_50%,transparent)] motion-reduce:hidden"
        />
      ) : null}
      <span className="relative size-full rounded-full bg-[color:var(--tone)]" />
    </span>
  );
}

export function StatusBadge({
  tone,
  status,
  domain = "generic",
  registry = genericStatusRegistry,
  toneMap,
  label,
  icon: Icon,
  dot = true,
  pulse,
  live,
  density = "comfortable",
  className,
}: {
  tone?: StatusTone;
  status?: string;
  /** With `status`: which domain of the registry to look in. */
  domain?: string;
  /** Registry built with `createStatusRegistry`; defaults to generic statuses. */
  registry?: StatusRegistry;
  toneMap?: Record<string, StatusTone>;
  label?: ReactNode;
  /** Replaces the dot. */
  icon?: ComponentType<{ className?: string }>;
  dot?: boolean;
  pulse?: boolean;
  /** Live feed state: the dot pulses (static under reduced motion). */
  live?: boolean;
  density?: "compact" | "comfortable";
  className?: string;
}) {
  const resolved: StatusTone =
    tone ??
    (status && toneMap
      ? toneFromStatus(toneMap, status)
      : status
        ? registry.tone(domain, status)
        : "neutral");
  const compact = density === "compact";
  return (
    <Badge
      variant="outline"
      data-slot="status-badge"
      data-tone={resolved}
      data-density={density}
      data-live={live || undefined}
      className={cn(
        TONE_VAR[resolved],
        // Tinted fill + tinted hairline: the state reads as a shape, not only a 6px dot. Text stays plain foreground.
        "gap-1.5 border-[color-mix(in_oklab,var(--tone)_32%,var(--edge))] bg-[color-mix(in_oklab,var(--tone)_11%,var(--surface))] pr-2 pl-1.5 font-medium text-foreground",
        live &&
          "border-[color-mix(in_oklab,var(--tone)_55%,var(--edge))] bg-[color-mix(in_oklab,var(--tone)_18%,var(--surface))] font-semibold",
        compact ? "h-5 text-[0.6875rem]" : "h-6",
        !(Icon || dot) && "pl-2",
        className,
      )}
    >
      {Icon ? (
        <Icon aria-hidden className="size-3 text-[color:var(--tone)]" />
      ) : dot ? (
        <StatusDot tone={resolved} pulse={pulse || live} />
      ) : null}
      <span className="truncate">
        {label ?? (status ? statusLabel(status) : status)}
      </span>
    </Badge>
  );
}
