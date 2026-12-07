"use client";

import { ArrowLeftRightIcon } from "lucide-react";
import {
  type ComponentType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import type { StatusTone } from "@/registry/bases/radix/components/status-tone-logic";

import { Amount } from "@/registry/bases/radix/components/amount";
import {
  ALL_KINDS,
  type DaySubtotal,
  filterAnnouncement,
  filterEntries,
  formatUnits,
  groupLedger,
  kindCounts,
  type LedgerEntry,
  statusText,
} from "@/registry/bases/radix/components/ledger-feed-logic";
import { LoadMore } from "@/registry/bases/radix/components/load-more";
import { LocalTime } from "@/registry/bases/radix/components/local-time";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Badge, TONE_VAR } from "@/registry/bases/radix/ui/badge";

export type {
  LedgerEntry,
  LedgerStatus,
} from "@/registry/bases/radix/components/ledger-feed-logic";

export type LedgerKind = {
  value: string;
  label: string;
  icon?: ReactNode;
  /** Colour of the icon tile; defaults to green for credits and neutral for debits. */
  tone?: StatusTone;
};

export type LedgerFeedProps = {
  entries: readonly LedgerEntry[];
  kinds?: readonly LedgerKind[];
  /** Selected kind, or "all". Leave out to let the feed keep it. */
  filter?: string;
  onFilterChange?(kind: string): void;
  /** Shows the balance after each entry. */
  showBalance?: boolean;
  showDaySubtotal?: boolean;
  /** IANA zone used to split entries into days. */
  timeZone?: string;
  /** What "today" is, for the day headings. */
  now?: Date;
  locale?: string;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?(): void;
  loadMoreLabel?: string;
  loading?: boolean;
  /** Shown when there are no entries at all. */
  emptyState?: ReactNode;
  error?: string | null;
  onRetry?(): void;
  /** Makes each title a button that calls this. */
  onEntryClick?(entry: LedgerEntry): void;
  /** Component used for entries with an `href`, e.g. your router's link. */
  linkComponent?: ComponentType<{
    href: string;
    className?: string;
    children?: ReactNode;
  }>;
  /** Replaces the default row content. */
  renderEntry?(entry: LedgerEntry): ReactNode;
  /** Name of the list for screen readers. */
  ariaLabel: string;
  density?: "compact" | "balanced";
  className?: string;
};

function EntryIcon({
  entry,
  kind,
}: {
  entry: LedgerEntry;
  kind: LedgerKind | undefined;
}) {
  const tone = kind?.tone ?? (entry.amount > 0 ? "success" : "neutral");
  return (
    <span
      aria-hidden="true"
      data-slot="ledger-icon"
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full bg-[var(--tone-soft)] text-[color:var(--tone)] [&_svg]:size-4",
        TONE_VAR[tone],
      )}
    >
      {kind?.icon ?? <ArrowLeftRightIcon />}
    </span>
  );
}

function EntryAmount({
  entry,
  locale,
  balance,
}: {
  entry: LedgerEntry;
  locale?: string;
  balance?: boolean;
}) {
  const value = balance ? entry.balanceAfter : entry.amount;
  if (value === undefined) return null;
  if (entry.currency) {
    return (
      <Amount
        value={value}
        currency={entry.currency}
        locale={locale}
        display={balance ? "plain" : "signed"}
        tone={balance ? "none" : "auto"}
        counted={balance ? true : !entry.status}
        weight={balance ? "normal" : "medium"}
      />
    );
  }
  const f = formatUnits(value, { unit: entry.unit, locale, signed: !balance });
  const muted = !balance && entry.status;
  return (
    <span
      className={cn(
        "whitespace-nowrap tabular-nums",
        !balance && "font-medium",
        !balance && !muted && value > 0 && "text-success",
        !balance && !muted && value < 0 && "text-destructive",
        muted && "text-muted-foreground",
        entry.status === "reversed" && !balance && "line-through",
      )}
    >
      <bdi aria-hidden="true">{f.text}</bdi>
      <span className="sr-only">{f.srText}</span>
    </span>
  );
}

function Subtotal({
  items,
  locale,
}: {
  items: DaySubtotal[];
  locale?: string;
}) {
  return (
    <span
      data-slot="ledger-subtotal"
      className="flex shrink-0 items-center gap-2 text-xs font-normal text-muted-foreground"
    >
      <span>Net</span>
      {items.map((s) =>
        s.currency ? (
          <Amount
            key={s.currency}
            value={s.total}
            currency={s.currency}
            locale={locale}
            display="signed"
            tone="auto"
            size="inherit"
          />
        ) : (
          <span key={s.unit ?? ""} className="tabular-nums">
            {formatUnits(s.total, { unit: s.unit, locale }).text}
          </span>
        ),
      )}
    </span>
  );
}

