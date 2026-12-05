"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  CrownIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

import type { Option } from "@/registry/bases/radix/components/option-card";

import { Collapse } from "@/registry/bases/radix/components/collapse";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { EntityAvatar } from "@/registry/bases/radix/components/entity-avatar";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import {
  duplicateIds,
  insertAt,
  moveItem,
  type RosterMeter,
  rosterMeter,
  toggleLead,
} from "@/registry/bases/radix/components/roster-editor-logic";
import { SelectField } from "@/registry/bases/radix/components/select-field";
import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { ViewSkeleton } from "@/registry/bases/radix/components/view-state";
import { useFlip } from "@/registry/bases/radix/lib/use-flip";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type RosterMember = {
  id: string;
  name: string;
  /** Secondary line, e.g. an email or handle. */
  subtitle?: string;
  role: string;
  /** The featured member (owner, primary contact). At most one. */
  lead?: boolean;
  /** Identity of the person, to flag the same person added twice. Defaults to `id`. */
  key?: string;
  error?: string;
};

const METER_TONE: Record<RosterMeter["state"], StatusTone> = {
  under: "warning",
  ok: "success",
  full: "info",
  over: "error",
};

export type RosterLabels = {
  /** Singular, lowercase: "member". */
  item: string;
  /** Plural, lowercase: "members". */
  items: string;
  /** Badge and button text for the featured member: "Lead". */
  lead: string;
};
const DEFAULT_LABELS: RosterLabels = {
  item: "member",
  items: "members",
  lead: "Lead",
};

function RowShell({ open, children }: { open: boolean; children: ReactNode }) {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(open));
    return () => cancelAnimationFrame(id);
  }, [open]);
  return <Collapse open={shown}>{children}</Collapse>;
}

