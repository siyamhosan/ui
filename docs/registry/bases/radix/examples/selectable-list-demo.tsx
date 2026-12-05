"use client";

import { UsersIcon } from "lucide-react";
import { useState } from "react";

import { RowStatus } from "@/registry/bases/radix/components/list-row";
import { SelectableList } from "@/registry/bases/radix/components/selectable-list";

type Team = {
  id: string;
  name: string;
  owner: string;
  status: "ready" | "pending";
};

const TEAMS: Team[] = [
  { id: "t1", name: "North Harbor", owner: "Ana Silva", status: "ready" },
  { id: "t2", name: "Red Lantern", owner: "Marcus Lee", status: "ready" },
  { id: "t3", name: "Paper Tigers", owner: "Priya Nair", status: "pending" },
  { id: "t4", name: "Low Tide", owner: "Jon Berg", status: "ready" },
  { id: "t5", name: "Copper Hill", owner: "Sofia Ruiz", status: "pending" },
];

export default function SelectableListDemo() {
  const [activeId, setActiveId] = useState<string | null>("t2");
  const active = TEAMS.find((t) => t.id === activeId);

  return (
    <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <SelectableList
        label="teams"
        items={TEAMS}
        getId={(t) => t.id}
        getRow={(t) => ({
          leading: <UsersIcon className="text-muted-foreground" />,
          title: t.name,
          subtitle: t.owner,
          status: (
            <RowStatus
              tone={t.status === "ready" ? "success" : "warning"}
              label={t.status === "ready" ? "Ready" : "Pending"}
            />
          ),
        })}
        activeId={activeId}
        onActiveChange={setActiveId}
        searchText={(t) => `${t.name} ${t.owner}`}
        followFocus
      />
      <div className="rounded-lg border border-edge bg-surface p-4 text-sm">
        {active ? (
          <>
            <p className="font-medium">{active.name}</p>
            <p className="text-muted-foreground">Owner: {active.owner}</p>
          </>
        ) : (
          <p className="text-muted-foreground">Select a team.</p>
        )}
      </div>
    </div>
  );
}
