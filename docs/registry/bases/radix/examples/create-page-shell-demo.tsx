"use client";

import { useState } from "react";

import { CreatePageShell } from "@/registry/bases/radix/components/create-page-shell";
import { TextField } from "@/registry/bases/radix/components/text-field";

export default function CreatePageShellDemo() {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");

  return (
    <div className="max-h-[420px] w-full max-w-xl overflow-y-auto rounded-lg border p-4">
      <CreatePageShell
        title="New team"
        description="Teams can be added to any event later."
        dirty={name !== ""}
        submitLabel="Create team"
        issues={
          name.trim()
            ? []
            : [{ message: "Enter a team name", fieldId: "create-team-name" }]
        }
        onCancel={() => {
          setName("");
          setStatus("Cancelled.");
        }}
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setStatus(`Created "${name}".`);
          setName("");
        }}
      >
        <TextField
          id="create-team-name"
          label="Team name"
          value={name}
          onChange={setName}
        />
        {status ? (
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {status}
          </p>
        ) : null}
      </CreatePageShell>
    </div>
  );
}
