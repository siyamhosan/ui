"use client";

import { useState } from "react";

import { TextField } from "@/registry/bases/radix/components/text-field";
import { WizardDialog } from "@/registry/bases/radix/components/wizard-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

export default function WizardDialogDemo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");

  return (
    <>
      <Button
        onClick={() => {
          setName("");
          setLocation("");
          setOpen(true);
        }}
      >
        Create project
      </Button>
      <WizardDialog
        open={open}
        onOpenChange={setOpen}
        title="Create project"
        finishLabel="Create project"
        success={{
          title: "Project created",
          message: `${name.trim()} is ready to share.`,
        }}
        onFinish={async () => {
          await new Promise((resolve) => setTimeout(resolve, 700));
        }}
        steps={[
          {
            id: "basics",
            title: "Basics",
            description: "Name it so others can find it.",
            validate: () =>
              name.trim().length < 3 ? "Use at least 3 characters." : null,
            content: (
              <TextField
                label="Project name"
                value={name}
                onChange={setName}
                autoFocus
              />
            ),
          },
          {
            id: "location",
            title: "Location",
            validate: () => (location.trim() ? null : "Enter a location."),
            content: (
              <TextField
                label="Location"
                value={location}
                onChange={setLocation}
              />
            ),
          },
          {
            id: "review",
            title: "Review",
            content: (
              <p className="text-sm">
                {name} in {location}.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
