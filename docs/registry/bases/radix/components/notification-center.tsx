"use client";

import { BellIcon, CheckCheckIcon, SettingsIcon } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { LocalTime } from "@/registry/bases/radix/components/local-time";
import {
  announceNew,
  badgeText,
  bellLabel,
  filterByTab,
  groupNotifications,
  moveIndex,
  newArrivals,
  NOTIFICATION_TABS,
  type NotificationItem,
  type NotificationTab,
  relativeDayLabel,
  tabCounts,
  unreadCount,
  visibleNotifications,
} from "@/registry/bases/radix/components/notification-center-logic";
import {
  popBadge,
  ringBell,
} from "@/registry/bases/radix/components/notification-center-motion";
import {
  type NotificationCategories,
  NotificationRow,
} from "@/registry/bases/radix/components/notification-center-row";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { useFlip } from "@/registry/bases/radix/lib/use-flip";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/bases/radix/ui/sheet";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/bases/radix/ui/tabs";

export type { NotificationItem } from "@/registry/bases/radix/components/notification-center-logic";
export type { NotificationCategories } from "@/registry/bases/radix/components/notification-center-row";

type Handlers = {
  onOpen?: (item: NotificationItem) => void;
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  onSnooze?: (id: string, until: Date) => void;
};

const EMPTY_COPY: Record<NotificationTab, { title: string; text: string }> = {
  all: { title: "No notifications", text: "New activity will show up here." },
  unread: { title: "You're all caught up", text: "Nothing unread right now." },
  mentions: {
    title: "No mentions",
    text: "You will see messages that address you directly.",
  },
};

export type NotificationPanelProps = Handlers & {
  items: readonly NotificationItem[];
  /** Label and icon per `item.category`. */
  categories?: NotificationCategories;
  /** Reference time for ages, snoozes and Today/Yesterday labels. */
  now?: Date;
  /** IANA zone that decides which day an item falls on: the event's zone or the viewer's. */
  timeZone: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  preferencesHref?: string;
  /** Ids of items that just arrived: they slide in once and read "New". */
  freshIds?: ReadonlySet<string>;
  className?: string;
};

