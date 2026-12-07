"use client";

import { useState } from "react";

import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

export default function SectionCardDemo() {
  const [name, setName] = useState("");
  const [billingFailed, setBillingFailed] = useState(true);
  const invalid = name.length > 0 && name.length < 3;

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <SectionCard
        id="profile"
        title="Profile"
        description="Shown to everyone in the project."
        status="Saved"
        footer={<Button size="sm">Save changes</Button>}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="project-name">Project name</Label>
          <Input
            id="project-name"
            value={name}
            aria-invalid={invalid || undefined}
            onChange={(event) => setName(event.target.value)}
            placeholder="At least 3 characters"
          />
        </div>
      </SectionCard>
      <SectionCard
        id="notifications"
        title="Notifications"
        collapsible
        defaultOpen={false}
        summary="3 of 8 on"
        hasError={invalid}
        errorTotal={1}
      >
        <p className="text-sm text-muted-foreground">
          Email digests, mentions and deploy alerts.
        </p>
      </SectionCard>
      <SectionCard
        id="billing"
        title="Billing"
        error={billingFailed ? "Invoices could not be loaded." : undefined}
        onRetry={() => setBillingFailed(false)}
      >
        <p className="text-sm text-muted-foreground">Next invoice on 1 May.</p>
      </SectionCard>
      <SectionCard
        id="danger"
        title="Danger zone"
        description="Deleting a project cannot be undone."
        variant="danger"
        actions={
          <Button size="sm" variant="danger">
            Delete project
          </Button>
        }
      />
    </div>
  );
}
