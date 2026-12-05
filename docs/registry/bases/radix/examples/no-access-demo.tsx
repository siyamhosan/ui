"use client";

import { useState } from "react";

import {
  NoAccess,
  PermissionGate,
} from "@/registry/bases/radix/components/no-access";
import { Button } from "@/registry/bases/radix/ui/button";
import { Switch } from "@/registry/bases/radix/ui/switch";

export default function NoAccessDemo() {
  const [allowed, setAllowed] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <label className="flex items-center gap-2 text-sm">
        <Switch checked={allowed} onCheckedChange={setAllowed} />
        Allowed
      </label>
      <PermissionGate
        allowed={allowed}
        fallback={
          <NoAccess
            size="sm"
            title="Billing is restricted"
            requires="Organization owner"
            contact="an owner"
            actions={
              <Button size="sm" variant="outline">
                Request access
              </Button>
            }
          />
        }
      >
        <p className="rounded-lg border bg-card p-4 text-sm">
          Billing details are visible.
        </p>
      </PermissionGate>
    </div>
  );
}
