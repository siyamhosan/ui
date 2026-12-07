"use client";

import { useState } from "react";

import {
  type BoardColumn,
  groupByColumn,
  StatusBoard,
} from "@/registry/bases/radix/components/status-board";

type Task = { id: string; title: string; assignee: string; status: string };

const COLUMNS: BoardColumn[] = [
  { key: "todo", label: "To do", tone: "neutral" },
  { key: "in-progress", label: "In progress", tone: "info" },
  { key: "in-review", label: "In review", tone: "warning" },
  { key: "done", label: "Done", tone: "success" },
];

const TASKS: Task[] = [
  { id: "t1", title: "Draft launch plan", assignee: "Ana", status: "todo" },
  {
    id: "t2",
    title: "Update pricing page",
    assignee: "Marcus",
    status: "todo",
  },
  {
    id: "t3",
    title: "Fix signup redirect",
    assignee: "Priya",
    status: "in-progress",
  },
  {
    id: "t4",
    title: "Write release notes",
    assignee: "Jon",
    status: "in-review",
  },
  { id: "t5", title: "Set up analytics", assignee: "Sofia", status: "done" },
];

export default function StatusBoardDemo() {
  const [selected, setSelected] = useState<string | null>("t3");
  const items = groupByColumn(
    TASKS,
    COLUMNS.map((c) => c.key),
    (t) => t.status,
  );

  return (
    <StatusBoard
      label="Tasks by status"
      columns={COLUMNS}
      items={items}
      getKey={(t) => t.id}
      selectedKey={selected}
      onSelect={(t) => setSelected(t.id)}
      renderCard={(t) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">{t.title}</span>
          <span className="text-xs text-muted-foreground">{t.assignee}</span>
        </div>
      )}
      layout="grid"
      className="w-full max-w-2xl"
    />
  );
}
