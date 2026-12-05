"use client";

import { ExternalLinkIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { type ReactNode, useState } from "react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { Hint, TruncatedText } from "@/registry/bases/radix/components/hint";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  ViewState,
  type ViewStateProps,
} from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type CopyLink = {
  id: string;
  label: string;
  /** What Copy writes and Open visits: a link, or any text to hand over such as a token. */
  url: string | null;
  description?: string;
  /** Hides the open-in-new-tab link (e.g. a feed URL that is not a page). */
  noOpen?: boolean;
  /** When set, Copy and Open are disabled and this explains why (e.g. "Token revoked"). */
  disabledReason?: string;
  /** A link that works as a password, shown as dots until revealed and opened by script, not an `href`. */
  secret?: boolean;
  /** A control that feeds this link (a picker), under its label. */
  control?: ReactNode;
};

const MASK = "•".repeat(12);

export function CopyLinkList({
  links,
  label = "links",
  loading,
  error,
  onRetry,
  emptyState,
  density = "default",
  className,
}: {
  links: readonly CopyLink[];
  /** Plural noun: list name and default empty copy. */
  label?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyState?: Partial<NonNullable<ViewStateProps["emptyState"]>>;
  /** compact: the label and its description share a line (a narrow side column). */
  density?: "default" | "compact";
  className?: string;
}) {
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setShown((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const compact = density === "compact";
  return (
    <ViewState
      label={label}
      count={links.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyState={{
        size: "sm",
        ...emptyState,
        title: emptyState?.title ?? `No ${label}`,
      }}
      className={className}
    >
      <ul
        data-slot="copy-link-list"
        aria-label={label}
        className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
      >
        {links.map((l) => {
          const off = l.disabledReason !== undefined || l.url === null;
          const hidden = !!l.secret && !shown.has(l.id);
          const url = l.url;
          return (
            <li
              key={l.id}
              data-secret={l.secret || undefined}
              className={cn(
                "flex min-w-0 flex-col px-3",
                compact ? "gap-1 py-2" : "gap-1.5 py-2.5",
              )}
            >
              <div className="flex min-w-0 items-center gap-x-2">
                <div className="min-w-0 flex-1">
                  {compact ? (
                    <p className="flex min-w-0 items-baseline gap-2">
                      <span className="shrink-0 text-sm font-medium">
                        {l.label}
                      </span>
                      {l.description ? (
                        <TruncatedText className="text-xs text-muted-foreground">
                          {l.description}
                        </TruncatedText>
                      ) : null}
                    </p>
                  ) : (
                    <>
                      <p className="truncate text-sm font-medium">{l.label}</p>
                      {l.description ? (
                        <p className="truncate text-xs text-muted-foreground">
                          {l.description}
                        </p>
                      ) : null}
                    </>
                  )}
                  {url === null || off ? (
                    l.disabledReason ? (
                      <p
                        data-slot="disabled-reason"
                        className="text-xs text-muted-foreground"
                      >
                        {l.disabledReason}
                      </p>
                    ) : null
                  ) : hidden ? (
                    <output
                      data-slot="masked-link"
                      aria-live="off"
                      className="block truncate font-mono text-xs text-muted-foreground"
                    >
                      <span className="sr-only">Hidden</span>
                      <span aria-hidden>{MASK}</span>
                    </output>
                  ) : (
                    <Hint content={url} onlyWhenTruncated>
                      <code className="block truncate font-mono text-xs text-muted-foreground">
                        {url}
                      </code>
                    </Hint>
                  )}
                </div>
                {url === null || off ? null : (
                  <div className="flex shrink-0 items-center gap-0.5">
                    {l.secret ? (
                      <IconButton
                        aria-label={`${hidden ? "Show" : "Hide"} ${l.label}`}
                        icon={hidden ? <EyeIcon /> : <EyeOffIcon />}
                        tooltip
                        onClick={() => toggle(l.id)}
                      />
                    ) : null}
                    <CopyButton value={url} label={`Copy ${l.label}`} />
                    {l.noOpen ? null : (
                      <Hint content={`Open ${l.label}`}>
                        {l.secret ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Open ${l.label} in a new tab`}
                            onClick={() =>
                              window.open(url, "_blank", "noopener,noreferrer")
                            }
                          >
                            <ExternalLinkIcon aria-hidden />
                          </Button>
                        ) : (
                          <Button asChild variant="ghost" size="icon-sm">
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Open ${l.label} in a new tab`}
                            >
                              <ExternalLinkIcon aria-hidden />
                            </a>
                          </Button>
                        )}
                      </Hint>
                    )}
                  </div>
                )}
              </div>
              {l.control ? <div className="min-w-0">{l.control}</div> : null}
            </li>
          );
        })}
      </ul>
    </ViewState>
  );
}
