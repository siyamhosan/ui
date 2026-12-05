"use client";

import { useState } from "react";

import {
  RecordSheet,
  RecordSheetSection,
} from "@/registry/bases/radix/components/record-sheet";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

export default function RecordSheetDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open record
      </Button>
      <RecordSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Orbit Gaming"
        description="Registered 2 Apr 2026"
        status={<StatusBadge tone="success" label="Approved" />}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button>Edit team</Button>
          </>
        }
        tabs={[
          {
            value: "overview",
            label: "Overview",
            content: (
              <>
                <RecordSheetSection title="Contact">
                  <p className="text-sm text-muted-foreground">
                    Maya Okafor, maya@example.com
                  </p>
                </RecordSheetSection>
                <RecordSheetSection title="Notes" count={1}>
                  <p className="text-sm text-muted-foreground">
                    Prefers morning slots.
                  </p>
                </RecordSheetSection>
              </>
            ),
          },
          {
            value: "players",
            label: "Players",
            count: 5,
            content: (
              <p className="text-sm text-muted-foreground">
                Five players are registered.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
