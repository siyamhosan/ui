"use client";

import { ArrowDownLeftIcon, ArrowUpRightIcon } from "lucide-react";
import { useState } from "react";

import {
  type LedgerEntry,
  LedgerFeed,
} from "@/registry/bases/radix/components/ledger-feed";

const NOW = new Date("2026-11-05T15:00:00Z");

const KINDS = [
  {
    value: "in",
    label: "Received",
    icon: <ArrowDownLeftIcon />,
    tone: "success" as const,
  },
  { value: "out", label: "Shipped", icon: <ArrowUpRightIcon /> },
];

const ENTRIES: LedgerEntry[] = [
  {
    id: "m3",
    at: "2026-11-05T11:00:00Z",
    title: "Order 2087",
    kind: "out",
    amount: -12,
    unit: "pcs",
    balanceAfter: 88,
  },
  {
    id: "m2",
    at: "2026-11-04T10:00:00Z",
    title: "Supplier delivery",
    kind: "in",
    amount: 50,
    unit: "pcs",
    balanceAfter: 100,
  },
  {
    id: "m1",
    at: "2026-11-03T10:00:00Z",
    title: "Order 2071",
    kind: "out",
    amount: -5,
    unit: "pcs",
    balanceAfter: 50,
    status: "reversed",
  },
];

export default function LedgerFeedUnitsDemo() {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="grid w-full max-w-2xl gap-4">
      <div className="flex gap-2 text-xs">
        <button
          type="button"
          className="underline"
          onClick={() => setLoading((v) => !v)}
        >
          Toggle loading
        </button>
        <button
          type="button"
          className="underline"
          onClick={() => setFailed((v) => !v)}
        >
          Toggle error
        </button>
      </div>
      <LedgerFeed
        ariaLabel="Stock movements"
        entries={ENTRIES}
        kinds={KINDS}
        now={NOW}
        showBalance
        density="compact"
        loading={loading}
        error={failed ? "The request timed out." : null}
        onRetry={() => setFailed(false)}
      />
    </div>
  );
}
