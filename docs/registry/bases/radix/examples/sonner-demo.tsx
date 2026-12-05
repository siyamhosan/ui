"use client";

import { toast } from "sonner";

import { Button } from "@/registry/bases/radix/ui/button";
import { Toaster } from "@/registry/bases/radix/ui/sonner";

export default function SonnerDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast("Event saved", {
            description: "Spring Summit was updated.",
            action: { label: "Undo", onClick: () => {} },
          })
        }
      >
        Default
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.success("Invitation sent")}
      >
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.warning("Venue is almost full")}
      >
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.error("Could not publish the event")}
      >
        Error
      </Button>
      <Toaster />
    </div>
  );
}
