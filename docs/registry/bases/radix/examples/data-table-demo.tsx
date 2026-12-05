"use client";

import { useMemo, useState } from "react";

import { DataTable } from "@/registry/bases/radix/components/data-table";
import {
  proportional,
  type TableColumn,
} from "@/registry/bases/radix/components/table-columns";
import { Badge } from "@/registry/bases/radix/ui/badge";

type Team = {
  id: string;
  name: string;
  city: string;
  players: number;
  status: "active" | "pending";
};

const TEAMS: Team[] = [
  {
    id: "t1",
    name: "Night Owls",
    city: "Lisbon",
    players: 12,
    status: "active",
  },
  { id: "t2", name: "Red Foxes", city: "Oslo", players: 9, status: "active" },
  {
    id: "t3",
    name: "Blue Herons",
    city: "Porto",
    players: 14,
    status: "pending",
  },
  {
    id: "t4",
    name: "Iron Wolves",
    city: "Gdansk",
    players: 11,
    status: "active",
  },
  {
    id: "t5",
    name: "Silver Hawks",
    city: "Bergen",
    players: 8,
    status: "pending",
  },
];

const COLUMNS: TableColumn<Team>[] = [
  { key: "name", header: "Team", sortable: true, width: proportional(3) },
  {
    key: "city",
    header: "City",
    sortable: true,
    width: proportional(2),
    hideBelow: "sm",
  },
  {
    key: "players",
    header: "Players",
    sortable: true,
    align: "end",
    width: proportional(1),
  },
  {
    key: "status",
    header: "Status",
    width: proportional(1),
    renderCell: (team) => (
      <Badge variant={team.status === "active" ? "success" : "warning"}>
        {team.status === "active" ? "Active" : "Pending"}
      </Badge>
    ),
  },
];

export default function DataTableDemo() {
  const [sort, setSort] = useState("name");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const rows = useMemo(() => {
    const direction = order === "asc" ? 1 : -1;
    return [...TEAMS].sort((a, b) => {
      const left = a[sort as keyof Team];
      const right = b[sort as keyof Team];
      const result =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right));
      return result * direction;
    });
  }, [sort, order]);

  return (
    <div className="w-full max-w-xl">
      <DataTable
        data={rows}
        columns={COLUMNS}
        idKey="id"
        rowLabel={(team) => team.name}
        sort={sort}
        order={order}
        onSortChange={(key, direction) => {
          setSort(key);
          setOrder(direction);
        }}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        isRowSelectable={(team) => team.status === "active"}
        selectionDisabledReason={(team) =>
          team.status === "pending" ? "Approve the team first." : undefined
        }
      />
    </div>
  );
}
