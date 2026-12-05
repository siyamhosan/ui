import type { ReactNode } from "react";

import {
  ActionRow,
  ActionRowLine,
  ActionRowList,
} from "@/registry/bases/radix/components/action-row";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { appBadge } from "@/registry/bases/radix/lib/status-registry";

export type PlayersCanSeeLine = {
  id: string;
  /** What this row is about: "Group A: match results". */
  label: ReactNode;
  /** Visible now, shown from a time, or held back. Omit for a plain line without a badge. */
  state?: "visible" | "scheduled" | "hidden";
  /** Since when, from when, or why it is held back. */
  detail?: ReactNode;
};

export function PlayersCanSee({
  lines,
  title = "Players can see",
  description,
  emptyText = "Nothing is visible to players yet.",
  className,
}: {
  lines: readonly PlayersCanSeeLine[];
  title?: ReactNode;
  description?: ReactNode;
  emptyText?: ReactNode;
  className?: string;
}) {
  return (
    <SectionCard
      data-slot="players-can-see"
      title={title}
      description={description}
      className={className}
      bodyClassName="p-3"
    >
      {lines.length === 0 ? (
        <p className="px-1 py-2 text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ActionRowList>
          {lines.map((l) => (
            <ActionRow
              key={l.id}
              title={l.label}
              badges={
                l.state ? (
                  <StatusBadge
                    {...appBadge("visibility", l.state)}
                    density="compact"
                  />
                ) : undefined
              }
            >
              {l.detail ? <ActionRowLine>{l.detail}</ActionRowLine> : null}
            </ActionRow>
          ))}
        </ActionRowList>
      )}
    </SectionCard>
  );
}
