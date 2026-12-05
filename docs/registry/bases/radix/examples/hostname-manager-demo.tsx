"use client";

import { useState } from "react";

import {
  HostnameManager,
  type ManagedHostname,
} from "@/registry/bases/radix/components/hostname-manager";

const INITIAL: ManagedHostname[] = [
  {
    id: "h1",
    host: "shop.example.com",
    state: "pending",
    notice: { tone: "info", text: "Keep the CNAME DNS-only, with no proxy." },
    records: [
      {
        type: "CNAME",
        name: "shop",
        value: "edge.platform.example",
        state: "pending",
      },
    ],
  },
];

export default function HostnameManagerDemo() {
  const [rows, setRows] = useState(INITIAL);

  return (
    <div className="w-full max-w-2xl">
      <HostnameManager
        hostnames={rows}
        onAdd={async (host) => {
          setRows((r) => [
            ...r,
            {
              id: host,
              host,
              state: "pending",
              records: [
                {
                  type: "CNAME",
                  name: host.split(".").slice(0, -2).join(".") || "@",
                  value: "edge.platform.example",
                  state: "pending",
                },
              ],
            },
          ]);
        }}
        onVerify={async (id) => {
          setRows((r) =>
            r.map((h) =>
              h.id === id
                ? {
                    ...h,
                    state: "verified",
                    lastCheckedAt: new Date().toISOString(),
                    records: h.records.map((rec) => ({
                      ...rec,
                      state: "verified",
                    })),
                  }
                : h,
            ),
          );
        }}
        onRemove={async (id) => {
          setRows((r) => r.filter((h) => h.id !== id));
        }}
      />
    </div>
  );
}