export function RosterEditor({
  members,
  roles,
  min,
  max,
  onChange,
  addSlot,
  readOnly,
  loading,
  labels: labelProp,
  className,
}: {
  members: readonly RosterMember[];
  roles: readonly Option[];
  min: number;
  max: number;
  onChange(next: RosterMember[]): void;
  addSlot?: ReactNode;
  readOnly?: boolean;
  loading?: boolean;
  /** Copy nouns; defaults to "member" / "Lead". */
  labels?: Partial<RosterLabels>;
  className?: string;
}) {
  const labels = { ...DEFAULT_LABELS, ...labelProp };
  const [moved, setMoved] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{
    member: RosterMember;
    index: number;
  } | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const meter = rosterMeter(members.length, min, max);
  const dupes = duplicateIds(members);
  const register = useFlip(members.map((m) => m.id));

  useEffect(() => {
    if (!highlight) return;
    const t = setTimeout(() => setHighlight(null), 1400);
    return () => clearTimeout(t);
  }, [highlight]);

  // While the removed row collapses it stays in the list as an inert ghost.
  const ghost =
    removed && !members.some((m) => m.id === removed.member.id)
      ? removed
      : null;
  const entries: { member: RosterMember; index: number; ghost: boolean }[] =
    members.map((member, index) => ({ member, index, ghost: false }));
  if (ghost)
    entries.splice(Math.min(ghost.index, entries.length), 0, {
      member: ghost.member,
      index: -1,
      ghost: true,
    });

  const remove = (index: number) => {
    const member = members[index];
    if (!member) return;
    setRemoved({ member, index });
    setMoved(null);
    onChange(members.filter((_, i) => i !== index));
  };
  const move = (from: number, to: number) => {
    const name = members[from]?.name;
    onChange(moveItem(members, from, to));
    setRemoved(null);
    const id = members[from]?.id;
    if (id) setHighlight(id);
    if (name)
      setMoved(`Moved ${name} to position ${to + 1} of ${members.length}.`);
  };

  return (
    <div
      data-slot="roster-editor"
      aria-busy={loading || undefined}
      className={cn("grid min-w-0 gap-3", className)}
    >
      <div className="grid gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge
            tone={METER_TONE[meter.state] ?? "neutral"}
            label={`${meter.label} ${labels.items}`}
          />
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {meter.message}
          </p>
        </div>
        <ProgressBar
          label="Roster size"
          value={meter.percent}
          showValue={false}
          tone={meter.state === "over" ? "error" : "default"}
        />
      </div>

      {loading ? (
        <ViewSkeleton variant="list" rows={4} />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title={`No ${labels.items} yet`}
          description={
            readOnly ? undefined : `Add a ${labels.item} to start the roster.`
          }
        />
      ) : (
        <ul className="overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)] [&>li:first-child]:-mt-px">
          {entries.map(({ member: m, index: i, ghost: isGhost }) => (
            <li
              key={m.id}
              ref={isGhost ? undefined : register(m.id)}
              aria-hidden={isGhost || undefined}
            >
              <RowShell open={!isGhost}>
                <div
                  data-slot="roster-row"
                  data-highlight={highlight === m.id || undefined}
                  className={cn(
                    "grid items-center gap-2 border-t border-edge px-3 py-2.5 transition-colors duration-[var(--dur-slow)] ease-[var(--ease-out-strong)] sm:grid-cols-[minmax(0,1fr)_12rem_auto]",
                    highlight === m.id && "bg-primary/10",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <EntityAvatar name={m.name} />
                    <div className="grid min-w-0">
                      <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
                        <span className="truncate">{m.name}</span>
                        {m.lead ? (
                          <StatusBadge
                            tone="info"
                            label={labels.lead}
                            dot={false}
                            density="compact"
                          />
                        ) : null}
                      </span>
                      {m.subtitle ? (
                        <span className="truncate text-xs text-muted-foreground">
                          {m.subtitle}
                        </span>
                      ) : null}
                      {!isGhost && (m.error || dupes.has(m.id)) ? (
                        <span role="alert" className="text-xs text-destructive">
                          {m.error ?? "Already added"}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  {readOnly || isGhost ? (
                    <span className="text-sm text-muted-foreground">
                      {roles.find((r) => r.value === m.role)?.label ?? m.role}
                    </span>
                  ) : (
                    <SelectField
                      label={`Role for ${m.name}`}
                      hideLabel
                      value={m.role}
                      onChange={(role) =>
                        onChange(
                          members.map((x) =>
                            x.id === m.id ? { ...x, role } : x,
                          ),
                        )
                      }
                      options={roles}
                    />
                  )}
                  {readOnly || isGhost ? null : (
                    <div className="flex items-center justify-end">
                      <IconButton
                        aria-label={
                          m.lead
                            ? `Remove ${labels.lead} from ${m.name}`
                            : `Make ${m.name} ${labels.lead}`
                        }
                        aria-pressed={!!m.lead}
                        icon={
                          <CrownIcon className={cn(m.lead && "fill-current")} />
                        }
                        tooltip
                        onClick={() => onChange(toggleLead(members, m.id))}
                      />
                      <IconButton
                        aria-label={`Move ${m.name} up`}
                        icon={<ArrowUpIcon />}
                        disabled={i === 0}
                        onClick={() => move(i, i - 1)}
                      />
                      <IconButton
                        aria-label={`Move ${m.name} down`}
                        icon={<ArrowDownIcon />}
                        disabled={i === members.length - 1}
                        onClick={() => move(i, i + 1)}
                      />
                      <IconButton
                        aria-label={`Remove ${m.name}`}
                        icon={<Trash2Icon />}
                        tooltip
                        onClick={() => remove(i)}
                      />
                    </div>
                  )}
                </div>
              </RowShell>
            </li>
          ))}
        </ul>
      )}

      <div aria-live="polite">
        {moved ? (
          <p className="text-sm text-muted-foreground">{moved}</p>
        ) : null}
        {removed ? (
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            Removed {removed.member.name}.
            <Button
              type="button"
              variant="link"
              size="xs"
              className="h-auto p-0"
              onClick={() => {
                onChange(insertAt(members, removed.index, removed.member));
                setRemoved(null);
              }}
            >
              Undo
            </Button>
          </p>
        ) : null}
      </div>

      {readOnly ? null : members.length >= max ? (
        <p className="text-sm text-muted-foreground">
          Full. Remove a {labels.item} to add another.
        </p>
      ) : (
        addSlot
      )}
    </div>
  );
}
