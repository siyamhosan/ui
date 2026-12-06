"use client";

import { useState } from "react";

import { TypeToConfirmDialog } from "@/registry/bases/radix/components/type-to-confirm-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

export default function TypeToConfirmDialogDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete workspace
      </Button>
      <TypeToConfirmDialog
        open={open}
        onOpenChange={setOpen}
        kind="workspace"
        name="Harbor Workspace"
        consequence="All 24 projects, their members and reports are deleted. This can't be undone."
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          return "Workspace deleted.";
        }}
      />
    </>
  );
}
