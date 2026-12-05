"use client";

import { ChevronDownIcon, DownloadIcon, ExternalLinkIcon } from "lucide-react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { LocalTime } from "@/registry/bases/radix/components/local-time";
import { ChangeRow } from "@/registry/bases/radix/components/release-feed";
import { RELEASE_TYPES } from "@/registry/bases/radix/components/release-feed-logic";
import {
  type ListedRelease,
  releaseMarker,
  shortChecksum,
  sortReleases,
  typeCounts,
} from "@/registry/bases/radix/components/release-list-logic";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/bases/radix/ui/collapsible";

export type { ListedRelease } from "@/registry/bases/radix/components/release-list-logic";

export function ReleaseList({
  releases,
  currentVersion,
  loading,
  error,
  onRetry,
  className,
}: {
  releases: readonly ListedRelease[];
  /** Marked "Current"; every other shipped release reads as previous. */
  currentVersion?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}) {
  const sorted = sortReleases(releases);
  return (
    <ViewState
      label="releases"
      count={loading ? 0 : sorted.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      skeleton="list"
      skeletonRows={4}
      className={className}
    >
      <ul
        data-slot="release-list"
        className="relative divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
      >
        {sorted.map((r) => (
          <ReleaseRow
            key={r.version}
            release={r}
            marker={releaseMarker(r, currentVersion)}
          />
        ))}
      </ul>
    </ViewState>
  );
}

function ReleaseRow({
  release,
  marker,
}: {
  release: ListedRelease;
  marker: ReturnType<typeof releaseMarker>;
}) {
  const counts = typeCounts(release);
  const hasNotes = release.items.length > 0;
  const summary = (
    <>
      <span className="font-mono text-sm font-semibold">
        v{release.version}
      </span>
      {marker === "current" ? (
        <StatusBadge tone="success" label="Current" density="compact" />
      ) : marker === "pending" ? (
        <StatusBadge tone="warning" label="In progress" density="compact" />
      ) : null}
      {release.releasedAt ? (
        <LocalTime
          value={release.releasedAt}
          format="date"
          timeZone={release.dateZone}
          className="text-xs text-muted-foreground"
        />
      ) : null}
      {release.title ? (
        <span className="min-w-0 text-sm break-words">{release.title}</span>
      ) : null}
      <span className="flex flex-wrap gap-1">
        {counts.map((c) => (
          <StatusBadge
            key={c.type}
            tone={RELEASE_TYPES[c.type].tone}
            label={`${c.count} ${RELEASE_TYPES[c.type].label}`}
            density="compact"
            dot={false}
          />
        ))}
      </span>
    </>
  );
  return (
    <li
      data-slot="release-row"
      data-marker={marker}
      className={cn("min-w-0", marker === "pending" && "bg-muted/30")}
    >
      <Collapsible>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
          {hasNotes ? (
            <CollapsibleTrigger className="group/rel flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-sm py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ChevronDownIcon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-[var(--dur-base)] group-data-[state=closed]/rel:-rotate-90 motion-reduce:transition-none"
              />
              <span className="sr-only">Notes for</span>
              {summary}
            </CollapsibleTrigger>
          ) : (
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 py-1 pl-7">
              {summary}
              <span className="text-xs text-muted-foreground">No notes</span>
            </div>
          )}
          <ReleaseLinks release={release} pending={marker === "pending"} />
        </div>
        {hasNotes ? (
          <CollapsibleContent>
            <div className="grid gap-3 border-t border-edge bg-muted/20 px-4 py-3 pl-10">
              {release.description ? (
                <p className="text-sm text-muted-foreground">
                  {release.description}
                </p>
              ) : null}
              <ul className="grid gap-3">
                {release.items.map((i) => (
                  <ChangeRow key={i.id} item={i} />
                ))}
              </ul>
            </div>
          </CollapsibleContent>
        ) : null}
      </Collapsible>
    </li>
  );
}

function ReleaseLinks({
  release,
  pending,
}: {
  release: ListedRelease;
  pending: boolean;
}) {
  if (pending) return null;
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {release.changelogHref ? (
        <Button asChild size="xs" variant="ghost">
          <a href={release.changelogHref}>
            <ExternalLinkIcon aria-hidden />
            Changelog
            <span className="sr-only"> for v{release.version}</span>
          </a>
        </Button>
      ) : null}
      {release.checksum ? (
        <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
          <code className="font-mono">{shortChecksum(release.checksum)}</code>
          <CopyButton
            value={release.checksum}
            label={`Copy checksum for v${release.version}`}
            size="sm"
          />
        </span>
      ) : null}
      {release.downloadHref ? (
        <Button asChild size="xs" variant="outline">
          <a href={release.downloadHref} download>
            <DownloadIcon aria-hidden />
            Download
            <span className="sr-only"> v{release.version}</span>
            {release.sizeLabel ? (
              <span className="text-muted-foreground">{release.sizeLabel}</span>
            ) : null}
          </a>
        </Button>
      ) : null}
    </div>
  );
}
