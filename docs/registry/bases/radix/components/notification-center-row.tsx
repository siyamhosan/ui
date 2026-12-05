"use client";

import { BellOffIcon, BellRingIcon, CheckIcon } from "lucide-react";
import { type ComponentType, useEffect, useRef } from "react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  type NotificationCategory,
  type NotificationItem,
  startOfTomorrow,
} from "@/registry/bases/radix/components/notification-center-logic";
import { enterRow } from "@/registry/bases/radix/components/notification-center-motion";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/bases/radix/ui/dropdown-menu";

export type NotificationCategories = Record<
  NotificationCategory,
  { label: string; icon?: ComponentType<{ className?: string }> }
>;

export const SNOOZE_OPTIONS: readonly {
  label: string;
  until(now: Date, timeZone: string): Date;
}[] = [
  { label: "For 1 hour", until: (now) => new Date(now.getTime() + 3_600_000) },
  // Tomorrow starts at local midnight, not 24 hours from now.
  { label: "Until tomorrow", until: startOfTomorrow },
];

export function NotificationRow({
  item,
  now,
  timeZone,
  categories,
  fresh,
  rowRef,
  onOpen,
  onMarkRead,
  onSnooze,
  className,
}: {
  item: NotificationItem;
  now?: Date;
  /** IANA zone for "until tomorrow". */
  timeZone: string;
  categories?: NotificationCategories;
  /** Marks a row that just arrived: it slides in once and carries a "New" marker. */
  fresh?: boolean;
  /** Callback ref for the row element (list-reorder animation). */
  rowRef?: (node: HTMLLIElement | null) => void;
  onOpen?: (item: NotificationItem) => void;
  onMarkRead?: (id: string) => void;
  onSnooze?: (id: string, until: Date) => void;
  className?: string;
}) {
  const cat = categories?.[item.category];
  const label = cat?.label ?? item.category;
  const Icon = cat?.icon ?? BellRingIcon;
  const node = useRef<HTMLLIElement | null>(null);
  // Play the entrance only for a row that mounts as fresh.
  const entered = useRef(false);
  useEffect(() => {
    if (fresh && !entered.current) enterRow(node.current);
    entered.current = true;
  }, [fresh]);
  return (
    <li
      ref={(el) => {
        node.current = el;
        rowRef?.(el);
      }}
      data-slot="notification-row"
      data-read={item.read || undefined}
      data-fresh={fresh || undefined}
      className={cn(
        "group/nc relative flex min-w-0 items-start gap-2.5 px-3 py-2.5 transition-colors duration-[var(--dur-slow)] ease-[var(--ease-out-strong)] focus-within:bg-muted/50 hover:bg-muted/50",
        fresh && "bg-primary/5",
        className,
      )}
    >
      <span
        className={cn(
          "mt-3 size-2 shrink-0 rounded-full",
          item.read ? "bg-transparent" : "bg-primary",
        )}
        aria-hidden
      />
      {item.read ? null : <span className="sr-only">Unread.</span>}
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid size-8 shrink-0 place-items-center rounded-md border border-edge bg-surface text-[color:var(--tone)]",
          TONE_VAR[item.tone ?? "neutral"],
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          data-nc-row
          onClick={() => onOpen?.(item)}
          className="block w-full cursor-pointer rounded-sm py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            className={cn(
              "block text-sm break-words",
              item.read ? "font-normal" : "font-medium",
            )}
          >
            {item.title}
          </span>
          {item.body ? (
            <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
              {item.body}
            </span>
          ) : null}
        </button>
        <p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
          <span>{label}</span>
          <span aria-hidden>·</span>
          <RelativeTime value={item.at} now={now} icon />
          {item.mention ? (
            <>
              <span aria-hidden>·</span>
              <span className="font-medium text-foreground">Mention</span>
            </>
          ) : null}
          {fresh ? (
            <span className="rounded-sm bg-primary px-1 text-[0.625rem] leading-4 font-semibold tracking-wide text-primary-foreground uppercase">
              New
            </span>
          ) : null}
        </p>
      </div>
      <span className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity duration-[var(--dur-base)] group-focus-within/nc:opacity-100 group-hover/nc:opacity-100 motion-reduce:transition-none md:opacity-0">
        {item.read ? null : (
          <IconButton
            size="xs"
            tooltip
            aria-label={`Mark "${item.title}" as read`}
            icon={<CheckIcon />}
            onClick={() => onMarkRead?.(item.id)}
          />
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton
              size="xs"
              tooltip
              aria-label={`Snooze "${item.title}"`}
              icon={<BellOffIcon />}
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {SNOOZE_OPTIONS.map((o) => (
              <DropdownMenuItem
                key={o.label}
                onSelect={() =>
                  onSnooze?.(item.id, o.until(now ?? new Date(), timeZone))
                }
              >
                {o.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </span>
    </li>
  );
}
