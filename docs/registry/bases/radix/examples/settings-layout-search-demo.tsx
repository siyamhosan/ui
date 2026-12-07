"use client";

import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { SettingsLayout } from "@/registry/bases/radix/components/settings-layout";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

const RULES = [
  {
    id: "overdue",
    label: "Overdue reminders",
    hint: "Remind assignees after the due date.",
  },
  {
    id: "assign",
    label: "Auto-assignment",
    hint: "Pick an owner for new tasks.",
  },
  { id: "labels", label: "Default labels", hint: "Added to every new task." },
  {
    id: "archive",
    label: "Archiving",
    hint: "Close finished tasks after a delay.",
  },
  {
    id: "estimates",
    label: "Estimates",
    hint: "Require an estimate before work starts.",
  },
  { id: "digest", label: "Daily digest", hint: "Summary sent each morning." },
];

export default function SettingsLayoutSearchDemo() {
  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge p-4">
      <SettingsLayout
        width="narrow"
        header={{
          title: "Task rules",
          description: "Filter the list to find a rule.",
        }}
        sections={RULES.map((r) => ({ id: r.id, label: r.label }))}
        nav="index"
        indexSearch
      >
        {({ isHidden }) =>
          RULES.map((r) => (
            <SectionCard
              key={r.id}
              id={r.id}
              title={r.label}
              description={r.hint}
              className={isHidden(r.id) ? "hidden" : undefined}
            >
              <div className="grid gap-1.5">
                <Label htmlFor={`${r.id}-value`}>Value</Label>
                <Input id={`${r.id}-value`} defaultValue="Enabled" />
              </div>
            </SectionCard>
          ))
        }
      </SettingsLayout>
    </div>
  );
}
