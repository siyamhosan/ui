"use client";

import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import {
  DetailLayout,
  type DetailState,
} from "@/registry/bases/radix/components/detail-layout";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { Button } from "@/registry/bases/radix/ui/button";

const STATES: { label: string; state: DetailState }[] = [
  { label: "Loading", state: { kind: "loading" } },
  {
    label: "Not found",
    state: {
      kind: "not-found",
      label: "Project not found",
      backHref: "#projects",
    },
  },
  {
    label: "Forbidden",
    state: { kind: "forbidden", requirement: "Project access" },
  },
  {
    label: "Error",
    state: { kind: "error", message: "The server did not answer." },
  },
  { label: "Stale", state: { kind: "stale-error" } },
  { label: "Ready", state: { kind: "ready" } },
];

export default function DetailLayoutStatesDemo() {
  const [index, setIndex] = useState(0);
  const current = STATES[index] as (typeof STATES)[number];
  const state: DetailState =
    current.state.kind === "error" || current.state.kind === "stale-error"
      ? { ...current.state, onRetry: () => setIndex(5) }
      : current.state;
  return (
    <div className="grid w-full gap-2">
      <div role="group" aria-label="State" className="flex flex-wrap gap-1.5">
        {STATES.map((s, i) => (
          <Button
            key={s.label}
            type="button"
            size="sm"
            variant={i === index ? "default" : "outline"}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {s.label}
          </Button>
        ))}
      </div>
      <div className="h-[420px] overflow-hidden rounded-lg border border-edge">
        <AppShell contained>
          <AppShell.Main width="full">
            <DetailLayout
              noun="project"
              state={state}
              header={{
                title: "Harbor Hall refit",
                back: { href: "#projects", label: "Projects" },
                meta: ["Owner Sam", "Due 30 Apr"],
                primary: { id: "edit", label: "Edit" },
              }}
            >
              <DetailLayout.Main>
                <SectionCard id="summary" title="Summary">
                  <p className="text-sm text-muted-foreground">
                    Scope, budget and milestones live here.
                  </p>
                </SectionCard>
              </DetailLayout.Main>
              <DetailLayout.Aside label="Project details">
                <SectionCard id="team" title="Team">
                  <p className="text-sm text-muted-foreground">4 members</p>
                </SectionCard>
              </DetailLayout.Aside>
            </DetailLayout>
          </AppShell.Main>
        </AppShell>
      </div>
    </div>
  );
}
