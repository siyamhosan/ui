"use client";

import { useState } from "react";

import { AccessGate } from "@/registry/bases/radix/components/access-gate";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Switch } from "@/registry/bases/radix/ui/switch";

export default function AccessGateDemo() {
  const [admin, setAdmin] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <label className="flex items-center gap-2 text-sm">
        <Switch checked={admin} onCheckedChange={setAdmin} />
        Signed in as an admin
      </label>
      <AccessGate
        allowed={admin}
        mode="disable"
        description="Only owners can delete projects."
      >
        <Button variant="danger" size="sm">
          Delete project
        </Button>
      </AccessGate>
      <AccessGate allowed={admin} mode="readonly">
        <div className="grid gap-1.5">
          <label htmlFor="gate-name" className="text-sm font-medium">
            Project name
          </label>
          <Input id="gate-name" defaultValue="Northwind" />
        </div>
      </AccessGate>
      <AccessGate
        allowed={admin}
        mode="panel"
        reason="feature-off"
        requirement="Webhooks"
        action={
          admin ? { label: "Turn on Webhooks", onClick: () => {} } : undefined
        }
        className="min-h-0"
      >
        <p className="text-sm">Webhooks are on.</p>
      </AccessGate>
    </div>
  );
}
