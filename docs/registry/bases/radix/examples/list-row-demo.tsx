"use client";

import { UsersIcon } from "lucide-react";
import { useState } from "react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import {
  BulkBar,
  ListRow,
  RowList,
  RowListHeader,
  RowStatus,
} from "@/registry/bases/radix/components/list-row";
import { Avatar, AvatarFallback } from "@/registry/bases/radix/ui/avatar";
import { Button } from "@/registry/bases/radix/ui/button";

type Project = {
  id: string;
  name: string;
  region: string;
  members: number;
  state: "Live" | "Approved" | "Waitlist";
  submitted: string;
};

const PROJECTS: Project[] = [
  {
    id: "pr_101",
    name: "Harbor",
    region: "Europe",
    members: 5,
    state: "Live",
    submitted: "2h ago",
  },
  {
    id: "pr_102",
    name: "Atlas Docs",
    region: "Europe",
    members: 6,
    state: "Approved",
    submitted: "Yesterday",
  },
  {
    id: "pr_103",
    name: "Nimbus API",
    region: "Asia",
    members: 5,
    state: "Approved",
    submitted: "2 days ago",
  },
  {
    id: "pr_104",
    name: "Legacy Site",
    region: "Americas",
    members: 4,
    state: "Waitlist",
    submitted: "3 days ago",
  },
];

const TONE = {
  Live: "info",
  Approved: "success",
  Waitlist: "warning",
} as const;

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("");

export default function ListRowDemo() {
  const [active, setActive] = useState<string | null>("pr_101");
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string, on: boolean) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <RowList aria-label="Projects">
        <RowListHeader>Project</RowListHeader>
        {PROJECTS.map((t) => (
          <ListRow
            key={t.id}
            leading={
              <Avatar className="size-8">
                <AvatarFallback className="text-[11px]">
                  {initials(t.name)}
                </AvatarFallback>
              </Avatar>
            }
            code={t.id}
            title={t.name}
            subtitle={t.region}
            chips={
              <span className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] text-muted-foreground">
                <UsersIcon aria-hidden className="size-3" />
                {t.members} members
              </span>
            }
            status={
              <RowStatus
                tone={TONE[t.state]}
                label={t.state}
                live={t.state === "Live"}
              />
            }
            meta={t.submitted}
            active={active === t.id}
            onOpen={() => setActive(t.id)}
            checked={checked.has(t.id)}
            onCheckedChange={(on) => toggle(t.id, on)}
            actions={<CopyButton value={t.id} label="Copy project id" />}
          />
        ))}
      </RowList>
      <BulkBar
        inline
        count={checked.size}
        onClear={() => setChecked(new Set())}
      >
        <Button size="xs" variant="outline">
          Approve
        </Button>
      </BulkBar>
    </div>
  );
}
