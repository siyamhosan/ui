"use client";

import { ArchiveIcon, UserPlusIcon } from "lucide-react";
import { useState } from "react";

import {
  type ResponsiveColumn,
  ResponsiveTable,
} from "@/registry/bases/radix/components/responsive-table";
import { SelectionToolbar } from "@/registry/bases/radix/components/selection-toolbar";
import { proportional } from "@/registry/bases/radix/components/table-columns";

type Member = {
  id: string;
  name: string;
  role: string;
  team: string;
  joined: string;
  locked?: boolean;
};

const MEMBERS: Member[] = [
  {
    id: "m1",
    name: "Ana Silva",
    role: "Designer",
    team: "Brand",
    joined: "2023-04-11",
  },
  {
    id: "m2",
    name: "Ben Okafor",
    role: "Engineer",
    team: "Platform",
    joined: "2022-09-02",
  },
  {
    id: "m3",
    name: "Cleo Marsh",
    role: "Engineer",
    team: "Platform",
    joined: "2024-01-15",
  },
  {
    id: "m4",
    name: "Dev Patel",
    role: "Owner",
    team: "Admin",
    joined: "2021-06-30",
    locked: true,
  },
  {
    id: "m5",
    name: "Eli Novak",
    role: "Support",
    team: "Care",
    joined: "2024-07-08",
  },
];

const COLUMNS: ResponsiveColumn<Member>[] = [
  { key: "name", header: "Name", width: proportional(3), mobile: "title" },
  { key: "role", header: "Role", width: proportional(2), mobile: "subtitle" },
  { key: "team", header: "Team", width: proportional(2) },
  { key: "joined", header: "Joined", width: proportional(2) },
];

export default function ResponsiveTableSelectionDemo() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    new Set(["m2"]),
  );

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <ResponsiveTable
        caption="Team members"
        data={MEMBERS}
        columns={COLUMNS}
        idKey="id"
        rowLabel={(m) => m.name}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        isRowSelectable={(m) => !m.locked}
        selectionDisabledReason={(m) =>
          m.locked ? "Owners cannot be changed." : undefined
        }
      />
      <SelectionToolbar
        placement="inline"
        count={selected.size}
        noun="members"
        onClear={() => setSelected(new Set())}
        actions={[
          {
            id: "assign",
            label: "Assign",
            icon: UserPlusIcon,
            onSelect: () => {},
          },
          {
            id: "archive",
            label: "Archive",
            icon: ArchiveIcon,
            onSelect: () => {},
          },
        ]}
      />
    </div>
  );
}
