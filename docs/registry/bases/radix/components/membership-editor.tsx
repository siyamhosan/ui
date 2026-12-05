"use client";

import { PlusIcon, UserMinusIcon } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";

import type { Option } from "@/registry/bases/radix/components/option-card";
import type { OutcomeResult } from "@/registry/bases/radix/components/outcome-flow-logic";

import { Callout } from "@/registry/bases/radix/components/callout";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import { EntityIdentity } from "@/registry/bases/radix/components/entity-identity";
import {
  EntityPicker,
  type EntityPickerProps,
} from "@/registry/bases/radix/components/entity-picker";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import {
  notifyMemberNavigate,
  type RemoveConfirmCopy,
  removeCopy,
} from "@/registry/bases/radix/components/membership-editor-logic";
import { SelectField } from "@/registry/bases/radix/components/select-field";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type Membership = {
  id: string;
  name: string;
  secondary?: string;
  imageUrl?: string | null;
  thumbUrl?: string | null;
  role: string;
  /** Why this row cannot be changed or removed (e.g. "Last owner"). */
  lockedReason?: string;
  /** Makes the name a link to the member's own page. */
  href?: string;
  /** Extra line under the name, e.g. joined date or a status badge. */
  meta?: ReactNode;
};

export function MembershipEditor({
  members,
  roles,
  search,
  onAdd,
  onRoleChange,
  onRemove,
  canWrite = true,
  loading,
  error,
  onRetry,
  noun = "member",
  defaultRole,
  removeConfirm,
  addFooter,
  onNavigate,
  className,
}: {
  members: readonly Membership[];
  roles: readonly Option[];
  search: EntityPickerProps["search"];
  onAdd(entityId: string, role: string): void | Promise<void>;
  onRoleChange(id: string, role: string): void | Promise<void>;
  onRemove(id: string): OutcomeResult | Promise<OutcomeResult>;
  /** Read-only when false: roles show as text, no add row or remove. */
  canWrite?: boolean;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** Singular noun for copy, e.g. "player". */
  noun?: string;
  defaultRole?: string;
  /** Words for the remove dialog; strings or functions of the member. */
  removeConfirm?: RemoveConfirmCopy<Membership>;
  /** Under the add row, e.g. "Players must be registered first". */
  addFooter?: ReactNode;
  /** Called with the click event when a member's link is followed; call `event.preventDefault()` to run navigation through a leave guard. */
  onNavigate?(member: Membership, event: { preventDefault(): void }): void;
  className?: string;
}) {
  const [pending, setPending] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [removing, setRemoving] = useState<{
    member: Membership;
    open: boolean;
  } | null>(null);
  const [pick, setPick] = useState<string[]>([]);
  const [newRole, setNewRole] = useState(defaultRole ?? roles[0]?.value ?? "");
  const [adding, setAdding] = useState(false);

  const taken = useMemo(() => new Set(members.map((m) => m.id)), [members]);
  const searchFree: EntityPickerProps["search"] = async (q, signal) =>
    (await search(q, signal)).filter((o) => !taken.has(o.value));

  const run = async (id: string, task: () => void | Promise<void>) => {
    setPending(id);
    setFailure(null);
    try {
      await task();
    } catch (error_) {
      setFailure(
        error_ instanceof Error
          ? error_.message
          : "Could not save that change.",
      );
    } finally {
      setPending(null);
    }
  };

  const add = async () => {
    const id = pick[0];
    if (!id || adding) return;
    setAdding(true);
    setFailure(null);
    try {
      await onAdd(id, newRole);
      setPick([]);
    } catch (error_) {
      setFailure(
        error_ instanceof Error
          ? error_.message
          : `Could not add that ${noun}.`,
      );
    } finally {
      setAdding(false);
    }
  };

  const roleLabel = (v: string) => roles.find((r) => r.value === v)?.label ?? v;

  return (
    <div
      data-slot="membership-editor"
      className={cn("grid min-w-0 gap-3", className)}
    >
      {failure ? (
        <Callout
          tone="error"
          title="Could not save"
          dismissible
          onDismiss={() => setFailure(null)}
        >
          {failure}
        </Callout>
      ) : null}
      <ViewState
        label={`${noun}s`}
        count={members.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeleton="list"
        skeletonRows={3}
        emptyState={{ title: `No ${noun}s yet` }}
      >
        <ul className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
          {members.map((m) => {
            const locked = !canWrite || Boolean(m.lockedReason);
            return (
              <li
                key={m.id}
                aria-busy={pending === m.id || undefined}
                className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2"
              >
                {/* Observes only clicks that reach the inner link. */}
                <div
                  className="min-w-40 flex-1"
                  onClick={(e) =>
                    notifyMemberNavigate(
                      onNavigate,
                      m,
                      e,
                      Boolean((e.target as HTMLElement).closest("a[href]")),
                    )
                  }
                >
                  <EntityIdentity
                    name={m.name}
                    secondary={m.secondary}
                    imageUrl={m.imageUrl}
                    thumbUrl={m.thumbUrl}
                    href={m.href}
                    size="sm"
                  />
                  {m.meta ? (
                    <div className="mt-0.5 min-w-0 text-xs text-muted-foreground">
                      {m.meta}
                    </div>
                  ) : null}
                </div>
                {locked ? (
                  <span className="text-sm text-muted-foreground">
                    {roleLabel(m.role)}
                    {m.lockedReason ? ` · ${m.lockedReason}` : ""}
                  </span>
                ) : (
                  <SelectField
                    label={`Role for ${m.name}`}
                    hideLabel
                    size="sm"
                    className="w-40"
                    options={roles}
                    value={m.role}
                    disabled={pending === m.id}
                    onChange={(role) =>
                      role !== m.role &&
                      void run(m.id, () => onRoleChange(m.id, role))
                    }
                  />
                )}
                {canWrite ? (
                  <IconButton
                    aria-label={`Remove ${m.name}`}
                    icon={<UserMinusIcon />}
                    tooltip
                    tooltipLabel={m.lockedReason ?? `Remove ${m.name}`}
                    disabled={Boolean(m.lockedReason) || pending === m.id}
                    onClick={() => setRemoving({ member: m, open: true })}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      </ViewState>
      {canWrite ? (
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end">
          <EntityPicker
            label={`Add ${noun}`}
            value={pick}
            onValueChange={setPick}
            search={searchFree}
            placeholder={`Search ${noun}s…`}
            disabled={adding}
          />
          <SelectField
            label="Role"
            options={roles}
            value={newRole}
            onChange={setNewRole}
            disabled={adding}
          />
          <LoadingButton
            type="button"
            loading={adding}
            reason={
              pick.length === 0
                ? "Choose at least one person to add."
                : undefined
            }
            onClick={() => void add()}
          >
            <PlusIcon aria-hidden /> Add
          </LoadingButton>
        </div>
      ) : null}
      {canWrite && addFooter ? (
        <div className="text-xs text-muted-foreground">{addFooter}</div>
      ) : null}
      {/* One dialog for the list: a removed row would take its own with it. */}
      <ConfirmDialog
        open={removing?.open ?? false}
        onOpenChange={(open) => setRemoving((r) => (r ? { ...r, open } : r))}
        destructive
        {...removeCopy(removing?.member, noun, removeConfirm)}
        onConfirm={async () => {
          if (removing) return onRemove(removing.member.id);
        }}
      />
    </div>
  );
}
