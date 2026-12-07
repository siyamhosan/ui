"use client";

import { useState } from "react";

import type { PageState } from "@/registry/bases/radix/components/dashboard-layout-logic";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { DashboardLayout } from "@/registry/bases/radix/components/dashboard-layout";
import { StatTile } from "@/registry/bases/radix/components/stat-tile";
import { Button } from "@/registry/bases/radix/ui/button";

const STATES: PageState[] = [
  "loading",
  "ready",
  "error",
  "forbidden",
  "feature-off",
];

export default function DashboardLayoutStatesDemo() {
  const [state, setState] = useState<PageState>("loading");
  const [retries, setRetries] = useState(0);

  return (
    <div className="grid w-full gap-3">
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Page state"
      >
        {STATES.map((s) => (
          <Button
            key={s}
            type="button"
            size="sm"
            variant={s === state ? "default" : "outline"}
            aria-pressed={s === state}
            onClick={() => setState(s)}
          >
            {s}
          </Button>
        ))}
      </div>
      <div className="h-[400px] overflow-hidden rounded-lg border">
        <AppShell contained>
          <AppShell.Main title="Team activity">
            <DashboardLayout
              state={state}
              header={{
                title: "Team activity",
                description: "Tasks and reviews this week.",
                onRefresh: () => {},
              }}
              onRetry={() => {
                setRetries((n) => n + 1);
                setState("ready");
              }}
              error={`The summary service did not answer (attempt ${retries + 1}).`}
              forbidden={{ requirement: "Reports access" }}
            >
              <DashboardLayout.Kpis>
                <StatTile label="Tasks done" value="128" />
                <StatTile label="Reviews" value="34" />
                <StatTile label="Blocked" value="3" tone="warning" />
              </DashboardLayout.Kpis>
              <DashboardLayout.Section id="activity" title="Activity">
                <DashboardLayout.Widget
                  span={8}
                  title="Completed per day"
                  status="error"
                  error="The chart data could not be loaded."
                  onRetry={() => {}}
                >
                  <div />
                </DashboardLayout.Widget>
                <DashboardLayout.Widget
                  span={4}
                  title="Mentions"
                  status="empty"
                  empty="No mentions this week"
                >
                  <div />
                </DashboardLayout.Widget>
              </DashboardLayout.Section>
            </DashboardLayout>
          </AppShell.Main>
        </AppShell>
      </div>
    </div>
  );
}
