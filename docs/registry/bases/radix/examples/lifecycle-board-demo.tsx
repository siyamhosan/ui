"use client";

import { useState } from "react";

import {
  type BoardColumn,
  groupByColumn,
  LifecycleBoard,
} from "@/registry/bases/radix/components/lifecycle-board";

type Match = { id: string; title: string; time: string; status: string };

const COLUMNS: BoardColumn[] = [
  { key: "scheduled", label: "Scheduled", tone: "neutral" },
  { key: "live", label: "Live", tone: "info" },
  { key: "review", label: "In review", tone: "warning" },
  { key: "final", label: "Final", tone: "success" },
];

const MATCHES: Match[] = [
  {
    id: "m1",
    title: "Nova vs Iron Wolves",
    time: "18:00",
    status: "scheduled",
  },
  {
    id: "m2",
    title: "Red Wolves vs Night Owls",
    time: "19:30",
    status: "scheduled",
  },
  { id: "m3", title: "Sky Divers vs Old Guard", time: "17:00", status: "live" },
  { id: "m4", title: "Harbor vs Summit", time: "15:00", status: "review" },
];

export default function LifecycleBoardDemo() {
  const [selected, setSelected] = useState<string | null>("m3");
  const items = groupByColumn(
    MATCHES,
    COLUMNS.map((c) => c.key),
    (m) => m.status,
  );

  return (
    <LifecycleBoard
      label="Matches by status"
      columns={COLUMNS}
      items={items}
      getKey={(m) => m.id}
      selectedKey={selected}
      onSelect={(m) => setSelected(m.id)}
      renderCard={(m) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">{m.title}</span>
          <span className="text-xs text-muted-foreground">{m.time}</span>
        </div>
      )}
      layout="grid"
      className="w-full max-w-2xl"
    />
  );
}
