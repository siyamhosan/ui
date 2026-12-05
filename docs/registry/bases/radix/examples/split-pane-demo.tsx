"use client";

import { useState } from "react";

import {
  ListRow,
  RowList,
  RowStatus,
} from "@/registry/bases/radix/components/list-row";
import { SplitPane } from "@/registry/bases/radix/components/split-pane";

const TEAMS = [
  { id: "t1", name: "North Harbor", owner: "Ana Silva", status: "Ready" },
  { id: "t2", name: "Red Lantern", owner: "Marcus Lee", status: "Ready" },
  { id: "t3", name: "Paper Tigers", owner: "Priya Nair", status: "Pending" },
  { id: "t4", name: "Low Tide", owner: "Jon Berg", status: "Ready" },
];

export default function SplitPaneDemo() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = TEAMS.find((t) => t.id === activeId);

  return (
    <SplitPane
      className="w-full max-w-3xl"
      heightClassName="h-72"
      masterLabel="Teams"
      detailLabel="Team details"
      hasSelection={Boolean(active)}
      onBack={() => setActiveId(null)}
      master={
        <RowList
          aria-label="Teams"
          className="rounded-none border-0 shadow-none"
        >
          {TEAMS.map((team) => (
            <ListRow
              key={team.id}
              density="compact"
              title={team.name}
              subtitle={team.owner}
              status={
                <RowStatus
                  tone={team.status === "Ready" ? "success" : "warning"}
                  label={team.status}
                />
              }
              active={team.id === activeId}
              onOpen={() => setActiveId(team.id)}
            />
          ))}
        </RowList>
      }
      detail={
        active ? (
          <div className="p-4 text-sm">
            <h3 className="font-medium">{active.name}</h3>
            <p className="text-muted-foreground">Owner: {active.owner}</p>
            <p className="text-muted-foreground">Status: {active.status}</p>
          </div>
        ) : null
      }
    />
  );
}
