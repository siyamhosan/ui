"use client";

import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { UnsavedBar } from "@/registry/bases/radix/components/unsaved-bar";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

export default function AppShellFallbackDemo() {
  const [saved, setSaved] = useState("Harbor Hall");
  const [venue, setVenue] = useState("North Pavilion");
  const dirty = venue !== saved;
  return (
    <div className="relative h-[360px] w-full overflow-auto rounded-lg border border-edge">
      <div className="grid gap-4 p-4">
        <div className="grid max-w-sm gap-1.5">
          <Label htmlFor="fallback-venue">Venue</Label>
          <Input
            id="fallback-venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
          />
        </div>
        <p className="h-64 text-sm text-muted-foreground">
          No AppShell around this page, so the bar sticks to the bottom of the
          scrolling frame.
        </p>
      </div>
      {dirty ? (
        <AppShell.BottomBar id="save" layer="save">
          <UnsavedBar
            sticky={false}
            dirty
            changes={[`Venue: ${venue || "empty"}`]}
            onSave={() => setSaved(venue)}
            onDiscard={() => setVenue(saved)}
          />
        </AppShell.BottomBar>
      ) : null}
    </div>
  );
}
