"use client";

import { useState } from "react";

import {
  filterAuditEvents,
  NO_FILTERS,
} from "@/registry/bases/radix/components/audit-event-logic";
import {
  type AuditEvent,
  AuditEventTable,
  type AuditFilters,
} from "@/registry/bases/radix/components/audit-event-table";

const NOW = new Date("2026-03-12T12:00:00Z");
const PAGE_SIZE = 4;

const EVENTS: AuditEvent[] = [
  {
    id: "e1",
    at: "2026-03-12T11:42:00Z",
    actor: { id: "u_1", name: "Mina Hale", role: "Admin" },
    action: "registration.approved",
    target: { type: "registration", id: "reg_1042" },
    reason: "Roster verified.",
    severity: "info",
    before: { status: "pending" },
    after: { status: "approved" },
  },
  {
    id: "e2",
    at: "2026-03-12T10:15:00Z",
    actor: { id: "u_2", name: "Theo Park", role: "Member" },
    action: "event.unpublished",
    target: { type: "event", id: "evt_spring_cup" },
    reason: "Venue changed.",
    severity: "warning",
    before: { published: true },
    after: { published: false },
  },
  {
    id: "e3",
    at: "2026-03-11T16:30:00Z",
    actor: { id: "u_1", name: "Mina Hale", role: "Admin" },
    action: "member.removed",
    target: { type: "member", id: "mem_388" },
    severity: "critical",
  },
  {
    id: "e4",
    at: "2026-03-11T09:05:00Z",
    actor: { id: "u_3" },
    action: "export.created",
    target: { type: "export", id: "exp_77" },
    severity: "info",
  },
  {
    id: "e5",
    at: "2026-03-10T14:20:00Z",
    actor: { id: "u_2", name: "Theo Park", role: "Member" },
    action: "registration.rejected",
    target: { type: "registration", id: "reg_1039" },
    reason: "Duplicate team.",
    severity: "warning",
  },
  {
    id: "e6",
    at: "2026-03-09T08:00:00Z",
    actor: { id: "u_1", name: "Mina Hale", role: "Admin" },
    action: "settings.updated",
    target: { type: "workspace", id: "ws_main" },
    severity: "info",
    before: { timezone: "UTC" },
    after: { timezone: "Europe/Berlin" },
  },
];

export default function AuditEventTableDemo() {
  const [filters, setFilters] = useState<AuditFilters>(NO_FILTERS);
  const [page, setPage] = useState(1);
  const matching = filterAuditEvents(EVENTS, filters, NOW);
  const rows = matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AuditEventTable
      className="w-full max-w-3xl"
      events={rows}
      actions={[...new Set(EVENTS.map((e) => e.action))]}
      total={matching.length}
      filters={filters}
      onFiltersChange={(next) => {
        setFilters(next);
        setPage(1);
      }}
      paging={{ page, pageSize: PAGE_SIZE, onPageChange: setPage }}
      onExport={() => {}}
    />
  );
}
