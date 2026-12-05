"use client";

import { ConfirmButton } from "@/registry/bases/radix/components/confirm-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

export default function ConfirmDialogDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <ConfirmButton
        title="Publish schedule?"
        description="Teams will be notified by email."
        confirmLabel="Publish"
        impact={[
          { label: "32 teams notified", detail: "email" },
          { label: "Public schedule goes live" },
        ]}
        impactTitle="On publish"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 600));
        }}
      >
        <Button>Publish</Button>
      </ConfirmButton>
      <ConfirmButton
        destructive
        title="Delete event"
        description="This permanently deletes the event. It cannot be undone."
        confirmLabel="Delete event"
        confirmPhrase="Spring Cup"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 600));
        }}
      >
        <Button variant="danger">Delete</Button>
      </ConfirmButton>
      <ConfirmButton
        destructive
        title="Reject registration"
        confirmLabel="Reject"
        reason={{
          label: "Reason for the team",
          required: true,
          placeholder: "Roster incomplete",
        }}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 600));
        }}
      >
        <Button variant="danger-soft">Reject</Button>
      </ConfirmButton>
    </div>
  );
}
