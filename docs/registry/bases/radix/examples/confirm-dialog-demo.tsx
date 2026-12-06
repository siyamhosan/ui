"use client";

import { ConfirmButton } from "@/registry/bases/radix/components/confirm-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

export default function ConfirmDialogDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <ConfirmButton
        title="Publish changelog?"
        description="Subscribers will be notified by email."
        confirmLabel="Publish"
        impact={[
          { label: "32 subscribers notified", detail: "email" },
          { label: "Public changelog goes live" },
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
        title="Delete project"
        description="This permanently deletes the project. It cannot be undone."
        confirmLabel="Delete project"
        confirmPhrase="Atlas"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 600));
        }}
      >
        <Button variant="danger">Delete</Button>
      </ConfirmButton>
      <ConfirmButton
        destructive
        title="Reject request"
        confirmLabel="Reject"
        reason={{
          label: "Reason for rejecting",
          required: true,
          placeholder: "Details incomplete",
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
