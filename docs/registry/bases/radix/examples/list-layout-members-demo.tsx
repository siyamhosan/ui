"use client";

import { UserPlusIcon } from "lucide-react";
import { useMemo, useState } from "react";

import { ListLayout } from "@/registry/bases/radix/components/list-layout";
import {
  type ResponsiveColumn,
  ResponsiveTable,
} from "@/registry/bases/radix/components/responsive-table";
import { proportional } from "@/registry/bases/radix/components/table-columns";
import { Input } from "@/registry/bases/radix/ui/input";

type Member = { id: string; name: string; role: string; team: string };

const MEMBERS: Member[] = [
  { id: "m1", name: "Ana Reyes", role: "Designer", team: "Product" },
  { id: "m2", name: "Ben Okafor", role: "Engineer", team: "Platform" },
  { id: "m3", name: "Cleo Brandt", role: "Engineer", team: "Platform" },
  { id: "m4", name: "Dev Patel", role: "Owner", team: "Admin" },
  { id: "m5", name: "Eli Novak", role: "Support", team: "Care" },
];

const COLUMNS: ResponsiveColumn<Member>[] = [
  { key: "name", header: "Name", width: proportional(3), mobile: "title" },
  { key: "role", header: "Role", width: proportional(2), mobile: "subtitle" },
  { key: "team", header: "Team", width: proportional(2) },
];

export default function ListLayoutMembersDemo() {
  const [query, setQuery] = useState("");
  const rows = useMemo(
    () =>
      MEMBERS.filter((m) =>
        m.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge bg-background">
      <ListLayout
        label="members"
        width="narrow"
        count={rows.length}
        filtered={query !== ""}
        activeFilterCount={query ? 1 : 0}
        onClearFilters={() => setQuery("")}
        stickyToolbar={false}
      >
        <ListLayout.Header
          title="Members"
          primary={{
            id: "invite",
            label: "Invite",
            icon: UserPlusIcon,
            onSelect: () => {},
          }}
        />
        <ListLayout.Toolbar>
          <Input
            type="search"
            aria-label="Search members"
            placeholder="Search members"
            className="w-full"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </ListLayout.Toolbar>
        <ListLayout.Results>
          <ResponsiveTable
            caption="Members"
            data={rows}
            columns={COLUMNS}
            idKey="id"
            breakpoint="lg"
          />
        </ListLayout.Results>
      </ListLayout>
    </div>
  );
}
