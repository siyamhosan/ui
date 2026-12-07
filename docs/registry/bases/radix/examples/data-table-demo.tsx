"use client";

import { useMemo, useState } from "react";

import { DataTable } from "@/registry/bases/radix/components/data-table";
import {
  proportional,
  type TableColumn,
} from "@/registry/bases/radix/components/table-columns";
import { Badge } from "@/registry/bases/radix/ui/badge";

type Project = {
  id: string;
  name: string;
  city: string;
  members: number;
  status: "active" | "pending";
};

const PROJECTS: Project[] = [
  {
    id: "t1",
    name: "Atlas",
    city: "Lisbon",
    members: 12,
    status: "active",
  },
  { id: "t2", name: "Beacon", city: "Oslo", members: 9, status: "active" },
  {
    id: "t3",
    name: "Cobalt",
    city: "Porto",
    members: 14,
    status: "pending",
  },
  {
    id: "t4",
    name: "Drift",
    city: "Gdansk",
    members: 11,
    status: "active",
  },
  {
    id: "t5",
    name: "Ember",
    city: "Bergen",
    members: 8,
    status: "pending",
  },
];

const COLUMNS: TableColumn<Project>[] = [
  { key: "name", header: "Project", sortable: true, width: proportional(3) },
  {
    key: "city",
    header: "City",
    sortable: true,
    width: proportional(2),
    hideBelow: "sm",
  },
  {
    key: "members",
    header: "Members",
    sortable: true,
    align: "end",
    width: proportional(1),
  },
  {
    key: "status",
    header: "Status",
    width: proportional(1),
    renderCell: (project) => (
      <Badge variant={project.status === "active" ? "success" : "warning"}>
        {project.status === "active" ? "Active" : "Pending"}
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
    return [...PROJECTS].sort((a, b) => {
      const left = a[sort as keyof Project];
      const right = b[sort as keyof Project];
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
        rowLabel={(project) => project.name}
        sort={sort}
        order={order}
        onSortChange={(key, direction) => {
          setSort(key);
          setOrder(direction);
        }}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        isRowSelectable={(project) => project.status === "active"}
        selectionDisabledReason={(project) =>
          project.status === "pending"
            ? "Approve the project first."
            : undefined
        }
      />
    </div>
  );
}
