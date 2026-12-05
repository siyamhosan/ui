"use client";

import {
  StatusBadge,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import {
  type VirtualColumn,
  VirtualTable,
} from "@/registry/bases/radix/components/virtual-table";

type Registration = {
  id: number;
  team: string;
  city: string;
  players: number;
  status: "confirmed" | "pending" | "cancelled";
};

const CITIES = ["Dhaka", "Lisbon", "Austin", "Osaka", "Nairobi", "Bergen"];
const STATUSES = ["confirmed", "pending", "confirmed", "cancelled"] as const;

const TONE: Record<Registration["status"], StatusTone> = {
  confirmed: "success",
  pending: "warning",
  cancelled: "neutral",
};

const registration = (index: number): Registration => ({
  id: index + 1,
  team: `Team ${String(index + 1).padStart(4, "0")}`,
  city: CITIES[index % CITIES.length] ?? "",
  players: 5 + (index % 4),
  status: STATUSES[index % STATUSES.length] ?? "pending",
});

const COLUMNS: VirtualColumn<Registration>[] = [
  { key: "team", header: "Team", className: "w-40", cell: (r) => r.team },
  { key: "city", header: "City", className: "w-32", cell: (r) => r.city },
  {
    key: "players",
    header: "Players",
    className: "w-24",
    cell: (r) => r.players,
  },
  {
    key: "status",
    header: "Status",
    cell: (r) => (
      <StatusBadge status={r.status} tone={TONE[r.status]} density="compact" />
    ),
  },
];

export default function VirtualTableDemo() {
  return (
    <VirtualTable
      className="w-full max-w-xl"
      label="Registrations"
      count={10_000}
      row={registration}
      rowKey={(r) => String(r.id)}
      columns={COLUMNS}
      height={280}
      rowHeight={40}
    />
  );
}
