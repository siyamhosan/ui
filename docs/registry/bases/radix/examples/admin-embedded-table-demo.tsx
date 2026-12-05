import { AdminEmbeddedTable } from "@/registry/bases/radix/components/admin-embedded-table";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

type Team = { id: string; name: string; players: number; status: string };

const teams: Team[] = [
  { id: "1", name: "Night Owls", players: 14, status: "active" },
  { id: "2", name: "Red Foxes", players: 12, status: "pending" },
  { id: "3", name: "Blue Herons", players: 11, status: "active" },
];

export default function AdminEmbeddedTableDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <AdminEmbeddedTable
        hasCard
        data={teams}
        idKey="id"
        getRowLabel={(row) => row.name}
        columns={[
          { key: "name", header: "Team" },
          { key: "players", header: "Players", align: "end", numeric: true },
          {
            key: "status",
            header: "Status",
            renderCell: (row) => <StatusBadge status={row.status} />,
          },
        ]}
      />
      <AdminEmbeddedTable
        data={[]}
        columns={[{ key: "name" }]}
        idKey="id"
        emptyTitle="No teams yet"
        emptyDescription="Teams show up here once they register."
        emptyActions={<Button size="sm">Invite a team</Button>}
      />
    </div>
  );
}
