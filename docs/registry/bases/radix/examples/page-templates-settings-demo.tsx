import type { ReactNode } from "react";

import { SettingsPage } from "@/registry/bases/radix/components/page-templates";
import { Button } from "@/registry/bases/radix/ui/button";

function Slot({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-16 place-items-center rounded-lg border border-dashed border-edge bg-surface px-3 text-center text-xs text-muted-foreground">
      {children}
    </div>
  );
}

export default function PageTemplatesSettingsDemo() {
  return (
    <div className="w-full max-w-2xl rounded-lg border border-edge bg-background p-5">
      <SettingsPage
        title="Event settings"
        description="Rules, windows and branding."
        nav={<Slot>Section navigation</Slot>}
        saveBar={
          <div className="flex items-center justify-between gap-2 text-sm">
            <span>Unsaved changes</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm">
                Discard
              </Button>
              <Button size="sm">Save all</Button>
            </div>
          </div>
        }
      >
        <Slot>Registration window</Slot>
        <Slot>Branding</Slot>
      </SettingsPage>
    </div>
  );
}