export function NotificationPanel({
  items,
  categories,
  now,
  timeZone,
  loading,
  error,
  onRetry,
  preferencesHref,
  freshIds,
  onOpen,
  onMarkRead,
  onMarkAllRead,
  onSnooze,
  className,
}: NotificationPanelProps) {
  const [tab, setTab] = useState<NotificationTab>("all");
  const listRef = useRef<HTMLDivElement>(null);
  const reference = now ?? new Date();
  const visible = visibleNotifications(items, reference);
  const counts = tabCounts(visible);
  const settled = !loading && !error;

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (!target.matches("[data-nc-row]")) return;
    const rows = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[data-nc-row]") ?? [],
    );
    const next = moveIndex(rows.indexOf(target), e.key, rows.length);
    if (next === null) return;
    e.preventDefault();
    rows[next]?.focus();
  }

  return (
    <div
      data-slot="notification-panel"
      className={cn("flex min-h-0 min-w-0 flex-col", className)}
    >
      <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
        <p className="text-sm font-semibold">Notifications</p>
        <Button
          size="xs"
          variant="ghost"
          disabled={counts.unread === 0}
          onClick={onMarkAllRead}
        >
          <CheckCheckIcon aria-hidden />
          Mark all read
        </Button>
      </div>
      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as NotificationTab)}
        className="min-h-0 flex-1 gap-0"
      >
        <TabsList variant="line" className="w-full justify-start px-3">
          {NOTIFICATION_TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="flex-none">
              {t.label}
              {settled && counts[t.value] > 0 ? (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {counts[t.value]}
                </span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
        {NOTIFICATION_TABS.map((t) => (
          <TabsContent
            key={t.value}
            value={t.value}
            className="min-h-0 overflow-y-auto border-t border-edge"
          >
            {/* Delegates arrow keys from the row buttons inside. */}
            <div
              ref={t.value === tab ? listRef : undefined}
              onKeyDown={onKeyDown}
            >
              <TabBody
                tab={t.value}
                items={filterByTab(visible, t.value)}
                now={reference}
                timeZone={timeZone}
                loading={loading}
                error={error}
                onRetry={onRetry}
                freshIds={freshIds}
                handlers={{ onOpen, onMarkRead, onSnooze, categories }}
              />
            </div>
          </TabsContent>
        ))}
      </Tabs>
      {preferencesHref ? (
        <div className="border-t border-edge px-3 py-2">
          <Button asChild size="xs" variant="ghost">
            <a href={preferencesHref}>
              <SettingsIcon aria-hidden />
              Notification preferences
            </a>
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function TabBody({
  tab,
  items,
  now,
  timeZone,
  loading,
  error,
  onRetry,
  freshIds,
  handlers,
}: {
  tab: NotificationTab;
  items: NotificationItem[];
  now: Date;
  timeZone: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  freshIds?: ReadonlySet<string>;
  handlers: Omit<Handlers, "onMarkAllRead"> & {
    categories?: NotificationCategories;
  };
}) {
  const copy = EMPTY_COPY[tab];
  const days = groupNotifications(items, timeZone);
  // Siblings glide down when a new row lands at the top.
  const register = useFlip(days.flatMap((d) => d.items.map((n) => n.id)));
  return (
    <ViewState
      label="notifications"
      count={items.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      skeleton="list"
      skeletonRows={4}
      empty={
        <EmptyState
          bordered={false}
          title={copy.title}
          description={copy.text}
          icon={BellIcon}
        />
      }
    >
      {days.map(({ day, items: dayItems }) => (
        <section key={day} aria-label={dayLabel(day, now, timeZone)}>
          <h3 className="sticky top-0 z-10 border-b border-edge bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground">
            {relativeDayLabel(day, now, timeZone) ?? (
              // The key is already a calendar date in `timeZone`; noon UTC keeps that date.
              <LocalTime
                value={`${day}T12:00:00Z`}
                format="date"
                timeZone="UTC"
              />
            )}
          </h3>
          <ul className="divide-y divide-edge">
            {dayItems.map((n) => (
              <NotificationRow
                key={n.id}
                item={n}
                now={now}
                timeZone={timeZone}
                fresh={freshIds?.has(n.id)}
                rowRef={register(n.id)}
                {...handlers}
              />
            ))}
          </ul>
        </section>
      ))}
    </ViewState>
  );
}

const dayLabel = (day: string, now: Date, timeZone: string) =>
  relativeDayLabel(day, now, timeZone) ?? day;

export type NotificationCenterProps = Omit<
  NotificationPanelProps,
  "freshIds"
> & {
  /** Popover on desktop; a side sheet for narrow or mobile shells. */
  presentation?: "popover" | "sheet";
  /** Controlled open state, so the page can close it after `onOpen`. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function NotificationCenter({
  presentation = "popover",
  open,
  onOpenChange,
  className,
  ...panel
}: NotificationCenterProps) {
  const reference = panel.now ?? new Date();
  const visible = visibleNotifications(panel.items, reference);
  const unread = unreadCount(visible);
  const { announcement, pulse, fresh } = useArrivals(visible);
  const bellRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (pulse === 0) return;
    ringBell(bellRef.current);
    popBadge(badgeRef.current);
  }, [pulse]);

  const bell = (
    <IconButton
      variant="ghost"
      size="md"
      aria-label={bellLabel(unread)}
      icon={
        <span className="relative">
          <span ref={bellRef} className="block origin-top">
            <BellIcon />
          </span>
          {unread > 0 ? (
            <span
              ref={badgeRef}
              className="absolute -top-2 -right-2.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.625rem] leading-4 font-semibold text-primary-foreground tabular-nums"
            >
              {badgeText(unread)}
            </span>
          ) : null}
        </span>
      }
    />
  );

  let overlay: ReactNode;
  if (presentation === "sheet") {
    overlay = (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetTrigger asChild>{bell}</SheetTrigger>
        <SheetContent showCloseButton className="gap-0 p-0">
          <SheetTitle className="sr-only">Notifications</SheetTitle>
          <SheetDescription className="sr-only">
            Recent activity, grouped by day.
          </SheetDescription>
          <NotificationPanel
            {...panel}
            freshIds={fresh}
            className="h-full pt-8"
          />
        </SheetContent>
      </Sheet>
    );
  } else {
    overlay = (
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>{bell}</PopoverTrigger>
        <PopoverContent
          align="end"
          aria-label="Notifications"
          className="flex max-h-[min(80vh,32rem)] w-[min(24rem,calc(100vw-2rem))] flex-col p-0"
        >
          <NotificationPanel {...panel} freshIds={fresh} className="flex-1" />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <span
      data-slot="notification-center"
      className={cn("inline-flex", className)}
    >
      {overlay}
      <output className="sr-only" aria-live="polite">
        {announcement}
      </output>
    </span>
  );
}

const FRESH_MS = 8000;
const NO_IDS: ReadonlySet<string> = new Set();

function useArrivals(visible: readonly NotificationItem[]) {
  const seen = useRef<Set<string> | null>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const [state, setState] = useState({
    announcement: "",
    pulse: 0,
    fresh: NO_IDS,
  });
  const signature = visible.map((n) => n.id).join("\u0000");
  // Depends on the id signature, since `visible` is a fresh array on each render.
  useEffect(() => {
    const arrived = newArrivals(seen.current, visible);
    const text = announceNew(seen.current, visible);
    seen.current = new Set(visible.map((n) => n.id));
    if (arrived.length === 0 || !text) return;
    const ids = arrived.map((n) => n.id);
    setState((s) => ({
      announcement: text,
      pulse: s.pulse + 1,
      fresh: new Set([...s.fresh, ...ids]),
    }));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setState((s) => ({
        ...s,
        fresh: new Set([...s.fresh].filter((id) => !ids.includes(id))),
      }));
    }, FRESH_MS);
    timers.current.add(timer);
  }, [signature]);
  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const t of pending) clearTimeout(t);
    };
  }, []);
  return state;
}
