"use client";

import { useState } from "react";

import { SortHeaderButton } from "@/registry/bases/radix/components/sort-header-button";

const COLUMNS = [
  { key: "name", label: "Team" },
  { key: "owner", label: "Owner" },
  { key: "updated", label: "Updated" },
];

export default function SortHeaderButtonDemo() {
  const [sort, setSort] = useState("name");
  const [order, setOrder] = useState<"asc" | "desc">("asc");

  return (
    <div className="flex items-center gap-6 text-xs font-medium text-muted-foreground">
      {COLUMNS.map((column) => (
        <SortHeaderButton
          key={column.key}
          label={column.label}
          active={sort === column.key}
          order={order}
          onSort={() => {
            if (sort === column.key) {
              setOrder(order === "asc" ? "desc" : "asc");
            } else {
              setSort(column.key);
              setOrder("asc");
            }
          }}
        />
      ))}
    </div>
  );
}
