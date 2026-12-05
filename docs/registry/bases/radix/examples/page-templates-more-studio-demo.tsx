import type { ReactNode } from "react";

import { StudioPage } from "@/registry/bases/radix/components/page-templates-more";

function Slot({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-full min-h-12 place-items-center px-3 text-center text-xs text-muted-foreground">
      {children}
    </div>
  );
}

export default function PageTemplatesMoreStudioDemo() {
  return (
    <div className="w-full max-w-2xl rounded-lg border border-edge bg-background p-4">
      <StudioPage
        toolbar={
          <div className="rounded-lg border border-edge bg-surface px-3 py-2 text-sm">
            Toolbar
          </div>
        }
        canvas={<Slot>Canvas</Slot>}
        canvasHeight="h-40"
        strip={<Slot>Timeline</Slot>}
        panel={<Slot>Properties</Slot>}
        defaultPanelOpen
      />
    </div>
  );
}
