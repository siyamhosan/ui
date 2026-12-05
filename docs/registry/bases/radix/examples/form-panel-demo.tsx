"use client";

import { useState } from "react";

import { FormPanel } from "@/registry/bases/radix/components/form-panel";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { Button } from "@/registry/bases/radix/ui/button";

export default function FormPanelDemo() {
  const [open, setOpen] = useState(false);
  const [domains, setDomains] = useState(["go.example.com"]);
  const [host, setHost] = useState("");

  return (
    <div className="grid w-full max-w-md gap-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-medium">Domains ({domains.length})</h4>
        <Button size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
          Add domain
        </Button>
      </div>
      <FormPanel
        open={open}
        onOpenChange={setOpen}
        title="Add a domain"
        description="You will verify it with a DNS record next."
        submitLabel="Add domain"
        onSubmit={async () => {
          if (!host.trim()) throw new Error("Enter a hostname.");
          if (domains.includes(host.trim()))
            throw new Error("That domain is already in the list.");
          await new Promise((resolve) => setTimeout(resolve, 500));
          setDomains((list) => [...list, host.trim()]);
          setHost("");
        }}
      >
        <TextField
          label="Hostname"
          value={host}
          onChange={setHost}
          placeholder="links.example.com"
        />
      </FormPanel>
      <ul className="divide-y rounded-lg border text-sm">
        {domains.map((domain) => (
          <li key={domain} className="px-3 py-2">
            {domain}
          </li>
        ))}
      </ul>
    </div>
  );
}
