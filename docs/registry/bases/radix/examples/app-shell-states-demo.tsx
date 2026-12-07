"use client";

import { useState } from "react";

import {
  AppShell,
  type ShellStateKind,
} from "@/registry/bases/radix/components/app-shell";
import { PageHeader } from "@/registry/bases/radix/components/page-header";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/registry/bases/radix/components/segmented-control";
import { Button } from "@/registry/bases/radix/ui/button";

const OPTIONS: SegmentedOption<ShellStateKind>[] = [
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
  { value: "forbidden", label: "Forbidden" },
  { value: "not-found", label: "Not found" },
  { value: "feature-off", label: "Feature off" },
];

export default function AppShellStatesDemo() {
  const [kind, setKind] = useState<ShellStateKind>("error");
  const [tries, setTries] = useState(0);
  return (
    <div className="grid w-full gap-2">
      <SegmentedControl<ShellStateKind>
        label="Page state"
        value={kind}
        onChange={setKind}
        options={OPTIONS}
      />
      <div className="h-[400px] overflow-hidden rounded-lg border border-edge">
        <AppShell contained>
          <AppShell.Header
            start={<span className="text-sm font-medium">Invoices</span>}
          />
          <AppShell.Main
            width="default"
            status={{
              kind,
              header: (
                <PageHeader
                  title="Invoices"
                  description="All billing records."
                />
              ),
              onRetry: () => setTries((n) => n + 1),
              description:
                kind === "error"
                  ? `Could not load invoices. Retried ${tries} times.`
                  : undefined,
              action:
                kind === "forbidden" ? (
                  <Button type="button" variant="outline">
                    Request access
                  </Button>
                ) : kind === "not-found" ? (
                  <Button type="button" variant="outline">
                    Back to invoices
                  </Button>
                ) : undefined,
            }}
          />
        </AppShell>
      </div>
    </div>
  );
}
