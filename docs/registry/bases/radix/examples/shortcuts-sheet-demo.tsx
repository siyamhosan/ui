"use client";

import { useState } from "react";

import { ShortcutsSheet } from "@/registry/bases/radix/components/shortcuts-sheet";
import { Button } from "@/registry/bases/radix/ui/button";

const GROUPS = [
  {
    title: "List",
    items: [
      { keys: ["J", "↓"], label: "Next item" },
      { keys: ["K", "↑"], label: "Previous item" },
      { keys: ["Enter"], label: "Open item" },
    ],
  },
  {
    title: "Review",
    items: [
      { keys: ["A"], label: "Approve" },
      { keys: ["C"], label: "Request changes" },
      { keys: ["R"], label: "Reject" },
    ],
  },
];

export default function ShortcutsSheetDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show shortcuts
      </Button>
      <ShortcutsSheet open={open} onOpenChange={setOpen} groups={GROUPS} />
    </>
  );
}
