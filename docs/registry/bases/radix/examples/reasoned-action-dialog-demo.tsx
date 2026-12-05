"use client";

import { useState } from "react";

import { ReasonedActionDialog } from "@/registry/bases/radix/components/reasoned-action-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ReasonedActionDialogDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Disqualify team
      </Button>
      <ReasonedActionDialog
        open={open}
        onOpenChange={setOpen}
        destructive
        title="Disqualify Orbit Gaming?"
        description="The team is removed from the bracket."
        confirmLabel="Disqualify"
        reason={{ required: true, minLength: 10, label: "Reason" }}
        risk={{
          label: "Effect on results",
          options: [
            {
              value: "keep",
              label: "Keep past results",
              description: "Earlier matches still count.",
            },
            {
              value: "void",
              label: "Void all results",
              description: "Every match involving the team is voided.",
            },
          ],
          defaultValue: "keep",
        }}
        summary={[
          { label: "3 matches", detail: "Marked as forfeits" },
          { label: "1 group", detail: "Standings recalculated" },
        ]}
        successTitle="Team disqualified"
        onConfirm={async ({ risk }) => {
          await wait(600);
          return risk === "void"
            ? "Reason recorded. Past results are void."
            : "Reason recorded. Past results still count.";
        }}
      />
    </>
  );
}
