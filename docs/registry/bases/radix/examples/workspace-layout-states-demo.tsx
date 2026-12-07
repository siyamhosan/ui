"use client";

import { useState } from "react";

import {
  WorkspaceLayout,
  type WorkspaceState,
} from "@/registry/bases/radix/components/workspace-layout";
import { Button } from "@/registry/bases/radix/ui/button";

const STATES: { label: string; state: WorkspaceState }[] = [
  { label: "Loading", state: { kind: "loading" } },
  {
    label: "Empty",
    state: {
      kind: "empty",
      title: "No invoices yet",
      description: "Invoices you create show up here.",
      actions: <Button size="sm">Create invoice</Button>,
    },
  },
  {
    label: "Error",
    state: {
      kind: "error",
      message: "The server did not answer in time.",
      onRetry: () => {},
    },
  },
  { label: "Forbidden", state: { kind: "forbidden" } },
];

export default function WorkspaceLayoutStatesDemo() {
  const [at, setAt] = useState(0);
  const current = STATES[at] as (typeof STATES)[number];

  return (
    <div className="grid w-full gap-2">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="State">
        {STATES.map((s, i) => (
          <Button
            key={s.label}
            size="sm"
            variant={i === at ? "default" : "outline"}
            aria-pressed={i === at}
            onClick={() => setAt(i)}
          >
            {s.label}
          </Button>
        ))}
      </div>
      <div className="h-[420px] overflow-hidden rounded-lg border">
        <WorkspaceLayout
          label="invoices"
          height="100%"
          selectedId={null}
          onSelect={() => {}}
          state={current.state}
        >
          <WorkspaceLayout.List>{null}</WorkspaceLayout.List>
          <WorkspaceLayout.Detail />
        </WorkspaceLayout>
      </div>
    </div>
  );
}
