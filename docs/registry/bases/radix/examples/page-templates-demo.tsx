import { ListPage } from "@/registry/bases/radix/components/page-templates";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";

const teams = [
  { name: "Orbit Gaming", status: "Approved", players: 5 },
  { name: "Bravo United", status: "Awaiting review", players: 6 },
  { name: "Echo Rising", status: "Approved", players: 5 },
];

export default function PageTemplatesDemo() {
  return (
    <div className="w-full max-w-2xl rounded-lg border border-edge bg-background p-5">
      <ListPage
        title="Teams"
        description="Registered teams for this event."
        actions={<Button size="sm">Add team</Button>}
        tabs={
          <div className="flex gap-3 text-sm">
            <span className="font-medium">All</span>
            <span className="text-muted-foreground">Awaiting review</span>
            <span className="text-muted-foreground">Approved</span>
          </div>
        }
        filters={
          <Input
            aria-label="Search teams"
            placeholder="Search teams"
            className="h-8 w-48"
          />
        }
        footer={<p className="text-sm text-muted-foreground">1-3 of 3 teams</p>}
      >
        <ul className="divide-y divide-edge rounded-lg border border-edge bg-surface text-sm">
          {teams.map((team) => (
            <li
              key={team.name}
              className="flex items-center justify-between gap-3 px-3 py-2"
            >
              <span className="font-medium">{team.name}</span>
              <span className="text-muted-foreground">
                {team.players} players, {team.status}
              </span>
            </li>
          ))}
        </ul>
      </ListPage>
    </div>
  );
}
