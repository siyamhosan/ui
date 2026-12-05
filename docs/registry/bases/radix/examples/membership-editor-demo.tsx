"use client";

import { useState } from "react";

import {
  type Membership,
  MembershipEditor,
} from "@/registry/bases/radix/components/membership-editor";

const ROLES = [
  { value: "captain", label: "Captain" },
  { value: "player", label: "Player" },
  { value: "coach", label: "Coach" },
];

const PEOPLE = [
  { value: "p1", label: "Ava Lindqvist", description: "ava@example.com" },
  { value: "p2", label: "Ben Okoro", description: "ben@example.com" },
  { value: "p3", label: "Chloe Martin", description: "chloe@example.com" },
  { value: "p4", label: "Dev Patel", description: "dev@example.com" },
];

export default function MembershipEditorDemo() {
  const [members, setMembers] = useState<Membership[]>([
    {
      id: "p1",
      name: "Ava Lindqvist",
      secondary: "ava@example.com",
      role: "captain",
      lockedReason: "Only captain",
    },
    {
      id: "p2",
      name: "Ben Okoro",
      secondary: "ben@example.com",
      role: "player",
    },
  ]);

  return (
    <MembershipEditor
      className="w-full max-w-xl"
      noun="player"
      defaultRole="player"
      members={members}
      roles={ROLES}
      search={async (q) =>
        PEOPLE.filter((p) => p.label.toLowerCase().includes(q.toLowerCase()))
      }
      onAdd={async (id, role) => {
        const person = PEOPLE.find((p) => p.value === id);
        if (person)
          setMembers((m) => [
            ...m,
            {
              id,
              name: person.label,
              secondary: person.description,
              role,
            },
          ]);
      }}
      onRoleChange={async (id, role) =>
        setMembers((m) => m.map((x) => (x.id === id ? { ...x, role } : x)))
      }
      onRemove={async (id) => {
        setMembers((m) => m.filter((x) => x.id !== id));
        return "Removed from the roster.";
      }}
    />
  );
}
