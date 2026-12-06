"use client";

import type { StatusTone } from "@/registry/bases/radix/components/status-tone-logic";

import { Hint } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";

export type StatusStripItem = {
  key: string;
  /** Short text on a chip ("12"); also the start of its spoken name. */
  text: string;
  /** What its state means, in words ("Official"). Never colour alone. */
  label: string;
  tone: StatusTone;
  /** Something is happening now (in progress): the item is marked live. */
  live?: boolean;
};

export function StatusStrip({
  items,
  label,
  variant = "chip",
  selected,
  onSelect,
  className,
}: {
  items: readonly StatusStripItem[];
  /** Accessible name of the whole strip, e.g. "Deployments in region". */
  label: string;
  variant?: "bar" | "chip";
  selected?: string | null;
  onSelect?: (key: string) => void;
  className?: string;
}) {
  if (variant === "bar") {
    const summary = summarize(items);
    return (
      <span
        role="img"
        aria-label={`${label}: ${summary}`}
        data-slot="status-strip"
        data-variant="bar"
        className={cn("flex h-1.5 w-full min-w-0 gap-px", className)}
      >
        {items.map((item) => (
          <span
            key={item.key}
            className={cn(
              "min-w-px flex-1 rounded-[2px] bg-[color:var(--tone)]",
              item.tone === "neutral" && "opacity-35",
              TONE_VAR[item.tone],
            )}
          />
        ))}
      </span>
    );
  }
  // One Tab stop for the whole strip; arrows, Home and End move between chips.
  const tabKey = selected ?? items[0]?.key;
  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    const buttons = [
      ...e.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
    ];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    e.preventDefault();
    const to =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? buttons.length - 1
          : Math.min(buttons.length - 1, Math.max(0, at + step));
    buttons[to]?.focus();
  };
  return (
    <ul
      aria-label={label}
      data-slot="status-strip"
      data-variant="chip"
      className={cn("flex flex-wrap gap-1", className)}
      onKeyDown={onSelect ? onKeyDown : undefined}
    >
      {items.map((item) => {
        const active = item.key === selected;
        const name = `${item.text}: ${item.label}`;
        const chip = (
          <span
            className={cn(
              "relative grid size-7 place-items-center rounded-md text-[11px] font-medium tabular-nums transition-[box-shadow,background-color] duration-[var(--dur-fast)]",
              "bg-[color:var(--tone-soft)] text-[color:var(--tone)]",
              item.tone === "neutral" && "bg-muted text-muted-foreground",
              active &&
                "ring-2 ring-[color:var(--tone)] ring-offset-1 ring-offset-surface",
              TONE_VAR[item.tone],
            )}
          >
            {item.text}
            {item.live ? (
              <span className="absolute -top-0.5 -right-0.5 size-2 animate-pulse rounded-full bg-[color:var(--tone)] motion-reduce:animate-none" />
            ) : null}
          </span>
        );
        return (
          <li key={item.key}>
            <Hint content={name}>
              {onSelect ? (
                <button
                  type="button"
                  aria-label={name}
                  aria-pressed={active}
                  tabIndex={item.key === tabKey ? 0 : -1}
                  onClick={() => onSelect(item.key)}
                  className="rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {chip}
                </button>
              ) : (
                <span role="img" aria-label={name} className="inline-block">
                  {chip}
                </span>
              )}
            </Hint>
          </li>
        );
      })}
    </ul>
  );
}

function summarize(items: readonly StatusStripItem[]): string {
  const counts = new Map<string, number>();
  for (const i of items) counts.set(i.label, (counts.get(i.label) ?? 0) + 1);
  return [...counts].map(([label, n]) => `${n} ${label}`).join(", ");
}
