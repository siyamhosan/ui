import type { ReactNode } from "react";

import { DashboardPage } from "@/registry/bases/radix/components/page-templates";
import { Button } from "@/registry/bases/radix/ui/button";

function Slot({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-14 place-items-center rounded-lg border border-dashed border-edge bg-surface px-3 text-center text-xs text-muted-foreground">
      {children}
    </div>
  );
}

export default function PageTemplatesDashboardDemo() {
  return (
    <div className="w-full max-w-2xl rounded-lg border border-edge bg-background p-5">
      <DashboardPage
        title="Overview"
        description="Spring Open at a glance."
        actions={
          <Button variant="outline" size="sm">
            Export
          </Button>
        }
        toolbar={<Slot>Scope toolbar</Slot>}
        kpis={<Slot>KPI tiles</Slot>}
        side={<Slot>Recent activity</Slot>}
        sideLabel="Recent activity"
      >
        <Slot>Main section</Slot>
        <Slot>Another section</Slot>
      </DashboardPage>
    </div>
  );
}
