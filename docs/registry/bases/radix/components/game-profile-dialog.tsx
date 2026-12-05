"use client";

import { useEffect, useState } from "react";

import { FormDialog } from "@/registry/bases/radix/components/form-overlay";
import { TextField } from "@/registry/bases/radix/components/text-field";

/** A game profile as the dialog edits it. */
export type EditableGameProfile = { gamePlayerId: string; inGameName: string };

export function GameProfileDialog(props: {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** The profile being edited; null adds a new one. */
  profile: EditableGameProfile | null;
  personName: string;
  /** Text under the title, replacing the default that names the person. */
  description?: string;
  /** Hint under the read-only player ID when editing. */
  idHint?: string;
  onSave(input: { gamePlayerId: string; inGameName: string }): Promise<unknown>;
}) {
  const { open, profile } = props;
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  useEffect(() => {
    if (open) {
      setId(profile?.gamePlayerId ?? "");
      setName(profile?.inGameName ?? "");
    }
  }, [open, profile]);

  const missing = !/^\d{4,12}$/.test(id.trim())
    ? "Enter the player ID, a number of 4 to 12 digits."
    : !name.trim()
      ? "Enter the in-game name."
      : undefined;

  return (
    <FormDialog
      open={open}
      onOpenChange={props.onOpenChange}
      title={profile ? "Edit game profile" : "Add game profile"}
      description={
        props.description ??
        `The in-game account ${props.personName} plays on. Each player ID can belong to one person.`
      }
      submitLabel={profile ? "Save profile" : "Add profile"}
      submitDisabled={Boolean(missing)}
      submitDisabledReason={missing}
      dirty={
        profile
          ? id !== profile.gamePlayerId || name !== profile.inGameName
          : Boolean(id || name)
      }
      success={{
        title: profile ? "Profile saved" : "Profile added",
        message: `${props.personName} plays as ${name.trim()} (player ID ${id.trim()}).`,
      }}
      onSubmit={async () => {
        await props.onSave({
          gamePlayerId: id.trim(),
          inGameName: name.trim(),
        });
      }}
    >
      <TextField
        label="Player ID"
        required
        mono
        inputMode="numeric"
        value={id}
        onChange={setId}
        autoComplete="off"
        readOnly={Boolean(profile)}
        hint={
          profile
            ? (props.idHint ?? "The player ID can't be changed once added.")
            : undefined
        }
      />
      <TextField
        label="In-game name"
        required
        value={name}
        onChange={setName}
        autoComplete="off"
      />
    </FormDialog>
  );
}
