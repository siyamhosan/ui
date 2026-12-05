"use client";

import { PlusIcon, UsersIcon } from "lucide-react";
import { useState } from "react";

import type { SortOrder } from "@/registry/bases/radix/components/resource-rows-logic";

import { FilterSelect } from "@/registry/bases/radix/components/filter-bar";
import { RowStatus } from "@/registry/bases/radix/components/list-row";
import { ResourceList } from "@/registry/bases/radix/components/resource-list";
import {
  toActiveFilters,
  useResourceListState,
} from "@/registry/bases/radix/components/resource-list-state";
import { Button } from "@/registry/bases/radix/ui/button";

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
  {
    id: "t7",
    name: "Blue Meridian",
    owner: "Lena Fox",
    members: 14,
    status: "active",
  },
  {
    id: "t8",
    name: "Old Foundry",
    owner: "Omar Haddad",
    members: 7,
    status: "active",
  },
];

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "suspended", label: "Suspended" },
];

const TONES = {
  active: "success",
  pending: "warning",
  suspended: "error",
} as const;

export default function ResourceListDemo() {
  const list = useResourceListState({ pageSize: 5 });
  const [opened, setOpened] = useState<string | null>(null);
  const [sort, setSort] = useState<{ value: string; order: SortOrder }>({
    value: "name",
    order: "asc",
  });
  const sorted = [...TEAMS].sort((a, b) => {
    const cmp =
      sort.value === "members"
        ? a.members - b.members
        : a.name.localeCompare(b.name);
    return sort.order === "asc" ? cmp : -cmp;
  });
  const page = list.apply(sorted, {
    match: (t, q) =>
      t.name.toLowerCase().includes(q) || t.owner.toLowerCase().includes(q),
    filters: { status: (t, value) => t.status === value },
  });

  return (
    <div className="w-full max-w-2xl">
      <ResourceList
        label="teams"
        items={page.rows}
        getId={(t) => t.id}
        getRow={(t) => ({
          leading: <UsersIcon className="text-muted-foreground" />,
          title: t.name,
          subtitle: t.owner,
          status: (
            <RowStatus
              tone={TONES[t.status]}
              label={STATUS_OPTIONS.find((o) => o.value === t.status)?.label}
            />
          ),
          meta: String(t.members),
        })}
        header={{
          name: { label: "Team", sortKey: "name" },
          status: "Status",
          meta: { label: "Members", sortKey: "members" },
        }}
        sort={{
          ...sort,
          onChange: (value, order) => setSort({ value, order }),
        }}
        onOpenItem={(t) => setOpened(t.name)}
        activeId={TEAMS.find((t) => t.name === opened)?.id}
        search={{
          value: list.state.query,
          onChange: list.setQuery,
          placeholder: "Search name or owner",
        }}
        filters={{
          controls: (
            <FilterSelect
              label="Status"
              value={list.state.filters.status ?? ""}
              onValueChange={(v) => list.setFilter("status", v)}
              options={STATUS_OPTIONS}
            />
          ),
          active: toActiveFilters(list.state, [
            { key: "status", label: "Status", options: STATUS_OPTIONS },
          ]),
          onRemove: list.removeFilter,
          onClear: list.clear,
        }}
        toolbarActions={
          <Button size="sm">
            <PlusIcon aria-hidden />
            New team
          </Button>
        }
        pagination={{
          page: page.page,
          pageSize: list.state.pageSize,
          total: page.total,
          onPageChange: list.setPage,
        }}
        selectedIds={list.state.selected}
        onSelectedIdsChange={list.setSelected}
        bulkActions={
          <Button variant="outline" size="xs">
            Suspend
          </Button>
        }
        empty={{
          title: "No teams yet",
          description: "Teams appear here once someone signs up.",
        }}
      />
    </div>
  );
}
