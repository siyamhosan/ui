import type { ReactNode } from "react";

import { RailLayout } from "@/registry/bases/radix/components/rail-layout";

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid min-h-32 gap-1 rounded-lg border border-edge bg-surface p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

export default function RailLayoutDemo() {
  return (
    <RailLayout
      className="w-full max-w-2xl"
      railLabel="Properties"
      railWidth="sm"
      rail={
        <Panel title="Properties">
          <p>Status: Approved</p>
          <p>Owner: Support team</p>
        </Panel>
      }
    >
      <Panel title="Main">The main column holds the page content.</Panel>
      <Panel title="History">Changes to this record.</Panel>
    </RailLayout>
  );
}