function DefaultRow({
  entry,
  kind,
  props,
}: {
  entry: LedgerEntry;
  kind: LedgerKind | undefined;
  props: Pick<
    LedgerFeedProps,
    | "showBalance"
    | "locale"
    | "timeZone"
    | "now"
    | "onEntryClick"
    | "linkComponent"
  >;
}) {
  const { showBalance, locale, timeZone, now, onEntryClick, linkComponent } =
    props;
  const Link = linkComponent;
  const status = statusText(entry);
  const stretch =
    "outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset";
  const title = onEntryClick ? (
    <button
      type="button"
      onClick={() => onEntryClick(entry)}
      className={cn("text-left font-medium hover:underline", stretch)}
    >
      {entry.title}
    </button>
  ) : entry.href ? (
    Link ? (
      <Link
        href={entry.href}
        className={cn("font-medium hover:underline", stretch)}
      >
        {entry.title}
      </Link>
    ) : (
      <a
        href={entry.href}
        className={cn("font-medium hover:underline", stretch)}
      >
        {entry.title}
      </a>
    )
  ) : (
    <span className="font-medium">{entry.title}</span>
  );
  const time = entry.at ? (
    <LocalTime
      value={entry.at}
      format="time"
      timeZone={timeZone}
      locale={locale}
      now={now}
    />
  ) : null;
  return (
    <>
      <EntryIcon entry={entry} kind={kind} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
          {title}
          {status ? (
            <Badge
              variant={
                entry.status === "failed"
                  ? "danger"
                  : entry.status === "pending"
                    ? "warning"
                    : "neutral"
              }
            >
              {status}
            </Badge>
          ) : null}
        </div>
        {entry.description ? (
          <div className="text-xs text-muted-foreground">
            {entry.description}
          </div>
        ) : null}
        {entry.meta ? (
          <div className="text-xs text-muted-foreground">{entry.meta}</div>
        ) : null}
        {time ? (
          <div className="text-xs text-muted-foreground @2xl/ledger:hidden">
            {time}
          </div>
        ) : null}
      </div>
      <div className="hidden w-20 text-right text-xs text-muted-foreground @2xl/ledger:block">
        {time}
      </div>
      <div className="flex flex-col items-end gap-0.5 text-sm">
        <EntryAmount entry={entry} locale={locale} />
        {showBalance && entry.balanceAfter !== undefined ? (
          <span className="text-xs text-muted-foreground">
            Balance <EntryAmount entry={entry} locale={locale} balance />
          </span>
        ) : null}
      </div>
    </>
  );
}

export function LedgerFeed({
  entries,
  kinds = [],
  filter,
  onFilterChange,
  showBalance,
  showDaySubtotal,
  timeZone = "UTC",
  now,
  locale,
  hasMore,
  loadingMore,
  onLoadMore,
  loadMoreLabel = "Load older",
  loading,
  emptyState,
  error,
  onRetry,
  onEntryClick,
  linkComponent,
  renderEntry,
  ariaLabel,
  density = "balanced",
  className,
}: LedgerFeedProps) {
  const [own, setOwn] = useState(ALL_KINDS);
  const active = filter ?? own;
  const setFilter = (kind: string) => {
    setOwn(kind);
    onFilterChange?.(kind);
  };
  const [status, setStatus] = useState("");
  const previous = useRef(entries.length);

  useEffect(() => {
    if (previous.current > 0 && entries.length > previous.current) {
      setStatus(`${entries.length - previous.current} older entries loaded`);
    }
    previous.current = entries.length;
  }, [entries.length]);

  const counts = kindCounts(entries);
  const shown = filterEntries(entries, active);
  const days = groupLedger(shown, { timeZone, now });
  const kindOf = (value: string) => kinds.find((k) => k.value === value);
  const options = [
    { value: ALL_KINDS, label: "All", count: counts[ALL_KINDS] },
    ...kinds.map((k) => ({
      value: k.value,
      label: k.label,
      count: counts[k.value] ?? 0,
    })),
  ];
  const rowProps = {
    showBalance,
    locale,
    timeZone,
    now,
    onEntryClick,
    linkComponent,
  };

  return (
    <div
      data-slot="ledger-feed"
      className={cn("@container/ledger flex min-w-0 flex-col gap-3", className)}
    >
      {kinds.length > 0 ? (
        <SegmentedControl
          label="Filter entries by kind"
          value={active}
          options={options}
          onChange={(kind) => {
            setFilter(kind);
            setStatus(
              filterAnnouncement(
                filterEntries(entries, kind).length,
                kind === ALL_KINDS ? null : (kindOf(kind)?.label ?? kind),
              ),
            );
          }}
        />
      ) : null}
      <ViewState
        label="entries"
        count={shown.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        empty={emptyState}
        noResults={
          active !== ALL_KINDS && entries.length > 0
            ? { onClear: () => setFilter(ALL_KINDS) }
            : undefined
        }
      >
        <div className="flex flex-col gap-4">
          {days.map((day) => (
            <section
              key={day.day}
              aria-labelledby={`ledger-${day.day}`}
              data-slot="ledger-day"
            >
              <h3
                id={`ledger-${day.day}`}
                className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-edge bg-background/95 px-1 py-1.5 text-xs font-semibold text-muted-foreground backdrop-blur"
              >
                <span>{day.label}</span>
                {showDaySubtotal && day.subtotal.length > 0 ? (
                  <Subtotal items={day.subtotal} locale={locale} />
                ) : null}
              </h3>
              <ul
                aria-label={`${ariaLabel}, ${day.label}`}
                className="m-0 list-none p-0"
              >
                {day.entries.map((entry) => (
                  <li
                    key={entry.id}
                    data-slot="ledger-entry"
                    data-status={entry.status}
                    className={cn(
                      "relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 border-b border-edge/60 px-1 last:border-b-0 @2xl/ledger:grid-cols-[auto_minmax(0,1fr)_auto_auto]",
                      density === "compact" ? "py-1.5" : "py-3",
                    )}
                  >
                    {renderEntry ? (
                      renderEntry(entry)
                    ) : (
                      <DefaultRow
                        entry={entry}
                        kind={kindOf(entry.kind)}
                        props={rowProps}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {hasMore && onLoadMore ? (
            <LoadMore
              hasMore
              loading={Boolean(loadingMore)}
              onLoadMore={onLoadMore}
              label={loadMoreLabel}
            />
          ) : entries.length > 0 && hasMore === false ? (
            <p className="text-center text-xs text-muted-foreground">
              Start of history
            </p>
          ) : null}
        </div>
      </ViewState>
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  );
}
