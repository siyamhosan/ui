"use client";

import {
  FingerprintIcon,
  KeyRoundIcon,
  MonitorSmartphoneIcon,
  PlusIcon,
} from "lucide-react";
import { type ComponentType, useId, useRef, useState } from "react";

import {
  ActionRow,
  ActionRowLine,
  ActionRowList,
  ActionRowSkeleton,
} from "@/registry/bases/radix/components/action-row";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import {
  addedLabel,
  atCap,
  capLabel,
  type CredentialKind,
  lastUsedLabel,
  revocableOthers,
  revokeVerb,
} from "@/registry/bases/radix/components/credential-list-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import {
  RemovalAnnouncer,
  useFocusAfterRemoval,
} from "@/registry/bases/radix/components/use-focus-after-removal";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { Badge } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";

export type Credential = {
  id: string;
  kind: CredentialKind;
  name: string;
  /** The one in use right now; cannot be revoked here. */
  current?: boolean;
  /** Omit when the source does not report it; the "Added" part is then hidden. */
  createdAt?: string | null;
  /** `null` = tracked and never used ("never used"); omit = not tracked (hidden). */
  lastUsedAt?: string | null;
  /** Extra facts, e.g. IP or user agent. Truncate, never wrap. */
  details?: readonly string[];
};

const ICON: Record<
  CredentialKind,
  ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  passkey: FingerprintIcon,
  session: MonitorSmartphoneIcon,
  token: KeyRoundIcon,
};

export type CredentialListProps = {
  title: string;
  description?: string;
  items: readonly Credential[];
  /** Maximum allowed (passkeys). Shows "2 of 3 used" and blocks adding at the cap. */
  max?: number;
  /** Rejects with an Error to show its message inside the confirm dialog; omit it for a read-only list. */
  onRevoke?: (id: string) => Promise<void>;
  onRevokeOthers?: () => Promise<void>;
  add?: { label: string; onClick: () => void; disabledReason?: string };
  /** Title of the empty state. */
  emptyLabel?: string;
  /** Button text for the bulk revoke. */
  revokeOthersLabel?: string;
  loading?: boolean;
  /** Load failure message; replaces the list with a retry state. */
  error?: string | null;
  onRetry?: () => void;
  /** Fixed clock for stable demos. */
  now?: Date;
  className?: string;
};

