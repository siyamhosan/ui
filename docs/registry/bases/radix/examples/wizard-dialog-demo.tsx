"use client";

import { useState } from "react";

import { TextField } from "@/registry/bases/radix/components/text-field";
import { WizardDialog } from "@/registry/bases/radix/components/wizard-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

export default function WizardDialogDemo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [venue, setVenue] = useState("");

  return (
    <>
      <Button
        onClick={() => {
          setName("");
          setVenue("");
          setOpen(true);
        }}
      >
        Create event
      </Button>
      <WizardDialog
        open={open}
        onOpenChange={setOpen}
        title="Create event"
        finishLabel="Create event"
        success={{
          title: "Event created",
          message: `${name.trim()} is ready for registrations.`,
        }}
        onFinish={async () => {
          await new Promise((resolve) => setTimeout(resolve, 700));
        }}
        steps={[
          {
            id: "basics",
            title: "Basics",
            description: "Name it so teams can find it.",
            validate: () =>
              name.trim().length < 3 ? "Use at least 3 characters." : null,
            content: (
              <TextField
                label="Event name"
                value={name}
                onChange={setName}
                autoFocus
              />
            ),
          },
          {
            id: "venue",
            title: "Venue",
            validate: () => (venue.trim() ? null : "Enter a venue."),
            content: (
              <TextField label="Venue" value={venue} onChange={setVenue} />
            ),
          },
          {
            id: "review",
            title: "Review",
            content: (
              <p className="text-sm">
                {name} at {venue}.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
