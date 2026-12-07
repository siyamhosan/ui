"use client";

import { useState } from "react";

import {
  FilterBar,
  FilterSearch,
  FilterSelect,
} from "@/registry/bases/radix/components/filter-bar";
import {
  ListRow,
  RowList,
  RowStatus,
} from "@/registry/bases/radix/components/list-row";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { WorkspaceLayout } from "@/registry/bases/radix/components/workspace-layout";
import { Button } from "@/registry/bases/radix/ui/button";
import { Textarea } from "@/registry/bases/radix/ui/textarea";

type Task = {
  id: string;
  title: string;
  status: "open" | "done";
  assignee: string;
  due: string;
  notes: string[];
};

const TASKS: Task[] = Array.from({ length: 12 }, (_, i) => ({
  id: `t${i + 1}`,
  title: [
    "Review onboarding copy",
    "Update billing page",
    "Plan Q3 roadmap",
    "Fix date picker bug",
    "Write release notes",
    "Audit access roles",
    "Refresh icon set",
    "Archive old projects",
    "Prepare team survey",
    "Tune search ranking",
    "Draft help article",
    "Check export formats",
  ][i] as string,
  status: i % 3 === 0 ? "done" : "open",
  assignee: ["Ana Silva", "Marcus Lee", "Priya Nair"][i % 3] as string,
  due: `Mar ${i + 10}`,
  notes: [
    "Picked this up after the planning call.",
    "Waiting on a final review before it ships.",
  ],
}));

const STATUS = [
  { value: "open", label: "Open" },
  { value: "done", label: "Done" },
];

export default function WorkspaceLayoutDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("t2");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");

  const rows = TASKS.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) &&
      (!status || t.status === status),
  );
  const task = TASKS.find((t) => t.id === selectedId);
  const clear = () => {
    setQuery("");
    setStatus("");
  };

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border">
      <WorkspaceLayout
        label="tasks"
        height="100%"
        selectedId={selectedId}
        onSelect={setSelectedId}
      >
        <WorkspaceLayout.List
          ids={rows.map((t) => t.id)}
          header={
            <FilterBar className="flex-nowrap">
              <FilterSearch
                value={query}
                onValueChange={setQuery}
                label="Search tasks"
                placeholder="Search tasks"
                className="min-w-0 flex-1"
              />
              <FilterSelect
                label="Status"
                value={status}
                onValueChange={setStatus}
                options={STATUS}
              />
            </FilterBar>
          }
        >
          <ViewState
            label="tasks"
            count={rows.length}
            bordered={false}
            noResults={{ activeCount: query || status ? 1 : 0, onClear: clear }}
          >
            <RowList
              aria-label="Tasks"
              className="rounded-none border-0 shadow-none"
            >
              {rows.map((t) => (
                <ListRow
                  key={t.id}
                  data-row-id={t.id}
                  density="compact"
                  title={t.title}
                  subtitle={t.assignee}
                  status={
                    <RowStatus
                      tone={t.status === "done" ? "success" : "info"}
                      label={t.status === "done" ? "Done" : "Open"}
                    />
                  }
                  active={t.id === selectedId}
                  onOpen={() => setSelectedId(t.id)}
                />
              ))}
            </RowList>
          </ViewState>
        </WorkspaceLayout.List>
        <WorkspaceLayout.Detail
          header={
            <h2 className="truncate text-sm font-semibold">{task?.title}</h2>
          }
          footer={
            <form
              className="flex items-end gap-2"
              onSubmit={(e) => e.preventDefault()}
            >
              <Textarea
                aria-label="Add a comment"
                placeholder="Add a comment"
                rows={1}
                className="min-h-9 resize-none"
              />
              <Button type="submit" size="sm">
                Send
              </Button>
            </form>
          }
        >
          <ul className="grid gap-2 p-4">
            {task?.notes.map((note, i) => (
              <li
                key={i}
                className="max-w-[85%] rounded-xl border border-edge bg-muted/40 px-3 py-2 text-sm"
              >
                {note}
              </li>
            ))}
          </ul>
        </WorkspaceLayout.Detail>
        <WorkspaceLayout.Aside title="Task details">
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Assignee</dt>
              <dd>{task?.assignee}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Due</dt>
              <dd>{task?.due}</dd>
            </div>
          </dl>
        </WorkspaceLayout.Aside>
      </WorkspaceLayout>
    </div>
  );
}
