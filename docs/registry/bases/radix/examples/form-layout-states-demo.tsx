"use client";

import { useState } from "react";

import {
  FormLayout,
  type FormLayoutState,
} from "@/registry/bases/radix/components/form-layout";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { Button } from "@/registry/bases/radix/ui/button";

type Mode = "form" | "loading" | "error" | "forbidden" | "success" | "history";

const MODES: { id: Mode; label: string }[] = [
  { id: "form", label: "Form" },
  { id: "loading", label: "Loading" },
  { id: "error", label: "Error" },
  { id: "forbidden", label: "Forbidden" },
  { id: "success", label: "Success" },
  { id: "history", label: "With history" },
];

const INVOICES = [
  ["INV-2041", "Acme Supplies", "$1,200.00"],
  ["INV-2040", "North Studio", "$480.00"],
  ["INV-2039", "Bright Print", "$96.50"],
];

export default function FormLayoutStatesDemo() {
  const [mode, setMode] = useState<Mode>("form");
  const [client, setClient] = useState("");

  const state: FormLayoutState =
    mode === "loading"
      ? { kind: "loading" }
      : mode === "error"
        ? {
            kind: "error",
            message: "The server did not respond.",
            onRetry: () => setMode("form"),
          }
        : mode === "forbidden"
          ? { kind: "forbidden", requirement: "Billing access" }
          : { kind: "ready" };

  return (
    <div className="grid w-full gap-2">
      <div className="flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <Button
            key={m.id}
            type="button"
            size="sm"
            variant={mode === m.id ? "default" : "outline"}
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </Button>
        ))}
      </div>
      <div className="h-[420px] overflow-auto rounded-lg border border-edge">
        <FormLayout
          header={{
            title: "New invoice",
            back: { href: "#", label: "Back to invoices" },
          }}
          state={state}
          onSubmit={(e) => e.preventDefault()}
          stickyActions="never"
        >
          <FormLayout.Section title="Client">
            <TextField
              label="Client name"
              value={client}
              onChange={setClient}
            />
          </FormLayout.Section>
          {mode === "success" ? (
            <FormLayout.Result
              tone="success"
              title="Invoice created"
              message="INV-2042 was saved as a draft."
              primary={{
                label: "Create another",
                onClick: () => setMode("form"),
              }}
            />
          ) : null}
          <FormLayout.Actions primary={{ label: "Create invoice" }} />
          {mode === "history" ? (
            <FormLayout.Below title="Recent invoices">
              <ul className="divide-y divide-edge rounded-lg border border-edge text-sm">
                {INVOICES.map(([id, name, total]) => (
                  <li key={id} className="flex justify-between gap-3 px-3 py-2">
                    <span>
                      {id} <span className="text-muted-foreground">{name}</span>
                    </span>
                    <span className="tabular-nums">{total}</span>
                  </li>
                ))}
              </ul>
            </FormLayout.Below>
          ) : null}
        </FormLayout>
      </div>
    </div>
  );
}
