"use client";

import { useState } from "react";

import {
  type Member,
  MemberList,
} from "@/registry/bases/radix/components/member-list";

const NOW = new Date("2026-11-03T12:00:00Z");
const ago = (hours: number) =>
  new Date(NOW.getTime() - hours * 3_600_000).toISOString();

const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
];

const MEMBERS: Member[] = [
  {
    id: "m1",
    name: "Ada Brandt",
    email: "ada@example.com",
    role: "owner",
    status: "active",
  },
  {
    id: "m2",
    name: "Mina Abara",
    email: "mina@example.com",
    role: "admin",
    status: "active",
  },
  {
    id: "m3",
    name: "Dov Lindqvist",
    email: "dov@example.com",
    role: "member",
    status: "active",
  },
  {
    id: "m4",
    name: "Priya Raman",
    email: "priya@example.com",
    role: "viewer",
    status: "disabled",
  },
  {
    id: "m5",
    name: "tomas@example.com",
    email: "tomas@example.com",
    role: "member",
    status: "invited",
    invitedAt: ago(30),
  },
];

export default function MemberListDemo() {
  const [members, setMembers] = useState(MEMBERS);

  return (
    <MemberList
      className="w-full max-w-2xl"
      members={members}
      roles={ROLES}
      meId="m1"
      canManage
      now={NOW}
      onInvite={() => {}}
      onRoleChange={async (id, role) =>
        setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, role } : m)))
      }
      onReissue={async (id) =>
        setMembers((ms) =>
          ms.map((m) =>
            m.id === id ? { ...m, invitedAt: NOW.toISOString() } : m,
          ),
        )
      }
      onRemove={async (id) => setMembers((ms) => ms.filter((m) => m.id !== id))}
    />
  );
}
