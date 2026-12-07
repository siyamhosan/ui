"use client";

import { ArchiveIcon } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { ListLayout } from "@/registry/bases/radix/components/list-layout";
import {
  type ResponsiveColumn,
  ResponsiveTable,
} from "@/registry/bases/radix/components/responsive-table";
import { proportional } from "@/registry/bases/radix/components/table-columns";
import { Input } from "@/registry/bases/radix/ui/input";

type Task = { id: string; title: string; owner: string };

const TASKS: Task[] = Array.from({ length: 14 }, (_, i) => ({
  id: `t${i + 1}`,
  title: `Task ${i + 1}`,
  owner: ["Ana", "Ben", "Cleo"][i % 3] as string,
}));

const COLUMNS: ResponsiveColumn<Task>[] = [
  { key: "title", header: "Task", width: proportional(3), mobile: "title" },
  { key: "owner", header: "Owner", width: proportional(2), mobile: "subtitle" },
];

export default function ListLayoutShellDemo() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    new Set(["t2", "t3"]),
  );

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border border-edge">
      <AppShell contained>
        <AppShell.Header
          start={<span className="text-sm font-medium">Tasks</span>}
        />
        <AppShell.Main width="default">
          <ListLayout label="tasks" count={TASKS.length}>
            <ListLayout.Header
              title="Tasks"
              description="Select rows to see the bar dock in the shell."
            />
            <ListLayout.Toolbar>
              <Input
                type="search"
                aria-label="Search tasks"
                placeholder="Search tasks"
                className="w-48"
              />
            </ListLayout.Toolbar>
            <ListLayout.Results>
              <ResponsiveTable
                caption="Tasks"
                data={TASKS}
                columns={COLUMNS}
                idKey="id"
                selectedIds={selected}
                onSelectedIdsChange={setSelected}
              />
            </ListLayout.Results>
            <ListLayout.Selection
              count={selected.size}
              onClear={() => setSelected(new Set())}
              actions={[
                {
                  id: "archive",
                  label: "Archive",
                  icon: ArchiveIcon,
                  onSelect: () => setSelected(new Set()),
                },
              ]}
            />
          </ListLayout>
        </AppShell.Main>
      </AppShell>
    </div>
  );
}
