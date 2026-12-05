"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";

import {
  RosterEditor,
  type RosterMember,
} from "@/registry/bases/radix/components/roster-editor";
import { Button } from "@/registry/bases/radix/ui/button";

const ROLES = [
  { value: "player", label: "Player" },
  { value: "substitute", label: "Substitute" },
  { value: "coach", label: "Coach" },
];

const CANDIDATES: RosterMember[] = [
  {
    id: "p4",
    name: "Dana Okafor",
    subtitle: "dana@example.com",
    role: "player",
  },
  { id: "p5", name: "Eli Brandt", subtitle: "eli@example.com", role: "player" },
  {
    id: "p6",
    name: "Fatima Noor",
    subtitle: "fatima@example.com",
    role: "substitute",
  },
];

export default function RosterEditorDemo() {
  const [members, setMembers] = useState<RosterMember[]>([
    {
      id: "p1",
      name: "Ana Silva",
      subtitle: "ana@example.com",
      role: "player",
      lead: true,
    },
    {
      id: "p2",
      name: "Marcus Lee",
      subtitle: "marcus@example.com",
      role: "player",
    },
    {
      id: "p3",
      name: "Priya Nair",
      subtitle: "priya@example.com",
      role: "coach",
    },
  ]);
  const next = CANDIDATES.find((c) => !members.some((m) => m.id === c.id));

  return (
    <div className="w-full max-w-xl">
      <RosterEditor
        members={members}
        roles={ROLES}
        min={4}
        max={5}
        onChange={setMembers}
        labels={{ item: "player", items: "players", lead: "Captain" }}
        addSlot={
          next ? (
            <Button
              variant="outline"
              size="sm"
              className="justify-self-start"
              onClick={() => setMembers((m) => [...m, next])}
            >
              <PlusIcon aria-hidden />
              Add {next.name}
            </Button>
          ) : null
        }
      />
    </div>
  );
}
