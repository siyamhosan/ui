"use client";

import { MailIcon, SendIcon, UserMinusIcon, UsersIcon } from "lucide-react";
import { useRef, useState } from "react";

import {
  ActionMenu,
  type MenuAction,
} from "@/registry/bases/radix/components/action-menu";
import {
  ActionRow,
  ActionRowList,
  ActionRowSkeleton,
} from "@/registry/bases/radix/components/action-row";
import { Callout } from "@/registry/bases/radix/components/callout";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import {
  EmptyState,
  PrimaryButton,
} from "@/registry/bases/radix/components/empty-state";
import { EntityIdentity } from "@/registry/bases/radix/components/entity-identity";
import { Hint } from "@/registry/bases/radix/components/hint";
import {
  manageBlockReason,
  type MemberStatus,
  partitionMembers,
} from "@/registry/bases/radix/components/member-list-logic";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import {
  RemovalAnnouncer,
  useFocusAfterRemoval,
} from "@/registry/bases/radix/components/use-focus-after-removal";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { appStatus } from "@/registry/bases/radix/lib/status-registry";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Badge } from "@/registry/bases/radix/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/bases/radix/ui/tabs";

export type Member = {
  id: string;
  name: string;
  email: string;
  imageUrl?: string | null;
  role: string;
  status: MemberStatus;
  /** ISO time the invitation was sent (invited only). */
  invitedAt?: string;
};

export type MemberListProps = {
  members: readonly Member[];
  roles: readonly { value: string; label: string }[];
  /** Role that cannot be removed from the last holder. Default "owner". */
  ownerRole?: string;
  /** Current viewer: their own row is locked. */
  meId?: string;
  /** Whether the viewer may change roles, reissue invitations and remove. Default false. */
  canManage?: boolean;
  title?: string;
  description?: string;
  /** Opens the invite flow (a FormOverlay owned by the page). */
  onInvite?: () => void;
  inviteLabel?: string;
  /** Rejects with an Error to show the message above the list. */
  onRoleChange?: (id: string, role: string) => Promise<void>;
  onReissue?: (id: string) => Promise<void>;
  /** Removes a member or revokes an invitation. */
  onRemove?: (id: string) => Promise<void>;
  loading?: boolean;
  /** Load failure message; replaces the list with a retry state. */
  error?: string | null;
  onRetry?: () => void;
  /** Fixed clock for stable demos. */
  now?: Date;
  className?: string;
};

type Confirm = { member: Member; open: boolean } | null;

