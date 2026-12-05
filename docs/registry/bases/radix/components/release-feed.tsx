"use client";

import { ChevronDownIcon, SearchIcon } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { NoResultsState } from "@/registry/bases/radix/components/empty-state";
import { LocalTime } from "@/registry/bases/radix/components/local-time";
import {
  filterReleases,
  type Release,
  RELEASE_TYPES,
  type ReleaseItem,
  type ReleaseType,
  splitFixes,
} from "@/registry/bases/radix/components/release-feed-logic";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/bases/radix/ui/collapsible";
import { Input } from "@/registry/bases/radix/ui/input";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/bases/radix/ui/toggle-group";

export type {
  Release,
  ReleaseItem,
  ReleaseType,
} from "@/registry/bases/radix/components/release-feed-logic";

export function ReleaseFeed({
  releases,
  filters = true,
  footer,
  loading,
  error,
  onRetry,
  className,
}: {
  releases: readonly Release[];
  /** Show the search box and change-type filter. Default true. */
  filters?: boolean;
  /** Below the list, e.g. a "Load older releases" button. */
  footer?: ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}) {
  const [q, setQ] = useState("");
  const [types, setTypes] = useState<ReleaseType[]>([]);
  const searchId = useId();
  const shown = filterReleases(releases, { q, types });
  const pending = shown.filter((r) => r.pending);
  const shipped = shown.filter((r) => !r.pending);
  const filtered = q.trim() !== "" || types.length > 0;
  const clear = () => {
    setQ("");
    setTypes([]);
  };

  return (
    <div
      data-slot="release-feed"
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      {filters ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-48 flex-1">
            <label htmlFor={searchId} className="sr-only">
              Search changes
            </label>
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={searchId}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search changes"
              className="pl-8"
            />
          </div>
          <ToggleGroup
            type="multiple"
            variant="outline"
            size="sm"
            aria-label="Filter by change type"
            value={types}
            onValueChange={(v) => setTypes(v as ReleaseType[])}
          >
            {(Object.keys(RELEASE_TYPES) as ReleaseType[]).map((t) => (
              <ToggleGroupItem key={t} value={t}>
                {RELEASE_TYPES[t].label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      ) : null}

      <output className="sr-only" aria-live="polite">
        {loading || error
          ? ""
          : `${shown.length} ${shown.length === 1 ? "release" : "releases"} shown`}
      </output>

      <ViewState
        label="releases"
        count={loading ? 0 : releases.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeleton="cards"
        skeletonRows={2}
      >
        {shown.length === 0 ? (
          <NoResultsState
            title="No matching changes"
            onClear={clear}
            activeCount={
              filtered ? (q.trim() ? 1 : 0) + types.length : undefined
            }
          />
        ) : (
          <div className="grid gap-4">
            {pending.length ? (
              <Group heading="Unreleased">
                {pending.map((r) => (
                  <ReleaseBlock key={r.version} release={r} />
                ))}
              </Group>
            ) : null}
            {shipped.length ? (
              <Group heading={pending.length ? "Released" : undefined}>
                {shipped.map((r) => (
                  <ReleaseBlock key={r.version} release={r} />
                ))}
              </Group>
            ) : null}
          </div>
        )}
      </ViewState>
      {footer ? <div data-slot="release-feed-footer">{footer}</div> : null}
    </div>
  );
}

function Group({
  heading,
  children,
}: {
  heading?: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4">
      {heading ? (
        <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {heading}
        </h3>
      ) : null}
      {children}
    </section>
  );
}

function ReleaseBlock({ release }: { release: Release }) {
  const { headline, fixes } = splitFixes(release.items);
  return (
    <article
      data-slot="release"
      data-pending={release.pending || undefined}
      className="grid min-w-0 gap-3 rounded-lg border border-edge bg-surface p-4 shadow-[var(--depth-sm)]"
    >
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className="font-mono text-sm font-semibold">v{release.version}</h4>
        {release.title ? (
          <span className="min-w-0 text-sm font-medium break-words">
            {release.title}
          </span>
        ) : null}
        {release.pending ? (
          <StatusBadge tone="warning" label="In progress" density="compact" />
        ) : release.releasedAt ? (
          <LocalTime
            value={release.releasedAt}
            format="date"
            className="text-xs text-muted-foreground"
          />
        ) : null}
      </header>
      {release.description ? (
        <p className="text-sm break-words text-muted-foreground">
          {release.description}
        </p>
      ) : null}
      {headline.length ? (
        <ul className="grid gap-3">
          {headline.map((i) => (
            <ChangeRow key={i.id} item={i} />
          ))}
        </ul>
      ) : null}
      {fixes.length ? (
        <Collapsible defaultOpen={headline.length === 0}>
          <CollapsibleTrigger className="group/fx flex cursor-pointer items-center gap-1 rounded-sm text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            <ChevronDownIcon
              aria-hidden
              className="size-3.5 transition-transform group-data-[state=closed]/fx:-rotate-90 motion-reduce:transition-none"
            />
            Fixes ({fixes.length})
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-2 grid gap-3">
              {fixes.map((i) => (
                <ChangeRow key={i.id} item={i} />
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </article>
  );
}

export function ChangeRow({ item }: { item: ReleaseItem }) {
  const t = item.type ? RELEASE_TYPES[item.type] : undefined;
  return (
    <li className="flex min-w-0 items-start gap-3">
      {t ? (
        <StatusBadge
          tone={t.tone}
          label={t.label}
          density="compact"
          className="mt-0.5 shrink-0"
        />
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium break-words">{item.title}</p>
        {item.body ? (
          <p className="text-sm break-words text-muted-foreground">
            {item.body}
          </p>
        ) : null}
      </div>
    </li>
  );
}
