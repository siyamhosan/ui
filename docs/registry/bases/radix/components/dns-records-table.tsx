"use client";

import {
  type RecordsColumn,
  RecordsTable,
} from "@/registry/bases/radix/components/records-table";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import {
  VERIFY,
  type VerifyState,
} from "@/registry/bases/radix/components/verification-logic";

export type DnsRecord = {
  type: string;
  name: string;
  value: string;
  ttl?: string;
  /** Per-record verification state; shown when the table has `showStatus`. */
  state?: VerifyState;
};

const BASE: readonly RecordsColumn<DnsRecord>[] = [
  { id: "type", header: "Type", value: (r) => r.type, className: "w-20" },
  {
    id: "name",
    header: "Name",
    value: (r) => r.name,
    copyLabel: (r) => `Copy ${r.type} name`,
    mono: true,
    className: "w-48",
  },
  {
    id: "value",
    header: "Value",
    value: (r) => r.value,
    copyLabel: (r) => `Copy ${r.type} value`,
    mono: true,
  },
];

const TTL: RecordsColumn<DnsRecord> = {
  id: "ttl",
  header: "TTL",
  value: (r) => r.ttl ?? "Auto",
  className: "w-20",
};

const STATUS: RecordsColumn<DnsRecord> = {
  id: "state",
  header: "Status",
  value: (r) => (r.state ? VERIFY[r.state].label : "Not checked"),
  cell: (r) =>
    r.state ? (
      <StatusBadge tone={VERIFY[r.state].tone} label={VERIFY[r.state].label} />
    ) : (
      <span className="text-xs text-muted-foreground">Not checked</span>
    ),
  className: "w-40",
};

export type DnsColumns = "ttl" | "status" | "none";

export function DnsRecordsTable({
  records,
  caption = "DNS records",
  showStatus,
  columns,
  emptyText,
  emptyDescription,
  className,
}: {
  records: readonly DnsRecord[];
  /** Screen-reader caption. */
  caption?: string;
  showStatus?: boolean;
  columns?: DnsColumns;
  emptyText?: string;
  emptyDescription?: string;
  className?: string;
}) {
  const last = columns ?? (showStatus ? "status" : "ttl");
  return (
    <RecordsTable
      columns={
        last === "none" ? BASE : [...BASE, last === "status" ? STATUS : TTL]
      }
      rows={records}
      getKey={(r) => `${r.type}-${r.name}-${r.value}`}
      caption={caption}
      emptyText={emptyText}
      emptyDescription={emptyDescription}
      className={className}
    />
  );
}
