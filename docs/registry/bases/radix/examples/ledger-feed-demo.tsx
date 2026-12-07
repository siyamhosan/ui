"use client";

import { ArrowDownLeftIcon, ArrowUpRightIcon, Undo2Icon } from "lucide-react";
import { useState } from "react";

import {
  type LedgerEntry,
  LedgerFeed,
} from "@/registry/bases/radix/components/ledger-feed";
import { mergePages } from "@/registry/bases/radix/components/ledger-feed-logic";

const NOW = new Date("2026-11-05T15:00:00Z");

const KINDS = [
  {
    value: "topup",
    label: "Top-ups",
    icon: <ArrowDownLeftIcon />,
    tone: "success" as const,
  },
  { value: "charge", label: "Charges", icon: <ArrowUpRightIcon /> },
  {
    value: "refund",
    label: "Refunds",
    icon: <Undo2Icon />,
    tone: "info" as const,
  },
];

const FIRST: LedgerEntry[] = [
  {
    id: "e8",
    at: "2026-11-05T14:10:00Z",
    title: "Card top-up",
    description: "Visa ending 4242",
    kind: "topup",
    amount: 12000,
    currency: "USD",
    balanceAfter: 15350,
  },
  {
    id: "e7",
    at: "2026-11-05T09:30:00Z",
    title: "Storage plan",
    kind: "charge",
    amount: -2450,
    currency: "USD",
    balanceAfter: 3350,
    status: "pending",
  },
  {
    id: "e6",
    at: "2026-11-04T16:45:00Z",
    title: "Refund for invoice 1042",
    kind: "refund",
    amount: 900,
    currency: "USD",
    balanceAfter: 5800,
  },
  {
    id: "e5",
    at: "2026-11-04T08:00:00Z",
    title: "Seat licences",
    kind: "charge",
    amount: -4000,
    currency: "USD",
    balanceAfter: 4900,
  },
];

const OLDER: LedgerEntry[] = [
  {
    id: "e4",
    at: "2026-11-03T12:00:00Z",
    title: "Card top-up",
    kind: "topup",
    amount: 10000,
    currency: "USD",
    balanceAfter: 8900,
  },
  {
    id: "e3",
    at: "2026-11-02T12:00:00Z",
    title: "Export credits",
    kind: "charge",
    amount: -1100,
    currency: "USD",
    balanceAfter: -1100,
  },
];

export default function LedgerFeedDemo() {
  const [entries, setEntries] = useState(FIRST);
  const [more, setMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadMore = () => {
    setMore(true);
    setTimeout(() => {
      setEntries((prev) => mergePages(prev, OLDER));
      setMore(false);
      setHasMore(false);
    }, 700);
  };

  return (
    <div className="w-full max-w-2xl">
      <LedgerFeed
        ariaLabel="Wallet activity"
        entries={entries}
        kinds={KINDS}
        now={NOW}
        showBalance
        showDaySubtotal
        hasMore={hasMore}
        loadingMore={more}
        onLoadMore={loadMore}
      />
    </div>
  );
}
