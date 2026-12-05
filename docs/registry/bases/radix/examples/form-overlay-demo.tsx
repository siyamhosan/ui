"use client";

import { useState } from "react";

import {
  FormDialog,
  FormSheet,
} from "@/registry/bases/radix/components/form-overlay";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { Button } from "@/registry/bases/radix/ui/button";

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function FormOverlayDemo() {
  const [kind, setKind] = useState<"dialog" | "sheet" | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const shared = {
    onOpenChange: (open: boolean) => setKind(open ? kind : null),
    title: "Invite a teammate",
    description: "They get an email with a link to join the workspace.",
    submitLabel: "Send invite",
    dirty: name !== "" || email !== "",
    submitDisabled: name.trim() === "" || !email.includes("@"),
    submitDisabledReason: "Enter a name and a valid email.",
    success: {
      title: "Invite sent",
      message: (sent: string) => `${sent} will get an email with a link.`,
    },
    onSubmit: async () => {
      const sent = email.trim();
      await wait(600);
      setName("");
      setEmail("");
      return sent;
    },
    children: (
      <>
        <TextField label="Name" required value={name} onChange={setName} />
        <TextField label="Email" required value={email} onChange={setEmail} />
      </>
    ),
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button onClick={() => setKind("dialog")}>Open dialog</Button>
      <Button variant="outline" onClick={() => setKind("sheet")}>
        Open sheet
      </Button>
      <FormDialog {...shared} open={kind === "dialog"} />
      <FormSheet {...shared} open={kind === "sheet"} />
    </div>
  );
}
