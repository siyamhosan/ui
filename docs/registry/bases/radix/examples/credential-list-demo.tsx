"use client";

import { useState } from "react";

import {
  type Credential,
  CredentialList,
} from "@/registry/bases/radix/components/credential-list";

const NOW = new Date("2026-06-01T12:00:00Z");

const SESSIONS: Credential[] = [
  {
    id: "s1",
    kind: "session",
    name: "Chrome on Linux",
    current: true,
    createdAt: "2026-05-31T09:00:00Z",
    lastUsedAt: "2026-06-01T11:55:00Z",
    details: ["203.0.113.8"],
  },
  {
    id: "s2",
    kind: "session",
    name: "Safari on iPhone",
    createdAt: "2026-05-20T09:00:00Z",
    lastUsedAt: "2026-05-29T18:00:00Z",
    details: ["198.51.100.23"],
  },
  {
    id: "s3",
    kind: "session",
    name: "Firefox on Windows",
    createdAt: "2026-05-02T09:00:00Z",
    lastUsedAt: null,
    details: ["192.0.2.57"],
  },
];

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 400));

export default function CredentialListDemo() {
  const [sessions, setSessions] = useState(SESSIONS);

  return (
    <CredentialList
      className="w-full max-w-xl"
      title="Active sessions"
      description="Devices signed in to your account."
      items={sessions}
      now={NOW}
      emptyLabel="No active sessions"
      onRevoke={async (id) => {
        await wait();
        setSessions((list) => list.filter((c) => c.id !== id));
      }}
      onRevokeOthers={async () => {
        await wait();
        setSessions((list) => list.filter((c) => c.current));
      }}
    />
  );
}
