"use client";

import { useState } from "react";

import type { TableColumn } from "@/registry/bases/radix/components/table-columns";

import { useResourceListState } from "@/registry/bases/radix/components/resource-list-state";
import { ResourceTable } from "@/registry/bases/radix/components/resource-table";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";

type Team = {
  id: string;
  name: string;
  owner: string;
  members: number;
  status: "active" | "pending" | "suspended";
};

const TEAMS: Team[] = [
  {
    id: "t1",
    name: "North Harbor",
    owner: "Ana Silva",
    members: 12,
    status: "active",
  },
  {
    id: "t2",
    name: "Red Lantern",
    owner: "Marcus Lee",
    members: 8,
    status: "active",
  },
  {
    id: "t3",
    name: "Paper Tigers",
    owner: "Priya Nair",
    members: 15,
    status: "pending",
  },
  {
    id: "t4",
    name: "Low Tide",
    owner: "Jon Berg",
    members: 6,
    status: "suspended",
  },
  {
    id: "t5",
    name: "Copper Hill",
    owner: "Sofia Ruiz",
    members: 10,
    status: "active",
  },
  {
    id: "t6",
    name: "Night Market",
    owner: "Tariq Aziz",
    members: 9,
    status: "pending",
  },
];

const TONES = {
  active: "success",
  pending: "warning",
  suspended: "error",
} as const;

const LABELS = {
  active: "Active",
  pending: "Pending",
  suspended: "Suspended",
} as const;

const COLUMNS: TableColumn<Team>[] = [
  { key: "name", header: "Team", sortable: true },
  { key: "owner", header: "Owner", sortable: true },
  { key: "members", header: "Members", align: "end", sortable: true },
  {
    key: "status",
    header: "Status",
    renderCell: (t) => (
      <StatusBadge
        tone={TONES[t.status]}
        label={LABELS[t.status]}
        density="compact"
      />
    ),
  },
];

export default function ResourceTableDemo() {
  const list = useResourceListState({ pageSize: 10 });
  const [sort, setSort] = useState("name");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const sorted = [...TEAMS].sort((a, b) => {
    const x = a[sort as keyof Team];
    const y = b[sort as keyof Team];
    const cmp =
      typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y));
    return order === "asc" ? cmp : -cmp;
  });
  const page = list.apply(sorted, {
    match: (t, q) =>
      t.name.toLowerCase().includes(q) || t.owner.toLowerCase().includes(q),
  });

  return (
    <div className="w-full max-w-2xl">
      <ResourceTable
        label="teams"
        items={page.rows}
        idKey="id"
        columns={COLUMNS}
        rowLabel={(t) => t.name}
        sort={sort}
        order={order}
        onSortChange={(s, o) => {
          setSort(s);
          setOrder(o);
        }}
        search={{
          value: list.state.query,
          onChange: list.setQuery,
          placeholder: "Search name or owner",
        }}
        pagination={{
          page: page.page,
          pageSize: list.state.pageSize,
          total: page.total,
          onPageChange: list.setPage,
        }}
        selectedIds={list.state.selected}
        onSelectedIdsChange={list.setSelected}
        isRowSelectable={(t) => t.status !== "suspended"}
        selectionDisabledReason={(t) =>
          t.status === "suspended"
            ? "Suspended teams can't be selected."
            : undefined
        }
        empty={{ title: "No teams yet" }}
      />
    </div>
  );
}
