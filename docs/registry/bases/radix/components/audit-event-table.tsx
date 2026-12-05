"use client";

import { DownloadIcon } from "lucide-react";
import { type RefObject, useRef, useState } from "react";

import {
  actionOptions,
  activeAuditFilters,
  actorLabel,
  type AuditEvent,
  type AuditFilters,
  type AuditRange,
  clearAuditFilter,
  NO_FILTERS,
  RANGES,
  SEVERITY,
} from "@/registry/bases/radix/components/audit-event-logic";
import { ChangeDiff } from "@/registry/bases/radix/components/change-diff";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  ActiveFilters,
  FilterBar,
  FilterSearch,
  FilterSelect,
} from "@/registry/bases/radix/components/filter-bar";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import { ItemPager } from "@/registry/bases/radix/components/item-pager";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { LocalTime } from "@/registry/bases/radix/components/local-time";
import {
  MetaItem,
  MetaList,
} from "@/registry/bases/radix/components/meta-list";
import { PaginationBar } from "@/registry/bases/radix/components/pagination-bar";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/registry/bases/radix/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

export type {
  AuditEvent,
  AuditFilters,
} from "@/registry/bases/radix/components/audit-event-logic";

export function EventDetailSheet({
  event,
  onClose,
  pager,
  returnFocusRef,
}: {
  event: AuditEvent | null;
  onClose(): void;
  pager?: { index: number; total: number; onPrev(): void; onNext(): void };
  returnFocusRef?: RefObject<HTMLElement | null>;
}) {
  const hasDiff = Boolean(event?.before || event?.after);
  return (
    <Sheet open={event !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        data-slot="event-detail-sheet"
        className="gap-0 sm:max-w-lg"
        onCloseAutoFocus={(e) => {
          const el = returnFocusRef?.current;
          if (el?.isConnected) {
            e.preventDefault();
            el.focus();
          }
        }}
      >
        {event ? (
          <>
            <SheetHeader className="border-b border-edge pr-12">
              <SheetTitle className="font-mono">
                <TruncatedText>{event.action}</TruncatedText>
              </SheetTitle>
              <SheetDescription asChild>
                {/* Fixed row height and badge slot: stepping between events must not move the pager. */}
                <div className="flex h-8 items-center gap-3">
                  <span className="inline-flex w-24 shrink-0">
                    <StatusBadge
                      tone={SEVERITY[event.severity].tone}
                      label={SEVERITY[event.severity].label}
                      density="compact"
                    />
                  </span>
                  {pager ? <ItemPager {...pager} label="event" /> : null}
                </div>
              </SheetDescription>
            </SheetHeader>
            <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-4">
              <MetaList>
                <MetaItem label="Actor" copy={event.actor.id}>
                  {actorLabel(event.actor)}
                  {event.actor.role ? (
                    <span className="text-muted-foreground">
                      {" "}
                      · {event.actor.role}
                    </span>
                  ) : null}
                </MetaItem>
                <MetaItem label="When">
                  <span className="tabular-nums">
                    <LocalTime value={event.at} format="datetime" />
                  </span>
                </MetaItem>
                <MetaItem label="Target" mono copy={event.target.id}>
                  {event.target.type} · {event.target.id}
                </MetaItem>
                <MetaItem label="Reason" placeholder="No reason recorded">
                  {event.reason}
                </MetaItem>
              </MetaList>
              {hasDiff ? (
                <section className="grid gap-2">
                  <h3 className="text-sm font-medium">Changes</h3>
                  <ChangeDiff before={event.before} after={event.after} />
                </section>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No field changes were recorded for this event.
                </p>
              )}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

export function AuditEventTable({
  events,
  actions,
  total,
  filters,
  onFiltersChange,
  loading,
  error,
  onRetry,
  paging,
  onExport,
  exporting,
  className,
}: {
  /** The current page of events, already filtered. */
  events: readonly AuditEvent[];
  /** Every action the log can contain, for the Action filter; defaults to the actions on this page. */
  actions?: readonly string[];
  /** Matching events across all pages. */
  total: number;
  filters: AuditFilters;
  onFiltersChange(next: AuditFilters): void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  paging?: { page: number; pageSize: number; onPageChange(page: number): void };
  onExport?: () => void;
  exporting?: boolean;
  className?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const index = events.findIndex((e) => e.id === openId);
  const selected = index >= 0 ? (events[index] ?? null) : null;
  const chips = activeAuditFilters(filters);
  const set = <K extends keyof AuditFilters>(key: K, value: AuditFilters[K]) =>
    onFiltersChange({ ...filters, [key]: value });

  const open = (id: string, from: HTMLElement) => {
    opener.current = from;
    setOpenId(id);
  };

  return (
    <div
      data-slot="audit-event-table"
      className={cn("grid min-w-0 gap-3", className)}
    >
      <FilterBar>
        <FilterSearch
          value={filters.query}
          onValueChange={(v) => set("query", v)}
          placeholder="Search actor, target or reason"
          className="min-w-48 flex-1"
        />
        <FilterSelect
          label="Action"
          value={filters.action}
          onValueChange={(v) => set("action", v)}
          options={actionOptions(events, actions, filters.action)}
          allLabel="All actions"
        />
        <FilterSelect
          label="Severity"
          value={filters.severity}
          onValueChange={(v) => set("severity", v)}
          options={Object.entries(SEVERITY).map(([value, s]) => ({
            value,
            label: s.label,
          }))}
          allLabel="All severities"
        />
        <FilterSelect
          label="Range"
          value={filters.range === "all" ? "" : filters.range}
          onValueChange={(v) => set("range", (v || "all") as AuditRange)}
          options={RANGES.filter((r) => r.value !== "all").map((r) => ({
            value: r.value,
            label: r.label,
          }))}
          allLabel="All time"
        />
      </FilterBar>
      <ActiveFilters
        filters={chips}
        onRemove={(key) => onFiltersChange(clearAuditFilter(filters, key))}
        onClearAll={() => onFiltersChange(NO_FILTERS)}
        resultCount={loading ? undefined : total}
        resultLabel={total === 1 ? "event" : "events"}
        actions={
          onExport ? (
            <LoadingButton
              size="sm"
              variant="outline"
              loading={exporting}
              loadingText="Exporting"
              onClick={onExport}
            >
              <DownloadIcon aria-hidden />
              Export
            </LoadingButton>
          ) : undefined
        }
      />
      <ViewState
        label="events"
        count={events.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeleton="table"
        skeletonRows={6}
        empty={
          <EmptyState
            size="md"
            title="No audit events yet"
            description="Actions taken by team members will be recorded here."
          />
        }
        noResults={
          chips.length > 0
            ? {
                activeCount: chips.length,
                onClear: () => onFiltersChange(NO_FILTERS),
              }
            : undefined
        }
      >
        <div className="min-w-0 overflow-x-auto rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
          <Table className="min-w-[44rem]">
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((e) => (
                <TableRow
                  key={e.id}
                  data-state={e.id === openId ? "selected" : undefined}
                  className="cursor-pointer"
                  onClick={(ev) =>
                    open(
                      e.id,
                      ev.currentTarget.querySelector("button") ??
                        ev.currentTarget,
                    )
                  }
                >
                  <TableCell className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                    <LocalTime value={e.at} format="datetime" />
                  </TableCell>
                  <TableCell className="max-w-40 truncate">
                    {actorLabel(e.actor)}
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      aria-label={`Open details for ${e.action}`}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        open(e.id, ev.currentTarget);
                      }}
                      className="cursor-pointer rounded-sm font-mono text-[13px] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {e.action}
                    </button>
                  </TableCell>
                  <TableCell className="max-w-48 truncate font-mono text-[13px] text-muted-foreground">
                    {e.target.id}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      tone={SEVERITY[e.severity].tone}
                      label={SEVERITY[e.severity].label}
                      density="compact"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </ViewState>
      {paging && total > 0 ? (
        <PaginationBar
          page={paging.page}
          total={total}
          pageSize={paging.pageSize}
          onPageChange={paging.onPageChange}
          label="events"
          busy={loading}
        />
      ) : null}
      <EventDetailSheet
        event={selected}
        onClose={() => setOpenId(null)}
        returnFocusRef={opener}
        pager={{
          index,
          total: events.length,
          onPrev: () => setOpenId(events[index - 1]?.id ?? openId),
          onNext: () => setOpenId(events[index + 1]?.id ?? openId),
        }}
      />
    </div>
  );
}
