"use client";

import { ArchiveIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { PageHeader } from "@/registry/bases/radix/components/page-header";
import { SelectionToolbar } from "@/registry/bases/radix/components/selection-toolbar";
import { UnsavedBar } from "@/registry/bases/radix/components/unsaved-bar";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

const TASKS = [
  "Draft the schedule",
  "Book the venue",
  "Send invitations",
  "Order name badges",
  "Confirm catering",
  "Print signage",
];

export default function AppShellBottomBarDemo() {
  const [saved, setSaved] = useState("Spring Open");
  const [name, setName] = useState("Spring Open");
  const [picked, setPicked] = useState<string[]>(["Book the venue"]);
  const dirty = name !== saved;

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border border-edge">
      <AppShell contained>
        <AppShell.Header
          start={<span className="text-sm font-medium">Event</span>}
        />
        <AppShell.Main width="form">
          <div className="grid gap-4">
            <PageHeader
              title="Event"
              description="Edit the name, then select tasks."
            />
            <div className="grid gap-1.5">
              <Label htmlFor="shell-name">Event name</Label>
              <Input
                id="shell-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <ul className="grid gap-1 rounded-lg border border-edge p-2">
              {TASKS.map((task, i) => (
                <li key={task} className="flex items-center gap-2 px-1 py-1.5">
                  <Checkbox
                    id={`shell-task-${i}`}
                    checked={picked.includes(task)}
                    onCheckedChange={(on) =>
                      setPicked((p) =>
                        on ? [...p, task] : p.filter((t) => t !== task),
                      )
                    }
                  />
                  <Label
                    htmlFor={`shell-task-${i}`}
                    className="text-sm font-normal"
                  >
                    {task}
                  </Label>
                </li>
              ))}
            </ul>
          </div>
        </AppShell.Main>
        {dirty ? (
          <AppShell.BottomBar id="save" layer="save">
            <UnsavedBar
              sticky={false}
              dirty
              changes={[`Name: ${name || "empty"}`]}
              onSave={() => setSaved(name)}
              onDiscard={() => setName(saved)}
            />
          </AppShell.BottomBar>
        ) : null}
        {picked.length > 0 ? (
          <AppShell.BottomBar id="selection" layer="selection">
            <SelectionToolbar
              placement="inline"
              count={picked.length}
              total={TASKS.length}
              noun="tasks"
              actions={[
                {
                  id: "archive",
                  label: "Archive",
                  icon: ArchiveIcon,
                  onSelect: () => setPicked([]),
                },
                {
                  id: "delete",
                  label: "Delete",
                  icon: TrashIcon,
                  destructive: true,
                  onSelect: () => setPicked([]),
                },
              ]}
              onClear={() => setPicked([])}
            />
          </AppShell.BottomBar>
        ) : null}
      </AppShell>
    </div>
  );
}