export function MemberList({
  members,
  roles,
  ownerRole,
  meId,
  canManage = false,
  title = "Members",
  description = "People with access and their roles.",
  onInvite,
  inviteLabel = "Invite",
  onRoleChange,
  onReissue,
  onRemove,
  loading,
  error: loadError,
  onRetry,
  now,
  className,
}: MemberListProps) {
  const [tab, setTab] = useState<"members" | "invitations">("members");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const { members: people, invitations } = partitionMembers(members);
  const rows = tab === "members" ? people : invitations;
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { announcement, noteRemoval } = useFocusAfterRemoval({
    listRef,
    containerRef: panelRef,
    count: rows.length,
  });
  const roleLabel = (v: string) => roles.find((r) => r.value === v)?.label ?? v;

  const run = async (id: string, task: () => Promise<void>) => {
    setBusyId(id);
    setActionError(null);
    try {
      await task();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const menuFor = (m: Member, locked: string | null): MenuAction[] => [
    ...(m.status === "invited" && onReissue
      ? [
          {
            id: "reissue",
            label: "Reissue invitation",
            icon: SendIcon,
            onSelect: () => void run(m.id, () => onReissue(m.id)),
          },
        ]
      : []),
    ...(onRemove
      ? [
          {
            id: "remove",
            label:
              m.status === "invited" ? "Revoke invitation" : "Remove member",
            icon: UserMinusIcon,
            destructive: true,
            disabledReason: locked ?? undefined,
            onSelect: () => setConfirm({ member: m, open: true }),
          },
        ]
      : []),
  ];

  const renderRow = (m: Member) => {
    const locked = manageBlockReason(m, members, {
      meId,
      canManage,
      ownerRole,
    });
    const busy = busyId === m.id;
    const menu = menuFor(m, locked);
    return (
      <ActionRow
        key={m.id}
        pending={busy}
        title={
          <EntityIdentity
            name={m.name}
            imageUrl={m.imageUrl}
            secondary={
              m.status === "invited" && m.invitedAt ? (
                <>
                  {m.email} · invited{" "}
                  <RelativeTime value={m.invitedAt} now={now} />
                </>
              ) : (
                m.email
              )
            }
            status={
              <span className="flex items-center gap-1.5">
                {m.id === meId ? <Badge variant="neutral">You</Badge> : null}
                <StatusBadge
                  registry={appStatus}
                  domain="member"
                  status={m.status}
                  density="compact"
                />
              </span>
            }
          />
        }
        trailing={
          <>
            {onRoleChange && canManage ? (
              <RoleSelect
                name={m.name}
                value={m.role}
                roles={roles}
                disabled={busy || locked !== null}
                reason={locked}
                onChange={(role) =>
                  void run(m.id, () => onRoleChange(m.id, role))
                }
              />
            ) : (
              <Badge variant="outline">{roleLabel(m.role)}</Badge>
            )}
            {menu.length > 0 && canManage ? (
              <ActionMenu label={`Actions for ${m.name}`} groups={[menu]} />
            ) : null}
          </>
        }
      />
    );
  };

  return (
    <SectionCard
      data-slot="member-list"
      title={title}
      description={description}
      className={className}
      actions={
        onInvite && canManage ? (
          <PrimaryButton
            icon={MailIcon}
            size="sm"
            disabled={loading}
            onClick={onInvite}
          >
            {inviteLabel}
          </PrimaryButton>
        ) : null
      }
      aria-busy={loading || undefined}
      bodyClassName="flex flex-col gap-3 p-3"
    >
      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as "members" | "invitations")}
        className="gap-3"
      >
        <TabsList variant="line">
          <TabsTrigger value="members">
            Members
            {loading ? null : <Count n={people.length} />}
          </TabsTrigger>
          <TabsTrigger value="invitations">
            Invitations
            {loading ? null : <Count n={invitations.length} />}
          </TabsTrigger>
        </TabsList>
        <RemovalAnnouncer message={announcement} />
        <div aria-live="polite">
          {actionError ? (
            <Callout
              tone="error"
              title="Could not update"
              dismissible
              onDismiss={() => setActionError(null)}
            >
              {actionError}
            </Callout>
          ) : null}
        </div>
        <TabsContent
          value={tab}
          className="m-0 outline-none"
          tabIndex={-1}
          aria-label={tab === "members" ? "Members" : "Invitations"}
          ref={panelRef}
        >
          <ViewState
            label={tab === "members" ? "members" : "invitations"}
            count={loading ? 0 : rows.length}
            loading={loading}
            error={loadError}
            onRetry={onRetry}
            skeleton={
              <ActionRowList aria-hidden>
                <ActionRowSkeleton />
                <ActionRowSkeleton />
                <ActionRowSkeleton />
              </ActionRowList>
            }
            empty={
              <EmptyState
                size="sm"
                icon={UsersIcon}
                title={
                  tab === "members"
                    ? "No members yet"
                    : "No pending invitations"
                }
                description={
                  tab === "members"
                    ? "Invite people to give them access."
                    : "Invitations you send stay here until they are accepted."
                }
                actions={
                  onInvite && canManage ? (
                    <PrimaryButton icon={MailIcon} size="sm" onClick={onInvite}>
                      {inviteLabel}
                    </PrimaryButton>
                  ) : null
                }
              />
            }
          >
            <div ref={listRef}>
              <ActionRowList>{rows.map(renderRow)}</ActionRowList>
            </div>
          </ViewState>
        </TabsContent>
      </Tabs>
      <ConfirmDialog
        open={confirm?.open ?? false}
        onOpenChange={(o) => {
          if (!o) setConfirm((c) => (c ? { ...c, open: false } : c));
        }}
        destructive
        title={
          confirm?.member.status === "invited"
            ? "Revoke invitation?"
            : `Remove ${confirm?.member.name ?? "member"}?`
        }
        description={
          confirm?.member.status === "invited"
            ? `The invitation sent to ${confirm.member.email} stops working.`
            : "They lose access immediately. Their past work stays attributed to them."
        }
        confirmLabel={
          confirm?.member.status === "invited" ? "Revoke" : "Remove"
        }
        onConfirm={async () => {
          if (!confirm || !onRemove) return;
          const { member } = confirm;
          const index = rows.findIndex((r) => r.id === member.id);
          await onRemove(member.id);
          noteRemoval(index, member.name);
        }}
      />
    </SectionCard>
  );
}

function Count({ n }: { n: number }) {
  return (
    <span className="rounded-full bg-muted px-1.5 text-[0.6875rem] leading-5 tabular-nums">
      {n}
    </span>
  );
}

function RoleSelect({
  name,
  value,
  roles,
  disabled,
  reason,
  onChange,
}: {
  name: string;
  value: string;
  roles: MemberListProps["roles"];
  disabled: boolean;
  reason: string | null;
  onChange: (role: string) => void;
}) {
  return (
    <span className="inline-flex flex-col">
      <Hint content={reason}>
        <span
          className={cn(
            "inline-flex",
            disabled && "[&>button]:pointer-events-none",
          )}
        >
          <Select value={value} onValueChange={onChange} disabled={disabled}>
            <SelectTrigger
              size="sm"
              aria-label={`Role for ${name}`}
              className={cn("w-32", disabled && "cursor-not-allowed")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {roles.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </span>
      </Hint>
      {reason ? <span className="sr-only">{reason}</span> : null}
    </span>
  );
}