export function CredentialList({
  title,
  description,
  items,
  max,
  onRevoke,
  onRevokeOthers,
  add,
  emptyLabel = "Nothing here yet",
  revokeOthersLabel = "Revoke all others",
  loading,
  error,
  onRetry,
  now,
  className,
}: CredentialListProps) {
  const others = revocableOthers(items);
  const capped = atCap(items.length, max);
  const addReason =
    add?.disabledReason ?? (capped ? "Limit reached." : undefined);
  const reasonId = useId();
  // One dialog for the whole list, outside the rows: a revoked row unmounts, and
  // its dialog would take the success screen with it.
  const [ask, setAsk] = useState<{ c?: Credential; open: boolean } | null>(
    null,
  );
  const listRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { announcement, noteRemoval } = useFocusAfterRemoval({
    listRef,
    containerRef,
    count: items.length,
  });
  const renderItem = (c: Credential) => {
    const Icon = ICON[c.kind];
    const verb = revokeVerb(c.kind);
    const used = lastUsedLabel(c.lastUsedAt);
    const parts = [
      addedLabel(c.createdAt) && c.createdAt ? (
        <span key="added">
          Added <RelativeTime value={c.createdAt} now={now} />
        </span>
      ) : null,
      used === "never" ? (
        <span key="used">never used</span>
      ) : used === "date" && c.lastUsedAt ? (
        <span key="used">
          last used <RelativeTime value={c.lastUsedAt} now={now} />
        </span>
      ) : null,
    ].filter(Boolean);
    const usage = parts.length ? (
      <>
        {parts[0]}
        {parts[1] ? (
          <>
            {" "}
            {"·"} {parts[1]}
          </>
        ) : null}
      </>
    ) : null;
    return (
      <ActionRow
        key={c.id}
        leading={
          <span className="grid size-8 place-items-center rounded-md bg-muted text-muted-foreground">
            <Icon aria-hidden className="size-4" />
          </span>
        }
        title={c.name}
        badges={c.current ? <Badge variant="success">Current</Badge> : null}
        trailing={
          c.current ? (
            <span className="text-xs text-muted-foreground">In use</span>
          ) : onRevoke ? (
            <Button
              variant="outline"
              size="sm"
              aria-label={`${verb} ${c.name}`}
              onClick={() => setAsk({ c, open: true })}
            >
              {verb}
            </Button>
          ) : null
        }
      >
        {usage ? <ActionRowLine>{usage}</ActionRowLine> : null}
        {c.details?.length ? (
          <ActionRowLine className="font-mono">
            {c.details.join(" · ")}
          </ActionRowLine>
        ) : null}
      </ActionRow>
    );
  };

  return (
    <SectionCard
      data-slot="credential-list"
      aria-busy={loading || undefined}
      title={title}
      description={
        max !== undefined && !loading
          ? `${description ?? ""} ${capLabel(items.length, max)}.`.trim()
          : description
      }
      className={className}
      bodyClassName="flex flex-col gap-3 p-3"
      footer={
        others.length > 0 && onRevokeOthers && !loading ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAsk({ open: true })}
          >
            {revokeOthersLabel}
          </Button>
        ) : undefined
      }
      actions={
        add ? (
          <span className="flex flex-col items-end gap-0.5">
            <Button
              size="sm"
              variant="outline"
              disabled={loading || Boolean(addReason)}
              aria-describedby={addReason ? reasonId : undefined}
              onClick={add.onClick}
            >
              <PlusIcon aria-hidden />
              {add.label}
            </Button>
            {addReason ? (
              <span id={reasonId} className="text-xs text-muted-foreground">
                {addReason}
              </span>
            ) : null}
          </span>
        ) : null
      }
    >
      <ViewState
        label="credentials"
        count={loading ? 0 : items.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeleton={
          <ActionRowList aria-hidden>
            <ActionRowSkeleton />
            <ActionRowSkeleton />
          </ActionRowList>
        }
        empty={
          <EmptyState
            size="sm"
            icon={KeyRoundIcon}
            title={emptyLabel}
            bordered={false}
          />
        }
      >
        <div ref={listRef}>
          <ActionRowList>{items.map(renderItem)}</ActionRowList>
        </div>
      </ViewState>
      <div ref={containerRef} tabIndex={-1} className="outline-none" />
      <RemovalAnnouncer message={announcement} />
      {ask ? (
        <ConfirmDialog
          open={ask.open}
          onOpenChange={(o) => {
            if (!o) setAsk((a) => (a ? { ...a, open: false } : a));
          }}
          destructive
          {...(ask.c
            ? {
                title: `${revokeVerb(ask.c.kind)} ${ask.c.name}?`,
                description:
                  ask.c.kind === "passkey"
                    ? "You can no longer sign in with this passkey."
                    : "Whoever holds it is signed out or loses access.",
                confirmLabel: revokeVerb(ask.c.kind),
                successTitle: `${ask.c.name} revoked`,
              }
            : {
                title: `${revokeOthersLabel}?`,
                description: `${others.length} other ${others.length === 1 ? "entry is" : "entries are"} revoked. The one in use stays active.`,
                confirmLabel: "Revoke",
                successTitle: "Revoked",
              })}
          onConfirm={async () => {
            const target = ask.c;
            if (!target) return onRevokeOthers?.();
            const index = items.findIndex((i) => i.id === target.id);
            await onRevoke?.(target.id);
            noteRemoval(index, target.name);
          }}
        />
      ) : null}
    </SectionCard>
  );
}
