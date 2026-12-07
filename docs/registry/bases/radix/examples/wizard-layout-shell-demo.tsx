"use client";

import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { UnsavedBar } from "@/registry/bases/radix/components/unsaved-bar";
import { WizardLayout } from "@/registry/bases/radix/components/wizard-layout";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

const STEPS = [
  { id: "name", label: "Name" },
  { id: "plan", label: "Plan" },
  { id: "review", label: "Review" },
];

export default function WizardLayoutShellDemo() {
  const [current, setCurrent] = useState("name");
  const [name, setName] = useState("");

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border border-edge">
      <AppShell contained>
        <AppShell.Header
          start={<span className="text-sm font-medium">Console</span>}
        />
        <AppShell.Main width="default">
          <WizardLayout
            steps={STEPS}
            current={current}
            onStepChange={setCurrent}
            onFinish={() => {}}
            header={{ title: "New workspace" }}
            dirty={name.length > 0}
          >
            <div className="grid gap-1.5">
              <Label htmlFor="ws-name">Workspace name</Label>
              <Input
                id="ws-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <WizardLayout.Footer extra="Draft kept for 7 days" />
          </WizardLayout>
        </AppShell.Main>
        {name ? (
          <AppShell.BottomBar id="save" layer="save">
            <UnsavedBar
              sticky={false}
              dirty
              changes={[`Name: ${name}`]}
              onSave={() => {}}
              onDiscard={() => setName("")}
            />
          </AppShell.BottomBar>
        ) : null}
      </AppShell>
    </div>
  );
}
