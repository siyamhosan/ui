import type { ReactNode } from "react";

import { DomainDetailPage } from "@/registry/bases/radix/components/page-templates-more";

function Slot({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-12 place-items-center rounded-lg border border-dashed border-edge bg-surface px-3 text-center text-xs text-muted-foreground">
      {children}
    </div>
  );
}

export default function PageTemplatesMoreDomainDemo() {
  return (
    <div className="w-full max-w-2xl rounded-lg border border-edge bg-background p-4">
      <DomainDetailPage
        header={<h1 className="text-xl font-bold">events.example.com</h1>}
        verification={<Slot>Verification panel</Slot>}
        records={<Slot>DNS records</Slot>}
        rail={<Slot>Properties</Slot>}
        danger={<Slot>Danger zone</Slot>}
      >
        <Slot>Settings section</Slot>
      </DomainDetailPage>
    </div>
  );
}
