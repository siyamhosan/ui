"use client";

import { useState } from "react";

import {
  type EditableGameProfile,
  GameProfileDialog,
} from "@/registry/bases/radix/components/game-profile-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

export default function GameProfileDialogDemo() {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<EditableGameProfile | null>({
    gamePlayerId: "4820193",
    inGameName: "NightOwl",
  });

  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit game profile</Button>
      <GameProfileDialog
        open={open}
        onOpenChange={setOpen}
        profile={profile}
        personName="Ana Costa"
        onSave={async (input) => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          setProfile(input);
        }}
      />
    </>
  );
}
